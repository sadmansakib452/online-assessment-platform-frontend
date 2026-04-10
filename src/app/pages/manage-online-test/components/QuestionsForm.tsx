import { FormEvent, useEffect, useMemo, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/app/components/ui/dialog";
import type { ExamQuestion, ExamQuestionOption, QuestionType } from "@/app/types/employer";

interface QuestionsFormProps {
  formData: any;
  updateFormData: (field: string, value: unknown) => void;
  onBack: () => void;
  onCreateTest: (questions: unknown) => Promise<void>;
  submitLabel?: string;
}

type QuestionDraft = ExamQuestion;
type QuestionOptionDraft = ExamQuestionOption;

type EditMode =
  | { mode: "create" }
  | { mode: "edit"; questionId: string };

function createId(prefix: string) {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
}

function createEmptyDraft(): QuestionDraft {
  return {
    id: createId("q"),
    score: 1,
    type: "checkbox",
    prompt: "",
    options: [
      { id: createId("opt"), text: "", isCorrect: false },
      { id: createId("opt"), text: "", isCorrect: false },
      { id: createId("opt"), text: "", isCorrect: false },
    ],
    textAnswer: "",
  };
}

function validateDraft(draft: QuestionDraft): string | null {
  if (!draft.prompt.trim()) return "Question text is required.";
  if (!Number.isFinite(draft.score) || draft.score <= 0) return "Score must be a positive number.";

  if (draft.type === "text") {
    if (!draft.textAnswer.trim()) return "Answer text is required for Text questions.";
    return null;
  }

  const nonEmptyOptions = draft.options.filter((o) => o.text.trim().length > 0);
  if (nonEmptyOptions.length < 2) return "At least two options are required.";

  const correctCount = draft.options.filter((o) => o.isCorrect).length;
  if (draft.type === "radio" && correctCount !== 1) return "Radio questions must have exactly one correct option.";
  if (draft.type === "checkbox" && correctCount < 1) return "Select at least one correct option.";

  return null;
}

export default function QuestionsForm({
  formData,
  updateFormData,
  onBack,
  onCreateTest,
  submitLabel,
}: QuestionsFormProps) {
  const [questions, setQuestions] = useState<QuestionDraft[]>(() => {
    const existing = formData?.questions;
    return Array.isArray(existing) ? (existing as QuestionDraft[]) : [];
  });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [draft, setDraft] = useState<QuestionDraft>(() => createEmptyDraft());
  const [draftError, setDraftError] = useState<string | null>(null);
  const [editMode, setEditMode] = useState<EditMode>({ mode: "create" });
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const primaryLabel = submitLabel ?? "Create Test";

  useEffect(() => {
    const existing = formData?.questions;
    if (Array.isArray(existing)) {
      setQuestions(existing as QuestionDraft[]);
    }
  }, [formData?.questions]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
  };

  const syncToParent = (next: QuestionDraft[]) => {
    // Keep parent form data in sync so edit mode can rehydrate.
    updateFormData("questions", next);
  };

  const addQuestion = () => {
    setDraftError(null);
    setDraft(createEmptyDraft());
    setEditMode({ mode: "create" });
    setIsModalOpen(true);
  };

  const optionLabels = useMemo(() => ["A", "B", "C", "D", "E", "F"], []);

  const saveDraft = (mode: "save" | "save_add_more") => {
    const error = validateDraft(draft);
    setDraftError(error);
    if (error) return;

    if (editMode.mode === "edit") {
      setQuestions((prev) => {
        const next = prev.map((q) => (q.id === editMode.questionId ? draft : q));
        syncToParent(next);
        return next;
      });
    } else {
      setQuestions((prev) => {
        const next = [...prev, draft];
        syncToParent(next);
        return next;
      });
    }

    if (mode === "save_add_more") {
      setDraft(createEmptyDraft());
      setDraftError(null);
      setEditMode({ mode: "create" });
      return;
    }

    setIsModalOpen(false);
  };

  const typeLabel = (type: QuestionType) => {
    if (type === "radio") return "MCQ";
    if (type === "checkbox") return "Checkbox";
    return "Text";
  };

  const handleRemoveQuestion = (id: string) => {
    setQuestions((prev) => {
      const next = prev.filter((q) => q.id !== id);
      syncToParent(next);
      return next;
    });
  };

  const handleEditQuestion = (q: QuestionDraft) => {
    setDraftError(null);
    setDraft(q);
    setEditMode({ mode: "edit", questionId: q.id });
    setIsModalOpen(true);
  };

  const handleDeleteFromModal = () => {
    if (editMode.mode === "edit") {
      handleRemoveQuestion(editMode.questionId);
      setIsModalOpen(false);
      setEditMode({ mode: "create" });
      setDraft(createEmptyDraft());
      setDraftError(null);
      return;
    }

    // In create mode, "delete" means discard draft and close.
    setIsModalOpen(false);
    setEditMode({ mode: "create" });
    setDraft(createEmptyDraft());
    setDraftError(null);
  };

  return (
    <div className="bg-white rounded-[16px] border border-[#e5e7eb] p-[24px]">
      <form
        onSubmit={async (e) => {
          handleSubmit(e);
          setSubmitError(null);
          if (questions.length === 0) {
            setSubmitError("Please add at least one question before creating the test.");
            return;
          }
          setIsSubmitting(true);
          try {
            await onCreateTest(questions);
          } catch (err) {
            const msg = err instanceof Error ? err.message : "Failed to create test.";
            setSubmitError(msg);
          } finally {
            setIsSubmitting(false);
          }
        }}
        className="flex flex-col gap-[24px]"
      >
        <h2 className="font-['Inter:Semi_Bold',sans-serif] font-semibold text-[18px] text-[#334155]">
          Questions Sets
        </h2>

        {submitError ? (
          <div className="rounded-[12px] border border-[#fecaca] bg-[#fef2f2] px-[12px] py-[10px] text-[#991b1b] text-[14px]">
            {submitError}
          </div>
        ) : null}

        {/* Empty State or Questions List */}
        {questions.length === 0 ? (
          <div className="bg-[#f9fafb] rounded-[12px] border border-[#e5e7eb] p-[24px]">
            <button
              type="button"
              onClick={addQuestion}
              className="w-full bg-[#6633ff] rounded-[12px] px-[24px] py-[14px] flex items-center justify-center hover:bg-[#5522dd] transition-colors"
            >
              <span className="font-['Inter:Semi_Bold',sans-serif] font-semibold text-[14px] text-white">
                Add Question
              </span>
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-[16px]">
            {questions.map((q, index) => (
              <div key={q.id} className="border border-[#e5e7eb] rounded-[16px] p-[20px]">
                <div className="flex flex-col gap-[10px] sm:flex-row sm:items-center sm:justify-between mb-[10px]">
                  <p className="font-['Inter:Semi_Bold',sans-serif] font-semibold text-[14px] text-[#334155]">
                    Question {index + 1}
                  </p>
                  <div className="flex flex-wrap items-center gap-[8px]">
                    <span className="rounded-[8px] border border-[#e5e7eb] px-[10px] py-[4px] text-[12px] text-[#64748b]">
                      {typeLabel(q.type)}
                    </span>
                    <span className="rounded-[8px] border border-[#e5e7eb] px-[10px] py-[4px] text-[12px] text-[#64748b]">
                      {q.score} pt
                    </span>
                  </div>
                </div>

                <p className="font-['Inter:Semi_Bold',sans-serif] font-semibold text-[14px] text-[#0f172a] mb-[12px]">
                  {q.prompt}
                </p>

                {q.type === "text" ? (
                  <p className="font-['Inter:Regular',sans-serif] text-[13px] text-[#64748b] leading-relaxed">
                    {q.textAnswer}
                  </p>
                ) : (
                  <div className="space-y-[8px]">
                    {q.options
                      .filter((o) => o.text.trim().length > 0)
                      .map((opt, optIdx) => {
                        const label = optionLabels[optIdx] ?? String(optIdx + 1);
                        return (
                          <div
                            key={opt.id}
                            className="flex items-center justify-between rounded-[10px] bg-[#f3f4f6] px-[12px] py-[10px]"
                          >
                            <p className="font-['Inter:Regular',sans-serif] text-[13px] text-[#334155]">
                              {label}. {opt.text}
                            </p>
                            {opt.isCorrect ? (
                              <div className="size-[18px] flex items-center justify-center">
                                <svg width="18" height="18" fill="none" viewBox="0 0 24 24">
                                  <path
                                    d="M20 6 9 17l-5-5"
                                    stroke="#22c55e"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  />
                                </svg>
                              </div>
                            ) : null}
                          </div>
                        );
                      })}
                  </div>
                )}

                <div className="flex flex-col gap-[10px] sm:flex-row sm:items-center sm:justify-between mt-[14px] pt-[12px] border-t border-[#e5e7eb]">
                  <button
                    type="button"
                    onClick={() => handleEditQuestion(q)}
                    className="w-full sm:w-auto text-left text-[#6633ff] font-['Inter:Medium',sans-serif] font-medium text-[14px]"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemoveQuestion(q.id)}
                    className="w-full sm:w-auto text-left sm:text-right text-[#ef4444] font-['Inter:Medium',sans-serif] font-medium text-[14px]"
                  >
                    Remove From Exam
                  </button>
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={addQuestion}
              className="w-full bg-[#6633ff] rounded-[12px] px-[24px] py-[14px] flex items-center justify-center hover:bg-[#5522dd] transition-colors"
            >
              <span className="font-['Inter:Semi_Bold',sans-serif] font-semibold text-[14px] text-white">
                Add Question
              </span>
            </button>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col gap-[12px] sm:flex-row sm:justify-between pt-[8px] border-t border-[#e5e7eb]">
          <button
            type="button"
            onClick={onBack}
            className="w-full sm:w-auto flex items-center justify-center gap-[6px] py-[12px] px-[24px] rounded-[12px] border border-[#e5e7eb] hover:bg-[#f9fafb] transition-colors"
          >
            <span className="font-['Inter:Semi_Bold',sans-serif] font-semibold text-[14px] text-[#334155]">
              Back
            </span>
          </button>
          
          <button
            type="submit"
            className="w-full sm:w-auto flex items-center justify-center gap-[6px] py-[12px] px-[24px] rounded-[12px] bg-[#6633ff] text-white hover:bg-[#5522dd] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={questions.length === 0 || isSubmitting}
          >
            <span className="font-['Inter:Semi_Bold',sans-serif] font-semibold text-[14px]">
              {isSubmitting ? `${primaryLabel}...` : primaryLabel}
            </span>
          </button>
        </div>
      </form>

      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="sm:max-w-[900px]">
          <DialogHeader>
            <DialogTitle className="flex flex-col gap-[12px] sm:flex-row sm:items-center sm:justify-between sm:gap-[16px]">
              <div className="flex items-center gap-[10px]">
                <div className="size-[22px] rounded-full border border-[#e5e7eb] flex items-center justify-center text-[12px] text-[#334155]">
                  {editMode.mode === "edit"
                    ? Math.max(
                        1,
                        questions.findIndex((q) => q.id === editMode.questionId) + 1
                      )
                    : questions.length + 1}
                </div>
                <span>
                  {editMode.mode === "edit" ? "Question" : "Question"}{" "}
                  {editMode.mode === "edit"
                    ? Math.max(
                        1,
                        questions.findIndex((q) => q.id === editMode.questionId) + 1
                      )
                    : questions.length + 1}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-[12px]">
                <div className="flex items-center gap-[8px]">
                  <span className="text-[12px] text-[#64748b]">Score:</span>
                  <input
                    type="number"
                    value={draft.score}
                    onChange={(e) => setDraft((p) => ({ ...p, score: Number(e.target.value) }))}
                    className="w-[70px] rounded-[8px] border border-[#e5e7eb] px-[10px] py-[6px] text-[12px] outline-none"
                  />
                </div>
                <select
                  value={draft.type}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      type: e.target.value as QuestionType,
                      // Reset correctness if switching to radio to avoid invalid multiple-correct state.
                      options:
                        e.target.value === "radio"
                          ? p.options.map((o, idx) => ({ ...o, isCorrect: idx === 0 }))
                          : p.options,
                    }))
                  }
                  className="rounded-[8px] border border-[#e5e7eb] px-[10px] py-[6px] text-[12px] outline-none"
                >
                  <option value="checkbox">Checkbox</option>
                  <option value="radio">Radio</option>
                  <option value="text">Text</option>
                </select>

                <button
                  type="button"
                  onClick={handleDeleteFromModal}
                  className="size-[34px] rounded-[10px] border border-[#e5e7eb] hover:bg-[#f9fafb] transition-colors flex items-center justify-center"
                  aria-label={editMode.mode === "edit" ? "Delete question" : "Discard question"}
                  title={editMode.mode === "edit" ? "Delete question" : "Discard"}
                >
                  <svg width="18" height="18" fill="none" viewBox="0 0 24 24">
                    <path
                      d="M3 6h18"
                      stroke="#64748b"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"
                      stroke="#64748b"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"
                      stroke="#64748b"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M10 11v6M14 11v6"
                      stroke="#64748b"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              </div>
            </DialogTitle>
          </DialogHeader>

          {draftError ? (
            <div className="rounded-[12px] border border-[#fecaca] bg-[#fef2f2] px-[12px] py-[10px] text-[#991b1b] text-[14px]">
              {draftError}
            </div>
          ) : null}

          {/* Prompt */}
          <div className="rounded-[12px] border border-[#e5e7eb] p-[12px]">
            <textarea
              value={draft.prompt}
              onChange={(e) => setDraft((p) => ({ ...p, prompt: e.target.value }))}
              placeholder="Write your question…"
              className="w-full min-h-[100px] resize-none outline-none text-[14px] text-[#334155] placeholder:text-[#94a3b8]"
            />
          </div>

          {/* Options / Text Answer */}
          {draft.type === "text" ? (
            <div className="rounded-[12px] border border-[#e5e7eb] p-[12px]">
              <div className="flex items-center gap-[10px] mb-[8px]">
                <div className="size-[22px] rounded-full border border-[#e5e7eb] flex items-center justify-center text-[12px] text-[#334155]">
                  A
                </div>
                <p className="text-[12px] text-[#64748b]">Answer</p>
              </div>
              <textarea
                value={draft.textAnswer}
                onChange={(e) => setDraft((p) => ({ ...p, textAnswer: e.target.value }))}
                placeholder="Write expected answer…"
                className="w-full min-h-[80px] resize-none outline-none text-[14px] text-[#334155] placeholder:text-[#94a3b8]"
              />
            </div>
          ) : (
            <div className="space-y-[10px]">
              {draft.options.map((opt, idx) => (
                <div key={opt.id} className="rounded-[12px] border border-[#e5e7eb] p-[12px]">
                  <div className="flex items-center justify-between mb-[8px]">
                    <div className="flex items-center gap-[10px]">
                      <div className="size-[22px] rounded-full border border-[#e5e7eb] flex items-center justify-center text-[12px] text-[#334155]">
                        {optionLabels[idx] ?? String(idx + 1)}
                      </div>

                      <label className="flex items-center gap-[8px] text-[12px] text-[#64748b] select-none">
                        <input
                          type={draft.type === "radio" ? "radio" : "checkbox"}
                          name="correct"
                          checked={opt.isCorrect}
                          onChange={(e) => {
                            const checked = e.target.checked;
                            setDraft((p) => ({
                              ...p,
                              options: p.options.map((o) => {
                                if (o.id !== opt.id) {
                                  return p.type === "radio" && checked ? { ...o, isCorrect: false } : o;
                                }
                                return { ...o, isCorrect: checked };
                              }),
                            }));
                          }}
                        />
                        Set as correct answer
                      </label>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setDraft((p) => ({
                          ...p,
                          options: p.options.filter((o) => o.id !== opt.id),
                        }))
                      }
                      className="size-[32px] rounded-[10px] border border-[#e5e7eb] hover:bg-[#f9fafb] transition-colors flex items-center justify-center"
                      aria-label="Remove option"
                      title="Remove"
                    >
                      <svg width="16" height="16" fill="none" viewBox="0 0 24 24">
                        <path
                          d="M3 6h18"
                          stroke="#64748b"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <path
                          d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"
                          stroke="#64748b"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <path
                          d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"
                          stroke="#64748b"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </button>
                  </div>

                  <input
                    value={opt.text}
                    onChange={(e) => {
                      const v = e.target.value;
                      setDraft((p) => ({
                        ...p,
                        options: p.options.map((o) => (o.id === opt.id ? { ...o, text: v } : o)),
                      }));
                    }}
                    placeholder="Option text…"
                    className="w-full rounded-[10px] border border-[#e5e7eb] px-[12px] py-[10px] text-[14px] outline-none"
                  />
                </div>
              ))}

              <button
                type="button"
                onClick={() =>
                  setDraft((p) => ({
                    ...p,
                    options: [...p.options, { id: createId("opt"), text: "", isCorrect: false }],
                  }))
                }
                className="text-[#6633ff] font-['Inter:Medium',sans-serif] font-medium text-[14px]"
              >
                + Another options
              </button>
            </div>
          )}

          {/* Footer actions */}
          <div className="flex flex-col gap-[12px] sm:flex-row sm:items-center sm:justify-end pt-[10px]">
            <button
              type="button"
              onClick={() => saveDraft("save")}
              className="w-full sm:w-auto rounded-[12px] border border-[#6633ff] px-[28px] py-[12px] text-[#6633ff] hover:bg-[#f0ebff] transition-colors font-['Inter:Semi_Bold',sans-serif] font-semibold text-[14px]"
            >
              Save
            </button>
            <button
              type="button"
              onClick={() => saveDraft("save_add_more")}
              className="w-full sm:w-auto rounded-[12px] bg-[#6633ff] px-[28px] py-[12px] text-white hover:bg-[#5522dd] transition-colors font-['Inter:Semi_Bold',sans-serif] font-semibold text-[14px]"
            >
              Save &amp; Add More
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
