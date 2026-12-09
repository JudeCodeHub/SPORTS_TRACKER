"use client";

import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { Bell, Moon, Search } from "lucide-react";
import type { SportDto } from "@sports-tracker/shared";
import { SportDropdown } from "./sport-dropdown";

interface TopBarProps {
  sports: SportDto[];
  selectedSport: string;
  onSelectSport: (slug: string) => void;
  // Page-specific slots -- content pages fill these in, this component never
  // hardcodes a breadcrumb trail or a real season value.
  breadcrumb?: ReactNode;
  seasonSelector?: ReactNode;
  notificationCount?: number;
}

export function TopBar({
  sports,
  selectedSport,
  onSelectSport,
  breadcrumb,
  seasonSelector,
  notificationCount = 0,
}: TopBarProps) {
  return (
    <header className="flex h-16 shrink-0 items-center gap-4 border-b border-white/10 bg-black/40 px-4 backdrop-blur-sm sm:px-6">
      <Link href="/dashboard" className="flex shrink-0 items-center gap-1 text-white">
        <Image src="/logo1.svg" alt="" width={705} height={591} className="h-8 w-auto" />
        <span className="-ml-1 text-sm font-semibold">LineUp</span>
      </Link>

      <SportDropdown sports={sports} selectedSlug={selectedSport} onSelect={onSelectSport} />

      <div className="min-w-0 flex-1 text-sm text-white/50">{breadcrumb}</div>

      <div className="flex shrink-0 items-center gap-3">
        {seasonSelector}

        <div className="relative hidden sm:block">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-white/40" />
          <input
            type="search"
            placeholder="Search players…"
            aria-label="Search players"
            className="h-9 w-48 rounded-full border border-white/10 bg-white/5 pr-3 pl-9 text-sm text-white placeholder:text-white/40 focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-none lg:w-64"
          />
        </div>

        <button
          type="button"
          aria-label={notificationCount > 0 ? `${notificationCount} unread notifications` : "Notifications"}
          className="relative flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white/70 transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-black"
        >
          <Bell className="h-4 w-4" />
          {notificationCount > 0 && (
            <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand px-1 text-[0.6rem] font-bold text-white">
              {notificationCount}
            </span>
          )}
        </button>

        <button
          type="button"
          aria-label="Toggle theme"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white/70 transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-black"
        >
          <Moon className="h-4 w-4" />
        </button>

        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-sm font-semibold text-white">
          N
        </span>
      </div>
    </header>
  );
}
