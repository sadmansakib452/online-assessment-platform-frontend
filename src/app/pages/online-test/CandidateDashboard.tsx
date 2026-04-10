import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { CandidateShell } from "@/app/components/candidate/CandidateShell";
import { candidateRepo } from "@/app/candidate/data/candidateRepo";
import type { CandidateExamCard } from "@/app/candidate/types/exam";

export default function CandidateDashboard() {
  const navigate = useNavigate();
  const [exams, setExams] = useState<CandidateExamCard[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(8);

  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);
    setErrorMessage(null);

    candidateRepo
      .listAvailableExams()
      .then((data: CandidateExamCard[]) => {
        if (!isMounted) return;
        setExams(data);
      })
      .catch((err: unknown) => {
        if (!isMounted) return;
        const msg = err instanceof Error ? err.message : "Failed to load exams.";
        setErrorMessage(msg);
      })
      .finally(() => {
        if (!isMounted) return;
        setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const filteredExams = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return exams;
    return exams.filter((e) => e.title.toLowerCase().includes(q));
  }, [exams, query]);

  useEffect(() => {
    setPage(1);
  }, [query, pageSize]);

  const totalPages = useMemo(() => {
    return Math.max(1, Math.ceil(filteredExams.length / pageSize));
  }, [filteredExams.length, pageSize]);

  const pagedExams = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filteredExams.slice(start, start + pageSize);
  }, [filteredExams, page, pageSize]);

  return (
    <CandidateShell navbarLabel="Dashboard" showUser={true}>
      <div className="max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-[80px] py-[40px]">
        <div className="flex flex-col gap-[14px] md:flex-row md:items-center md:justify-between mb-[24px]">
          <h1 className="font-['Inter:Semi_Bold',sans-serif] font-semibold text-[24px] text-[#334155]">
            Online Tests
          </h1>

          <div className="flex flex-col gap-[12px] sm:flex-row sm:items-center sm:gap-[16px] w-full md:w-auto">
            <div className="w-full sm:w-[520px]">
              <div className="bg-white rounded-[12px] border border-[#e5e7eb] px-[16px] py-[10px] flex items-center gap-[8px]">
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search by exam title"
                  className="w-full font-['Inter:Regular',sans-serif] text-[14px] text-[#334155] placeholder:text-[#94a3b8] outline-none"
                />
                <div className="size-[24px] flex items-center justify-center text-[#6633ff]">
                  <svg width="18" height="18" fill="none" viewBox="0 0 24 24">
                    <path
                      d="M21 21l-4.3-4.3m1.3-5.2a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0Z"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              </div>
            </div>
          </div>
        </div>

        {errorMessage ? (
          <div className="p-[16px] rounded-[12px] border border-[#fecaca] bg-[#fef2f2] text-[#991b1b]">
            {errorMessage}
          </div>
        ) : isLoading ? (
          <div className="text-[#64748b] font-['Inter:Regular',sans-serif] text-[14px]">
            Loading…
          </div>
        ) : filteredExams.length === 0 ? (
          <div className="bg-white rounded-[16px] border border-[#e5e7eb] p-[40px] text-center">
            <p className="font-['Inter:Semi_Bold',sans-serif] font-semibold text-[16px] text-[#334155] mb-[8px]">
              No Online Test Available
            </p>
            <p className="font-['Inter:Regular',sans-serif] text-[14px] text-[#64748b]">
              Currently, there are no online tests available. Please check back later for updates.
            </p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-[24px]">
              {pagedExams.map((exam) => (
                <div
                  key={exam.id}
                  className="bg-white rounded-[16px] border border-[#e5e7eb] p-[24px]"
                >
                  <p className="font-['Inter:Semi_Bold',sans-serif] font-semibold text-[16px] text-[#334155] mb-[16px]">
                    {exam.title}
                  </p>

                  <div className="flex flex-col gap-[10px] sm:flex-row sm:flex-wrap sm:items-center sm:gap-[20px] mb-[16px]">
                    <div className="flex items-center gap-[8px] text-[#64748b]">
                      <div className="size-[18px]">
                        <svg width="18" height="18" fill="none" viewBox="0 0 24 24">
                          <path
                            d="M12 8V12L14 14"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                          <path
                            d="M12 21a9 9 0 1 0-9-9 9 9 0 0 0 9 9Z"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </div>
                      <p className="font-['Inter:Regular',sans-serif] text-[12px]">
                        Duration:{" "}
                        <span className="text-[#334155]">{exam.durationMinutes} min</span>
                      </p>
                    </div>

                    <div className="flex items-center gap-[8px] text-[#64748b]">
                      <div className="size-[18px]">
                        <svg width="18" height="18" fill="none" viewBox="0 0 24 24">
                          <path
                            d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6Z"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                          <path
                            d="M14 2v6h6"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </div>
                      <p className="font-['Inter:Regular',sans-serif] text-[12px]">
                        Question:{" "}
                        <span className="text-[#334155]">{exam.questionCount}</span>
                      </p>
                    </div>

                    <div className="flex items-center gap-[8px] text-[#64748b]">
                      <div className="size-[18px]">
                        <svg width="18" height="18" fill="none" viewBox="0 0 24 24">
                          <path
                            d="M12 8v4"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                          <path
                            d="M12 16h.01"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                          <path
                            d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </div>
                      <p className="font-['Inter:Regular',sans-serif] text-[12px]">
                        Negative Marking:{" "}
                        <span className="text-[#334155]">{exam.negativeMarkingLabel}</span>
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => navigate(`/candidate/exams/${exam.id}`)}
                    className="rounded-[12px] border border-[#6633ff] px-[34px] py-[10px] text-[#6633ff] hover:bg-[#f0ebff] transition-colors font-['Inter:Semi_Bold',sans-serif] font-semibold text-[14px]"
                  >
                    Start
                  </button>
                </div>
              ))}
            </div>

            <div className="mt-[20px] flex flex-col gap-[12px] sm:flex-row sm:items-center sm:justify-between text-[#64748b] text-[12px] font-['Inter:Regular',sans-serif]">
              <div className="flex items-center gap-[12px]">
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page <= 1}
                  className="size-[32px] rounded-[8px] border border-[#e5e7eb] bg-white disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                  aria-label="Previous page"
                >
                  ‹
                </button>
                <div className="text-[#334155] font-['Inter:Medium',sans-serif] font-medium">
                  {page}
                </div>
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page >= totalPages}
                  className="size-[32px] rounded-[8px] border border-[#e5e7eb] bg-white disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                  aria-label="Next page"
                >
                  ›
                </button>
              </div>

              <div className="flex items-center gap-[10px] justify-between sm:justify-start">
                <span>Online Test Per Page</span>
                <div className="flex items-center gap-[8px]">
                  <select
                    value={pageSize}
                    onChange={(e) => setPageSize(Number(e.target.value))}
                    className="bg-white rounded-[8px] border border-[#e5e7eb] px-[10px] py-[6px] text-[#334155] outline-none"
                  >
                    {[4, 8, 12, 16].map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </CandidateShell>
  );
}

