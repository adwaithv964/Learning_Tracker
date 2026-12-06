---
trigger: always_on
---
# Engineering rules
- TypeScript strict. No `any`. Validate external data with zod.
- Small components (< 150 lines). Business logic (carry-over, spaced intervals, streaks) lives in src/lib/logic/ as pure functions with unit tests.
- Dates: store as `date` in the user's timezone; never use `new Date()` string slicing for day logic, use one helper in src/lib/date.ts.
- Handle loading, empty and error states on every screen.
- Accessibility: labels on inputs, visible focus, contrast >= 4.5:1.
- No dead code, no console.log left behind.
