import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router";
import StepIndicator from "./components/StepIndicator";
import BasicInfoForm from "./components/BasicInfoForm";
import QuestionsForm from "./components/QuestionsForm";
import { EmployerShell } from "@/app/components/employer/EmployerShell";
import { employerRepo } from "@/app/data/repos/employerRepo";
import type { Exam, ExamQuestion } from "@/app/types/employer";

export default function ManageOnlineTest() {
  const navigate = useNavigate();
  const { examId } = useParams();
  const isEdit = Boolean(examId);

  const [currentStep, setCurrentStep] = useState<1 | 2>(1);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isBasicInfoEditable, setIsBasicInfoEditable] = useState(false);
  const [formData, setFormData] = useState({
    // Basic Info
    testTitle: "",
    totalCandidates: "",
    totalSlots: "",
    totalQuestionSet: "",
    questionType: "",
    startTime: "",
    endTime: "",
    duration: "",
    // Questions
    questions: [] as ExamQuestion[],
  });

  useEffect(() => {
    if (!examId) return;

    let isMounted = true;
    setIsLoading(true);
    setErrorMessage(null);

    employerRepo
      .getExamById(examId)
      .then((exam) => {
        if (!isMounted) return;
        if (!exam) {
          setErrorMessage("Exam not found.");
          return;
        }

        setFormData({
          testTitle: exam.title ?? "",
          totalCandidates:
            exam.basicInfo?.totalCandidates !== undefined && exam.basicInfo?.totalCandidates !== null
              ? String(exam.basicInfo.totalCandidates)
              : exam.candidatesCount !== null && exam.candidatesCount !== undefined
                ? String(exam.candidatesCount)
                : "",
          totalSlots:
            exam.basicInfo?.totalSlots !== undefined && exam.basicInfo?.totalSlots !== null
              ? String(exam.basicInfo.totalSlots)
              : exam.examSlotCount !== null && exam.examSlotCount !== undefined
                ? String(exam.examSlotCount)
                : "",
          totalQuestionSet:
            exam.basicInfo?.totalQuestionSet !== undefined && exam.basicInfo?.totalQuestionSet !== null
              ? String(exam.basicInfo.totalQuestionSet)
              : exam.questionSetCount !== null && exam.questionSetCount !== undefined
                ? String(exam.questionSetCount)
                : "",
          questionType: exam.basicInfo?.questionType ?? "",
          startTime: exam.basicInfo?.startTime ?? "",
          endTime: exam.basicInfo?.endTime ?? "",
          duration:
            exam.basicInfo?.durationMinutes !== undefined && exam.basicInfo?.durationMinutes !== null
              ? String(exam.basicInfo.durationMinutes)
              : "",
          questions: Array.isArray(exam.questions) ? exam.questions : [],
        });

        // Screen 9 behavior: start with Basic Info summary (read-only).
        setIsBasicInfoEditable(false);
        setCurrentStep(1);
      })
      .catch((err) => {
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

  const handleNext = () => {
    if (currentStep === 1) {
      setCurrentStep(2);
    }
  };

  const handleBack = () => {
    if (currentStep === 2) {
      setCurrentStep(1);
    }
  };

  const updateFormData = (field: string, value: unknown) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const basicInfoSummaryRows = useMemo(() => {
    const labelOrDash = (v: string) => (String(v ?? "").trim() ? String(v) : "—");
    return [
      { label: "Online Test Title", value: labelOrDash(formData.testTitle) },
      { label: "Total Candidates", value: labelOrDash(formData.totalCandidates) },
      { label: "Total Slots", value: labelOrDash(formData.totalSlots) },
      { label: "Total Question Set", value: labelOrDash(formData.totalQuestionSet) },
      { label: "Duration Per Slots (Minutes)", value: labelOrDash(formData.duration) },
      { label: "Question Type", value: labelOrDash(formData.questionType) },
    ] as const;
  }, [
    formData.duration,
    formData.questionType,
    formData.testTitle,
    formData.totalCandidates,
    formData.totalQuestionSet,
    formData.totalSlots,
  ]);

  const parseNullableNumber = (raw: string): number | null => {
    const trimmed = String(raw ?? "").trim();
    if (!trimmed) return null;
    const n = Number(trimmed);
    return Number.isFinite(n) ? n : null;
  };

  const buildExamPayload = (id?: string, questionsOverride?: ExamQuestion[]): Exam => {
    const totalCandidates = parseNullableNumber(formData.totalCandidates);
    const totalSlots = parseNullableNumber(formData.totalSlots);
    const totalQuestionSet = parseNullableNumber(formData.totalQuestionSet);
    const durationMinutes = parseNullableNumber(formData.duration);

    return {
      id: id ?? "",
      title: String(formData.testTitle ?? "").trim(),
      candidatesCount: totalCandidates,
      examSlotCount: totalSlots,
      questionSetCount: totalQuestionSet,
      basicInfo: {
        totalCandidates,
        totalSlots,
        totalQuestionSet,
        questionType: String(formData.questionType ?? "").trim() || undefined,
        startTime: String(formData.startTime ?? "").trim() || undefined,
        endTime: String(formData.endTime ?? "").trim() || undefined,
        durationMinutes,
      },
      questions: questionsOverride ?? (Array.isArray(formData.questions) ? formData.questions : []),
    };
  };

  return (
    <EmployerShell navbarLabel="Online Test" showUser={true}>
      <div className="w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-[80px] py-[40px]">
        {/* Header Card */}
        <div className="bg-white rounded-[16px] border border-[#e5e7eb] p-[24px] mb-[24px]">
          <div className="flex flex-col gap-[24px]">
            <h1 className="font-['Inter:Semi_Bold',sans-serif] font-semibold text-[20px] text-[#334155]">
              Manage Online Test
            </h1>
            
            <div className="flex flex-col gap-[12px] sm:flex-row sm:items-center sm:justify-between">
              <StepIndicator currentStep={currentStep} />
              
              <button
                onClick={() => navigate("/dashboard")}
                className="flex items-center justify-center gap-[6px] py-[10px] rounded-[12px] border border-[#e5e7eb] w-full sm:w-[180px] hover:bg-[#f9fafb] transition-colors"
              >
                <span className="font-['Inter:Semi_Bold',sans-serif] font-semibold text-[14px] text-[#334155]">
                  Back to Dashboard
                </span>
              </button>
            </div>
          </div>
        </div>

        {errorMessage ? (
          <div className="p-[16px] rounded-[12px] border border-[#fecaca] bg-[#fef2f2] text-[#991b1b] mb-[16px]">
            {errorMessage}
          </div>
        ) : null}

        {isLoading ? (
          <div className="text-[#64748b] font-['Inter:Regular',sans-serif] text-[14px]">
            Loading…
          </div>
        ) : (
          <>
            {/* Form Content */}
            {currentStep === 1 ? (
              isEdit && !isBasicInfoEditable ? (
                <div className="bg-white rounded-[16px] border border-[#e5e7eb] p-[24px]">
                  <div className="flex items-center justify-between mb-[18px]">
                    <h2 className="font-['Inter:Semi_Bold',sans-serif] font-semibold text-[18px] text-[#334155]">
                      Basic Information
                    </h2>

                    <button
                      type="button"
                      onClick={() => setIsBasicInfoEditable(true)}
                      className="text-[#6633ff] font-['Inter:Medium',sans-serif] font-medium text-[14px]"
                    >
                      Edit
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-[16px]">
                    {basicInfoSummaryRows.map((row) => (
                      <div key={row.label} className="rounded-[12px] border border-[#e5e7eb] p-[14px]">
                        <p className="text-[12px] text-[#64748b] mb-[6px]">{row.label}</p>
                        <p className="text-[14px] text-[#334155] font-['Inter:Medium',sans-serif] font-medium">
                          {row.value}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="flex justify-between gap-[12px] pt-[18px] mt-[18px] border-t border-[#e5e7eb]">
                    <button
                      type="button"
                      onClick={() => navigate("/dashboard")}
                      className="flex items-center justify-center gap-[6px] py-[12px] px-[24px] rounded-[12px] border border-[#e5e7eb] hover:bg-[#f9fafb] transition-colors"
                    >
                      <span className="font-['Inter:Semi_Bold',sans-serif] font-semibold text-[14px] text-[#334155]">
                        Cancel
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={handleNext}
                      className="flex items-center justify-center gap-[6px] py-[12px] px-[24px] rounded-[12px] bg-[#6633ff] text-white hover:bg-[#5522dd] transition-colors"
                    >
                      <span className="font-['Inter:Semi_Bold',sans-serif] font-semibold text-[14px]">
                        Save &amp; Continue
                      </span>
                    </button>
                  </div>
                </div>
              ) : (
                <BasicInfoForm
                  formData={formData}
                  updateFormData={updateFormData}
                  onNext={() => {
                    setIsBasicInfoEditable(false);
                    handleNext();
                  }}
                  onCancel={() => navigate("/dashboard")}
                />
              )
            ) : (
              <QuestionsForm
                formData={formData}
                updateFormData={updateFormData}
                onBack={handleBack}
                onCreateTest={async (questions) => {
                  const title = String(formData.testTitle ?? "").trim();
                  if (!title) {
                    throw new Error("Test title is missing. Please go back and fill Basic Info.");
                  }

                  const qs = Array.isArray(questions) ? (questions as ExamQuestion[]) : formData.questions;

                  if (isEdit && examId) {
                    await employerRepo.updateExam(examId, buildExamPayload(examId, qs));
                  } else {
                    await employerRepo.createExam(buildExamPayload(undefined, qs));
                  }

                  navigate(isEdit ? "/dashboard?updated=1" : "/dashboard?created=1");
                }}
                submitLabel={isEdit ? "Update Test" : "Create Test"}
              />
            )}
          </>
        )}
      </div>
    </EmployerShell>
  );
}
