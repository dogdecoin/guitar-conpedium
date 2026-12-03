# THE GUITAR COMPENDIUM — Softwarearchitektur (Phase 4)

*Stand: 30. November 2026 · Dokument 5 von 7 · baut auf [DATABASE_SCHEMA.md](DATABASE_SCHEMA.md) und [PEDAGOGICAL_FRAMEWORK.md](PEDAGOGICAL_FRAMEWORK.md) auf*

Kennzeichnung wie in allen Dokumenten: **[F]** belegte Tatsache (hier: Herstellerdokumentation, geprüft), **[F~]** belegt mit Einschränkung, **[P]** pädagogische Begründung, **[D]** eigene Entwurfsentscheidung.

---

## 0. Zusammenfassung

Das Compendium wird eine **lokale Browser-Anwendung ohne Server** (Progressive Web App), geschrieben in **React und TypeScript**. Beide SQLite-Datenbanken aus Phase 3 laufen **im Browser** über das offizielle SQLite-WebAssembly-Paket. Der Lernstand liegt im privaten Dateisystem des Browsers (Origin Private File System, OPFS) und wird regelmäßig als Datei gesichert. Die Anwendung braucht nach dem ersten Laden kein Netz, hat keine Konten, keine Telemetrie und keine kostenpflichtigen Dienste.

Kernbausteine:

| Baustein | Aufgabe | Ort |
|---|---|---|
| Oberfläche | React-Komponenten, Routing, Darstellung | Hauptthread |
| Daten-Worker | SQLite, Migrationen, Sicherung, alle Lese- und Schreibzugriffe | Web Worker |
| Musik-Kern | Töne, Intervalle, Skalen, Akkorde, Griffbrett (aus `db/src/music/`, unverändert wiederverwendet) | gemeinsam |
| Lern-Engine | Generatoren, Bewertung, FSRS, Beherrschung, Tagesplan, Empfehlungen, Diagnose | reine TypeScript-Module |
| Audio | Wiedergabe (Synthese), Metronom, optional Tonhöhenerkennung | Web Audio, AudioWorklet |
| Notensatz | Notenzeilen und Tabulatur | VexFlow (SVG) |

---

## 1. Anforderungen aus dem Brief

| Nr. | Anforderung (Brief Abschnitt 9 und 13) | Umsetzung |
|---|---|---|
| R1 | Lokal, privat, dauerhafte Daten | SQLite in OPFS, keine Server-Komponente (Abschnitt 2, 8) |
| R2 | Sicherung und Wiederherstellung | automatische Dateisicherung, JSON-Export, geführte Wiederherstellung (Abschnitt 8.4) |
| R3 | Keine Abos, keine Registrierung, keine Werbung, keine unnötigen Abhängigkeiten | keine Netzwerkaufrufe außer der eigenen Herkunft, kleine geprüfte Bibliotheksliste (Abschnitt 3) |
| R4 | Wartbar und erweiterbar | Schichten mit klaren Grenzen, Inhalte als Daten, Werkzeuge als Module (Abschnitt 4, 9) |
| R5 | Desktop zuerst, Tablet und Handy nutzbar | responsives Drei-Spalten-Layout (DESIGN_SYSTEM.md), installierbare PWA |
| R6 | React, TypeScript, SQLite oder IndexedDB, modulares CSS | React, TypeScript, SQLite-WASM, CSS Modules mit Design-Tokens |
| R7 | Fortschritt bei Updates erhalten, Sicherung vor Migrationen | Migrationen mit vorheriger Sicherung (DATABASE_SCHEMA 6.2), Waisenprüfung |
| R8 | Phase 4 definiert Struktur, Routing, Datenzugriff, Zustand, Komponenten, Persistenz, Audio, Tests | Abschnitte 5 bis 13 |

---

## 2. Architekturvarianten und Entscheidung

Der Brief verlangt, die Varianten abzuwägen, bevor gewählt wird.

| Kriterium | **A** Lokale Browser-App (PWA, SQLite-WASM in OPFS) | **B** Lokal gehosteter Server (Node + SQLite-Datei) | **C** Statische App mit IndexedDB | **D** Desktop-Programm (Tauri/Electron) |
|---|---|---|---|---|
| Installation | Seite öffnen, „installieren" | Node installieren, Server starten | Seite öffnen | Installer bauen und pflegen |
| Läuft ohne laufenden Rechner | ja | nein | ja | ja (nur dort) |
| Tablet/Handy | ja, eigenständig | nur im WLAN, Rechner muss laufen | ja | nein (Tauri-Mobil ist aufwendig) |
| Relationales Modell aus Phase 3 | **direkt** | direkt | nein, Neuentwurf als Objektspeicher | direkt |
| Daten als sichtbare Datei | nein (OPFS ist browserintern) → regelmäßige Dateisicherung | ja | nein | ja |
| Risiko Datenverlust | Browser kann Speicher räumen → `persist()` + Sicherungen | gering | wie A | gering |
| Wartung | gering | mittel (Server, Prozess) | mittel (Abfragen von Hand) | hoch (native Werkzeugkette, Signierung) |
| Offline | ja (Service Worker) | ja (lokal) | ja | ja |

**Entscheidung ARCH-1 [D]: Variante A.** Begründung:

1. Das in Phase 3 gebaute relationale Schema läuft unverändert; Variante C würde es aufgeben.
2. Kein Prozess, der laufen muss; dieselbe App auf Desktop und Tablet.
3. Die Hauptschwäche (Daten nicht als sichtbare Datei, Browser könnte Speicher räumen) wird durch dauerhaften Speicher (`navigator.storage.persist()`), automatische Dateisicherungen und Export ausgeglichen (Abschnitt 8).
4. **Ausweg bleibt offen:** Datenzugriff läuft ausschließlich über eine Worker-Schnittstelle (Abschnitt 7). Ein späterer Wechsel auf Variante B bedeutet, diese eine Schnittstelle gegen einen HTTP-Aufruf an einen kleinen Node-Server mit `node:sqlite` zu tauschen; Oberfläche und Engine bleiben gleich.

