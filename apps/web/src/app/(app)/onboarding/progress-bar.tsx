import { cn } from "@/lib/utils";

interface ProgressBarProps {
  step: number;
  totalSteps: number;
}

export function ProgressBar({ step, totalSteps }: ProgressBarProps) {
  const current = Math.min(step, totalSteps);

  return (
    <div className="flex flex-col gap-2">
      <div
        role="progressbar"
        aria-valuenow={current}
        aria-valuemin={1}
        aria-valuemax={totalSteps}
        className="flex items-center gap-1.5"
      >
        {Array.from({ length: totalSteps }, (_, i) => i + 1).map((s) => (
          <div key={s} className={cn("h-1.5 flex-1 rounded-full transition-colors", s <= current ? "bg-brand" : "bg-white/10")} />
        ))}
      </div>
      <span className="text-xs text-muted-foreground">
        Step {current} of {totalSteps}
      </span>
    </div>
  );
}
