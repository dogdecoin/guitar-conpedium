import { test, expect, type Page } from '@playwright/test';

async function open(page: Page, path: string) {
  await page.goto(path);
  await expect(page.locator('main h1')).toBeVisible({ timeout: 30_000 });
}

test('Neue Übungen der Stufe II: Bassschlüssel, Umkehrung, Griffbrett, Hören, Wissensfragen', async ({ page }) => {
  await open(page, '/ueben/ex.not.bass.stammtoene');
  await expect(page.getByRole('img', { name: /^Notenbeispiel \(Bassschlüssel\)/ })).toBeVisible({ timeout: 15_000 });

  await open(page, '/ueben/ex.akk.umkehrung.bestimmen');
  await expect(page.getByRole('button', { name: '2. Umkehrung (Quartsextakkord)' })).toBeVisible({ timeout: 15_000 });
  await page.getByRole('button', { name: 'Grundstellung' }).click();
  await expect(page.getByText(/Im Bass liegt/).first()).toBeVisible();

  await open(page, '/ueben/ex.gtr.intervall.finden');
  await expect(page.getByText(/Zeige eine Stelle für die .+ aufwärts/)).toBeVisible({ timeout: 15_000 });

  await open(page, '/ueben/ex.skl.moll.vergleich.hoeren');
  await expect(page.getByRole('button', { name: 'Harmonisches Moll' })).toBeVisible({ timeout: 15_000 });

  await open(page, '/ueben/ex.ton.moll.parallel');
  await expect(page.getByText(/Wie heißt die Paralleltonart von/)).toBeVisible({ timeout: 15_000 });

  await open(page, '/ueben/ex.int.umkehrung.regel');
  await expect(page.getByText(/Umkehrung einer/).first()).toBeVisible({ timeout: 15_000 });

  await open(page, '/lernziel/gtr.barre.a.form');
  await expect(page.locator('main a[href="/ueben/ex.gtr.barre.a.form"]').first()).toBeVisible();
});
