# THE GUITAR COMPENDIUM — Pädagogisches Rahmenwerk

*Stand: 30. November 2026 · Dokument 2 von 7 · verbindet [RESEARCH_REPORT.md](RESEARCH_REPORT.md) mit [COMPLETE_CURRICULUM.md](COMPLETE_CURRICULUM.md) und der Lern-Engine (Phase 8)*

Der Forschungsbericht sagt, **warum**. Das Curriculum sagt, **was**. Dieses Dokument sagt, **wie**: die verbindlichen Regeln, nach denen Lektionen geschrieben, Übungen gebaut, Beherrschung gemessen und Tagespläne erzeugt werden. Jede Regel ist so formuliert, dass ein Entwickler sie umsetzen und ein Autor sie befolgen kann.

Kennzeichnung wie im Forschungsbericht: **[F]** Forschung, **[F~]** Forschung mit Einschränkung, **[P]** Pädagogik, **[D]** Designentscheidung. Alle Zahlenwerte sind **[D]** und als Konfiguration gespeichert, nicht im Code fest verdrahtet.

---

## 1. Leitsätze

1. **Nachweis statt Konsum.** Eine Lektion gilt nie als gelernt, weil sie gelesen wurde. Nur Prüfungsergebnisse verändern den Beherrschungsstand. *(Brief 6.2; [F] Bloom)*
2. **Klang, Zeichen, Griff, Begriff.** Jedes Konzept erscheint in allen vier Formen, sofern sinnvoll. *(Forschungsbericht 1.1.12; [P] Gordon, Kodály)*
3. **Erst versuchen, dann erklären.** Abrufaufgaben kommen vor der Auflösung. *([F] Testing Effect)*
4. **Verteilen und mischen.** Wiederholung nach Gedächtnismodell, gemischte Aufgaben nach der Einführung. *([F] Cepeda; Kornell & Bjork)*
5. **Verstehen ≠ Können.** Konzept- und Fertigkeitsziele werden getrennt geführt. *([F] Anderson)*
6. **Ruhe statt Reiz.** Keine Streaks, Punkte, Abzeichen oder Ranglisten; keine Benachrichtigungen, die zum Öffnen drängen. *(Brief 6.3, 14.16)*
7. **Ehrliche Rückmeldung.** Fehler werden konkret benannt; das System erklärt, warum es etwas empfiehlt. *([F] Hattie & Timperley)*
8. **Gesundheit hat Vorrang.** Laststeigerung langsam, Pausen eingeplant, Schmerz ist ein Abbruchgrund. *([F] Zaza; Altenmüller & Jabusch)*

---

## 2. Lernzieltypen und wie sie gemessen werden

Aus dem Curriculum (Abschnitt 0.4). Jeder Typ hat eine eigene Messlogik.

| Typ | Prüfformat | Automatisch prüfbar | Spaced Repetition | Beherrschungskriterium (Startwert) |
|---|---|---|---|---|
| **K** Konzept | Abfrage, Konstruktion, Erklären mit Musterlösung | überwiegend ja | ja (FSRS) | ≥ 90 % in gemischter Abfrage, an 2 verschiedenen Tagen |
| **F** Flüssigkeit | Zuordnung unter Zeit | ja | ja (FSRS, mit Zeit) | ≥ 95 % richtig und Median ≤ Zielzeit (meist 2 s, später 1 s) |
| **H** Hören | Höraufgabe, Diktat | ja | ja (FSRS) | ≥ 85 % (Grundkategorien) bzw. ≥ 90 % (Ziel) über ≥ 30 gemischte Aufgaben mit wechselndem Grundton, Register, Klangfarbe |
| **S** Spielen | Tempo-Leiter, Rubrik, optional Mikrofon | teilweise (mit Mikrofon) | nein, **Rotationsmodell** | Zieltempo, n-mal fehlerfrei in Folge (Standard 3), an 2 Tagen |
| **A** Analyse | Analyseaufgabe, Vergleich mit Musterlösung | teilweise | ja für Teilfragen | ≥ 80 % Übereinstimmung mit Musterlösung + Selbstbewertung |
| **G** Gestalten | Werkstattaufgabe, Rubrik | nein | nein | Rubrik vollständig erfüllt, Selbstbewertung mit Begründung |

