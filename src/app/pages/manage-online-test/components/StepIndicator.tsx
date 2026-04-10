interface StepIndicatorProps {
  currentStep: 1 | 2;
}

export default function StepIndicator({ currentStep }: StepIndicatorProps) {
  return (
    <div className="flex gap-[16px] items-center">
      {/* Step 1 - Basic Info */}
      <div className="flex gap-[8px] items-center">
        <div 
          className={`overflow-clip rounded-[100px] size-[24px] flex items-center justify-center ${
            currentStep === 1 ? 'bg-[#6633ff]' : 'bg-[#d1d5db]'
          }`}
        >
          <p className={`font-['Inter:${currentStep === 1 ? 'Medium' : 'Regular'}',sans-serif] text-[14px] text-white`}>
            1
          </p>
        </div>
        <p className={`font-['Inter:Medium',sans-serif] font-medium text-[14px] ${
          currentStep === 1 ? 'text-[#6633ff]' : 'text-[#64748b]'
        }`}>
          Basic Info
        </p>
      </div>

      {/* Divider Line */}
      <div className="h-0 w-[80px] border-t border-[#4B5563]" />

      {/* Step 2 - Questions Sets */}
      <div className="flex gap-[8px] items-center">
        <div 
          className={`overflow-clip rounded-[100px] size-[24px] flex items-center justify-center ${
            currentStep === 2 ? 'bg-[#6633ff]' : 'bg-[#d1d5db]'
          }`}
        >
          <p className={`font-['Inter:${currentStep === 2 ? 'Medium' : 'Regular'}',sans-serif] text-[14px] text-white`}>
            2
          </p>
        </div>
        <p className={`font-['Inter:${currentStep === 2 ? 'Medium' : 'Regular'}',sans-serif] text-[14px] ${
          currentStep === 2 ? 'text-[#6633ff]' : 'text-[#64748b]'
        }`}>
          Questions Sets
        </p>
      </div>
    </div>
  );
}
