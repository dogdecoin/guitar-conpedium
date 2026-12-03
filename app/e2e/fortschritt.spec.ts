// Prüftor Etappe 4: Meilensteine, Überblick über alle Stufen, Wochenrückblick.
import { test, expect, type Page } from '@playwright/test';

async function open(page: Page, path: string) {
  await page.goto(path);
  await expect(page.locator('main h1')).toBeVisible({ timeout: 30_000 });
}

test('Meilenstein prüfen: unvollständig gespeichert, dann bestanden', async ({ page }) => {
  await open(page, '/meilensteine');
  const first = page.getByRole('region', { name: /Stufe I · Fundament/ });
  await expect(first).toContainText('Noch kein Versuch.');
  await first.getByRole('button', { name: 'Projekt prüfen' }).click();
  await first.getByLabel('Alle Akkorde buchstabieren.').check();
  await first.getByRole('button', { name: 'Ergebnis speichern' }).click();
  await expect(first).toContainText('1 von 4 Kriterien');
  await first.getByRole('button', { name: 'Projekt prüfen' }).click();
  for (const c of await first.getByRole('checkbox').all()) await c.check();
  await first.getByRole('button', { name: 'Ergebnis speichern' }).click();
  await expect(first.getByRole('status')).toContainText('Bestanden');
  await expect(first).toContainText('Projekt bestanden am');
});

test('Lernstand-Überblick über alle Stufen und Wochenrückblick im Journal', async ({ page }) => {
  await open(page, '/stand');
  await page.getByRole('tab', { name: 'Überblick' }).click();
  await expect(page.getByText(/von 397 Lernzielen gemeistert/)).toBeVisible();
  for (const r of ['I', 'IV', 'VII']) await expect(page.getByRole('heading', { name: new RegExp(`^Stufe ${r} `) })).toBeVisible();
  await open(page, '/journal');
  await expect(page.getByRole('heading', { name: 'Wochenrückblick' })).toBeVisible();
  await expect(page.getByText('In den letzten sieben Tagen gibt es noch keine Übungsdaten.')).toBeVisible();
});
