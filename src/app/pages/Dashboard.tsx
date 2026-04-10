import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { employerRepo } from "@/app/data/repos/employerRepo";
import type { Exam } from "@/app/types/employer";
import { EmployerShell } from "@/app/components/employer/EmployerShell";

export default function Dashboard() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [exams, setExams] = useState<Exam[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(8);

  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);
    setErrorMessage(null);

    employerRepo
      .listExams()
      .then((data) => {
        if (!isMounted) return;
        setExams(data);
      })
      .catch((err) => {
        if (!isMounted) return;
        const msg =
          err instanceof Error ? err.message : "Failed to load exams.";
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

  const totalCandidates = useMemo(() => {
    return exams.reduce((sum, e) => sum + (e.candidatesCount ?? 0), 0);
  }, [exams]);

  const filteredExams = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return exams;
    return exams.filter((e) => e.title.toLowerCase().includes(q));
  }, [exams, query]);

  useEffect(() => {
    // Reset pagination when filtering changes.
    setPage(1);
  }, [query, pageSize]);

  const totalPages = useMemo(() => {
    return Math.max(1, Math.ceil(filteredExams.length / pageSize));
  }, [filteredExams.length, pageSize]);

  const pagedExams = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filteredExams.slice(start, start + pageSize);
  }, [filteredExams, page, pageSize]);

  const handleViewCandidates = (examId: string) => {
    navigate(`/exams/${examId}/candidates`);
  };
  const handleEditExam = (examId: string) => {
    navigate(`/manage/${examId}`);
  };

  const formatCount = (value: number | null) => {
    if (value === null) return "Not Set";
    return value.toLocaleString();
  };

  const flashMessage = useMemo(() => {
    if (searchParams.get("created") === "1")
      return "Online test created successfully.";
    if (searchParams.get("updated") === "1")
      return "Online test updated successfully.";
    return null;
  }, [searchParams]);

  return (
    <EmployerShell navbarLabel="Dashboard" showUser={true}>
      <div className="max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-[80px] py-[40px]">
        {flashMessage ? (
          <div className="mb-[16px] rounded-[12px] border border-[#bbf7d0] bg-[#f0fdf4] px-[14px] py-[12px] text-[#15803d] flex items-center justify-between gap-[12px]">
            <p className="text-[14px] font-['Inter:Medium',sans-serif] font-medium">
              {flashMessage}
            </p>
            <button
              type="button"
              onClick={() => {
                const next = new URLSearchParams(searchParams);
                next.delete("created");
                next.delete("updated");
                setSearchParams(next, { replace: true });
              }}
              className="rounded-[10px] border border-[#bbf7d0] bg-white px-[12px] py-[8px] text-[13px] text-[#15803d] hover:bg-[#ecfdf5] transition-colors"
            >
              Dismiss
            </button>
          </div>
        ) : null}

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
                  placeholder="Search by exam Title"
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

            <button
              onClick={() => navigate("/manage")}
              className="bg-[#6633ff] rounded-[12px] px-[24px] py-[12px] flex items-center justify-center hover:bg-[#5522dd] transition-colors w-full sm:w-auto"
            >
              <span className="font-['Inter:Semi_Bold',sans-serif] font-semibold text-[14px] text-white">
                Create Online Test
              </span>
            </button>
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
              Currently, there are no online tests available. Please check back
              later for updates.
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
                  <div className="flex items-start justify-between gap-[12px] mb-[16px]">
                    <p className="font-['Inter:Semi_Bold',sans-serif] font-semibold text-[16px] text-[#334155]">
                      {exam.title}
                    </p>

                    <button
                      type="button"
                      onClick={() => handleEditExam(exam.id)}
                      className="size-[36px] rounded-[12px] border border-[#e5e7eb] hover:bg-[#f9fafb] transition-colors flex items-center justify-center"
                      aria-label="Edit exam"
                      title="Edit"
                    >
                      <svg
                        width="18"
                        height="18"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <path
                          d="M12 20h9"
                          stroke="#64748b"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <path
                          d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5Z"
                          stroke="#64748b"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </button>
                  </div>

                  <div className="flex flex-col gap-[10px] sm:flex-row sm:flex-wrap sm:items-center sm:gap-[20px] mb-[16px]">
                    <div className="flex items-center gap-[8px] text-[#64748b]">
                      <div className="size-[18px]">
                        <svg
                          width="18"
                          height="18"
                          fill="none"
                          viewBox="0 0 24 24"
                        >
                          <path
                            d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                          <path
                            d="M8.5 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                          <path
                            d="M20 21v-2a3 3 0 0 0-2.2-2.9"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                          <path
                            d="M17 3.1a4 4 0 0 1 0 7.8"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </div>
                      <p className="font-['Inter:Regular',sans-serif] text-[12px]">
                        Candidates:{" "}
                        <span className="text-[#334155]">
                          {formatCount(exam.candidatesCount)}
                        </span>
                      </p>
                    </div>

                    <div className="flex items-center gap-[8px] text-[#64748b]">
                      <div className="size-[18px]">
                        <svg
                          width="18"
                          height="18"
                          fill="none"
                          viewBox="0 0 24 24"
                        >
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
                        Question Set:{" "}
                        <span className="text-[#334155]">
                          {formatCount(exam.questionSetCount)}
                        </span>
                      </p>
                    </div>

                    <div className="flex items-center gap-[8px] text-[#64748b]">
                      <div className="size-[18px]">
                        <svg
                          width="18"
                          height="18"
                          fill="none"
                          viewBox="0 0 24 24"
                        >
                          <path
                            d="M3 7h18M7 3v18"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                          <path
                            d="M19 7v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </div>
                      <p className="font-['Inter:Regular',sans-serif] text-[12px]">
                        Exam Slots:{" "}
                        <span className="text-[#334155]">
                          {formatCount(exam.examSlotCount)}
                        </span>
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleViewCandidates(exam.id)}
                    className="rounded-[12px] border border-[#6633ff] px-[20px] py-[10px] text-[#6633ff] hover:bg-[#f0ebff] transition-colors font-['Inter:Semi_Bold',sans-serif] font-semibold text-[14px]"
                  >
                    View Candidates
                  </button>
                </div>
              ))}
            </div>

            <div className="mt-[20px] flex flex-col gap-[12px] sm:flex-row sm:items-center sm:justify-between text-[#64748b] text-[12px] font-['Inter:Regular',sans-serif]">
              {/* Pagination (bottom-left) */}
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

              {/* Page size (bottom-right) */}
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
    </EmployerShell>
  );
}
