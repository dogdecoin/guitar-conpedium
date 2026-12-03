# THE GUITAR COMPENDIUM — Datenbankarchitektur (Phase 3)

*Stand: 30. November 2026 · Dokument 4 von 7 · Code und Daten: [`db/`](db/)*

Dieses Dokument beschreibt das Datenmodell, die Migrationen und die Seed-Daten. Normativ sind die SQL-Migrationen in `db/migrations/`; die Feldreferenz in Anhang A ist automatisch aus ihnen erzeugt.

---

## 1. Architekturentscheidungen

| Nr. | Entscheidung | Begründung | Kennz. |
|---|---|---|---|
| DB-1 | **SQLite** als Datenbank, Tabellen im `STRICT`-Modus, Fremdschlüssel aktiv. | Relational, eine Datei, keine Server, ausgereift, in Browser (WebAssembly) und Node gleichermaßen nutzbar. `STRICT` erzwingt Datentypen. | [D] |
| DB-2 | **Zwei getrennte Datenbanken:** `content.sqlite` (Schichten 1 und 2) und `user.sqlite` (Schicht 3). | Setzt das Trennungsprinzip aus Brief Abschnitt 8 technisch durch: Inhalte können vollständig neu gebaut und ausgetauscht werden, ohne den persönlichen Fortschritt zu berühren. Sicherungen betreffen nur die kleine Nutzerdatenbank. | [D] |
| DB-3 | **Stabile Text-IDs** über die Datenbankgrenze (z. B. `akk.sept.bauen`, `ex.gh.akk.durmoll`), keine Fremdschlüssel zwischen den Dateien. | Fremdschlüssel über Dateigrenzen erzwingt SQLite nicht. Stattdessen prüft die Anwendung beim Start und nach jedem Inhaltsupdate auf verwaiste Verweise (`findOrphans`, Abschnitt 6.4). | [D] |
| DB-4 | **Glossar = Begriffskatalog.** Die im Brief vorgeschlagenen `concepts` und `glossary_terms` sind eine Tabelle `glossary_terms`; `concept_relations` verbindet Begriffe. Lernbare Einheiten sind die **Lernziele**, nicht die Begriffe. | Zwei parallele Begriffstabellen hätten dieselben Inhalte doppelt geführt. Die Unterscheidung „Konzept vs. Fertigkeit" liegt auf der Ebene der Lernziele (Typ K vs. F/H/S, Rahmenwerk 2). | [D] |
| DB-5 | **Musikwissen wird berechnet, nicht abgetippt.** Töne, Intervalle, Skalen, Akkorde, Tonarten, leitereigene Akkorde und Griffbrettpositionen entstehen aus wenigen Formeln in `db/src/music/` und werden durch Tests gegen bekannte Werte geprüft. | Brief Regeln 4, 5 und 14. Ein Tippfehler in einer Formel fällt im Test auf; ein Tippfehler in 840 handgeschriebenen Akkordzeilen nicht. | [D] |
| DB-6 | **Übungen sind Generatoren mit Parametern** (`exercises.generator`, `params_json`); feste Fragen nur, wo nötig (`exercise_questions`). | Unbegrenzt neues Material, berechnete und damit korrekte Lösungen (Rahmenwerk 4.2). | [D] |
| DB-7 | **Lehrinhalte stammen aus Markdown.** Die Curriculum-Struktur wird beim Build aus `COMPLETE_CURRICULUM.md` gelesen; in Phase 9 kommen Lektionsdateien hinzu, die `content_blocks` füllen. | Brief: „Do not store the curriculum as one giant hardcoded JavaScript file." Texte bleiben les-, versionier- und überprüfbar. | [D] |
| DB-8 | **Zeitangaben als ISO-8601-Text in UTC**, Datumsangaben als `YYYY-MM-DD`. | Eindeutig, sortierbar, ohne Zeitzonenfehler; Anzeige in Ortszeit übernimmt die Oberfläche. | [D] |
| DB-9 | **Abgeleitete Werte werden gespeichert, Rohdaten aber nie verworfen.** `mastery_records` und `review_items` sind Zwischenergebnisse; `exercise_attempts`, `review_log` und `play_runs` sind die Quelle. | Beherrschungsformel und FSRS-Parameter können sich ändern; dann lässt sich alles aus den Rohdaten neu berechnen. | [D] |

**Laufzeit (Phase 4):** Welche SQLite-Laufzeit die Anwendung nutzt (z. B. WebAssembly-SQLite mit Speicherung im Origin Private File System des Browsers, oder ein kleiner lokaler Node-Server), entscheidet SOFTWARE_ARCHITECTURE.md. Das Schema ist für beide Varianten identisch.

---

## 2. Überblick: Die drei Schichten

```mermaid
erDiagram
  %% Schicht 1: Musikwissen
  notes ||--o{ key_signature_accidentals : ""
  notes ||--o{ keys : "Tonika"
  intervals ||--o{ scale_type_degrees : ""
  intervals ||--o{ chord_type_tones : ""
  scale_types ||--o{ scale_type_degrees : ""
  chord_types ||--o{ chord_type_tones : ""
  keys ||--o{ diatonic_chords : ""
  chord_types ||--o{ diatonic_chords : ""
  harmonic_functions ||--o{ diatonic_chords : ""
  tunings ||--o{ tuning_strings : ""
  tuning_strings ||--o{ fretboard_positions : ""
  chord_types ||--o{ chord_voicings : ""
  chord_progressions ||--o{ chord_progression_steps : ""

  %% Schicht 2: Lehrinhalte
  disciplines ||--o{ modules : ""
  modules ||--o{ lessons : ""
  lessons ||--o{ learning_objectives : ""
  learning_objectives ||--o{ objective_prerequisites : "benötigt"
  learning_objectives ||--o{ exercises : ""
  exercises ||--o{ exercise_questions : ""
  lessons ||--o{ content_blocks : ""
  assessments ||--o{ assessment_objectives : ""
  tools ||--o{ tool_modules : ""
  glossary_terms ||--o{ concept_relations : ""
```

```mermaid
erDiagram
  %% Schicht 3: user.sqlite (Verweise auf Inhalte per Text-ID)
  learning_sessions ||--o{ exercise_attempts : ""
  exercise_attempts ||--o{ mistakes : ""
  review_items ||--o{ review_log : ""
  play_progress ||--o{ play_runs : ""
  assessment_results ||--o{ assessment_objective_results : ""
  compositions ||--o{ composition_versions : ""
  repertoire ||--o{ repertoire_objectives : ""
  learning_goals ||--o{ learning_goal_objectives : ""
  learning_sessions ||--o{ practice_logs : ""
```

---

## 3. Zuordnung der Brief-Entitäten zu Tabellen

