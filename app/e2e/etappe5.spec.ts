// Prüftor Etappe 5 (IMPLEMENTATION_ROADMAP 2): Spielen, Hören, Komponieren.
import { test, expect, type Page } from '@playwright/test';

async function open(page: Page, path: string) {
  await page.goto(path);
  await expect(page.locator('main h1')).toBeVisible({ timeout: 30_000 });
}

test('Fingerstyle-Bibliothek: Muster als Noten mit PIMA, Tempo-Leiter, Übungen', async ({ page }) => {
  await open(page, '/werkzeug/fingerstyle');
  await expect(page.getByRole('img', { name: /^Notenbeispiel\. Takt 1: C4 \(Achtel\), G4 \(Achtel\), C5 \(Achtel\), E5 \(Achtel\), E4/ })).toBeVisible({ timeout: 15_000 });
  await page.getByLabel('Muster').selectOption('travis_pinch');
  await expect(page.getByLabel('Anschlagfolge je Takt')).toContainText('p+m i p m p i p m');
  await page.getByRole('group', { name: 'Stufen der Tempo-Leiter' }).getByRole('button', { name: '70' }).click();
  await expect(page.getByRole('button', { name: 'Bei 70 anhören' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'zur Übung mit Tempo-Leiter' })).toHaveAttribute('href', '/ueben/ex.fs.travis');
  await expect(page.locator('main a[href="/ueben/ex.fs.arpeggio.grund"]').first()).toBeVisible();
});

test('Gehörlabor: Schlüsse anhören, Folge bauen, neue Hörübungen und Diktate', async ({ page }) => {
  await open(page, '/werkzeug/gehoerlabor');
  await expect(page.getByRole('heading', { name: 'Trugschluss (deceptive cadence)' })).toBeVisible();
  await page.getByRole('group', { name: 'Stufe anfügen' }).getByLabel('als Sextakkord (Terz im Bass)').check();
  await page.getByRole('group', { name: 'Stufe anfügen' }).getByRole('button', { name: 'V6', exact: true }).click();
  await expect(page.getByText('Folge: I – vi – IV – V – V6. Bass: 1 – 6 – 4 – 5 – 7.')).toBeVisible();
  await page.getByRole('button', { name: 'Folge anhören' }).click();
  for (const id of ['ex.gh.kadenz.typ', 'ex.gh.bass.stufen', 'ex.gh.diktat.melodie.kurz', 'ex.gh.diktat.rhythmus.einfach', 'ex.gh.prog.diatonisch'])
    await expect(page.locator(`main a[href="/ueben/${id}"]`)).toBeVisible();
  await open(page, '/ueben/ex.gh.kadenz.typ');
  await expect(page.getByRole('button', { name: /Trugschluss/ })).toBeVisible({ timeout: 15_000 });
  await page.getByRole('button', { name: /Ganzschluss/ }).click();
  await expect(page.getByText(/ – I\.|– vi\.|– V\./).first()).toBeVisible();
  await open(page, '/ueben/ex.gh.diktat.rhythmus.einfach');
  await page.getByRole('button', { name: 'Halbe', exact: true }).click();
  await page.getByRole('button', { name: 'Prüfen' }).click();
  await expect(page.getByText(/Richtig ist|Richtig:/).first()).toBeVisible();
});

