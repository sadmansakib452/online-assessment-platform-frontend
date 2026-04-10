import type { AuthUser } from "./types";

const STORAGE_KEY = "employer_auth_user_v1";

/**
 * Error-first rule:
 * - Storage parsing can fail (corrupted value). We swallow and return null,
 *   because the safe fallback is to re-authenticate.
 */
export function readStoredUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuthUser;
    if (!parsed?.id || !parsed?.email) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function storeUser(user: AuthUser): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
}

export function clearStoredUser(): void {
  localStorage.removeItem(STORAGE_KEY);
}

