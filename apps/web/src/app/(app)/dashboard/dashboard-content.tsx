"use client";

import { Button } from "@/components/ui/button";
import { authClient, useSession } from "@/lib/auth-client";

export function DashboardContent() {
  const { data } = useSession();

  async function handleSignOut() {
    await authClient.signOut();
    window.location.href = "/";
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4">
      <h1 className="text-2xl font-semibold">Welcome, {data?.user.name || data?.user.email}</h1>
      <p className="text-muted-foreground">Dashboard coming soon</p>
      <Button type="button" onClick={handleSignOut}>
        Sign out
      </Button>
    </main>
  );
}
