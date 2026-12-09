"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, Lock } from "lucide-react";
import type { SportDto } from "@sports-tracker/shared";
import { cn } from "@/lib/utils";

interface SportDropdownProps {
  sports: SportDto[];
  selectedSlug: string;
  onSelect: (slug: string) => void;
}

// Listbox pattern (button + role="listbox"/"option"), not a native <select> --
// the "coming soon" sports need a real disabled state plus a visible tag,
// which a native select option can't style.
export function SportDropdown({ sports, selectedSlug, onSelect }: SportDropdownProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const selected = sports.find((sport) => sport.slug === selectedSlug);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: PointerEvent) {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  function handleOptionKeyDown(event: React.KeyboardEvent<HTMLButtonElement>, sport: SportDto) {
    const options = Array.from(
      event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>("[role='option']") ?? [],
    );
    const index = options.indexOf(event.currentTarget);

    if (event.key === "ArrowDown") {
      event.preventDefault();
      options[index + 1]?.focus();
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      options[index - 1]?.focus();
    } else if ((event.key === "Enter" || event.key === " ") && sport.isActive) {
      event.preventDefault();
      onSelect(sport.slug);
      setOpen(false);
    }
  }

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 py-1.5 pr-2 pl-3 text-sm font-semibold text-white transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-black"
      >
        {selected?.name ?? "Select sport"}
        <ChevronDown className={cn("h-4 w-4 text-white/50 transition-transform", open && "rotate-180")} />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label="Sports"
          className="absolute top-full left-0 z-30 mt-2 w-56 overflow-hidden rounded-xl border border-white/10 bg-[#0a0a0a] py-1 shadow-xl shadow-black/60"
        >
          {sports.map((sport) => {
            const isSelected = sport.slug === selectedSlug;
            return (
              <button
                key={sport.slug}
                type="button"
                role="option"
                aria-selected={isSelected}
                aria-disabled={!sport.isActive}
                disabled={!sport.isActive}
                onKeyDown={(event) => handleOptionKeyDown(event, sport)}
                onClick={() => {
                  if (!sport.isActive) return;
                  onSelect(sport.slug);
                  setOpen(false);
                }}
                className={cn(
                  "flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-sm transition-colors focus-visible:outline-none focus-visible:bg-white/10",
                  sport.isActive
                    ? cn("text-white hover:bg-white/10", isSelected && "bg-brand/15 text-brand")
                    : "cursor-not-allowed text-white/30",
                )}
              >
                <span>{sport.name}</span>
                {!sport.isActive && (
                  <span className="flex items-center gap-1 rounded-full bg-white/5 px-2 py-0.5 text-[0.65rem] font-medium tracking-wide text-white/40 uppercase">
                    <Lock className="h-2.5 w-2.5" />
                    Coming soon
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
