// The site's two languages. English pages live at the root ("/topics/x/"),
// Bangla pages under "/bn" ("/bn/topics/x/"). This file has no server-only
// imports, so client components and `node --test` can use it.

export type Lang = "en" | "bn";
export const LANGS: readonly Lang[] = ["en", "bn"];

/** The localStorage key that holds the reader's language choice. */
export const LANG_STORAGE_KEY = "lang";

/** The language of a path without the base path. */
export function langFromPath(path: string): Lang {
  return path === "/bn" || path.startsWith("/bn/") ? "bn" : "en";
}

/** The same page in `lang`. `path` has no base path. */
export function localizedPath(path: string, lang: Lang): string {
  const english = langFromPath(path) === "bn" ? path.slice(3) || "/" : path;
  if (lang === "en") return english;
  return english === "/" ? "/bn/" : `/bn${english}`;
}

/** The home page and a topic page in `lang`. */
export function homeHref(lang: Lang): string {
  return lang === "bn" ? "/bn/" : "/";
}
export function topicHref(slug: string, lang: Lang): string {
  return `${lang === "bn" ? "/bn" : ""}/topics/${slug}`;
}
export function contentsHref(lang: Lang): string {
  return lang === "bn" ? "/bn/contents/" : "/contents/";
}
export function dashboardHref(lang: Lang): string {
  return lang === "bn" ? "/bn/dashboard/" : "/dashboard/";
}
export function learningDashboardHref(lang: Lang): string {
  return lang === "bn" ? "/bn/dashboard/learning/" : "/dashboard/learning/";
}
export function interviewHref(lang: Lang): string {
  return lang === "bn" ? "/bn/interview/" : "/interview/";
}
export function roadmapHref(lang: Lang): string {
  return lang === "bn" ? "/bn/roadmap/" : "/roadmap/";
}
export function resourcesHref(lang: Lang): string {
  return lang === "bn" ? "/bn/resources/" : "/resources/";
}

/** The source code of the site. */
export const REPO_URL = "https://github.com/kawsar-95/ai-learning-roadmap";

/** The GitHub profile of the author. */
export const AUTHOR_GITHUB_URL = "https://github.com/kawsar-95";

/** The author's Agentic QA tutorial. */
export const AUTHOR_GUIDE_URL = "https://kawsar-95.github.io/ai-testing-guide/";

/**
 * The author's other profiles. An empty URL hides its button, so fill these
 * in rather than linking to a placeholder.
 */
export const AUTHOR_LINKS = {
  portfolio: "",
  linkedin: "",
  x: "",
  resume: "",
} as const;

/** A feature card on the home page. */
type Feature = { icon: string; title: string; text: string };

/** A number in the digits of `lang`. */
export function fmtNum(lang: Lang, n: number): string {
  return lang === "bn" ? new Intl.NumberFormat("bn-BD").format(n) : String(n);
}

/**
 * The code that sets <html lang> from the path and opens the other language
 * when the reader chose it before, without a wrapper. The site runs it in
 * <head> before the first paint, together with the other two init scripts
 * (see src/lib/init-script.ts).
 * It must agree with langFromPath and localizedPath (tests/i18n.test.ts
 * checks this).
 */
export function langInitBody(basePath: string): string {
  return `var b=${JSON.stringify(basePath)},l=location,p=l.pathname;if(b&&p.indexOf(b)===0)p=p.slice(b.length)||"/";var bn=p==="/bn"||p.indexOf("/bn/")===0;document.documentElement.setAttribute("lang",bn?"bn":"en");var s=localStorage.getItem(${JSON.stringify(
    LANG_STORAGE_KEY,
  )});if((s==="bn"&&!bn)||(s==="en"&&bn)){var e=bn?p.slice(3)||"/":p,t=s==="en"?e:e==="/"?"/bn/":"/bn"+e;l.replace(b+t+l.search+l.hash)}`;
}

/**
 * Runs in <head> before the first paint. It sets <html lang> from the path.
 * If the reader chose the other language before, it opens the same page in
 * that language. It must agree with langFromPath and localizedPath
 * (tests/i18n.test.ts checks this).
 */
export function langInitScript(basePath: string): string {
  return `(function(){try{${langInitBody(basePath)}}catch(x){}})()`;
}

