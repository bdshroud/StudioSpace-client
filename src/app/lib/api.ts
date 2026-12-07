const configuredApiBaseUrl = process.env.NEXT_PUBLIC_SERVER_URL
  ?.trim()
  .replace(/\/+$/, "");

export const API_BASE_URL =
  configuredApiBaseUrl || "http://localhost:5000";

export async function getAccessToken(): Promise<string> {
  const response = await fetch("/api/auth/token", {
    credentials: "include",
  });
  const data: unknown = await response.json();

  const token =
    data &&
    typeof data === "object" &&
    "token" in data &&
    typeof data.token === "string"
      ? data.token
      : "";
  const message =
    data &&
    typeof data === "object" &&
    "message" in data &&
    typeof data.message === "string"
      ? data.message
      : undefined;

  if (!response.ok) {
    throw new Error(message || "Unable to generate access token");
  }

  if (!token) {
    throw new Error("The authentication server returned no access token");
  }

  return token;
}

export async function readApiJson<T>(response: Response): Promise<T> {
  const contentType = response.headers.get("content-type")?.toLowerCase() ?? "";

  if (
    !contentType.includes("application/json") &&
    !contentType.includes("+json")
  ) {
    throw new Error(
      `Expected a JSON response from the API, but received ${
        contentType || "an unknown content type"
      } (HTTP ${response.status}). Check NEXT_PUBLIC_SERVER_URL and StudioSpace-Server.`
    );
  }

  return response.json() as Promise<T>;
}

export function getApiErrorMessage(data: unknown): string | undefined {
  if (
    data &&
    typeof data === "object" &&
    "message" in data &&
    typeof data.message === "string"
  ) {
    return data.message;
  }
}
