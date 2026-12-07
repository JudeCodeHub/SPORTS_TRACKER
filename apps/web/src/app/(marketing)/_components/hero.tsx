import Link from "next/link";
import { Goal, Clock3, Bell } from "lucide-react";
import { Button } from "@/components/ui/button";

function MatchRow({ a, b, time, live }: { a: string; b: string; time: string; live?: boolean }) {
  return (
    <div className="flex items-center justify-between rounded-lg border border-border bg-background px-4 py-3">
      <div className="flex items-center gap-2 text-sm font-medium">
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-secondary">
          <Goal className="h-3.5 w-3.5 text-foreground" />
        </span>
        {a} <span className="text-muted-foreground">vs</span> {b}
      </div>
      {live ? (
        <span className="flex items-center gap-1.5 text-xs font-semibold text-accent">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent" />
          LIVE
        </span>
      ) : (
        <span className="flex items-center gap-1 text-xs text-muted-foreground">
          <Clock3 className="h-3 w-3" />
          {time}
        </span>
      )}
    </div>
  );
}

export function Hero() {
  return (
    <section className="mx-auto grid max-w-6xl items-center gap-10 overflow-x-clip px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-2 lg:gap-16">
      <div className="flex flex-col items-start gap-6 text-center lg:text-left">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
          Every match you care about, <span className="text-accent">in one place</span>
        </h1>
        <p className="max-w-md text-balance text-muted-foreground sm:text-lg">
          Follow your favourite teams across every sport and never miss a kickoff, a qualifying
          session, or a match point again.
        </p>
        <Button asChild size="lg">
          <Link href="/sign-in">Get started</Link>
        </Button>
      </div>

      <div className="relative mx-auto w-full max-w-sm">
        <div className="absolute -inset-6 -z-10 rounded-[2rem] bg-accent/10 blur-2xl" />
        <div className="space-y-3 rounded-2xl border border-border bg-secondary/40 p-4 shadow-sm">
          <div className="flex items-center justify-between px-1">
            <span className="text-sm font-semibold">Today</span>
            <Bell className="h-4 w-4 text-muted-foreground" />
          </div>
          <MatchRow a="Team A" b="Team B" time="20:00" live />
          <MatchRow a="Team C" b="Team D" time="21:00" />
          <MatchRow a="Team E" b="Team F" time="18:30" />
        </div>
      </div>
    </section>
  );
}
