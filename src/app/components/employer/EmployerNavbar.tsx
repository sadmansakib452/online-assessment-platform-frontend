import svgPaths from "@/imports/svg-ig33amj15o";
import { ResourceLogo } from "./ResourceLogo";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/app/components/ui/dropdown-menu";

type EmployerNavbarProps = {
  /**
   * Left-side section label shown next to the logo.
   * Matches the screenshots (e.g. "Online Test", "Dashboard").
   */
  sectionLabel?: string;
  /**
   * When true, the label is rendered centered (used by mobile login).
   */
  centerLabel?: boolean;
  /**
   * When true, shows the user profile on the right.
   * Login screen hides the user section.
   */
  showUser?: boolean;
  userName?: string;
  userRefId?: string;
  onLogout?: () => void;
};

function UserAvatar() {
  return (
    <div className="relative shrink-0 size-[40px]">
      <svg
        className="absolute block size-full"
        fill="none"
        preserveAspectRatio="none"
        viewBox="0 0 40 40"
      >
        <g>
          <path d={svgPaths.p1fd92980} fill="#F6F6F6" />
          <path d={svgPaths.p32f42700} fill="#D6D6D6" />
        </g>
      </svg>
    </div>
  );
}

function ArrowDownIcon() {
  return (
    <div className="relative shrink-0 size-[16px]">
      <svg
        className="absolute block size-full"
        fill="none"
        preserveAspectRatio="none"
        viewBox="0 0 16 16"
      >
        <path
          d={svgPaths.p19ca5280}
          stroke="#4B5563"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeMiterlimit="10"
          strokeWidth="1.5"
        />
      </svg>
    </div>
  );
}

export function EmployerNavbar({
  sectionLabel = "Online Test",
  centerLabel = false,
  showUser = true,
  userName = "User",
  userRefId = "—",
  onLogout,
}: EmployerNavbarProps) {
  return (
    <div className="bg-white h-[80px] w-full shadow-[0px_79px_128px_0px_rgba(192,192,192,0.09),0px_28.836px_46.722px_0px_rgba(192,192,192,0.06),0px_13.999px_22.683px_0px_rgba(192,192,192,0.05),0px_6.863px_11.119px_0px_rgba(192,192,192,0.04),0px_2.714px_4.397px_0px_rgba(192,192,192,0.03)]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-[80px] h-full flex items-center justify-between gap-[12px] relative">
        <div className="min-w-0 flex items-center">
          <ResourceLogo />
          {!centerLabel ? (
            <div className="min-w-0 flex items-center py-[8px] ml-4 sm:ml-8">
              <p className="min-w-0 truncate font-['Inter:Regular',sans-serif] font-normal text-[16px] text-[#130b2c]">
                {sectionLabel}
              </p>
            </div>
          ) : null}
        </div>

        {centerLabel ? (
          <div className="absolute inset-x-0 flex items-center justify-center pointer-events-none">
            <p className="max-w-[70%] truncate text-center font-['Inter:Semi_Bold',sans-serif] font-semibold text-[16px] text-[#334155]">
              {sectionLabel}
            </p>
          </div>
        ) : null}

        {showUser ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="min-w-0 flex items-center gap-[8px] cursor-pointer hover:opacity-80 transition-opacity"
              >
                <UserAvatar />
                <div className="min-w-0 hidden sm:flex flex-col text-left">
                  <p className="min-w-0 truncate font-['Inter:Semi_Bold',sans-serif] font-semibold text-[14px] text-[#334155]">
                    {userName}
                  </p>
                  <p className="min-w-0 truncate font-['Inter:Medium',sans-serif] font-medium text-[12px] text-[#64748b]">
                    Ref. ID - {userRefId}
                  </p>
                </div>
                <ArrowDownIcon />
              </button>
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end" className="min-w-[160px]">
              <DropdownMenuItem
                variant="destructive"
                onSelect={() => {
                  onLogout?.();
                }}
              >
                Logout
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : null}
      </div>
    </div>
  );
}

