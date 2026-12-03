# THE GUITAR COMPENDIUM — Design-System (Phase 5)

*Stand: 30. November 2026 · Dokument 6 von 7 · Grundlage: Brief Abschnitt 10, [SOFTWARE_ARCHITECTURE.md](SOFTWARE_ARCHITECTURE.md)*

Kennzeichnung: **[F]** belegte Tatsache (z. B. WCAG-Kontrastwerte, nachgerechnet), **[P]** gestalterische bzw. lesepsychologische Konvention, **[D]** eigene Entscheidung.

---

## 0. Leitbild

> Ein gut gesetztes Lehrbuch in einer ruhigen Studierstube: Papier, Tinte, Randnotizen, ein Inhaltsverzeichnis, das man gern aufschlägt.

Das Compendium sieht aus wie ein **wissenschaftliches Buch**, nicht wie eine Lern-App. Die Seite ist der Ort; Werkzeuge erscheinen darin wie Abbildungen und Tafeln. Alles, was blinkt, belohnt oder antreibt, fehlt.

Fünf Grundsätze:

1. **Lesbarkeit zuerst.** Lange Texte müssen ohne Ermüdung lesbar sein: Satzbreite, Zeilenabstand, Kontrast.
2. **Hierarchie durch Typografie, nicht durch Kästen.** Überschriften, Kapitälchen, Nummerierung und Weißraum gliedern; Rahmen und Flächen nur, wo sie Bedeutung tragen.
3. **Wenige Farben mit fester Bedeutung.** Tinte für Text, Waldgrün für „richtig/aktiv", Ochsenblut für „Fehler", Altgold nur als Schmuck.
4. **Ruhe.** Keine Animationen außer kurzen Überblendungen; nichts bewegt sich ohne Grund.
5. **Ehrlichkeit.** Fortschritt wird in Worten und klaren Zuständen gezeigt, nicht in Punkten, Abzeichen oder Streaks (Rahmenwerk 12).

---

## 1. Typografie

### 1.1 Schriften

| Rolle | Schrift | Lizenz | Begründung |
|---|---|---|---|
| Fließtext, Überschriften | **EB Garamond** (variabel, 400–800, kursiv) | SIL OFL 1.1 | Garamond-Revival nach historischen Vorlagen (Claude Garamond, 16. Jh.); echte Kapitälchen, Mediävalziffern, Ligaturen; im Brief genannt |
| Bedienelemente, Tabellen mit Zahlen, Beschriftungen in Diagrammen | **Source Sans 3** | SIL OFL 1.1 | ruhige humanistische Grotesk, gut lesbar in kleinen Größen; harmoniert mit Garamond |
| Notensatz | **Bravura** (SMuFL) | SIL OFL 1.1 | Referenzschrift des SMuFL-Standards, von VexFlow unterstützt |
| Musiksymbole im Text (♯ ♭ ♮ 𝄪 𝄫) | **Bravura Text** | SIL OFL 1.1 | gleiche Zeichen wie in den Noten, richtig ausgerichtet im Fließtext |

Alle Schriften werden **lokal ausgeliefert** (WOFF2, Teilmengen für Lateinisch erweitert), keine Abfrage bei Google Fonts [D, Datenschutz und Offline-Betrieb]. Rückfallschriften: `Garamond, "Times New Roman", serif` und `system-ui, sans-serif`.

EB Garamond ist für Lesegrößen gezeichnet; unter 14 px wirkt sie zart. Deshalb sind Bedienelemente und kleine Beschriftungen in Source Sans 3 gesetzt [P].

### 1.2 Schriftgrößen

Modulare Skala auf Basis 19 px Fließtext (Garamond hat eine kleine x-Höhe und braucht mehr Größe als eine Grotesk) [P]. Verhältnis ca. 1,2 (kleine Terz).

