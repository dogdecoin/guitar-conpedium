# The Guitar Compendium

Eine private, lokale Lernumgebung für Gitarre, Musiktheorie, Gehörbildung, Fingerstyle und Komposition.
Sie läuft als Browser-App ohne Server, ohne Konto, ohne Werbung und ohne Telemetrie.

## Dokumente

Die sieben Planungsdokumente liegen in [`docs/`](docs/):

1. [Forschungsbericht](docs/RESEARCH_REPORT.md)
2. [Pädagogisches Rahmenwerk](docs/PEDAGOGICAL_FRAMEWORK.md)
3. [Curriculum](docs/COMPLETE_CURRICULUM.md)
4. [Datenbankarchitektur](docs/DATABASE_SCHEMA.md)
5. [Softwarearchitektur](docs/SOFTWARE_ARCHITECTURE.md)
6. [Design-System](docs/DESIGN_SYSTEM.md)
7. [Umsetzungsfahrplan](docs/IMPLEMENTATION_ROADMAP.md)

Architekturentscheidungen stehen einzeln in [`docs/adr/`](docs/adr/).

## Aufbau

| Ordner | Inhalt |
|---|---|
| `db/` | Schema, Migrationen, Seed-Daten, Musiktheorie-Kern, gemeinsame Datenbankschicht |
| `app/` | die Browser-App (React, TypeScript, Vite) |
| `docs/` | Planung und Entscheidungen |

## Benutzung

Voraussetzung: Node.js 22.18 oder neuer.

```bash
npm install
npm run build:content   # baut die Inhaltsdatenbank aus dem Curriculum
npm run dev             # Entwicklungsserver
npm run build           # statischer Build in app/dist
npm run preview         # Build unter http://localhost:4173 ausliefern
npm test                # Musiktheorie, Datenbank, Engine
npm run e2e             # Ende-zu-Ende-Tests im Browser
```

Wichtig: Der Lernstand liegt im Speicher des Browsers und gehört zur Adresse, unter der die App läuft.
Immer dieselbe Adresse verwenden und vor einem Umzug unter **Einstellungen → Daten** eine Sicherung anlegen.