**Vom Lernenden bestätigt am 30.11.2026.**

**Konsequenz Geräte:** Jedes Gerät hat seinen eigenen Lernstand. Eine Synchronisierung zwischen Geräten ist in Version 1 nicht vorgesehen; der Umzug geht über Sicherung und Wiederherstellung. Eine spätere Synchronisierung über eine vom Lernenden gewählte Ordnerfreigabe ist als Ausbaustufe notiert (Abschnitt 15).

---

## 3. Technologiestack

Versionen: aktueller Stand im npm-Verzeichnis am 30.11.2026 [F]. Sie werden zu Beginn von Phase 6 festgeschrieben (exakte Versionen in `package-lock.json`).

| Zweck | Wahl | Lizenz | Begründung | Alternativen verworfen |
|---|---|---|---|---|
| Sprache | TypeScript (strict) | Apache-2.0 | Brief R6; Musik-Kern aus Phase 3 ist schon TypeScript | — |
| Oberfläche | React 19 | MIT | Brief R6; ausgereift, große Werkzeugbasis | Svelte, Solid (Brief bevorzugt React) |
| Build | Vite 8 | MIT | schneller Entwicklungsserver, statischer Build, Worker- und WASM-Unterstützung | Webpack (schwerfälliger) |
| Routing | React Router 8 | MIT | verbreitet, Daten-Loader pro Route | eigener Router (unnötig) |
| Datenbank | `@sqlite.org/sqlite-wasm` 3.54 (offizielles Paket des SQLite-Projekts) | Apache-2.0 (SQLite selbst: gemeinfrei) | dasselbe SQLite wie in Phase 3, Speicherung in OPFS | sql.js (nur im Speicher), wa-sqlite (nicht offiziell), IndexedDB (siehe Variante C) |
| Wiederholungsplanung | `ts-fsrs` 6 | MIT | Referenzimplementierung von FSRS (Rahmenwerk 5.3) | eigene Implementierung (fehleranfällig) |
| Notensatz | VexFlow 5 | MIT | Noten und Tabulatur als SVG, SMuFL-Notenschrift (Bravura) | abcjs (schwächer bei Gitarren-Tabulatur mit Fingersatz), eigener Notensatz (zu aufwendig) |
| Tonhöhenerkennung (optional) | `pitchy` 4 (McLeod Pitch Method) | MIT | klein, ohne Abhängigkeiten, für einstimmige Töne geeignet | ML-Modelle (groß, unnötig für Version 1) |
| Audio | Web Audio API (eingebaut) | — | Synthese, präzises Timing, AudioWorklet | Tone.js (zusätzliche Schicht, nicht nötig) |
| Styling | CSS Modules + CSS-Variablen (Design-Tokens) | — | Brief: „Modular CSS"; keine Laufzeitkosten | Tailwind (widerspricht der Editorial-Gestaltung nicht zwingend, aber Utility-Klassen erschweren ein eigenständiges Typografiesystem) |
| Markdown | `micromark` + Direktiven-Erweiterung oder eigener kleiner Parser (Entscheidung beim Bau der Lektionspipeline) | MIT | Lektionstexte mit eingebetteten Musikbeispielen (Abschnitt 10) | MDX (bindet Inhalte an React-Code, widerspricht der Trennung Inhalt/Code) |
| Tests | Vitest 5, Playwright 1.65 | MIT / Apache-2.0 | Einheiten- und Komponententests; Ende-zu-Ende in Chromium, Firefox, WebKit | Jest (langsamer, ESM-Probleme) |
| Schriften | EB Garamond, Source Sans 3, Bravura | SIL OFL 1.1 | lokal ausgeliefert, keine Google-Fonts-Abfrage (DESIGN_SYSTEM.md) | — |

**Abhängigkeitsregel [D]:** Neue Laufzeitabhängigkeiten nur mit Eintrag in `docs/DEPENDENCIES.md` (Zweck, Lizenz, Größe, Alternative). Ziel: weniger als 15 direkte Laufzeitabhängigkeiten.

**Hinweis zu `node:sqlite` im Datenbank-Build:** Der Build aus Phase 3 nutzt das eingebaute, noch als experimentell markierte `node:sqlite` [F~]. Das betrifft nur das Bauen von `content.sqlite`, nicht die laufende App. Sollte es sich ändern, wird der Build auf das WASM-Paket umgestellt.

---

## 4. Systemübersicht

```mermaid
flowchart LR
  subgraph Haupt["Hauptthread"]
    UI["React-Oberfläche<br/>Seiten · Werkzeuge · Lesemodus"]
    ENG["Lern-Engine<br/>Generatoren · Bewertung · Planer"]
    MUS["Musik-Kern<br/>(db/src/music)"]
    AUD["Audio-Dienst<br/>Synthese · Metronom"]
    NOT["Notensatz<br/>VexFlow"]
  end
  subgraph W["Daten-Worker"]
    API["Repository-API<br/>(typisierte Nachrichten)"]
    C[("content.sqlite<br/>nur lesen")]
    U[("user.sqlite<br/>OPFS")]
    MIG["Migration · Sicherung<br/>Waisenprüfung"]
  end
  subgraph AW["AudioWorklet (optional)"]
    PD["Tonhöhenerkennung<br/>pitchy"]
  end
  SW["Service Worker<br/>Offline-Cache"]

  UI --> ENG --> MUS
  UI --> NOT --> MUS
  UI --> AUD
  UI <-->|postMessage| API
  ENG <-->|postMessage| API
  API --> C
  API --> U
  MIG --> U
  AUD --> PD
  SW -.liefert.-> UI
  SW -.liefert.-> C
```

**Grundregeln [D]:**