| Brief (Abschnitt 8) | Tabelle(n) | Datenbank | Anmerkung |
|---|---|---|---|
| disciplines, modules, lessons | `disciplines`, `modules`, `lessons` | content | aus COMPLETE_CURRICULUM.md |
| learning_objectives | `learning_objectives` | content | semantische IDs |
| concepts, glossary_terms | `glossary_terms` | content | Entscheidung DB-4 |
| concept_relationships | `concept_relations`, `objective_relations` | content | Begriffe bzw. Lernziele |
| prerequisites | `objective_prerequisites` | content | hart/weich, Mindestbeherrschung |
| references, bibliography | `references_bib`, `lesson_references` | content | `references` ist in SQL ein Schlüsselwort |
| notes | `notes`, `pitch_classes` | content | 35 Schreibweisen, 12 Tonhöhenklassen |
| intervals | `intervals` | content | Prime bis Doppeloktave |
| scales | `scale_types`, `scale_type_degrees` | content | Formeln als Intervalle |
| keys | `keys`, `key_signature_accidentals` | content | 30 Tonarten |
| chords, chord_types | `chord_types`, `chord_type_tones` | content | konkrete Akkorde = Grundton × Typ, berechnet |
| chord_voicings | `chord_voicings` | content | geprüfte Griffbilder |
| guitar_tunings | `tunings`, `tuning_strings` | content | 6 Stimmungen |
| fretboard_positions | `fretboard_positions` | content | je Stimmung, Bund 0–22 |
| rhythms | `note_values` | content | inkl. Punktierungen, Triolen, Takadimi |
| time_signatures | `time_signatures` | content | einfach, zusammengesetzt, asymmetrisch |
| harmonic_functions | `harmonic_functions`, `diatonic_chords.function_id` | content | Funktionstheorie (E2) |
| chord_progressions | `chord_progressions`, `chord_progression_steps` | content | in Stufen, getestet |
| musical_forms | `musical_forms` | content | |
| exercises, exercise_questions | `exercises`, `exercise_questions`, `rubrics`, `rubric_criteria`, `exercise_rubrics` | content | Generatoren + feste Fragen + Rubriken |
| assessments | `assessments`, `assessment_objectives` | content | Diagnoseblöcke, Meilensteine |
| exercise_attempts | `exercise_attempts` | user | Rohdaten |
| assessment_results | `assessment_results`, `assessment_objective_results` | user | |
| learning_sessions | `learning_sessions` | user | inkl. Tagesplan als JSON |
| review_schedule | `review_items` + View `review_schedule` | user | FSRS-Zustand |
| mastery_records | `mastery_records` | user | Zustand je Lernziel |
| mistakes | `mistakes` | user | Verwechslungspaare |
| user_profile | `user_profile`, `app_settings` | user | genau eine Profilzeile |
| learning_goals | `learning_goals`, `learning_goal_objectives` | user | |
| practice_logs | `practice_logs` | user | Übungsjournal |
| personal_notes | `personal_notes` | user | an Lektion, Lernziel, Begriff … |
| compositions | `compositions`, `composition_versions` | user | versioniert |
| repertoire | `repertoire`, `repertoire_objectives`, `recordings` | user | |
| bookmarks | `bookmarks` | user | |
| learning_history | `learning_history` | user | Ereignisprotokoll |
| *(zusätzlich)* | `stages`, `strands`, `objective_types`, `tools`, `tool_modules`, `content_blocks`, `default_settings`, `content_meta` | content | |
| *(zusätzlich)* | `play_progress`, `play_runs`, `review_log`, `schema_migrations`, `backups` | user | Tempo-Leitern, FSRS-Protokoll, Migrationen |

---

## 4. Tabellen nach Zweck

Feldlisten, Typen, Schlüssel und Indizes: Anhang A. Hier stehen Zweck, Beziehungen und wichtige Regeln.

### 4.1 Schicht 1 — Musikwissen (`content.sqlite`)

- **`pitch_classes`, `notes`** — Tonhöhenklassen 0–11 und alle 35 Schreibweisen (C𝄫 bis H𝄪). `notes.id` ist eine ASCII-ID (`Fs`, `Bb`), `name_de` die deutsche Form (Fis, B, H), `name_intl` die internationale (F♯, B♭, B). Grundlage für E1.
- **`intervals`** — 52 Intervalle von der reinen Prime bis zur Doppeloktave mit Halbtonzahl, deutschen und englischen Namen, Konsonanzklasse und Umkehrung (Selbstverweis). ID-Schema international: `P5`, `m3`, `A4`, `d5`, `M9`.
- **`scale_types`, `scale_type_degrees`** — 27 Tonleitern als Intervallformeln, mit Familie und Elternskala bei Modi (z. B. `dorian` → `major`, Modus 2). Konkrete Tonleitern werden zur Laufzeit aus Grundton × Formel berechnet.
- **`chord_types`, `chord_type_tones`** — 34 Akkordtypen mit Symbol, Schreibvarianten, Rolle jedes Tons (Grundton, Terz, Quinte, Septime, Option, Alteration) und Weglassbarkeit (z. B. Quinte im maj7). Liefert die acht Dimensionen des Akkordlabors (Brief Modul 10) zusammen mit `diatonic_chords` und `chord_voicings`.
- **`keys`, `key_signature_accidentals`** — 15 Dur- und 15 Molltonarten bis sieben Vorzeichen, mit Paralleltonart und Variante (Selbstverweise; Begriffsfalle relative/parallel ist im Glossar erklärt).
- **`harmonic_functions`** — Funktionssymbole (T, S, D, Tp, Sp, Dp, Tg, Dv, t, s, d, tP, sP, dP, sn, (D)).
- **`diatonic_chords`** — 840 leitereigene Drei- und Septakkorde: jede Tonart × (Dur bzw. natürliches, harmonisches, melodisches Moll) × 7 Stufen × 2 Größen, mit römischer Ziffer und Funktion.
- **`tunings`, `tuning_strings`, `fretboard_positions`** — 6 Stimmungen; jede Griffbrettstelle (Bund 0–22) mit klingender MIDI-Tonhöhe. Saite 1 = hohe E-Saite.
- **`chord_voicings`** — 57 geprüfte Griffbilder: offene Akkorde (absolut) und verschiebbare Formen (relativ zum Grundton-Bund: Barré E/A-Form, Shell, Drop-2, Drop-3, Dreiklang). Jedes Griffbild wird beim Build und im Test gegen den Tonvorrat seines Akkordtyps geprüft.
- **`note_values`, `time_signatures`** — Notenwerte (mit Bruchdauer, Punkt, Triole, Takadimi-Silben) und 11 Taktarten mit Gruppierung.
- **`chord_progressions`, `chord_progression_steps`** — 17 Kadenzen, Progressionen, Sequenzen und Formen in Stufen (inkl. Alteration für ♭VII, ♭II7). Jede wird im Test in C-Dur bzw. a-Moll aufgelöst und mit der erwarteten Akkordfolge verglichen.
- **`musical_forms`** — 14 Formmodelle von Satz und Periode bis Sonatenform.

### 4.2 Schicht 2 — Lehrinhalte (`content.sqlite`)

- **`stages`, `strands`, `objective_types`** — Stufen I–VII, sieben Stränge, sechs Lernzieltypen (mit Kennzeichen, ob FSRS genutzt wird).
- **`disciplines` → `modules` → `lessons` → `learning_objectives`** — Hierarchie aus dem Curriculum. `lessons.stage_max_id` markiert wiederkehrende Lektionen (z. B. Metronompraxis I–V). `learning_objectives.optional_track = 'electric'` markiert den E-Gitarren-Zusatzstrang (Annahme A1).
- **`objective_prerequisites`** — gerichteter, azyklischer Graph mit `strength` hart/weich und `min_mastery` (Standard 0,8). Enthält auch die implizite Reihenfolge innerhalb einer Lektion (Curriculum 0.6).
- **`objective_relations`** — Konzept → zugehörige Fertigkeit (`hears`, `plays`, `applies`) für begründete Empfehlungen (Rahmenwerk 8.3), außerdem `related` für Querverweise.
- **`content_blocks`** — Inhaltsblöcke einer Lektion mit den zehn Pflicht- und sechs optionalen Typen aus Rahmenwerk 3.1. **In Phase 3 noch leer**, weil die Lektionstexte in Phase 9 entstehen.
- **`glossary_terms`, `concept_relations`** — 93 Fachbegriffe mit Definition, englischem Begriff, Disziplin und Einführungslektion; 21 Beziehungen (is_a, contrast, see_also).
- **`references_bib`, `lesson_references`** — 94 Literaturangaben aus Forschungsbericht und Rahmenwerk, mit Prüfstatus (`verified`). Die Zuordnung zu Lektionen (`lesson_references`) folgt mit den Lektionstexten in Phase 9.
- **`tools`, `tool_modules`** — 22 Werkzeuge (18 aus dem Brief, 4 abgeleitet) und ihre Module.
- **`exercises`, `exercise_questions`, `rubrics`, `rubric_criteria`, `exercise_rubrics`** — 52 Übungsdefinitionen, die alle 40 Diagnose-Anker und den Startpfad abdecken; 7 Rubriken für Spiel- und Werkstattaufgaben.
- **`assessments`, `assessment_objectives`** — 8 Diagnoseblöcke mit geordneten Ankerleitern und 7 Meilensteine.
- **`default_settings`** — Startwerte aller Engine-Parameter (Rahmenwerk 13).
- **`content_meta`** — Inhaltsversion, Schema-Version, Build-Zeit, SHA-256 der Quelldateien.