**Warum Spielziele nicht in FSRS:** Die Evidenz für Spaced-Repetition-Algorithmen stammt aus deklarativem Lernen. Für motorische Fertigkeiten ist die Datenlage schwächer *[F~]*, und eine „Karte" passt schlecht zu einer Etüde, die über Wochen im Tempo wächst. Spielziele laufen deshalb in einem **Rotationsmodell** (Abschnitt 6.3).

---

## 3. Aufbau einer Lektion

### 3.1 Pflichtbausteine

Jede Lektion enthält die zehn Bestandteile aus Brief Abschnitt 11. Sie sind in der Datenbank **Inhaltsblocktypen** (`content_block.kind`).

| Nr. | Blocktyp | Inhalt | Regel |
|---|---|---|---|
| 1 | `definition` | Präzise Definition | Ein bis drei Sätze, Fachbegriff fett, englischer Begriff in Klammern |
| 2 | `explanation` | Konzeptuelle Erklärung | Vom Klang oder einer Frage ausgehen, nicht von der Regel |
| 3 | `theory` | Theoretische Grundlage | Herleitung (z. B. Intervalle aus Halbtonzahlen) |
| 4 | `notation` | Notenbeispiel(e) | Notation + Tab + Griffbrett synchron, abspielbar |
| 5 | `guitar_example` | Gitarrenbeispiel | Konkreter Griff, Fingersatz, Lage |
| 6 | `application` | Anwendung in Musik | Echtes Beispiel (gemeinfrei oder eigen), Stilbezug |
| 7 | `common_mistakes` | Typische Fehler | Mindestens zwei, jeweils mit Erklärung, woran man sie erkennt |
| 8 | `exercise` | Übungen | Verweise auf Übungsdefinitionen (Generatoren oder feste Aufgaben) |
| 9 | `assessment` | Kurztest | Prüft genau die Lernziele der Lektion, ohne sichtbare Hilfe |
| 10 | `references` | Literatur | Verweise auf `references`-Einträge mit Kapitel/Seite, wo möglich |

