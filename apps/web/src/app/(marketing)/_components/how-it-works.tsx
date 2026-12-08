"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Radio } from "lucide-react";
import { spaceGrotesk } from "@/lib/fonts";

interface Step {
  number: number;
  title: string;
  image?: string;
  imageAlt?: string;
  mock?: boolean;
  rows: string[];
}

const STEPS: Step[] = [
  {
    number: 1,
    title: "Join LineUp",
    image: "/how it works/lineup1.png",
    rows: ["Email & password", "Continue with Google"],
  },
  {
    number: 2,
    title: "Pick your sports",
    image: "/how it works/team.png",
    imageAlt: "",
    rows: ["Football", "Cricket", "Tennis"],
  },
  {
    number: 3,
    title: "Choose your teams",
    image: "/how it works/man-city-team.jpg",
    imageAlt: "",
    rows: ["Favourite club", "Favourite national team", "Follow more teams"],
  },
  {
    number: 4,
    title: "Stay in the loop",
    image: "/how it works/third.jpg",
    imageAlt: "",
    rows: ["Fixtures", "Live scores", "Reminders"],
  },
];

const AUTO_INTERVAL = 2200;

function LoginMock() {
  return (
    <div className="flex w-full max-w-52 flex-col gap-2 rounded-xl border border-white/10 bg-neutral-900/90 p-4 shadow-lg">
      <p className="text-xs font-semibold text-white">Sign in to LineUp</p>
      <div className="h-7 rounded-md border border-white/10 bg-white/5 px-2 text-[11px] leading-7 text-white/40">
        Email
      </div>
      <div className="h-7 rounded-md border border-white/10 bg-white/5 px-2 text-[11px] leading-7 text-white/40">
        Password
      </div>
      <div className="mt-1 flex h-7 items-center justify-center rounded-md bg-brand text-[11px] font-semibold text-white">
        Continue
      </div>
    </div>
  );
}

export function HowItWorks() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return undefined;
    const id = setInterval(() => {
      setActive((prev) => (prev + 1) % STEPS.length);
    }, AUTO_INTERVAL);
    return () => clearInterval(id);
  }, [paused]);

  return (
    <section
      id="how-it-works"
      className="relative w-full pb-28 pt-10"
      style={{
        background:
          "linear-gradient(to bottom, transparent 0px, var(--color-background) 200px), " +
          "linear-gradient(to right, #2c1113 0%, var(--color-background) 22%, var(--color-background) 78%, #2c1113 100%)",
      }}
    >
      <div className="mx-auto max-w-8xl px-4 sm:px-6">
        <h2 className={`text-center text-2xl font-bold sm:text-3xl ${spaceGrotesk.className}`}>How it works</h2>

        <div
          className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4"
          onMouseLeave={() => setPaused(false)}
        >
          {STEPS.map((step, i) => (
            <div
              key={step.number}
              onMouseEnter={() => {
                setActive(i);
                setPaused(true);
              }}
              className="relative flex min-w-0 flex-col rounded-2xl border border-border bg-card p-5"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-foreground text-sm font-bold text-background">
                {step.number}
              </span>

              <h3 className="mt-4 text-xl font-bold leading-tight">{step.title}</h3>

              <div className="relative mt-4 flex h-40 w-full items-center justify-center overflow-hidden rounded-lg bg-white/[0.03]">
                {step.mock ? (
                  <div
                    className={`transition-all duration-500 ease-out ${
                      active === i ? "scale-100 opacity-100" : "scale-95 opacity-0"
                    }`}
                  >
                    <LoginMock />
                  </div>
                ) : (
                  <Image
                    src={step.image!}
                    alt={step.imageAlt ?? ""}
                    fill
                    sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                    className={`object-cover transition-all duration-500 ease-out ${
                      active === i ? "scale-100 opacity-100" : "scale-95 opacity-0"
                    }`}
                  />
                )}
              </div>

              <div className="mt-4 border-t border-border">
                {step.rows.map((row) => (
                  <div
                    key={row}
                    className="flex items-center gap-2 border-b border-border py-2.5 text-sm text-muted-foreground last:border-b-0"
                  >
                    <Radio className="h-3 w-3 shrink-0 text-brand" />
                    {row}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <p className="mt-10 text-center text-sm text-muted-foreground">
          <Link href="/sign-up" className="inline-flex items-center gap-1.5 hover:text-foreground">
            Ready to get started? Create your free account in seconds
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </p>
      </div>
    </section>
  );
}