### 4.3 Schicht 3 — Persönlicher Lernstand (`user.sqlite`)

- **`user_profile`** — genau eine Zeile (`CHECK id = 1`) mit Tonnamen-Konvention, Instrumenten, E-Gitarren-Strang, Mikrofon, Zeitbudget, Beginn des Wiedereinstiegs. **`app_settings`** überschreibt `content.default_settings`.
- **`mastery_records`** — Zustand je Lernziel: `unknown`, `reactivatable`, `in_progress`, `mastered`, `endangered`; Beherrschungswert 0–1; `provisional` für aus der Diagnose übernommene Ziele; `source` inkl. `manual_override`.
- **`review_items`, `review_log`, View `review_schedule`** — FSRS-Zustand je Item (Stabilität, Schwierigkeit, Fälligkeit, Wiederholungen, Lapses) und vollständiges Protokoll. Ein Item ist eine Übung mit optional eingeschränktem Bereich (`scope_json`, z. B. nur 5. Saite).
- **`learning_sessions`, `exercise_attempts`, `mistakes`** — Sitzungen mit gespeichertem Tagesplan; jeder Versuch mit erzeugter Aufgabe, erwarteter und gegebener Antwort, Richtigkeit, Antwortzeit und Kontext; Fehler als Verwechslungspaar.
- **`play_progress`, `play_runs`** — Tempo-Leiter und Rotation für Spielziele (Rahmenwerk 6.3), jeder Durchgang mit Tempo, fehlerfrei ja/nein, Rubrik und optionaler Mikrofonauswertung.
- **`assessment_results`, `assessment_objective_results`** — Diagnose- und Meilensteinergebnisse inkl. „Kanntest du das?" (`recognized`).
- **`practice_logs`** — Übungsjournal mit Ziel, Ergebnis, Schwierigkeit, nächstem Schritt, körperlichem Befinden.
- **`personal_notes`, `bookmarks`** — Notizen und Lesezeichen an Lektionen, Lernzielen, Begriffen, Werkzeugen, Kompositionen, Repertoire.
- **`compositions`, `composition_versions`** — Ideenarchiv und Kompositionsnotizbuch, jede Änderung als neue Version mit Inhalt (JSON) und Analyse.
- **`repertoire`, `repertoire_objectives`, `recordings`** — Repertoire mit Status und Tempo, Verknüpfung zu Lernzielen, Verweise auf lokal gespeicherte Aufnahmen.
- **`learning_goals`, `learning_goal_objectives`** — eigene Ziele, optional mit Lernzielen verknüpft.
- **`learning_history`** — Ereignisprotokoll (gemeisterte Lernziele, abgeschlossene Stufen, Sicherungen, Inhaltsupdates).
- **`schema_migrations`, `backups`** — angewendete Migrationen und angelegte Sicherungen.

---

## 5. Generator-Katalog (für Phase 8)

Die Übungen in `exercises` verweisen auf diese Generatoren. Jeder Generator erzeugt aus `params_json` und der Wissensdatenbank eine Aufgabe mit berechneter Lösung.

| Generator | Erzeugt | Wichtige Parameter |
|---|---|---|
| `staff_note_name` | Note im System → Name | `clef`, `range` (wiss. Notation), `accidentals`, `maxAccidental` |
| `note_name_translate` | Tonname deutsch ↔ international | `directions`, `include` |
| `staff_to_fret` | Note → Griffstelle | `tuning`, `frets` bzw. `positions`, `accidentals` |
| `fret_to_note` | Griffstelle → Ton | `tuning`, `strings`, `frets`, `naturalOnly` |
| `note_to_fret` | Ton → Griffstelle(n) | `tuning`, `strings`, `frets`, `spellings` |
| `octave_shapes` | Alle Oktaven eines Tons | `tuning`, `frets` |
| `rhythm_pattern` | Rhythmus lesen und tippen | `meter`, `values` (IDs aus `note_values`), `rests`, `ties`, `syncopation`, `bars`, `bpm` |
| `steady_pulse` | Puls halten | `bpm`, `bars`, `metronome` |
| `chord_diagram_name` | Griffbild → Akkordname | `voicingFamilies`, `options` |
| `chord_symbol_meaning` | Symbol → Akkordtyp | `chordTypes`, `includeAltSymbols`, `slash` |
| `barre_chord_name` | Barré-Form + Bund → Name | `families`, `frets` |
| `interval_semitones` | Intervallname ↔ Halbtöne | `intervals`, `directions` |
| `interval_identify_staff` | Intervall zwischen Noten | `maxGeneric`, `accidentals`, `includeAugDim` |
| `scale_spell`, `scale_structure` | Tonleiter buchstabieren / Bauplan | `scaleTypes`, `tonics`, `ask` |
| `key_signature` | Vorzeichen ↔ Tonart | `modes`, `directions` |
| `mode_characteristic` | Modus als veränderte Dur/Moll-Leiter | `modes` |
| `chord_spell`, `chord_structure` | Akkord buchstabieren / Aufbau | `chordTypes`, `roots` |
| `diatonic_chord_lookup` | Stufe + Tonart → Akkord | `modes`, `size`, `keys` |
| `roman_numeral_analysis` | Progression → Stufen | `length`, `vocabulary`, `inversions` |
| `secondary_dominant` | Zwischendominante bilden | `targets`, `sevenths` |
| `ear_pitch_direction` | Höher/tiefer/gleich | `minSemitones`, `maxSemitones`, `timbres` |
| `ear_interval` | Intervall hören | `intervals` oder `sets`, `direction`, `playback`, `weightByErrors` |
| `ear_chord_quality` | Akkordqualität hören | `chordTypes`, `playback`, `registers`, `inversions` |
| `ear_find_tonic` | Grundton finden | `material`, `modes`, `answer` |
| `ear_scale_degree` | Skalenstufe im Kontext | `context`, `degrees`, `modes`, `keyChange` |
| `ear_progression` | Akkordfolge hören | `vocabulary`, `length`, `startsOnTonic` |
| `chord_change_drill`, `barre_build`, `picking_drill`, `arpeggio_pattern`, `travis_pattern`, `shift_drill` | Spielübungen mit Tempo-Leiter | `startBpm`, `targetBpm` und übungsspezifische Muster |
| `pima_symbols` | PIMA- und Saitenbezeichnungen | `ask` |

---

## 6. Lebenszyklus, Integrität und Sicherung

### 6.1 Inhalte bauen

```
COMPLETE_CURRICULUM.md ─┐
RESEARCH_REPORT.md ─────┤
db/data/glossary.json ──┼──► build-content-db.ts ──► out/content.sqlite ──► dump-seed-sql.ts ──► seed/content_seed.sql
db/data/exercises.ts ───┤         (prüft beim Bau: Griffbilder, Verweise,
db/src/music/*.ts ──────┘          Fremdschlüssel, Diagnose-Anker)
```

- `content.sqlite` wird **immer vollständig neu gebaut** und zur Laufzeit nur gelesen.
- `seed/content_seed.sql` ist dieselbe Datenbank als lesbare INSERT-Anweisungen, für Reviews und Diffs (Wiedereinspielen wurde geprüft).
- `content_meta.content_version` (derzeit 0.1.0) und `source_sha256` identifizieren den Stand.

### 6.2 Nutzerdatenbank migrieren

`migrate-user-db.ts`:

1. Liest die aktuelle Schema-Version aus `schema_migrations`.
2. Gibt es ausstehende Migrationen und eine bestehende Datenbank, wird **vorher eine vollständige Sicherung** per `VACUUM INTO` angelegt (Brief Regel 11) und in `backups` eingetragen.
3. Jede Migration läuft in einer eigenen Transaktion; schlägt sie fehl, wird zurückgerollt und der Sicherungspfad gemeldet.
4. Danach `PRAGMA foreign_key_check`.

