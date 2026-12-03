// Prüftor 1.0 (IMPLEMENTATION_ROADMAP 4, SOFTWARE_ARCHITECTURE 13):
// Darstellung bei 1440, 1024, 768 und 390 px ohne horizontale Bildlaufleiste,
// Barrierefreiheit mit axe-core (WCAG 2.x A/AA) auf allen Hauptseiten.
import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const SEITEN = [
  '/', '/inhalt', '/modul/M25', '/lektion/M10.L08', '/lektion/M25.L10', '/lektion/M27.L09', '/lektion/M33.L04',
  '/lernziel/kp.fuge.analyse', '/glossar', '/bibliothek', '/suche?q=Fuge', '/journal', '/ueben/ex.kp.fuge.analyse',
  '/sitzung', '/einstufung', '/stand', '/werkzeuge', '/meilensteine', '/repertoire', '/komposition', '/notizen',
  '/einstellungen', '/einstellungen/daten',
  '/werkzeug/akkordlabor', '/werkzeug/analyse', '/werkzeug/blattlesen', '/werkzeug/fingerstyle', '/werkzeug/gehoerlabor',
  '/werkzeug/griffbrett', '/werkzeug/intervalltrainer', '/werkzeug/metronom', '/werkzeug/notenleser',
  '/werkzeug/progressionslabor', '/werkzeug/quintenzirkel', '/werkzeug/rhythmustrainer', '/werkzeug/satzpruefung',
  '/werkzeug/skalen', '/werkzeug/stimmtoene',
];

const BREITEN = [1440, 1024, 768, 390];

async function open(page: Page, path: string) {
  await page.goto(path);
  await expect(page.locator('main h1').first()).toBeVisible({ timeout: 30_000 });
  await page.waitForTimeout(300);
}

for (const breite of BREITEN) {
  test(`Darstellung ${breite} px: keine horizontale Bildlaufleiste`, async ({ page }) => {
    test.setTimeout(240_000);
    await page.setViewportSize({ width: breite, height: 900 });
    const fehler: string[] = [];
    for (const pfad of SEITEN) {
      await open(page, pfad);
      const ueber = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      if (ueber > 1) fehler.push(`${pfad}: ${ueber} px zu breit`);
    }
    expect(fehler, fehler.join('\n')).toEqual([]);
  });
}

test('Barrierefreiheit: axe ohne Verstöße (WCAG A/AA) auf allen Hauptseiten', async ({ page }) => {
  test.setTimeout(600_000);
  const fehler: string[] = [];
  for (const pfad of SEITEN) {
    await open(page, pfad);
    const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
    for (const v of r.violations)
      fehler.push(`${pfad}: ${v.id} (${v.impact}) ${v.nodes.length}× – ${v.nodes.slice(0, 2).map((n) => n.target.join(' ')).join(' | ')}`);
  }
  expect(fehler, fehler.join('\n')).toEqual([]);
});

test('Leistung: Arbeitstisch ohne Cache unter 2 s, aus dem Cache unter 1 s', async ({ page }) => {
  let t = Date.now();
  await page.goto('/');
  await expect(page.locator('main h1').first()).toBeVisible({ timeout: 30_000 });
  const kalt = Date.now() - t;
  t = Date.now();
  await page.reload();
  await expect(page.locator('main h1').first()).toBeVisible({ timeout: 30_000 });
  const warm = Date.now() - t;
  console.log(`Ladezeit ohne Cache ${kalt} ms, aus dem Cache ${warm} ms`);
  expect(kalt).toBeLessThan(2000);
  expect(warm).toBeLessThan(1000);
});
