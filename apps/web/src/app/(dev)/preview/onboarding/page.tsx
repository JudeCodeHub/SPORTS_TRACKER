import { notFound } from "next/navigation";

export default function OnboardingPreviewPage() {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }

  return null;
}
