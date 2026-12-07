import { getAuth } from "@/app/lib/auth";
import { toNextJsHandler } from "better-auth/next-js";

export const { GET, POST } = toNextJsHandler(async (request: Request) => {
  try {
    const auth = await getAuth();
    return auth.handler(request);
  } catch (error) {
    console.error("Authentication route handler error:", error);
    return Response.json(
      {
        message:
          error instanceof Error
            ? error.message
            : "Authentication server is not configured",
      },
      { status: 500 }
    );
  }
});
