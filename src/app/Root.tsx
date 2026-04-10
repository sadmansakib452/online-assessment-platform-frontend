import { Outlet } from "react-router";
import { AuthProvider } from "@/app/auth/AuthContext";
import { CandidateAuthProvider } from "@/app/candidate/auth/CandidateAuthContext";

export default function Root() {
  return (
    <div className="min-h-screen bg-[#f9fafb]">
      <AuthProvider>
        <CandidateAuthProvider>
          <Outlet />
        </CandidateAuthProvider>
      </AuthProvider>
    </div>
  );
}
