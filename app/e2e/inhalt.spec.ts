// Prüftor Inhaltswellen (IMPLEMENTATION_ROADMAP 2): Lektionstexte erscheinen vollständig, Notenbeispiele werden gesetzt.
import { test, expect, type Page } from '@playwright/test';

async function open(page: Page, path: string) {
  await page.goto(path);
  await expect(page.locator('main h1')).toBeVisible({ timeout: 30_000 });
}

test('Modul 2 Notenschrift: alle elf Lektionen mit Text, Pflichtabschnitten und Notensatz', async ({ page }) => {
  for (let n = 1; n <= 11; n++) {
    await open(page, `/lektion/M02.L${String(n).padStart(2, '0')}`);
    for (const h of ['Definition', 'Erklärung', 'Theorie', 'Notation', 'Gitarre', 'Anwendung', 'Typische Fehler', 'Übungen', 'Kurztest', 'Literatur'])
      await expect(page.getByRole('heading', { name: h, exact: true })).toBeVisible();
    await expect(page.getByText('Text folgt')).toHaveCount(0);
  }
  await open(page, '/lektion/M02.L03');
  await expect(page.getByRole('img', { name: /^Notenbeispiel \(Bassschlüssel\)\. Takt 1: G2 \(Viertel\), A2/ }).locator('svg')).toBeVisible({ timeout: 15_000 });
  await open(page, '/lektion/M02.L02');
  await expect(page.getByRole('img', { name: /^Notenbeispiel\. Takt 1: E3 \(Viertel\), A3 \(Viertel\), D4/ }).locator('svg')).toBeVisible({ timeout: 15_000 });
  await open(page, '/modul/M02');
  await expect(page.getByText('mit Text').first()).toBeVisible();
});

test('Modul 5 Standardstimmung und Töne: Lektionen 1 bis 7 vollständig, Unisono-Tabulatur bis Bund 19', async ({ page }) => {
  for (let n = 1; n <= 7; n++) {
    await open(page, `/lektion/M05.L${String(n).padStart(2, '0')}`);
    for (const h of ['Definition', 'Erklärung', 'Theorie', 'Notation', 'Gitarre', 'Anwendung', 'Typische Fehler', 'Übungen', 'Kurztest', 'Literatur'])
      await expect(page.getByRole('heading', { name: h, exact: true })).toBeVisible();
    await expect(page.getByText('Text folgt')).toHaveCount(0);
  }
  await open(page, '/lektion/M05.L06');
  const unisono = page.getByRole('img', { name: /^Notenbeispiel\. Takt 1: E5 \(Viertel\), E5 \(Viertel\), E5/ }).locator('svg');
  await expect(unisono).toBeVisible({ timeout: 15_000 });
  for (const fret of ['5', '9', '14', '19']) await expect(unisono.locator('text', { hasText: new RegExp(`^${fret}$`) }).first()).toBeAttached();
  await open(page, '/lektion/M05.L03');
  await expect(page.getByRole('img', { name: /^Griffbrett, Bünde 0 bis 12/ })).toBeVisible({ timeout: 15_000 });
});

test('Modul 7 Intervalle: Lektionen 1 bis 7 vollständig, Zusammenklänge im Notensatz', async ({ page }) => {
  for (let n = 1; n <= 7; n++) {
    await open(page, `/lektion/M07.L${String(n).padStart(2, '0')}`);
    for (const h of ['Definition', 'Erklärung', 'Theorie', 'Notation', 'Gitarre', 'Anwendung', 'Typische Fehler', 'Übungen', 'Kurztest', 'Literatur'])
      await expect(page.getByRole('heading', { name: h, exact: true })).toBeVisible();
    await expect(page.getByText('Text folgt')).toHaveCount(0);
  }
  await open(page, '/lektion/M07.L04');
  await expect(page.getByRole('img', { name: /^Notenbeispiel\. Takt 1: H3 F4 \(Halbe\), C4 E4 \(Halbe\)/ }).locator('svg')).toBeVisible({ timeout: 15_000 });
});

test('Modul 8 Tonleitern: Lektionen 1 bis 7 vollständig, Skalen auf dem Griffbrett', async ({ page }) => {
  for (let n = 1; n <= 7; n++) {
    await open(page, `/lektion/M08.L${String(n).padStart(2, '0')}`);
    for (const h of ['Definition', 'Erklärung', 'Theorie', 'Notation', 'Gitarre', 'Anwendung', 'Typische Fehler', 'Übungen', 'Kurztest', 'Literatur'])
      await expect(page.getByRole('heading', { name: h, exact: true })).toBeVisible();
    await expect(page.getByText('Text folgt')).toHaveCount(0);
  }
  await open(page, '/lektion/M08.L06');
  await expect(page.getByRole('img', { name: /^Griffbrett, Bünde 0 bis 12: Töne von/ })).toBeVisible({ timeout: 15_000 });
  await expect(page.getByRole('img', { name: /^Notenbeispiel\. Takt 1: A3 \(Achtel\), C4 \(Achtel\)/ }).locator('svg')).toBeVisible({ timeout: 15_000 });
});

test('Modul 10 Akkordaufbau: Lektionen 1 bis 8 vollständig, Griffbilder offener Akkorde', async ({ page }) => {
  for (let n = 1; n <= 8; n++) {
    await open(page, `/lektion/M10.L${String(n).padStart(2, '0')}`);
    for (const h of ['Definition', 'Erklärung', 'Theorie', 'Notation', 'Gitarre', 'Anwendung', 'Typische Fehler', 'Übungen', 'Kurztest', 'Literatur'])
      await expect(page.getByRole('heading', { name: h, exact: true })).toBeVisible();
    await expect(page.getByText('Text folgt')).toHaveCount(0);
  }
  await open(page, '/lektion/M10.L03');
  await expect(page.getByRole('img', { name: /Saite 6: nicht gespielt, Saite 5: Bund 3 \(C\)/ }).first()).toBeVisible({ timeout: 15_000 });
});

test('Modul 15 Intervallerkennung: Lektionen 1, 2, 3 und 6 vollständig, Hörübung eingebunden', async ({ page }) => {
  for (const n of [1, 2, 3, 6]) {
    await open(page, `/lektion/M15.L0${n}`);
    for (const h of ['Definition', 'Erklärung', 'Theorie', 'Notation', 'Gitarre', 'Anwendung', 'Typische Fehler', 'Übungen', 'Kurztest', 'Literatur'])
      await expect(page.getByRole('heading', { name: h, exact: true })).toBeVisible();
    await expect(page.getByText('Text folgt')).toHaveCount(0);
  }
  await open(page, '/lektion/M15.L01');
  await expect(page.getByText(/Übung · /).first()).toBeVisible();
});

