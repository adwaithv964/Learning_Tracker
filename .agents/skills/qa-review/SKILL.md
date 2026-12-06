---
name: qa-review
description: Use when the user asks for a QA, security or code review of LearnFlow, or runs Prompt 11: strict review of RLS, bugs, UX, performance, then fix high and medium issues.
---
# qa-review
Review the whole repo like a strict senior engineer:
1. Security: RLS on all tables, secrets, XSS, auth flows.
2. Bugs: date/timezone edge cases (midnight, DST), carry-over duplicates, offline failures.
3. UX: empty/loading/error states, 360px layout, light and dark theme contrast.
4. Performance: bundle size, unnecessary re-renders, query counts.
5. Output a table: issue | severity | file | fix. Then fix high and medium items and re-run tests.