| Token | Größe / Zeilenhöhe | Schrift, Stil | Einsatz |
|---|---|---|---|
| `--type-display` | 44 / 52 px | Garamond 500 | Disziplintitel, Titel des Arbeitstischs |
| `--type-h1` | 34 / 42 px | Garamond 500 | Lektionstitel |
| `--type-h2` | 27 / 34 px | Garamond 500 | Abschnitte (Definition, Erklärung …) |
| `--type-h3` | 22 / 30 px | Garamond 600 | Unterabschnitte |
| `--type-label` | 13 / 18 px | Garamond, **Kapitälchen**, Laufweite +5 % | Abschnittsetiketten („LERNZIELE", „VORAUSSETZUNGEN"), Kolumnentitel |
| `--type-body` | 19 / 30 px | Garamond 400 | Fließtext |
| `--type-body-small` | 16 / 24 px | Garamond 400 | Randnotizen, Fußnoten, Bildunterschriften |
| `--type-ui` | 15 / 22 px | Source Sans 3, 400/600 | Schaltflächen, Felder, Navigation |
| `--type-ui-small` | 13 / 18 px | Source Sans 3 | Tabellenköpfe, Diagrammbeschriftungen |

Auf Bildschirmen unter 768 px: Fließtext 18/28 px, Überschriften eine Stufe kleiner.

### 1.3 Satzregeln

- **Satzbreite:** 60–72 Zeichen pro Zeile (`max-width: 66ch` für den Haupttext) [P: gängige Empfehlung der Buchtypografie, z. B. Bringhurst, *The Elements of Typographic Style*].
- **Absätze:** Abstand zwischen Absätzen eine halbe Zeile; kein Erstzeileneinzug (Bildschirmtext mit vielen Einschüben) [D].
- **Silbentrennung:** `hyphens: auto` mit `lang="de"`; Blocksatz **nicht** verwenden (auf Bildschirmen ungleichmäßige Wortabstände) [P].
- **Ziffern:** Mediävalziffern im Fließtext (`font-variant-numeric: oldstyle-nums`), Versalziffern in Tabellen, Tempoangaben und Uhrzeiten (`lining-nums tabular-nums`).
- **Deutsche Typografie:** „Anführungszeichen" unten-oben, Halbgeviertstrich mit Leerzeichen als Gedankenstrich ( – ), Halbgeviertstrich ohne Leerzeichen für Bereiche (Bund 5–9), schmales Leerzeichen in Abkürzungen (z. B.) und vor Einheiten (120 BPM). Englische Begriffe in Klammern **kursiv**: Septakkord (*seventh chord*).
- **Fachbegriffe beim ersten Auftreten** in einer Lektion: kursiv und als Glossarverweis (punktierte Unterstreichung).
- **Tonnamen** immer über die zentrale Komponente `NoteName` (SOFTWARE_ARCHITECTURE 9.2): „H (B)", „B (B♭)", „Fis (F♯)". Vorzeichen in Bravura Text.
- **Akkordsymbole** in Source Sans 3 mit hochgestellten Zusätzen: C<sup>maj7</sup>, G<sup>7(♭9)</sup>; Stufenziffern in Garamond-Versalien mit Funktion daneben in Kapitälchen: V<sup>7</sup> · D<sup>7</sup>.

### 1.4 Nummerierung

Klassisch-wissenschaftlich, durchgehend gleich [D]:

| Ebene | Form | Beispiel |
|---|---|---|
| Disziplin | römische Zahl | III · Musiktheorie |
| Modul | arabische Zahl | Modul 10 · Akkordaufbau |
| Lektion | § mit Modul.Lektion | § 10.8 Septakkorde |
| Abschnitt in der Lektion | Kapitälchen-Etikett, keine Zahl | DEFINITION |
| Abbildung, Notenbeispiel | „Abb." bzw. „Notenbsp." mit Lektionsnummer | Notenbsp. 10.8-2 |
| Übung | „Aufgabe" mit Nummer | Aufgabe 10.8-1 |
| Lernziel | Kennung in Kapitälchen, klein | akk.sept.bauen |

---

## 2. Farbe

### 2.1 Palette (Tagesmodus)

Kontrastwerte gegen `--paper` nach WCAG 2.2 berechnet [F]. Ziel: Text ≥ 4,5 : 1 (AA), Fließtext ≥ 7 : 1 (AAA).

