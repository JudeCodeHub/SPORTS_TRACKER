import { useQuery } from "@tanstack/react-query";
import { getHealth } from "@/lib/api";
import { Button } from "@/components/ui/button";

export function LandingPage() {
  const { data, isError } = useQuery({
    queryKey: ["health"],
    queryFn: getHealth,
  });

  const apiStatus = isError ? "down" : data?.status === "ok" ? "ok" : "checking...";

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4">
      <h1 className="text-2xl font-semibold">Sports Tracker</h1>
      <p>API: {apiStatus}</p>
      <Button>Get started</Button>
    </main>
  );
}