test('Modul 19 Grundtechnik: alle fünfzehn Lektionen vollständig', async ({ page }) => {
  for (let n = 1; n <= 15; n++) {
    await open(page, `/lektion/M19.L${String(n).padStart(2, '0')}`);
    for (const h of ['Definition', 'Erklärung', 'Theorie', 'Notation', 'Gitarre', 'Anwendung', 'Typische Fehler', 'Übungen', 'Kurztest', 'Literatur'])
      await expect(page.getByRole('heading', { name: h, exact: true })).toBeVisible();
    await expect(page.getByText('Text folgt')).toHaveCount(0);
  }
});

test('Modul 21 Fingerstyle: Lektionen 1 bis 6 vollständig, Travis-Muster im Notensatz', async ({ page }) => {
  for (let n = 1; n <= 6; n++) {
    await open(page, `/lektion/M21.L0${n}`);
    for (const h of ['Definition', 'Erklärung', 'Theorie', 'Notation', 'Gitarre', 'Anwendung', 'Typische Fehler', 'Übungen', 'Kurztest', 'Literatur'])
      await expect(page.getByRole('heading', { name: h, exact: true })).toBeVisible();
    await expect(page.getByText('Text folgt')).toHaveCount(0);
  }
  await open(page, '/lektion/M21.L06');
  await expect(page.getByRole('img', { name: /^Notenbeispiel\. Takt 1: C4 \(Achtel\), C5 \(Achtel\), E4 \(Achtel\), G4/ }).locator('svg')).toBeVisible({ timeout: 15_000 });
});

test('Modul 28 Kreatives Arbeiten: Lektion 1 vollständig', async ({ page }) => {
  await open(page, '/lektion/M28.L01');
  for (const h of ['Definition', 'Erklärung', 'Theorie', 'Notation', 'Gitarre', 'Anwendung', 'Typische Fehler', 'Übungen', 'Kurztest', 'Literatur'])
    await expect(page.getByRole('heading', { name: h, exact: true })).toBeVisible();
  await expect(page.getByText('Text folgt')).toHaveCount(0);
});

test('Modul 1 Musik verstehen: Lektionen 1 bis 7 vollständig, Oktaven im Notensatz', async ({ page }) => {
  for (let n = 1; n <= 7; n++) {
    await open(page, `/lektion/M01.L0${n}`);
    for (const h of ['Definition', 'Erklärung', 'Theorie', 'Notation', 'Gitarre', 'Anwendung', 'Typische Fehler', 'Übungen', 'Kurztest', 'Literatur'])
      await expect(page.getByRole('heading', { name: h, exact: true })).toBeVisible();
    await expect(page.getByText('Text folgt')).toHaveCount(0);
  }
  await open(page, '/lektion/M01.L02');
  await expect(page.getByRole('img', { name: /^Notenbeispiel\. Takt 1: A3 \(Viertel\), A4 \(Viertel\), A5/ }).locator('svg')).toBeVisible({ timeout: 15_000 });
});

test('Modul 3 Rhythmus: Lektionen 1 bis 9 und 13 vollständig, 6/8 im Notensatz', async ({ page }) => {
  for (const l of ['L01', 'L02', 'L03', 'L04', 'L05', 'L06', 'L07', 'L08', 'L09', 'L13']) {
    await open(page, `/lektion/M03.${l}`);
    for (const h of ['Definition', 'Erklärung', 'Theorie', 'Notation', 'Gitarre', 'Anwendung', 'Typische Fehler', 'Übungen', 'Kurztest', 'Literatur'])
      await expect(page.getByRole('heading', { name: h, exact: true })).toBeVisible();
    await expect(page.getByText('Text folgt')).toHaveCount(0);
  }
  await open(page, '/lektion/M03.L07');
  await expect(page.getByRole('img', { name: /^Notenbeispiel\. Takt 1: H4 \(Achtel\)/ }).first().locator('svg')).toBeVisible({ timeout: 15_000 });
});

test('Modul 4 Das Instrument verstehen: Lektionen 1 bis 5 vollständig', async ({ page }) => {
  for (let n = 1; n <= 5; n++) {
    await open(page, `/lektion/M04.L0${n}`);
    for (const h of ['Definition', 'Erklärung', 'Theorie', 'Notation', 'Gitarre', 'Anwendung', 'Typische Fehler', 'Übungen', 'Kurztest', 'Literatur'])
      await expect(page.getByRole('heading', { name: h, exact: true })).toBeVisible();
    await expect(page.getByText('Text folgt')).toHaveCount(0);
  }
  await open(page, '/lektion/M04.L03');
  await expect(page.getByRole('img', { name: /^Notenbeispiel\. Takt 1: D4 \(Halbe\)/ }).locator('svg')).toBeVisible({ timeout: 15_000 });
});

test('Modul 6 Griffbrettbeherrschung: Lektionen 1 bis 6 vollständig, CAGED mit Griffbildern', async ({ page }) => {
  for (let n = 1; n <= 6; n++) {
    await open(page, `/lektion/M06.L0${n}`);
    for (const h of ['Definition', 'Erklärung', 'Theorie', 'Notation', 'Gitarre', 'Anwendung', 'Typische Fehler', 'Übungen', 'Kurztest', 'Literatur'])
      await expect(page.getByRole('heading', { name: h, exact: true })).toBeVisible();
    await expect(page.getByText('Text folgt')).toHaveCount(0);
  }
  await open(page, '/lektion/M06.L04');
  await expect(page.getByRole('img', { name: /^Notenbeispiel\. Takt 1: C4 \(Viertel\), D4/ }).locator('svg')).toBeVisible({ timeout: 15_000 });
});

test('Modul 9 Tonarten: Lektionen 1 bis 5 vollständig', async ({ page }) => {
  for (let n = 1; n <= 5; n++) {
    await open(page, `/lektion/M09.L0${n}`);
    for (const h of ['Definition', 'Erklärung', 'Theorie', 'Notation', 'Gitarre', 'Anwendung', 'Typische Fehler', 'Übungen', 'Kurztest', 'Literatur'])
      await expect(page.getByRole('heading', { name: h, exact: true })).toBeVisible();
    await expect(page.getByText('Text folgt')).toHaveCount(0);
  }
  await open(page, '/lektion/M09.L05');
  await expect(page.getByRole('img', { name: /^Notenbeispiel\. Takt 1: C4 \(Achtel\), D4/ }).locator('svg')).toBeVisible({ timeout: 15_000 });
});

