import { createAuthClient } from "better-auth/react";
import { jwtClient } from "better-auth/client/plugins";

const configuredAuthBaseUrl =
  process.env.NEXT_PUBLIC_BETTER_AUTH_URL?.trim().replace(/\/+$/, "") || undefined;

export const authClient = createAuthClient({
  ...(configuredAuthBaseUrl ? { baseURL: configuredAuthBaseUrl } : {}),
  plugins: [jwtClient()],
});

export async function signInWithGoogle(callbackURL = "/") {
  return authClient.signIn.social({
    provider: "google",
    callbackURL,
  });
}
