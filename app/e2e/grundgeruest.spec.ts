// Prüftor Etappe 0 (IMPLEMENTATION_ROADMAP 2): Start, Persistenz, Sicherung und Wiederherstellung, zweiter Tab, offline.
import { test, expect, chromium, type Page } from '@playwright/test';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { readFileSync, writeFileSync } from 'node:fs';

// Speicherdialog des Browsers abschalten, damit Sicherungen als Download ankommen.
test.beforeEach(async ({ context }) => {
  await context.addInitScript(() => { (window as unknown as { showSaveFilePicker?: unknown }).showSaveFilePicker = undefined; });
});

async function open(page: Page, path = '/') {
  await page.goto(path);
  await waitReady(page);
}

/** Wartet, bis die Datenbank geöffnet ist und eine Seite (nicht der Startbildschirm) angezeigt wird. */
async function waitReady(page: Page) {
  await expect(page.locator('main h1')).toBeVisible({ timeout: 30_000 });
}

/** Datei per Inhalt übergeben (Pfade mit Umlauten werden von setInputFiles nicht zuverlässig übernommen). */
async function chooseFile(page: Page, path: string, name: string) {
  await page.getByLabel('Sicherungsdatei wählen').setInputFiles({ name, mimeType: 'application/octet-stream', buffer: readFileSync(path) });
}

async function addNote(page: Page, text: string) {
  await page.getByLabel('Neue Notiz').fill(text);
  await page.getByRole('button', { name: 'Notiz anheften' }).click();
  await expect(page.getByRole('list', { name: 'Angeheftete Notizen' }).getByText(text)).toBeVisible();
}

test('Start: Arbeitstisch mit Curriculum-Umfang und Inhaltsverzeichnis', async ({ page }) => {
  await open(page);
  await expect(page.getByText(/35 Module, 295 Lektionen, 397 Lernziele/)).toBeVisible();
  await page.getByRole('link', { name: 'Inhaltsverzeichnis' }).first().click();
  await expect(page.getByRole('heading', { name: /Musiktheorie/ })).toBeVisible();
  await expect(page.locator('li', { hasText: '§ 10.3' }).first()).toBeVisible();
});

test('Notiz übersteht Neuladen', async ({ page }) => {
  await open(page);
  await addNote(page, 'Merke: H ist im Englischen B.');
  await page.reload();
  await waitReady(page);
  await expect(page.getByText('Merke: H ist im Englischen B.')).toBeVisible();
});

test('Notiz bearbeiten und löschen', async ({ page }) => {
  await open(page);
  await addNote(page, 'Entwurf einer Notiz');
  const item = page.locator('li', { hasText: 'Entwurf einer Notiz' });
  await item.getByRole('button', { name: 'Bearbeiten' }).click();
  await page.getByLabel('Notiz bearbeiten').fill('Fertige Notiz');
  await page.getByRole('button', { name: 'Speichern' }).click();
  const done = page.locator('li', { hasText: 'Fertige Notiz' });
  await expect(done).toBeVisible();
  await done.getByRole('button', { name: 'Löschen' }).click();
  await done.getByRole('button', { name: 'Ja, löschen' }).click();
  await expect(page.getByText('Fertige Notiz')).toHaveCount(0);
});