Regeln für künftige Migrationen der Nutzerdatenbank (Brief Regel 10):

- Nur **additive** Änderungen ohne Datenverlust, wo immer möglich (neue Tabellen, neue Spalten mit Standardwert).
- Umbenennen oder Entfernen nur mit Datenübernahme in derselben Migration und Test.
- Jede Migration bekommt einen Test, der eine Datenbank im Vorgängerstand mit Beispieldaten migriert und die Daten prüft.

### 6.3 Inhalte aktualisieren, ohne Fortschritt zu verlieren

- Lernziel-IDs sind **stabil**. Wird ein Lernziel umbenannt, bekommt es eine neue ID, und die alte wird in einer Umleitungstabelle geführt (`objective_aliases`, wird bei der ersten Umbenennung eingeführt). Wird es gelöscht, bleiben die Rohdaten in `user.sqlite` erhalten; das Lernziel erscheint nur nicht mehr im Plan.
- Nach jedem Inhaltsupdate: Waisenprüfung (6.4), Ereignis `content_updated` in `learning_history`.

### 6.4 Waisenprüfung

`findOrphans(user, content)` hängt `content.sqlite` an und meldet alle Verweise in `mastery_records`, `review_items`, `exercise_attempts`, `play_progress`, `learning_goal_objectives`, `repertoire_objectives` und `assessment_results`, die im Inhalt nicht existieren. Die Anwendung zeigt sie an, statt still Daten zu verwerfen.

### 6.5 Sicherung und Wiederherstellung

- **Datei-Sicherung:** `VACUUM INTO` erzeugt eine konsistente Kopie von `user.sqlite` (automatisch vor Migrationen, manuell jederzeit, optional regelmäßig).
- **Export für den Menschen:** zusätzlich ein JSON-Export aller Nutzertabellen (Format in Phase 4), damit Daten auch ohne die Anwendung lesbar bleiben.
- **Wiederherstellung:** Vor dem Einspielen wird der aktuelle Stand gesichert (`reason = 'pre_restore'`), dann wird die Sicherung migriert (falls älter) und auf Waisen geprüft.
- Inhalte (`content.sqlite`) müssen nicht gesichert werden; sie sind jederzeit reproduzierbar.

---

## 7. Seed-Daten: Stand und Grenzen

| Bereich | Umfang | Quelle | Prüfung |
|---|---|---|---|
| Töne, Intervalle | 35 Schreibweisen, 52 Intervalle | berechnet | Tests (Namen, Halbtöne, Bestimmung, Umkehrung) |
| Tonleitern | 27 | Formeln | Tests gegen bekannte Tonfolgen, Modi gegen Elternskala |
| Akkordtypen | 34 | Formeln | Tests (z. B. H°7 = H D F As, Es7 = Es G B Des) |
| Tonarten, leitereigene Akkorde | 30 / 840 | berechnet | Vorzeichen gegen Tonleiter, Stufenfolgen C-Dur, Es-Dur, a-Moll |
| Stimmungen, Griffbrett | 6 / 828 Positionen | berechnet | MIDI-Werte der Leersaiten |
| Griffbilder | 57 | kuratiert | jedes Griffbild automatisch gegen Akkordtyp geprüft |
| Progressionen | 17 | kuratiert | Auflösung in C-Dur/a-Moll gegen erwartete Akkorde |
| Taktarten, Notenwerte, Formen | 11 / 12 / 14 | kuratiert | Durchsicht |
| Curriculum | 9 / 35 / 295 / 397 | COMPLETE_CURRICULUM.md | Zählung, Zyklenfreiheit, Stufenkonsistenz, Fremdschlüssel |
| Voraussetzungen | 382 | Curriculum + implizite Lektionsreihenfolge | dto. |
| Glossar | 93 Begriffe, 21 Beziehungen | redaktionell | Durchsicht |
| Literatur | 94 | Forschungsbericht, Rahmenwerk | Prüfstatus übernommen (✔/○) |
| Übungen | 52 + 4 feste Fragen + 7 Rubriken | redaktionell | jeder Diagnose-Anker hat eine Übung |
| Diagnose / Meilensteine | 8 Blöcke (40 Anker) / 7 | Curriculum Anhang B, C | Verweise geprüft |

**Noch nicht befüllt (bewusst, keine Platzhalter):** `content_blocks` (Lektionstexte, Phase 9), `lesson_references` (mit den Lektionstexten), Übungen für Lernziele außerhalb von Diagnose und Startpfad (wachsen mit Phase 9). Die Anwendung muss mit diesen Lücken umgehen können: Lektionen ohne Text zeigen Lernziele, Voraussetzungen und verfügbare Werkzeuge.

**Hinweis zum Glossar und zu Beschreibungen:** Musikalische Fakten in Formeln und Tabellen sind getestet. Die Beschreibungstexte (Glossar, Skalen-, Akkord- und Formbeschreibungen) sind redaktionell geschrieben und nicht automatisch prüfbar; sie sollten bei der Lektionsarbeit in Phase 9 gegengelesen werden.

---

## 8. Benutzung

Voraussetzung: Node.js ≥ 22.18 (nutzt das eingebaute `node:sqlite` und direkte TypeScript-Ausführung; **keine npm-Abhängigkeiten**).

```bash
cd db
npm run build:content    # baut out/content.sqlite und seed/content_seed.sql
npm run migrate:user     # legt out/user.sqlite an bzw. migriert sie (mit Sicherung)
npm test                 # 15 Tests: Musiktheorie, Curriculum-Integrität, Seed-Daten
```

Verzeichnis:

```
db/
├─ migrations/content/0001_init.sql   Schema content.sqlite
├─ migrations/user/0001_init.sql      Schema user.sqlite
├─ src/music/                         Musiktheorie-Kern (wird von der App wiederverwendet)
│   ├─ core.ts        Tonnamen, Intervalle, Transposition
│   ├─ catalog.ts     Tonleitern, Akkordtypen
│   ├─ keys.ts        Tonarten, leitereigene Akkorde, Funktionen
│   ├─ guitar.ts      Stimmungen, Griffbilder, Griffbildprüfung
│   ├─ harmony.ts     Funktionen, Progressionen
│   └─ rhythm.ts      Notenwerte, Taktarten, Formen
├─ src/seed/
│   ├─ build-content-db.ts   Baut content.sqlite
│   ├─ migrate-user-db.ts    Migriert user.sqlite, Sicherung, Waisenprüfung
│   └─ dump-seed-sql.ts      SQL-Dump der Seed-Daten
├─ data/glossary.json, data/exercises.ts
├─ tests/music.test.ts, tests/content.test.ts
├─ out/content.sqlite                 gebaute Inhaltsdatenbank
└─ seed/content_seed.sql              Seed-Daten als SQL
```

---

## Anhang A — Feldreferenz (automatisch erzeugt)

Erzeugt aus den Migrationen mit `PRAGMA table_info`, `foreign_key_list` und `index_list`. Die genauen `CHECK`-Bedingungen stehen in den Migrationsdateien.

### content.sqlite

#### `content_meta`

| Feld | Typ | Null | Schlüssel / Verweis |
|---|---|---|---|
| key | TEXT | nein | PK |
| value | TEXT | nein |  |

#### `pitch_classes`

| Feld | Typ | Null | Schlüssel / Verweis |
|---|---|---|---|
| pc | INTEGER | nein | PK |

1 CHECK-Bedingung(en), siehe Migration

#### `notes`

| Feld | Typ | Null | Schlüssel / Verweis |
|---|---|---|---|
| id | TEXT | nein | PK |
| letter | TEXT | nein |  |
| letter_index | INTEGER | nein |  |
| accidental | INTEGER | nein |  |
| pc | INTEGER | nein | → pitch_classes.pc |
| name_de | TEXT | nein |  |
| name_intl | TEXT | nein |  |

