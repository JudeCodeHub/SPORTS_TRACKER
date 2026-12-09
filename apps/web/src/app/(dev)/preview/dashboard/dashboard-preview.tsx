"use client";

import { useState } from "react";
import type { SportDto } from "@sports-tracker/shared";
import { TopBar } from "@/app/(app)/dashboard/top-bar";
import { Sidebar } from "@/app/(app)/dashboard/sidebar";

// Dev-only: the real dashboard route requires an authenticated session, so
// this renders the shell against mock data instead of wiring up a real
// sign-in just to screenshot it. Already notFound()'d in production.
const MOCK_SPORTS: SportDto[] = [
  { id: 1, slug: "football", name: "Football", iconUrl: null, isActive: true },
  { id: 2, slug: "cricket", name: "Cricket", iconUrl: null, isActive: false },
  { id: 3, slug: "f1", name: "Formula 1", iconUrl: null, isActive: false },
  { id: 4, slug: "motogp", name: "MotoGP", iconUrl: null, isActive: false },
  { id: 5, slug: "tennis", name: "Tennis", iconUrl: null, isActive: false },
  { id: 6, slug: "badminton", name: "Badminton", iconUrl: null, isActive: false },
  { id: 7, slug: "basketball", name: "Basketball", iconUrl: null, isActive: false },
];

export function DashboardPreview() {
  const [selectedSport, setSelectedSport] = useState("football");
  const [activeNavId, setActiveNavId] = useState("home");

  return (
    <div className="marketing-dark flex h-screen flex-col bg-background">
      <TopBar
        sports={MOCK_SPORTS}
        selectedSport={selectedSport}
        onSelectSport={setSelectedSport}
        breadcrumb={<span>Home</span>}
        notificationCount={4}
      />

      <div className="flex min-h-0 flex-1">
        <Sidebar
          selectedSport={selectedSport}
          activeNavId={activeNavId}
          onNavigate={setActiveNavId}
          liveMatchCount={4}
          userName="Nadia Carter"
          userEmail="cansaas.agency@gmail.com"
          onSignOut={() => {}}
        />

        <main className="min-w-0 flex-1 overflow-y-auto p-8 text-white/60">
          Dashboard content placeholder — still deferred per task scope.
        </main>
      </div>
    </div>
  );
}