const en = {
  siteName: "Learn AI",
  skipLink: "Skip to content",
  footer: "18 parts · citations verified against each publisher's metadata.",
  metaTitle: "Learn AI — All Necessary Topics",
  metaDescription:
    "Eighteen reference parts covering every topic an applied AI engineer needs, from LLM fundamentals and prompt engineering to agents, inference, evaluation, safety, and AI application architecture. Each topic in three voices: technical, layman, and বাংলা.",

  // Language and theme switches.
  langSwitchText: "বাংলা",
  langSwitchLabel: "বাংলায় পড়ো",
  themeToLight: "Switch to light theme",
  themeToDark: "Switch to dark theme",
  themeGeneric: "Switch color theme",
  installApp: "Install this site as an app",
  offlineNotice:
    "You are offline. The Parts, the contents page and the interview questions are saved on this device. A roadmap lesson opens only if you read it before.",
  offlineLessonTitle: "Not saved on this device: needs a connection",

  // Navigation.
  partsNav: "Parts",
  part: (n: string) => `Part ${n}`,
  openParts: "Open the list of parts",
  closeParts: "Close the list of parts",
  onThisPage: "On this page",
  // The buttons that fold the two side columns of a topic page (src/lib/panels.ts).
  partsHide: "Hide the list of parts",
  partsShow: "Show the list of parts",
  tocHide: "Hide \"On this page\"",
  tocShow: "Show \"On this page\"",
  prevNextNav: "Previous and next Part",

  // Search.
  search: "Search",
  searchAll: "Search all 18 parts",
  searchUnavailable: "Search is unavailable.",
  searchType: "Type to search 18 parts.",
  searchLoading: "Loading…",
  searchNone: "No results. Check the spelling, or try a Part name such as “RAG” or “agents”.",
  searchClose: "Close search",
  searchResults: "Search results",

  // Home page.
  homeTitle: "All necessary topics related to AI Engineering",
  homeIntro:
    "A dense, citation-backed reference for the fundamentals every applied AI engineer needs — from tokens and tool use to retrieval, context, and agent loops. Each topic ships in three voices: the engineer's version (with code and diagrams), the layman's version (plain English with analogies), and <span lang=\"bn\" class=\"text-voice-bangla\">বাংলা ব্যাখ্যা</span>.",
  contents: "Contents",
  heroLine1: "All necessary topics",
  heroLine2: "of AI engineering,",
  heroAccent: "in three voices",
  startReading: "Start reading",
  seeContents: "See all contents →",
  seeAllParts: "See all parts",
  partsEyebrow: "Course structure",
  statParts: "Parts",
  statSections: "Sections",
  statSources: "Sources",
  statVoices: "Voices",
  coverTag: "AI Engineering · Reference",
  whyEyebrow: "Features",
  whyTitle: "Why this reference?",
  features: [
    {
      icon: "🗣️",
      title: "Three voices",
      text: "Each section has a technical version with code, a plain-English version, and a বাংলা ব্যাখ্যা. Switch any time.",
    },
    {
      icon: "📚",
      title: "Every claim cited",
      text: "Citations go to the primary papers, vendor docs, and team blogs. Each one was checked against the publisher.",
    },
    {
      icon: "🛠️",
      title: "Practice tasks",
      text: "Sections end with hands-on tasks, so you build the idea instead of only reading about it.",
    },
    {
      icon: "✅",
      title: "Progress tracking",
      text: "Mark each section as done. Your progress stays in this browser. No account, no login.",
    },
    {
      icon: "📴",
      title: "Works offline",
      text: "Install the site as an app. It saves every page, so you can read on a train or a plane.",
    },
    {
      icon: "🌗",
      title: "Dark and light",
      text: "A warm paper theme for the day and a dark theme for the night. It follows your device.",
    },
  ] as Feature[],
  partsTitle: "The 18 parts",
  partsIntro: "Read in order, or jump to the part you need. Each part stands on its own.",
  sectionCount: (n: number) => `${n} ${n === 1 ? "section" : "sections"}`,

  // Roadmap page.
  roadmap: "Roadmap",
  roadmapTitle: "AI engineering roadmap",
  roadmapIntro:
    "A study path through the open AI Engineering from Scratch curriculum: 20 phases, from setup and math to agents, production and capstone projects. Each lesson opens on the curriculum site. Tick the lessons you finish; your progress stays in this browser.",
  roadmapLessonsDone: "Lessons done",
  roadmapLessonsTotal: "Total lessons",
  roadmapTimeLeft: "Left to study",
  roadmapCoreOnly: "Show the suggested path only",
  roadmapCoreNote: "The suggested path skips the five optional phases (vision, speech, generative models, reinforcement learning, multimodal). Switch it off to see all 20.",
  roadmapPhase: (n: string) => `Phase ${n}`,
  roadmapCore: "Suggested",
  roadmapOptional: "Optional depth",
  roadmapLessons: (n: string) => `${n} lessons`,
  roadmapRelated: "Covered in the Parts",
  roadmapMarkLesson: (title: string) => `Mark done: ${title}`,
  roadmapUnmarkLesson: (title: string) => `Done, click to undo: ${title}`,
  roadmapResetConfirm: "Clear the progress of all roadmap lessons?",
  roadmapSource: "Source: the ROADMAP.md of the curriculum. Lesson titles stay in English.",
  pathsTitle: "Learning paths",
  pathsIntro: "Not sure where to start? Pick one path. Each path is a short list of lessons from the phases below, in a good order.",
  pathsStartHere: "Start here",
  pathsCore: "Core path",
  pathsFocused: "Focused path",
  pathsStart: "Start path",
  lessonPrev: "Previous lesson",
  lessonNext: "Next lesson",
  lessonNav: "Lesson navigation",
  resources: "Resources",
  resourcesTitle: "Open-source repos to learn from",
  resourcesIntro:
    "Twenty well-known GitHub repositories for AI engineers. Each card says what the repo is for and which roadmap phase it fits. The links open GitHub.",
  resourcesBangla: "Bangla translation ↗",
  resourcesNote: "Star counts change, so they are not shown. Check each repo's license before you reuse its code or text.",
  lessonCode: "Code and tests on GitHub ↗",
  lessonEnglishNote: "This lesson is written in English.",
  lessonEnglishParts: "Parts in বাংলা",
  lessonCredit: "Lesson text from AI Engineering from Scratch by Rohit Ghumare and contributors, under the",

  // Contents page.
  contentsTitle: "All contents",
  contentsIntro: "Every part and section in reading order. A check mark shows a section you marked as done.",
  doneLabel: "Sections done",
  totalLabel: "Total sections",
  percentLabel: "Complete",
  continueReading: "Continue reading →",
  startOver: "Start over",
  startOverConfirm: "Clear the progress of all sections?",
  allDone: "You finished every section.",
  dashboard: "Dashboard",
  dashboardTitle: "Your dashboard",
  dashboardIntro: "Where you stopped, and the sections you saved.",
  bookmarksTitle: "Bookmarks",
  bookmarksEmpty: "No bookmarks yet. Use the Bookmark button at the end of a section.",
  removeBookmark: "Remove",
  doneMark: "Done",

  // Learning Dashboard (80/20 Ultralearning system).
  learningDashboard: "Learning Dashboard",
  learningDashboardTitle: "Learning Dashboard",
  learningDashboardIntro:
    "An 80/20 view of this curriculum for AI-ready QA/SDET work: four priority tiers, a mastery score per topic, spaced-repetition reviews, and short self-check quizzes. Quiz content is in English for now.",
  learningDashboardOpen: "Open the Learning Dashboard →",
  learningDashboardCard: "See the Tier 1–4 priority plan, your mastery score, and what is due for review.",
  tierOverviewTitle: "Priority tiers",
  tierCriticalNote: "Essential — learn deeply",
  tierOptionalNote: "Optional for now — learn when needed",
  topicsLabel: "topics",
  hoursLabel: "h estimated",
  masteredLabel: "mastered",
  statusNotStarted: "Not started",
  statusVisited: "Visited",
  statusMastered: "Mastered",
  prerequisitesLabel: "Prerequisites",
  prerequisitesNone: "None",
  prerequisitesMissing: "Not yet mastered:",
  exerciseLabel: "Practical exercise",
  priorityLabel: "Priority score",
  priorityOutOf: "/ 100 importance",
  priorityNote: "Effort is not part of the score: a hard topic is not a more important topic.",
  priorityDetailsLabel: "Why this priority? (reasons are in English for now)",
  priorityFactorCol: "Factor",
  priorityRatingCol: "Rating (1–5)",
  priorityWeightCol: "Weight",
  priorityPointsCol: "Points",
  priorityFactorNames: {
    relevance: "Relevance",
    frequency: "Frequency",
    impact: "Impact",
    dependency: "Dependency",
  } as Record<string, string>,
  priorityDependencyHint: "Computed from the prerequisite graph: how many topics need this one, directly or not.",
  difficultyLabel: "Difficulty (effort only, not in the score)",
  tierNoteLabel: "Why the tier stays",
  perHourLabel: "points per study hour",
  guideLabel: "Guide: the nine-step lesson",
  guideStep1: "1. What is it?",
  guideStep2: "2. Why a QA engineer cares",
  guideAnalogy: "Analogy",
  guideStep3: "3. The 20% that matters",
  guideStep4: "4. Technical understanding",
  guideStep5: "5. Direct application: build this",
  guideStep6: "6. Drills",
  guideStep7: "7. Active recall: answer before you look",
  guideShowAnswer: "Show the answer",
  guideStep8: "8. Mastery test: solve it alone",
  guideStep9: "9. Use in your Agentic QA workflow",
  guideSources: "Official sources",
  guideVerifiedOn: "Checked against the sources on",
  guideEnglishOnly: "The guide is in English for now.",
  drillBasic: "Basic",
  drillIntermediate: "Intermediate",
  drillAdvanced: "Advanced",
  projectLabel: "Project assessment",
  doneWhenLabel: "Done when",
  masteryCriteriaLabel: "Mastery bar",
  effortLabel: "Estimated effort",
  consolidationLabel: "Overlaps with",
  takeQuizLabel: "Take the self-check quiz",
  retakeQuizLabel: "Retake the self-check quiz",
  quizSubmit: "Check my answers",
  quizResult: (correct: number, total: number) => `${correct} / ${total} correct`,
  quizPassed: "Passed — this topic is now mastered.",
  quizFailed: "Below the mastery bar (80%). Review and try again.",
  weakAreasTitle: "Weak areas needing attention",
  weakAreasEmpty: "No weak areas right now — nice work.",
  weakAreasNotStarted: "Take a quiz on a topic below to see weak-area analytics here.",
  weakAreaLowScore: (pct: number) => `Low quiz score (${pct}%)`,
  weakAreaOverdue: (days: number) => `Review overdue by ${days} day(s)`,
  dueForReviewTitle: "Due for review",
  dueForReviewEmpty: "Nothing is due for review right now.",
  dueTodayLabel: "Due today",
  dueOverdueLabel: (days: number) => `${days} day${days === 1 ? "" : "s"} overdue`,
  analyticsTitle: "Progress analytics",
  analyticsTierCompletion: "Tier completion",
  analyticsMasteryDistribution: "Mastery distribution",
  analyticsTimeInvested: "Estimated hours covered",
  analyticsTimeInvestedNote:
    "An estimate from the effort hours of topics you've started or mastered — not a timer of time actually spent.",
  startHereTitle: "Start here",
  startHereIntro: "The highest-priority topics you're ready for right now, ranked by score.",
  startHereEmpty: "Every topic is mastered, or none are unlocked yet — check the prerequisites below.",
  startHereReasonRoot: "No prerequisites — a clean starting point.",
  startHereReasonUnlocked: (titles: string) => `Unlocked because you've mastered ${titles}.`,
  startHereGoTo: "Go to topic ↓",
  sortLabel: "Sort by",
  sortPriority: "Priority",
  sortTier: "Tier",
  sortEffort: "Effort (low to high)",
  sortEfficiency: "Efficiency (points per hour)",

  // The lesson-level 80/20 path: which lessons to read first and which to put off.
  tierNames: { 1: "Critical", 2: "Important", 3: "Supporting", 4: "Specialization" } as Record<1 | 2 | 3 | 4, string>,
  pathEssentialTitle: "Essential lessons",
  pathStarterTitle3: "Start here when you need this topic",
  pathStarterTitle4: "Put off until a task needs it. If one does, start here",
  pathSummary: (picks: number, total: number, pickTime: string, totalTime: string) =>
    `${picks} of ${total} lessons · about ${pickTime} of ${totalTime}`,
  pathOptional: (count: number, time: string) =>
    `Extra depth: ${count} more ${count === 1 ? "lesson" : "lessons"}, about ${time}. They are neither essential nor put off. Read them after the essential lessons if you want more of this topic.`,
  pathSkipTitle: "Skip for now",
  pathSkipItem: (from: number, to: number, count: number, time: string) =>
    from === to ? `Lesson ${from} (${time})` : `Lessons ${from}–${to} (${count} lessons, ${time})`,
  pathNothingDeleted: "Nothing is removed. Every lesson keeps its page; these are only put off.",
  roadmapTierChip: (tier: number, name: string) => `Tier ${tier} · ${name}`,
  roadmapEssentialChip: "Essential",
  roadmapSkipChip: "Skip for now",
  roadmapPathOnly: "Show my 80/20 path only",
  roadmapPathNote:
    "Shows only the essential lessons of the Tier 1 and Tier 2 phases. Switch it off to see everything.",

  // Progress on a topic page.
  markDone: "Mark as done",
  markedDone: "Done · click to undo",
  markRead: "Mark as read",
  markedRead: "Read",
  bookmark: "Bookmark",
  interview: "Interview",
  interviewTitle: "Interview questions",
  interviewIntro:
    "Three questions for each part, with a short answer. Open a question to see it, and follow the link to read the full section.",
  readSection: "Read the section →",
  authorBy: "Built and maintained by",
  authorGithub: "GitHub ↗",
  authorGuide: "Agentic QA guide",
  authorHeading: "About the author",
  authorRole: "QA Automation Engineer at Shomvob Technologies Ltd.",
  authorBio:
    "Software QA Engineer with 5+ years of experience in manual and automated testing across web, mobile, API, and SaaS platforms. I build automation with Playwright, Cypress, and Selenium, and I care about QA processes as much as test code. Currently exploring AI-assisted testing and growing toward QA leadership.",
  authorPortfolio: "Portfolio",
  authorLinkedin: "LinkedIn",
  authorX: "X",
  authorResume: "Resume (PDF)",
  quizTitle: "Quiz",
  quizIntro: (n: number) => `Check what you learned. ${n} ${n === 1 ? "question" : "questions"}.`,
  quizCheck: "Check answers",
  quizAnswerAll: "Answer every question to check.",
  quizRetry: "Try again",
  quizScore: (c: string, t: string) => `Score: ${c} / ${t}`,
  quizBest: (c: string, t: string) => `Best: ${c} / ${t}`,
  quizCorrect: "Correct",
  quizWrong: "Not quite",
  quizRightAnswer: "Right answer:",
  quizTrue: "True",
  quizFalse: "False",
  quizQuestions: (n: number) => `${n} ${n === 1 ? "question" : "questions"}`,
  goToQuiz: "Go to quiz",
  stepNav: "Sections of this Part",
  stepOf: (n: string, total: string) => `Section ${n} of ${total}`,
  stepPrev: "Previous",
  stepNext: "Next",
  sectionDone: "Section done",

  // Footer.
  footerSite: "Site",
  footerSource: "Source on GitHub",
  footerCopy: "Learn AI reference",

  // Topic page.
  minRead: (n: string) => `${n} min read`,
  sources: "Sources",
  sourcesNote:
    "All citations resolve to primary papers (arXiv), vendor docs (OpenAI, Anthropic, Google), or official team blogs. IDs were verified by fetching each page and extracting the citation metadata.",

  // Voices.
  voiceGroup: "Voice",
  voiceMain: "Technical",
  voiceLayman: "Layman's",
  voiceBangla: "বাংলা",
  voiceAll: "All three",
  laymanTitle: "Layman's version",
  laymanNote: "plain English, no jargon",
  banglaTitle: "বাংলা ব্যাখ্যা",
  banglaNote: "সহজ ভাষায় বিস্তারিত",

  // The "Start here" box above the voices of a section.
  basicsTitle: "Start here",
  basicsWords: "Words to know",
  basicsRemember: "Remember",

  // The learning roadmap of a Part.
  topicRoadmapTitle: "Learning roadmap",
  topicRoadmapSummary: (stages: string, minutes: string) => `${stages} stages · about ${minutes} min`,
  topicRoadmapBefore: "Read first",
  topicRoadmapAfter: "Read next",
  topicRoadmapGoal: "You can",
  topicRoadmapBuild: "Build",
  topicRoadmapQuiz: "Finish with the quiz",
  topicRoadmapLevel: { beginner: "Beginner", intermediate: "Intermediate", advanced: "Advanced" },
  topicRoadmapStage: (n: string) => `Stage ${n}`,
  topicRoadmapStages: (n: string) => `${n} stages`,
  learningPathEyebrow: "Start to end",
  learningPathTitle: "One path through all the Parts",
  learningPathIntro: "Not sure where to begin? Read the tracks in order. Every Part also has its own roadmap, at the top of its page.",

  // The step-by-step walk-through of a section.
  walkTitle: "Walk-through",
  walkStepOf: (i: number, n: number) => `Step ${i} of ${n}`,
  walkBack: "Back",
  walkNext: "Next",
  walkReplay: "Replay",
  walkExpand: "Expand",
  walkCollapse: "Close",
  walkPause: "Pause",
  walkPlay: "Play",
  walkSteps: "Steps",
  walkKeys: "← and → move between steps · R replays · Space pauses.",
  walkChanges: "What changed",
  walkPoints: "Remember",
  walkNote: { insight: "Key idea", tip: "Tip", warn: "Watch out" } as Record<"insight" | "tip" | "warn", string>,
  // The key under the diagram. It says what color and shape mean, and only for what this walk-through draws.
  walkKeyFocus: "colored: the focus of this step",
  walkKeyOther: "plain: the other parts",
  walkKeyBad: "red: a problem here",
  walkKeyOut: "goes out",
  walkKeyBack: "comes back",
  walkDiagram: (title: string) => `Diagram: ${title}`,
  walkLoading: "Loading the walk-through…",
  walkLoadFailed: "The walk-through did not load.",
  walkRetry: "Try again",

  // Videos.
  watch: (n: number) => `Watch · ${n} ${n === 1 ? "video" : "videos"}`,
  playVideo: (title: string) => `Play video: ${title}`,
  shorts: "Shorts",

  // Live views: pages from other sites, shown in a frame.
  liveHeading: (n: number) => `Live view · ${n} ${n === 1 ? "page" : "pages"}`,
  liveLoad: "Load live view",
  liveLoadHint: "The page loads from its own site when you click.",
  liveLoadLabel: (title: string) => `Load live view: ${title}`,
  liveOpen: "Open in a new tab",
  liveWide: "Works best on a wide screen.",

  // 404.
  notFoundTitle: "Page not found",
  notFoundText: "That page does not exist. All 18 parts are listed on the home page.",
  notFoundBack: "← Back to all parts",
};

