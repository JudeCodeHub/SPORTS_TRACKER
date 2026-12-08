"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setMounted(true), 100);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 80);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className="fixed left-1/2 top-5 z-50 flex h-16 w-[calc(100%-1.5rem)] max-w-5xl items-center justify-between rounded-full border border-white/[0.08] px-6"
      style={{
        backgroundColor: scrolled ? "rgba(10, 10, 10, 1)" : "rgba(10, 10, 10, 0.2)",
        backdropFilter: scrolled ? "none" : "blur(16px)",
        WebkitBackdropFilter: scrolled ? "none" : "blur(16px)",
        boxShadow: "0 8px 32px rgba(0, 0, 0, 0.25)",
        opacity: mounted ? 1 : 0,
        transform: `translateX(-50%) translateY(${mounted ? 0 : -16}px)`,
        transition:
          "background-color 0.3s ease, backdrop-filter 0.3s ease, opacity 0.45s ease-out 0.1s, transform 0.45s ease-out 0.1s",
      }}
    >
      <Link href="/" className="flex items-center gap-1 -ml-2 text-white">
        <Image src="/logo1.svg" alt="" width={705} height={591} priority className="h-14 w-auto" />
        <span className="text-base font-semibold -ml-3">LineUp</span>
      </Link>

      <Link
        href="/sign-in"
        className="rounded-full bg-brand px-4 py-1.5 text-sm font-bold text-brand-foreground transition-colors hover:bg-brand/90"
      >
        Log in
      </Link>
    </header>
  );
}
