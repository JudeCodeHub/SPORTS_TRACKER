import Image from "next/image";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { Space_Grotesk } from "next/font/google";
import { Button } from "@/components/ui/button";
import TechText from "@/components/tech-text/TechText";

const spaceGrotesk = Space_Grotesk({ subsets: ["latin"], weight: ["600", "700"] });

export function Hero() {
  return (
    <section className="relative flex h-dvh w-full items-center justify-center overflow-hidden">
      <Image src="/hero5.png" alt="" fill priority sizes="100vw" className="object-cover" />
      <div className="absolute inset-0 bg-gradient-to-b from-black/35 via-black/55 to-black/70" />
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 820px 460px at 50% 50%, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0.45) 55%, rgba(0,0,0,0) 100%)",
        }}
      />
      <div
        className="absolute inset-x-0 bottom-0 h-44"
        style={{ background: "linear-gradient(to bottom, transparent, var(--color-background))" }}
      />

      <div className="relative z-10 mx-auto flex max-w-3xl flex-col items-center gap-6 px-4 text-center sm:px-6">
        <p className="whitespace-normal text-xs font-medium uppercase tracking-widest text-white/50 sm:whitespace-nowrap sm:text-sm">
          Football · Cricket · F1 · MotoGP · Tennis · Badminton · Basketball
        </p>

        <h1 className={`-mt-6 flex flex-col items-center text-white ${spaceGrotesk.className}`}>
          <div className="h-16 w-full max-w-xl sm:h-20 lg:h-24">
            <TechText
              text="GAME ON"
              fontWeight={700}
              fontSize={160}
              align="center"
              color="#ffffff"
              accentColor="#f1111e"
              reveal="letter"
              dashLength={4}
              dashGap={2}
              specks={15}
              intro="type"
              introDuration={1.2}
              clickKick
              guides={false}
              style={{}}
            />
          </div>
          <span className="-mt-2 text-balance text-3xl font-medium tracking-tight sm:text-4xl lg:text-6xl">
           Never miss a moment
          </span>
        </h1>

        <div className="mt-2 flex flex-col items-center gap-4 min-[480px]:flex-row">
          <Button
            asChild
            size="lg"
            className="rounded-full bg-brand px-8 font-bold uppercase tracking-wide text-brand-foreground hover:bg-brand/90"
          >
            <Link href="/sign-up">Get started</Link>
          </Button>
          <Button
            asChild
            size="lg"
            variant="outline"
            className="rounded-full border-white bg-transparent px-8 font-bold uppercase tracking-wide text-white hover:bg-white/10"
          >
            <a href="#how-it-works">How it works</a>
          </Button>
        </div>
      </div>

      <a
        href="#how-it-works"
        aria-label="Scroll to How it works"
        className="absolute inset-x-0 bottom-8 z-10 mx-auto flex w-fit animate-bounce items-center justify-center text-white/60 transition-colors hover:text-white"
      >
        <ChevronDown className="h-7 w-7" />
      </a>
    </section>
  );
}