Indizes/Unique: (pc); UNIQUE (letter, accidental) · 3 CHECK-Bedingung(en), siehe Migration

#### `intervals`

| Feld | Typ | Null | Schlüssel / Verweis |
|---|---|---|---|
| id | TEXT | nein | PK |
| generic | INTEGER | nein |  |
| quality | TEXT | nein |  |
| semitones | INTEGER | nein |  |
| short_de | TEXT | nein |  |
| name_de | TEXT | nein |  |
| name_en | TEXT | nein |  |
| consonance | TEXT | ja |  |
| inversion_id | TEXT | ja | → intervals.id |
| is_compound | INTEGER | nein |  |

Indizes/Unique: (semitones); UNIQUE (generic, quality) · 5 CHECK-Bedingung(en), siehe Migration

#### `scale_types`

| Feld | Typ | Null | Schlüssel / Verweis |
|---|---|---|---|
| id | TEXT | nein | PK |
| name_de | TEXT | nein |  |
| name_en | TEXT | nein |  |
| family | TEXT | nein |  |
| parent_scale_id | TEXT | ja | → scale_types.id |
| mode_number | INTEGER | ja |  |
| note_count | INTEGER | nein |  |
| description_de | TEXT | nein |  |
| sort_order | INTEGER | nein |  |

1 CHECK-Bedingung(en), siehe Migration

#### `scale_type_degrees`

| Feld | Typ | Null | Schlüssel / Verweis |
|---|---|---|---|
| scale_type_id | TEXT | nein | PK (zusammengesetzt), → scale_types.id |
| degree | INTEGER | nein | PK (zusammengesetzt) |
| interval_id | TEXT | nein | → intervals.id |

1 CHECK-Bedingung(en), siehe Migration

#### `chord_types`

| Feld | Typ | Null | Schlüssel / Verweis |
|---|---|---|---|
| id | TEXT | nein | PK |
| symbol | TEXT | nein |  |
| alt_symbols | TEXT | nein |  |
| name_de | TEXT | nein |  |
| name_en | TEXT | nein |  |
| category | TEXT | nein |  |
| description_de | TEXT | nein |  |
| sort_order | INTEGER | nein |  |

1 CHECK-Bedingung(en), siehe Migration

#### `chord_type_tones`

| Feld | Typ | Null | Schlüssel / Verweis |
|---|---|---|---|
| chord_type_id | TEXT | nein | PK (zusammengesetzt), → chord_types.id |
| position | INTEGER | nein | PK (zusammengesetzt) |
| interval_id | TEXT | nein | → intervals.id |
| role | TEXT | nein |  |
| omissible | INTEGER | nein |  |

2 CHECK-Bedingung(en), siehe Migration

#### `keys`

| Feld | Typ | Null | Schlüssel / Verweis |
|---|---|---|---|
| id | TEXT | nein | PK |
| tonic_note_id | TEXT | nein | → notes.id |
| mode | TEXT | nein |  |
| name_de | TEXT | nein |  |
| name_intl | TEXT | nein |  |
| fifths | INTEGER | nein |  |
| relative_key_id | TEXT | ja | → keys.id |
| variant_key_id | TEXT | ja | → keys.id |

Indizes/Unique: UNIQUE (tonic_note_id, mode) · 2 CHECK-Bedingung(en), siehe Migration

#### `key_signature_accidentals`

| Feld | Typ | Null | Schlüssel / Verweis |
|---|---|---|---|
| key_id | TEXT | nein | PK (zusammengesetzt), → keys.id |
| position | INTEGER | nein | PK (zusammengesetzt) |
| note_id | TEXT | nein | → notes.id |

1 CHECK-Bedingung(en), siehe Migration

#### `harmonic_functions`

| Feld | Typ | Null | Schlüssel / Verweis |
|---|---|---|---|
| id | TEXT | nein | PK |
| group_id | TEXT | nein |  |
| name_de | TEXT | nein |  |
| name_en | TEXT | nein |  |
| description_de | TEXT | nein |  |

1 CHECK-Bedingung(en), siehe Migration

#### `diatonic_chords`

| Feld | Typ | Null | Schlüssel / Verweis |
|---|---|---|---|
| key_id | TEXT | nein | PK (zusammengesetzt), → keys.id |
| scale_type_id | TEXT | nein | PK (zusammengesetzt), → scale_types.id |
| degree | INTEGER | nein | PK (zusammengesetzt) |
| size | INTEGER | nein | PK (zusammengesetzt) |
| root_note_id | TEXT | nein | → notes.id |
| chord_type_id | TEXT | nein | → chord_types.id |
| roman | TEXT | nein |  |
| function_id | TEXT | ja | → harmonic_functions.id |

2 CHECK-Bedingung(en), siehe Migration

#### `tunings`

| Feld | Typ | Null | Schlüssel / Verweis |
|---|---|---|---|
| id | TEXT | nein | PK |
| name_de | TEXT | nein |  |
| name_en | TEXT | nein |  |
| description_de | TEXT | nein |  |
| sort_order | INTEGER | nein |  |

#### `tuning_strings`

| Feld | Typ | Null | Schlüssel / Verweis |
|---|---|---|---|
| tuning_id | TEXT | nein | PK (zusammengesetzt), → tunings.id |
| string_no | INTEGER | nein | PK (zusammengesetzt) |
| note_id | TEXT | nein | → notes.id |
| octave | INTEGER | nein |  |
| midi | INTEGER | nein |  |

2 CHECK-Bedingung(en), siehe Migration

#### `fretboard_positions`

| Feld | Typ | Null | Schlüssel / Verweis |
|---|---|---|---|
| tuning_id | TEXT | nein | PK (zusammengesetzt), → tuning_strings.tuning_id, → tunings.id |
| string_no | INTEGER | nein | PK (zusammengesetzt), → tuning_strings.string_no |
| fret | INTEGER | nein | PK (zusammengesetzt) |
| midi | INTEGER | nein |  |
| pc | INTEGER | nein | → pitch_classes.pc |

Indizes/Unique: (tuning_id, midi); (tuning_id, pc) · 3 CHECK-Bedingung(en), siehe Migration

#### `chord_voicings`

| Feld | Typ | Null | Schlüssel / Verweis |
|---|---|---|---|
| id | TEXT | nein | PK |
| tuning_id | TEXT | nein | → tunings.id |
| chord_type_id | TEXT | nein | → chord_types.id |
| root_note_id | TEXT | ja | → notes.id |
| movable | INTEGER | nein |  |
| root_string_no | INTEGER | ja |  |
| frets | TEXT | nein |  |
| fingers | TEXT | ja |  |
| barre_fret | INTEGER | ja |  |
| family | TEXT | nein |  |
| inversion | INTEGER | nein |  |
| name_de | TEXT | nein |  |
| notes_de | TEXT | nein |  |

Indizes/Unique: (chord_type_id) · 5 CHECK-Bedingung(en), siehe Migration

#### `note_values`

| Feld | Typ | Null | Schlüssel / Verweis |
|---|---|---|---|
| id | TEXT | nein | PK |
| name_de | TEXT | nein |  |
| name_en | TEXT | nein |  |
| num | INTEGER | nein |  |
| den | INTEGER | nein |  |
| dots | INTEGER | nein |  |
| tuplet | TEXT | ja |  |
| takadimi | TEXT | ja |  |
| sort_order | INTEGER | nein |  |

#### `time_signatures`

| Feld | Typ | Null | Schlüssel / Verweis |
|---|---|---|---|
| id | TEXT | nein | PK |
| numerator | INTEGER | nein |  |
| denominator | INTEGER | nein |  |
| meter_type | TEXT | nein |  |
| beats | INTEGER | nein |  |
| beat_unit_id | TEXT | nein | → note_values.id |
| grouping | TEXT | nein |  |
| description_de | TEXT | nein |  |

2 CHECK-Bedingung(en), siehe Migration

#### `chord_progressions`

