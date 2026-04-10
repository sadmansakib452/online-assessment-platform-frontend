import { AppError } from "./errors";

type Json = unknown;

/**
 * Minimal JSON HTTP client.
 *
 * Error-first rule:
 * - Always throw structured errors with context.
 */
export async function httpJson<T = Json>(
  input: string,
  init?: RequestInit,
): Promise<T> {
  let res: Response;
  try {
    res = await fetch(input, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...(init?.headers ?? {}),
      },
    });
  } catch (cause) {
    throw new AppError("NETWORK_ERROR", "Network request failed.", cause);
  }

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new AppError(
      "HTTP_ERROR",
      `Request failed with status ${res.status}${text ? `: ${text}` : ""}`,
    );
  }

  try {
    return (await res.json()) as T;
  } catch (cause) {
    throw new AppError("BAD_JSON", "Failed to parse JSON response.", cause);
  }
}
