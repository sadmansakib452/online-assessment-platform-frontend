import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router";
import { useCandidateAuth } from "./CandidateAuthContext";

/**
 * Route guard for the Candidate (Online Test) area.
 */
export function RequireCandidateAuth({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useCandidateAuth();
  const location = useLocation();
  if (!isAuthenticated) {
    return <Navigate to="/candidate" replace state={{ from: location.pathname + location.search }} />;
  }
  return <>{children}</>;
}