test('Sicherung speichern, Stand ändern, Wiederherstellung bringt alten Stand zurück', async ({ page }, info) => {
  await open(page);
  await addNote(page, 'Vor der Sicherung');
  await open(page, '/einstellungen/daten');
  const dl = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Sicherung speichern' }).click();
  const file = info.outputPath('sicherung.sqlite');
  await (await dl).saveAs(file);
  expect(readFileSync(file).subarray(0, 15).toString()).toBe('SQLite format 3');
  await expect(page.getByText(/Gespeichert als compendium-/)).toBeVisible();

  await open(page);
  await addNote(page, 'Nach der Sicherung');

  await open(page, '/einstellungen/daten');
  await chooseFile(page, file, 'sicherung.sqlite');
  await page.getByRole('button', { name: 'Wiederherstellen', exact: true }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Wiederhergestellt' })).toBeVisible();
  await expect(page.getByRole('cell', { name: 'vor Wiederherstellung' })).toBeVisible();

  await open(page);
  await expect(page.getByText('Vor der Sicherung')).toBeVisible();
  await expect(page.getByText('Nach der Sicherung')).toHaveCount(0);
});

test('JSON-Export lässt sich wieder einspielen', async ({ page }, info) => {
  await open(page);
  await addNote(page, 'Im JSON enthalten');
  await open(page, '/einstellungen/daten');
  const dl = page.waitForEvent('download');
  await page.getByRole('button', { name: /lesbare Datei/ }).click();
  const file = info.outputPath('export.json');
  await (await dl).saveAs(file);
  const json = JSON.parse(readFileSync(file, 'utf8'));
  expect(json.format).toBe('guitar-compendium-user-export');
  expect(json.tables.personal_notes.some((n: { body_md: string }) => n.body_md === 'Im JSON enthalten')).toBe(true);

  await open(page);
  await page.locator('li', { hasText: 'Im JSON enthalten' }).getByRole('button', { name: 'Löschen' }).click();
  await page.getByRole('button', { name: 'Ja, löschen' }).click();
  await open(page, '/einstellungen/daten');
  await chooseFile(page, file, 'export.json');
  await page.getByRole('button', { name: 'Wiederherstellen', exact: true }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Wiederhergestellt' })).toBeVisible();
  await open(page);
  await expect(page.getByText('Im JSON enthalten')).toBeVisible();
});

test('Fremde Datei wird abgelehnt, Lernstand bleibt', async ({ page }, info) => {
  await open(page);
  await addNote(page, 'Bleibt erhalten');
  await open(page, '/einstellungen/daten');
  const bad = info.outputPath('kaputt.sqlite');
  writeFileSync(bad, 'das ist keine Datenbank');
  await chooseFile(page, bad, 'kaputt.sqlite');
  await page.getByRole('button', { name: 'Wiederherstellen', exact: true }).click();
  await expect(page.getByRole('alert').filter({ hasText: 'keine SQLite-Datenbank' })).toBeVisible();
  await open(page);
  await expect(page.getByText('Bleibt erhalten')).toBeVisible();
});

test('Zweiter Tab: Hinweis und Übernahme', async ({ page, context }) => {
  await open(page);
  const second = await context.newPage();
  await second.goto('/');
  await expect(second.getByRole('heading', { name: 'Bereits geöffnet' })).toBeVisible({ timeout: 30_000 });
  await second.getByRole('button', { name: 'Hierhin wechseln' }).click();
  await expect(second.getByText('Neue Notiz')).toBeVisible({ timeout: 30_000 });
  await expect(page.getByText('in einem anderen Fenster übernommen')).toBeVisible();
  await addNote(second, 'Im zweiten Tab geschrieben');
});

test('Interne Sicherung anlegen und Verzeichnis zeigt sie', async ({ page }) => {
  await open(page, '/einstellungen/daten');
  await page.getByRole('button', { name: 'Jetzt intern sichern' }).click();
  await expect(page.getByRole('cell', { name: 'von Hand' })).toBeVisible();
});

test('Offline: App startet aus dem Cache des Service Workers', async ({ page, context }) => {
  // Der Service Worker lädt beim Installieren den ganzen Build samt Inhaltsdatenbank in den Cache.
  // Im vollen Testlauf dauert das mitunter länger als die üblichen 30 s; daher dreifache Zeit.
  test.slow();
  await open(page);
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await page.reload();               // jetzt vom Service Worker kontrolliert
  await waitReady(page);
  await context.setOffline(true);
  await page.reload();
  await waitReady(page);
  await expect(page.getByText(/397 Lernziele/)).toBeVisible();
  await page.getByRole('link', { name: 'Inhaltsverzeichnis' }).first().click();
  await expect(page.getByRole('heading', { name: /Musiktheorie/ })).toBeVisible();
  await context.setOffline(false);
});

for (const width of [1440, 1024, 768, 390, 320]) {
  test(`Layout bei ${width} px ohne waagerechten Bildlauf`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const path of ['/', '/inhalt', '/einstellungen/daten', '/lektion/M10.L08', '/inhalt/D3/M10', '/lernziel/akk.sept.bauen', '/glossar', '/bibliothek', '/suche?q=sept', '/journal', '/notizen', '/einstellungen']) {
      await open(page, path);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow, path).toBeLessThanOrEqual(0);
    }
  });
}

test('Notiz übersteht Schließen und Neustart des Browsers', async ({ browserName, baseURL }) => {
  test.skip(browserName !== 'chromium', 'Dauerhaftes Profil nur mit Chromium getestet');
  const profile = mkdtempSync(join(tmpdir(), 'compendium-profil-'));
  const launch = () => chromium.launchPersistentContext(profile, { baseURL, locale: 'de-DE' });
  let ctx = await launch();
  let page = await ctx.newPage();
  await open(page);
  await addNote(page, 'Nach dem Neustart noch da');
  await ctx.close();
  ctx = await launch();
  page = await ctx.newPage();
  await open(page);
  await expect(page.getByText('Nach dem Neustart noch da')).toBeVisible();
  await ctx.close();
});