export type Dict = typeof en;

const bn: Dict = {
  siteName: "Learn AI",
  skipLink: "মূল লেখায় যান",
  footer: "১৮টি পার্ট · প্রতিটি সোর্স প্রকাশকের তথ্যের সাথে মিলিয়ে যাচাই করা।",
  metaTitle: "Learn AI — দরকারি সব বিষয়, বাংলায়",
  metaDescription:
    "অ্যাপ্লাইড AI ইঞ্জিনিয়ারের দরকারি সব বিষয় ১৮টি পার্টে: LLM-এর মূল ধারণা, প্রম্পট ইঞ্জিনিয়ারিং থেকে এজেন্ট, ইনফারেন্স, ইভ্যালুয়েশন, সেফটি আর AI অ্যাপ আর্কিটেকচার পর্যন্ত। প্রতিটি বিষয় সহজ বাংলা ব্যাখ্যা, প্র্যাকটিস টাস্ক আর ভিডিও সহ।",

  langSwitchText: "English",
  langSwitchLabel: "Read in English",
  themeToLight: "লাইট থিমে যান",
  themeToDark: "ডার্ক থিমে যান",
  themeGeneric: "থিম বদলান",
  installApp: "এই সাইটটা অ্যাপ হিসেবে ইনস্টল করুন",
  offlineNotice:
    "আপনি অফলাইনে আছেন। পার্টগুলো, সূচিপত্র আর ইন্টারভিউ প্রশ্ন এই ডিভাইসে সেভ করা আছে। রোডম্যাপের লেসন আগে পড়া থাকলেই খুলবে।",
  offlineLessonTitle: "এই ডিভাইসে সেভ করা নেই: ইন্টারনেট লাগবে",

  partsNav: "পার্টগুলো",
  part: (n: string) => `পার্ট ${n}`,
  openParts: "পার্টের তালিকা খুলুন",
  closeParts: "পার্টের তালিকা বন্ধ করুন",
  onThisPage: "এই পাতায়",
  partsHide: "পার্টের তালিকা লুকান",
  partsShow: "পার্টের তালিকা দেখান",
  tocHide: "এই পাতার তালিকা লুকান",
  tocShow: "এই পাতার তালিকা দেখান",
  prevNextNav: "আগের আর পরের পার্ট",

  search: "খুঁজুন",
  searchAll: "১৮টি পার্টে খুঁজুন",
  searchUnavailable: "এখন সার্চ কাজ করছে না।",
  searchType: "১৮টি পার্টে খুঁজতে লিখুন।",
  searchLoading: "লোড হচ্ছে…",
  searchNone: "কিছু পাওয়া যায়নি। বানান দেখুন, অথবা কোনো পার্টের নাম লিখে দেখুন, যেমন “RAG”।",
  searchClose: "সার্চ বন্ধ করুন",
  searchResults: "সার্চের ফলাফল",

  homeTitle: "AI Engineering-এর দরকারি সব বিষয়",
  homeIntro:
    "একজন AI ইঞ্জিনিয়ারের যা যা জানা দরকার, সব এক জায়গায়: টোকেন আর টুল ইউজ থেকে শুরু করে রিট্রিভাল, কনটেক্সট আর এজেন্ট লুপ পর্যন্ত। প্রতিটি বিষয়ে আছে সহজ <span class=\"text-voice-bangla\">বাংলা ব্যাখ্যা</span>, হাতে-কলমে প্র্যাকটিস টাস্ক আর ভিডিও। চাইলে টেকনিক্যাল English ভার্সন আর সহজ English ভার্সনও পড়তে পারেন।",
  contents: "সূচিপত্র",
  heroLine1: "AI Engineering-এর",
  heroLine2: "দরকারি সব বিষয়,",
  heroAccent: "সহজ বাংলায়",
  startReading: "পড়া শুরু করুন",
  seeContents: "পুরো সূচিপত্র দেখুন →",
  seeAllParts: "সব পার্ট দেখুন",
  partsEyebrow: "কোর্সের কাঠামো",
  statParts: "পার্ট",
  statSections: "সেকশন",
  statSources: "সোর্স",
  statVoices: "ব্যাখ্যার ধরন",
  coverTag: "এআই ইঞ্জিনিয়ারিং · রেফারেন্স",
  whyEyebrow: "বৈশিষ্ট্য",
  whyTitle: "কেন এই রেফারেন্স?",
  features: [
    {
      icon: "🗣️",
      title: "তিনভাবে ব্যাখ্যা",
      text: "প্রতিটি সেকশনে আছে কোড সহ টেকনিক্যাল ভার্সন, সহজ English ভার্সন আর সহজ বাংলা ব্যাখ্যা। যখন খুশি বদলান।",
    },
    {
      icon: "📚",
      title: "প্রতিটি তথ্যের সোর্স",
      text: "সাইটেশনগুলো মূল পেপার, ভেন্ডরের ডক্স আর টিম ব্লগে যায়। প্রতিটি প্রকাশকের তথ্যের সাথে মিলিয়ে দেখা।",
    },
    {
      icon: "🛠️",
      title: "প্র্যাকটিস টাস্ক",
      text: "সেকশনের শেষে হাতে-কলমে কাজ আছে, যাতে শুধু পড়া না, নিজে বানিয়ে শিখতে পারেন।",
    },
    {
      icon: "✅",
      title: "প্রগ্রেস ট্র্যাকিং",
      text: "প্রতিটি সেকশন শেষ হলে শেষ চিহ্ন দিন। প্রগ্রেস এই ব্রাউজারেই থাকে। অ্যাকাউন্ট বা লগইন লাগে না।",
    },
    {
      icon: "📴",
      title: "অফলাইনেও চলে",
      text: "সাইটটা অ্যাপ হিসেবে ইনস্টল করুন। সব পাতা সেভ হয়ে থাকে, তাই ইন্টারনেট ছাড়াও পড়া যায়।",
    },
    {
      icon: "🌗",
      title: "ডার্ক আর লাইট",
      text: "দিনের জন্য কাগজের মতো লাইট থিম, রাতের জন্য ডার্ক থিম। আপনার ডিভাইসের সেটিং মেনে চলে।",
    },
  ],
  partsTitle: "১৮টি পার্ট",
  partsIntro: "ক্রম অনুযায়ী পড়ুন, অথবা যে পার্ট দরকার সেখানে যান। প্রতিটি পার্ট নিজে নিজেই সম্পূর্ণ।",
  sectionCount: (n: number) => `${fmtNum("bn", n)}টি সেকশন`,

  roadmap: "রোডম্যাপ",
  roadmapTitle: "AI engineering রোডম্যাপ",
  roadmapIntro:
    "ওপেন সোর্স AI Engineering from Scratch কারিকুলামের ওপর একটি পড়ার পথ: সেটআপ আর ম্যাথ থেকে এজেন্ট, প্রোডাকশন আর ক্যাপস্টোন প্রজেক্ট পর্যন্ত ২০টি ফেজ। প্রতিটি লেসন কারিকুলামের সাইটে খোলে। যে লেসন শেষ করলেন তাতে টিক দিন; প্রগ্রেস এই ব্রাউজারেই থাকে।",
  roadmapLessonsDone: "শেষ করা লেসন",
  roadmapLessonsTotal: "মোট লেসন",
  roadmapTimeLeft: "পড়তে বাকি",
  roadmapCoreOnly: "শুধু প্রস্তাবিত পথ দেখান",
  roadmapCoreNote: "প্রস্তাবিত পথে পাঁচটি ঐচ্ছিক ফেজ (ভিশন, স্পিচ, জেনারেটিভ মডেল, reinforcement learning, multimodal) বাদ যায়। ২০টি ফেজই দেখতে এটি বন্ধ করুন।",
  roadmapPhase: (n: string) => `ফেজ ${n}`,
  roadmapCore: "প্রস্তাবিত",
  roadmapOptional: "ঐচ্ছিক গভীরতা",
  roadmapLessons: (n: string) => `${n}টি লেসন`,
  roadmapRelated: "যেসব পার্টে আছে",
  roadmapMarkLesson: (title: string) => `শেষ চিহ্ন দিন: ${title}`,
  roadmapUnmarkLesson: (title: string) => `শেষ, বাতিল করতে ক্লিক করুন: ${title}`,
  roadmapResetConfirm: "রোডম্যাপের সব লেসনের প্রগ্রেস মুছে ফেলবেন?",
  roadmapSource: "সোর্স: কারিকুলামের ROADMAP.md। লেসনের নাম English-এ থাকে।",
  pathsTitle: "লার্নিং পাথ",
  pathsIntro: "কোথা থেকে শুরু করবেন বুঝতে পারছেন না? একটি পাথ বেছে নিন। প্রতিটি পাথ নিচের ফেজগুলো থেকে বাছাই করা লেসনের একটি ছোট তালিকা, ঠিক ক্রমে সাজানো।",
  pathsStartHere: "এখান থেকে শুরু",
  pathsCore: "মূল পাথ",
  pathsFocused: "ফোকাসড পাথ",
  pathsStart: "পাথ শুরু করুন",
  lessonPrev: "আগের লেসন",
  lessonNext: "পরের লেসন",
  lessonNav: "লেসন নেভিগেশন",
  resources: "রিসোর্স",
  resourcesTitle: "শেখার জন্য ওপেন সোর্স রিপো",
  resourcesIntro:
    "AI ইঞ্জিনিয়ারদের জন্য বিশটি পরিচিত GitHub রিপো। প্রতিটি কার্ডে আছে রিপোটি কী কাজের, আর রোডম্যাপের কোন ফেজের সাথে মেলে। লিংক GitHub-এ খোলে।",
  resourcesBangla: "বাংলা অনুবাদ ↗",
  resourcesNote: "স্টারের সংখ্যা বদলায়, তাই দেখানো হয়নি। কোনো রিপোর কোড বা লেখা আবার ব্যবহার করার আগে তার লাইসেন্স দেখে নিন।",
  lessonCode: "GitHub-এ কোড আর টেস্ট ↗",
  lessonEnglishNote: "এই লেসনটা English-এ লেখা। বাংলা ব্যাখ্যা চাইলে পার্টগুলো দেখুন: সেখানে প্রতিটি বিষয়ের সহজ বাংলা আছে।",
  lessonEnglishParts: "পার্টগুলো",
  lessonCredit: "লেসনের লেখা English-এ, AI Engineering from Scratch থেকে নেওয়া। লেখক Rohit Ghumare ও সহযোগীরা। লাইসেন্স:",

  contentsTitle: "সম্পূর্ণ সূচিপত্র",
  contentsIntro: "সব পার্ট আর সেকশন পড়ার ক্রমে। যে সেকশন শেষ করেছেন, তার পাশে টিক চিহ্ন থাকে।",
  doneLabel: "শেষ করা সেকশন",
  totalLabel: "মোট সেকশন",
  percentLabel: "সম্পূর্ণ",
  continueReading: "পড়া চালিয়ে যান →",
  startOver: "আবার শুরু করুন",
  startOverConfirm: "সব সেকশনের প্রগ্রেস মুছে ফেলবেন?",
  allDone: "আপনি সব সেকশন শেষ করেছেন।",
  dashboard: "ড্যাশবোর্ড",
  dashboardTitle: "আপনার ড্যাশবোর্ড",
  dashboardIntro: "কোথায় থেমেছেন, আর কোন সেকশন সেভ করেছেন।",
  bookmarksTitle: "বুকমার্ক",
  bookmarksEmpty: "এখনো কোনো বুকমার্ক নেই। কোনো সেকশনের শেষে বুকমার্ক বাটন চাপুন।",
  removeBookmark: "সরান",
  doneMark: "শেষ",

  // Learning Dashboard (80/20 Ultralearning system). Quiz content stays English for now.
  learningDashboard: "লার্নিং ড্যাশবোর্ড",
  learningDashboardTitle: "লার্নিং ড্যাশবোর্ড",
  learningDashboardIntro:
    "AI-তে দক্ষ QA/SDET হওয়ার জন্য এই কারিকুলামের ৮০/২০ ভিউ: চারটি প্রায়োরিটি টায়ার, প্রতিটি বিষয়ের মাস্টারি স্কোর, স্পেসড-রিপিটিশন রিভিউ আর ছোট সেলফ-চেক কুইজ। কুইজের লেখা আপাতত শুধু English-এ।",
  learningDashboardOpen: "লার্নিং ড্যাশবোর্ড খুলুন →",
  learningDashboardCard: "টায়ার ১–৪ প্রায়োরিটি প্ল্যান, আপনার মাস্টারি স্কোর, আর কী রিভিউর জন্য বাকি আছে দেখুন।",
  tierOverviewTitle: "প্রায়োরিটি টায়ার",
  tierCriticalNote: "জরুরি — গভীরভাবে শিখুন",
  tierOptionalNote: "আপাতত ঐচ্ছিক — দরকার হলে শিখুন",
  topicsLabel: "টপিক",
  hoursLabel: "ঘণ্টা (আনুমানিক)",
  masteredLabel: "মাস্টার হয়েছে",
  statusNotStarted: "শুরু হয়নি",
  statusVisited: "পড়া হয়েছে",
  statusMastered: "মাস্টার হয়েছে",
  prerequisitesLabel: "প্রি-রিকুইজিট",
  prerequisitesNone: "নেই",
  prerequisitesMissing: "এখনো মাস্টার হয়নি:",
  exerciseLabel: "প্র্যাকটিস টাস্ক",
  priorityLabel: "প্রায়োরিটি স্কোর",
  priorityOutOf: "/ ১০০ গুরুত্ব",
  priorityNote: "পরিশ্রম স্কোরের অংশ নয়: কঠিন টপিক মানেই বেশি গুরুত্বপূর্ণ টপিক নয়।",
  priorityDetailsLabel: "কেন এই প্রায়োরিটি? (কারণগুলো আপাতত ইংরেজিতে)",
  priorityFactorCol: "বিষয়",
  priorityRatingCol: "রেটিং (১–৫)",
  priorityWeightCol: "ওজন",
  priorityPointsCol: "পয়েন্ট",
  priorityFactorNames: {
    relevance: "প্রাসঙ্গিকতা",
    frequency: "ব্যবহারের হার",
    impact: "প্রভাব",
    dependency: "নির্ভরতা",
  } as Record<string, string>,
  priorityDependencyHint: "প্রি-রিকুইজিট গ্রাফ থেকে গণনা করা: কতগুলো টপিক সরাসরি বা পরোক্ষভাবে এটির ওপর নির্ভর করে।",
  difficultyLabel: "কঠিনতা (শুধু পরিশ্রমের মাপ, স্কোরে নেই)",
  tierNoteLabel: "কেন টিয়ার একই থাকে",
  perHourLabel: "পয়েন্ট প্রতি অধ্যয়ন-ঘণ্টা",
  guideLabel: "গাইড: নয় ধাপের পাঠ",
  guideStep1: "১. এটা কী?",
  guideStep2: "২. কেন একজন QA ইঞ্জিনিয়ারের এটা জানা দরকার",
  guideAnalogy: "উপমা",
  guideStep3: "৩. যে ২০% সবচেয়ে গুরুত্বপূর্ণ",
  guideStep4: "৪. টেকনিক্যাল ধারণা",
  guideStep5: "৫. সরাসরি প্রয়োগ: এটা বানান",
  guideStep6: "৬. ড্রিল",
  guideStep7: "৭. অ্যাকটিভ রিক্যাল: দেখার আগে উত্তর দিন",
  guideShowAnswer: "উত্তর দেখান",
  guideStep8: "৮. মাস্টারি টেস্ট: একা সমাধান করুন",
  guideStep9: "৯. আপনার Agentic QA ওয়ার্কফ্লোতে ব্যবহার",
  guideSources: "অফিশিয়াল সোর্স",
  guideVerifiedOn: "সোর্সের সাথে মিলিয়ে দেখা হয়েছে",
  guideEnglishOnly: "গাইডটি আপাতত শুধু ইংরেজিতে।",
  drillBasic: "প্রাথমিক",
  drillIntermediate: "মধ্যম",
  drillAdvanced: "উন্নত",
  projectLabel: "প্রজেক্ট মূল্যায়ন",
  doneWhenLabel: "সম্পন্ন হবে যখন",
  masteryCriteriaLabel: "মাস্টারি বার",
  effortLabel: "আনুমানিক সময়",
  consolidationLabel: "ওভারল্যাপ করে",
  takeQuizLabel: "সেলফ-চেক কুইজ দিন",
  retakeQuizLabel: "সেলফ-চেক কুইজ আবার দিন",
  quizSubmit: "উত্তর চেক করুন",
  quizResult: (correct: number, total: number) => `${fmtNum("bn", correct)} / ${fmtNum("bn", total)} সঠিক`,
  quizPassed: "পাস হয়েছে — এই টপিক এখন মাস্টার হয়েছে।",
  quizFailed: "মাস্টারি বারের (৮০%) নিচে। রিভিউ করে আবার চেষ্টা করুন।",
  weakAreasTitle: "যেসব জায়গায় মনোযোগ দরকার",
  weakAreasEmpty: "এখন কোনো দুর্বল জায়গা নেই — চমৎকার।",
  weakAreasNotStarted: "নিচের কোনো টপিকের কুইজ দিন, তাহলে এখানে উইক-এরিয়া অ্যানালিটিক্স দেখা যাবে।",
  weakAreaLowScore: (pct: number) => `কম কুইজ স্কোর (${fmtNum("bn", pct)}%)`,
  weakAreaOverdue: (days: number) => `রিভিউ ${fmtNum("bn", days)} দিন বাকি পড়ে আছে`,
  dueForReviewTitle: "রিভিউর জন্য বাকি",
  dueForReviewEmpty: "এখন রিভিউর জন্য কিছু বাকি নেই।",
  dueTodayLabel: "আজই বাকি",
  dueOverdueLabel: (days: number) => `${fmtNum("bn", days)} দিন বাকি পড়ে আছে`,
  analyticsTitle: "প্রগ্রেস অ্যানালিটিক্স",
  analyticsTierCompletion: "টায়ার সম্পূর্ণতা",
  analyticsMasteryDistribution: "মাস্টারি বিতরণ",
  analyticsTimeInvested: "আনুমানিক কভার করা ঘণ্টা",
  analyticsTimeInvestedNote:
    "যেসব টপিক শুরু বা মাস্টার করেছেন তাদের আনুমানিক সময় থেকে হিসাব — আসলে কত সময় ব্যয় হয়েছে তার টাইমার নয়।",
  startHereTitle: "এখান থেকে শুরু করুন",
  startHereIntro: "এখনই পড়ার জন্য প্রস্তুত, সবচেয়ে বেশি প্রায়োরিটির টপিকগুলো, স্কোর অনুযায়ী সাজানো।",
  startHereEmpty: "সব টপিক মাস্টার হয়ে গেছে, অথবা এখনো কোনোটা আনলক হয়নি — নিচে প্রি-রিকুইজিট দেখুন।",
  startHereReasonRoot: "কোনো প্রি-রিকুইজিট নেই — শুরু করার জন্য ভালো জায়গা।",
  startHereReasonUnlocked: (titles: string) => `${titles} মাস্টার করায় এটি আনলক হয়েছে।`,
  startHereGoTo: "টপিকে যান ↓",
  sortLabel: "সাজান",
  sortPriority: "প্রায়োরিটি",
  sortTier: "টায়ার",
  sortEffort: "সময় (কম থেকে বেশি)",
  sortEfficiency: "এফিশিয়েন্সি (পয়েন্ট প্রতি ঘণ্টা)",

  tierNames: { 1: "জরুরি", 2: "গুরুত্বপূর্ণ", 3: "সহায়ক", 4: "বিশেষায়িত" } as Record<1 | 2 | 3 | 4, string>,
  pathEssentialTitle: "জরুরি লেসন",
  pathStarterTitle3: "এই টপিক দরকার হলে এখান থেকে শুরু করুন",
  pathStarterTitle4: "কোনো কাজে দরকার না হওয়া পর্যন্ত রেখে দিন। দরকার হলে এখান থেকে শুরু করুন",
  pathSummary: (picks: number, total: number, pickTime: string, totalTime: string) =>
    `${fmtNum("bn", total)}টি লেসনের মধ্যে ${fmtNum("bn", picks)}টি · প্রায় ${pickTime} (পুরো ফেজ ${totalTime})`,
  pathOptional: (count: number, time: string) =>
    `বাড়তি গভীরতা: আরও ${fmtNum("bn", count)}টি লেসন, প্রায় ${time}। এগুলো জরুরিও নয়, বাদও দেওয়া হয়নি। এই টপিকে আরও জানতে চাইলে জরুরি লেসনগুলোর পর পড়ুন।`,
  pathSkipTitle: "আপাতত বাদ দিন",
  pathSkipItem: (from: number, to: number, count: number, time: string) =>
    from === to
      ? `লেসন ${fmtNum("bn", from)} (${time})`
      : `লেসন ${fmtNum("bn", from)}–${fmtNum("bn", to)} (${fmtNum("bn", count)}টি লেসন, ${time})`,
  pathNothingDeleted: "কিছু মোছা হয়নি। প্রতিটি লেসনের পাতা আগের মতোই আছে; এগুলো শুধু পরে পড়ার জন্য সরিয়ে রাখা হয়েছে। কারণগুলো আপাতত ইংরেজিতে।",
  roadmapTierChip: (tier: number, name: string) => `টায়ার ${fmtNum("bn", tier)} · ${name}`,
  roadmapEssentialChip: "জরুরি",
  roadmapSkipChip: "আপাতত বাদ",
  roadmapPathOnly: "শুধু আমার ৮০/২০ পথ দেখান",
  roadmapPathNote: "টায়ার ১ ও টায়ার ২ ফেজের শুধু জরুরি লেসনগুলো দেখায়। সবকিছু দেখতে এটি বন্ধ করুন।",

  markDone: "শেষ হয়েছে, চিহ্ন দিন",
  markedDone: "শেষ · বাতিল করতে ক্লিক করুন",
  markRead: "পড়া হয়েছে, চিহ্ন দিন",
  markedRead: "পড়া হয়েছে",
  bookmark: "বুকমার্ক",
  interview: "ইন্টারভিউ",
  interviewTitle: "ইন্টারভিউ প্রশ্ন",
  interviewIntro:
    "প্রতিটি পার্টের তিনটি প্রশ্ন, ছোট উত্তরসহ। প্রশ্ন খুললে উত্তর দেখা যাবে, পুরো সেকশন পড়তে লিংকে যান।",
  readSection: "সেকশন পড়ুন →",
  authorBy: "যিনি বানিয়েছেন ও দেখভাল করেন",
  authorGithub: "GitHub ↗",
  authorGuide: "Agentic QA গাইড",
  authorHeading: "লেখক পরিচিতি",
  authorRole: "QA Automation Engineer, Shomvob Technologies Ltd.",
  authorBio:
    "ওয়েব, মোবাইল, API ও SaaS প্ল্যাটফর্মে ম্যানুয়াল ও অটোমেটেড টেস্টিংয়ে ৫ বছরের বেশি অভিজ্ঞতাসম্পন্ন Software QA Engineer। আমি Playwright, Cypress ও Selenium দিয়ে অটোমেশন বানাই, এবং টেস্ট কোডের মতোই QA প্রসেসকে গুরুত্ব দিই। এখন AI-সহায়ক টেস্টিং নিয়ে কাজ করছি এবং QA লিডারশিপের দিকে এগোচ্ছি।",
  authorPortfolio: "Portfolio",
  authorLinkedin: "LinkedIn",
  authorX: "X",
  authorResume: "Resume (PDF)",
  quizTitle: "কুইজ",
  quizIntro: (n: number) => `কী শিখলেন যাচাই করুন। ${fmtNum("bn", n)}টি প্রশ্ন।`,
  quizCheck: "উত্তর মেলান",
  quizAnswerAll: "মেলাতে সব প্রশ্নের উত্তর দিন।",
  quizRetry: "আবার চেষ্টা করুন",
  quizScore: (c: string, t: string) => `স্কোর: ${c} / ${t}`,
  quizBest: (c: string, t: string) => `সেরা: ${c} / ${t}`,
  quizCorrect: "সঠিক",
  quizWrong: "ঠিক হয়নি",
  quizRightAnswer: "সঠিক উত্তর:",
  quizTrue: "সত্য",
  quizFalse: "মিথ্যা",
  quizQuestions: (n: number) => `${fmtNum("bn", n)}টি প্রশ্ন`,
  goToQuiz: "কুইজে যান",
  stepNav: "এই পার্টের সেকশন",
  stepOf: (n: string, total: string) => `সেকশন ${n} / ${total}`,
  stepPrev: "আগের",
  stepNext: "পরের",
  sectionDone: "সেকশন শেষ",

  footerSite: "সাইট",
  footerSource: "GitHub-এ সোর্স কোড",
  footerCopy: "Learn AI রেফারেন্স",

  minRead: (n: string) => `${n} মিনিট পড়া`,
  sources: "সোর্স",
  sourcesNote:
    "সব সাইটেশন মূল পেপার (arXiv), ভেন্ডরের ডক্স (OpenAI, Anthropic, Google) বা অফিশিয়াল টিম ব্লগে যায়। প্রতিটি পাতা খুলে সাইটেশনের তথ্য যাচাই করা হয়েছে।",

  voiceGroup: "ব্যাখ্যার ধরন",
  voiceMain: "টেকনিক্যাল",
  voiceLayman: "সহজ English",
  voiceBangla: "বাংলা",
  voiceAll: "সবগুলো",
  laymanTitle: "লেম্যান'স ভার্সন",
  laymanNote: "সহজ English-এ, জার্গন ছাড়া",
  banglaTitle: "বাংলা ব্যাখ্যা",
  banglaNote: "সহজ ভাষায় বিস্তারিত",

  basicsTitle: "এখান থেকে শুরু করুন",
  basicsWords: "শব্দগুলো চিনে নিন",
  basicsRemember: "মনে রাখুন",

  // The learning roadmap of a Part.
  topicRoadmapTitle: "শেখার রোডম্যাপ",
  topicRoadmapSummary: (stages: string, minutes: string) => `${stages}টি ধাপ · প্রায় ${minutes} মিনিট`,
  topicRoadmapBefore: "আগে পড়ুন",
  topicRoadmapAfter: "এরপর পড়ুন",
  topicRoadmapGoal: "আপনি পারবেন",
  topicRoadmapBuild: "বানান",
  topicRoadmapQuiz: "কুইজ দিয়ে শেষ করুন",
  topicRoadmapLevel: { beginner: "শুরুর স্তর", intermediate: "মাঝারি স্তর", advanced: "উন্নত স্তর" },
  topicRoadmapStage: (n: string) => `ধাপ ${n}`,
  topicRoadmapStages: (n: string) => `${n}টি ধাপ`,
  learningPathEyebrow: "শুরু থেকে শেষ",
  learningPathTitle: "সব পার্টের ভেতর দিয়ে একটি পথ",
  learningPathIntro: "কোথা থেকে শুরু করবেন বুঝতে পারছেন না? ট্র্যাকগুলো ক্রম ধরে পড়ুন। প্রতিটি পার্টের পাতার ওপরেও তার নিজের রোডম্যাপ আছে।",

  walkTitle: "ধাপে ধাপে",
  walkStepOf: (i: number, n: number) => `ধাপ ${fmtNum("bn", i)}/${fmtNum("bn", n)}`,
  walkBack: "আগের ধাপ",
  walkNext: "পরের ধাপ",
  walkReplay: "আবার চালান",
  walkExpand: "বড় করুন",
  walkCollapse: "বন্ধ করুন",
  walkPause: "থামান",
  walkPlay: "চালান",
  walkSteps: "ধাপগুলো",
  walkKeys: "ধাপ বদলাতে ← আর →, আবার চালাতে R, থামাতে Space চাপুন।",
  walkChanges: "কী বদলাল",
  walkPoints: "মনে রাখুন",
  walkNote: { insight: "মূল কথা", tip: "টিপ", warn: "সাবধান" },
  walkKeyFocus: "রঙিন: এই ধাপের মূল অংশ",
  walkKeyOther: "সাধারণ: বাকি অংশ",
  walkKeyBad: "লাল: এখানে সমস্যা",
  walkKeyOut: "যায়",
  walkKeyBack: "ফিরে আসে",
  walkDiagram: (title: string) => `ডায়াগ্রাম: ${title}`,
  walkLoading: "ধাপে ধাপে অংশটা লোড হচ্ছে…",
  walkLoadFailed: "ধাপে ধাপে অংশটা লোড হয়নি।",
  walkRetry: "আবার চেষ্টা করুন",

  watch: (n: number) => `ভিডিও দেখুন · ${fmtNum("bn", n)}টি`,
  playVideo: (title: string) => `ভিডিও চালান: ${title}`,
  shorts: "শর্টস",

  liveHeading: (n: number) => `সরাসরি দেখুন · ${fmtNum("bn", n)}টি পাতা`,
  liveLoad: "সরাসরি দেখুন",
  liveLoadHint: "ক্লিক করলে পাতাটি তার নিজের সাইট থেকে লোড হয়।",
  liveLoadLabel: (title: string) => `সরাসরি দেখুন: ${title}`,
  liveOpen: "নতুন ট্যাবে খুলুন",
  liveWide: "বড় স্ক্রিনে সবচেয়ে ভালো কাজ করে।",

  notFoundTitle: "পাতাটি পাওয়া যায়নি",
  notFoundText: "এই পাতাটি নেই। হোম পেজে ১৮টি পার্টের তালিকা আছে।",
  notFoundBack: "← সব পার্টে ফিরে যান",
};

export const UI: Record<Lang, Dict> = { en, bn };