function wav(seconds = 1, rate = 8000): Buffer {
  const n = seconds * rate, b = Buffer.alloc(44 + n * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(rate, 24); b.writeUInt32LE(rate * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) b.writeInt16LE(Math.round(Math.sin((i / rate) * 2 * Math.PI * 440) * 8000), 44 + i * 2);
  return b;
}

test('Repertoire: Stück anlegen, Lernziel verknüpfen, gespielt markieren, Aufnahme ablegen, löschen', async ({ page }) => {
  await open(page, '/repertoire');
  await expect(page.getByText('Noch keine Stücke.')).toBeVisible();
  await page.getByRole('button', { name: 'Neues Stück' }).click();
  const form = page.getByRole('form', { name: 'Neues Stück' });
  await form.getByLabel('Titel').fill('Romanza');
  await form.getByLabel('Komponist').fill('Anonym');
  await form.getByLabel('Tempo jetzt').fill('50');
  await form.getByLabel('Zieltempo').fill('80');
  await form.getByLabel('Lernziel suchen').fill('fs.arpeggio.grund');
  await form.getByRole('button', { name: 'Verknüpfen' }).click();
  await form.getByRole('button', { name: 'Speichern' }).click();
  const piece = page.getByRole('article', { name: 'Romanza' });
  await expect(piece.getByText('50 von 80 Schlägen pro Minute (63 %)')).toBeVisible();
  await expect(piece.getByRole('link').first()).toHaveAttribute('href', '/lernziel/fs.arpeggio.grund');
  await piece.getByLabel('Sauberes Tempo heute').fill('56');
  await piece.getByRole('button', { name: 'Heute gespielt' }).click();
  await expect(piece.getByText('56 von 80')).toBeVisible();
  await expect(piece.getByText('heute', { exact: true })).toBeVisible();
  await piece.getByRole('button', { name: 'Aufnahmen' }).click();
  await piece.getByLabel('Audiodatei wählen').setInputFiles({ name: 'probe.wav', mimeType: 'audio/wav', buffer: wav() });
  await expect(piece.locator('audio')).toHaveCount(1);
  await expect(piece.getByText(/Aufnahme vom .*, 1 s/)).toBeVisible();
  await page.reload();
  await expect(page.getByRole('article', { name: 'Romanza' })).toBeVisible({ timeout: 30_000 });
  await page.getByRole('article', { name: 'Romanza' }).getByRole('button', { name: 'Aufnahmen' }).click();
  await expect(page.getByRole('article', { name: 'Romanza' }).locator('audio')).toHaveCount(1);
  await page.getByRole('article', { name: 'Romanza' }).getByRole('button', { name: 'Löschen', exact: true }).first().click();
  await page.getByRole('button', { name: 'Wirklich löschen, mit Aufnahmen' }).click();
  await expect(page.getByText('Noch keine Stücke.')).toBeVisible();
});

test('Kompositionsnotizbuch: aus dem Progressionslabor übernehmen, Melodie, Analyse, Versionen', async ({ page }) => {
  await open(page, '/werkzeug/progressionslabor');
  await page.getByRole('link', { name: 'Ins Kompositionsnotizbuch übernehmen' }).click();
  await expect(page.getByText('Übernommen aus dem Progressionslabor')).toBeVisible();
  await page.getByRole('form', { name: 'Neue Komposition' }).getByLabel('Titel').fill('Abendlied');
  await page.getByRole('button', { name: 'Anlegen' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Abendlied' })).toBeVisible();
  await expect(page.getByText('1 Version', { exact: false }).first()).toBeVisible();
  await page.getByLabel('Akkorde', { exact: true }).fill('C | Am | F G7 | C');
  await expect(page.getByRole('table')).toContainText('G7');
  await expect(page.getByRole('table')).toContainText('V7');
  await page.getByLabel('Melodie im Notenformat').fill('E5/4 D5/4 C5/2 | C5/4 |');
  await expect(page.getByText('Takt 2 hat 1/4 statt 4/4.')).toBeVisible();
  await page.getByLabel('Melodie im Notenformat').fill('E5/4 D5/4 C5/2 | C5/4 E5/4 A5/2 | A5/4 Fis5/4 G5/4 F5/4 | E5/1 |');
  await expect(page.getByText(/Leiterfremd in C-Dur: Fis \(Takt 3\)/)).toBeVisible();
  await expect(page.getByRole('img', { name: /^Notenbeispiel\. Takt 1: E5/ })).toBeVisible({ timeout: 15_000 });
  await page.getByRole('button', { name: 'Alles anhören' }).click();
  await page.getByLabel('Kommentar zur Version').fill('mit Melodie');
  await page.getByRole('button', { name: 'Als neue Version speichern' }).click();
  await expect(page.getByText('Version 2 gespeichert.')).toBeVisible();
  const v1 = page.getByRole('listitem', { name: 'Version 1' });
  await expect(page.getByRole('listitem', { name: 'Version 2' })).toContainText('mit Melodie');
  await v1.getByRole('button', { name: 'In den Editor laden' }).click();
  await expect(page.getByLabel('Melodie im Notenformat')).toHaveValue('');
  await open(page, '/komposition');
  await expect(page.getByRole('link', { name: 'Abendlied' })).toBeVisible();
  await expect(page.getByText(/2 Versionen/)).toBeVisible();
});