test('Modul 11 Funktionsharmonik: Lektionen 1 bis 4 vollständig', async ({ page }) => {
  for (let n = 1; n <= 4; n++) {
    await open(page, `/lektion/M11.L0${n}`);
    for (const h of ['Definition', 'Erklärung', 'Theorie', 'Notation', 'Gitarre', 'Anwendung', 'Typische Fehler', 'Übungen', 'Kurztest', 'Literatur'])
      await expect(page.getByRole('heading', { name: h, exact: true })).toBeVisible();
    await expect(page.getByText('Text folgt')).toHaveCount(0);
  }
});

test('Modul 22 Noten lesen: Lektionen 1 bis 5 und 8 vollständig, Lesestück im Notensatz', async ({ page }) => {
  for (const l of ['L01', 'L02', 'L03', 'L04', 'L05', 'L08']) {
    await open(page, `/lektion/M22.${l}`);
    for (const h of ['Definition', 'Erklärung', 'Theorie', 'Notation', 'Gitarre', 'Anwendung', 'Typische Fehler', 'Übungen', 'Kurztest', 'Literatur'])
      await expect(page.getByRole('heading', { name: h, exact: true })).toBeVisible();
    await expect(page.getByText('Text folgt')).toHaveCount(0);
  }
  await open(page, '/lektion/M22.L02');
  await expect(page.getByRole('img', { name: /^Notenbeispiel\. Takt 1: E5 \(Viertel\), D5/ }).locator('svg')).toBeVisible({ timeout: 15_000 });
});

test('Modul 14 Tonhöhenwahrnehmung: Lektionen 1 bis 6 vollständig', async ({ page }) => {
  for (let n = 1; n <= 6; n++) {
    await open(page, `/lektion/M14.L0${n}`);
    for (const h of ['Definition', 'Erklärung', 'Theorie', 'Notation', 'Gitarre', 'Anwendung', 'Typische Fehler', 'Übungen', 'Kurztest', 'Literatur'])
      await expect(page.getByRole('heading', { name: h, exact: true })).toBeVisible();
    await expect(page.getByText('Text folgt')).toHaveCount(0);
  }
});

test('Modul 16 Akkorderkennung: Lektionen 1 bis 3 vollständig', async ({ page }) => {
  for (let n = 1; n <= 3; n++) {
    await open(page, `/lektion/M16.L0${n}`);
    for (const h of ['Definition', 'Erklärung', 'Theorie', 'Notation', 'Gitarre', 'Anwendung', 'Typische Fehler', 'Übungen', 'Kurztest', 'Literatur'])
      await expect(page.getByRole('heading', { name: h, exact: true })).toBeVisible();
    await expect(page.getByText('Text folgt')).toHaveCount(0);
  }
});

test('Modul 23 Blattspiel: Lektionen 1 bis 3 vollständig', async ({ page }) => {
  for (let n = 1; n <= 3; n++) {
    await open(page, `/lektion/M23.L0${n}`);
    for (const h of ['Definition', 'Erklärung', 'Theorie', 'Notation', 'Gitarre', 'Anwendung', 'Typische Fehler', 'Übungen', 'Kurztest', 'Literatur'])
      await expect(page.getByRole('heading', { name: h, exact: true })).toBeVisible();
    await expect(page.getByText('Text folgt')).toHaveCount(0);
  }
});

test('Modul 24 Melodiebau: Lektionen 1 bis 4 vollständig', async ({ page }) => {
  for (let n = 1; n <= 4; n++) {
    await open(page, `/lektion/M24.L0${n}`);
    for (const h of ['Definition', 'Erklärung', 'Theorie', 'Notation', 'Gitarre', 'Anwendung', 'Typische Fehler', 'Übungen', 'Kurztest', 'Literatur'])
      await expect(page.getByRole('heading', { name: h, exact: true })).toBeVisible();
    await expect(page.getByText('Text folgt')).toHaveCount(0);
  }
});

test('Welle 1 Abschluss: § 13.1, § 17.1 und § 29.1 vollständig', async ({ page }) => {
  for (const id of ['M13.L01', 'M17.L01', 'M29.L01']) {
    await open(page, `/lektion/${id}`);
    for (const h of ['Definition', 'Erklärung', 'Theorie', 'Notation', 'Gitarre', 'Anwendung', 'Typische Fehler', 'Übungen', 'Kurztest', 'Literatur'])
      await expect(page.getByRole('heading', { name: h, exact: true })).toBeVisible();
    await expect(page.getByText('Text folgt')).toHaveCount(0);
  }
});

test('Welle 2, Paket 1: § 3.10, § 3.12 und § 5.8 vollständig, ungerade Takte im Notenbild', async ({ page }) => {
  for (const id of ['M03.L10', 'M03.L12', 'M05.L08']) {
    await open(page, `/lektion/${id}`);
    for (const h of ['Definition', 'Erklärung', 'Theorie', 'Notation', 'Gitarre', 'Anwendung', 'Typische Fehler', 'Übungen', 'Kurztest', 'Literatur'])
      await expect(page.getByRole('heading', { name: h, exact: true })).toBeVisible();
    await expect(page.getByText('Text folgt')).toHaveCount(0);
  }
  await open(page, '/lektion/M03.L10');
  await expect(page.getByRole('img', { name: /^Notenbeispiel\. Takt 1: H4 \(Achtel\)/ }).first()).toBeVisible();
  await open(page, '/ueben/ex.rhy.ungerade.lesen');
  await expect(page.getByText(/Vorzählen|Tippe den Rhythmus/).first()).toBeVisible({ timeout: 15_000 });
});

test('Welle 2, Paket 2: Modul 6 Lektionen 7 bis 11 vollständig, Stufenübung', async ({ page }) => {
  for (const n of [7, 8, 9, 10, 11]) {
    await open(page, `/lektion/M06.L${String(n).padStart(2, '0')}`);
    for (const h of ['Definition', 'Erklärung', 'Theorie', 'Notation', 'Gitarre', 'Anwendung', 'Typische Fehler', 'Übungen', 'Kurztest', 'Literatur'])
      await expect(page.getByRole('heading', { name: h, exact: true })).toBeVisible();
    await expect(page.getByText('Text folgt')).toHaveCount(0);
  }
  await open(page, '/ueben/ex.gtr.griffbrett.stufen');
  await expect(page.getByText(/Tonart .+-Dur: Welche Stufe ist der markierte Ton\?/)).toBeVisible({ timeout: 15_000 });
});