| Feld | Typ | Null | Schlüssel / Verweis |
|---|---|---|---|
| id | TEXT | nein | PK |
| name_de | TEXT | nein |  |
| name_en | TEXT | nein |  |
| mode | TEXT | nein |  |
| category | TEXT | nein |  |
| description_de | TEXT | nein |  |
| sort_order | INTEGER | nein |  |

2 CHECK-Bedingung(en), siehe Migration

#### `chord_progression_steps`

| Feld | Typ | Null | Schlüssel / Verweis |
|---|---|---|---|
| progression_id | TEXT | nein | PK (zusammengesetzt), → chord_progressions.id |
| position | INTEGER | nein | PK (zusammengesetzt) |
| roman | TEXT | nein |  |
| degree | INTEGER | nein |  |
| alteration | INTEGER | nein |  |
| chord_type_id | TEXT | nein | → chord_types.id |
| inversion | INTEGER | nein |  |
| bars | REAL | nein |  |
| function_id | TEXT | ja | → harmonic_functions.id |

3 CHECK-Bedingung(en), siehe Migration

#### `musical_forms`

| Feld | Typ | Null | Schlüssel / Verweis |
|---|---|---|---|
| id | TEXT | nein | PK |
| name_de | TEXT | nein |  |
| name_en | TEXT | nein |  |
| scheme | TEXT | nein |  |
| typical_bars | TEXT | ja |  |
| era_context | TEXT | nein |  |
| description_de | TEXT | nein |  |
| sort_order | INTEGER | nein |  |

#### `stages`

| Feld | Typ | Null | Schlüssel / Verweis |
|---|---|---|---|
| id | INTEGER | nein | PK |
| roman | TEXT | nein |  |
| name_de | TEXT | nein |  |
| description_de | TEXT | nein |  |

Indizes/Unique: UNIQUE (roman) · 1 CHECK-Bedingung(en), siehe Migration

#### `strands`

| Feld | Typ | Null | Schlüssel / Verweis |
|---|---|---|---|
| id | TEXT | nein | PK |
| name_de | TEXT | nein |  |
| name_en | TEXT | nein |  |

#### `objective_types`

| Feld | Typ | Null | Schlüssel / Verweis |
|---|---|---|---|
| id | TEXT | nein | PK |
| name_de | TEXT | nein |  |
| measured_by_de | TEXT | nein |  |
| uses_fsrs | INTEGER | nein |  |

1 CHECK-Bedingung(en), siehe Migration

#### `disciplines`

| Feld | Typ | Null | Schlüssel / Verweis |
|---|---|---|---|
| id | TEXT | nein | PK |
| roman | TEXT | nein |  |
| title_de | TEXT | nein |  |
| goal_de | TEXT | nein |  |
| sort_order | INTEGER | nein |  |

Indizes/Unique: UNIQUE (roman)

#### `modules`

| Feld | Typ | Null | Schlüssel / Verweis |
|---|---|---|---|
| id | TEXT | nein | PK |
| discipline_id | TEXT | nein | → disciplines.id |
| number | INTEGER | nein |  |
| title_de | TEXT | nein |  |
| title_en | TEXT | ja |  |
| meta_de | TEXT | nein |  |
| references_de | TEXT | nein |  |
| intro_de | TEXT | nein |  |
| sort_order | INTEGER | nein |  |

Indizes/Unique: (discipline_id); UNIQUE (number)

#### `lessons`

| Feld | Typ | Null | Schlüssel / Verweis |
|---|---|---|---|
| id | TEXT | nein | PK |
| module_id | TEXT | nein | → modules.id |
| number | INTEGER | nein |  |
| title_de | TEXT | nein |  |
| stage_id | INTEGER | nein | → stages.id |
| stage_max_id | INTEGER | ja | → stages.id |
| strands | TEXT | nein |  |
| tools_de | TEXT | nein |  |
| content_version | INTEGER | nein |  |
| sort_order | INTEGER | nein |  |

Indizes/Unique: (stage_id); (module_id); UNIQUE (module_id, number)

#### `learning_objectives`

| Feld | Typ | Null | Schlüssel / Verweis |
|---|---|---|---|
| id | TEXT | nein | PK |
| lesson_id | TEXT | nein | → lessons.id |
| type_id | TEXT | nein | → objective_types.id |
| strand_id | TEXT | nein | → strands.id |
| stage_id | INTEGER | nein | → stages.id |
| text_de | TEXT | nein |  |
| optional_track | TEXT | ja |  |
| sort_order | INTEGER | nein |  |

Indizes/Unique: (stage_id, strand_id); (lesson_id)

#### `objective_prerequisites`

| Feld | Typ | Null | Schlüssel / Verweis |
|---|---|---|---|
| objective_id | TEXT | nein | PK (zusammengesetzt), → learning_objectives.id |
| requires_id | TEXT | nein | PK (zusammengesetzt), → learning_objectives.id |
| strength | TEXT | nein |  |
| min_mastery | REAL | nein |  |

Indizes/Unique: (requires_id) · 3 CHECK-Bedingung(en), siehe Migration

#### `objective_relations`

| Feld | Typ | Null | Schlüssel / Verweis |
|---|---|---|---|
| from_id | TEXT | nein | PK (zusammengesetzt), → learning_objectives.id |
| to_id | TEXT | nein | PK (zusammengesetzt), → learning_objectives.id |
| relation | TEXT | nein | PK (zusammengesetzt) |

1 CHECK-Bedingung(en), siehe Migration

#### `content_blocks`

| Feld | Typ | Null | Schlüssel / Verweis |
|---|---|---|---|
| id | INTEGER | nein | PK |
| lesson_id | TEXT | nein | → lessons.id |
| position | INTEGER | nein |  |
| kind | TEXT | nein |  |
| body_md | TEXT | nein |  |
| payload_json | TEXT | ja |  |

Indizes/Unique: UNIQUE (lesson_id, position) · 1 CHECK-Bedingung(en), siehe Migration

#### `glossary_terms`

| Feld | Typ | Null | Schlüssel / Verweis |
|---|---|---|---|
| id | TEXT | nein | PK |
| term_de | TEXT | nein |  |
| term_en | TEXT | ja |  |
| definition_de | TEXT | nein |  |
| discipline_id | TEXT | ja | → disciplines.id |
| lesson_id | TEXT | ja | → lessons.id |
| sort_key | TEXT | nein |  |

Indizes/Unique: (sort_key)

#### `concept_relations`

| Feld | Typ | Null | Schlüssel / Verweis |
|---|---|---|---|
| from_term_id | TEXT | nein | PK (zusammengesetzt), → glossary_terms.id |
| to_term_id | TEXT | nein | PK (zusammengesetzt), → glossary_terms.id |
| relation | TEXT | nein | PK (zusammengesetzt) |

1 CHECK-Bedingung(en), siehe Migration

#### `references_bib`

| Feld | Typ | Null | Schlüssel / Verweis |
|---|---|---|---|
| id | TEXT | nein | PK |
| category | TEXT | nein |  |
| citation | TEXT | nein |  |
| year | INTEGER | ja |  |
| verified | INTEGER | nein |  |
| url | TEXT | ja |  |
| sort_key | TEXT | nein |  |

1 CHECK-Bedingung(en), siehe Migration

#### `lesson_references`

| Feld | Typ | Null | Schlüssel / Verweis |
|---|---|---|---|
| lesson_id | TEXT | nein | PK (zusammengesetzt), → lessons.id |
| reference_id | TEXT | nein | PK (zusammengesetzt), → references_bib.id |
| locator | TEXT | ja |  |

#### `tools`

| Feld | Typ | Null | Schlüssel / Verweis |
|---|---|---|---|
| id | TEXT | nein | PK |
| number | INTEGER | ja |  |
| name_de | TEXT | nein |  |
| description_de | TEXT | nein |  |

#### `tool_modules`

| Feld | Typ | Null | Schlüssel / Verweis |
|---|---|---|---|
| tool_id | TEXT | nein | PK (zusammengesetzt), → tools.id |
| module_id | TEXT | nein | PK (zusammengesetzt), → modules.id |
| primary_use | INTEGER | nein |  |

