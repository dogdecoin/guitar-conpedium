// Prüftor Roadmap 2.3: Werkzeuge der ersten Stunde, jeweils mit freier Nutzung und zugehörigen Übungen.
import { test, expect, type Page } from '@playwright/test';

async function open(page: Page, path: string) {
  await page.goto(path);
  await expect(page.locator('main h1')).toBeVisible({ timeout: 30_000 });
}

test('Übersicht listet sechs Werkzeuge, jedes mit Übungen', async ({ page }) => {
  await open(page, '/werkzeuge');
  const names = ['Griffbrett', 'Notenleser', 'Intervalltrainer', 'Rhythmustrainer', 'Metronom', 'Stimmtöne'];
  for (const n of names) await expect(page.getByRole('link', { name: n, exact: true })).toBeVisible();
  for (const slug of ['griffbrett', 'notenleser', 'intervalltrainer', 'rhythmustrainer', 'metronom', 'stimmtoene']) {
    await open(page, `/werkzeug/${slug}`);
    await expect(page.getByRole('heading', { name: 'Üben mit diesem Werkzeug' })).toBeVisible();
    await expect(page.locator('main a[href^="/ueben/"]').first()).toBeVisible();
  }
});

test('Griffbrett: Stelle antippen nennt Saite, Bund und Ton', async ({ page }) => {
  await open(page, '/werkzeug/griffbrett');
  await page.locator('main [role="button"]').first().waitFor();
  await page.getByRole('button', { name: 'Saite 3, 5. Bund' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Bund 5' })).toContainText('C4');
});

test('Notenleser löst auf, Intervalltrainer nennt Ton und Halbtöne', async ({ page }) => {
  await open(page, '/werkzeug/notenleser');
  await page.getByRole('button', { name: 'Auflösen' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'klingend' })).toBeVisible();
  await open(page, '/werkzeug/intervalltrainer');
  await expect(page.getByRole('status').filter({ hasText: 'Halbtöne' })).toContainText('große Terz über C: E, 4 Halbtöne');
  await page.getByLabel('Richtung').selectOption('down');
  await expect(page.getByRole('status').filter({ hasText: 'Halbtöne' })).toContainText('unter C: As, 4 Halbtöne');
});

test('Metronom startet und hält an; Rhythmustrainer beginnt die Latenzmessung', async ({ page }) => {
  await open(page, '/werkzeug/metronom');
  await page.getByRole('button', { name: '5 schneller' }).click();
  await expect(page.getByText('85', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Starten' }).click();
  await page.getByRole('button', { name: 'Anhalten' }).click();
  await open(page, '/werkzeug/rhythmustrainer');
  await expect(page.getByText('Aktuell abgezogen:')).toContainText('0 ms');
  await page.getByRole('button', { name: 'Messung starten' }).click();
  await expect(page.getByRole('button', { name: 'Tippfläche' })).toBeVisible();
});

test('Werkstatt der Theorie: Akkordlabor, Skalen-Explorer, Quintenzirkel, Tafel in der Lektion', async ({ page }) => {
  await open(page, '/werkzeug/akkordlabor');
  await expect(page.getByText('C – E – G – H', { exact: false })).toBeVisible();
  await expect(page.getByText('C-Dur: Stufe Imaj7, Funktion T')).toBeVisible();
  await page.getByLabel('Grundton').selectOption('G');
  await page.getByLabel('Akkordtyp').selectOption('7');
  await expect(page.getByText('G – H – D – F', { exact: false })).toBeVisible();
  await open(page, '/werkzeug/skalen');
  await expect(page.getByText('dieselben Töne wie B Dur-Tonleiter', { exact: false })).toBeVisible();
  await open(page, '/werkzeug/quintenzirkel');
  await page.getByRole('button', { name: /^G-Dur/ }).click();
  await expect(page.getByText('Vorzeichen: 1 Kreuz (Fis)')).toBeVisible();
  await open(page, '/lektion/M10.L08');
  await expect(page.getByRole('region', { name: 'Üben und Werkzeuge' }).getByRole('link', { name: 'Akkordlabor' })).toBeVisible();
});

test('Progressionslabor, Harmonische Analyse, Blattlese-Trainer', async ({ page }) => {
  await open(page, '/werkzeug/progressionslabor');
  const seq = page.getByRole('list', { name: 'Akkordfolge' });
  await expect(seq.getByText('Dm7')).toBeVisible();
  await expect(seq.getByText('V7 · D')).toBeVisible();
  await expect(seq.getByText(/Ganzschluss/)).toBeVisible();
  await seq.getByRole('button', { name: /^G7/ }).click();
  await page.getByRole('button', { name: 'Des7' }).click();
  await expect(seq.getByText('♭II7 · D')).toBeVisible();
  await page.getByLabel('Tonart').selectOption('G-major');
  await expect(seq.getByText('Am7')).toBeVisible();
  await expect(page.getByRole('table')).toContainText('Sopran');
  await open(page, '/werkzeug/analyse');
  const t = page.getByRole('table');
  await expect(t).toContainText('V7/vi');
  await expect(t).toContainText('Entlehnung');
  await expect(t).toContainText('Ganzschluss');
  await open(page, '/werkzeug/blattlesen');
  await expect(page.locator('main svg').first()).toBeVisible();
  await page.getByRole('button', { name: 'Neue Phrase' }).click();
});
