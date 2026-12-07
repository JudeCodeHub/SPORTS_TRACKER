import { Goal, Target, CarFront, Bike, TennisBall, Shuttlecock, Basketball, type LucideIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface Sport {
  name: string;
  icon: LucideIcon;
  active: boolean;
}

const SPORTS: Sport[] = [
  { name: "Football", icon: Goal, active: true },
  { name: "Cricket", icon: Target, active: false },
  { name: "F1", icon: CarFront, active: false },
  { name: "MotoGP", icon: Bike, active: false },
  { name: "Tennis", icon: TennisBall, active: false },
  { name: "Badminton", icon: Shuttlecock, active: false },
  { name: "Basketball", icon: Basketball, active: false },
];

export function SportsStrip() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <h2 className="text-center text-2xl font-semibold sm:text-3xl">Built for every sport</h2>
      <p className="mt-2 text-center text-muted-foreground">
        Football is ready today. More sports are on the way.
      </p>

      <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-7">
        {SPORTS.map(({ name, icon: Icon, active }) => (
          <div
            key={name}
            className={
              active
                ? "flex flex-col items-center gap-2 rounded-xl border border-accent/30 bg-accent/5 p-4"
                : "flex flex-col items-center gap-2 rounded-xl border border-border p-4 opacity-50"
            }
          >
            <Icon className={active ? "h-6 w-6 text-accent" : "h-6 w-6 text-muted-foreground"} />
            <span className="text-sm font-medium">{name}</span>
            {!active && (
              <Badge variant="secondary" className="text-[10px]">
                Coming soon
              </Badge>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
