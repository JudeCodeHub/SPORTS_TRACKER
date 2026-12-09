"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getSports } from "@/lib/api";
import { authClient, useSession } from "@/lib/auth-client";
import { TopBar } from "./top-bar";
import { Sidebar } from "./sidebar";
import { DashboardContent } from "./dashboard-content";

const DEFAULT_SPORT = "football";

export function DashboardShell() {
  const { data: session } = useSession();
  const sportsQuery = useQuery({ queryKey: ["sports"], queryFn: getSports });

  const [selectedSport, setSelectedSport] = useState(DEFAULT_SPORT);
  const [activeNavId, setActiveNavId] = useState("home");

  async function handleSignOut() {
    await authClient.signOut();
    window.location.href = "/";
  }

  return (
    <div className="marketing-dark flex h-screen flex-col bg-background">
      <TopBar
        sports={sportsQuery.data ?? []}
        selectedSport={selectedSport}
        onSelectSport={setSelectedSport}
        breadcrumb={<span>Home</span>}
      />

      <div className="flex min-h-0 flex-1">
        <Sidebar
          selectedSport={selectedSport}
          activeNavId={activeNavId}
          onNavigate={setActiveNavId}
          liveMatchCount={4}
          userName={session?.user.name || session?.user.email || "You"}
          userEmail={session?.user.email ?? ""}
          onSignOut={handleSignOut}
        />

        <main className="min-w-0 flex-1 overflow-y-auto">
          <DashboardContent />
        </main>
      </div>
    </div>
  );
}
