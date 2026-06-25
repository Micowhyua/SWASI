import { CheckCircle2 } from "lucide-react";

const STEPS = ["Media & Lokasi", "Detail Laporan", "Konfirmasi"];

export const ProgressStepper = ({ currentStep }) => (
  <div className="flex items-center gap-0 mb-8">
    {STEPS.map((label, i) => {
      const step = i + 1;
      const done = currentStep > step;
      const active = currentStep === step;
      return (
        <div key={step} className="flex items-center flex-1 last:flex-none">
          <div className="flex flex-col items-center gap-1">
            <div
              className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-black transition-all duration-300 ${
                done
                  ? "bg-indigo-600 text-white"
                  : active
                  ? "bg-white border-2 border-indigo-600 text-indigo-600 shadow-md shadow-indigo-100"
                  : "bg-slate-100 text-slate-400"
              }`}
            >
              {done ? <CheckCircle2 size={15} /> : step}
            </div>
            <span
              className={`text-[9px] font-bold whitespace-nowrap ${
                active ? "text-indigo-600" : "text-slate-400"
              }`}
            >
              {label}
            </span>
          </div>
          {i < STEPS.length - 1 && (
            <div
              className={`flex-1 h-0.5 mx-1 mt-[-12px] rounded-full transition-all duration-500 ${
                currentStep > step ? "bg-indigo-500" : "bg-slate-200"
              }`}
            />
          )}
        </div>
      );
    })}
  </div>
);