| Token | Wert | Name | Rolle | Kontrast auf Papier |
|---|---|---|---|---|
| `--paper` | `#F7F2E7` | Warmes Elfenbein | Seitenhintergrund | — |
| `--paper-aged` | `#EFE6D2` | Gealtertes Papier | Seitenspalten, Kopfzeile | — |
| `--paper-cream` | `#FBF8F1` | Sahne | Eingabefelder, Tafeln (Werkzeuge) | — |
| `--ink` | `#2B2925` | Anthrazit | Fließtext, Überschriften | 13,0 : 1 |
| `--ink-2` | `#5A544A` | Graubraun | Randnotizen, Sekundärtext | 6,7 : 1 |
| `--ink-3` | `#6B6457` | Blasse Tinte | Hilfstexte, Platzhalter | 5,3 : 1 |
| `--brown` | `#5C3B24` | Tiefes Braun | Verweise (Links), Lektionsnummern | 8,9 : 1 |
| `--green` | `#3F5A45` | Gedecktes Waldgrün | aktiv, ausgewählt, richtig, Grundton auf dem Griffbrett | 6,8 : 1 |
| `--oxblood` | `#8B3A2E` | Ochsenblut | falsch, Warnung, gefährdetes Lernziel | 6,9 : 1 |
| `--gold` | `#A88A4E` | Altgold | **nur Schmuck**: Zierlinien, Ornamente, Initiale | 2,9 : 1 (kein Text) |
| `--gold-ink` | `#7D6431` | Dunkles Gold | Gold als Textfarbe (selten, z. B. Meilenstein-Etikett) | 5,0 : 1 |
| `--rule` | `#D9CCB0` | Linie | Haarlinien, Tabellenlinien | dekorativ |
| `--rule-strong` | `#B8A57E` | Kräftige Linie | Feldränder, Griffbrett-Bünde | 2,2 : 1 (mit Beschriftung ergänzt) |
| `--wash-gold` | `#E9DDBF` | Goldlasur | Hervorhebung von Text, Markierung im Glossar | Tinte darauf 10,8 : 1 |

Auf `--paper-aged` (Seitenspalten) bleiben alle Textfarben über 4,5 : 1 (niedrigster Wert `--ink-3` mit 4,7 : 1) [F].

