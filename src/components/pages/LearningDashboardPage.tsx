import { PageHeader } from "@/components/layout/PageHeader";
import { UltralearningDashboard } from "@/components/progress/UltralearningWidgets";
import { buildRuntimeUltraTopics } from "@/lib/ultralearning-runtime";
import { UI } from "@/lib/i18n";
import type { Lang } from "@/lib/i18n";

/** The Learning Dashboard: the 80/20 Ultralearning system (tiers, mastery, spaced repetition, quizzes, weak areas). */
export function LearningDashboardPage({ lang }: { lang: Lang }) {
  const ui = UI[lang];
  const topics = buildRuntimeUltraTopics();
  return (
    <div className="mx-auto max-w-5xl px-4 pt-12 pb-20 sm:px-6 sm:pt-16">
      <PageHeader title={ui.learningDashboardTitle} intro={ui.learningDashboardIntro} />
      <UltralearningDashboard topics={topics} lang={lang} />
    </div>
  );
}
