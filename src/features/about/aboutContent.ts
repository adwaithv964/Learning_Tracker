import {
  BarChart3,
  BookOpen,
  CalendarPlus,
  CheckSquare,
  Moon,
  Printer,
  RotateCw,
  Settings,
  ShieldCheck,
  type LucideIcon,
} from 'lucide-react';

export interface CoreStep {
  title: string;
  detail: string;
}

export interface PageGuide {
  id: string;
  title: string;
  path?: string;
  actionLabel?: string;
  icon: LucideIcon;
  summary: string;
  howToUse: readonly string[];
}

export const CORE_LOOP_STEPS: readonly CoreStep[] = [
  {
    title: '1. Plan tomorrow tonight',
    detail:
      'Pick up to 3 priorities and schedule short 25-minute study blocks so the next step is obvious when you wake up.',
  },
  {
    title: '2. Study in 25-minute blocks',
    detail:
      'Run the Pomodoro timer or log manual minutes on Today, and tick off completed blocks as you go.',
  },
  {
    title: '3. Review each night',
    detail:
      'Carry unfinished tasks to tomorrow, write brief notes in your own words, and turn key takeaways into flashcards.',
  },
  {
    title: '4. Build recall and habits',
    detail:
      'Clear your due review queue and tick daily habits on Stats to keep your streak and consistency visible.',
  },
];

export const CORE_PRINCIPLES: readonly CoreStep[] = [
  {
    title: 'Limit work in progress',
    detail:
      'Keep at most 2 resources Active at once (configurable in Settings) so you finish what you start instead of collecting bookmarks.',
  },
  {
    title: 'Small daily minimum',
    detail:
      'Studying at least 25 minutes or completing 1 task qualifies a day toward your streak.',
  },
  {
    title: 'Recall over re-reading',
    detail:
      'Diary notes turn into spaced-repetition cards scheduled at 1, 3, 7, 21, and 60 days.',
  },
  {
    title: 'Own your data',
    detail:
      'Export everything anytime as JSON or CSV, or use the Daily and Monthly printable paper layouts.',
  },
];

