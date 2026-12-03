// Prüftor Roadmap 5.5: Mikrofon nur nach Einschalten; Stimmgerät und Antwort durch Vorspielen mit einer Testaufnahme als Mikrofon.
// Die Testdatei ist eine A-Saite (110 Hz), 20 Cent zu tief.
import { test, expect, type Page } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const wav = fileURLToPath(new URL('./fixtures/a-saite-20-cent-tief.wav', import.meta.url));
test.use({
  launchOptions: { args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', `--use-file-for-fake-audio-capture=${wav}`, '--autoplay-policy=no-user-gesture-required'] },
  permissions: ['microphone'],
});
test.skip(({ browserName }) => browserName !== 'chromium', 'Mikrofon-Attrappe gibt es nur in Chromium');

async function open(page: Page, path: string) {
  await page.goto(path);
  await expect(page.locator('main h1')).toBeVisible({ timeout: 30_000 });
}

test('Mikrofon: aus bis zum Einschalten, dann Stimmgerät und Vorspielen', async ({ page }) => {
  await open(page, '/werkzeug/stimmtoene');
  await expect(page.getByText(/Stimmgerät mit Mikrofon: in den Einstellungen einschalten/)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Stimmgerät starten' })).toHaveCount(0);
  await open(page, '/einstellungen');
  await page.getByLabel('Mikrofon für Hör- und Spielübungen verwenden').check();
  await page.getByRole('button', { name: 'Speichern' }).click();
  await expect(page.getByText('Gespeichert.')).toBeVisible();

  await open(page, '/werkzeug/stimmtoene');
  await page.getByRole('button', { name: 'Stimmgerät starten' }).click();
  const st = page.getByRole('region', { name: 'Stimmgerät' }).getByRole('status');
  await expect(st).toContainText(/Cent zu tief: Saite spannen/, { timeout: 15_000 });
  const cents = Number((await st.textContent())!.match(/(\d+) Cent zu tief/)![1]);
  expect(cents).toBeGreaterThanOrEqual(15);
  expect(cents).toBeLessThanOrEqual(25);
  await expect(st).toContainText(/^A/);
  await page.getByRole('button', { name: 'Stimmgerät anhalten' }).click();

  // Antwort durch Vorspielen: Ton A2 (5. Saite leer) wird als Griffstelle eingereicht
  await open(page, '/ueben/ex.gh.tonika.finden');
  await expect(page.getByRole('button', { name: 'Vorspielen (Mikrofon)' })).toBeVisible({ timeout: 15_000 });
  await page.getByRole('button', { name: 'Vorspielen (Mikrofon)' }).click();
  await expect(page.getByRole('img', { name: 'Deine Auswahl und die Lösung' }).or(page.getByText('Deine Auswahl und die Lösung')).first()).toBeVisible({ timeout: 15_000 });
  await expect(page.getByRole('button', { name: 'Weiter' })).toBeVisible();
});
