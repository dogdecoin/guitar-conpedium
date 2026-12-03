# Abhängigkeiten

Regel (SOFTWARE_ARCHITECTURE 3): Jede Laufzeitabhängigkeit steht hier mit Zweck, Lizenz und Alternative. Ziel: weniger als 15 direkte Laufzeitabhängigkeiten. Stand: 30.11.2026.

## Laufzeit (im Browser)

| Paket | Version | Lizenz | Zweck | Alternative |
|---|---|---|---|---|
| react, react-dom | 19.3 | MIT | Oberfläche | — |
| react-router | 8.5 | MIT | Routing | eigener Router |
| @sqlite.org/sqlite-wasm | 3.54.1 | Apache-2.0 (SQLite: gemeinfrei) | Datenbank im Browser | wa-sqlite |
| @fontsource-variable/eb-garamond | 5.3 | SIL OFL 1.1 (Schrift) | Grundschrift | Schriftdateien direkt einbinden |
| @fontsource-variable/source-sans-3 | 5.3 | SIL OFL 1.1 (Schrift) | Schrift der Bedienelemente | — |

Geplant ab Etappe 1/2: vexflow (MIT, Notensatz), ts-fsrs (MIT, Wiederholungsplanung), pitchy (MIT, Tonhöhenerkennung, optional), Bravura (SIL OFL, Notenschrift).

## Entwicklung

| Paket | Lizenz | Zweck |
|---|---|---|
| typescript | Apache-2.0 | Typprüfung |
| vite, @vitejs/plugin-react | MIT | Entwicklungsserver und Build |
| vitest | MIT | Einheiten- und Datenbanktests |
| @playwright/test | Apache-2.0 | Ende-zu-Ende-Tests |
| @types/* | MIT | Typdefinitionen |