test('Welle 2, Paket 3: § 8.8 Modi, § 9.6 und § 9.7 vollständig, Modus über Bordun', async ({ page }) => {
  for (const id of ['M08.L08', 'M09.L06', 'M09.L07']) {
    await open(page, `/lektion/${id}`);
    for (const h of ['Definition', 'Erklärung', 'Theorie', 'Notation', 'Gitarre', 'Anwendung', 'Typische Fehler', 'Übungen', 'Kurztest', 'Literatur'])
      await expect(page.getByRole('heading', { name: h, exact: true })).toBeVisible();
    await expect(page.getByText('Text folgt')).toHaveCount(0);
  }
  await open(page, '/ueben/ex.skl.modi.charakter');
  await expect(page.getByRole('button', { name: 'Mixolydisch' })).toBeVisible({ timeout: 15_000 });
});

test('Welle 2, Paket 4: § 10.9, 10.10, 10.11 und 10.14 vollständig, Drop-2-Griffe und gemeinsame Töne', async ({ page }) => {
  for (const id of ['M10.L09', 'M10.L10', 'M10.L11', 'M10.L14']) {
    await open(page, `/lektion/${id}`);
    for (const h of ['Definition', 'Erklärung', 'Theorie', 'Notation', 'Gitarre', 'Anwendung', 'Typische Fehler', 'Übungen', 'Kurztest', 'Literatur'])
      await expect(page.getByRole('heading', { name: h, exact: true })).toBeVisible();
    await expect(page.getByText('Text folgt')).toHaveCount(0);
  }
  await open(page, '/ueben/ex.gtr.drop2.benennen');
  await expect(page.getByText(/Wie heißt dieser Griff/)).toBeVisible({ timeout: 15_000 });
  await open(page, '/ueben/ex.akk.beziehung.gemeinsam');
  await expect(page.getByText(/gemeinsam\?/)).toBeVisible({ timeout: 15_000 });
});

test('Welle 2, Paket 5: § 11.5 bis 11.11 vollständig, Schlüsse bestimmen', async ({ page }) => {
  for (const id of ['M11.L05', 'M11.L06', 'M11.L07', 'M11.L08', 'M11.L09', 'M11.L10', 'M11.L11']) {
    await open(page, `/lektion/${id}`);
    for (const h of ['Definition', 'Erklärung', 'Theorie', 'Notation', 'Gitarre', 'Anwendung', 'Typische Fehler', 'Übungen', 'Kurztest', 'Literatur'])
      await expect(page.getByRole('heading', { name: h, exact: true })).toBeVisible();
    await expect(page.getByText('Text folgt')).toHaveCount(0);
  }
  await open(page, '/ueben/ex.har.kadenz.erkennen');
  await expect(page.getByRole('button', { name: 'Trugschluss' })).toBeVisible({ timeout: 15_000 });
});

test('Welle 2, Paket 6: § 12.1 und 12.2 vollständig, Stimmführungs-Regelprüfung', async ({ page }) => {
  for (const id of ['M12.L01', 'M12.L02']) {
    await open(page, `/lektion/${id}`);
    for (const h of ['Definition', 'Erklärung', 'Theorie', 'Notation', 'Gitarre', 'Anwendung', 'Typische Fehler', 'Übungen', 'Kurztest', 'Literatur'])
      await expect(page.getByRole('heading', { name: h, exact: true })).toBeVisible();
    await expect(page.getByText('Text folgt')).toHaveCount(0);
  }
  await open(page, '/werkzeug/satzpruefung');
  await page.getByLabel('Sopran', { exact: true }).fill('C5 C5 H4 C5');
  await page.getByLabel('Alt', { exact: true }).fill('G4 A4 G4 G4');
  await page.getByLabel('Tenor', { exact: true }).fill('E4 F4 D4 E4');
  await page.getByRole('button', { name: 'Prüfen' }).click();
  await expect(page.getByText('Keine Regelverstöße gefunden.')).toBeVisible();
  await page.getByLabel('Tenor', { exact: true }).fill('E4 C4 D4 E4');
  await page.getByRole('button', { name: 'Prüfen' }).click();
  await expect(page.getByText(/Regelverstoß/)).toBeVisible();
  await page.getByRole('button', { name: 'Musterlösung' }).click();
  await expect(page.getByText('Keine Regelverstöße gefunden.')).toBeVisible();
});

test('Welle 2, Paket 7: § 13.2, 13.3 und 13.5 vollständig, Progressionsfamilien', async ({ page }) => {
  for (const id of ['M13.L02', 'M13.L03', 'M13.L05']) {
    await open(page, `/lektion/${id}`);
    for (const h of ['Definition', 'Erklärung', 'Theorie', 'Notation', 'Gitarre', 'Anwendung', 'Typische Fehler', 'Übungen', 'Kurztest', 'Literatur'])
      await expect(page.getByRole('heading', { name: h, exact: true })).toBeVisible();
    await expect(page.getByText('Text folgt')).toHaveCount(0);
  }
  await open(page, '/ueben/ex.lab.familien');
  await expect(page.getByRole('button', { name: 'Andalusische Kadenz' })).toBeVisible({ timeout: 15_000 });
});

test('Welle 2, Paket 8: § 15.4, 15.5 und 15.7 vollständig, Intervalle in Melodien', async ({ page }) => {
  for (const id of ['M15.L04', 'M15.L05', 'M15.L07']) {
    await open(page, `/lektion/${id}`);
    for (const h of ['Definition', 'Erklärung', 'Theorie', 'Notation', 'Gitarre', 'Anwendung', 'Typische Fehler', 'Übungen', 'Kurztest', 'Literatur'])
      await expect(page.getByRole('heading', { name: h, exact: true })).toBeVisible();
    await expect(page.getByText('Text folgt')).toHaveCount(0);
  }
  await open(page, '/ueben/ex.gh.int.melodie');
  await expect(page.getByRole('button', { name: 'Tritonus' })).toBeVisible({ timeout: 15_000 });
  await open(page, '/ueben/ex.gh.int.zusammengesetzt');
  await expect(page.getByRole('button', { name: 'große Dezime' })).toBeVisible({ timeout: 15_000 });
});

test('Welle 2, Paket 9: § 16.4, 16.5 und 16.6 vollständig, Umkehrungen hören', async ({ page }) => {
  for (const id of ['M16.L04', 'M16.L05', 'M16.L06']) {
    await open(page, `/lektion/${id}`);
    for (const h of ['Definition', 'Erklärung', 'Theorie', 'Notation', 'Gitarre', 'Anwendung', 'Typische Fehler', 'Übungen', 'Kurztest', 'Literatur'])
      await expect(page.getByRole('heading', { name: h, exact: true })).toBeVisible();
    await expect(page.getByText('Text folgt')).toHaveCount(0);
  }
  await open(page, '/ueben/ex.gh.akk.umkehrung.sept');
  await expect(page.getByRole('button', { name: '3. Umkehrung (Sekundakkord)' })).toBeVisible({ timeout: 15_000 });
});

