// Prüftor Etappe 1 (IMPLEMENTATION_ROADMAP 3): Lektionen lesen, blättern, suchen, nachschlagen, Notizen, Lesezeichen, Journal, Profil.
import { test, expect, type Page } from '@playwright/test';

async function open(page: Page, path = '/') {
  await page.goto(path);
  await expect(page.locator('main h1')).toBeVisible({ timeout: 30_000 });
}

test('Lektion § 10.8: Lernziele, Lehrtext, Noten, Griffbilder, Lösung, Quellen', async ({ page }) => {
  await open(page, '/inhalt');
  await page.getByRole('link', { name: 'Septakkorde (Seventh Chords)' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Septakkorde (Seventh Chords)' })).toBeVisible();
  await expect(page.getByText('§ 10.8').first()).toBeVisible();
  await expect(page.getByRole('link', { name: /Septakkordumkehrungen und Bezifferung/ })).toBeVisible();
  for (const h of ['Definition', 'Erklärung', 'Theorie', 'Notation', 'Gitarre', 'Anwendung', 'Typische Fehler', 'Übungen', 'Kurztest', 'Literatur'])
    await expect(page.getByRole('heading', { name: h, exact: true })).toBeVisible();
  // Notensatz wird nachgeladen und gezeichnet (VexFlow, Schrift als data:-URL trotz CSP)
  await expect(page.locator('figure [role="img"][aria-label^="Notenbeispiel"] svg').first()).toBeVisible({ timeout: 15_000 });
  await expect(page.getByRole('img', { name: /^Notenbeispiel\. Takt 1: C4 E4 G4 H4 \(Ganze\)/ })).toBeVisible();
  await expect(page.getByRole('img', { name: /^E7: Saite 6: leer \(E\)/ })).toBeVisible();
  await expect(page.getByRole('img', { name: /^Hm7♭5: Saite 6: nicht gespielt, Saite 5: Bund 2 \(H\)/ })).toBeVisible();
  await expect(page.getByRole('img', { name: /Töne von G7/ })).toBeVisible();
  // Lösung aufklappen
  const loesung = page.locator('details', { hasText: 'Am7 = A C E G' });
  await expect(loesung.getByText('Am7 = A C E G.')).toBeHidden();
  await loesung.getByText('Lösung zeigen').click();
  await expect(loesung.getByText('Am7 = A C E G.')).toBeVisible();
  // Quellen mit Prüfzeichen; Glossarverweis führt zum Begriff
  await expect(page.getByRole('region', { name: 'Quellen dieser Lektion' }).getByText(/Tonal Harmony/)).toBeVisible();
  await page.getByRole('link', { name: 'Akkordumkehrung', exact: true }).first().click();
  await expect(page.getByRole('heading', { level: 1, name: 'Akkordumkehrung' })).toBeVisible();
});

test('Blättern mit Links und Tasten; alle Lektionen haben Text', async ({ page }) => {
  await open(page, '/lektion/M10.L11');
  await page.keyboard.press(']');
  await expect(page.getByRole('heading', { level: 1, name: /Alterierte Akkorde/ })).toBeVisible();
  // Seit Inhaltswelle 3 hat jede Lektion Text; der Hinweis „Text folgt“ darf nirgends mehr erscheinen.
  await expect(page.getByText('Text folgt')).toHaveCount(0);
  await page.keyboard.press('[');
  await expect(page.getByRole('heading', { level: 1, name: /Optionstöne/ })).toBeVisible();
  await page.getByRole('navigation', { name: 'Blättern' }).getByRole('link', { name: /§ 10\.10 Voicings/ }).click();
  await expect(page.getByRole('heading', { level: 1, name: /Voicings: Enge und weite Lage/ })).toBeVisible();
  // Kolumnentitel führt zur Modulseite
  await page.getByRole('banner').getByRole('link', { name: /Modul 10 · Akkordaufbau/ }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Akkordaufbau' })).toBeVisible();
  await expect(page.getByText('mit Text').first()).toBeVisible();
});

test('Lernzielseite: Voraussetzungen und Weiterführendes', async ({ page }) => {
  await open(page, '/lernziel/akk.sept.buchstabieren');
  await expect(page.getByText('Septakkorde buchstabieren', { exact: false }).first()).toBeVisible();
  await expect(page.getByRole('link', { name: /§ 10\.8 Septakkorde/ }).first()).toBeVisible();
});

test('Suche: Taste /, Treffer im Lehrtext, ohne Treffer', async ({ page }) => {
  await open(page, '/');
  await page.keyboard.press('/');
  await expect(page.getByRole('heading', { level: 1, name: 'Suche' })).toBeVisible();
  await page.getByLabel('Suchbegriff').fill('heses');
  await page.getByRole('button', { name: 'Suchen' }).click();
  await expect(page).toHaveURL(/\/suche\?q=heses/);
  const hit = page.getByRole('listitem').filter({ hasText: 'Im Lehrtext' }).filter({ hasText: 'Septakkorde' }).first();
  await expect(hit.locator('mark').first()).toHaveText(/heses/i);
  await hit.getByRole('link').click();
  await expect(page.getByRole('heading', { level: 1, name: 'Septakkorde (Seventh Chords)' })).toBeVisible();
  await open(page, '/suche?q=xyzquatsch');
  await expect(page.getByText('Nichts gefunden für „xyzquatsch"')).toBeVisible();
});

test('Glossar und Literatur', async ({ page }) => {
  await open(page, '/glossar');
  await page.getByRole('navigation', { name: 'Buchstaben' }).getByRole('link', { name: 'S', exact: true }).click();
  await page.getByRole('link', { name: 'Septakkord', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Septakkord' })).toBeVisible();
  await open(page, '/bibliothek');
  await expect(page.getByText(/Kostka, S\., Payne, D\., & Almén, B\./)).toBeVisible();
  await expect(page.locator('li', { hasText: 'Tonal Harmony' }).getByRole('link', { name: '§ 10.8' })).toBeVisible();
});

test('Lesezeichen und Notiz an der Lektion bleiben nach dem Neuladen und erscheinen in der Übersicht', async ({ page }) => {
  await open(page, '/lektion/M10.L08');
  await page.getByRole('button', { name: '☆ Lesezeichen setzen' }).click();
  await expect(page.getByRole('button', { name: '★ Lesezeichen entfernen' })).toBeVisible();
  await page.getByLabel('Neue Notiz').fill('Heses nicht vergessen');
  await page.getByRole('button', { name: 'Notiz speichern' }).click();
  await expect(page.getByRole('complementary').getByText('Heses nicht vergessen')).toBeVisible();
  await page.reload();
  await expect(page.getByRole('button', { name: '★ Lesezeichen entfernen' })).toBeVisible({ timeout: 30_000 });
  await expect(page.getByText('Heses nicht vergessen')).toBeVisible();
  await page.getByRole('link', { name: 'Notizen und Lesezeichen' }).first().click();
  await expect(page.getByRole('link', { name: /§ 10\.8 Septakkorde/ }).first()).toBeVisible();
  await expect(page.getByText('Heses nicht vergessen')).toBeVisible();
  // Arbeitstisch zeigt die zuletzt geöffnete Lektion
  await open(page, '/');
  await expect(page.getByRole('link', { name: 'Septakkorde (Seventh Chords)' })).toBeVisible();
});

test('Übungsjournal: Eintrag anlegen, ändern, löschen; Schmerzhinweis', async ({ page }) => {
  await open(page, '/journal');
  await page.getByLabel('Minuten', { exact: true }).fill('25');
  await page.getByLabel('Ziel der Sitzung').fill('Septakkorde auf C buchstabieren');
  await page.getByLabel('teilweise').check();
  await page.getByLabel('Schmerz', { exact: true }).check();
  await expect(page.getByText('Schmerz ist ein Warnsignal')).toBeVisible();
  await page.getByLabel('locker, ohne Beschwerden').check();
  await page.getByRole('button', { name: 'Eintrag speichern' }).click();
  const entry = page.getByRole('article').first();
  await expect(entry.getByText('Septakkorde auf C buchstabieren')).toBeVisible();
  await expect(entry.getByText(/25 Minuten/)).toBeVisible();
  await entry.getByRole('button', { name: 'Bearbeiten' }).click();
  await page.getByLabel('Minuten', { exact: true }).fill('40');
  await page.getByRole('button', { name: 'Änderung speichern' }).click();
  await expect(page.getByRole('article').first().getByText(/40 Minuten/)).toBeVisible();
  await page.getByRole('article').first().getByRole('button', { name: 'Löschen' }).click();
  await expect(page.getByText('Noch keine Einträge.')).toBeVisible();
  // leerer Eintrag wird abgelehnt
  await page.getByRole('button', { name: 'Eintrag speichern' }).click();
  await expect(page.getByRole('alert')).toHaveText('Der Eintrag ist leer.');
});

test('Einstellungen: internationale Tonnamen wirken auf Griffbilder', async ({ page }) => {
  await open(page, '/einstellungen');
  await page.getByLabel(/international/).check();
  await page.getByRole('button', { name: 'Speichern' }).click();
  await expect(page.getByText('Gespeichert.')).toBeVisible();
  await open(page, '/lektion/M10.L08');
  await expect(page.getByRole('img', { name: /^Bm7♭5: / })).toBeVisible();
  await open(page, '/einstellungen');
  await page.getByLabel(/deutsch/).check();
  await page.getByRole('button', { name: 'Speichern' }).click();
  await open(page, '/lektion/M10.L08');
  await expect(page.getByRole('img', { name: /^Hm7♭5: / })).toBeVisible();
});

test('Offline: Lektion mit Notensatz kommt aus dem Cache', async ({ page, context }) => {
  await open(page, '/lektion/M10.L08');
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await page.reload();
  await expect(page.locator('main h1')).toBeVisible({ timeout: 30_000 });
  await context.setOffline(true);
  await page.goto('/lektion/M10.L08');
  await expect(page.getByRole('heading', { level: 1, name: 'Septakkorde (Seventh Chords)' })).toBeVisible({ timeout: 30_000 });
  await expect(page.locator('figure [role="img"][aria-label^="Notenbeispiel"] svg').first()).toBeVisible({ timeout: 15_000 });
  await page.goto('/suche?q=dominantsept');
  await expect(page.getByRole('link', { name: /Dominantsept/ }).first()).toBeVisible();
  await context.setOffline(false);
});
