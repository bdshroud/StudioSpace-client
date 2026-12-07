import { createHmac } from "node:crypto";
import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { jwt } from "better-auth/plugins";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { MongoClient } from "mongodb";

function resolveAuthConfig() {
  const mongoUri = process.env.MONGODB_URI;
  const configuredBaseUrl = process.env.BETTER_AUTH_URL?.trim().replace(
    /\/+$/,
    ""
  );
  const vercelHost =
    process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
  const betterAuthBaseUrl =
    configuredBaseUrl ||
    (vercelHost
      ? `https://${vercelHost.replace(/^https?:\/\//, "").replace(/\/+$/, "")}`
      : "http://localhost:3000");

  const defaultIssuer =
    process.env.NODE_ENV === "production"
      ? "https://studiospace-client.vercel.app"
      : "http://localhost:3000";

  const betterAuthJwtIssuer =
    process.env.BETTER_AUTH_JWT_ISSUER?.trim().replace(/\/+$/, "") ||
    configuredBaseUrl ||
    defaultIssuer;

  const jwtSecret = process.env.JWT_SECRET;
  const betterAuthSecret =
    process.env.BETTER_AUTH_SECRET ||
    (jwtSecret
      ? createHmac("sha256", jwtSecret).update("better-auth").digest("hex")
      : undefined);

  return {
    mongoUri,
    betterAuthBaseUrl,
    betterAuthJwtIssuer,
    betterAuthSecret,
  };
}

async function buildAuthInstance() {
  const {
    mongoUri,
    betterAuthBaseUrl,
    betterAuthJwtIssuer,
    betterAuthSecret,
  } = resolveAuthConfig();

  if (!mongoUri) {
    throw new Error("MONGODB_URI environment variable is required");
  }

  if (!betterAuthSecret) {
    throw new Error(
      "Set BETTER_AUTH_SECRET or JWT_SECRET to configure authentication"
    );
  }

  const client = new MongoClient(mongoUri);
  await client.connect();
  const db = client.db("studio-space");

  const googleClientId = process.env.BETTER_AUTH_GOOGLE_CLIENT_ID;
  const googleClientSecret = process.env.BETTER_AUTH_GOOGLE_SECRET;

  const socialProviders =
    googleClientId && googleClientSecret
      ? {
          google: {
            clientId: googleClientId,
            clientSecret: googleClientSecret,
          },
        }
      : {};

  const isSecure =
    process.env.NODE_ENV === "production" ||
    betterAuthBaseUrl.startsWith("https://");

  const adminEmails = (process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);

  return betterAuth({
    baseURL: betterAuthBaseUrl,
    secret: betterAuthSecret,
    trustedOrigins: [
      "http://localhost:*",
      "http://127.0.0.1:*",
      "http://localhost:3000",
      "https://studiospace-client.vercel.app",
      ...(betterAuthBaseUrl ? [betterAuthBaseUrl] : []),
    ],
    database: mongodbAdapter(db),
    user: {
      additionalFields: {
        role: {
          type: "string",
          defaultValue: "user",
          input: false,
        },
      },
    },
    databaseHooks: {
      user: {
        create: {
          before: async (user) => {
            const email =
              typeof user.email === "string" ? user.email.toLowerCase() : "";
            return {
              data: {
                ...user,
                role: adminEmails.includes(email) ? "admin" : "user",
              },
            };
          },
        },
      },
    },
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 6,
      maxPasswordLength: 128,
      sendResetPassword: async ({ user, url }) => {
        if (process.env.PASSWORD_RESET_WEBHOOK_URL) {
          await fetch(process.env.PASSWORD_RESET_WEBHOOK_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email: user.email, name: user.name, url }),
          }).catch((err) => {
            console.error("Failed to dispatch password reset webhook:", err);
          });
        } else {
          console.info(
            `[StudioSpace] Password reset requested for ${user.email}: ${url}`
          );
        }
      },
    },
    socialProviders,
    plugins: [
      jwt({
        jwt: {
          issuer: betterAuthJwtIssuer,
          audience: betterAuthJwtIssuer,
        },
      }),
      nextCookies(),
    ],
    session: {
      cookieCache: {
        enabled: true,
        strategy: "jwt",
        maxAge: 7 * 24 * 60 * 60,
      },
    },
    advanced: {
      defaultCookieAttributes: {
        sameSite: isSecure ? "none" : "lax",
        secure: isSecure,
      },
    },
  });
}

type AppAuth = Awaited<ReturnType<typeof buildAuthInstance>>;

let authInstance: AppAuth | null = null;
let authPromise: Promise<AppAuth> | null = null;

export async function getAuth(): Promise<AppAuth> {
  if (authInstance) return authInstance;

  if (!authPromise) {
    authPromise = buildAuthInstance()
      .then((instance) => {
        authInstance = instance;
        return instance;
      })
      .catch((error) => {
        authPromise = null;
        throw error;
      });
  }

  return authPromise;
}
