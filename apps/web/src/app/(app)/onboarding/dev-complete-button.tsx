"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

export function DevCompleteButton() {
  const [loading, setLoading] = useState(false);

  if (process.env.NODE_ENV === "production") {
    return null;
  }

  async function handleClick() {
    setLoading(true);
    await fetch("/api/onboarding/dev-complete", { method: "POST" });
    window.location.href = "/";
  }

  return (
    <Button type="button" onClick={handleClick} disabled={loading}>
      {loading ? "Completing…" : "Complete onboarding (dev only)"}
    </Button>
  );
}