Optionale Blocktypen: `retrieval_prompt` (eingestreute Abfrage „bevor du weiterliest…"), `listening` (Hörbeispiel mit Aufgabe), `history_note` (Kontext aus Disziplin IX), `worked_example` (vollständig gelöstes Beispiel), `faded_example` (teilweise gelöst), `aside` (Vertiefung, standardmäßig eingeklappt).

### 3.2 Reihenfolge innerhalb einer Lektion [D]

1. **Einstiegsfrage oder Hörimpuls** (`listening` oder `retrieval_prompt`): aktiviert Vorwissen.
2. `definition` → `explanation` → `theory`.
3. `worked_example` → `notation` / `guitar_example` → `faded_example`.
4. `application` und optional `history_note`.
5. `common_mistakes`.
6. `exercise` (geführt, mit Rückmeldung).
7. `assessment` (ohne Hilfe; der Lektionstext ist während des Tests ausgeblendet).
8. `references`.

### 3.3 Expertise-Anpassung [F] Kalyuga

- Lernziele mit Diagnosestatus `beherrscht` oder `reaktivierbar`: Die Lektion öffnet in **Kurzform** (Definition, Beispiel, Test), die übrigen Blöcke sind eingeklappt.
- Status `unbekannt`: Vollform.
- Der Kurztest kann **vor** der Lektion gemacht werden („Test zuerst"). Wer ihn besteht, überspringt die Lektion.

### 3.4 Schreibregeln für Autoren [D]

- Deutsch als Hauptsprache; englischer Fachbegriff in Klammern bei der ersten Verwendung pro Lektion.
- Tonnamen deutsch (H, B = B♭); bei Mehrdeutigkeit internationaler Name in Klammern: „H (B)", „B (B♭)".
- Akkordsymbole international (Bm, B♭maj7). Wo ein Symbol mit „B" vorkommt, wird es bei der ersten Erwähnung aufgelöst.
- Stufenbezeichnung mit römischen Ziffern; Funktionssymbol in Klammern oder in einer Randspalte: „vi (Tp)".
- Musikalische Fakten in Lektionstexten (Töne eines Akkords, Intervallgrößen usw.) werden, wo möglich, **aus der Datenbank eingesetzt**, nicht abgetippt (Platzhalter-Syntax in Phase 4 festzulegen). So bleiben Text und berechnetes Wissen konsistent.
- Jede Aussage über Geschichte, Ästhetik oder Interpretation hat eine Quelle oder ist als Einschätzung gekennzeichnet.
- Kein Fülltext. Eine kürzere, präzise Lektion ist besser als eine lange.

---

## 4. Übungen

### 4.1 Übungsformen [D]

| Form (`exercise.format`) | Beschreibung | Typen |
|---|---|---|
| `choice` | Auswahl aus Optionen | K, H |
| `input_text` | Eingabe (z. B. Töne eines Akkords) | K, F |
| `fretboard_click` | Auf dem Griffbrett markieren | F, K |
| `fretboard_name` | Markierte Position benennen | F |
| `staff_input` | Noten ins System setzen | K, H (Diktat) |
| `staff_name` | Notierte Note/Intervall/Akkord benennen | F, K |
| `rhythm_tap` | Rhythmus tippen | S, F |
| `ear_identify` | Hören und kategorisieren | H |
| `ear_dictation` | Hören und notieren | H |
| `play_tempo_ladder` | Spielübung mit Tempo-Leiter | S |
| `play_mic_check` | Spielen mit Mikrofonprüfung (optional) | S |
| `analysis` | Markieren/Beschriften eines Notentexts | A |
| `workshop` | Kreative Aufgabe im Notizbuch | G |
| `self_rubric` | Selbstbewertung nach Kriterien | S, A, G |

### 4.2 Generatoren statt Fragenkataloge [D]

Die meisten F-, K- und H-Übungen sind **parametrisierte Generatoren**: Eine Übungsdefinition legt Inhaltsbereich (z. B. „alle Intervalle bis Oktave, aufwärts"), Schwierigkeit, Register, Klangfarbe und Mischungsregel fest; die Aufgaben entstehen zur Laufzeit aus der Wissensdatenbank. Vorteile: unbegrenzt neues Material (wichtig für Blattspiel, [F] Kopiez & Lee), keine auswendig gelernten Antworten, garantiert korrekte Lösungen, weil sie berechnet werden.

Feste Aufgaben gibt es nur, wo ein Mensch die Aufgabe gestalten muss (Analyse eines bestimmten Stücks, Werkstattaufgaben, ausgewählte Diktate).

### 4.3 Einführung, Unterscheidung, Mischung [F] + [D]

Für Kategorie-Lernziele (Intervalle, Akkordqualitäten, Stufen):

1. **Einführung:** Neue Kategorie allein und im direkten Vergleich mit einer bekannten (Kontrastpaar).
2. **Unterscheidung:** Zwei bis drei Kategorien gemischt, die neue mit erhöhter Häufigkeit.
3. **Mischung:** Alle bisher gelernten Kategorien gleichverteilt, gewichtet nach Fehlerhäufigkeit.
4. **Verwechslungstraining:** Wird ein Paar wiederholt verwechselt (≥ 3 Mal in den letzten 20 Versuchen), erzeugt das System eine Unterscheidungsübung nur mit diesem Paar.

### 4.4 Variation der Reize (Gehör) [P]

Jede Höraufgabe variiert zufällig: Grundton (gesamter Gitarrenumfang), Register, Klangquelle (Gitarre, Klavier, Sinus nur in der Einführung), Lautstärke leicht, harmonisch/melodisch gemäß Übungsdefinition. Ziel: Die Kategorie wird gelernt, nicht ein zufälliges Merkmal einer Aufnahme.

### 4.5 Ermüdung [D]

Fällt die Trefferquote in einer Hörsitzung über die letzten 10 Aufgaben um mehr als 20 Prozentpunkte unter den Sitzungsanfang, schlägt das System eine Pause vor. Hörsitzungen sind standardmäßig auf 15 Minuten begrenzt.

---

## 5. Rückmeldung

| Situation | Zeitpunkt | Inhalt |
|---|---|---|
| Wissensaufgabe (K, F) | sofort | Richtig/falsch + richtige Lösung + **warum** (z. B. Halbtonzählung) |
| Höraufgabe | sofort | Richtige Kategorie, gehörte Kategorie, **Unterschied in Worten**, Möglichkeit beide nacheinander zu hören |
| Rhythmus | nach der Phrase | Abweichungsgrafik in ms, Tendenz (eilt/schleppt), keine Einzelschlag-Ampel im Lernmodus *([F] Guidance-Hypothese)* |
| Spielübung | nach dem Durchgang | Selbstbewertung nach Rubrik; mit Mikrofon zusätzlich falsche Töne und Timing |
| Analyse/Werkstatt | nach Abgabe | Musterlösung oder Kriterienliste zum Selbstabgleich |

Sprache der Rückmeldung: sachlich, aufgabenbezogen, ohne Lob- oder Tadelfloskeln. Nie „Super!" für eine richtige Antwort; die Bestätigung ist das Häkchen.

---

## 6. Beherrschungsmodell und Wiederholung

### 6.1 Zustände eines Lernziels [D]

```
unbekannt ──Lektion/Test──► in_arbeit ──Kriterium erfüllt──► beherrscht
    │                          ▲                              │
    │ Diagnose: wiedererkannt  │ Review fehlgeschlagen        │ Abrufwahrscheinlichkeit
    ▼                          │ (Lapse)                      │ fällt / Fehler
reaktivierbar ─────────────────┘                              ▼
                                                           gefährdet ──Review ok──► beherrscht
```

- **unbekannt**: noch nie geprüft oder in der Diagnose nicht gekonnt und nicht wiedererkannt.
- **reaktivierbar**: in der Diagnose falsch, aber als bekannt wiedererkannt. Bekommt Kurzform-Lektion.
- **in_arbeit**: Übungen begonnen, Kriterium nicht erfüllt.
- **beherrscht**: Kriterium erfüllt.
- **gefährdet**: zuvor beherrscht, aber geschätzte Abrufwahrscheinlichkeit < 80 % oder zwei Fehler in Folge. Erscheint bevorzugt im Tagesplan.

### 6.2 Spaced Repetition mit FSRS [F] + [D]

- **Review-Einheit:** ein *Review-Item* gehört zu genau einem Lernziel und beschreibt eine konkrete, wiederholbare Abfrage (bei Generatoren: ein Generator mit festem Bereich, z. B. „Töne auf der 5. Saite"). Ein Lernziel kann mehrere Items haben.
- **Algorithmus:** FSRS (Ye et al. 2022), Implementierung `ts-fsrs`, lokal. Gespeichert werden pro Item: Stabilität, Schwierigkeit, letzte Wiederholung, fälliges Datum, Anzahl Wiederholungen und Lapses.
- **Bewertung:** FSRS erwartet vier Stufen (Again, Hard, Good, Easy). Das System leitet sie **aus den Daten** ab, statt den Lernenden raten zu lassen:
  - *Again*: falsch.
  - *Hard*: richtig, aber Antwortzeit > 2 × Zielzeit oder erst im zweiten Versuch.
  - *Good*: richtig innerhalb der Zielzeit.
  - *Easy*: richtig in < 0,5 × Zielzeit bei einem Item, das schon ≥ 3 Mal Good war.
- **Ziel-Abrufwahrscheinlichkeit:** 0,90, einstellbar zwischen 0,80 und 0,95.
- **Parameter-Optimierung:** Nach etwa 1000 Reviews können die FSRS-Parameter lokal auf die eigenen Daten optimiert werden (Funktion der FSRS-Bibliotheken). Bis dahin Standardparameter.
- **Keine Strafe für Pausen:** Überfällige Items werden nach Überfälligkeit und Wichtigkeit (Anzahl abhängiger Lernziele) sortiert; der Tagesplan begrenzt Reviews auf das eingestellte Zeitbudget.

### 6.3 Rotationsmodell für Spielziele [D]

Spielziele haben eine **Tempo-Leiter**: Starttempo, Zieltempo, Schrittweite (Standard +4 bpm oder +5 %), Kriterium pro Stufe (Standard 3 fehlerfreie Durchgänge in Folge).

- Aktive Spielziele: höchstens 4–6 gleichzeitig (abhängig vom Zeitbudget).
- Pro Tag werden 2–3 davon rotierend eingeplant (Kontextinterferenz, [F~] Stambaugh; Carter & Grahn).
- Ein Spielziel ist **beherrscht**, wenn das Zieltempo an zwei verschiedenen Tagen erreicht wurde. Danach wandert es in die **Pflegeliste**: Wiedervorlage nach 7, 21, 60 Tagen (fester Plan), bei Fehlschlag zurück in die Rotation.
- Nach längerer Spielpause (> 14 Tage) wird das Tempo des Wiedereinstiegs auf 80 % des letzten erreichten Tempos gesetzt.

### 6.4 Beherrschungswert [D]

Für Anzeige und Empfehlungen bekommt jedes Lernziel einen Wert 0–1:

- **K, F, H, A:** Mittelwert der aktuellen FSRS-Abrufwahrscheinlichkeiten seiner Items, multipliziert mit 1, wenn das Beherrschungskriterium jemals erfüllt wurde, sonst mit dem Anteil korrekter Versuche der letzten 20 Aufgaben.
- **S:** erreichtes Tempo / Zieltempo, gedeckelt bei 1; abgewertet um 10 % pro 30 Tage ohne Pflege.
- **G:** 0 (nicht begonnen), 0,5 (abgegeben), 1 (Rubrik erfüllt).

Die Formel ist bewusst einfach und erklärbar. Ein statistisches Modell (z. B. Bayesian Knowledge Tracing) ist für eine spätere Version notiert, sobald genug eigene Daten vorliegen.

### 6.5 Fehlerprotokoll [D]

Jeder falsche Versuch speichert: Lernziel, Item, erwartete Antwort, gegebene Antwort, Kategoriepaar (bei Kategorieaufgaben), Antwortzeit. Daraus entstehen Verwechslungsmatrizen und die Empfehlungstexte (Abschnitt 8.3).

---

## 7. Voraussetzungen und Freischaltung

- **Harte Voraussetzung:** Ein Lernziel wird erst **empfohlen und geprüft**, wenn alle harten Voraussetzungen mindestens Beherrschungswert 0,8 haben. Die Lektion bleibt trotzdem lesbar (weiche Schranke, Forschungsbericht 1.1.5).
- **Weiche Voraussetzung:** beeinflusst nur die Reihenfolge der Empfehlungen.
- **Stufenabschluss:** alle harten Lernziele der Stufe beherrscht + Meilensteinprojekt (Curriculum Anhang B). Der Stufenabschluss ist eine Orientierung, keine Sperre für Lernziele höherer Stufen, deren Voraussetzungen erfüllt sind.
- **Diagnose-Übernahme:** Wird in der Diagnose ein Ankerlernziel beherrscht, gelten seine harten Voraussetzungen als `beherrscht (vorläufig)`; sie erhalten Review-Items mit kurzer Anfangsstabilität, sodass sie in den ersten Wochen stichprobenartig bestätigt werden.

---

## 8. Tagesplan und Empfehlungen

### 8.1 Zeitbudget [D]

Standard 45 Minuten (Annahme A2), einstellbar. Aufteilung als Anteile:

| Block | Anteil | bei 45 min | Inhalt |
|---|---|---|---|
| Einspielen | 7 % | 3 min | Lockerung, langsame Technik |
| Wiederholung | 20 % | 9 min | Fällige FSRS-Items, gemischt über alle Stränge |
| Neues Lernen | 25 % | 11 min | Nächstes Lernziel aus dem rotierenden Strang |
| Gehör | 15 % | 7 min | Aktuelles Gehörziel (falls nicht schon in Neues Lernen) |
| Technik/Fingerstyle | 18 % | 8 min | 2–3 Spielziele aus der Rotation |
| Musik | 12 % | 5 min | Repertoire, Werkstatt oder Blattspiel im Wechsel |
| Journal | 3 % | 2 min | Ziel erreicht? Fehler? Nächster Schritt? |

### 8.2 Auswahl-Algorithmus (erste Version) [D]

1. **Wiederholungen:** Fällige Items, sortiert nach (a) Status `gefährdet`, (b) Überfälligkeit, (c) Anzahl abhängiger Lernziele. Abbruch bei Erreichen des Blockbudgets.
2. **Schwächen:** Gibt es ein Verwechslungspaar mit ≥ 3 Fehlern in den letzten 20 Versuchen, kommt eine Unterscheidungsübung in den Block „Neues Lernen" (maximal 1 pro Tag).
3. **Neues Lernen:** Kandidaten = Lernziele mit Status `unbekannt`, `reaktivierbar` oder `in_arbeit`, deren harte Voraussetzungen erfüllt sind. Rotation über die Stränge TH → GL → GH → KR (Technik und Fingerstyle haben ihren eigenen Block). Innerhalb eines Strangs: niedrigste Stufe zuerst, dann Lektionsreihenfolge, dann weiche Voraussetzungen.
4. **Spielziele:** Rotationsliste (Abschnitt 6.3).
5. **Musikblock:** Wechselt täglich zwischen Repertoire, Blattspiel-Generator und Werkstatt.

### 8.3 Begründete Empfehlungen [D]

Jede Empfehlung trägt einen Satz, der aus Daten erzeugt wird. Muster:

- „Du verstehst **{Konzept}** (Beherrschung {x} %), aber **{Fertigkeit}** ist noch schwach ({y} % in den letzten {n} Versuchen). Nächste Übung: **{Übung}**."
- „Du verwechselst häufig **{A}** und **{B}** ({k} von {n} Fehlern). Heute: Unterscheidungsübung nur mit diesen beiden."
- „**{Lernziel}** ist seit {t} Tagen nicht wiederholt worden; die geschätzte Erinnerung liegt bei {p} %."
- „Für **{Ziel}** fehlt noch: {Liste harter Voraussetzungen unter 0,8}."

Die Zuordnung „Konzept ↔ zugehörige Fertigkeit" kommt aus der Datenbank (`objective_relation` vom Typ `applies` zwischen einem K- und einem H/S/F-Lernziel).

---

## 9. Diagnostik

Umsetzung von Curriculum Anhang C.

- **Ablauf:** Acht Blöcke, beliebige Reihenfolge, einzeln speicherbar. Pro Block eine Leiter von Ankerlernzielen.
- **Adaptive Regel:** Start beim mittleren Anker. Pro Anker 4 Aufgaben (Hören: 6). ≥ 3/4 richtig → nächster Anker höher; ≤ 1/4 → nächster tiefer; 2/4 → 4 weitere Aufgaben. Abbruch, wenn der höchste beherrschte und der niedrigste nicht beherrschte Anker benachbart sind.
- **Wiedererkennung:** Nach einer falschen Antwort wird die Lösung gezeigt mit der Frage „Kanntest du das?" (Ja/Nein). Ja → `reaktivierbar`, Nein → `unbekannt`. *(Heuristik, nicht validiert; Forschungsbericht 9.3)*
- **Technik-Block:** Spielaufgaben mit Rubrik („Alle sechs Saiten klingen klar", „Wechsel ohne Unterbrechung des Pulses"). Mit Mikrofon zusätzlich automatische Tonprüfung.
- **Ergebnis:** Profilseite pro Strang mit beherrschten, reaktivierbaren und unbekannten Lernzielen sowie dem daraus erzeugten Startplan. Der Lernende kann einzelne Einstufungen manuell korrigieren; das wird als `manual_override` protokolliert.
- **Wiederholung:** Kurzdiagnose vierteljährlich (nur Anker der aktuellen Stufe ± 1).

---

## 10. Übungsjournal und Reflexion [F] Duke et al. + [D]

Nach jeder Sitzung (optional, 1–2 Minuten):

1. Was war das Ziel dieser Sitzung? (vorausgefüllt aus dem Tagesplan)
2. Erreicht? (ja / teilweise / nein)
3. Was genau war schwierig? (Freitext; optional Lernziel verknüpfen)
4. Was ist der nächste Schritt?
5. Körperliches Befinden (ok / Verspannung / Schmerz). Bei „Schmerz" zeigt das System einen Hinweis zu Pause und ärztlicher Abklärung bei anhaltenden Beschwerden und reduziert am Folgetag das Technikbudget.

Journaleinträge sind Eigentum des Lernenden; sie fließen nicht automatisch in den Beherrschungswert ein.

---

## 11. Gesundheit und Belastung [F] + [D]

- **Wiedereinstieg:** In den ersten 4 Wochen wird das Technikbudget auf 15 Minuten/Tag begrenzt und Spielziele mit hoher Belastung (Barré, Streckungen, Bendings) werden höchstens jeden zweiten Tag eingeplant.
- **Pausen:** Bei Sitzungen > 30 Minuten schlägt das System nach 25–30 Minuten eine kurze Pause vor.
- **Steigerung:** Das gesamte tägliche Spielzeitbudget sollte von Woche zu Woche um nicht mehr als etwa 10–20 % steigen. Diese Zahl ist eine vorsichtige Faustregel, keine belegte Grenze.
- **Kein medizinischer Rat:** Das System verweist bei Schmerz oder Kontrollverlust auf ärztliche Abklärung und gibt keine Diagnosen.

---

## 12. Was bewusst nicht gemacht wird

| Nicht | Warum |
|---|---|
| Streaks, Punkte, Abzeichen, Level-ups | Brief 6.3 und 14.16; extrinsische Anreize optimieren Nutzung, nicht Lernen |
| „Lektion abgeschlossen" durch Scrollen | Brief 6.2 |
| Selbsteinschätzung der Erinnerungsstärke (Anki-Knöpfe) | Unzuverlässig; das System misst Richtigkeit und Zeit selbst |
| Absolutes Gehör als Ziel | Forschungsbericht 1.6.1 |
| Lernstilanpassung („visueller Lerntyp") | Keine Evidenz für die Passung von Unterricht an „Lernstile" (Pashler et al. 2008, *Psychological Science in the Public Interest*); stattdessen Vierfachkodierung für alle |
| Automatische Bewertung von Haltung oder Klangqualität | Technisch nicht verlässlich (Forschungsbericht 9.2) |

---

## 13. Konfigurierbare Parameter (Startwerte)

| Parameter | Startwert | Abschnitt |
|---|---|---|
| `daily_minutes` | 45 | 8.1 |
| `fsrs_target_retention` | 0,90 | 6.2 |
| `fluency_target_ms` | 2000 (später 1000) | 2 |
| `hard_threshold_factor` | 2,0 × Zielzeit | 6.2 |
| `ear_mastery_accuracy` | 0,85 / 0,90 | 2 |
| `ear_mastery_min_items` | 30 | 2 |
| `concept_mastery_accuracy` | 0,90 | 2 |
| `fluency_mastery_accuracy` | 0,95 | 2 |
| `tempo_step_percent` | 5 | 6.3 |
| `tempo_clean_runs` | 3 | 6.3 |
| `active_play_objectives_max` | 5 | 6.3 |
| `prerequisite_mastery_min` | 0,8 | 7 |
| `confusion_trigger` | 3 von 20 | 4.3 |
| `ear_session_max_minutes` | 15 | 4.5 |
| `reentry_tempo_factor` | 0,8 nach > 14 Tagen | 6.3 |
| `technique_budget_first_weeks` | 15 min für 4 Wochen | 11 |
| `endangered_retrievability` | 0,80 | 6.1 |

Alle Werte liegen in der Tabelle `app_settings` der Nutzerdatenbank und sind in der Oberfläche änderbar.

---

## Ergänzende Referenz

- ○ Pashler, H., McDaniel, M., Rohrer, D., & Bjork, R. (2008). Learning styles: Concepts and evidence. *Psychological Science in the Public Interest*, 9(3), 105–119.

Alle übrigen Quellen: siehe RESEARCH_REPORT.md, Abschnitt 8.
