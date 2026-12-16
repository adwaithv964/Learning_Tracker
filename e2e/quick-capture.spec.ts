import { expect, test } from '@playwright/test';
import { installSupabaseMock } from './supabaseMock';

test('quick capture, adjustable pomodoro, and customizable Today page flow', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await installSupabaseMock(page);

  const errors: string[] = [];
  page.on('pageerror', (err) => errors.push(err.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });

  // Login
  await page.goto('/today');
  await page.getByLabel('Email').fill('learner@example.com');
  await page.getByLabel('Password').fill('password123');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(/\/today$/);

  // 1. Add an "Already done" item
  const input = page.getByLabel('What did you do or need to do?');
  await input.fill('Read HTTP/3 notes');
  await page.getByRole('button', { name: 'Add', exact: true }).click();
  await expect(page.getByText('Read HTTP/3 notes')).toBeVisible();

  // Check Stats ("Unplanned wins") and Nightly review ("Also done today")
  await page.getByRole('link', { name: 'Stats' }).click();
  await expect(page.getByText('Unplanned wins')).toBeVisible();
  await expect(page.getByText('0 planned · 1 this week')).toBeVisible();

  await page.goto('/nightly-review');
  await expect(page.getByRole('heading', { name: 'Also done today' })).toBeVisible();
  await expect(page.getByText('Read HTTP/3 notes')).toBeVisible();

  // 2. Back on Today: add a "To do today" item, tick, undo, tick
  await page.goto('/today');
  await page.getByRole('button', { name: 'To do today' }).click();
  await page.getByLabel('What did you do or need to do?').fill('Try Wireshark filter');
  await page.getByRole('button', { name: 'Add', exact: true }).click();
  await expect(page.getByText('Try Wireshark filter')).toBeVisible();

  await page.getByRole('checkbox', { name: /Try Wireshark filter/i }).click();
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(page.getByRole('checkbox', { name: /Try Wireshark filter/i })).not.toBeChecked();
  await page.getByRole('checkbox', { name: /Try Wireshark filter/i }).click();
  await expect(page.getByRole('checkbox', { name: /Try Wireshark filter/i })).toBeChecked();

  // 3. Reload persistence
  await page.reload();
  await expect(page.getByText('Read HTTP/3 notes')).toBeVisible();
  await expect(page.getByRole('checkbox', { name: /Try Wireshark filter/i })).toBeChecked();

  // 4. Change Pomodoro to 45 and reload
  await page.getByRole('button', { name: /Pomodoro/i }).click();
  await page.getByRole('button', { name: '45m' }).click();
  await expect(page.getByText('Focus 45m')).toBeVisible();
  await expect(page.getByText('45:00')).toBeVisible();

  await page.reload();
  await expect(page.getByText('Focus 45m')).toBeVisible();
  await expect(page.getByText('45:00')).toBeVisible();

  // 5. Hide Pomodoro in Settings, verify stays hidden on reload, then Reset
  const mobileNav = page.getByRole('navigation', { name: 'Mobile navigation' });
  await page.getByRole('link', { name: 'Settings' }).last().click();
  await expect(page).toHaveURL(/\/settings$/);
  await page.getByRole('checkbox', { name: 'Pomodoro' }).click();
  await mobileNav.getByRole('link', { name: 'Today', exact: true }).click();
  await expect(page).toHaveURL(/\/today$/);
  await expect(page.getByRole('button', { name: /^Pomodoro/i })).toHaveCount(0);

  await page.reload();
  await expect(page.getByRole('button', { name: /^Pomodoro/i })).toHaveCount(0);

  await page.getByRole('link', { name: 'Settings' }).last().click();
  await expect(page).toHaveURL(/\/settings$/);
  await page.getByRole('button', { name: 'Reset' }).click();
  await mobileNav.getByRole('link', { name: 'Today', exact: true }).click();
  await expect(page).toHaveURL(/\/today$/);
  await expect(page.getByRole('button', { name: /^Pomodoro/i })).toBeVisible();

  // Verify 768px and 1280px viewports render cleanly in light & dark mode
  await page.setViewportSize({ width: 768, height: 900 });
  await page.getByRole('button', { name: 'Switch to dark theme' }).first().click();
  await expect(page.locator('html')).toHaveClass(/dark/);

  await page.setViewportSize({ width: 1280, height: 800 });
  await expect(page.getByRole('heading', { name: 'Quick capture' })).toBeVisible();
  await expect(page.getByRole('heading', { name: "Today's blocks" })).toBeVisible();

  expect(errors).toEqual([]);
});
