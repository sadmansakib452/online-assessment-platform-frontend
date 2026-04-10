import { useNavigate, useParams } from "react-router";
import { CandidateShell } from "@/app/components/candidate/CandidateShell";
import { useCandidateAuth } from "@/app/candidate/auth/CandidateAuthContext";

export default function CandidateCompleted() {
  const navigate = useNavigate();
  const { examId } = useParams();
  const { user } = useCandidateAuth();

  return (
    <CandidateShell navbarLabel="Akij Resource" showUser={true}>
      <div className="max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-[80px] py-[40px]">
        <div className="bg-white rounded-[16px] border border-[#e5e7eb] p-[24px]">
          <div className="flex flex-col items-center text-center gap-[10px] py-[22px]">
            <div className="size-[44px] rounded-full bg-[#eef2ff] flex items-center justify-center">
              <svg width="26" height="26" fill="none" viewBox="0 0 24 24">
                <path
                  d="M20 6 9 17l-5-5"
                  stroke="#4f46e5"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <p className="font-['Inter:Semi_Bold',sans-serif] font-semibold text-[18px] text-[#0f172a]">
              Test Completed
            </p>
            <p className="font-['Inter:Regular',sans-serif] text-[13px] text-[#64748b] max-w-[720px]">
              Congratulations{user?.name ? `! ${user.name}` : "!"} You have completed your exam
              {examId ? ` (${examId})` : ""}. Thank you for participating.
            </p>

            <button
              type="button"
              onClick={() => navigate("/candidate/dashboard")}
              className="mt-[10px] rounded-[12px] border border-[#e5e7eb] px-[18px] py-[10px] hover:bg-[#f9fafb] transition-colors font-['Inter:Semi_Bold',sans-serif] font-semibold text-[14px] text-[#334155]"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    </CandidateShell>
  );
}

