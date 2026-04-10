import type { ReactNode } from "react";
import { EmployerFooter } from "./EmployerFooter";
import { EmployerNavbar } from "./EmployerNavbar";
import { useAuth } from "@/app/auth/AuthContext";
import { useNavigate } from "react-router";

type EmployerShellProps = {
  children: ReactNode;
  /**
   * Navbar section label (e.g. "Online Test", "Dashboard").
   */
  navbarLabel?: string;
  /**
   * Show user profile area on the right side of the navbar.
   */
  showUser?: boolean;
};

export function EmployerShell({ children, navbarLabel, showUser }: EmployerShellProps) {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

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
          navigate("/", { replace: true });
        }}
      />
      <div className="flex-1">{children}</div>
      <EmployerFooter />
    </div>
  );
}