test('Welle 2, Paket 10: § 17.2–17.6 und 17.9 vollständig, chromatische Stufen und Kadenzpunkte', async ({ page }) => {
  for (const id of ['M17.L02', 'M17.L03', 'M17.L04', 'M17.L05', 'M17.L06', 'M17.L09']) {
    await open(page, `/lektion/${id}`);
    for (const h of ['Definition', 'Erklärung', 'Theorie', 'Notation', 'Gitarre', 'Anwendung', 'Typische Fehler', 'Übungen', 'Kurztest', 'Literatur'])
      await expect(page.getByRole('heading', { name: h, exact: true })).toBeVisible();
    await expect(page.getByText('Text folgt')).toHaveCount(0);
  }
  await open(page, '/ueben/ex.gh.stufen.chromatisch');
  await expect(page.getByRole('button', { name: '(g) ♯4' })).toBeVisible({ timeout: 15_000 });
  await open(page, '/ueben/ex.gh.form.abschnitte');
  await expect(page.getByRole('button', { name: 'Halbschluss' }).first()).toBeVisible({ timeout: 15_000 });
});

test('Welle 2, Paket 11: § 18.1–18.4 vollständig, Diktate', async ({ page }) => {
  for (const id of ['M18.L01', 'M18.L02', 'M18.L03', 'M18.L04']) {
    await open(page, `/lektion/${id}`);
    for (const h of ['Definition', 'Erklärung', 'Theorie', 'Notation', 'Gitarre', 'Anwendung', 'Typische Fehler', 'Übungen', 'Kurztest', 'Literatur'])
      await expect(page.getByRole('heading', { name: h, exact: true })).toBeVisible();
    await expect(page.getByText('Text folgt')).toHaveCount(0);
  }
  await open(page, '/ueben/ex.gh.diktat.melodie.lang');
  await expect(page.getByText('mindestens einen leiterfremden Ton')).toBeVisible({ timeout: 15_000 });
});

test('Welle 2, Paket 12: § 20.1–20.9 vollständig, Technikaufgaben', async ({ page }) => {
  for (const id of ['M20.L01', 'M20.L02', 'M20.L03', 'M20.L04', 'M20.L05', 'M20.L06', 'M20.L07', 'M20.L08', 'M20.L09']) {
    await open(page, `/lektion/${id}`);
    for (const h of ['Definition', 'Erklärung', 'Theorie', 'Notation', 'Gitarre', 'Anwendung', 'Typische Fehler', 'Übungen', 'Kurztest', 'Literatur'])
      await expect(page.getByRole('heading', { name: h, exact: true })).toBeVisible();
    await expect(page.getByText('Text folgt')).toHaveCount(0);
  }
  await open(page, '/ueben/ex.tech.legato.grund');
  await expect(page.getByText(/^Legato:/)).toBeVisible({ timeout: 15_000 });
});

test('Welle 2, Paket 13: § 21.7–21.10 vollständig, Chord-Melody', async ({ page }) => {
  for (const id of ['M21.L07', 'M21.L08', 'M21.L09', 'M21.L10']) {
    await open(page, `/lektion/${id}`);
    for (const h of ['Definition', 'Erklärung', 'Theorie', 'Notation', 'Gitarre', 'Anwendung', 'Typische Fehler', 'Übungen', 'Kurztest', 'Literatur'])
      await expect(page.getByRole('heading', { name: h, exact: true })).toBeVisible();
    await expect(page.getByText('Text folgt')).toHaveCount(0);
  }
  await open(page, '/ueben/ex.fs.chordmelody.grund');
  await expect(page.getByText(/als obersten Ton/)).toBeVisible({ timeout: 15_000 });
});

test('Welle 2, Paket 14: § 22.6–22.7 vollständig, Lagen', async ({ page }) => {
  for (const id of ['M22.L06', 'M22.L07']) {
    await open(page, `/lektion/${id}`);
    for (const h of ['Definition', 'Erklärung', 'Theorie', 'Notation', 'Gitarre', 'Anwendung', 'Typische Fehler', 'Übungen', 'Kurztest', 'Literatur'])
      await expect(page.getByRole('heading', { name: h, exact: true })).toBeVisible();
    await expect(page.getByText('Text folgt')).toHaveCount(0);
  }
  await open(page, '/ueben/ex.les.lage.v.griff');
  await expect(page.getByText(/^Wo greifst du diesen Ton in der V\. Lage/)).toBeVisible({ timeout: 15_000 });
});

test('Welle 2, Paket 15: § 23.4, 23.5, 23.7 vollständig, Wechselstellen', async ({ page }) => {
  for (const id of ['M23.L04', 'M23.L05', 'M23.L07']) {
    await open(page, `/lektion/${id}`);
    for (const h of ['Definition', 'Erklärung', 'Theorie', 'Notation', 'Gitarre', 'Anwendung', 'Typische Fehler', 'Übungen', 'Kurztest', 'Literatur'])
      await expect(page.getByRole('heading', { name: h, exact: true })).toBeVisible();
    await expect(page.getByText('Text folgt')).toHaveCount(0);
  }
  await open(page, '/ueben/ex.bls.lagenwahl.stellen');
  await expect(page.getByRole('heading', { name: 'Wechselstellen wählen' }).first()).toBeVisible({ timeout: 15_000 });
});

test('Welle 2, Paket 16: § 24.5–24.7, 24.10 vollständig, Harmonisieren', async ({ page }) => {
  for (const id of ['M24.L05', 'M24.L06', 'M24.L07', 'M24.L10']) {
    await open(page, `/lektion/${id}`);
    for (const h of ['Definition', 'Erklärung', 'Theorie', 'Notation', 'Gitarre', 'Anwendung', 'Typische Fehler', 'Übungen', 'Kurztest', 'Literatur'])
      await expect(page.getByRole('heading', { name: h, exact: true })).toBeVisible();
    await expect(page.getByText('Text folgt')).toHaveCount(0);
  }
  await open(page, '/ueben/ex.kmp.harmonisieren');
  await expect(page.getByText(/Welcher Akkord enthält ihn\?/)).toBeVisible({ timeout: 15_000 });
});

