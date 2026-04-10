import svgPaths from "@/imports/svg-ig33amj15o";

type EmployerFooterProps = {
  helplinePhone?: string;
  helplineEmail?: string;
};

export function EmployerFooter({
  helplinePhone = "+88 011020202505",
  helplineEmail = "support@akij.work",
}: EmployerFooterProps) {
  return (
    <div className="bg-[#130b2c] w-full px-4 sm:px-6 lg:px-[80px] py-[24px] shadow-[0px_79px_128px_0px_rgba(192,192,192,0.09),0px_28.836px_46.722px_0px_rgba(192,192,192,0.06),0px_13.999px_22.683px_0px_rgba(192,192,192,0.05),0px_6.863px_11.119px_0px_rgba(192,192,192,0.04),0px_2.714px_4.397px_0px_rgba(192,192,192,0.03)]">
      <div className="max-w-[1280px] mx-auto flex flex-col gap-[18px] md:flex-row md:items-center md:justify-between">
        <div className="flex flex-col gap-[10px] sm:flex-row sm:items-center sm:gap-[8px]">
          <p className="font-['Inter:Regular',sans-serif] font-normal text-[20px] text-white">
            Powered by
          </p>
          {/* ResourceLogo uses dark fills; footer design expects white.
              We render the logo using the existing SVG path map with white fill for visual parity. */}
          <div className="h-[32px] w-[116px]">
            <svg className="size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 116 32">
              <g clipPath="url(#clip0_footer_logo)">
                <path d={svgPaths.p1ddd6900} fill="white" />
                <path d={svgPaths.p349e380} fill="white" />
                <path d={svgPaths.p1585da00} fill="white" />
                <path d={svgPaths.p1ba6b000} fill="white" />
                <path d={svgPaths.p3cb69000} fill="white" />
                <path d={svgPaths.p188d9a80} fill="white" />
                <path d={svgPaths.p106be100} fill="white" />
                <path d={svgPaths.p392f88b0} fill="white" />
                <path d={svgPaths.pb96e700} fill="white" />
                <path d={svgPaths.p297f5680} fill="white" />
                <path d={svgPaths.p1fd63a40} fill="white" />
                <path d={svgPaths.p1d978e00} fill="white" />
                <path d={svgPaths.p1252cc00} fill="white" />
                <path d={svgPaths.p11d95000} fill="white" />
              </g>
              <defs>
                <clipPath id="clip0_footer_logo">
                  <rect fill="white" height="32" width="116" />
                </clipPath>
              </defs>
            </svg>
          </div>
        </div>

        <div className="flex flex-col gap-[12px] md:flex-row md:gap-[16px] md:items-start">
          <p className="w-full font-['Inter:Medium',sans-serif] font-medium text-[16px] text-white">
            Helpline
          </p>

          <div className="flex flex-col gap-[12px] sm:flex-row sm:gap-[16px]">
            <div className="flex gap-[8px] items-center">
              <div className="size-[24px] text-white shrink-0">
                <svg width="24" height="24" fill="none" viewBox="0 0 24 24">
                  <path
                    d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"
                    stroke="white"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.5"
                  />
                </svg>
              </div>
              <p className="font-['Inter:Regular',sans-serif] text-[16px] text-white whitespace-nowrap">
                {helplinePhone}
              </p>
            </div>

            <div className="flex gap-[8px] items-center">
              <div className="size-[24px] text-white">
                <svg width="24" height="24" fill="none" viewBox="0 0 24 24">
                  <path d={svgPaths.p125aa900} stroke="white" strokeLinejoin="round" strokeWidth="1.5" />
                </svg>
              </div>
              <p className="font-['Inter:Regular',sans-serif] text-[16px] text-white break-all sm:break-normal">
                {helplineEmail}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

