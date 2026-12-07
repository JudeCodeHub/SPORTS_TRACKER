import { DevCompleteButton } from "./dev-complete-button";

export default function OnboardingPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4">
      <h1 className="text-2xl font-semibold">Onboarding</h1>
      <DevCompleteButton />
    </main>
  );
}