1 CHECK-Bedingung(en), siehe Migration

#### `exercises`

| Feld | Typ | Null | Schlüssel / Verweis |
|---|---|---|---|
| id | TEXT | nein | PK |
| objective_id | TEXT | nein | → learning_objectives.id |
| format | TEXT | nein |  |
| generator | TEXT | ja |  |
| params_json | TEXT | nein |  |
| title_de | TEXT | nein |  |
| instructions_de | TEXT | nein |  |
| difficulty | INTEGER | nein |  |
| time_target_ms | INTEGER | ja |  |
| is_review_item | INTEGER | nein |  |

Indizes/Unique: (objective_id) · 3 CHECK-Bedingung(en), siehe Migration

#### `exercise_questions`

| Feld | Typ | Null | Schlüssel / Verweis |
|---|---|---|---|
| id | TEXT | nein | PK |
| exercise_id | TEXT | nein | → exercises.id |
| position | INTEGER | nein |  |
| prompt_de | TEXT | nein |  |
| payload_json | TEXT | ja |  |
| answer_json | TEXT | nein |  |
| explanation_de | TEXT | ja |  |

Indizes/Unique: UNIQUE (exercise_id, position)

#### `rubrics`

| Feld | Typ | Null | Schlüssel / Verweis |
|---|---|---|---|
| id | TEXT | nein | PK |
| title_de | TEXT | nein |  |

#### `rubric_criteria`

| Feld | Typ | Null | Schlüssel / Verweis |
|---|---|---|---|
| rubric_id | TEXT | nein | PK (zusammengesetzt), → rubrics.id |
| position | INTEGER | nein | PK (zusammengesetzt) |
| text_de | TEXT | nein |  |

#### `exercise_rubrics`

| Feld | Typ | Null | Schlüssel / Verweis |
|---|---|---|---|
| exercise_id | TEXT | nein | PK (zusammengesetzt), → exercises.id |
| rubric_id | TEXT | nein | PK (zusammengesetzt), → rubrics.id |

#### `assessments`

| Feld | Typ | Null | Schlüssel / Verweis |
|---|---|---|---|
| id | TEXT | nein | PK |
| kind | TEXT | nein |  |
| title_de | TEXT | nein |  |
| stage_id | INTEGER | ja | → stages.id |
| lesson_id | TEXT | ja | → lessons.id |
| duration_min | INTEGER | ja |  |
| format_de | TEXT | nein |  |
| description_de | TEXT | nein |  |
| sort_order | INTEGER | nein |  |

1 CHECK-Bedingung(en), siehe Migration

#### `assessment_objectives`

| Feld | Typ | Null | Schlüssel / Verweis |
|---|---|---|---|
| assessment_id | TEXT | nein | PK (zusammengesetzt), → assessments.id |
| position | INTEGER | nein | PK (zusammengesetzt) |
| objective_id | TEXT | nein | → learning_objectives.id |

#### `default_settings`

| Feld | Typ | Null | Schlüssel / Verweis |
|---|---|---|---|
| key | TEXT | nein | PK |
| value_json | TEXT | nein |  |
| description_de | TEXT | nein |  |

### user.sqlite

#### `schema_migrations`

| Feld | Typ | Null | Schlüssel / Verweis |
|---|---|---|---|
| version | INTEGER | nein | PK |
| name | TEXT | nein |  |
| applied_at | TEXT | nein |  |

#### `backups`

| Feld | Typ | Null | Schlüssel / Verweis |
|---|---|---|---|
| id | INTEGER | nein | PK |
| created_at | TEXT | nein |  |
| reason | TEXT | nein |  |
| schema_version | INTEGER | nein |  |
| content_version | TEXT | ja |  |
| location | TEXT | nein |  |
| size_bytes | INTEGER | ja |  |

1 CHECK-Bedingung(en), siehe Migration

#### `user_profile`

| Feld | Typ | Null | Schlüssel / Verweis |
|---|---|---|---|
| id | INTEGER | nein | PK |
| display_name | TEXT | ja |  |
| note_naming | TEXT | nein |  |
| instruments | TEXT | nein |  |
| electric_track | INTEGER | nein |  |
| microphone_enabled | INTEGER | nein |  |
| daily_minutes | INTEGER | nein |  |
| practice_days_per_week | INTEGER | nein |  |
| reentry_started_at | TEXT | ja |  |
| created_at | TEXT | nein |  |
| updated_at | TEXT | nein |  |

6 CHECK-Bedingung(en), siehe Migration

#### `app_settings`

| Feld | Typ | Null | Schlüssel / Verweis |
|---|---|---|---|
| key | TEXT | nein | PK |
| value_json | TEXT | nein |  |
| updated_at | TEXT | nein |  |

#### `learning_goals`

| Feld | Typ | Null | Schlüssel / Verweis |
|---|---|---|---|
| id | INTEGER | nein | PK |
| title | TEXT | nein |  |
| description | TEXT | nein |  |
| target_date | TEXT | ja |  |
| status | TEXT | nein |  |
| created_at | TEXT | nein |  |
| updated_at | TEXT | nein |  |

1 CHECK-Bedingung(en), siehe Migration

#### `learning_goal_objectives`

| Feld | Typ | Null | Schlüssel / Verweis |
|---|---|---|---|
| goal_id | INTEGER | nein | PK (zusammengesetzt), → learning_goals.id |
| objective_id | TEXT | nein | PK (zusammengesetzt) |

#### `mastery_records`

| Feld | Typ | Null | Schlüssel / Verweis |
|---|---|---|---|
| objective_id | TEXT | nein | PK |
| status | TEXT | nein |  |
| mastery | REAL | nein |  |
| provisional | INTEGER | nein |  |
| criterion_met_at | TEXT | ja |  |
| criterion_days | INTEGER | nein |  |
| last_assessed_at | TEXT | ja |  |
| source | TEXT | nein |  |
| updated_at | TEXT | nein |  |

Indizes/Unique: (status) · 4 CHECK-Bedingung(en), siehe Migration

#### `review_items`

| Feld | Typ | Null | Schlüssel / Verweis |
|---|---|---|---|
| id | INTEGER | nein | PK |
| objective_id | TEXT | nein |  |
| exercise_id | TEXT | nein |  |
| scope_json | TEXT | nein |  |
| state | TEXT | nein |  |
| stability | REAL | ja |  |
| difficulty | REAL | ja |  |
| due_at | TEXT | nein |  |
| last_review_at | TEXT | ja |  |
| reps | INTEGER | nein |  |
| lapses | INTEGER | nein |  |
| suspended | INTEGER | nein |  |
| created_at | TEXT | nein |  |

Indizes/Unique: (objective_id); (suspended, due_at); UNIQUE (exercise_id, scope_json) · 2 CHECK-Bedingung(en), siehe Migration

#### `review_log`

| Feld | Typ | Null | Schlüssel / Verweis |
|---|---|---|---|
| id | INTEGER | nein | PK |
| review_item_id | INTEGER | nein | → review_items.id |
| attempt_id | INTEGER | ja | → exercise_attempts.id |
| rating | INTEGER | nein |  |
| state_before | TEXT | nein |  |
| stability_before | REAL | ja |  |
| difficulty_before | REAL | ja |  |
| elapsed_days | REAL | ja |  |
| scheduled_days | REAL | ja |  |
| reviewed_at | TEXT | nein |  |

Indizes/Unique: (review_item_id, reviewed_at) · 1 CHECK-Bedingung(en), siehe Migration

#### `learning_sessions`

| Feld | Typ | Null | Schlüssel / Verweis |
|---|---|---|---|
| id | INTEGER | nein | PK |
| started_at | TEXT | nein |  |
| ended_at | TEXT | ja |  |
| planned_minutes | INTEGER | ja |  |
| plan_json | TEXT | ja |  |
| kind | TEXT | nein |  |

Indizes/Unique: (started_at) · 1 CHECK-Bedingung(en), siehe Migration

#### `exercise_attempts`