1. Die Oberfläche spricht **nie direkt mit SQLite**, sondern nur mit der Repository-API.
2. Die Lern-Engine ist **frei von React und frei von Datenbankcode**: Sie bekommt Daten als Argumente und gibt Entscheidungen zurück. Dadurch ist sie vollständig testbar und deterministisch (Zufall nur über einen übergebenen Seed).
3. Der Musik-Kern ist dieselbe Datei, die beim Bau von `content.sqlite` benutzt wird. Es gibt **eine** Quelle für musikalische Berechnungen.
4. Werkzeuge (Griffbrett, Akkordlabor …) sind eigenständige Komponenten mit einem einheitlichen Vertrag (Abschnitt 9.3).

---

## 5. Projektstruktur

Ein Repository, zwei Pakete (npm-Workspaces). Das bestehende `db/` bleibt erhalten.

```
guitar-compendium/
├─ docs/                         die sieben Dokumente, ADRs, DEPENDENCIES.md
├─ content/                      redaktionelle Inhalte (Phase 9)
│   ├─ lessons/D3/M10/M10.L03.md   eine Datei pro Lektion
│   └─ media/                       eigene Grafiken, kurze Audiobeispiele
├─ db/                           aus Phase 3: Schema, Migrationen, Musik-Kern, Build
│   ├─ src/music/                   ← von app/ importiert
│   ├─ src/seed/
│   └─ migrations/
└─ app/
    ├─ index.html
    ├─ public/                    Schriften, Icons, manifest.webmanifest
    └─ src/
        ├─ main.tsx                 Einstieg, Router, Provider
        ├─ routes/                  eine Datei pro Seite (Abschnitt 6)
        ├─ layout/                  Buchlayout: Inhaltsverzeichnis, Hauptspalte, Randspalte
        ├─ ui/                      Design-System-Komponenten (DESIGN_SYSTEM.md)
        ├─ music-ui/                Griffbrett, Akkorddiagramm, Notenzeile, Quintenzirkel, Klaviatur
        ├─ tools/                   die 18 Werkzeuge, je ein Ordner
        │   └─ fretboard/  chord-lab/  scale-explorer/ …
        ├─ lesson/                  Lesemodus und Renderer für Inhaltsblöcke
        ├─ engine/                  Lern-Engine (rein, ohne React)
        │   ├─ generators/  grading/  fsrs/  mastery/  planner/  diagnostics/  recommend/
        ├─ data/                    Client der Repository-API, Hooks, Cache
        │   └─ worker/              Daten-Worker: SQLite, Migrationen, Sicherung
        ├─ audio/                   AudioContext, Instrumente, Metronom, Tonhöhenerkennung
        ├─ i18n/                    deutsche Texte, Begriffsdarstellung (H/B, Funktionen)
        └─ styles/                  Tokens, Grundtypografie
```

**Regel [D]:** Abhängigkeiten zeigen nur nach unten: `routes → layout/tools/lesson → ui/music-ui → engine/data/audio → db/src/music`. Eine Lint-Regel (`import/no-restricted-paths` o. ä.) erzwingt das.

---

## 6. Routing

Deutsche, sprechende Pfade; jede Lektion und jedes Werkzeug ist direkt verlinkbar. Hash-freie Pfade mit Fallback auf `index.html` (Service Worker).

| Pfad | Seite | Inhalt |
|---|---|---|
| `/` | **Arbeitstisch** (Daily workspace) | Tagesplan mit Begründungen, fällige Wiederholungen, aktuelle Position, letzte Sitzungen, Notizen |
| `/ueben` | **Übungssitzung** | führt durch den Tagesplan; Zustand der laufenden Sitzung |
| `/einstufung` | **Diagnose** (Rahmenwerk 9) | Blöcke, Fortschritt, Ergebnisse |
| `/inhalt` | **Inhaltsverzeichnis** | Disziplinen, Module, Stufen; Filter nach Strang |
| `/inhalt/:disziplin/:modul` | **Modulseite** | Ziel, Lektionen, Abhängigkeiten, Beherrschungsstand |
| `/lektion/:lektionId` | **Lektion** (z. B. `/lektion/M10.L03`) | Lesemodus mit Inhaltsblöcken, Lernzielen, Übungen |
| `/lernziel/:lernzielId` | **Lernziel** | Status, Verlauf, Voraussetzungen, passende Übungen |
| `/werkzeuge` | **Werkstatt** | Übersicht der Werkzeuge |
| `/werkzeuge/:werkzeug` | ein Werkzeug (z. B. `/werkzeuge/griffbrett`) | freie Nutzung; Konfiguration per Suchparameter (`?skala=dorian&grundton=D`) |
| `/glossar`, `/glossar/:begriff` | **Glossar** | Begriffe mit Beziehungen und Einführungslektion |
| `/bibliothek` | **Literatur** | Literaturverzeichnis mit Prüfstatus |
| `/repertoire`, `/repertoire/:id` | **Repertoire-Archiv** | Stücke, Status, Aufnahmen |
| `/werkstatt/kompositionen`, `/…/:id` | **Kompositionsnotizbuch** | Ideen, Versionen, Analyse |
| `/journal` | **Übungsjournal** | Einträge, Wochenrückblick |
| `/notizen` | **Notizen und Lesezeichen** | gesammelt, filterbar |
| `/fortschritt` | **Lernstand** | Beherrschung je Strang/Stufe, Verlauf (ohne Streaks oder Punkte, Rahmenwerk 12) |
| `/suche?q=` | **Suche** | Volltext über Lektionen, Glossar, Lernziele (SQLite FTS5) |
| `/einstellungen` | **Einstellungen** | Profil, Tonnamen, Audio, Mikrofon, Tagesbudget |
| `/einstellungen/daten` | **Daten** | Sicherung, Wiederherstellung, Export, Speicherstatus, Inhaltsversion |

