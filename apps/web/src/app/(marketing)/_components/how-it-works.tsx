import { ListChecks, Star, Bell, type LucideIcon } from "lucide-react";

interface Step {
  icon: LucideIcon;
  title: string;
  description: string;
}

const STEPS: Step[] = [
  { icon: ListChecks, title: "Pick your sports", description: "Start with football, more sports coming soon." },
  { icon: Star, title: "Choose your teams", description: "Set a favourite club and national team, follow more." },
  { icon: Bell, title: "Get reminders", description: "We'll let you know before kickoff." },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <h2 className="text-center text-2xl font-semibold sm:text-3xl">How it works</h2>

      <div className="mt-10 grid gap-8 sm:grid-cols-3">
        {STEPS.map(({ icon: Icon, title, description }, i) => (
          <div key={title} className="flex flex-col items-center gap-3 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-accent/10 text-accent">
              <Icon className="h-6 w-6" />
            </span>
            <h3 className="font-semibold">
              <span className="mr-1.5 text-muted-foreground">{i + 1}.</span>
              {title}
            </h3>
            <p className="text-sm text-muted-foreground">{description}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
