import type { CandidateAuthUser } from "./types";

const STORAGE_KEY = "candidate_auth_user_v1";

/**
 * Error-first rule:
 * - Storage parsing can fail (corrupted value). We swallow and return null,
 *   because the safe fallback is to re-authenticate.
 */
export function readStoredCandidateUser(): CandidateAuthUser | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CandidateAuthUser;
    if (!parsed?.id || !parsed?.email) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function storeCandidateUser(user: CandidateAuthUser): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
}

export function clearStoredCandidateUser(): void {
  localStorage.removeItem(STORAGE_KEY);
}

