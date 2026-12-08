"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import type { SportDto } from "@sports-tracker/shared";
import { Button } from "@/components/ui/button";
import CircularGallery from "@/components/circular-gallery/circular-gallery";

interface SportsStepProps {
  sports: SportDto[];
  onSelectSport: (slug: string) => void;
  isSubmitting: boolean;
}

const SPORT_IMAGES: Record<string, string> = {
  football: "/onboarding-sports/messi.jpg",
  cricket: "/onboarding-sports/cricket.jpg",
  f1: "/onboarding-sports/f1.jpeg",
  motogp: "/onboarding-sports/motogp.jpeg",
  tennis: "/onboarding-sports/tennis.jpeg",
  badminton: "/onboarding-sports/badminton.jpg",
  basketball: "/onboarding-sports/basketball.jpeg",
};

export function SportsStep({ sports, onSelectSport, isSubmitting }: SportsStepProps) {
  const [activeSlug, setActiveSlug] = useState<string | null>(sports[0]?.slug ?? null);
  const [isOpen, setIsOpen] = useState(false);
  const openSlug = isOpen ? activeSlug : null;

  const items = sports.map((sport) => ({
    image: SPORT_IMAGES[sport.slug] ?? "/onboarding-sports/messi.jpg",
    text: sport.name,
    description: sport.isActive ? "Available now — select to continue" : "Coming soon",
    slug: sport.slug,
    isActive: sport.isActive,
  }));

  return (
    <div className="relative">
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-0 bg-cover bg-center"
        style={{
          backgroundImage: "url(/onboarding-sports/background-image.jpg)",
          filter: "blur(6px)",
          transform: "scale(1.05)",
        }}
      />

      <div className="relative z-10">
        <h1 className="shine-text text-center text-4xl font-extrabold tracking-tight sm:text-5xl">
          Choose your sports
        </h1>

        <div className="relative mr-[calc(50%-50vw)] ml-[calc(50%-50vw)] mt-6 h-[560px] w-screen sm:h-[640px]">
          <CircularGallery
            items={items}
            textColor="#ffffff"
            bend={2}
            itemSize={1.3}
            itemAspect={0.78}
            gap={0.3}
            borderRadius={0.06}
            grayscale
            onActiveChange={(index) => setActiveSlug(items[index]?.slug ?? null)}
            onOpenChange={setIsOpen}
          />
        </div>

        {openSlug === "football" && (
          <div className="mt-4 flex justify-center">
            <Button
              type="button"
              onClick={() => onSelectSport("football")}
              disabled={isSubmitting}
              className="gap-2 rounded-full bg-brand px-6 font-bold uppercase tracking-wide text-brand-foreground hover:bg-brand/90"
            >
              {isSubmitting ? "Saving…" : "Select Football"}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
