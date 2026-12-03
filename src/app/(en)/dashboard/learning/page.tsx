import type { Metadata } from "next";
import { LearningDashboardPage } from "@/components/pages/LearningDashboardPage";
import { UI } from "@/lib/i18n";

export const metadata: Metadata = { title: UI.en.learningDashboardTitle };

export default function Page() {
  return <LearningDashboardPage lang="en" />;
}
