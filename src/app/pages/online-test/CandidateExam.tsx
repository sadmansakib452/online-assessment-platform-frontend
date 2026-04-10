import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { CandidateShell } from "@/app/components/candidate/CandidateShell";
import { candidateRepo } from "@/app/candidate/data/candidateRepo";
import type { CandidateAttempt, CandidateAnswer, CandidateExamDetail } from "@/app/candidate/types/runner";
import { useCandidateAuth } from "@/app/candidate/auth/CandidateAuthContext";
import { useBehavioralTracking } from "@/app/candidate/useBehavioralTracking";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/app/components/ui/dialog";

function formatClock(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const mm = String(Math.floor(s / 60)).padStart(2, "0");
  const ss = String(s % 60).padStart(2, "0");
  return `${mm}:${ss}`;
}

function attemptStorageKey(userId: string | undefined, examId: string) {
  return `candidate_attempt_v1:${userId ?? "anon"}:${examId}`;
}

export default function CandidateExam() {
  const { examId } = useParams();
  const navigate = useNavigate();
  const { user } = useCandidateAuth();

  const [detail, setDetail] = useState<CandidateExamDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [attempt, setAttempt] = useState<CandidateAttempt | null>(null);
  const [showTimeoutDialog, setShowTimeoutDialog] = useState(false);
  const [behaviorWarning, setBehaviorWarning] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(Boolean(document.fullscreenElement));

  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFs);
    return () => document.removeEventListener("fullscreenchange", onFs);
  }, []);

  useEffect(() => {
    if (!examId) return;
    let isMounted = true;
    setIsLoading(true);
    setErrorMessage(null);

    candidateRepo
      .getExamDetail(examId)
      .then((data) => {
        if (!isMounted) return;
        if (!data) {
          setDetail(null);
          setErrorMessage("Exam not found.");
          return;
        }
        setDetail(data);
      })
      .catch((err: unknown) => {
        if (!isMounted) return;
        const msg = err instanceof Error ? err.message : "Failed to load exam.";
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

  // Initialize / restore attempt once we have the exam detail.
  useEffect(() => {
    if (!detail) return;
    if (!examId) return;

    const key = attemptStorageKey(user?.id, examId);
    const restored = (() => {
      try {
        const raw = localStorage.getItem(key);
        if (!raw) return null;
        const parsed = JSON.parse(raw) as CandidateAttempt;
        if (!parsed?.examId || parsed.examId !== examId) return null;
        if (!parsed?.startedAtIso || typeof parsed.remainingSeconds !== "number") return null;
        if (!parsed?.answers || !Array.isArray(parsed.answers)) return null;
        return parsed;
      } catch {
        return null;
      }
    })();

    if (restored?.status === "completed") {
      navigate(`/candidate/exams/${examId}/completed`, { replace: true });
      return;
    }

    const baseAttempt: CandidateAttempt =
      restored ?? {
        examId,
        startedAtIso: new Date().toISOString(),
        remainingSeconds: Math.max(1, Math.floor(detail.durationMinutes * 60)),
        currentIndex: 0,
        answers: [],
        status: "in_progress",
      };

    setAttempt(baseAttempt);
  }, [detail, examId, navigate, user?.id]);

  // Persist attempt.
  useEffect(() => {
    if (!attempt || !examId) return;
    const key = attemptStorageKey(user?.id, examId);
    try {
      localStorage.setItem(key, JSON.stringify(attempt));
    } catch {
      // Best-effort persistence; exam runner remains usable without storage.
    }
  }, [attempt, examId, user?.id]);

  // Timer tick.
  useEffect(() => {
    if (!attempt) return;
    if (attempt.status !== "in_progress") return;
    if (timerRef.current) window.clearInterval(timerRef.current);

    timerRef.current = window.setInterval(() => {
      setAttempt((prev) => {
        if (!prev) return prev;
        if (prev.status !== "in_progress") return prev;
        const nextRemaining = Math.max(0, prev.remainingSeconds - 1);
        if (nextRemaining <= 0) {
          return { ...prev, remainingSeconds: 0, status: "timed_out" };
        }
        return { ...prev, remainingSeconds: nextRemaining };
      });
    }, 1000);

    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      timerRef.current = null;
    };
  }, [attempt?.status]);

  useBehavioralTracking({
    enabled: Boolean(detail),
    attempt,
    onEvent: (evt) => {
      setAttempt((prev) => {
        if (!prev) return prev;
        const nextEvents = [...(prev.behavioralEvents ?? []), evt];
        return { ...prev, behavioralEvents: nextEvents };
      });

      if (evt.type === "tab_hidden") {
        setBehaviorWarning("Tab switch detected. Please stay on the exam screen.");
      } else if (evt.type === "fullscreen_exit") {
        setBehaviorWarning("Fullscreen exit detected. Please return to fullscreen to continue smoothly.");
      }
    },
  });

  // Open timeout dialog when status flips.
  useEffect(() => {
    if (!attempt) return;
    if (attempt.status === "timed_out") {
      setShowTimeoutDialog(true);
    }
  }, [attempt?.status]);

  const question = useMemo(() => {
    if (!detail || !attempt) return null;
    return detail.questions[attempt.currentIndex] ?? null;
  }, [attempt, detail]);

  const answerForQuestion = useMemo(() => {
    if (!question || !attempt) return null;
    return attempt.answers.find((a) => a.questionId === question.id) ?? null;
  }, [attempt, question]);

  const setAnswer = (next: CandidateAnswer) => {
    setAttempt((prev) => {
      if (!prev) return prev;
      const rest = prev.answers.filter((a) => a.questionId !== next.questionId);
      return { ...prev, answers: [...rest, next] };
    });
  };

  const goNext = () => {
    if (!detail || !attempt) return;
    const lastIndex = detail.questions.length - 1;
    if (attempt.currentIndex >= lastIndex) {
      setAttempt({ ...attempt, status: "completed" });
      navigate(`/candidate/exams/${detail.id}/completed`);
      return;
    }
    setAttempt({ ...attempt, currentIndex: Math.min(lastIndex, attempt.currentIndex + 1) });
  };

  const skip = () => {
    goNext();
  };

  const submitFromTimeout = () => {
    if (!attempt) return;
    setAttempt({ ...attempt, status: "timed_out" });
    navigate("/candidate/dashboard", { replace: true });
  };

  const behaviorSummary = useMemo(() => {
    const events = attempt?.behavioralEvents ?? [];
    const tabHiddenCount = events.filter((e) => e.type === "tab_hidden").length;
    const fullscreenExitCount = events.filter((e) => e.type === "fullscreen_exit").length;
    return { tabHiddenCount, fullscreenExitCount };
  }, [attempt?.behavioralEvents]);

  const enterFullscreen = async () => {
    try {
      if (document.fullscreenElement) return;
      await document.documentElement.requestFullscreen();
    } catch {
      const atIso = new Date().toISOString();
      setAttempt((prev) => {
        if (!prev) return prev;
        const nextEvents = [...(prev.behavioralEvents ?? []), { type: "fullscreen_enter_failed", atIso } as const];
        return { ...prev, behavioralEvents: nextEvents };
      });
      setBehaviorWarning("Your browser blocked fullscreen. You can continue without fullscreen.");
    }
  };

  return (
    <CandidateShell navbarLabel="Akij Resource" showUser={true}>
      <div className="max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-[80px] py-[40px]">
        {errorMessage ? (
          <div className="p-[16px] rounded-[12px] border border-[#fecaca] bg-[#fef2f2] text-[#991b1b]">
            {errorMessage}
          </div>
        ) : isLoading ? (
          <div className="text-[#64748b] font-['Inter:Regular',sans-serif] text-[14px]">
            Loading…
          </div>
        ) : !detail || !attempt || !question ? (
          <div className="bg-white rounded-[16px] border border-[#e5e7eb] p-[24px]">
            <p className="text-[#334155] font-['Inter:Semi_Bold',sans-serif] font-semibold text-[16px]">
              Exam unavailable
            </p>
            <p className="text-[#64748b] text-[14px] mt-[6px] font-['Inter:Regular',sans-serif]">
              We couldn’t load the exam details. Please return to the dashboard and try again.
            </p>
            <div className="mt-[16px]">
              <button
                type="button"
                onClick={() => navigate("/candidate/dashboard")}
                className="rounded-[12px] border border-[#e5e7eb] px-[18px] py-[10px] hover:bg-[#f9fafb] transition-colors font-['Inter:Semi_Bold',sans-serif] font-semibold text-[14px] text-[#334155]"
              >
                Back to Dashboard
              </button>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-[16px] border border-[#e5e7eb] p-[16px] sm:p-[24px]">
            <div className="flex flex-col gap-[12px] md:flex-row md:items-center md:justify-between mb-[18px]">
              <div className="min-w-0">
                <p className="font-['Inter:Semi_Bold',sans-serif] font-semibold text-[16px] text-[#0f172a] truncate">
                  {detail.title}
                </p>
                <p className="font-['Inter:Regular',sans-serif] text-[13px] text-[#64748b] mt-[4px]">
                  Question {attempt.currentIndex + 1} of {detail.questions.length}
                </p>
              </div>

              <div className="flex flex-col gap-[10px] sm:flex-row sm:items-center sm:justify-end">
                <div className="flex flex-wrap items-center gap-[8px]">
                  {behaviorSummary.tabHiddenCount > 0 || behaviorSummary.fullscreenExitCount > 0 ? (
                    <div className="rounded-[999px] border border-[#fde68a] bg-[#fffbeb] px-[10px] py-[6px] text-[12px] text-[#92400e] font-['Inter:Medium',sans-serif] font-medium">
                      Behavior: {behaviorSummary.tabHiddenCount} tab • {behaviorSummary.fullscreenExitCount} fs
                    </div>
                  ) : (
                    <div className="rounded-[999px] border border-[#e5e7eb] bg-white px-[10px] py-[6px] text-[12px] text-[#64748b] font-['Inter:Medium',sans-serif] font-medium">
                      Behavior: OK
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-[10px]">
                <button
                  type="button"
                  onClick={enterFullscreen}
                  className="w-full sm:w-auto rounded-[12px] border border-[#e5e7eb] px-[12px] py-[8px] hover:bg-[#f9fafb] transition-colors font-['Inter:Semi_Bold',sans-serif] font-semibold text-[13px] text-[#334155]"
                >
                  {isFullscreen ? "Fullscreen On" : "Enter Fullscreen"}
                </button>
                <div className="rounded-[12px] border border-[#e5e7eb] px-[12px] py-[8px] bg-white flex items-center gap-[8px]">
                  <div className="size-[18px] text-[#6633ff]">
                    <svg width="18" height="18" fill="none" viewBox="0 0 24 24">
                      <path
                        d="M12 8v4l3 2"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                  <span className="font-['Inter:Semi_Bold',sans-serif] font-semibold text-[14px] text-[#0f172a]">
                    {formatClock(attempt.remainingSeconds)}
                  </span>
                </div>
                </div>
              </div>
            </div>

            {behaviorWarning ? (
              <div className="mb-[14px] rounded-[12px] border border-[#fde68a] bg-[#fffbeb] px-[12px] py-[10px] text-[#92400e] text-[13px] flex items-start justify-between gap-[10px]">
                <span className="font-['Inter:Regular',sans-serif]">{behaviorWarning}</span>
                <button
                  type="button"
                  onClick={() => setBehaviorWarning(null)}
                  className="shrink-0 font-['Inter:Semi_Bold',sans-serif] font-semibold hover:underline"
                >
                  Dismiss
                </button>
              </div>
            ) : null}

            <div className="rounded-[12px] border border-[#e5e7eb] p-[16px] sm:p-[20px]">
              <p className="font-['Inter:Semi_Bold',sans-serif] font-semibold text-[15px] text-[#0f172a]">
                {question.prompt}
              </p>

              {question.type === "radio" ? (
                <div className="mt-[14px] flex flex-col gap-[12px]">
                  {question.options.map((opt, idx) => {
                    const selectedIndex =
                      answerForQuestion?.type === "radio" ? answerForQuestion.selectedIndex : null;
                    const checked = selectedIndex === idx;
                    return (
                      <label
                        key={idx}
                        className="flex items-center gap-[10px] rounded-[12px] border border-[#e5e7eb] px-[14px] py-[12px] hover:bg-[#f9fafb] cursor-pointer"
                      >
                        <input
                          type="radio"
                          name={`q_${question.id}`}
                          checked={checked}
                          onChange={() =>
                            setAnswer({ questionId: question.id, type: "radio", selectedIndex: idx })
                          }
                          className="size-[16px] accent-[#6633ff]"
                        />
                        <span className="font-['Inter:Regular',sans-serif] text-[14px] text-[#334155]">
                          {opt}
                        </span>
                      </label>
                    );
                  })}
                </div>
              ) : question.type === "checkbox" ? (
                <div className="mt-[14px] flex flex-col gap-[12px]">
                  {question.options.map((opt, idx) => {
                    const selectedIndexes =
                      answerForQuestion?.type === "checkbox" ? answerForQuestion.selectedIndexes : [];
                    const checked = selectedIndexes.includes(idx);
                    return (
                      <label
                        key={idx}
                        className="flex items-center gap-[10px] rounded-[12px] border border-[#e5e7eb] px-[14px] py-[12px] hover:bg-[#f9fafb] cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => {
                            const next = checked
                              ? selectedIndexes.filter((x) => x !== idx)
                              : [...selectedIndexes, idx];
                            setAnswer({ questionId: question.id, type: "checkbox", selectedIndexes: next });
                          }}
                          className="size-[16px] accent-[#6633ff]"
                        />
                        <span className="font-['Inter:Regular',sans-serif] text-[14px] text-[#334155]">
                          {opt}
                        </span>
                      </label>
                    );
                  })}
                </div>
              ) : (
                <div className="mt-[14px]">
                  <textarea
                    value={answerForQuestion?.type === "text" ? answerForQuestion.text : ""}
                    onChange={(e) =>
                      setAnswer({ questionId: question.id, type: "text", text: e.target.value })
                    }
                    placeholder="Write your answer..."
                    rows={6}
                    className="w-full rounded-[12px] border border-[#e5e7eb] p-[12px] font-['Inter:Regular',sans-serif] text-[14px] text-[#334155] placeholder:text-[#94a3b8] outline-none focus:border-[#6633ff]"
                  />
                </div>
              )}
            </div>

            <div className="mt-[18px] flex flex-col gap-[12px] sm:flex-row sm:items-center sm:justify-between">
              <button
                type="button"
                onClick={() => navigate("/candidate/dashboard")}
                className="w-full sm:w-auto rounded-[12px] border border-[#e5e7eb] px-[18px] py-[10px] hover:bg-[#f9fafb] transition-colors font-['Inter:Semi_Bold',sans-serif] font-semibold text-[14px] text-[#334155]"
              >
                Back to Dashboard
              </button>

              <div className="flex flex-col gap-[10px] sm:flex-row sm:items-center">
                <button
                  type="button"
                  onClick={skip}
                  className="w-full sm:w-auto rounded-[12px] border border-[#e5e7eb] px-[18px] py-[10px] hover:bg-[#f9fafb] transition-colors font-['Inter:Semi_Bold',sans-serif] font-semibold text-[14px] text-[#334155]"
                >
                  Skip
                </button>

                <button
                  type="button"
                  onClick={goNext}
                  className="w-full sm:w-auto bg-[#6633ff] rounded-[12px] px-[18px] py-[10px] flex items-center justify-center hover:bg-[#5522dd] transition-colors font-['Inter:Semi_Bold',sans-serif] font-semibold text-[14px] text-white"
                >
                  {attempt.currentIndex >= detail.questions.length - 1 ? "Submit" : "Save & Continue"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <Dialog open={showTimeoutDialog} onOpenChange={setShowTimeoutDialog}>
        <DialogContent className="max-w-[520px] rounded-[16px]">
          <DialogHeader className="text-left">
            <DialogTitle className="font-['Inter:Semi_Bold',sans-serif] font-semibold text-[#0f172a]">
              Timeout!
            </DialogTitle>
            <DialogDescription className="font-['Inter:Regular',sans-serif] text-[#64748b]">
              Your exam time is over. Your answers have been submitted automatically.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="sm:justify-end">
            <button
              type="button"
              onClick={submitFromTimeout}
              className="w-full sm:w-auto bg-[#6633ff] rounded-[12px] px-[18px] py-[10px] hover:bg-[#5522dd] transition-colors font-['Inter:Semi_Bold',sans-serif] font-semibold text-[14px] text-white"
            >
              Back to Dashboard
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </CandidateShell>
  );
}

