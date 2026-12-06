import { expect, test } from '@playwright/test';
import { installSupabaseMock } from './supabaseMock';

function todayIst(): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date());
  const y = parts.find((p) => p.type === 'year')?.value;
  const m = parts.find((p) => p.type === 'month')?.value;
  const d = parts.find((p) => p.type === 'day')?.value;
  return `${y}-${m}-${d}`;
}

test('smoke flow: login, add resource, plan tomorrow, review & carry over, make card, view stats', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await installSupabaseMock(page);

  // 1. Login
  await page.goto('/today');
  await expect(page).toHaveURL(/\/login$/);
  await page.getByLabel('Email').fill('learner@example.com');
  await page.getByLabel('Password').fill('password123');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(/\/today$/);
  await expect(page.getByRole('heading', { name: 'Today', exact: true })).toBeVisible();

  // 2. Add resource
  await page.getByRole('link', { name: 'Resources' }).click();
  await page.getByRole('button', { name: 'Add', exact: true }).click();
  await page.getByLabel('Title').fill('PortSwigger SQLi');
  await page.getByLabel('Status').selectOption('active');
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByText('PortSwigger SQLi')).toBeVisible();

  // 3. Plan tomorrow + add a pending task on today for carry-over
  await page.getByRole('link', { name: 'Plan' }).click();
  await page.getByLabel('Priority 1').fill('Complete SQLi lab');
  await page.getByRole('button', { name: 'Save priorities' }).click();
  await page.getByRole('button', { name: 'Add task' }).first().click();
  await page.getByRole('textbox', { name: 'Task' }).fill('Tomorrow union lab');
  await page.getByRole('button', { name: 'Save task' }).click();
  await expect(page.getByText('Tomorrow union lab')).toBeVisible();

  // Switch date to today so nightly review has a task to carry over
  const today = todayIst();
  await page.getByLabel('Plan date').fill(today);
  await page.getByRole('button', { name: 'Add task' }).first().click();
  await page.getByRole('textbox', { name: 'Task' }).fill('Carry me over');
  await page.getByRole('button', { name: 'Save task' }).click();
  await expect(page.getByText('Carry me over')).toBeVisible();

  // 4. Nightly review: carry over & make review card from diary
  await page.getByRole('link', { name: 'Nightly review' }).click();
  await expect(page.getByText('Carry me over')).toBeVisible();
  await page.getByRole('button', { name: 'Carry all (1) to tomorrow' }).click();
  await expect(page.getByText('Carried')).toBeVisible();

  await page.getByLabel('What I learned').fill('Port 22 -> SSH');
  await page.getByRole('button', { name: 'Make review cards' }).click();
  await page.getByRole('button', { name: 'Save cards' }).click();
  await page.getByRole('button', { name: 'Finish & plan tomorrow' }).click();
  await expect(page).toHaveURL(/\/plan$/);
  await expect(page.getByText('Carry me over')).toBeVisible();

  // 5. Review: add manual card due today, reveal, and rate Got it
  await page.getByRole('link', { name: 'Review', exact: true }).click();
  await page.getByRole('button', { name: 'Add card' }).first().click();
  await page.getByLabel('Front').fill('Port 443');
  await page.getByLabel('Back').fill('HTTPS');
  await page.getByRole('button', { name: 'Save card' }).click();
  await page.getByRole('button', { name: 'Show answer' }).click();
  await page.getByRole('button', { name: /Got it/i }).click();
  await expect(page.getByText('No cards due right now. You are all caught up.')).toBeVisible();

  // 6. Stats: 8 seeded habits, toggle grid cell, check score updates
  await page.getByRole('link', { name: 'Stats' }).click();
  await expect(page.getByText('Monthly habit grid')).toBeVisible();
  await expect(page.getByText('Python 25 min')).toBeVisible();
  await page.getByRole('button', { name: `Python 25 min on ${today}` }).click();
  await expect(page.getByText('1/10')).toBeVisible();
});
