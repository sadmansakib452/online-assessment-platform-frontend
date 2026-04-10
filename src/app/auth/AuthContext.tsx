import { createContext, useContext, useMemo, useState } from "react";
import type { ReactNode } from "react";
import type { AuthUser } from "./types";
import { clearStoredUser, readStoredUser, storeUser } from "./storage";
import { employerRepo } from "@/app/data/repos/employerRepo";

type AuthContextValue = {
  user: AuthUser | null;
  isAuthenticated: boolean;
  /**
   * Error-first:
   * - login returns a clear message when it fails, so UI can display it directly.
   */
  login: (email: string, password: string) => Promise<{ ok: true } | { ok: false; message: string }>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => readStoredUser());

  const value = useMemo<AuthContextValue>(() => {
    return {
      user,
      isAuthenticated: Boolean(user),
      async login(email: string, password: string) {
        try {
          const nextUser: AuthUser = await employerRepo.loginEmployer(email, password);
          setUser(nextUser);
          storeUser(nextUser);
          return { ok: true };
        } catch (err) {
          const msg = err instanceof Error ? err.message : "Login failed.";
          return { ok: false, message: msg };
        }
      },
      logout() {
        setUser(null);
        clearStoredUser();
      },
    };
  }, [user]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider.");
  }
  return ctx;
}

