# Design brief: UI must feel like a real, calm mobile app

## Feel
Like Apple Reminders, Google Tasks or Things: clean, quiet, fast, obvious. It must NOT look like a generic "AI app" or a template.

## Forbidden
Purple/blue gradients, glassmorphism, glowing shadows, neon, big hero banners, emoji used as icons, decorative blobs, centered marketing copy, tiny grey low-contrast text, random fonts, more than one accent colour, animations longer than 200 ms.

## Tokens (Tailwind theme)
| Token | Light | Dark |
|---|---|---|
| bg | #F7F7F5 | #121212 |
| surface (cards) | #FFFFFF | #1C1C1E |
| border | #E4E4E0 | #2C2C2E |
| text | #1A1A1A | #F2F2F0 |
| text-muted | #6B6B66 | #A0A09A |
| accent | #0F766E | #2DD4BF |
| success | #15803D | #4ADE80 |
| danger | #B42318 | #F97066 |
Contrast >= 4.5:1 for text. In dark mode, filled accent buttons and badges (`#2DD4BF` background) must use dark text (`#121212` / `#1A1A1A`) rather than white text so contrast stays >= 4.5:1.

## Type and spacing
Font: Inter (self-hosted via fontsource) with system-ui fallback. Sizes 12 / 14 / 16 / 20 / 28. Weights 400, 500, 600. 8px spacing grid. Cards radius 12, inputs 10, chips 999, borders 1px (no heavy shadows). Page padding 16 on mobile.

## Layout
- Mobile (< 768px): top app bar with title, bottom tab bar (Today, Plan, Resources, Review, Stats), safe-area padding, content scrolls under no fixed clutter.
- Tablet/Desktop (>= 1024px): left sidebar navigation, content max-width 960, Today as two columns (tasks | priorities + due cards). Same components, no separate design.
- Touch targets >= 44px. Custom large checkbox with a satisfying 150 ms check animation. Respect prefers-reduced-motion.

## Components to build first (src/components/ui)
Button (primary/secondary/ghost/danger), IconButton, Card, Checkbox, Chip/StatusPill, Input, Textarea, Select, Tabs, BottomNav, Sidebar, AppBar, Sheet (bottom sheet on mobile, dialog on desktop), ProgressBar, EmptyState (icon + one line + one action), Skeleton, Toast, ConfirmDialog. Icons: lucide-react only, 20px, stroke 1.75.

## Charts
One accent colour, light gridlines, no 3D, no legends when one series, readable at 360px. Charts fill missing zero-activity days across the date range. The "Score graph" mirrors the paper tracker: daily habit score 0-10 (`round(done / active * 10)`) as dots joined by a line.

## Copy
Short, plain English. Buttons are verbs ("Plan tomorrow", "Carry to tomorrow"). No exclamation spam, no "AI" wording.

## Definition of good UI
Looks consistent at 360px, 768px and 1280px, in light and dark. Every screen has loading, empty and error states. No layout shift when data loads.
