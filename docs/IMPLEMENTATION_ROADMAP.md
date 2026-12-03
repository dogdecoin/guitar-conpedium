# THE GUITAR COMPENDIUM — Umsetzungsfahrplan

*Stand: 30. November 2026 · Dokument 7 von 7 · deckt Brief-Phasen 6 bis 10 ab*

Dieser Fahrplan legt fest, **in welcher Reihenfolge** gebaut wird, **was jede Etappe fertig liefert** und **woran „fertig" gemessen wird**. Grundlage sind alle vorherigen Dokumente; Verweise wie „Architektur 7.3" beziehen sich auf deren Abschnitte.

---

## 0. Grundsätze

1. **Früh benutzbar statt spät vollständig.** Die Brief-Phasen 6 bis 9 werden nicht nacheinander abgearbeitet, sondern in **Etappen**, die jeweils etwas Benutzbares liefern. Nach Etappe 2 kann der Lernende mit Einstufung und Stufe I üben, bevor alle Werkzeuge existieren. [D]
2. **Erst der durchgehende Faden.** Etappe 0 baut einen dünnen, aber vollständigen Weg durch alle Schichten (Oberfläche → Engine → Worker → SQLite → Sicherung). Alles Weitere wird daran angebaut. [D]
3. **Phase 10 (Qualitätssicherung) läuft von Anfang an mit.** Jede Etappe endet mit ihrem eigenen Prüftor (Abschnitt 4); am Ende steht nur noch die Gesamtprüfung.
4. **Nichts wird als fertig ausgegeben, was es nicht ist** (Brief Regel „Never pretend"). Unfertige Werkzeuge erscheinen nicht im Menü; Lektionen ohne Text sagen das.
5. **Inhalte und Code getrennt.** Lektionstexte (Phase 9) können ab Etappe 1 parallel entstehen, weil das Lektionsformat (Architektur 10.2) früh feststeht.

---

## 1. Etappen im Überblick

```mermaid
flowchart TD
  E0["Etappe 0<br/>Grundgerüst"] --> E1["Etappe 1<br/>Buch zum Lesen"]
  E1 --> E2["Etappe 2<br/>Einstufung und Stufe I üben"]
  E2 --> E3["Etappe 3<br/>Werkstatt der Theorie"]
  E2 --> E4["Etappe 4<br/>Lern-Engine vollständig"]
  E3 --> E5["Etappe 5<br/>Spielen, Hören, Komponieren"]
  E4 --> E5
  E1 -.Lektionsformat steht.-> C1["Inhaltswelle 1<br/>Stufe I–II"]
  C1 --> C2["Inhaltswelle 2<br/>Stufe III–IV"]
  C2 --> C3["Inhaltswelle 3<br/>Stufe V–VII"]
  E5 --> V1["Version 1.0<br/>Gesamtprüfung"]
  C2 --> V1
```

| Etappe | Brief-Phase | Ergebnis für den Lernenden | Umfang |
|---|---|---|---|
| 0 Grundgerüst | 6 | App startet, installiert sich, speichert und sichert Daten | M |
| 1 Buch zum Lesen | 5, 6 | Inhaltsverzeichnis, Lektionsseiten, Glossar, Notizen, Journal, Einstellungen | M |
| 2 Einstufung und Stufe I | 7, 8 (Teil) | Diagnose durchlaufen, Tagesplan, Üben mit Wiederholungsplanung | L |
| 3 Werkstatt der Theorie | 7 | Akkordlabor, Skalen, Quintenzirkel, Progressionen, Analyse, Blattlesen | L |
| 4 Lern-Engine vollständig | 8 | Empfehlungen mit Begründung, Spielziele mit Tempo-Leiter, Meilensteine, Wochenrückblick | M |
| 5 Spielen, Hören, Komponieren | 7 | Fingerstyle-Bibliothek, Repertoire, Kompositionsnotizbuch, optional Mikrofon | L |
| Inhaltswellen 1–3 | 9 | Lektionstexte stufenweise | XL, fortlaufend |
| Version 1.0 | 10 | Gesamtprüfung, Sicherungs- und Wiederherstellungstest, Dokumentation | M |

Umfang: S < M < L < XL als relative Größe; keine Termine, weil das Tempo von der Zusammenarbeit abhängt [D].

---

## 2. Etappen im Detail

### Etappe 0 — Grundgerüst

**Ziel:** Ein leeres, aber echtes Programm, das Daten sicher speichert.

| Arbeitspaket | Inhalt | Verweis |
|---|---|---|
| 0.1 Repository | privates Repository, npm-Workspaces `db/` und `app/`, TypeScript strict, Lint, Formatierung, `docs/` mit den sieben Dokumenten, ADRs ARCH-1 bis ARCH-12 | Architektur 5, 16 |
| 0.2 Tests umstellen | die 15 Tests aus Phase 3 auf Vitest; Testlauf bei jedem Push (CI, kostenlos) | Architektur 13 |
| 0.3 App-Hülle | Vite, React, Router mit leeren Seiten, Service Worker, Manifest, lokale Schriften | Architektur 6, 14 |
| 0.4 Daten-Worker | SQLite-WASM, `opfs-sahpool`, Import von `content.sqlite`, `ATTACH`, RPC-Schicht, Web Lock für einen Tab | Architektur 7 |
| 0.5 Migrationen und Sicherung | Migrationen beim Start, interne Sicherung, `persist()`, Seite „Daten" mit Speicherstatus, Dateisicherung, JSON-Export, Wiederherstellung | Architektur 8 |
| 0.6 Design-Grundlage | Tokens, Grundtypografie, `BookLayout` mit drei Spalten, Musterseite | Design 1–3, 10 |

**Fertig, wenn:** App startet offline nach Installation; ein Testeintrag übersteht Neuladen, Browser-Neustart und Wiederherstellung aus Sicherung; zweiter Tab zeigt den Hinweis; Ende-zu-Ende-Test dafür läuft in Chromium, Firefox und WebKit.

### Etappe 1 — Buch zum Lesen

**Ziel:** Das Compendium als Nachschlagewerk benutzbar.

| Arbeitspaket | Inhalt |
|---|---|
| 1.1 Inhaltsverzeichnis, Kolumnentitel, Blättern | Baum aus `disciplines/modules/lessons`, Zustandszeichen vorbereitet |
| 1.2 Modul- und Lektionsseite | Lernziele, Voraussetzungen, Verwandtes, Literatur; Lektionen ohne Text zeigen ehrlich „Text folgt" mit Lernzielen und Werkzeugen |
| 1.3 Lektionspipeline | Markdown-Lektionsdateien → `content_blocks`; Direktiven `:::noten`, `:::griffbrett`, `:::uebung`; Build-Prüfung der Pflichtblöcke und Notenbeispiele | 
| 1.4 Basiskomponenten Musik | `NoteName`, `ChordSymbol`, `RomanNumeral`, `Staff` (VexFlow), `Fretboard` (Anzeige), `ChordDiagram` |
| 1.5 Glossar, Bibliothek, Suche | Glossarseiten mit Beziehungen, Literaturverzeichnis mit Prüfstatus, FTS5-Suche (Inhaltsmigration `0002_search.sql`) |
| 1.6 Notizen, Lesezeichen, Journal, Einstellungen | Randspalten-Notizen, Journalformular nach Rahmenwerk, Profil (Tonnamen, Zeitbudget, Mikrofon) |
| 1.7 Musterlektion | **eine** vollständig ausgearbeitete Lektion (Vorschlag: § 10.8 Septakkorde) mit allen zehn Pflichtblöcken als Referenz für Inhaltswelle 1 |

**Fertig, wenn:** jede der 295 Lektionen erreichbar ist; die Musterlektion alle Blocktypen korrekt darstellt; Notenbeispiele in der Musterlektion musikalisch geprüft sind; Layout bei 1440/1024/768/390 px ohne Fehler.

**Entscheidungspunkt für den Lernenden:** Musterlektion lesen und Ton, Tiefe und Gestaltung freigeben, bevor Inhaltswelle 1 in Serie geht.

### Etappe 2 — Einstufung und Stufe I üben

**Ziel:** Der Lernende kann den eigenen Stand ermitteln lassen und täglich sinnvoll üben.

| Arbeitspaket | Inhalt | Verweis |
|---|---|---|
| 2.1 Generatoren der Diagnose | alle Generatoren, die die 52 vorhandenen Übungen brauchen (Notenlesen, Griffbrett, Rhythmus, Intervalle, Akkorde, Gehör, Spielübungen) | Schema 5 |
| 2.2 Bewertung und Rückmeldung | richtig/falsch/teilweise, Fehlerpaare, Rückmeldungstexte | Rahmenwerk 4.4 |
| 2.3 Werkzeuge der ersten Stunde | Griffbrett (Quiz), Notenleser, Intervalltrainer, Rhythmustrainer mit Latenzkalibrierung, Metronom, Stimmgerät-Anzeige ohne Mikrofon (Referenztöne) | Architektur 9.3, 12 |
| 2.4 Audio-Grundlage | AudioContext, Karplus-Strong-Gitarre, Klavierklang, Metronom-Planung auf der Audio-Uhr | Architektur 12 |
| 2.5 Diagnose | 8 Blöcke, adaptive Ankerleitern, Abbruch bei Ermüdung, Ergebnisbericht in Worten | Rahmenwerk 9 |
| 2.6 FSRS und Beherrschung | Bewertung aus Richtigkeit und Zeit, `ts-fsrs`, fünf Zustände, Voraussetzungen ab 0,8 | Rahmenwerk 5 |
| 2.7 Tagesplan und Übungssitzung | Planer v1 mit Anteilen und Begründungen, Sitzung fortsetzbar nach Neuladen, Journal am Ende | Rahmenwerk 7, 8 |
| 2.8 Arbeitstisch | Startseite nach Design 5.4 |
| 2.9 Übungen für Stufe I | fehlende Übungsdefinitionen für alle Lernziele der Stufe I (Inhaltsarbeit) |

**Fertig, wenn:** eine komplette Diagnose in einer Testdatenbank zu plausiblen Startzuständen führt (Testfälle: „kann alles", „kann nichts", „kann Theorie, aber nicht hören"); ein simulierter Monat Übung (Engine-Test mit festem Seed) den Zeitbudget- und Anteilsregeln folgt; jede Übung der Stufe I lösbar ist und richtige Lösungen hat (automatisch geprüft).

**Ab hier ist das Compendium im Alltag nutzbar.**

### Etappe 3 — Werkstatt der Theorie

| Werkzeug (Brief Abschnitt 7) | Kern |
|---|---|
| Akkordlabor + Akkordrechner + Griffbildgenerator | Akkord aus Grundton und Typ; die acht Dimensionen aus Brief Modul 10; Griffbilder aus `chord_voicings` und **berechnete** Griffbilder mit Prüfung (`checkVoicing`) |
| Skalen-Explorer | Skala auf Griffbrett, Noten und Klaviatur; Modi im Vergleich zur Elternskala |
| Quintenzirkel | Tonarten, Vorzeichen, Parallelen, leitereigene Akkorde |
| Progressionslabor | Tonart wählen, Akkorde hinzufügen und umstellen, hören, Stufen und Funktionen, Voicings vergleichen, Ersetzungen ausprobieren, Stimmführung anzeigen (Brief Modul 13) |
| Harmonische Analyse | Akkordfolge eingeben → Stufen, Funktionen, Zwischendominanten, Hinweise |
| Blattlese-Trainer | generierte Phrasen nach Position, Rhythmus, Schwierigkeit |

**Fertig, wenn:** jede Funktion eines Werkzeugs gegen den Musik-Kern getestet ist (z. B. Progressionslabor zeigt für jede der 17 gespeicherten Progressionen die erwarteten Akkorde in allen 30 Tonarten); jedes Werkzeug mindestens einer Lektion als Tafel zugeordnet ist.

### Etappe 4 — Lern-Engine vollständig

| Arbeitspaket | Inhalt |
|---|---|
| 4.1 Empfehlungen | begründete Empfehlungen nach Brief 6.4 („Du verstehst … aber …"), aus `objective_relations` und Fehlerpaaren |
| 4.2 Spielziele | Tempo-Leitern, Rotation, Erhaltungsplan 7/21/60 Tage, Rubriken | 
| 4.3 Gefährdete Ziele, Wochenrückblick | Erkennung, ruhiger Hinweis, Rückblick im Journal |
| 4.4 Meilensteine | 7 Meilensteinprüfungen, Ergebnis in `learning_history` |
| 4.5 Fortschrittsseite | Beherrschung je Strang und Stufe nach Design 5.5 |
| 4.6 Parameter prüfen | nach einigen Wochen eigener Nutzung Engine-Parameter (Rahmenwerk 13) anhand der Rohdaten überprüfen; neu berechnen möglich (Schema DB-9) |

### Etappe 5 — Spielen, Hören, Komponieren

| Arbeitspaket | Inhalt |
|---|---|
| 5.1 Fingerstyle-Bibliothek | Muster (PIMA, Wechselbass, Travis) als Noten und Tab, Tempo-Leiter, Wiedergabe |
| 5.2 Gehörbildungslabor erweitert | Akkordfolgen, Kadenzen, Bassbewegung, Melodie- und Rhythmusdiktat |
| 5.3 Repertoire-Archiv | Stücke, Status, Tempo, Verknüpfung mit Lernzielen, Aufnahmen (lokal) |
| 5.4 Kompositionsnotizbuch | Ideenarchiv, Akkordfolgen-Editor (aus dem Progressionslabor), Melodie-Editor mit Notenformat, Versionen, Analyse, Wiedergabe |
| 5.5 Mikrofon (optional) | Tonhöhenerkennung einstimmig, Stimmgerät, Nachspielaufgaben; nur bei eingeschaltetem Mikrofon |

### Inhaltswellen (Phase 9)

**Reihenfolge** folgt dem Startpfad und den Stufen (Curriculum Anhang D): Welle 1 = Stufe I und II, Welle 2 = III und IV, Welle 3 = V bis VII. Geschichte (D9) wird je Welle mitgeführt, damit Kontext nicht ans Ende rutscht.

**Ablauf pro Lektion [D]:**

1. Entwurf nach Lektionsvorlage (zehn Pflichtblöcke), mit Quellen aus dem Forschungsbericht oder neu geprüften Quellen.
2. Maschinenprüfung beim Build: Pflichtblöcke vorhanden, Notenbeispiele gültig, Tonnamen/Akkorde/Stufen gegen den Musik-Kern, Verweise auf Lernziele und Glossar existieren.
3. Fachliche Durchsicht (zweiter Durchgang mit Blick auf typische Fehler: enharmonische Schreibung, Stufenbezeichnung in Moll, Oktavlage der Gitarre).
4. Übungsdefinitionen für alle Lernziele der Lektion.
5. Freigabe in Paketen (ein Modul auf einmal) durch den Lernenden.

**Qualitätsregel:** Lieber 30 sehr gute Lektionen als 295 mittelmäßige (Brief Phase 9). Lektionen ohne Text bleiben benutzbar über Lernziele, Übungen und Werkzeuge.

---

## 3. Abhängigkeiten zwischen Arbeitspaketen

| Paket | braucht |
|---|---|
| 1.3 Lektionspipeline | 0.4 Daten-Worker, 1.4 Notensatz |
| 2.1 Generatoren | Musik-Kern (vorhanden) |
| 2.5 Diagnose | 2.1–2.4, 2.6 |
| 2.7 Tagesplan | 2.6, Übungen der Stufe I (2.9) |
| 3.x Werkzeuge | 1.4, 2.4 |
| 4.2 Spielziele | 2.4 Audio, Rubriken (vorhanden) |
| 5.4 Kompositionsnotizbuch | Progressionslabor (3), Notenformat (1.3) |
| Inhaltswelle 1 | 1.3, 1.7 freigegeben |

---

## 4. Qualitätssicherung (Phase 10) als Prüftore

Jede Etappe ist erst fertig, wenn ihr Prüftor bestanden ist:

| Prüfung | Etappe 0 | 1 | 2 | 3 | 4 | 5 | 1.0 |
|---|---|---|---|---|---|---|---|
| Datenbankintegrität (FK, Zyklen, Waisen) | ● | ● | ● | ● | ● | ● | ● |
| Persistenz über Neuladen und Neustart | ● | ● | ● | ● | ● | ● | ● |
| Sicherung → Löschen → Wiederherstellung | ● |  | ● |  |  | ● | ● |
| Migrationstest mit Vorgängerdaten | ● (sobald 0002 existiert) |  | ● | ● | ● | ● | ● |
| Musikalische Korrektheit (Kern, Generatoren, Werkzeuge) |  | ● | ● | ● | ● | ● | ● |
| Notensatz (Referenzbilder) |  | ● | ● | ● |  | ● | ● |
| Audio (Timing, Tonhöhe, Offline-Rendering) |  |  | ● | ● |  | ● | ● |
| Navigation und Ende-zu-Ende-Pfade | ● | ● | ● | ● | ● | ● | ● |
| Responsives Layout (4 Breiten) | ● | ● | ● | ● | ● | ● | ● |
| Barrierefreiheit (axe, Tastatur) | ● | ● | ● | ● | ● | ● | ● |
| Leistungsbudgets | ● | ● | ● |  |  |  | ● |
| Musikalische Prüfung von Hand |  | ● | ● | ● |  | ● | ● |

---

## 5. Risiken

| Risiko | Wirkung | Gegenmaßnahme |
|---|---|---|
| Browser räumt den Speicher (OPFS) | Verlust des Lernstands | `persist()`, dreistufige Sicherung, Erinnerung an Dateisicherung (Architektur 8) |
| Adresse der App ändert sich | Daten scheinbar weg | feste Adresse, Anzeige der Herkunft, Sicherung vor Umzug (Architektur 8.6) |
| Safari-Eigenheiten bei OPFS | Fehler auf iPad | WebKit in allen Ende-zu-Ende-Tests; `opfs-sahpool` laut SQLite-Doku ab März 2023 in allen großen Browsern |
| Audio-Latenz auf Mobilgeräten | ungenaue Rhythmusbewertung | Latenzkalibrierung, großzügigere Toleranz auf Touch-Geräten |
| Inhaltsarbeit ist sehr groß (295 Lektionen) | Fortschritt wirkt langsam | Etappe 2 macht die App ohne Lektionstexte nutzbar; Wellen nach Startpfad |
| Fachliche Fehler in Lektionstexten | falsches Wissen | Build-Prüfung gegen Musik-Kern, Durchsicht, Literatur je Lektion, Freigabe durch den Lernenden |
| Abhängigkeit wird aufgegeben (VexFlow, ts-fsrs) | Wartung | wenige Abhängigkeiten, gekapselt hinter eigenen Komponenten (`Staff`, `fsrs/`) |
| Engine-Parameter passen nicht zum Lernenden | Über- oder Unterforderung | Parameter in `app_settings`, Rohdaten bleiben, Überprüfung in Etappe 4.6 |

---

## 6. Offene Punkte vor dem Start von Etappe 0

| Punkt | Wer | Vorschlag |
|---|---|---|
| **Freigabe, Code zu schreiben und ein Repository anzulegen** | Lernender | privates GitHub-Repository „guitar-compendium" (kostenlos), Arbeit über Pull Requests, die der Lernende sehen kann; alternativ nur lokale Dateien in diesem Projektordner |
| Betrieb: lokal (`npm run preview`) oder statisches Hosting | Lernender, vor Etappe 0.3 | lokal beginnen; Hosting erst, wenn das Tablet gebraucht wird (Architektur 14) |
| Annahmen A1–A3 bestätigen (Stahlsaiten-Westerngitarre mit klassischer Anschlagstechnik als Kern, ca. 45 Minuten an 5–6 Tagen, Mikrofon optional und aus) | Lernender, vor Etappe 2 | bleiben als Standard, in den Einstellungen änderbar |
| Musterlektion freigeben | Lernender, Ende Etappe 1 | § 10.8 Septakkorde |

---

## 7. Stand der Dokumente

| Nr. | Dokument | Stand |
|---|---|---|
| 1 | RESEARCH_REPORT.md | fertig (Phase 1) |
| 2 | PEDAGOGICAL_FRAMEWORK.md | fertig |
| 3 | COMPLETE_CURRICULUM.md | fertig (Phase 2) |
| 4 | DATABASE_SCHEMA.md + `db/` | fertig (Phase 3), 15/15 Tests |
| 5 | SOFTWARE_ARCHITECTURE.md | fertig (Phase 4), Browser-App vom Lernenden bestätigt |
| 6 | DESIGN_SYSTEM.md | fertig (Phase 5, Dokument); Umsetzung in Etappe 0.6 |
| 7 | IMPLEMENTATION_ROADMAP.md | dieses Dokument |