test('Welle 2, Paket 17: § 26.1–26.5 vollständig, Formfragen', async ({ page }) => {
  for (const id of ['M26.L01', 'M26.L02', 'M26.L03', 'M26.L04', 'M26.L05']) {
    await open(page, `/lektion/${id}`);
    for (const h of ['Definition', 'Erklärung', 'Theorie', 'Notation', 'Gitarre', 'Anwendung', 'Typische Fehler', 'Übungen', 'Kurztest', 'Literatur'])
      await expect(page.getByRole('heading', { name: h, exact: true })).toBeVisible();
    await expect(page.getByText('Text folgt')).toHaveCount(0);
  }
  await open(page, '/ueben/ex.form.blues');
  await expect(page.getByRole('heading', { name: 'Bluesform' }).first()).toBeVisible({ timeout: 15_000 });
});

test('Welle 2, Paket 18: § 27.1–27.2 vollständig, Tonartwahl', async ({ page }) => {
  for (const id of ['M27.L01', 'M27.L02']) {
    await open(page, `/lektion/${id}`);
    for (const h of ['Definition', 'Erklärung', 'Theorie', 'Notation', 'Gitarre', 'Anwendung', 'Typische Fehler', 'Übungen', 'Kurztest', 'Literatur'])
      await expect(page.getByRole('heading', { name: h, exact: true })).toBeVisible();
    await expect(page.getByText('Text folgt')).toHaveCount(0);
  }
  await open(page, '/ueben/ex.arr.tonart.wahl');
  await expect(page.getByRole('heading', { name: 'Tonart für die Gitarre wählen' }).first()).toBeVisible({ timeout: 15_000 });
});

test('Welle 2, Paket 19: § 28.2–28.4 vollständig, Selbstanalyse', async ({ page }) => {
  for (const id of ['M28.L02', 'M28.L03', 'M28.L04']) {
    await open(page, `/lektion/${id}`);
    for (const h of ['Definition', 'Erklärung', 'Theorie', 'Notation', 'Gitarre', 'Anwendung', 'Typische Fehler', 'Übungen', 'Kurztest', 'Literatur'])
      await expect(page.getByRole('heading', { name: h, exact: true })).toBeVisible();
    await expect(page.getByText('Text folgt')).toHaveCount(0);
  }
  await open(page, '/ueben/ex.wks.selbstanalyse');
  await expect(page.getByRole('heading', { name: 'Eigene Werke analysieren' }).first()).toBeVisible({ timeout: 15_000 });
});

test('Welle 2, Paket 20: § 29.3–29.4 vollständig, Analysemethoden', async ({ page }) => {
  for (const id of ['M29.L03', 'M29.L04']) {
    await open(page, `/lektion/${id}`);
    for (const h of ['Definition', 'Erklärung', 'Theorie', 'Notation', 'Gitarre', 'Anwendung', 'Typische Fehler', 'Übungen', 'Kurztest', 'Literatur'])
      await expect(page.getByRole('heading', { name: h, exact: true })).toBeVisible();
    await expect(page.getByText('Text folgt')).toHaveCount(0);
  }
  await open(page, '/ueben/ex.ge.analyse.methode');
  await expect(page.getByRole('heading', { name: 'Methoden der Musikanalyse' }).first()).toBeVisible({ timeout: 15_000 });
});

test('Welle 2, Paket 21: § 30.1, 30.2, 30.4 vollständig, Mittelalter', async ({ page }) => {
  for (const id of ['M30.L01', 'M30.L02', 'M30.L04']) {
    await open(page, `/lektion/${id}`);
    for (const h of ['Definition', 'Erklärung', 'Theorie', 'Notation', 'Gitarre', 'Anwendung', 'Typische Fehler', 'Übungen', 'Kurztest', 'Literatur'])
      await expect(page.getByRole('heading', { name: h, exact: true })).toBeVisible();
    await expect(page.getByText('Text folgt')).toHaveCount(0);
  }
  await open(page, '/ueben/ex.ge.renaissance.zupf');
  await expect(page.getByRole('heading', { name: 'Laute und Vihuela' }).first()).toBeVisible({ timeout: 15_000 });
});

test('Welle 2, Paket 22: § 31.1–31.3 vollständig, Barock', async ({ page }) => {
  for (const id of ['M31.L01', 'M31.L02', 'M31.L03']) {
    await open(page, `/lektion/${id}`);
    for (const h of ['Definition', 'Erklärung', 'Theorie', 'Notation', 'Gitarre', 'Anwendung', 'Typische Fehler', 'Übungen', 'Kurztest', 'Literatur'])
      await expect(page.getByRole('heading', { name: h, exact: true })).toBeVisible();
    await expect(page.getByText('Text folgt')).toHaveCount(0);
  }
  await open(page, '/ueben/ex.ge.barock.gitarre');
  await expect(page.getByRole('heading', { name: 'Die Barockgitarre' }).first()).toBeVisible({ timeout: 15_000 });
});

test('Welle 2, Paket 23: § 32.2 vollständig, Gitarre um 1800', async ({ page }) => {
  await open(page, '/lektion/M32.L02');
  for (const h of ['Definition', 'Erklärung', 'Theorie', 'Notation', 'Gitarre', 'Anwendung', 'Typische Fehler', 'Übungen', 'Kurztest', 'Literatur'])
    await expect(page.getByRole('heading', { name: h, exact: true })).toBeVisible();
  await expect(page.getByText('Text folgt')).toHaveCount(0);
  await open(page, '/ueben/ex.ge.klassik.gitarre');
  await expect(page.getByRole('heading', { name: 'Die Gitarre um 1800' }).first()).toBeVisible({ timeout: 15_000 });
});

test('Welle 2, Paket 24: § 34.1, 34.3, 34.4 vollständig, Blues, Folk, Rock', async ({ page }) => {
  for (const id of ['M34.L01', 'M34.L03', 'M34.L04']) {
    await open(page, `/lektion/${id}`);
    for (const h of ['Definition', 'Erklärung', 'Theorie', 'Notation', 'Gitarre', 'Anwendung', 'Typische Fehler', 'Übungen', 'Kurztest', 'Literatur'])
      await expect(page.getByRole('heading', { name: h, exact: true })).toBeVisible();
    await expect(page.getByText('Text folgt')).toHaveCount(0);
  }
  await open(page, '/ueben/ex.ge.rock');
  await expect(page.getByRole('heading', { name: 'Rockgeschichte' }).first()).toBeVisible({ timeout: 15_000 });
});

