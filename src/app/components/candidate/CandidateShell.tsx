import type { ReactNode } from "react";
import { useNavigate } from "react-router";
import { EmployerFooter } from "@/app/components/employer/EmployerFooter";
import { EmployerNavbar } from "@/app/components/employer/EmployerNavbar";
import { useCandidateAuth } from "@/app/candidate/auth/CandidateAuthContext";

type CandidateShellProps = {
  children: ReactNode;
  navbarLabel?: string;
  showUser?: boolean;
};

export function CandidateShell({ children, navbarLabel, showUser }: CandidateShellProps) {
  const navigate = useNavigate();
  const { user, logout } = useCandidateAuth();

  const shouldCenterLabel = showUser === false;

  return (
    <div className="min-h-screen bg-[#f9fafb] flex flex-col">
      <EmployerNavbar
        sectionLabel={navbarLabel}
        centerLabel={shouldCenterLabel}
        showUser={showUser}
        userName={user?.name}
        userRefId={user?.refId}
        onLogout={() => {
          logout();
          navigate("/candidate", { replace: true });
        }}
      />
      <div className="flex-1">{children}</div>
      <EmployerFooter />
    </div>
  );
}

