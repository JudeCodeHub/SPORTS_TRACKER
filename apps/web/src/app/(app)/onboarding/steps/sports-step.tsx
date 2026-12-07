import type { SportDto } from "@sports-tracker/shared";
import { Badge } from "@/components/ui/badge";
import { SPORT_ICONS } from "@/lib/sport-icons";
import { cn } from "@/lib/utils";
import { WizardFooter } from "../wizard-footer";

interface SportsStepProps {
  sports: SportDto[];
  selected: string[];
  onToggle: (slug: string) => void;
  onNext: () => void;
  isSubmitting: boolean;
}

export function SportsStep({ sports, selected, onToggle, onNext, isSubmitting }: SportsStepProps) {
  return (
    <div>
      <h1 className="text-xl font-semibold">Choose your sports</h1>
      <p className="mt-1 text-sm text-muted-foreground">Football is ready today. More sports are on the way.</p>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {sports.map((sport) => {
          const Icon = SPORT_ICONS[sport.slug];
          const isSelected = selected.includes(sport.slug);
          return (
            <button
              key={sport.slug}
              type="button"
              disabled={!sport.isActive}
              aria-pressed={isSelected}
              onClick={() => onToggle(sport.slug)}
              className={cn(
                "flex flex-col items-center gap-2 rounded-xl border p-4 text-sm font-medium transition-colors",
                sport.isActive
                  ? isSelected
                    ? "border-accent bg-accent/10"
                    : "border-border hover:bg-secondary"
                  : "cursor-not-allowed border-border opacity-50",
              )}
            >
              {Icon && <Icon className={cn("h-6 w-6", sport.isActive ? "text-accent" : "text-muted-foreground")} />}
              <span>{sport.name}</span>
              {!sport.isActive && (
                <Badge variant="secondary" className="text-[10px]">
                  Coming soon
                </Badge>
              )}
            </button>
          );
        })}
      </div>

      <WizardFooter onNext={onNext} nextDisabled={selected.length === 0} isSubmitting={isSubmitting} />
    </div>
  );
}