test('Welle 2, Paket 25: § 35.1–35.4 vollständig, Geschichte der Gitarre', async ({ page }) => {
  for (const id of ['M35.L01', 'M35.L02', 'M35.L03', 'M35.L04']) {
    await open(page, `/lektion/${id}`);
    for (const h of ['Definition', 'Erklärung', 'Theorie', 'Notation', 'Gitarre', 'Anwendung', 'Typische Fehler', 'Übungen', 'Kurztest', 'Literatur'])
      await expect(page.getByRole('heading', { name: h, exact: true })).toBeVisible();
    await expect(page.getByText('Text folgt')).toHaveCount(0);
  }
  await open(page, '/ueben/ex.ge.instr.e');
  await expect(page.getByRole('heading', { name: 'E-Gitarre' }).first()).toBeVisible({ timeout: 15_000 });
});

test('Welle 3, Paket 1: § 3.11 und § 8.9–8.13 vollständig, Polyrhythmus', async ({ page }) => {
  for (const id of ['M03.L11', 'M08.L09', 'M08.L10', 'M08.L11', 'M08.L12', 'M08.L13']) {
    await open(page, `/lektion/${id}`);
    for (const h of ['Definition', 'Erklärung', 'Theorie', 'Notation', 'Gitarre', 'Anwendung', 'Typische Fehler', 'Übungen', 'Kurztest', 'Literatur'])
      await expect(page.getByRole('heading', { name: h, exact: true })).toBeVisible();
    await expect(page.getByText('Text folgt')).toHaveCount(0);
  }
  await open(page, '/ueben/ex.rhy.poly.32');
  await expect(page.getByRole('heading', { name: 'Polyrhythmus 3:2' }).first()).toBeVisible({ timeout: 15_000 });
});

test('Welle 3, Paket 2: § 9.8 und § 10.12–10.13 vollständig, Übungen', async ({ page }) => {
  for (const id of ['M09.L08', 'M10.L12', 'M10.L13']) {
    await open(page, `/lektion/${id}`);
    for (const h of ['Definition', 'Erklärung', 'Theorie', 'Notation', 'Gitarre', 'Anwendung', 'Typische Fehler', 'Übungen', 'Kurztest', 'Literatur'])
      await expect(page.getByRole('heading', { name: h, exact: true })).toBeVisible();
    await expect(page.getByText('Text folgt')).toHaveCount(0);
  }
  await open(page, '/ueben/ex.akk.quart');
  await expect(page.getByRole('heading', { name: 'Quartakkorde und Cluster' }).first()).toBeVisible({ timeout: 15_000 });
});

test('Welle 3, Paket 3: § 12.3–12.8 vollständig, entlehnte Akkorde und Übermäßige', async ({ page }) => {
  for (const id of ['M12.L03', 'M12.L04', 'M12.L05', 'M12.L06', 'M12.L07', 'M12.L08']) {
    await open(page, `/lektion/${id}`);
    for (const h of ['Definition', 'Erklärung', 'Theorie', 'Notation', 'Gitarre', 'Anwendung', 'Typische Fehler', 'Übungen', 'Kurztest', 'Literatur'])
      await expect(page.getByRole('heading', { name: h, exact: true })).toBeVisible();
    await expect(page.getByText('Text folgt')).toHaveCount(0);
  }
  await open(page, '/ueben/ex.har.uebsext');
  await expect(page.getByRole('heading', { name: 'Übermäßige Sextakkorde buchstabieren' }).first()).toBeVisible({ timeout: 15_000 });
});

test('Welle 3, Paket 4: § 12.9–12.13 vollständig, Tritonussubstitut', async ({ page }) => {
  for (const id of ['M12.L09', 'M12.L10', 'M12.L11', 'M12.L12', 'M12.L13']) {
    await open(page, `/lektion/${id}`);
    for (const h of ['Definition', 'Erklärung', 'Theorie', 'Notation', 'Gitarre', 'Anwendung', 'Typische Fehler', 'Übungen', 'Kurztest', 'Literatur'])
      await expect(page.getByRole('heading', { name: h, exact: true })).toBeVisible();
    await expect(page.getByText('Text folgt')).toHaveCount(0);
  }
  await open(page, '/ueben/ex.har.tritonus.sub');
  await expect(page.getByRole('heading', { name: 'Tritonussubstitut finden' }).first()).toBeVisible({ timeout: 15_000 });
});

test('Welle 3, Paket 5: § 13.4, 13.6, 16.7, 17.7, 17.8 vollständig, Tonartwechsel hören', async ({ page }) => {
  for (const id of ['M13.L04', 'M13.L06', 'M16.L07', 'M17.L07', 'M17.L08']) {
    await open(page, `/lektion/${id}`);
    for (const h of ['Definition', 'Erklärung', 'Theorie', 'Notation', 'Gitarre', 'Hören', 'Anwendung', 'Typische Fehler', 'Übungen', 'Kurztest', 'Literatur'])
      await expect(page.getByRole('heading', { name: h, exact: true })).toBeVisible();
    await expect(page.getByText('Text folgt')).toHaveCount(0);
  }
  await open(page, '/ueben/ex.gh.tonart.wechsel');
  await expect(page.getByRole('heading', { name: 'Tonartwechsel hören' }).first()).toBeVisible({ timeout: 15_000 });
  await open(page, '/ueben/ex.gh.prog.zwdom');
  await expect(page.getByRole('heading', { name: 'Chromatische Akkorde in Progressionen' }).first()).toBeVisible({ timeout: 15_000 });
});

test('Welle 3, Paket 6: § 18.5–18.6, 20.10–20.13 vollständig, Rasgueado-Übung', async ({ page }) => {
  for (const id of ['M18.L05', 'M18.L06', 'M20.L10', 'M20.L11', 'M20.L12', 'M20.L13']) {
    await open(page, `/lektion/${id}`);
    for (const h of ['Definition', 'Erklärung', 'Theorie', 'Notation', 'Gitarre', 'Anwendung', 'Typische Fehler', 'Übungen', 'Kurztest', 'Literatur'])
      await expect(page.getByRole('heading', { name: h, exact: true })).toBeVisible();
    await expect(page.getByText('Text folgt')).toHaveCount(0);
  }
  await open(page, '/ueben/ex.tech.rasgueado');
  await expect(page.getByRole('heading', { name: 'Rasgueado' }).first()).toBeVisible({ timeout: 15_000 });
});

test('Welle 3, Paket 7: § 21.11–21.15 vollständig, Tremolo-Übung', async ({ page }) => {
  for (const id of ['M21.L11', 'M21.L12', 'M21.L13', 'M21.L14', 'M21.L15']) {
    await open(page, `/lektion/${id}`);
    for (const h of ['Definition', 'Erklärung', 'Theorie', 'Notation', 'Gitarre', 'Anwendung', 'Typische Fehler', 'Übungen', 'Kurztest', 'Literatur'])
      await expect(page.getByRole('heading', { name: h, exact: true })).toBeVisible();
    await expect(page.getByText('Text folgt')).toHaveCount(0);
  }
  await open(page, '/ueben/ex.fs.tremolo');
  await expect(page.getByRole('heading', { name: 'Klassisches Tremolo' }).first()).toBeVisible({ timeout: 15_000 });
});

