import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { EmployerShell } from "@/app/components/employer/EmployerShell";
import { employerRepo } from "@/app/data/repos/employerRepo";
import type { CandidateResult } from "@/app/types/employer";

function normalizeText(s: string) {
  return s.trim().replace(/\s+/g, " ").toLowerCase();
}

export default function CandidateResult() {
  const navigate = useNavigate();
  const { examId, candidateId } = useParams();

  const [result, setResult] = useState<CandidateResult | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!examId || !candidateId) {
      setErrorMessage("Missing exam id or candidate id.");
      setIsLoading(false);
      return;
    }

    let isMounted = true;
    setIsLoading(true);
    setErrorMessage(null);

    employerRepo
      .getCandidateResult(examId, candidateId)
      .then((data) => {
        if (!isMounted) return;
        setResult(data);
      })
      .catch((err) => {
        if (!isMounted) return;
        const msg = err instanceof Error ? err.message : "Failed to load result.";
        setErrorMessage(msg);
      })
      .finally(() => {
        if (!isMounted) return;
        setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [examId, candidateId]);

  const computed = useMemo(() => {
    if (!result) return null;

    const items = result.items.map((item) => {
      if (item.type === "text") {
        const isCorrect = normalizeText(item.candidateText) === normalizeText(item.correctText);
        return { item, isCorrect, earned: isCorrect ? item.score : 0 };
      }

      const correctSet = new Set(item.correctOptionIndexes);
      const candidateSet = new Set(item.candidateOptionIndexes);
      const isCorrect =
        correctSet.size === candidateSet.size &&
        Array.from(correctSet).every((x) => candidateSet.has(x));
      return { item, isCorrect, earned: isCorrect ? item.score : 0 };
    });

    const earnedTotal = items.reduce((sum, x) => sum + x.earned, 0);
    const maxTotal = items.reduce((sum, x) => sum + x.item.score, 0);

    return { items, earnedTotal, maxTotal };
  }, [result]);

  return (
    <EmployerShell navbarLabel="Online Test" showUser={true}>
      <div className="max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-[80px] py-[40px]">
        <div className="flex flex-col gap-[14px] sm:flex-row sm:items-center sm:justify-between mb-[24px]">
          <div>
            <h1 className="font-['Inter:Semi_Bold',sans-serif] font-semibold text-[24px] text-[#334155]">
              Candidate Result
            </h1>
            <p className="font-['Inter:Regular',sans-serif] text-[14px] text-[#64748b] mt-[4px]">
              Exam ID: {examId} • Candidate ID: {candidateId}
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate(`/exams/${examId}/candidates`)}
            className="w-full sm:w-auto rounded-[12px] border border-[#e5e7eb] px-[18px] py-[10px] hover:bg-[#f9fafb] transition-colors font-['Inter:Semi_Bold',sans-serif] font-semibold text-[14px] text-[#334155]"
          >
            Back to Candidates
          </button>
        </div>

        {errorMessage ? (
          <div className="p-[16px] rounded-[12px] border border-[#fecaca] bg-[#fef2f2] text-[#991b1b]">
            {errorMessage}
          </div>
        ) : isLoading ? (
          <div className="text-[#64748b] font-['Inter:Regular',sans-serif] text-[14px]">
            Loading…
          </div>
        ) : !result ? (
          <div className="bg-white rounded-[16px] border border-[#e5e7eb] p-[40px] text-center">
            <p className="font-['Inter:Semi_Bold',sans-serif] font-semibold text-[16px] text-[#334155] mb-[8px]">
              Result Not Available
            </p>
            <p className="font-['Inter:Regular',sans-serif] text-[14px] text-[#64748b]">
              No result was found for this candidate.
            </p>
          </div>
        ) : (
          <>
            <div className="bg-white rounded-[16px] border border-[#e5e7eb] p-[24px] mb-[16px]">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-['Inter:Semi_Bold',sans-serif] font-semibold text-[16px] text-[#334155]">
                    Summary
                  </p>
                  <p className="font-['Inter:Regular',sans-serif] text-[12px] text-[#64748b] mt-[2px]">
                    Auto-evaluated for demo purposes.
                  </p>
                </div>
                <p className="font-['Inter:Semi_Bold',sans-serif] font-semibold text-[14px] text-[#6633ff]">
                  {computed?.earnedTotal ?? 0} / {computed?.maxTotal ?? 0}
                </p>
              </div>
            </div>

            <div className="space-y-[16px]">
              {(computed?.items ?? []).map(({ item, isCorrect, earned }, idx) => (
                <div key={item.questionId} className="bg-white rounded-[16px] border border-[#e5e7eb] p-[20px]">
                  <div className="flex items-center justify-between mb-[10px]">
                    <p className="font-['Inter:Semi_Bold',sans-serif] font-semibold text-[14px] text-[#334155]">
                      Question {idx + 1}
                    </p>
                    <div className="flex items-center gap-[8px]">
                      <span
                        className={`rounded-[8px] border px-[10px] py-[4px] text-[12px] ${
                          isCorrect
                            ? "border-[#bbf7d0] bg-[#f0fdf4] text-[#15803d]"
                            : "border-[#fecaca] bg-[#fef2f2] text-[#991b1b]"
                        }`}
                      >
                        {isCorrect ? "Correct" : "Incorrect"}
                      </span>
                      <span className="rounded-[8px] border border-[#e5e7eb] px-[10px] py-[4px] text-[12px] text-[#64748b]">
                        {earned} / {item.score} pt
                      </span>
                    </div>
                  </div>

                  <p className="font-['Inter:Semi_Bold',sans-serif] font-semibold text-[14px] text-[#0f172a] mb-[12px]">
                    {item.prompt}
                  </p>

                  {item.type === "text" ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-[16px]">
                      <div className="rounded-[12px] border border-[#e5e7eb] p-[12px]">
                        <p className="text-[12px] text-[#64748b] mb-[6px]">Candidate Answer</p>
                        <p className="text-[13px] text-[#334155]">{item.candidateText || "—"}</p>
                      </div>
                      <div className="rounded-[12px] border border-[#e5e7eb] p-[12px]">
                        <p className="text-[12px] text-[#64748b] mb-[6px]">Expected Answer</p>
                        <p className="text-[13px] text-[#334155]">{item.correctText || "—"}</p>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-[8px]">
                      {item.options.map((opt, optIdx) => {
                        const isCorrectOpt = item.correctOptionIndexes.includes(optIdx);
                        const picked = item.candidateOptionIndexes.includes(optIdx);
                        return (
                          <div
                            key={`${item.questionId}_${optIdx}`}
                            className="flex items-center justify-between rounded-[10px] bg-[#f3f4f6] px-[12px] py-[10px]"
                          >
                            <p className="text-[13px] text-[#334155]">
                              {String.fromCharCode(65 + optIdx)}. {opt}
                            </p>
                            <div className="flex items-center gap-[10px] text-[12px]">
                              {picked ? (
                                <span className="rounded-[8px] border border-[#e5e7eb] px-[8px] py-[3px] text-[#334155]">
                                  Selected
                                </span>
                              ) : null}
                              {isCorrectOpt ? (
                                <span className="rounded-[8px] border border-[#bbf7d0] bg-[#f0fdf4] px-[8px] py-[3px] text-[#15803d]">
                                  Correct
                                </span>
                              ) : null}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </EmployerShell>
  );
}