**Bedeutungen sind fest [D]:** Grün heißt immer „richtig / aktiv / Grundton", Ochsenblut immer „falsch / Vorsicht". Keine weiteren Signalfarben. Wo Farbe eine Bedeutung trägt, trägt sie immer auch Form oder Text (z. B. ✓ und „richtig"), damit Farbsehschwächen kein Hindernis sind [F: WCAG 1.4.1].

### 2.2 Abendmodus

Für Üben am Abend ein dunkles, warmes Schema („Lampenlicht"), über die Systemeinstellung oder manuell [D]:

| Token | Wert | Kontrast auf `#1F1C18` |
|---|---|---|
| `--paper` | `#1F1C18` | — |
| `--paper-aged` | `#2A2621` | — |
| `--ink` | `#E8E0CF` | 12,9 : 1 |
| `--ink-2` | `#B9AF9C` | 7,8 : 1 |
| `--green` | `#8FAE93` | 7,0 : 1 |
| `--oxblood` | `#D98A7C` | 6,4 : 1 |
| `--brown` (Links) | `#D2B48C` | 8,6 : 1 |
| `--gold` | `#C9AE74` | 7,9 : 1 |

Kein reines Schwarz und kein reines Weiß [P: verringert Blendung und Überstrahlen bei dunklem Hintergrund].

### 2.3 Was es nicht gibt

Neonfarben, Verläufe, Glas-Effekte, kräftige Schatten, leuchtendes Blau, Regenbogenfarben für Tonleiterstufen (Brief 10.3).

---

## 3. Raum und Raster

### 3.1 Abstände

Grundeinheit 4 px; die Skala folgt der Zeilenhöhe des Fließtexts (30 px) für vertikale Rhythmik [D].

| Token | Wert | Einsatz |
|---|---|---|
| `--space-1` | 4 px | innerhalb von Bedienelementen |
| `--space-2` | 8 px | Symbol zu Text |
| `--space-3` | 15 px | halbe Zeile: Absatzabstand |
| `--space-4` | 30 px | eine Zeile: vor Unterabschnitten, um Abbildungen |
| `--space-5` | 60 px | vor Abschnitten (H2) |
| `--space-6` | 90 px | vor Kapitelanfang |

### 3.2 Seitenaufbau (Brief 10.4)

```
┌──────────────────────────────────────────────────────────────────────────────┐
│ Kolumnentitel: III · Musiktheorie — Modul 10 · Akkordaufbau        ⌕  ◐  ⚙   │
├───────────────┬──────────────────────────────────────────┬───────────────────┤
│ INHALT        │                                          │ ZU DIESER LEKTION │
│               │   § 10.8                                 │                   │
│ Arbeitstisch  │   Septakkorde                            │ Stufe II · TH     │
│ Üben          │   Die fünf Grundtypen                    │ ca. 25 min        │
│ ───────────── │   ────────── ❦ ──────────                │                   │
│ I  Grundlagen │                                          │ VORAUSSETZUNGEN   │
│ II Griffbrett │   LERNZIELE                              │ ✓ Dreiklänge      │
│ III Theorie ▾ │   ○ akk.sept.bauen …                     │ ✓ Septimen        │
│   7 Intervalle│                                          │                   │
│   8 Tonleitern│   DEFINITION                             │ VERWANDT          │
│   …           │   Ein Septakkord (seventh chord) …       │ Dominante · V⁷    │
│  10 Akkorde ▾ │                                   ┆Rand-  │                   │
│    § 10.1     │   [ Notenbsp. 10.8-1 ]            ┆notiz  │ MEINE NOTIZEN     │
│    § 10.2     │                                          │ …                 │
│   ▸§ 10.8     │   …                                      │                   │
│ ───────────── │                                          │ STAND             │
│ Glossar       │   ← § 10.2            § 10.4 →           │ in Arbeit         │
│ Bibliothek    │                                          │                   │
│ Journal       │                                          │                   │
└───────────────┴──────────────────────────────────────────┴───────────────────┘
```

| Bereich | Breite (Desktop ≥ 1280 px) | Hintergrund |
|---|---|---|
| Linke Spalte (Inhaltsverzeichnis) | 280 px, einklappbar | `--paper-aged` |
| Hauptspalte | flexibel, Text max. 66 ch (≈ 700 px), Abbildungen bis 880 px | `--paper` |
| Rechte Spalte (Randspalte) | 300 px, einklappbar | `--paper` mit Haarlinie links |

Randnotizen (kurze Hinweise, Quellen, „Merke") sitzen auf breiten Bildschirmen **neben** dem Absatz am rechten Rand der Hauptspalte, wie in einem Lehrbuch mit Marginalien; auf schmalen Bildschirmen werden sie eingerückte Absätze im Text [D].

### 3.3 Anpassung an Bildschirmgrößen

| Breite | Verhalten |
|---|---|
| ≥ 1280 px | drei Spalten |
| 1024–1279 px | Inhaltsverzeichnis eingeklappt als schmale Leiste (Disziplinziffern), Randspalte sichtbar |
| 768–1023 px (Tablet) | eine Hauptspalte; Inhaltsverzeichnis als Schublade von links, Randspalte als Schublade von rechts („Zu dieser Lektion") |
| < 768 px (Handy) | eine Spalte; unten eine Leiste mit vier Zielen: Arbeitstisch, Üben, Inhalt, Mehr. Werkzeuge mit Griffbrett im Querformat empfohlen (Hinweis, kein Zwang) |

Berührungsziele mindestens 44 × 44 px auf Touch-Geräten [F: WCAG 2.5.5 (AAA) bzw. Apple HIG]; auf dem Griffbrett ist jede Stelle so groß wie möglich und lässt sich zusätzlich vergrößern.

---

## 4. Navigation

- **Inhaltsverzeichnis** (links): Baum Disziplin → Modul → Lektion. Neben jeder Lektion ein kleines Zustandszeichen (Abschnitt 5.6). Aktuelle Lektion fett mit grünem Strich links.
- **Kolumnentitel** (oben): wie im gedruckten Buch: Disziplin und Modul der aktuellen Seite; jeder Teil ist ein Link (ersetzt eine Brotkrumenleiste).
- **Blättern:** am Ende jeder Lektion „← vorige Lektion · nächste Lektion →" mit Titel; Tastatur `[` und `]`.
- **Suche:** `/` oder `Strg K` öffnet die Suche als ruhiges Feld oben; Treffer gruppiert nach Lektionen, Glossar, Lernzielen, Werkzeugen.
- **Tastenkürzel** (Liste unter `?`): `g a` Arbeitstisch, `g u` Üben, `g i` Inhalt, `n` neue Notiz zur aktuellen Seite, Ziffern 1–4 für Antwortoptionen in Übungen, `Leertaste` Wiedergabe.
- **Werkzeuge in Lektionen** erscheinen als nummerierte Tafel („Tafel 10.8-1 · Akkordlabor") im Text; „Im Werkzeug öffnen" führt mit derselben Einstellung zur Vollansicht.

---

## 5. Komponenten

Jede Komponente ist in `app/src/ui/` (allgemein) oder `app/src/music-ui/` (Musik) umgesetzt und auf einer internen Musterseite (`/muster`, nur im Entwicklungsmodus) mit allen Zuständen zu sehen.

### 5.1 Textbausteine einer Lektion

| Komponente | Gestalt | Einsatz (Rahmenwerk 3.1) |
|---|---|---|
| **Kapitelkopf** | Paragraphnummer in `--brown`, Titel H1, Untertitel kursiv, darunter Zierlinie mit kleinem Ornament (❦) in `--gold` | Anfang jeder Lektion |
| **Initiale** | erster Buchstabe des ersten Absatzes über drei Zeilen, Garamond 500, `--brown` | nur Kapitel- und Disziplinanfang, abschaltbar |
| **Abschnittsetikett** | Kapitälchen `--type-label`, `--ink-2`, Haarlinie darüber | Definition, Erklärung, Theorie, Notation, Gitarre, Anwendung, Typische Fehler, Übungen, Kurztest, Literatur |
| **Definition** | Text eingerückt, links eine 2-px-Linie in `--gold`, Begriff fett | Pflichtblock „Definition" |
| **Merksatz** | kursiv, eingerückt, ohne Rahmen | kurze Kernaussage |
| **Typischer Fehler** | Etikett „Typischer Fehler" in `--oxblood`, Text normal, links ein Ochsenblut-Strich | Pflichtblock „Typische Fehler" |
| **Randnotiz** | `--type-body-small`, `--ink-2`, in der Marginalspalte; Verweiszeichen ° im Text | Ergänzungen, Quellenhinweise |
| **Abbildung / Notenbeispiel** | auf `--paper`, ohne Kasten; Unterschrift darunter klein, mit Nummer | Noten, Griffbilder, Diagramme |
| **Tafel** | eingebettetes Werkzeug: Fläche `--paper-cream`, Haarlinie `--rule`, Nummer und Titel oben links in Kapitälchen | interaktive Werkzeuge im Text |
| **Tabelle** | nur waagerechte Haarlinien (Kopf, Fuß), Kopf in Kapitälchen, Zahlen rechtsbündig mit Versalziffern | Formeln, Vergleiche |
| **Literaturverweis** | (Kostka & Payne 2018, Kap. 4) im Text; Liste im Block „Literatur" mit Prüfzeichen ✔/○ wie im Forschungsbericht | Pflichtblock „Literatur" |
| **Glossarverweis** | punktierte Unterstreichung in `--brown`; bei Fokus/Überfahren eine kleine Erklärung in der Randspalte (kein schwebendes Fenster über dem Text) | Fachbegriffe |

### 5.2 Bedienelemente

| Komponente | Gestalt | Zustände |
|---|---|---|
| **Schaltfläche, primär** | Source Sans 3 600, Text `--paper-cream` auf `--green`, Ecken 2 px, Höhe 40 px | ruhend, Fokus (2-px-Ring `--brown` mit 2 px Abstand), gedrückt (dunkler), deaktiviert (`--ink-3` auf `--paper-aged`) |
| **Schaltfläche, sekundär** | Text `--ink`, Rahmen 1 px `--rule-strong`, transparent | wie oben |
| **Textschaltfläche** | wie ein Link, `--brown`, unterstrichen bei Fokus | für „Überspringen", „Mehr" |
| **Textfeld** | Fläche `--paper-cream`, Rahmen unten 1 px `--rule-strong` (wie eine Schreiblinie), Beschriftung darüber in Kapitälchen | Fokus: Linie 2 px `--green`; Fehler: Linie `--oxblood` und Text darunter |
| **Antwortoptionen** | Liste mit Buchstaben (a) (b) (c), ganze Zeile wählbar, Tastenziffer rechts | gewählt: grüner Strich links; nach Bewertung richtig: ✓ grün, falsch: ✗ Ochsenblut, richtige Lösung zusätzlich markiert |
| **Register (Tabs)** | Kapitälchen-Wörter mit Unterstrich für das aktive | — |
| **Schalter** | klassisches Kontrollkästchen mit Häkchen, kein iOS-Schiebeschalter | — |
| **Dialog** | Fläche `--paper`, Haarlinie, keine Schatten außer einer sehr weichen Abdunklung des Hintergrunds | nur für Bestätigungen, die etwas löschen oder überschreiben |
| **Hinweis** | Zeile unter dem Kolumnentitel oder im Arbeitstisch, Etikett in Kapitälchen, schließbar | z. B. „Letzte Dateisicherung vor 9 Tagen." |

Ecken: 2 px überall (Buchdruck kennt keine runden Karten) [D]. Schatten: keine, außer der Abdunklung hinter Dialogen.

### 5.3 Übung und Rückmeldung

```
AUFGABE 10.8-2                                           3 von 8
Welcher Septakkord ist das?

    [ Notenbeispiel: G – H – D – F ]

 (a) Gmaj7          1
 (b) G7             2      ← gewählt, ✓ richtig
 (c) Gm7            3
 (d) G°7            4

 ✓ Richtig. G7: großer Dreiklang mit kleiner Septime (F).
   Dominantseptakkord, Funktion D⁷ in C-Dur.          Weiter ⏎
```

- Rückmeldung erscheint **sofort** unter der Aufgabe, in ganzen Sätzen, mit dem Grund (Rahmenwerk 4.4). Bei falscher Antwort: was gewählt wurde, was richtig ist und worin der Unterschied liegt („Gmaj7 hätte Fis statt F.").
- Keine Töne, Konfetti oder Punktzahlen. Die Zählung „3 von 8" ist die einzige Mengenangabe.
- Antwortzeit wird gemessen, aber nicht angezeigt (kein Zeitdruck sichtbar, Rahmenwerk 5.3); eine optionale Uhr gibt es nur in Flüssigkeitsübungen, wenn der Lernende sie einschaltet.

### 5.4 Arbeitstisch (Startseite)

Aufbau von oben nach unten wie ein Tagesblatt:

1. **Datum** in Worten („Montag, 30. November") und Zeitbudget („45 Minuten geplant").
2. **Tagesplan** als nummerierte Liste mit Anteilen (Einspielen, Wiederholung, Neues, Gehör, Technik, Musik, Journal; Rahmenwerk 7). Jede Zeile hat eine **kursive Begründung** darunter („Weil die Septimen im Hören noch unsicher sind (62 % in den letzten 20 Versuchen)."). Schaltfläche „Sitzung beginnen".
3. **Aktuelle Position**: Disziplinen mit aktueller Lektion je aktivem Strang.
4. **Fällige Wiederholungen**: Zahl und Bereiche, ohne Druckformulierungen.
5. **Zuletzt**: die letzten drei Sitzungen in einer Zeile je Sitzung; letzte Journaleinträge; angeheftete Notizen.

Keine Wochen-Ketten, keine Flammen, keine Prozentringe.

### 5.5 Beherrschungsanzeige

Die fünf Zustände aus dem Rahmenwerk (5.1) werden mit Wort **und** Zeichen dargestellt:

| Zustand | Zeichen | Farbe | Wort |
|---|---|---|---|
| unbekannt | ○ | `--ink-3` | noch nicht begonnen |
| reaktivierbar | ◌ | `--ink-2` | früher gekannt |
| in Arbeit | ◐ | `--ink` | in Arbeit |
| gemeistert | ● | `--green` | gemeistert |
| gefährdet | ◐ mit Punkt | `--oxblood` | zu wiederholen |

Auf Modul- und Stufenebene: eine feine Linie aus kurzen Segmenten (ein Segment je Lernziel, gefüllt je Zustand), darunter in Worten „14 von 22 Lernzielen gemeistert". Keine Prozentkreise [D].

### 5.6 Journal, Notizen, Komposition

- Journaleinträge sehen aus wie datierte Tagebuchseiten: Datum als Kapitälchen-Etikett, Felder des Rahmenwerks (Ziel, Ergebnis, Schwierigkeit, nächster Schritt, Körper) als kurze beschriftete Absätze.
- Notizen in Garamond kursiv in der Randspalte, mit Datum.
- Kompositionsnotizbuch: zweispaltig auf breiten Bildschirmen (links Noten/Akkordfolge, rechts Analyse und Notizen); Versionen als Liste mit Datum wie ein Änderungsverzeichnis.

---

## 6. Musikdarstellung

### 6.1 Notensatz

- VexFlow mit **Bravura**, Notenlinien `--ink` mit 1 px, Hilfslinien gleich.
- Gitarre im **oktavierenden Violinschlüssel** (Violinschlüssel mit 8 darunter) [F: Standardnotation der Gitarre, klingt eine Oktave tiefer als notiert].
- Tabulatur unter dem System, gleiche Breite, Ziffern in Source Sans 3.
- Hervorhebungen in Notenbeispielen: Notenkopf in `--green` (z. B. Grundton) oder `--oxblood` (Fehlerstelle), immer mit Beschriftung darüber („G", „Sept.").
- Größe: Systemhöhe so, dass ein Zwischenraum ≈ halbe x-Höhe des Fließtexts mal 2,5; Noten sollen im Text nicht kleiner als die Schrift wirken.

### 6.2 Griffbrett

- Waagerecht, Sattel links (Rechtshänder), Saite 1 (hohes E) **oben** wie in der Tabulatur; umschaltbar (Linkshänder, Sicht vom Spieler).
- Zeichnung als Strichgrafik: Bünde `--rule-strong`, Saiten `--ink-2` mit leicht zunehmender Stärke zu den tiefen Saiten, Sattel doppelt so kräftig, Bundmarkierungen 3/5/7/9/12 (Doppelpunkt) als kleine Kreise in `--rule`.
- Bundzahlen darunter in Source Sans 3 klein.
- **Markierungen nach Rolle** (nicht nach Regenbogenfarbe) [D]:

| Rolle | Darstellung |
|---|---|
| Grundton | gefüllter Kreis `--green`, Beschriftung hell |
| Akkord-/Leitereigener Ton | Kreis mit Rand `--ink`, Fläche `--paper-cream`, Beschriftung `--ink` |
| Zusatzton / Spannung | Raute mit Rand `--ink-2` |
| gewählte Stelle (Quiz) | Rand `--brown`, 2 px |
| richtig / falsch (Quiz) | Häkchen grün / Kreuz Ochsenblut neben der Stelle |

- Beschriftung je nach Einstellung: Tonname (deutsch/international), Intervall zum Grundton (1, ♭3, 5 …), Stufe, Fingernummer oder nichts (Testmodus).

### 6.3 Weitere Musikgrafiken

- **Akkorddiagramm:** senkrecht, Sattel oben als kräftige Linie, Barré als Bogen, Fingernummern in den Punkten, „x" und „o" über den Saiten; Bundangabe links („5 fr" → deutsch „5. Bd.").
- **Quintenzirkel:** zwei Ringe (Dur außen, Moll innen), Vorzeichen als Zahl, gewählte Tonart grün umrandet, leitereigene Akkorde als Bogen in `--wash-gold`. Keine Farbringe.
- **Klaviatur** (für Intervalle und Akkorde, da anschaulicher): Tasten Elfenbein und Anthrazit, markierte Tasten mit Punkt.
- **Stufen und Funktionen:** Zeile unter Akkordfolgen: oben Akkordsymbol, darunter römische Ziffer, darunter Funktion in Kapitälchen.

---

## 7. Bewegung

- Erlaubt: Überblenden von Seiten und Schubladen 150 ms, Ein- und Ausklappen im Inhaltsverzeichnis 150 ms; Wiedergabemarke im Notenbild folgt der Musik.
- Nicht erlaubt: federnde Effekte, Parallaxe, Zähleranimationen, wackelnde Fehler.
- `prefers-reduced-motion: reduce` schaltet alle Übergänge ab [F: CSS-Medienabfrage].
- Das Metronom zeigt den Schlag als ruhiges Aufleuchten eines Punktes; ein Taktpendel ist optional.

---

## 8. Sprache und Ton

Die Texte der Oberfläche gehören zum Design [D].

- **Anrede:** „du", sachlich und freundlich, wie eine Lehrerin oder ein Lehrer im Einzelunterricht.
- **Keine Ausrufezeichen**, keine Superlative („Super!", „Fantastisch!"), keine künstliche Dringlichkeit („Verpasse nicht …").
- **Begründen statt antreiben:** „Heute zuerst die Wiederholung der Intervalle, weil sie seit 9 Tagen fällig sind." statt „Du hast 23 Karten offen!"
- **Fehler sachlich:** „Nicht ganz. Gefragt war die kleine Sexte (8 Halbtöne); gewählt hast du die große Sexte (9)."
- **Fachsprache:** deutscher Begriff mit englischem in Klammern beim ersten Auftreten (Brief Abschnitt 11), danach deutsch.
- **Beschriftungen** sind Substantive oder Verben im Infinitiv („Sitzung beginnen", „Sicherung anlegen"), nicht „Los geht's".

---

## 9. Was es bewusst nicht gibt

Punkte, Abzeichen, Ranglisten, Streaks, Flammen, Konfetti, Maskottchen, Comic-Illustrationen, große abgerundete Karten, Glas-Effekte, Verläufe, Neon, Dashboards mit Kacheln und Kreisdiagrammen, Benachrichtigungen außerhalb der App, schwebende Hilfe-Blasen über dem Text (Brief 10.3, Rahmenwerk 12).

---

## 10. Umsetzung

### 10.1 Design-Tokens

Alle Werte als CSS-Variablen in `app/src/styles/tokens.css`; Komponenten verwenden **nur** Tokens, nie feste Werte (Lint-Regel `stylelint-declaration-strict-value` o. ä.).

```css
:root {
  /* Farbe */
  --paper: #F7F2E7; --paper-aged: #EFE6D2; --paper-cream: #FBF8F1;
  --ink: #2B2925; --ink-2: #5A544A; --ink-3: #6B6457;
  --brown: #5C3B24; --green: #3F5A45; --oxblood: #8B3A2E;
  --gold: #A88A4E; --gold-ink: #7D6431; --wash-gold: #E9DDBF;
  --rule: #D9CCB0; --rule-strong: #B8A57E;
  /* Schrift */
  --font-text: "EB Garamond", Garamond, "Times New Roman", serif;
  --font-ui: "Source Sans 3", system-ui, sans-serif;
  --font-music-text: "Bravura Text", var(--font-text);
  /* Raum */
  --space-1: 4px; --space-2: 8px; --space-3: 15px; --space-4: 30px; --space-5: 60px; --space-6: 90px;
  --measure: 66ch; --radius: 2px;
  --toc-width: 280px; --aside-width: 300px;
  /* Bewegung */
  --duration: 150ms; --easing: ease-out;
}
[data-theme="abend"] { --paper: #1F1C18; --paper-aged: #2A2621; --ink: #E8E0CF; --ink-2: #B9AF9C;
  --green: #8FAE93; --oxblood: #D98A7C; --brown: #D2B48C; --gold: #C9AE74; /* … */ }
@media (prefers-reduced-motion: reduce) { :root { --duration: 0ms; } }
```

### 10.2 Dateien

```
app/src/styles/   tokens.css · fonts.css · base.css (Grundtypografie, Links, Listen, Tabellen)
app/src/ui/       Heading · Label · Prose · Definition · MarginNote · Figure · Plate · Table ·
                  Button · TextField · ChoiceList · Tabs · Checkbox · Dialog · Notice · MasteryMark · MasteryBar
app/src/layout/   BookLayout · RunningHead · TableOfContents · Aside · PageTurn
app/src/music-ui/ NoteName · ChordSymbol · RomanNumeral · Staff · Fretboard · ChordDiagram · CircleOfFifths · Keyboard
```

### 10.3 Prüfliste für jede neue Seite

1. Haupttext höchstens 66 Zeichen breit?
2. Nur Tokens verwendet?
3. Kontrast aller Texte ≥ 4,5 : 1 in beiden Modi?
4. Bedeutung nie nur über Farbe?
5. Mit Tastatur vollständig bedienbar, Fokus sichtbar?
6. Bei 390 px Breite ohne waagerechten Bildlauf?
7. Keine Animation außer den erlaubten?
8. Texte nach Abschnitt 8?
9. Tonnamen und Akkordsymbole über die zentralen Komponenten?

---

## Quellen

- W3C (2023). *Web Content Accessibility Guidelines (WCAG) 2.2*. Kontrastformel und Erfolgskriterien 1.4.1, 1.4.3, 1.4.6, 2.5.5; Werte in Abschnitt 2 damit nachgerechnet.
- Bringhurst, R. (2004). *The Elements of Typographic Style* (3. Aufl.). Hartley & Marks. Satzbreite, Ziffern, Kapitälchen.
- Steinberg Media / W3C Music Notation Community Group. *Standard Music Font Layout (SMuFL)* und Schrift Bravura (SIL OFL).
- Schriftlizenzen: EB Garamond (Georg Duffner, Octavio Pardo), Source Sans 3 (Adobe), Bravura (Steinberg), jeweils SIL Open Font License 1.1.
