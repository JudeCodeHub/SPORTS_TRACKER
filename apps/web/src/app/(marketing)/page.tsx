import type { Metadata } from "next";
import { Navbar } from "./_components/navbar";
import { Hero } from "./_components/hero";
import { SportsStrip } from "./_components/sports-strip";
import { HowItWorks } from "./_components/how-it-works";
import { FinalCta } from "./_components/final-cta";
import { Footer } from "./_components/footer";

export const metadata: Metadata = {
  title: "SportsTracker — Every match you care about, in one place",
  description:
    "Follow your favourite teams across football, cricket, F1, MotoGP, tennis, badminton and basketball — all in one place.",
  openGraph: {
    title: "SportsTracker — Every match you care about, in one place",
    description:
      "Follow your favourite teams across football, cricket, F1, MotoGP, tennis, badminton and basketball — all in one place.",
  },
};

export default function LandingPage() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <SportsStrip />
        <HowItWorks />
        <FinalCta />
      </main>
      <Footer />
    </>
  );
}