test('Welle 3, Paket 8: § 23.6, 24.8–24.9, 24.11–24.14 vollständig, Improvisationsübung', async ({ page }) => {
  for (const id of ['M23.L06', 'M24.L08', 'M24.L09', 'M24.L11', 'M24.L12', 'M24.L13', 'M24.L14']) {
    await open(page, `/lektion/${id}`);
    for (const h of ['Definition', 'Erklärung', 'Theorie', 'Notation', 'Gitarre', 'Anwendung', 'Typische Fehler', 'Übungen', 'Kurztest', 'Literatur'])
      await expect(page.getByRole('heading', { name: h, exact: true })).toBeVisible();
    await expect(page.getByText('Text folgt')).toHaveCount(0);
  }
  await open(page, '/ueben/ex.imp.modal');
  await expect(page.getByRole('heading', { name: 'Modale Vamps' }).first()).toBeVisible({ timeout: 15_000 });
});

test('Welle 3, Paket 9: § 25.1–25.6 vollständig, Bewegungsarten-Übung', async ({ page }) => {
  for (const id of ['M25.L01', 'M25.L02', 'M25.L03', 'M25.L04', 'M25.L05', 'M25.L06']) {
    await open(page, `/lektion/${id}`);
    for (const h of ['Definition', 'Erklärung', 'Theorie', 'Notation', 'Gitarre', 'Anwendung', 'Typische Fehler', 'Übungen', 'Kurztest', 'Literatur'])
      await expect(page.getByRole('heading', { name: h, exact: true })).toBeVisible();
    await expect(page.getByText('Text folgt')).toHaveCount(0);
  }
  await open(page, '/ueben/ex.kp.bewegung');
  await expect(page.getByRole('heading', { name: 'Bewegungsarten bestimmen' }).first()).toBeVisible({ timeout: 15_000 });
});

test('Welle 3, Paket 10: § 25.7–25.11 vollständig, Fugen-Übung', async ({ page }) => {
  for (const id of ['M25.L07', 'M25.L08', 'M25.L09', 'M25.L10', 'M25.L11']) {
    await open(page, `/lektion/${id}`);
    for (const h of ['Definition', 'Erklärung', 'Theorie', 'Notation', 'Gitarre', 'Anwendung', 'Typische Fehler', 'Übungen', 'Kurztest', 'Literatur'])
      await expect(page.getByRole('heading', { name: h, exact: true })).toBeVisible();
    await expect(page.getByText('Text folgt')).toHaveCount(0);
  }
  await open(page, '/ueben/ex.kp.fuge.analyse');
  await expect(page.getByRole('heading', { name: 'Fugenbegriffe' }).first()).toBeVisible({ timeout: 15_000 });
});

test('Welle 3, Paket 11: § 26.6–26.10 vollständig, Sonatenform-Übung', async ({ page }) => {
  for (const id of ['M26.L06', 'M26.L07', 'M26.L08', 'M26.L09', 'M26.L10']) {
    await open(page, `/lektion/${id}`);
    for (const h of ['Definition', 'Erklärung', 'Theorie', 'Notation', 'Gitarre', 'Anwendung', 'Typische Fehler', 'Übungen', 'Kurztest', 'Literatur'])
      await expect(page.getByRole('heading', { name: h, exact: true })).toBeVisible();
    await expect(page.getByText('Text folgt')).toHaveCount(0);
  }
  await open(page, '/ueben/ex.form.sonate');
  await expect(page.getByRole('heading', { name: 'Sonatenform' }).first()).toBeVisible({ timeout: 15_000 });
});

test('Welle 3, Paket 12: § 27.3–27.9 vollständig, Campanella-Übung', async ({ page }) => {
  for (const id of ['M27.L03', 'M27.L04', 'M27.L05', 'M27.L06', 'M27.L07', 'M27.L08', 'M27.L09']) {
    await open(page, `/lektion/${id}`);
    for (const h of ['Definition', 'Erklärung', 'Theorie', 'Notation', 'Gitarre', 'Anwendung', 'Typische Fehler', 'Übungen', 'Kurztest', 'Literatur'])
      await expect(page.getByRole('heading', { name: h, exact: true })).toBeVisible();
    await expect(page.getByText('Text folgt')).toHaveCount(0);
  }
  await open(page, '/ueben/ex.arr.offen.fragen');
  await expect(page.getByRole('heading', { name: 'Offene Saiten' }).first()).toBeVisible({ timeout: 15_000 });
});

test('Welle 3, Paket 13: Geschichte § 29.2, 30.3, 32.1, 32.3, 32.4, 34.2 vollständig', async ({ page }) => {
  for (const id of ['M29.L02', 'M30.L03', 'M32.L01', 'M32.L03', 'M32.L04', 'M34.L02']) {
    await open(page, `/lektion/${id}`);
    for (const h of ['Definition', 'Erklärung', 'Theorie', 'Notation', 'Gitarre', 'Anwendung', 'Typische Fehler', 'Übungen', 'Kurztest', 'Literatur'])
      await expect(page.getByRole('heading', { name: h, exact: true })).toBeVisible();
    await expect(page.getByText('Text folgt')).toHaveCount(0);
  }
  await open(page, '/lektion/M30.L03');
  await expect(page.getByRole('heading', { name: 'Hören', exact: true })).toBeVisible();
  await open(page, '/ueben/ex.ge.jazz');
  await expect(page.getByRole('heading', { name: 'Jazzgeschichte' }).first()).toBeVisible({ timeout: 15_000 });
});

test('Welle 3, Paket 14: § 33.1–33.4 vollständig, Moderne-Übung', async ({ page }) => {
  for (const id of ['M33.L01', 'M33.L02', 'M33.L03', 'M33.L04']) {
    await open(page, `/lektion/${id}`);
    for (const h of ['Definition', 'Erklärung', 'Theorie', 'Notation', 'Gitarre', 'Anwendung', 'Typische Fehler', 'Übungen', 'Kurztest', 'Literatur'])
      await expect(page.getByRole('heading', { name: h, exact: true })).toBeVisible();
    await expect(page.getByText('Text folgt')).toHaveCount(0);
  }
  await open(page, '/ueben/ex.ge.moderne');
  await expect(page.getByRole('heading', { name: 'Die Moderne' }).first()).toBeVisible({ timeout: 15_000 });
});