| Feld | Typ | Null | Schlüssel / Verweis |
|---|---|---|---|
| id | INTEGER | nein | PK |
| session_id | INTEGER | ja | → learning_sessions.id |
| exercise_id | TEXT | nein |  |
| objective_id | TEXT | nein |  |
| question_id | TEXT | ja |  |
| item_json | TEXT | nein |  |
| expected_json | TEXT | nein |  |
| given_json | TEXT | ja |  |
| correct | INTEGER | ja |  |
| score | REAL | ja |  |
| response_ms | INTEGER | ja |  |
| attempt_no | INTEGER | nein |  |
| context | TEXT | nein |  |
| created_at | TEXT | nein |  |

Indizes/Unique: (session_id); (objective_id, created_at) · 4 CHECK-Bedingung(en), siehe Migration

#### `mistakes`

| Feld | Typ | Null | Schlüssel / Verweis |
|---|---|---|---|
| id | INTEGER | nein | PK |
| attempt_id | INTEGER | nein | → exercise_attempts.id |
| objective_id | TEXT | nein |  |
| expected_category | TEXT | ja |  |
| given_category | TEXT | ja |  |
| created_at | TEXT | nein |  |

Indizes/Unique: (objective_id, expected_category, given_category)

#### `play_progress`

| Feld | Typ | Null | Schlüssel / Verweis |
|---|---|---|---|
| objective_id | TEXT | nein | PK |
| exercise_id | TEXT | ja |  |
| start_bpm | INTEGER | nein |  |
| current_bpm | INTEGER | nein |  |
| target_bpm | INTEGER | nein |  |
| clean_runs | INTEGER | nein |  |
| target_reached_days | INTEGER | nein |  |
| in_rotation | INTEGER | nein |  |
| maintenance_due_at | TEXT | ja |  |
| maintenance_step | INTEGER | nein |  |
| last_practiced_at | TEXT | ja |  |
| updated_at | TEXT | nein |  |

2 CHECK-Bedingung(en), siehe Migration

#### `play_runs`

| Feld | Typ | Null | Schlüssel / Verweis |
|---|---|---|---|
| id | INTEGER | nein | PK |
| objective_id | TEXT | nein | → play_progress.objective_id |
| session_id | INTEGER | ja | → learning_sessions.id |
| bpm | INTEGER | nein |  |
| clean | INTEGER | nein |  |
| rubric_json | TEXT | ja |  |
| mic_json | TEXT | ja |  |
| created_at | TEXT | nein |  |

Indizes/Unique: (objective_id, created_at) · 1 CHECK-Bedingung(en), siehe Migration

#### `assessment_results`

| Feld | Typ | Null | Schlüssel / Verweis |
|---|---|---|---|
| id | INTEGER | nein | PK |
| assessment_id | TEXT | nein |  |
| started_at | TEXT | nein |  |
| finished_at | TEXT | ja |  |
| result_json | TEXT | ja |  |
| notes | TEXT | ja |  |

Indizes/Unique: (assessment_id, started_at)

#### `assessment_objective_results`

| Feld | Typ | Null | Schlüssel / Verweis |
|---|---|---|---|
| result_id | INTEGER | nein | PK (zusammengesetzt), → assessment_results.id |
| objective_id | TEXT | nein | PK (zusammengesetzt) |
| items_total | INTEGER | nein |  |
| items_correct | INTEGER | nein |  |
| recognized | INTEGER | ja |  |
| outcome | TEXT | nein |  |

2 CHECK-Bedingung(en), siehe Migration

#### `practice_logs`

| Feld | Typ | Null | Schlüssel / Verweis |
|---|---|---|---|
| id | INTEGER | nein | PK |
| session_id | INTEGER | ja | → learning_sessions.id |
| log_date | TEXT | nein |  |
| minutes | INTEGER | ja |  |
| goal | TEXT | ja |  |
| achieved | TEXT | ja |  |
| difficulty | TEXT | ja |  |
| next_step | TEXT | ja |  |
| body_state | TEXT | ja |  |
| objective_id | TEXT | ja |  |
| created_at | TEXT | nein |  |
| updated_at | TEXT | nein |  |

Indizes/Unique: (log_date) · 2 CHECK-Bedingung(en), siehe Migration

#### `personal_notes`

| Feld | Typ | Null | Schlüssel / Verweis |
|---|---|---|---|
| id | INTEGER | nein | PK |
| target_type | TEXT | nein |  |
| target_id | TEXT | ja |  |
| body_md | TEXT | nein |  |
| created_at | TEXT | nein |  |
| updated_at | TEXT | nein |  |

Indizes/Unique: (target_type, target_id) · 1 CHECK-Bedingung(en), siehe Migration

#### `compositions`

| Feld | Typ | Null | Schlüssel / Verweis |
|---|---|---|---|
| id | INTEGER | nein | PK |
| title | TEXT | nein |  |
| kind | TEXT | nein |  |
| key_id | TEXT | ja |  |
| time_signature_id | TEXT | ja |  |
| tempo_bpm | INTEGER | ja |  |
| tags | TEXT | nein |  |
| objective_id | TEXT | ja |  |
| created_at | TEXT | nein |  |
| updated_at | TEXT | nein |  |

1 CHECK-Bedingung(en), siehe Migration

#### `composition_versions`

| Feld | Typ | Null | Schlüssel / Verweis |
|---|---|---|---|
| id | INTEGER | nein | PK |
| composition_id | INTEGER | nein | → compositions.id |
| version_no | INTEGER | nein |  |
| content_json | TEXT | nein |  |
| analysis_json | TEXT | ja |  |
| created_at | TEXT | nein |  |

Indizes/Unique: UNIQUE (composition_id, version_no)

#### `repertoire`

| Feld | Typ | Null | Schlüssel / Verweis |
|---|---|---|---|
| id | INTEGER | nein | PK |
| title | TEXT | nein |  |
| composer | TEXT | ja |  |
| arranger | TEXT | ja |  |
| style | TEXT | ja |  |
| difficulty | TEXT | ja |  |
| status | TEXT | nein |  |
| source | TEXT | ja |  |
| current_bpm | INTEGER | ja |  |
| target_bpm | INTEGER | ja |  |
| stage_id | INTEGER | ja |  |
| last_played_at | TEXT | ja |  |
| notes_md | TEXT | nein |  |
| created_at | TEXT | nein |  |
| updated_at | TEXT | nein |  |

1 CHECK-Bedingung(en), siehe Migration

#### `repertoire_objectives`

| Feld | Typ | Null | Schlüssel / Verweis |
|---|---|---|---|
| repertoire_id | INTEGER | nein | PK (zusammengesetzt), → repertoire.id |
| objective_id | TEXT | nein | PK (zusammengesetzt) |

#### `recordings`

| Feld | Typ | Null | Schlüssel / Verweis |
|---|---|---|---|
| id | INTEGER | nein | PK |
| owner_type | TEXT | nein |  |
| owner_id | INTEGER | nein |  |
| blob_ref | TEXT | nein |  |
| duration_s | REAL | ja |  |
| created_at | TEXT | nein |  |

1 CHECK-Bedingung(en), siehe Migration

#### `bookmarks`

| Feld | Typ | Null | Schlüssel / Verweis |
|---|---|---|---|
| id | INTEGER | nein | PK |
| target_type | TEXT | nein |  |
| target_id | TEXT | nein |  |
| label | TEXT | ja |  |
| created_at | TEXT | nein |  |

Indizes/Unique: UNIQUE (target_type, target_id) · 1 CHECK-Bedingung(en), siehe Migration

#### `learning_history`

| Feld | Typ | Null | Schlüssel / Verweis |
|---|---|---|---|
| id | INTEGER | nein | PK |
| occurred_at | TEXT | nein |  |
| event | TEXT | nein |  |
| target_type | TEXT | ja |  |
| target_id | TEXT | ja |  |
| detail_json | TEXT | ja |  |

Indizes/Unique: (occurred_at) · 1 CHECK-Bedingung(en), siehe Migration