export const PAGE_GUIDES: readonly PageGuide[] = [
  {
    id: 'today',
    title: 'Today',
    path: '/today',
    actionLabel: 'Open Today',
    icon: CheckSquare,
    summary: 'Your daily command center for focus sessions, today’s study blocks, and due reviews.',
    howToUse: [
      'Check the streak badge at the top right (a day counts once you log 25+ minutes or complete 1 task).',
      'Use the Pomodoro card (25m focus / 5m break) and optionally link a scheduled task, or click "Log manual" to add minutes studied offline.',
      'Tick off tasks in "Today’s blocks" as you finish them, and keep an eye on "Top 3 priorities".',
      'Open "Review due" when cards are waiting, and use the evening banner after 20:00 to jump into Nightly review.',
    ],
  },
  {
    id: 'plan',
    title: 'Plan',
    path: '/plan',
    actionLabel: 'Open Plan',
    icon: CalendarPlus,
    summary: 'Plan tomorrow (or any date) in a few minutes so you start each session without friction.',
    howToUse: [
      'Choose a date at the top (defaults to tomorrow).',
      'Save up to 3 priorities for that day.',
      'Add study blocks with a title, optional linked resource, start time, and planned minutes.',
      'Tap "Pull pending from today" to carry unfinished tasks from the previous day with one click. Heads-up banners warn if a task links to a non-active resource.',
    ],
  },
  {
    id: 'nightly-review',
    title: 'Nightly review',
    path: '/nightly-review',
    actionLabel: 'Open Nightly review',
    icon: Moon,
    summary: 'Close out today cleanly: resolve pending tasks, reflect in your diary, and create flashcards.',
    howToUse: [
      'Mark remaining tasks done, carry them to tomorrow (one by one or all at once), or skip them.',
      'Fill in your learning diary: what you learned, explanation in your own words, doubts, energy (1–5), and focus (1–5).',
      'Tap "Make review cards" to convert lines from your diary into flashcards due tomorrow.',
      'Click "Finish & plan tomorrow" to mark today reviewed and jump straight to tomorrow’s Plan.',
    ],
  },
  {
    id: 'resources',
    title: 'Resources',
    path: '/resources',
    actionLabel: 'Open Resources',
    icon: BookOpen,
    summary: 'Your phased study checklist for courses, books, labs, and projects.',
    howToUse: [
      'Organize items across 4 phases (Foundations, Core Labs, Advanced & Career, Backlog Cleanup) and filter by All, Active, Todo, or Done.',
      'Start with the optional 25 starter resources or create your own custom resources with "+ Add".',
      'Keep only up to your active limit (default 2) marked "Active" at once so focus stays sharp.',
      'Tap any resource card to open its detail sheet: save links and notes, check off sub-steps on the progress bar, and view total minutes studied.',
    ],
  },
  {
    id: 'review',
    title: 'Review',
    path: '/review',
    actionLabel: 'Open Review',
    icon: RotateCw,
    summary: 'Spaced-repetition flashcards so key ideas stick long term.',
    howToUse: [
      'Work through the "Due" tab (capped by your daily card limit in Settings).',
      'Read the front, recall the answer, then tap reveal and grade yourself: "Got it" advances the interval (1 → 3 → 7 → 21 → 60 days); "Again" resets it to tomorrow.',
      'Switch to the "All" tab to browse or delete existing cards.',
      'Use "+ Add card" anytime to create a card manually and optionally link it to a resource.',
    ],
  },
  {
    id: 'stats',
    title: 'Stats',
    path: '/stats',
    actionLabel: 'Open Stats',
    icon: BarChart3,
    summary: 'Track consistency across streaks, study minutes, tasks, flashcards, and daily habits.',
    howToUse: [
      'Review your current streak, best streak, 30-day study minutes, and today’s 0–10 habit score at the top.',
      'In the Monthly habit grid, tap any day cell to tick a habit done, or switch months with the arrows.',
      'New accounts start with empty habits: add your own custom habit or load the 8 common starter habits in one click.',
      'Scroll down to inspect your Habit score line chart, Daily study minutes, Weekly task completion %, Top resources by minutes, and Weekly cards reviewed.',
    ],
  },
  {
    id: 'settings',
    title: 'Settings',
    path: '/settings',
    actionLabel: 'Open Settings',
    icon: Settings,
    summary: 'Customize preferences, manage habits, export backups, open print sheets, or sign out.',
    howToUse: [
      'Account: verify your signed-in email or sign out.',
      'Preferences: set theme (Light / Dark / System), timezone, max active resources (1–10), and daily review card limit (1–200).',
      'Habits: add custom habits, rename, reorder up/down, archive or restore habits, or load common starter habits when empty.',
      'Export & print: download a full JSON backup or CSV export, open the Daily or Monthly print views, or wipe workspace data in the Danger zone.',
    ],
  },
  {
    id: 'print',
    title: 'Print views (Daily & Monthly)',
    path: '/print/daily',
    actionLabel: 'Daily print view',
    icon: Printer,
    summary: 'Clean, printer-friendly sheets generated from your logged plans, tasks, diary, and habits.',
    howToUse: [
      'Daily print view (/print/daily): pick any date to print your priorities, scheduled blocks, Pomodoro count, habits, diary notes, and tomorrow’s first task.',
      'Monthly habit print (/print/monthly): switch months to print a 31-day habit tick sheet alongside your 0–10 daily score graph (also linked from Settings → Export & print).',
    ],
  },
  {
    id: 'account',
    title: 'Sign in & Sync',
    icon: ShieldCheck,
    summary: 'Your data is private to your account and synced across phone and desktop.',
    howToUse: [
      'Sign in with the same email and password on any browser or installed PWA to access the same workspace.',
      'Row Level Security ensures each user can only read and modify their own plans, resources, cards, and habits.',
      'Use "Forgot password?" on the sign-in page if you ever need a password reset link.',
    ],
  },
];
