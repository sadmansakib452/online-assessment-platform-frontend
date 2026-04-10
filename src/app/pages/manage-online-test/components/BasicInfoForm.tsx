import svgPaths from "../../../../imports/svg-ig33amj15o";
import { FormEvent, useMemo, useState } from "react";

interface BasicInfoFormProps {
  formData: any;
  updateFormData: (field: string, value: unknown) => void;
  onNext: () => void;
  onCancel: () => void;
}

function FormField({ 
  label, 
  required = false, 
  placeholder, 
  value, 
  onChange,
  type = "text",
  hasDropdown = false,
  hasIcon = false,
  icon,
  error,
  options,
}: { 
  label: string; 
  required?: boolean; 
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  hasDropdown?: boolean;
  hasIcon?: boolean;
  icon?: React.ReactNode;
  error?: string;
  options?: Array<{ value: string; label: string }>;
}) {
  return (
    <div className="flex flex-col gap-[12px] w-full">
      <div className="flex gap-[2px] h-[20px] items-start">
        <p className="font-['Inter:Medium',sans-serif] font-medium text-[14px] text-[#334155]">
          {label}
        </p>
        {required && (
          <p className="font-['Inter:Medium',sans-serif] font-medium text-[14px] text-[#ea5055]">
            *
          </p>
        )}
      </div>
      
      <div
        className={`bg-white relative rounded-[8px] border ${
          error ? "border-[#ea5055]" : "border-[#e5e7eb]"
        }`}
      >
        <div className="flex flex-col justify-center size-full">
          <div className="flex flex-col items-start justify-center p-[12px] relative">
            <div className="h-[24px] relative w-full">
              {type === "select" ? (
                <select
                  value={value}
                  onChange={(e) => onChange(e.target.value)}
                  className="w-full h-full font-['Inter:Regular',sans-serif] font-normal text-[14px] text-[#334155] outline-none bg-transparent appearance-none"
                >
                  <option value="" disabled>
                    {placeholder}
                  </option>
                  {(options ?? []).map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type={type}
                  value={value}
                  onChange={(e) => onChange(e.target.value)}
                  placeholder={placeholder}
                  className="w-full h-full font-['Inter:Regular',sans-serif] font-normal text-[14px] text-[#334155] placeholder:text-[#94a3b8] outline-none bg-transparent"
                />
              )}
              {hasDropdown && (
                <div className="absolute right-0 size-[24px] top-0 flex items-center justify-center pointer-events-none">
                  <svg className="block" width="14" height="8" fill="none" preserveAspectRatio="none" viewBox="0 0 13.5001 7.50005">
                    <path d={svgPaths.p209c7d80} stroke="#9CA3AF" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
                  </svg>
                </div>
              )}
              {hasIcon && icon && (
                <div className="absolute right-0 size-[24px] top-0 flex items-center justify-center pointer-events-none">
                  {icon}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {error ? (
        <p className="font-['Inter:Regular',sans-serif] text-[12px] text-[#ea5055]">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export default function BasicInfoForm({
  formData,
  updateFormData,
  onNext,
  onCancel,
}: BasicInfoFormProps) {
  const [errors, setErrors] = useState<Record<string, string>>({});

  const toMinutes = (time: string): number | null => {
    // Expected input type="time" => "HH:MM"
    const trimmed = time.trim();
    if (!trimmed) return null;
    const [h, m] = trimmed.split(":");
    const hh = Number(h);
    const mm = Number(m);
    if (!Number.isFinite(hh) || !Number.isFinite(mm)) return null;
    if (hh < 0 || hh > 23 || mm < 0 || mm > 59) return null;
    return hh * 60 + mm;
  };

  const totalSlotsOptions = useMemo(
    () =>
      [
        { value: "1", label: "1" },
        { value: "2", label: "2" },
        { value: "3", label: "3" },
        { value: "4", label: "4" },
      ] as const,
    []
  );

  const questionSetOptions = useMemo(
    () =>
      [
        { value: "1", label: "1" },
        { value: "2", label: "2" },
        { value: "3", label: "3" },
      ] as const,
    []
  );

  const questionTypeOptions = useMemo(
    () =>
      [
        { value: "MCQ", label: "MCQ" },
        { value: "Checkbox", label: "Checkbox" },
        { value: "Text", label: "Text" },
      ] as const,
    []
  );

  const requiredFields = useMemo(
    () =>
      [
        ["testTitle", "Online Test Title is required."],
        ["totalCandidates", "Total Candidates is required."],
        ["totalSlots", "Total Slots is required."],
        ["totalQuestionSet", "Total Question Set is required."],
        ["questionType", "Question Type is required."],
        ["startTime", "Start Time is required."],
        ["endTime", "End Time is required."],
      ] as const,
    []
  );

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();

    const nextErrors: Record<string, string> = {};
    for (const [key, message] of requiredFields) {
      const value = String(formData?.[key] ?? "").trim();
      if (!value) nextErrors[key] = message;
    }

    // Numeric validation (error-first: validate early and show specific messages).
    const totalCandidatesRaw = String(formData?.totalCandidates ?? "").trim();
    if (totalCandidatesRaw) {
      const n = Number(totalCandidatesRaw);
      if (!Number.isFinite(n) || n <= 0) {
        nextErrors.totalCandidates = "Total Candidates must be a positive number.";
      }
    }

    const durationRaw = String(formData?.duration ?? "").trim();
    if (durationRaw) {
      const n = Number(durationRaw);
      if (!Number.isFinite(n) || n <= 0) {
        nextErrors.duration = "Duration must be a positive number.";
      }
    }

    // Time consistency validation.
    const start = toMinutes(String(formData?.startTime ?? ""));
    const end = toMinutes(String(formData?.endTime ?? ""));
    if (start !== null && end !== null && end <= start) {
      nextErrors.endTime = "End Time must be after Start Time.";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    onNext();
  };

  return (
    <div className="bg-white rounded-[16px] border border-[#e5e7eb] p-[24px]">
      <form onSubmit={handleSubmit} className="flex flex-col gap-[24px]">
        <h2 className="font-['Inter:Semi_Bold',sans-serif] font-semibold text-[18px] text-[#334155]">
          Basic Information
        </h2>

        {/* Online Test Title - Full Width */}
        <FormField
          label="Online Test Title"
          required
          placeholder="Enter online test title"
          value={formData.testTitle}
          onChange={(value) => updateFormData('testTitle', value)}
          error={errors.testTitle}
        />

        {/* Total Candidates & Total Slots - Two Column */}
        <div className="flex flex-col gap-[24px] md:flex-row">
          <FormField
            label="Total Candidates"
            required
            placeholder="Enter total candidates"
            value={formData.totalCandidates}
            onChange={(value) => updateFormData('totalCandidates', value)}
            type="number"
            error={errors.totalCandidates}
          />
          <FormField
            label="Total Slots"
            required
            placeholder="Select total slots"
            value={formData.totalSlots}
            onChange={(value) => updateFormData('totalSlots', value)}
            hasDropdown
            type="select"
            options={[...totalSlotsOptions]}
            error={errors.totalSlots}
          />
        </div>

        {/* Total Question Set & Question Type - Two Column */}
        <div className="flex flex-col gap-[24px] md:flex-row">
          <FormField
            label="Total Question Set"
            required
            placeholder="Select total question set"
            value={formData.totalQuestionSet}
            onChange={(value) => updateFormData('totalQuestionSet', value)}
            hasDropdown
            type="select"
            options={[...questionSetOptions]}
            error={errors.totalQuestionSet}
          />
          <FormField
            label="Question Type"
            required
            placeholder="Select question type"
            value={formData.questionType}
            onChange={(value) => updateFormData('questionType', value)}
            hasDropdown
            type="select"
            options={[...questionTypeOptions]}
            error={errors.questionType}
          />
        </div>

        {/* Start Time, End Time & Duration - Three Column */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-[24px]">
          <FormField
            label="Start Time"
            required
            placeholder="Enter start time"
            value={formData.startTime}
            onChange={(value) => updateFormData("startTime", value)}
            type="time"
            error={errors.startTime}
          />
          <FormField
            label="End Time"
            required
            placeholder="Enter end time"
            value={formData.endTime}
            onChange={(value) => updateFormData("endTime", value)}
            type="time"
            error={errors.endTime}
          />
          <FormField
            label="Duration"
            placeholder="Duration Time"
            value={formData.duration}
            onChange={(value) => updateFormData("duration", value)}
            type="number"
            error={errors.duration}
          />
        </div>

        {/* Action Buttons */}
        <div className="flex justify-between gap-[12px] pt-[8px]">
          <button
            type="button"
            onClick={onCancel}
            className="flex items-center justify-center gap-[6px] py-[12px] px-[24px] rounded-[12px] border border-[#e5e7eb] hover:bg-[#f9fafb] transition-colors"
          >
            <span className="font-['Inter:Semi_Bold',sans-serif] font-semibold text-[14px] text-[#334155]">
              Cancel
            </span>
          </button>

          <button
            type="submit"
            className="flex items-center justify-center gap-[6px] py-[12px] px-[24px] rounded-[12px] bg-[#6633ff] text-white hover:bg-[#5522dd] transition-colors"
          >
            <span className="font-['Inter:Semi_Bold',sans-serif] font-semibold text-[14px]">
              Save &amp; Continue
            </span>
          </button>
        </div>
      </form>
    </div>
  );
}
