import { notFound } from "next/navigation";
import { OnboardingPreview } from "./onboarding-preview";

export default function OnboardingPreviewPage() {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }

  return <OnboardingPreview />;
}
