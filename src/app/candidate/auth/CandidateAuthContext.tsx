import { createContext, useContext, useMemo, useState } from "react";
import type { ReactNode } from "react";
import type { CandidateAuthUser } from "./types";
import { clearStoredCandidateUser, readStoredCandidateUser, storeCandidateUser } from "./storage";
import { candidateRepo } from "@/app/candidate/data/candidateRepo";

type CandidateAuthContextValue = {
  user: CandidateAuthUser | null;
  isAuthenticated: boolean;
  /**
   * Error-first:
   * - login returns a clear message when it fails, so UI can display it directly.
   */
  login: (email: string, password: string) => Promise<{ ok: true } | { ok: false; message: string }>;
  logout: () => void;
};

const CandidateAuthContext = createContext<CandidateAuthContextValue | null>(null);

export function CandidateAuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<CandidateAuthUser | null>(() => readStoredCandidateUser());

  const value = useMemo<CandidateAuthContextValue>(() => {
    return {
      user,
      isAuthenticated: Boolean(user),
      async login(email: string, password: string) {
        try {
          const nextUser = await candidateRepo.loginCandidate(email, password);
          setUser(nextUser);
          storeCandidateUser(nextUser);
          return { ok: true };
        } catch (err) {
          const msg = err instanceof Error ? err.message : "Login failed.";
          return { ok: false, message: msg };
        }
      },
      logout() {
        setUser(null);
        clearStoredCandidateUser();
      },
    };
  }, [user]);

  return <CandidateAuthContext.Provider value={value}>{children}</CandidateAuthContext.Provider>;
}

export function useCandidateAuth(): CandidateAuthContextValue {
  const ctx = useContext(CandidateAuthContext);
  if (!ctx) {
    throw new Error("useCandidateAuth must be used within CandidateAuthProvider.");
  }
  return ctx;
}

