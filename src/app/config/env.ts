/**
 * Centralized environment configuration.
 *
 * Error-first rule:
 * - Keep all env parsing in one place so configuration issues are easy to trace.
 */
function readEnvString(key: string): string | undefined {
  const raw = (import.meta as any)?.env?.[key];
  if (typeof raw !== "string") return undefined;
  const trimmed = raw.trim();
  return trimmed.length ? trimmed : undefined;
}

export const ENV = {
  apiBaseUrl: readEnvString("VITE_API_BASE_URL"),
} as const;

export const USE_DEMO_DATA = !ENV.apiBaseUrl;

