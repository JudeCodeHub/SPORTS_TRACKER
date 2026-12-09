"use client";

import { Calendar, CreditCard, Home, LogOut, Newspaper, Radio, Settings } from "lucide-react";
import { cn } from "@/lib/utils";
import { FAVOURITE_KIND_BY_SPORT } from "./favourite-kind";

interface SidebarProps {
  selectedSport: string;
  activeNavId: string;
  onNavigate: (id: string) => void;
  liveMatchCount?: number;
  userName: string;
  userEmail: string;
  onSignOut: () => void;
}

const NAV_ITEMS = [
  { id: "home", label: "Home", icon: Home, badge: false },
  { id: "live-matches", label: "Live Matches", icon: Radio, badge: true },
  { id: "calendar", label: "Calendar", icon: Calendar, badge: false },
  { id: "news", label: "News", icon: Newspaper, badge: false },
  { id: "subscription", label: "Subscription", icon: CreditCard, badge: false },
] as const;

// Placeholder shortlists for football's "team" favourite-kind -- real counts
// and entries come later once league/country data is wired into this shell.
const PLACEHOLDER_LEAGUES = [
  { name: "UEFA Champions League", count: 38 },
  { name: "Premier League", count: 153 },
  { name: "La Liga", count: 120 },
  { name: "Serie A", count: 135 },
];

const PLACEHOLDER_COUNTRIES = [
  { name: "England", count: 120 },
  { name: "Germany", count: 140 },
  { name: "Spain", count: 110 },
];

function DrillDownGroup({ sport }: { sport: string }) {
  const kind = FAVOURITE_KIND_BY_SPORT[sport as keyof typeof FAVOURITE_KIND_BY_SPORT];

  if (kind !== "team") {
    return (
      <div className="px-3">
        <p className="rounded-lg border border-dashed border-white/10 px-3 py-4 text-center text-xs text-white/40">
          Coming soon for this sport.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <p className="px-3 pb-1.5 text-xs font-semibold tracking-wide text-white/40 uppercase">Popular Leagues</p>
        <ul className="flex flex-col">
          {PLACEHOLDER_LEAGUES.map((league) => (
            <li key={league.name}>
              <button
                type="button"
                className="flex w-full items-center justify-between rounded-lg px-3 py-1.5 text-left text-sm text-white/70 transition-colors hover:bg-white/5 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
              >
                <span className="truncate">{league.name}</span>
                <span className="text-xs text-white/30">{league.count}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <p className="px-3 pb-1.5 text-xs font-semibold tracking-wide text-white/40 uppercase">Popular Countries</p>
        <ul className="flex flex-col">
          {PLACEHOLDER_COUNTRIES.map((country) => (
            <li key={country.name}>
              <button
                type="button"
                className="flex w-full items-center justify-between rounded-lg px-3 py-1.5 text-left text-sm text-white/70 transition-colors hover:bg-white/5 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
              >
                <span className="truncate">{country.name}</span>
                <span className="text-xs text-white/30">{country.count}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function Sidebar({
  selectedSport,
  activeNavId,
  onNavigate,
  liveMatchCount = 0,
  userName,
  userEmail,
  onSignOut,
}: SidebarProps) {
  return (
    <aside className="flex h-full w-64 shrink-0 flex-col border-r border-white/10 bg-black/40">
      <nav className="flex flex-col gap-0.5 px-3 pt-4">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = item.id === activeNavId;
          return (
            <button
              key={item.id}
              type="button"
              aria-current={active ? "page" : undefined}
              onClick={() => onNavigate(item.id)}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand",
                active ? "bg-brand/15 text-brand" : "text-white/70 hover:bg-white/5 hover:text-white",
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="flex-1 truncate">{item.label}</span>
              {item.badge && liveMatchCount > 0 && (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-brand px-1.5 text-xs font-bold text-white">
                  {liveMatchCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="mt-6 flex-1 overflow-y-auto border-t border-white/10 pt-4">
        <DrillDownGroup sport={selectedSport} />
      </div>

      <div className="flex flex-col gap-0.5 border-t border-white/10 px-3 py-3">
        <button
          type="button"
          className="flex items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-medium text-white/70 transition-colors hover:bg-white/5 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
        >
          <Settings className="h-4 w-4 shrink-0" />
          Settings
        </button>
        <button
          type="button"
          onClick={onSignOut}
          className="flex items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-medium text-white/70 transition-colors hover:bg-white/5 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          Logout
        </button>
      </div>

      <div className="flex items-center gap-3 border-t border-white/10 px-4 py-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand/20 text-sm font-semibold text-brand">
          {userName.charAt(0).toUpperCase()}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-white">{userName}</p>
          <p className="truncate text-xs text-white/40">{userEmail}</p>
        </div>
      </div>
    </aside>
  );
}
