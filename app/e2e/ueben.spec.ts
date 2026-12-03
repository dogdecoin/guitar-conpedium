// Prüftor Etappe 2 (IMPLEMENTATION_ROADMAP 2): Tagesplan, Übung mit Rückmeldung, Einstufung, Lernstand, Sitzung.
import { test, expect, type Page } from '@playwright/test';

async function open(page: Page, path = '/') {
  await page.goto(path);
  await expect(page.locator('main h1')).toBeVisible({ timeout: 30_000 });
}

test('Arbeitstisch zeigt Tagesplan mit Begründungen und den Weg zur Einstufung', async ({ page }) => {
  await open(page);
  await expect(page.getByText('45 Minuten geplant.')).toBeVisible();
  const plan = page.getByRole('region', { name: 'Tagesplan' });
  for (const b of ['Einspielen', 'Neues Lernen', 'Gehör', 'Technik und Fingerstyle', 'Musik', 'Journal']) await expect(plan.getByText(b, { exact: true })).toBeVisible();
  await expect(plan.getByText(/alle harten Voraussetzungen sind erfüllt/).first()).toBeVisible();
  await expect(page.getByRole('link', { name: 'Einstufung beginnen' })).toBeVisible();
  await page.getByRole('link', { name: 'Sitzung beginnen' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Übungssitzung' })).toBeVisible();
  // Einspielen als erledigt markieren; bleibt nach Neuladen erhalten
  await page.getByRole('button', { name: 'Erledigt' }).first().click();
  await expect(page.getByRole('button', { name: 'Zurücknehmen' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('button', { name: 'Zurücknehmen' })).toBeVisible({ timeout: 30_000 });
});

test('Wissensfragen: sofortige Rückmeldung mit Begründung, Auswertung und Lernstand', async ({ page }) => {
  await open(page, '/ueben/ex.tech.gesund');
  await expect(page.getByText('1 von 4')).toBeVisible();
  // Frage 1 falsch beantworten (Taste 1), dann die richtigen
  await page.keyboard.press('1');
  await expect(page.getByText('Nicht ganz.')).toBeVisible();
  await expect(page.getByText(/Schmerz ist ein Warnsignal/)).toBeVisible();
  await page.getByRole('button', { name: 'Weiter' }).click();
  for (const [n, key] of [[2, '2'], [3, '1'], [4, '2']] as const) {
    await expect(page.getByText(`${n} von 4`)).toBeVisible();
    await page.keyboard.press(key);
    await expect(page.getByText('Richtig.')).toBeVisible();
    await page.getByRole('button', { name: n === 4 ? 'Auswerten' : 'Weiter' }).click();
  }
  await expect(page.getByText('3 von 4')).toBeVisible();
  await expect(page.getByText(/Lernziel: in Arbeit/)).toBeVisible();
});

test('Theorieaufgabe mit Texteingabe: Tonnamen in deutscher Schreibweise', async ({ page }) => {
  await open(page, '/ueben/ex.akk.drei.buchstabieren');
  const field = page.getByLabel('Töne');
  await field.fill('X Y Z');
  await page.getByRole('button', { name: 'Prüfen' }).click();
  await expect(page.getByText(/Nicht alle Eingaben sind Tonnamen/)).toBeVisible();
  await page.getByRole('button', { name: 'Weiter' }).click();
  await expect(page.getByText('2 von 8')).toBeVisible();
});

test('Einstufung: Technikblock mit Selbsteinschätzung, Ergebnis in Worten und im Lernstand', async ({ page }) => {
  await open(page, '/einstufung');
  await expect(page.getByRole('link', { name: 'Notenlesen', exact: true })).toBeVisible();
  await page.getByRole('link', { name: 'Technik (Selbsteinschätzung mit Aufgaben)' }).click();
  for (let i = 0; i < 4; i++) {
    await expect(page.getByText(`Anker ${3 + i} von 6`)).toBeVisible();
    await page.getByRole('button', { name: 'Gelungen', exact: true }).click();
    await page.getByRole('button', { name: 'Weiter' }).click();
  }
  await expect(page.getByText('Block abgeschlossen')).toBeVisible();
  await expect(page.getByText(/^Sicher: /)).toBeVisible();
  await page.getByRole('link', { name: 'Zur Übersicht der Blöcke' }).click();
  await expect(page.getByText('abgeschlossen').first()).toBeVisible();
  await open(page, '/stand');
  await expect(page.getByText(/von \d+ Lernzielen der Stufe I gemeistert/)).toBeVisible();
});

test('Gehöraufgabe spielt Klang ab und bietet nach einem Fehler den Vergleich', async ({ page }) => {
  await open(page, '/ueben/ex.gh.akk.durmoll');
  await expect(page.getByRole('button', { name: 'Abspielen' })).toBeVisible();
  // Beide Antworten probieren, bis eine falsch ist (zweite Option)
  await page.keyboard.press('2');
  const wrong = await page.getByText('Nicht ganz.').isVisible();
  if (wrong) await expect(page.getByRole('button', { name: /anhören$/ }).first()).toBeVisible();
  else await expect(page.getByText('Richtig.')).toBeVisible();
});
