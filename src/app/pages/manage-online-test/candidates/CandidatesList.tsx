import { useEffect, useMemo, useState } from "react";
import { useParams, useNavigate } from "react-router";
import { EmployerShell } from "@/app/components/employer/EmployerShell";
import { employerRepo } from "@/app/data/repos/employerRepo";
import type { Candidate } from "@/app/types/employer";

export default function CandidatesList() {
  const navigate = useNavigate();
  const { examId } = useParams();

  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!examId) {
      setErrorMessage("Missing exam id.");
      setIsLoading(false);
      return;
    }

    let isMounted = true;
    setIsLoading(true);
    setErrorMessage(null);

    employerRepo
      .listCandidates(examId)
      .then((data) => {
        if (!isMounted) return;
        setCandidates(data);
      })
      .catch((err) => {
        if (!isMounted) return;
        const msg = err instanceof Error ? err.message : "Failed to load candidates.";
        setErrorMessage(msg);
      })
      .finally(() => {
        if (!isMounted) return;
        setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [examId]);

  const filteredCandidates = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return candidates;
    return candidates.filter((c) => {
      const parts = [c.name, c.refId ?? "", c.email ?? ""].join(" ").toLowerCase();
      return parts.includes(q);
    });
  }, [candidates, query]);

  return (
    <EmployerShell navbarLabel="Online Test" showUser={true}>
      <div className="max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-[80px] py-[40px]">
        <div className="flex flex-col gap-[14px] md:flex-row md:items-center md:justify-between mb-[24px]">
          <div>
            <h1 className="font-['Inter:Semi_Bold',sans-serif] font-semibold text-[24px] text-[#334155]">
              Candidates
            </h1>
            <p className="font-['Inter:Regular',sans-serif] text-[14px] text-[#64748b] mt-[4px]">
              Exam ID: {examId}
            </p>
          </div>

          <div className="flex flex-col gap-[12px] sm:flex-row sm:items-center sm:gap-[12px] w-full md:w-auto">
            <div className="w-full sm:w-[360px]">
              <div className="bg-white rounded-[12px] border border-[#e5e7eb] px-[16px] py-[10px] flex items-center gap-[8px]">
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search candidate"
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
              type="button"
              onClick={() => navigate("/dashboard")}
              className="w-full sm:w-auto rounded-[12px] border border-[#e5e7eb] px-[18px] py-[10px] hover:bg-[#f9fafb] transition-colors font-['Inter:Semi_Bold',sans-serif] font-semibold text-[14px] text-[#334155]"
            >
              Back to Dashboard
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
        ) : filteredCandidates.length === 0 ? (
          <div className="bg-white rounded-[16px] border border-[#e5e7eb] p-[40px] text-center">
            <p className="font-['Inter:Semi_Bold',sans-serif] font-semibold text-[16px] text-[#334155] mb-[8px]">
              No Candidates Found
            </p>
            <p className="font-['Inter:Regular',sans-serif] text-[14px] text-[#64748b]">
              This exam currently has no candidates matching your search.
            </p>
          </div>
        ) : (
          <div className="bg-white rounded-[16px] border border-[#e5e7eb] p-[24px]">
            <div className="flex items-center justify-between mb-[16px]">
              <p className="font-['Inter:Semi_Bold',sans-serif] font-semibold text-[16px] text-[#334155]">
                Candidate List
              </p>
              <p className="font-['Inter:Regular',sans-serif] text-[12px] text-[#64748b]">
                Total: {filteredCandidates.length}
              </p>
            </div>

            <div className="overflow-x-auto rounded-[12px] border border-[#e5e7eb]">
              <table className="min-w-[680px] w-full text-left">
                <thead className="bg-[#f9fafb]">
                  <tr>
                    <th className="px-[14px] py-[12px] text-[12px] text-[#64748b] font-['Inter:Medium',sans-serif] font-medium">
                      Candidate
                    </th>
                    <th className="px-[14px] py-[12px] text-[12px] text-[#64748b] font-['Inter:Medium',sans-serif] font-medium">
                      Ref. ID
                    </th>
                    <th className="px-[14px] py-[12px] text-[12px] text-[#64748b] font-['Inter:Medium',sans-serif] font-medium">
                      Email
                    </th>
                    <th className="px-[14px] py-[12px] text-[12px] text-[#64748b] font-['Inter:Medium',sans-serif] font-medium text-right">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCandidates.map((c) => (
                    <tr key={c.id} className="border-t border-[#e5e7eb]">
                      <td className="px-[14px] py-[12px] text-[14px] text-[#334155] font-['Inter:Semi_Bold',sans-serif] font-semibold">
                        {c.name}
                      </td>
                      <td className="px-[14px] py-[12px] text-[14px] text-[#64748b] font-['Inter:Regular',sans-serif]">
                        {c.refId ?? "—"}
                      </td>
                      <td className="px-[14px] py-[12px] text-[14px] text-[#64748b] font-['Inter:Regular',sans-serif]">
                        {c.email ?? "—"}
                      </td>
                      <td className="px-[14px] py-[12px] text-right">
                        <button
                          type="button"
                          onClick={() => navigate(`/exams/${examId}/candidates/${c.id}/result`)}
                          className="rounded-[12px] border border-[#6633ff] px-[16px] py-[10px] text-[#6633ff] hover:bg-[#f0ebff] transition-colors font-['Inter:Semi_Bold',sans-serif] font-semibold text-[14px]"
                        >
                          View Result
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </EmployerShell>
  );
}