**Datenladen [D]:** Jede Route hat einen Loader, der über die Repository-API lädt. Seiten erscheinen erst, wenn ihre Daten da sind (kein Flackern von Platzhaltern); typische Abfragen dauern im Worker wenige Millisekunden.

**Volltextsuche [D]:** `content.sqlite` bekommt beim Build eine FTS5-Tabelle über Lektionstitel, Lernziele, Inhaltsblöcke und Glossar. Das ist eine **ergänzende Migration** des Inhaltsschemas (`0002_search.sql`) in Phase 6; das WASM-Paket enthält FTS5 [F~, beim Einrichten prüfen].

---

## 7. Datenzugriff

### 7.1 Daten-Worker

- Läuft als **eigener Web Worker**, weil OPFS-Zugriff nur in Workern möglich ist [F: sqlite.org/wasm, „OPFS is only available in Worker-thread contexts"].
- **Nutzerdatenbank:** VFS `opfs-sahpool`. Es braucht **keine** COOP/COEP-HTTP-Header (wichtig für einfaches Hosting) und ist die schnellste OPFS-Variante; es läuft in allen großen Browsern seit März 2023 [F: sqlite.org/wasm/doc/trunk/persistence.md]. Einschränkung: **nur eine Verbindung** pro Herkunft; ein zweiter Tab kann es nicht gleichzeitig öffnen [F].
- **Inhaltsdatenbank:** `content.sqlite` wird als statische Datei ausgeliefert, beim ersten Start in den Pool importiert und dort nur lesend geöffnet. Bei einer neuen Inhaltsversion wird die Datei ersetzt (Abschnitt 8.5). Beide Dateien werden über `ATTACH` in einer Verbindung zusammengeführt, damit Abfragen über beide Schichten in einem SQL-Befehl möglich sind (z. B. Tagesplan: fällige Items mit Lernzielen und Lektionstiteln).

### 7.2 Nur ein Tab gleichzeitig

Wegen der Einschränkung oben [D]:

- Beim Start fordert die App eine **Web Lock** (`navigator.locks.request('compendium-db', …)`) an.
- Ein zweiter Tab bekommt sie nicht und zeigt ruhig: „Das Compendium ist bereits in einem anderen Fenster geöffnet." mit der Schaltfläche „Hierhin wechseln". Diese übernimmt die Sperre: Der erste Tab bekommt über einen `BroadcastChannel` die Bitte, die Datenbank zu schließen, und zeigt dann denselben Hinweis.

### 7.3 Repository-API

Typisierte Nachrichten statt freier SQL-Strings aus der Oberfläche:

```ts
// app/src/data/api.ts (Entwurf)
interface DataApi {
  // Inhalte
  getLesson(id: LessonId): Promise<LessonView>;
  getModuleTree(): Promise<DisciplineNode[]>;
  getObjective(id: ObjectiveId): Promise<ObjectiveView>;
  searchAll(q: string): Promise<SearchHit[]>;
  // Lernstand
  getMastery(ids?: ObjectiveId[]): Promise<MasteryRecord[]>;
  getDueReviews(now: string): Promise<DueItem[]>;
  recordAttempt(a: AttemptInput): Promise<AttemptResult>;   // schreibt Versuch, Fehler, FSRS, Beherrschung in einer Transaktion
  recordPlayRun(r: PlayRunInput): Promise<PlayProgress>;
  startSession(plan: DailyPlan): Promise<SessionId>;
  finishSession(id: SessionId, summary: SessionSummary): Promise<void>;
  // Persönliches
  saveNote(n: NoteInput): Promise<NoteId>;
  saveCompositionVersion(v: CompositionVersionInput): Promise<void>;
  // Daten
  createBackup(reason: BackupReason): Promise<BackupInfo>;
  exportJson(): Promise<Blob>;
  restoreFromFile(f: File): Promise<RestoreReport>;
  storageStatus(): Promise<StorageStatus>;
}
```

- Umsetzung: kleine RPC-Schicht über `postMessage` mit Anfrage-ID; Fehler werden als typisierte Fehler zurückgegeben.
- Im Worker liegt pro Bereich ein **Repository** (`LessonRepo`, `MasteryRepo` …) mit vorbereiteten Anweisungen (`prepare` einmal, dann wiederverwenden).
- **Schreibvorgänge, die zusammengehören, laufen in einer Transaktion** im Worker (z. B. `recordAttempt`: Versuch speichern → Fehlerpaar → Review-Log → neuer FSRS-Zustand → Beherrschungswert → ggf. Ereignis in `learning_history`). Die Berechnung selbst kommt aus der Engine, die auch im Worker importierbar ist.
- **Kein ORM [D]:** Das Schema ist bekannt und stabil; handgeschriebene SQL-Abfragen bleiben lesbar und schnell. TypeScript-Typen für die Zeilen werden aus der Feldreferenz erzeugt (ein Skript wie in Phase 3) und bei Schemaänderungen neu generiert.

### 7.4 Zeit

Alle Zeitstempel ISO-8601 in UTC (DATABASE_SCHEMA DB-8). Der **Lerntag** wird in der Ortszeit des Geräts berechnet und beginnt um 04:00 Uhr [D], damit spätes Üben nach Mitternacht noch zum Vortag zählt (einstellbar).

---

## 8. Persistenz, Sicherung, Updates

### 8.1 Speicher dauerhaft machen

- Beim ersten Start und nach der Einstufung: `navigator.storage.persist()`. Das bittet den Browser, den Speicher nicht automatisch zu räumen [F~: Verhalten je Browser verschieden; Safari und Chromium entscheiden heuristisch, ein Ergebnis `false` ist möglich].
- `/einstellungen/daten` zeigt den Status (dauerhaft ja/nein, belegter Speicher via `navigator.storage.estimate()`, letzte Sicherung).
- Privates Surfen wird erkannt (Speicher fehlt oder ist flüchtig) und deutlich angezeigt [F: SQLite-Doku warnt vor Einschränkungen im Inkognito-Modus].

### 8.2 Sicherungsstufen

| Stufe | Wann | Wohin | Format |
|---|---|---|---|
| 1. Interne Sicherung | vor jeder Migration, vor jeder Wiederherstellung, am Ende jeder Übungssitzung (höchstens 1 pro Tag) | OPFS, letzte 10 werden behalten | SQLite-Datei (`VACUUM INTO`) |
| 2. Dateisicherung | wöchentlich und auf Knopfdruck | **gewählter Ordner** auf dem Gerät (File System Access API, Chromium-Browser); sonst Download mit Erinnerung | SQLite-Datei `compendium-JJJJ-MM-TT.sqlite` |
| 3. Lesbarer Export | auf Knopfdruck, monatliche Erinnerung | Download | JSON (alle Nutzertabellen, mit Schema-Version und Inhaltsversion) |

Stufe 1 schützt gegen Fehler der App, Stufe 2 gegen Verlust des Browserspeichers, Stufe 3 gegen Verlust der App selbst. Die Erinnerungen sind ruhige Hinweise auf dem Arbeitstisch, keine Pop-ups.

### 8.3 Migrationen

Ablauf beim Start, im Worker:

1. Schema-Version lesen.
2. Ausstehende Migrationen? → interne Sicherung (Stufe 1) → jede Migration in eigener Transaktion → `foreign_key_check` → Eintrag in `schema_migrations`.
3. Fehler → Rollback, App startet im **Nur-Lesen-Modus** mit Hinweis und Pfad zur Sicherung; nichts wird gelöscht.

Die Migrationsdateien werden zur Build-Zeit eingebunden (Vite-Import als Text), dieselben Dateien wie in `db/migrations/user/`.

### 8.4 Wiederherstellung

1. Datei wählen (SQLite-Sicherung oder JSON-Export).
2. Prüfen: Ist es eine Compendium-Datenbank? Schema-Version? `integrity_check`.
3. Aktuellen Stand sichern (`pre_restore`).
4. Einspielen, falls älter migrieren, Waisenprüfung gegen den aktuellen Inhalt.
5. Bericht anzeigen: Zeitraum, Anzahl Versuche, Lernziele, verwaiste Verweise.

### 8.5 Inhaltsupdates

- Ein neuer App-Build bringt ggf. eine neue `content.sqlite` mit neuer `content_version`.
- Der Service Worker lädt sie im Hintergrund; die App prüft die Prüfsumme, tauscht die Datei beim nächsten Start, führt die Waisenprüfung aus und schreibt `content_updated` in `learning_history`.
- Verwaiste Verweise werden angezeigt, nie stillschweigend gelöscht (DATABASE_SCHEMA 6.3, 6.4).

### 8.6 Herkunft (Origin) ist Teil der Daten

OPFS gehört zur Adresse, unter der die App läuft (z. B. `http://localhost:4173` oder eine feste Domain). Wechselt die Adresse, sieht die App die alten Daten nicht mehr. **Regel [D]:** Eine feste Adresse wählen (Abschnitt 14) und vor jedem Umzug Stufe 2 sichern. Die Einstellungsseite zeigt die aktuelle Herkunft an.

---

## 9. Komponentenarchitektur

### 9.1 Ebenen

| Ebene | Inhalt | Kennt |
|---|---|---|
| `ui/` | Grundbausteine des Design-Systems: Typografie, Abschnitt, Randnotiz, Tabelle, Schaltfläche, Feld, Dialog, Register (Tabs), Fortschrittsanzeige, Hinweis | nur Tokens |
| `music-ui/` | Musikdarstellung: `Fretboard`, `ChordDiagram`, `Staff` (Noten und Tab via VexFlow), `CircleOfFifths`, `Keyboard`, `RomanNumeral`, `NoteName` (deutsch/international nach Einstellung) | `ui/`, Musik-Kern |
| `tools/` | Werkzeuge mit eigener Logik | `music-ui/`, Engine, Audio, Daten |
| `lesson/` | Lesemodus, Blockrenderer, eingebettete Übungen | alles darunter |
| `layout/` | Buchlayout mit drei Spalten | `ui/` |
| `routes/` | Seiten, setzen Layout und Teile zusammen | alles |

### 9.2 Musikdarstellung

- **`Fretboard`**: SVG; Eigenschaften `tuning`, `fretRange`, `highlights[]` (Ton, Rolle, Beschriftung), `mode` (`explore` | `quiz` | `display`), Ereignis `onSelect(position)`. Darstellung links- oder rechtshändig, Saitenreihenfolge wählbar (Tab-Sicht: hohe E-Saite oben). Kein Wissen über Übungen.
- **`ChordDiagram`**: aus einer `chord_voicings`-Zeile (Bundfolge, Finger, Barré); vertikal (klassisches Griffbild).
- **`Staff`**: Eingabe ist ein kleines internes Notenformat (Abschnitt 10.2), Ausgabe SVG über VexFlow; Optionen `clef` (Violinschlüssel, oktavierend für Gitarre), `withTab`, `highlight`.
- **`NoteName` / `ChordSymbol` / `RomanNumeral`**: zentrale Stellen für Schreibweisen. Hier wird E1 (deutsche Tonnamen mit internationalem Namen in Klammern) und E2 (Stufen + Funktion) umgesetzt; nirgendwo sonst werden Tonnamen formatiert.

### 9.3 Werkzeugvertrag

Jedes der 18 Werkzeuge erfüllt dieselbe Schnittstelle, damit Lektionen es mit Aufgaben öffnen können (Brief Abschnitt 7: „keine isolierten Werkzeuge"):

```ts
interface ToolModule<Config, Task, Answer> {
  id: ToolId;                                    // = tools.id in content.sqlite
  Explore: React.FC<{ config?: Partial<Config> }>;      // freie Nutzung
  Exercise: React.FC<{
    task: Task;                                  // vom Generator erzeugt
    onAnswer(a: Answer, meta: { responseMs: number }): void;
    feedback?: Feedback;                         // nach Bewertung
  }>;
  parseConfig(search: URLSearchParams): Partial<Config>;   // Verlinkung
}
```

Die Werkzeuge werden **nachgeladen** (`React.lazy`), damit der Arbeitstisch schnell erscheint.

### 9.4 Übungsablauf

```
Planer ─► Übung (exercises.id, params) ─► Generator ─► Aufgabe + Lösung
     ─► Werkzeug.Exercise zeigt Aufgabe ─► Antwort + Antwortzeit
     ─► Bewertung (grading) ─► Rückmeldung sofort (Rahmenwerk 4.4)
     ─► recordAttempt (eine Transaktion): Versuch, Fehler, FSRS, Beherrschung
     ─► Planer wählt nächste Aufgabe
```

---

## 10. Lern-Engine und Inhalte

### 10.1 Engine-Module

Alle unter `app/src/engine/`, reine Funktionen, ohne React und ohne Datenbank:

| Modul | Eingabe → Ausgabe | Grundlage |
|---|---|---|
| `generators/` | Parameter, Seed → Aufgabe mit berechneter Lösung | DATABASE_SCHEMA 5 (Generator-Katalog) |
| `grading/` | Aufgabe, Antwort → richtig/teilweise/falsch, Fehlerpaar, Rückmeldungstext | Rahmenwerk 4.4 |
| `fsrs/` | Review-Zustand, Ergebnis, Antwortzeit → Bewertung (Again/Hard/Good/Easy) → neuer Zustand (ts-fsrs) | Rahmenwerk 5.3 |
| `mastery/` | Versuche, Reviews, Spieldurchgänge → Beherrschungswert und Zustand | Rahmenwerk 5.1, 6.4 |
| `rotation/` | Spielziel, Durchgänge → nächste Tempostufe, Erhaltungstermin | Rahmenwerk 6.3 |
| `planner/` | Profil, Budget, fällige Items, Beherrschung, Graph → Tagesplan mit Begründungen | Rahmenwerk 7, 8 |
| `recommend/` | Beherrschung, Fehlerpaare, Beziehungen → begründete Empfehlung („Du kannst …, aber …") | Rahmenwerk 8.3, Brief 6.4 |
| `diagnostics/` | Antworten auf Diagnose-Anker → Startzustände (`reactivatable`, `provisional`) | Rahmenwerk 9 |

Zufall: ein kleiner, gesäter Zufallsgenerator (z. B. Mulberry32). Gleicher Seed ergibt gleiche Aufgabe; das macht Tests und Fehlerberichte reproduzierbar.

Alle Engine-Parameter kommen aus `default_settings` bzw. `app_settings` (Rahmenwerk 13), nicht aus Konstanten im Code.

### 10.2 Lektionsdateien (Phase 9)

- Eine Markdown-Datei pro Lektion unter `content/lessons/`, mit Kopfdaten (YAML): Lektions-ID, Lernziele, Quellenangaben.
- Die zehn Pflichtblöcke sind Überschriften mit festem Namen (`## Definition`, `## Erklärung`, … `## Literatur`); der Build ordnet sie den Blocktypen in `content_blocks` zu und meldet fehlende Pflichtblöcke als Fehler.
- **Eingebettete Musik** über Direktiven, z. B.:

```markdown
:::griffbrett{skala=dorian grundton=D bereich=5-9}
:::

:::noten{schluessel=violin-8 tab=ja}
D4/8 E4 F4 G4 | A4/2 C5/4 H4
:::

:::uebung{id=ex.th.akk.sept.bauen anzahl=5}
:::
```

- Das Notenformat in `:::noten` ist ein **kleines eigenes Textformat** (Tonname mit Oktave in wissenschaftlicher Notation, Dauer nach Schrägstrich, Takte mit `|`), das in VexFlow-Objekte übersetzt wird [D]. Tonnamen akzeptieren deutsche und internationale Schreibweise. Es wird beim Build gegen den Musik-Kern geprüft (gültige Töne, Taktsummen stimmen).
- Inhalte werden beim Build in `content.sqlite` geschrieben; zur Laufzeit wird nichts aus Markdown geparst außer dem Blocktext selbst.

---

## 11. Zustandsverwaltung

| Art | Beispiele | Wo |
|---|---|---|
| Dauerhafter Zustand | Lernstand, Notizen, Einstellungen | **nur** in `user.sqlite` |
| Inhalte | Lektionen, Lernziele, Glossar | `content.sqlite` |
| Abgeleitete Ansichten | Tagesplan, Modulfortschritt | berechnet, im Abfrage-Cache gehalten |
| Navigationszustand | gewählte Lektion, Werkzeugeinstellung | **URL** (Pfad und Suchparameter) |
| Flüchtiger UI-Zustand | geöffnete Randspalte, Eingabe im Feld | lokaler React-State |
| Laufende Sitzung | aktuelle Aufgabe, Reihenfolge | ein `SessionStore` (Hauptthread) und Sitzungszeile in der DB, damit ein Neuladen die Sitzung fortsetzt |

**Abfrage-Cache [D]:** Ein kleiner eigener Cache (ca. 150 Zeilen) über der Repository-API mit `useSyncExternalStore`. Jede Abfrage trägt Tabellen-Schlagworte (`mastery`, `notes` …); jeder Schreibaufruf meldet, welche Tabellen er geändert hat, und invalidiert die betroffenen Abfragen. Keine globale Zustandsbibliothek nötig; falls der Cache wächst, ist TanStack Query (MIT) der vorgesehene Ersatz.

**Einstellungen** (Tonnamen, Mikrofon, Tagesbudget, Händigkeit) liegen in `app_settings`, werden beim Start einmal geladen und über einen React-Context bereitgestellt.

---

## 12. Audio

### 12.1 Grundsätze

- **Ein** `AudioContext`, erzeugt bei der ersten Benutzeraktion (Browser verlangen das) [F].
- Alle Klänge werden **lokal erzeugt oder lokal ausgeliefert**; keine Samples von fremden Servern.
- Gemeinsame Lautstärke und Stummschaltung in der Kopfzeile.

### 12.2 Klangerzeugung

| Klang | Verfahren | Einsatz |
|---|---|---|
| Gitarre | Karplus-Strong-Synthese (gezupfte Saite) im AudioWorklet [F: Standardverfahren, Karplus & Strong 1983] | Griffbrett, Akkorde, Gehörbildung mit Gitarrenklang |
| Klavierähnlich | additive Synthese mit Hüllkurve | Gehörbildung (Rahmenwerk: verschiedene Klangfarben gegen Klangbindung) |
| Sinus/Orgel | Oszillator | Tonhöhenvergleich, Bordunton |
| Metronom | kurze Rausch- bzw. Sinusklicks, betonte Eins | Metronom, Rhythmustrainer |

Optional in einer späteren Version: frei lizenzierte Gitarren- und Klaviersamples, **mitgeliefert** (nicht nachgeladen), Lizenz in `docs/DEPENDENCIES.md`.

### 12.3 Timing

- Metronom und rhythmische Wiedergabe planen Ereignisse **im Voraus auf der Audio-Uhr** (`AudioContext.currentTime`) mit kurzem Vorlauf, statt `setTimeout` direkt den Ton auslösen zu lassen. Das ist das etablierte Muster für Web-Audio-Timing (Chris Wilson, „A Tale of Two Clocks", HTML5 Rocks 2013) [F~].
- Rhythmus-Eingaben (Tippen auf Taste oder Bildschirm) werden mit `performance.now()` gemessen und auf die Audio-Uhr umgerechnet; eine **Latenzkalibrierung** (8 Klicks mitklopfen) misst die Verzögerung des Geräts und zieht sie ab.
- Bewertungstoleranz für Rhythmus: Parameter in `default_settings` (Rahmenwerk 13).

### 12.4 Tonhöhenerkennung (optional, Annahme A3)

- Nur wenn der Lernende das Mikrofon in den Einstellungen einschaltet; Standard aus.
- `getUserMedia` → AudioWorklet sammelt Blöcke → `pitchy` (McLeod Pitch Method) liefert Frequenz und Klarheit → nur Werte über einer Klarheitsschwelle zählen.
- Geeignet für **einzelne Töne** (Griffbrett-Quiz, Melodiediktat nachspielen, Stimmgerät). Akkorderkennung aus Audio ist **nicht** Teil von Version 1 (unzuverlässig ohne größere Modelle) [D].
- Audio verlässt das Gerät nie. Aufnahmen für das Repertoire werden nur auf ausdrücklichen Knopfdruck gespeichert (OPFS-Datei, Verweis in `recordings`).

---

## 13. Teststrategie

| Ebene | Werkzeug | Was | Wann |
|---|---|---|---|
| Musik-Kern | Vitest (die 15 Tests aus Phase 3 werden übernommen) | Formeln, Schreibweisen, Griffbilder, Progressionen | bei jeder Änderung |
| Eigenschaftstests | Vitest mit kleinem Eigenbau-Generator | z. B. Intervall zweimal umkehren = Ausgangsintervall; transponieren hin und zurück = Ausgangston; jeder generierte Akkord enthält die Pflichttöne | bei jeder Änderung |
| Inhaltsintegrität | Build-Skript + Tests | Zyklenfreiheit, Verweise, Pflichtblöcke je Lektion, gültige Notenbeispiele, jede Übung hat einen bekannten Generator | bei jedem Inhaltsbuild |
| Engine | Vitest | Generatoren erzeugen lösbare Aufgaben; Bewertung; FSRS-Bewertungsableitung; Beherrschungsübergänge; Planer hält Budget und Anteile ein (Rahmenwerk 7) | bei jeder Änderung |
| Migrationen | Vitest + Fixture-Datenbanken | jede Version N−1 mit Beispieldaten → migrieren → Daten vollständig | bei jeder neuen Migration |
| Komponenten | Vitest + Testing Library | Griffbrett markiert richtige Stellen; Notenzeile rendert gegebene Töne; Tastaturbedienung | bei jeder Änderung |
| Ende-zu-Ende | Playwright in Chromium, Firefox, WebKit | Einstufung durchlaufen; Übung beantworten → Neuladen → Fortschritt da; Sicherung → Speicher löschen → Wiederherstellung → Daten gleich; zweiter Tab; offline starten | vor jeder Version |
| Audio | Vitest mit `OfflineAudioContext` (Browser-Modus) | Metronom-Klicks liegen auf der richtigen Sample-Position; Synthese erzeugt die verlangte Grundfrequenz (FFT-Prüfung) | bei Audio-Änderungen |
| Notensatz | Playwright-Screenshots | Referenzbilder für ausgewählte Beispiele | bei Änderungen am Notensatz |
| Darstellung | Playwright bei 1440, 1024, 768 und 390 px Breite | Layout bricht nicht, keine horizontalen Bildlaufleisten | vor jeder Version |
| Barrierefreiheit | axe-core (MPL-2.0) in Playwright | Kontraste, Beschriftungen, Fokus | vor jeder Version |
| Musikalische Prüfung | Checkliste, von Hand | Klingt die Kadenz richtig? Stimmen Fingersätze? | vor jeder Version mit neuen Inhalten |

Ziel: Musik-Kern und Engine nahe 100 % Zweigabdeckung; Oberfläche über Ende-zu-Ende-Pfade statt Abdeckungsquote.

---

## 14. Build, Betrieb, Auslieferung

```bash
npm install
npm run build:content     # db/: content.sqlite aus Curriculum und Lektionsdateien
npm run dev               # Entwicklungsserver
npm run build             # statischer Build in app/dist (inkl. content.sqlite, Service Worker)
npm run preview           # Build lokal unter fester Adresse ausliefern
npm test                  # Einheiten-, Engine-, Migrationstests
npm run e2e               # Playwright
```

**Wie der Lernende die App betreibt [D]**, zwei gleichwertige Wege, beide kostenlos:

1. **Lokal:** `npm run preview` (bzw. ein kleines Startskript) liefert den Build unter `http://localhost:4173` aus; im Browser „Installieren" wählen. Danach startet die App aus dem Startmenü/Dock und funktioniert offline, auch ohne laufenden Server, solange der Service Worker sie gecacht hat.
2. **Statisches Hosting** (z. B. GitHub Pages in einem privaten Repository mit Pages oder ein anderer kostenloser statischer Host): nur für die **Auslieferung der Programmdateien**; die Daten bleiben im Browser. Vorteil: Tablet und Handy erreichen dieselbe Adresse. Weil `opfs-sahpool` keine Sonderheader braucht, genügt jeder statische Host.

Welche Variante, entscheidet der Lernende beim Start von Phase 6; bis dahin ist nichts veröffentlicht.

**Sicherheit und Datenschutz [D]:** Content-Security-Policy erlaubt nur die eigene Herkunft (`default-src 'self'`, `worker-src 'self' blob:`, `wasm-unsafe-eval` für WebAssembly). Keine Analyse-, Fehler- oder Schriftendienste Dritter. Keine Cookies.

---

## 15. Leistung, Barrierefreiheit, Grenzen

**Leistungsbudgets [D]:**

| Messgröße | Ziel |
|---|---|
| Erstes Laden (ohne Cache), Desktop | < 2 s bis Arbeitstisch sichtbar |
| Start aus Cache | < 1 s |
| JavaScript initial (komprimiert) | < 250 KB, Werkzeuge nachgeladen |
| SQLite-WASM | ca. 1 MB, einmalig gecacht |
| `content.sqlite` | derzeit ca. 0,9 MB; Ziel < 15 MB auch mit allen Lektionstexten |
| Antwort einer Übung bis Rückmeldung | < 50 ms |
| Audio-Latenz bis Ton | < 30 ms auf dem Desktop |

**Barrierefreiheit:** vollständige Tastaturbedienung (auch Griffbrett: Pfeiltasten über Saiten und Bünde), sichtbarer Fokus, Kontrast nach WCAG 2.2 AA, Farbe nie als einziges Signal (Griffbrett-Markierungen tragen Beschriftung oder Form), Bewegung reduzierbar.

**Bekannte Grenzen von Version 1:**

- Keine Synchronisierung zwischen Geräten (Umzug über Sicherung).
- Nur ein Tab gleichzeitig.
- Tonhöhenerkennung nur einstimmig.
- File-System-Access-Sicherung in einen Ordner nur in Chromium-Browsern; sonst Download.

**Mögliche Ausbaustufen** (nicht geplant, nur offen gehalten): Synchronisierung über eine Sicherungsdatei in einem vom Lernenden gewählten Cloud-Ordner; Variante B als lokaler Server; Samples statt Synthese; MusicXML-Import für Repertoire.

---

## 16. Architekturentscheidungen (Übersicht)

| Nr. | Entscheidung | Abschnitt |
|---|---|---|
| ARCH-1 | Lokale Browser-App (PWA), kein Server (vom Lernenden bestätigt) | 2 |
| ARCH-2 | SQLite-WASM im Worker, Nutzer-DB in OPFS mit `opfs-sahpool`, Inhalts-DB per `ATTACH` | 7.1 |
| ARCH-3 | Nur ein Tab gleichzeitig, per Web Lock | 7.2 |
| ARCH-4 | Typisierte Repository-API statt SQL in der Oberfläche; kein ORM | 7.3 |
| ARCH-5 | Lern-Engine als reine, gesäte Funktionen ohne React und DB | 10.1 |
| ARCH-6 | Ein Musik-Kern für Build und App | 4 |
| ARCH-7 | Dreistufige Sicherung, Wiederherstellung mit Vorab-Sicherung | 8 |
| ARCH-8 | URL als Navigationszustand; eigener kleiner Abfrage-Cache | 11 |
| ARCH-9 | Audio nur lokal: Synthese, Vorausplanung auf der Audio-Uhr, optionale einstimmige Tonhöhenerkennung | 12 |
| ARCH-10 | Lektionen als Markdown mit Direktiven, eigenes kleines Notenformat, Build-Prüfung | 10.2 |
| ARCH-11 | Werkzeugvertrag `Explore` / `Exercise`, nachgeladen | 9.3 |
| ARCH-12 | CSS Modules mit Design-Tokens; Schriften lokal | 3, DESIGN_SYSTEM.md |

Jede Entscheidung bekommt beim Anlegen des Repositorys eine kurze ADR-Datei in `docs/adr/` (Kontext, Entscheidung, Folgen), wie es Brief Regel 12 verlangt.

---

## Quellen zu technischen Angaben

- SQLite-Projekt: *Persistent storage options* (sqlite.org/wasm/doc/trunk/persistence.md), abgerufen 30.11.2026 — OPFS nur in Workern; `opfs-sahpool` ohne COOP/COEP, keine gleichzeitigen Verbindungen, alle großen Browser seit März 2023; Einschränkungen im Inkognito-Modus.
- npm-Verzeichnis (registry.npmjs.org), abgerufen 30.11.2026 — aktuelle Versionen und Lizenzen der Pakete in Abschnitt 3.
- Karplus, K. & Strong, A. (1983). Digital synthesis of plucked-string and drum timbres. *Computer Music Journal* 7(2), 43–55.
- McLeod, P. & Wyvill, G. (2005). A smarter way to find pitch. *Proceedings of the International Computer Music Conference*.
- Wilson, C. (2013). *A Tale of Two Clocks — Scheduling Web Audio with Precision*. HTML5 Rocks / web.dev.
