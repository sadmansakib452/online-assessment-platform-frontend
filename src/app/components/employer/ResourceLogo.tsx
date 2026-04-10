import svgPaths from "@/imports/svg-ig33amj15o";

export function ResourceLogo() {
  return (
    <div className="h-[32px] relative shrink-0 w-[116px]">
      <svg
        className="absolute block size-full"
        fill="none"
        preserveAspectRatio="none"
        viewBox="0 0 116 32"
      >
        <g clipPath="url(#clip0_resource_logo)">
          <path d={svgPaths.p1ddd6900} fill="#2F308C" />
          <path d={svgPaths.p349e380} fill="#2F308C" />
          <path d={svgPaths.p1585da00} fill="#2F308C" />
          <path d={svgPaths.p1ba6b000} fill="#2F308C" />
          {/* Some pages use p3cb69000 vs p3114400; both exist in svgPaths depending on export.
              p3cb69000 is used by the Login screen export. */}
          <path d={svgPaths.p3cb69000} fill="#2F308C" />
          <path d={svgPaths.p188d9a80} fill="#211F20" />
          <path d={svgPaths.p106be100} fill="#211F20" />
          <path d={svgPaths.p392f88b0} fill="#211F20" />
          <path d={svgPaths.pb96e700} fill="#211F20" />
          <path d={svgPaths.p297f5680} fill="#211F20" />
          <path d={svgPaths.p1fd63a40} fill="#211F20" />
          <path d={svgPaths.p1d978e00} fill="#211F20" />
          <path d={svgPaths.p1252cc00} fill="#211F20" />
          <path d={svgPaths.p11d95000} fill="#A7A7A9" />
        </g>
        <defs>
          <clipPath id="clip0_resource_logo">
            <rect fill="white" height="32" width="116" />
          </clipPath>
        </defs>
      </svg>
    </div>
  );
}

