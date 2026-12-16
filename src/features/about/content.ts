import {
  ArrowRightCircle,
  BarChart3,
  BookOpen,
  CalendarPlus,
  CheckSquare,
  HelpCircle,
  Layers,
  LogIn,
  Moon,
  RotateCw,
  Settings,
  Smartphone,
  Timer,
  type LucideIcon,
} from 'lucide-react';

export interface GuideNavChip {
  id: string;
  label: string;
}

export interface LoopStep {
  step: number;
  title: string;
  detail: string;
  icon: LucideIcon;
}

export interface QuickStartStep {
  step: number;
  title: string;
  detail: string;
}

export interface PageGuide {
  id: string;
  title: string;
  path: string;
  actionLabel: string;
  secondaryPath?: string;
  secondaryLabel?: string;
  extraLinks?: readonly { path: string; label: string }[];
  icon: LucideIcon;
  purpose: string;
  steps: readonly string[];
  tips: readonly string[];
  commonMistakes: readonly string[];
}

export interface HowItWorksItem {
  title: string;
  detail: string;
}

export interface InstallPlatform {
  platform: string;
  steps: readonly string[];
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface ComingLaterItem {
  title: string;
  detail: string;
}

export const ABOUT_HEADER = {
  title: 'What is LearnFlow?',
  lines: [
    'LearnFlow is a calm, personal learning tracker built for one learner.',
    'It helps you plan tomorrow tonight and study in short, focused blocks.',
    'Each night you review what you learned and carry unfinished tasks forward.',
    'Key ideas turn into spaced-review cards so you remember what you study.',
  ],
} as const;

export const ABOUT_NAV_CHIPS: readonly GuideNavChip[] = [
  { id: 'quick-start', label: 'Quick start' },
  { id: 'today', label: 'Today' },
  { id: 'plan', label: 'Plan' },
  { id: 'resources', label: 'Resources' },
  { id: 'review', label: 'Review' },
  { id: 'stats', label: 'Stats' },
  { id: 'settings', label: 'Settings' },
  { id: 'faq', label: 'FAQ' },
];

export const DAILY_LOOP_STEPS: readonly LoopStep[] = [
  {
    step: 1,
    title: 'Plan tonight',
    detail: 'Pick up to 3 priorities and schedule tomorrow’s short blocks.',
    icon: CalendarPlus,
  },
  {
    step: 2,
    title: 'Study in 25-minute blocks',
    detail: 'Use the Pomodoro timer on Today and tick tasks as you finish.',
    icon: Timer,
  },
  {
    step: 3,
    title: 'Review tonight',
    detail: 'Write brief notes in your own words and create review cards.',
    icon: Moon,
  },
  {
    step: 4,
    title: 'Pending items move to tomorrow',
    detail: 'Any unfinished tasks carry over cleanly so nothing gets lost.',
    icon: ArrowRightCircle,
  },
];

export const QUICK_START_STEPS: readonly QuickStartStep[] = [
  {
    step: 1,
    title: 'Sign in',
    detail:
      'Create an account or sign in with your email and password. Use the same login on your phone and laptop.',
  },
  {
    step: 2,
    title: 'Add your resources',
    detail:
      'Open Resources. Load the optional 25 starter items or add your own courses and books, then set 1 or 2 to Active.',
  },
  {
    step: 3,
    title: 'Plan tomorrow',
    detail:
      'Open Plan. Write up to 3 priorities and add short 25-minute study blocks for tomorrow.',
  },
  {
    step: 4,
    title: 'Study and tick tasks',
    detail:
      'On Today, press Start on the 25-minute timer (or log minutes manually) and tick off each finished block.',
  },
  {
    step: 5,
    title: 'Do the nightly review',
    detail:
      'At night, open Nightly review to carry unfinished tasks to tomorrow, write short notes, and save flashcards.',
  },
];

export const PAGE_GUIDES: readonly PageGuide[] = [
  {
    id: 'today',
    title: 'Today',
    path: '/today',
    actionLabel: 'Open Today',
    icon: CheckSquare,
    purpose:
      'Your daily home screen. It shows today’s timer, study blocks, top 3 priorities, due flashcards, and your current streak.',
    steps: [
      'Check your streak badge at the top right and see what is planned under Top 3 priorities.',
      'In the Pomodoro card, optionally pick a task from "Focus task" and tap Start for a 25-minute focus block (followed by a 5-minute break).',
      'If you studied away from the app, tap "Log manual" to enter your minutes and link a task or resource.',
      'Tick each checkbox in "Today’s blocks" as you finish it.',
      'If cards are waiting in "Review due", tap Review to clear them. After 20:00, tap the "Review your day" banner to open Nightly review.',
    ],
    tips: [
      'Linking a focus task on the Pomodoro timer automatically credits the resource linked to that task.',
      'The progress bar under the timer fills up to 25 minutes, which is enough to qualify your day for a streak.',
    ],
    commonMistakes: [
      'Forgetting to click "Log manual" when you read a book or watched a video offline.',
      'Starting the day without planning the night before, leaving "Today’s blocks" empty.',
    ],
  },
  {
    id: 'plan',
    title: 'Plan',
    path: '/plan',
    actionLabel: 'Open Plan',
    icon: CalendarPlus,
    purpose:
      'Set up tomorrow (or any date) in two minutes so you know what to work on the moment you sit down.',
    steps: [
      'Check the "Plan date" picker at the top. It defaults to tomorrow.',
      'Enter up to 3 top goals in "Top 3 priorities" and tap "Save priorities".',
      'Tap "Add task" to schedule a study block with a title, optional resource, start time, and minutes (default 25).',
      'If the previous day still has unfinished tasks, tap "Pull pending from today" to move them over.',
    ],
    tips: [
      'Keep study blocks small (25 to 50 minutes) so they feel easy to start.',
      'Use the "Nightly review" button at the top right if you want to close out today first.',
    ],
    commonMistakes: [
      'Adding 8 or 10 blocks in one day instead of picking 2 or 3 realistic ones.',
      'Linking a task to a Paused or Todo resource—watch for the info banner warning you it is not Active.',
    ],
  },
  {
    id: 'resources',
    title: 'Resources',
    path: '/resources',
    actionLabel: 'Open Resources',
    icon: BookOpen,
    purpose:
      'Keep all your courses, books, labs, and projects in one checklist, grouped into 4 phases from Foundations to Backlog Cleanup.',
    steps: [
      'On your first visit, tap "Load starter resources" to import 25 sample items, or tap "Add blank resource instead" to start from scratch.',
      'Use "+ Add" to create a new resource with a title, category, provider, URL, phase (1 to 4), status, and notes.',
      'Change status pills between Todo, Active, Paused, and Done. Only 2 resources can be Active at once by default.',
      'Tap any resource card to open its detail sheet: add sub-steps, tick steps to move the progress bar, and see total minutes studied.',
    ],
    tips: [
      'Use the All / Active / Todo / Done tabs to hide your backlog when you just want to see what you are studying now.',
      'Use the up and down arrows on a card to set the order inside each phase.',
    ],
    commonMistakes: [
      'Trying to mark a third resource Active before pausing or finishing one of your current two.',
      'Using "All" as an excuse to jump between ten courses instead of finishing your Active pair.',
    ],
  },
  {
    id: 'review',
    title: 'Review (Nightly review & Flashcards)',
    path: '/review',
    actionLabel: 'Open Review',
    secondaryPath: '/nightly-review',
    secondaryLabel: 'Nightly review',
    icon: RotateCw,
    purpose:
      'Two tools work together here: Nightly review closes out today and captures notes, while Review drills flashcards over growing gaps of 1, 3, 7, 21, and 60 days.',
    steps: [
      'Nightly review (/nightly-review): tick finished tasks, tap Carry (or "Carry all to tomorrow") for unfinished ones, or Skip what you no longer need.',
      'Fill in your diary: what you learned, explanation in your own words, doubts, and your Energy and Focus ratings (1 to 5).',
      'Tap "Make review cards" to turn diary lines (like "Port 22 -> SSH") into flashcards due tomorrow, then tap "Finish & plan tomorrow".',
      'Spaced-repetition Review (/review): on the Due tab, read the front, recall the answer, tap "Show answer", then choose "Again (1d)" or "Got it (+Xd)".',
      'Each "Got it" doubles down on memory: cards step through 1, 3, 7, 21, and 60 days. After the 60-day review, the card is marked mastered and leaves the due queue.',
    ],
    tips: [
      'Write the diary explanation in simple words as if teaching a friend—that makes stronger cards.',
      'Use "+ Add card" on Review anytime you spot a command, port, or concept worth remembering.',
    ],
    commonMistakes: [
      'Making cards that copy a whole paragraph instead of one clear question and short answer.',
      'Tapping "Got it" when you only half-remembered—tap "Again (1d)" so the card comes back tomorrow.',
    ],
  },
  {
    id: 'stats',
    title: 'Stats',
    path: '/stats',
    actionLabel: 'Open Stats',
    icon: BarChart3,
    purpose:
      'See your study consistency over time with streaks, study minutes, task completion, a monthly habit grid, and progress charts.',
    steps: [
      'Check the 4 summary cards at the top: Current streak, Best streak, Last 30 days minutes, and Today habit score (0–10).',
      'A day counts toward your streak when you log at least 25 total study minutes OR complete at least 1 task.',
      'In the Monthly habit grid, new accounts start empty: tap "Load common habits" for 8 starter habits or add your own.',
      'Tap any square in the grid to mark a habit done for that day, and use the month arrows to look back.',
      'Scroll down to view your Habit score line graph, Daily study minutes (30 days), Weekly task completion %, Top 8 resources by minutes, and Weekly cards reviewed.',
    ],
    tips: [
      'Keep your daily habit list realistic (5 to 8 habits) so your 0–10 score stays meaningful.',
      'You can also add, rename, reorder, or archive habits from Settings.',
    ],
    commonMistakes: [
      'Expecting habits to auto-tick—you tap the cells in the Monthly habit grid to mark them done.',
      'Confusing moved tasks with failed tasks: tasks carried to tomorrow are marked "moved" and do not count against your weekly completion %.',
    ],
  },
  {
    id: 'settings',
    title: 'Settings',
    path: '/settings',
    actionLabel: 'Open Settings',
    extraLinks: [
      { path: '/print/daily', label: 'Daily print' },
      { path: '/print/monthly', label: 'Monthly print' },
    ],
    icon: Settings,
    purpose:
      'Adjust your theme, timezone, resource and card limits, evening push reminders, habits, exports, print sheets, or sign out.',
    steps: [
      'Account: check which email is signed in and tap "Sign out" when needed.',
      'Preferences: choose Theme (Light, Dark, or System), pick your Timezone, set Max active resources (1 to 10), and set Daily review card limit (1 to 200), then tap "Save preferences".',
      'Notifications: turn on evening reminders on this device, pick your Review today and Plan tomorrow times, and send a test notification (on iPhone, install LearnFlow to your Home Screen first).',
      'Habits: add new habits, rename them, move them up or down, or archive and restore habits you are taking a break from.',
      'Export & print: download a full JSON backup or spreadsheet-ready CSV file, or open the Daily and Monthly print views.',
      'Danger zone: tap "Delete my data" and confirm if you want to erase all your app data and sign out.',
    ],
    tips: [
      'Set your exact timezone first so "today", streak cutoffs, and the 20:00 evening banner match your local clock.',
      'Download a JSON backup before making big cleanups or deleting data.',
    ],
    commonMistakes: [
      'Changing Theme or Timezone in the dropdown and forgetting to tap "Save preferences".',
      'Using "Delete my data" when you only meant to sign out—deleting data permanently removes your rows.',
    ],
  },
  {
    id: 'login',
    title: 'Login & Sign-up',
    path: '/login',
    actionLabel: 'Open Login',
    icon: LogIn,
    purpose:
      'Keep your learning workspace private to you and synced between your phone and laptop.',
    steps: [
      'On /login, switch between "Sign in" and "Create account" using the tabs at the top.',
      'Enter your email address and a password of at least 6 characters.',
      'If email confirmation is enabled on your project, open the link in your inbox before signing in.',
      'Tap "Forgot password?" if you ever need a password reset email.',
    ],
    tips: [
      'Use the same email and password on both phone and laptop so everything stays in sync.',
    ],
    commonMistakes: [
      'Creating a second account with a different email and wondering where your plans went.',
    ],
  },
];

export const HOW_IT_WORKS_ITEMS: readonly HowItWorksItem[] = [
  {
    title: 'Why at most 2 Active resources?',
    detail:
      'Starting ten courses at once splits your attention and finishes none. Keeping 1 or 2 Active resources forces steady progress, and you can still adjust the cap (1 to 10) in Settings.',
  },
  {
    title: 'How pending tasks carry over',
    detail:
      'When you carry unfinished "todo" tasks to tomorrow (from Nightly review or "Pull pending from today" in Plan), LearnFlow creates fresh copies on tomorrow’s date and marks today’s originals as "moved". Moving the same task twice never creates duplicates.',
  },
  {
    title: 'How the 0–10 habit score works',
    detail:
      'Each day’s habit score is rounded from the active habits you ticked: round(done habits / active habits × 10). If you have no active habits yet, the score is 0.',
  },
  {
    title: 'How a streak day is counted',
    detail:
      'A day counts toward your streak if you log at least 25 total study minutes OR tick at least 1 task done on that date in your chosen timezone.',
  },
  {
    title: 'What data is stored and privacy',
    detail:
      'LearnFlow stores your settings, resources, steps, daily plans, tasks, study sessions, flashcards, review logs, habits, and habit ticks in Postgres with Row Level Security. Every row is tied to your account ID so only you can read or change it.',
  },
];

export const INSTALL_GUIDE: {
  intro: string;
  platforms: readonly InstallPlatform[];
  syncNote: string;
} = {
  intro:
    'LearnFlow is a Progressive Web App (PWA). You can install it on your phone home screen for a full-screen, app-like feel without an app store.',
  platforms: [
    {
      platform: 'Android (Chrome)',
      steps: [
        'Open LearnFlow in Google Chrome on your Android phone (other browsers like Brave only create a shortcut without App Info or Uninstall).',
        'Tap the three-dot menu at the top right.',
        'Tap "Add to Home screen" -> "Install" (or "Install app"), then confirm.',
      ],
    },
    {
      platform: 'iPhone (Safari)',
      steps: [
        'Open LearnFlow in Safari on your iPhone.',
        'Tap the Share icon at the bottom of the screen.',
        'Scroll down, tap "Add to Home Screen", and tap Add.',
      ],
    },
  ],
  syncNote:
    'Sign in with the same email and password on your phone and laptop to see the exact same tasks, resources, cards, and stats.',
};

export const FAQ_ITEMS: readonly FaqItem[] = [
  {
    question: 'I missed a day, what now?',
    answer:
      'Nothing breaks. Open Plan (or Nightly review), pull any leftover tasks forward to today or tomorrow, and log one 25-minute block or one completed task to start a fresh streak.',
  },
  {
    question: "Why can't I start a third resource?",
    answer:
      'By default, LearnFlow limits Active resources to 2 so you finish what you start. Pause or finish an Active resource first, or raise "Max active resources" in Settings.',
  },
  {
    question: 'How do I move tasks to tomorrow?',
    answer:
      'Use Nightly review to carry tasks one by one or all at once ("Carry all to tomorrow"), or open Plan for tomorrow and tap "Pull pending from today".',
  },
  {
    question: 'How are review cards scheduled?',
    answer:
      'When you tap "Got it", a card advances through 1, 3, 7, 21, and 60 day intervals. After the 60-day stage, it is marked mastered. Tapping "Again" resets it to tomorrow (1 day).',
  },
  {
    question: 'How do I export my data?',
    answer:
      'Open Settings, scroll to "Export & print", and tap "Export JSON" for a complete backup or "Export CSV" for a spreadsheet file.',
  },
  {
    question: 'How do I delete my data?',
    answer:
      'Open Settings, scroll to the Danger zone, tap "Delete my data", and confirm. That permanently removes all your resources, plans, tasks, sessions, cards, and habits, and signs you out.',
  },
  {
    question: 'Does it work offline?',
    answer:
      'The app shell is cached so LearnFlow can open offline and show an offline banner, but saving or editing data currently requires an internet connection. Offline editing with automatic sync is planned for later.',
  },
  {
    question: 'Is my data private?',
    answer:
      'Yes. Your data is stored per user in Supabase Postgres with Row Level Security policies (`user_id = auth.uid()`), so no other user can read or modify your records.',
  },
  {
    question: 'What is the habit score?',
    answer:
      'It is your daily consistency score from 0 to 10, calculated from the active habits you ticked for that day: round(done habits / active habits × 10).',
  },
  {
    question: 'How do I switch theme?',
    answer:
      'Tap the Moon/Sun icon in the top bar on mobile or in the bottom of the left sidebar on desktop. You can also choose Light, Dark, or System in Settings.',
  },
];

export const COMING_LATER_ITEMS: readonly ComingLaterItem[] = [
  {
    title: 'Offline edit & sync queue',
    detail: 'Local caching and an outbox queue so changes made offline sync when you reconnect.',
  },
  {
    title: 'Full login account removal',
    detail: 'Self-service deletion of the auth login user itself (workspace data deletion already works today).',
  },
  {
    title: 'Note on app blocking',
    detail: 'LearnFlow is a web app and cannot block other apps on your phone.',
  },
];

export const SECTION_ICONS = {
  quickStart: CheckSquare,
  howItWorks: Layers,
  install: Smartphone,
  faq: HelpCircle,
} as const;
