---
name: spaced-repetition
description: Use when implementing or changing review cards, due dates or the review queue in LearnFlow.
---
# Spaced repetition (Leitner style)
Stages and next interval in days: 0->1, 1->3, 2->7, 3->21, 4->60, 5 = mastered.
- Correct recall: stage + 1 (max 5), due = today + interval[stage].
- Wrong or hard: stage = 0, due = tomorrow.
- Due queue = cards with due_date <= today, oldest first. Cap the daily queue at 20 by default (setting).
- Keep this logic as pure functions in src/lib/logic/spaced.ts with unit tests for each transition.
