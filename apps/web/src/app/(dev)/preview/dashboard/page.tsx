import { notFound } from "next/navigation";
import { DashboardPreview } from "./dashboard-preview";

export default function DashboardPreviewPage() {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }

  return <DashboardPreview />;
}
