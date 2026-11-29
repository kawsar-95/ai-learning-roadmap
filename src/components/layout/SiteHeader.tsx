import { Suspense } from "react";
import type { ReactNode } from "react";
import Link from "next/link";
import type { NavItem } from "@/lib/topics";
import { UI, contentsHref, dashboardHref, homeHref, interviewHref, resourcesHref, roadmapHref } from "@/lib/i18n";
import type { Lang } from "@/lib/i18n";
import { LanguageSwitch, LanguageSwitchFallback } from "./LanguageSwitch";
import { MobileNav } from "./MobileNav";
import { InstallButton } from "./InstallButton";
import { ThemeToggle } from "./ThemeToggle";

/** The menu button without behavior, shown until MobileNav can render. */
function MenuButtonPlaceholder() {
  return (
    <div className="lg:hidden">
      <span aria-hidden="true" className="-ml-1.5 grid size-8 pointer-coarse:size-11 place-items-center text-text-faint">
        <svg viewBox="0 0 20 20" className="size-5" fill="none">
          <path d="M3 5.5h14M3 10h14M3 14.5h9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </span>
    </div>
  );
}

const NAV_LINK =
  "rounded-lg border-2 border-transparent px-3 py-1.5 font-mono text-[14px] font-medium text-text-dim no-underline transition-colors hover:border-[var(--wk-ink)] hover:bg-[var(--wk-paper)] hover:text-text";

/**
 * The sticky 64px top bar: the menu button (below `lg`), the logo, the
 * page links (`lg` and wider), and on the right the search trigger slot,
 * the language switch, the install button, and the theme switch.
 * `languageSwitchToHome` makes the language switch open the other home page
 * (see LanguageSwitch).
 */
export function SiteHeader({
  items,
  lang,
  searchSlot,
  languageSwitchToHome = false,
}: {
  items: NavItem[];
  lang: Lang;
  searchSlot?: ReactNode;
  languageSwitchToHome?: boolean;
}) {
  return (
    <header className="sticky top-0 z-40 h-16 border-b border-border">
      {/* The blur sits on its own layer. A backdrop-filter on the header
          itself would trap the fixed-position drawer inside the header. */}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-bg/85 backdrop-blur-md backdrop-saturate-150" />
      <div className="mx-auto flex h-full max-w-6xl items-center gap-2 px-4 sm:px-6">
        <Suspense fallback={<MenuButtonPlaceholder />}>
          <MobileNav items={items} lang={lang} />
        </Suspense>
        <Link href={homeHref(lang)} className="flex min-w-0 items-center gap-2.5 text-text no-underline pointer-coarse:min-h-11">
          <span
            aria-hidden="true"
            className="grid size-9 shrink-0 place-items-center rounded-lg border-2 border-[var(--wk-ink)] bg-accent font-display text-[17px] font-semibold leading-none text-on-accent shadow-[2px_2.5px_0_var(--wk-shadow)]"
          >
            Ai
          </span>
          <span className="truncate font-display text-[20px] font-semibold leading-none tracking-tight">
            {UI[lang].siteName}
          </span>
        </Link>
        <nav aria-label={UI[lang].footerSite} className="ml-6 hidden items-center gap-1 lg:flex">
          <Link href={`${homeHref(lang)}#parts`} className={NAV_LINK}>
            {UI[lang].partsNav}
          </Link>
          {/* The roadmap page and the pages below it hold a lot of content in
              one page, so the browser fetches them when the reader clicks.
              See src/components/content/PrevNext.tsx. */}
          <Link href={roadmapHref(lang)} prefetch={false} className={NAV_LINK}>
            {UI[lang].roadmap}
          </Link>
          <Link href={resourcesHref(lang)} className={NAV_LINK}>
            {UI[lang].resources}
          </Link>
          <Link href={contentsHref(lang)} prefetch={false} className={NAV_LINK}>
            {UI[lang].contents}
          </Link>
          <Link href={dashboardHref(lang)} prefetch={false} className={NAV_LINK}>
            {UI[lang].dashboard}
          </Link>
          <Link href={interviewHref(lang)} prefetch={false} className={NAV_LINK}>
            {UI[lang].interview}
          </Link>
        </nav>
        <div className="ml-auto flex items-center gap-1.5">
          {searchSlot}
          <Suspense fallback={<LanguageSwitchFallback lang={lang} />}>
            <LanguageSwitch lang={lang} toHome={languageSwitchToHome} />
          </Suspense>
          <InstallButton lang={lang} />
          <ThemeToggle lang={lang} />
        </div>
      </div>
    </header>
  );
}
