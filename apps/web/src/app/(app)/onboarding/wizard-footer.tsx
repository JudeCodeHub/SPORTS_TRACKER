import { Button } from "@/components/ui/button";

interface WizardFooterProps {
  onBack?: () => void;
  onNext: () => void;
  nextLabel?: string;
  nextDisabled?: boolean;
  isSubmitting?: boolean;
  skip?: boolean;
}

export function WizardFooter({ onBack, onNext, nextLabel, nextDisabled, isSubmitting, skip }: WizardFooterProps) {
  return (
    <div className="fixed inset-x-0 bottom-0 border-t border-border bg-background/95 px-4 py-3 backdrop-blur sm:px-6">
      <div className="mx-auto flex max-w-xl items-center justify-between gap-3">
        {onBack ? (
          <Button type="button" variant="outline" onClick={onBack} disabled={isSubmitting}>
            Back
          </Button>
        ) : (
          <span />
        )}
        <Button type="button" onClick={onNext} disabled={nextDisabled || isSubmitting}>
          {isSubmitting ? "Saving…" : (nextLabel ?? (skip ? "Skip" : "Next"))}
        </Button>
      </div>
    </div>
  );
}
