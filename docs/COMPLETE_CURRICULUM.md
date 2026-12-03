# THE GUITAR COMPENDIUM — Vollständiges Curriculum (Phase 2)

*Stand: 30. November 2026 · Dokument 3 von 7 · baut auf [RESEARCH_REPORT.md](RESEARCH_REPORT.md) auf*

---

## 0. Grundlagen dieses Dokuments

### 0.1 Was dieses Dokument festlegt

Die vollständige Hierarchie **Disziplin → Modul → Lektion → Lernziel**, jeweils mit Stufe, Strang, Typ und Voraussetzungen. Es ist die inhaltliche Vorlage für die Seed-Daten in Phase 3. Die Lektionstexte selbst (Definition, Erklärung, Beispiele usw.) entstehen in Phase 9; hier wird festgelegt, **was** jede Lektion lehrt und **woran** Beherrschung gemessen wird.

### 0.2 Entscheidungen und Annahmen

| Nr. | Festlegung | Status |
|---|---|---|
| E1 | Tonnamen deutsch (H; B = B♭), internationaler Name in Klammern, z. B. „H (B)". Akkordsymbole international (Bm, B♭maj7), die Oberfläche löst „B" immer eindeutig auf. | **Vom Lernenden bestätigt** |
| E2 | Stufentheorie (römische Ziffern) als Grundlage, Funktionstheorie (T, S, D, Parallelen) parallel angezeigt. | **Vom Lernenden bestätigt** |
| A1 | Kerninstrument: **Westerngitarre (Stahlsaiten)**, rechte Hand nach **klassischer Fingertechnik** (PIMA). Klassische Gitarre ist voll unterstützt, E-Gitarre ist ein **optionaler Zusatzstrang** (Modul 20, Teile von 19). | Annahme, änderbar |
| A2 | Übungszeit **etwa 45 Minuten an 5–6 Tagen pro Woche**. Die Tagespläne skalieren mit der eingestellten Zeit. | Annahme, änderbar |
| A3 | **Mikrofon optional, standardmäßig aus.** Jede Übung funktioniert ohne Mikrofon (Klick-, Tastatur- oder Selbstbewertung). Mit Mikrofon kommen automatische Tonhöhen- und Rhythmusprüfungen dazu, nur lokal. | Annahme, änderbar |

Kennzeichnung wie im Forschungsbericht: **[F]** Forschung, **[P]** Pädagogik, **[D]** Designentscheidung. In diesem Dokument ist die Struktur selbst überwiegend **[D]**, die Reihenfolge innerhalb der Module folgt überwiegend **[P]** (Lehrwerke, siehe Referenzen je Modul).

### 0.3 Kennungen

| Ebene | Format | Beispiel |
|---|---|---|
| Disziplin | `D1`–`D9` | `D3` Musiktheorie |
| Modul | `M01`–`M35` | `M10` Akkordaufbau |
| Lektion | `M10.L03` | Septakkorde |
| Lernziel | semantischer Schlüssel `bereich.thema.fertigkeit` | `akk.sept.bauen` |

Lernziel-IDs sind **semantisch und stabil**, damit Lektionen später umgeordnet werden können, ohne persönlichen Fortschritt zu verlieren (Forschungsbericht 10.3).

### 0.4 Lernzieltypen

| Code | Typ | Was gemessen wird | Typische Prüfung |
|---|---|---|---|
| **K** | Konzept (deklarativ) | Wissen und Verstehen | Abfrage, Erklären, Konstruieren |
| **F** | Flüssigkeit | Schnelle, sichere Zuordnung | Genauigkeit + Reaktionszeit |
| **H** | Hören | Auditive Kategorisierung, Diktat | Höraufgabe, gemischt |
| **S** | Spielen | Motorische Ausführung | Tempo-Leiter, Rubrik, optional Mikrofon |
| **A** | Analyse | Anwenden von Theorie auf Musik | Analyseaufgabe mit Musterlösung |
| **G** | Gestalten | Komponieren, Arrangieren, Improvisieren | Rubrik, Selbst- und Musterabgleich |

### 0.5 Stränge

`TH` Theorie · `GL` Griffbrett & Lesen · `GH` Gehör · `TE` Technik · `FS` Fingerstyle · `KR` Kreativ · `GE` Geschichte

### 0.6 Notation in diesem Dokument

Jede Lektion ist so aufgebaut:

> **M07.L02 · Titel** — Stufe · Strang · Werkzeug(e)
> - `lernziel.id` **[Typ]** Beschreibung *(← Voraussetzung)*

Voraussetzungen sind **hart**, wenn nicht anders vermerkt; *(weich)* bedeutet empfohlen. Innerhalb einer Lektion setzt jedes Lernziel implizit die vorherigen derselben Lektion voraus.

### 0.7 Umfang auf einen Blick

| Disziplin | Module | Lektionen | Lernziele |
|---|---|---|---|
| D1 Musikalische Grundlagen | 3 | 31 | 57 |
| D2 Gitarre und Griffbrett | 3 | 24 | 43 |
| D3 Musiktheorie | 4 | 42 | 67 |
| D4 Harmonik | 3 | 30 | 42 |
| D5 Gehörbildung | 5 | 35 | 43 |
| D6 Gitarrentechnik | 3 | 43 | 50 |
| D7 Notenlesen und Blattspiel | 2 | 15 | 17 |
| D8 Komposition und Arrangement | 5 | 48 | 49 |
| D9 Musikgeschichte | 7 | 27 | 29 |
| **Summe** | **35** | **295** | **397** |

*(Automatisch aus diesem Dokument gezählt. Lernziele mit Lektionsnummer: siehe Disziplinen; Anhang A–G fasst zusammen.)*

---

# DISZIPLIN I — MUSIKALISCHE GRUNDLAGEN (D1)

Ziel: Die physikalischen und notationstechnischen Grundlagen so beherrschen, dass jedes spätere Thema darauf aufbauen kann. Für den Lernenden voraussichtlich teils Wiederholung; die Einstufung entscheidet.

## Modul 1 — Musik verstehen (Understanding Music)

Strang TH · Stufe I · Werkzeuge: Klangexperimente (Oszillator, Obertonspektrum), Glossar
Referenzen: Ziegenrücker, *ABC Musik*; Open Music Theory (Fundamentals)

**M01.L01 · Schall und Schwingung (Sound)** — I · TH
- `grl.schall.definition` **[K]** Schall als Druckschwingung erklären; Frequenz (Hz) und Amplitude unterscheiden.
- `grl.schall.tonhoehe` **[K]** Zusammenhang Frequenz ↔ wahrgenommene Tonhöhe (Pitch) erklären; Kammerton a¹ = 440 Hz kennen.

**M01.L02 · Töne, Oktaven und das Verhältnis 2:1** — I · TH
- `grl.oktave.verhaeltnis` **[K]** Oktave als Frequenzverdopplung erklären; Oktavlage-Bezeichnungen (große, kleine, eingestrichene Oktave; wissenschaftlich C2, C3, C4) zuordnen.
- `grl.oktave.hoeren` **[H]** Zwei Töne als „gleicher Tonname/andere Oktave" erkennen. *(weich ← `gh.tonhoehe.richtung`)*

**M01.L03 · Die Obertonreihe (Harmonic Series)** — I · TH
- `grl.oberton.reihe` **[K]** Die ersten 8 Teiltöne über einem Grundton benennen (1:1 Grundton, 2 Oktave, 3 Quinte, 4 Oktave, 5 große Terz, 6 Quinte, 7 „natürliche" kleine Septime, 8 Oktave).
- `grl.oberton.gitarre` **[K]** Natürliche Flageoletts am 12., 7., 5. Bund als 2., 3., 4. Teilton erklären. *(← `grl.oberton.reihe`)*
- `grl.oberton.stimmung` **[K]** Unterschied reine Stimmung / gleichstufige Stimmung (Equal Temperament) in Grundzügen erklären; warum Gitarrenbünde gleichstufig gesetzt sind.

**M01.L04 · Klangfarbe (Timbre)** — I · TH
- `grl.klangfarbe.definition` **[K]** Klangfarbe über Obertonspektrum und Hüllkurve (Attack, Decay) erklären.
- `grl.klangfarbe.gitarre` **[H]** Anschlagsort (am Steg / über dem Schallloch / am Hals) am Klang unterscheiden.

**M01.L05 · Dynamik (Dynamics)** — I · TH
- `grl.dynamik.stufen` **[K]** Dynamikbezeichnungen pp–ff, crescendo, decrescendo/diminuendo, sfz, fp kennen und ordnen.
- `grl.dynamik.spielen` **[S]** Einen Ton in drei klar unterscheidbaren Lautstärken (p, mf, f) spielen.

**M01.L06 · Tempo und Puls (Tempo, Beat)** — I · TH
- `grl.tempo.bpm` **[K]** Tempo in Schlägen pro Minute; Metronomangabe ♩ = 80 lesen.
- `grl.tempo.bezeichnungen` **[K]** Italienische Tempobezeichnungen (Largo, Adagio, Andante, Moderato, Allegro, Presto) und Veränderungen (accelerando, ritardando, rubato, a tempo) zuordnen.

**M01.L07 · Musikalischer Ausdruck und Grundbegriffe** — I · TH
- `grl.ausdruck.begriffe` **[K]** Kernbegriffe Melodie, Harmonie, Rhythmus, Metrum, Phrase, Textur (homophon, polyphon, monophon) definieren.
- `grl.ausdruck.textur.hoeren` **[H]** Monophone, homophone und polyphone Textur in Hörbeispielen erkennen. *(← `grl.ausdruck.begriffe`)*

## Modul 2 — Notenschrift (Musical Notation)

Strang GL · Stufe I · Werkzeuge: Notenleser, Notennamen-Trainer, Glossar
Referenzen: Leavitt Bd. 1; Ziegenrücker; musictheory.net

**M02.L01 · Notensystem und Violinschlüssel (Staff, Treble Clef)** — I · GL
- `not.system.aufbau` **[K]** Fünf Linien, vier Zwischenräume, Zählung von unten; Violinschlüssel als G-Schlüssel (umschließt g¹).
- `not.violin.stammtoene` **[F]** Stammtöne im Violinschlüssel e¹–f² benennen; Kriterium ≥ 95 %, ≤ 2 s.

**M02.L02 · Hilfslinien (Ledger Lines)** — I · GL
- `not.hilfslinien.unten` **[F]** Töne mit bis zu 3 Hilfslinien unter dem System benennen (bis e, tiefste Gitarrensaite notiert). *(← `not.violin.stammtoene`)*
- `not.hilfslinien.oben` **[F]** Töne mit bis zu 5 Hilfslinien über dem System benennen (Gitarre bis etwa h³ notiert, 19. Bund); Oktavierungszeichen 8va kennen. *(← `not.violin.stammtoene`)*

**M02.L03 · Bassschlüssel (Bass Clef)** — II · GL
- `not.bass.stammtoene` **[F]** Stammtöne im Bassschlüssel G–a benennen. Für Harmonielehre, Generalbass und Partituranalyse nötig, nicht für Gitarrennoten.
- `not.bass.violin.vergleich` **[K]** Gleiche Tonhöhe in beiden Schlüsseln erkennen (c¹ als Hilfslinie zwischen den Systemen).

**M02.L04 · Tonnamen, deutsche und internationale Benennung** — I · GL
- `not.namen.stamm` **[K]** Sieben Stammtöne C D E F G A H; Entsprechung zu internationalem B.
- `not.namen.deutsch.intl` **[F]** Deutsche und internationale Namen sicher übersetzen, inkl. B = B♭, H = B, Es/As/Des/Ges/Ces, Fis/Cis/Gis/Dis/Ais, Eis, His. *(← `not.namen.stamm`)*

**M02.L05 · Vorzeichen: Kreuz, B, Auflösungszeichen (Accidentals)** — I · GL
- `not.vorzeichen.wirkung` **[K]** ♯, ♭, ♮, Doppelkreuz 𝄪, Doppel-B 𝄫 und ihre Wirkung (± Halbton) erklären; Gültigkeit im Takt.
- `not.vorzeichen.lesen` **[F]** Noten mit Versetzungszeichen benennen. *(← `not.violin.stammtoene`, `not.namen.deutsch.intl`)*

**M02.L06 · Enharmonik (Enharmonic Equivalents)** — I · GL
- `not.enharmonik.paare` **[K]** Enharmonische Verwechslungen nennen (Fis = Ges, Eis = F, H = Ces, Cis = Des usw.).
- `not.enharmonik.kontext` **[K]** Erklären, warum die Schreibweise vom tonalen Zusammenhang abhängt (z. B. Leitton Fis in G-Dur, nicht Ges). *(weich ← `ton.dur.vorzeichen`)*

**M02.L07 · Notenwerte und Pausen (Note Values, Rests)** — I · GL
- `not.werte.dauer` **[K]** Ganze, Halbe, Viertel, Achtel, Sechzehntel, Zweiunddreißigstel und entsprechende Pausen; Verhältnis 2:1.
- `not.werte.lesen` **[F]** Notenwerte und Pausen schnell erkennen.

**M02.L08 · Punktierungen, Haltebögen, Bindebögen (Dots, Ties, Slurs)** — I · GL
- `not.punkt.dauer` **[K]** Punkt (+ halber Wert) und Doppelpunkt (+ halber + viertel Wert).
- `not.haltebogen.bindebogen` **[K]** Haltebogen (gleiche Tonhöhe, Dauer addiert) von Bindebogen/Legatobogen (verschiedene Tonhöhen; auf der Gitarre oft Hammer-on/Pull-off) unterscheiden.

**M02.L09 · Artikulation (Articulation)** — I · GL
- `not.artikulation.zeichen` **[K]** Staccato, Tenuto, Akzent, Marcato, Fermate, Legato erkennen und erklären.
- `not.artikulation.spielen` **[S]** Staccato vs. Legato auf der Gitarre ausführen (Abdämpfen mit linker/rechter Hand). *(weich ← `tech.dämpfen.grund`)*

**M02.L10 · Dynamik-, Tempo- und Vortragsbezeichnungen in der Notation** — I · GL
- `not.vortrag.lesen` **[K]** Dynamikzeichen, Gabeln, Tempo- und Vortragsangaben im Notentext finden und deuten. *(← `grl.dynamik.stufen`, `grl.tempo.bezeichnungen`)*

**M02.L11 · Formzeichen und Partiturorganisation** — II · GL
- `not.form.wiederholung` **[K]** Wiederholungszeichen, Volta-Klammern (1./2. Ende), D.C., D.S., al Fine, al Coda, Coda-Zeichen.
- `not.form.ablauf` **[A]** Den Ablauf eines Notentexts mit Wiederholungen als Taktfolge angeben.

## Modul 3 — Rhythmus (Rhythm)

Strang GL/GH · Stufe I–III · Werkzeuge: Rhythmustrainer (Tippen), Metronom, Rhythmusdiktat
Referenzen: Hoffman, Pelto & White (Takadimi); Leavitt, *Melodic Rhythms*; Reed, *Progressive Steps to Syncopation for the Modern Drummer*

**M03.L01 · Puls, Metrum, Takt (Beat, Meter, Measure)** — I · GL
- `rhy.puls.halten` **[S]** Zum Metronom gleichmäßig tippen (60–120 bpm); mittlere Abweichung ≤ 30 ms. *(Schwellen siehe Forschungsbericht 6.3)*
- `rhy.metrum.begriff` **[K]** Schwere und leichte Zählzeiten; Takt als Gruppierung.

**M03.L02 · Einfache Taktarten (Simple Meter)** — I · GL
- `rhy.einfach.takt` **[K]** 2/4, 3/4, 4/4 (C), 2/2 (alla breve) lesen; Zählzeit = Viertel bzw. Halbe.
- `rhy.einfach.lesen` **[S]** Rhythmen aus Ganzen bis Achteln in 4/4 und 3/4 mittippen bzw. auf einem Ton spielen. *(← `not.werte.lesen`, `rhy.puls.halten`)*

**M03.L03 · Unterteilung und Rhythmussilben (Subdivision)** — I · GL
- `rhy.silben.takadimi` **[K]** Takadimi-Silben für Viertel, Achtel, Sechzehntel (ta, ta-di, ta-ka-di-mi) anwenden.
- `rhy.unterteilung.innere` **[S]** Bei Vierteln innerlich Achtel/Sechzehntel unterteilen; mit Metronom nur auf Zählzeit 1 stabil bleiben.

**M03.L04 · Sechzehntel und Kombinationen** — II · GL
- `rhy.sechzehntel.lesen` **[S]** Alle Sechzehntelkombinationen einer Zählzeit (ta-ka-di-mi, ta-di-mi, ta-ka-di, ta-mi usw.) lesen und tippen. *(← `rhy.silben.takadimi`)*

**M03.L05 · Punktierte Rhythmen** — II · GL
- `rhy.punktiert.lesen` **[S]** Punktierte Viertel + Achtel, punktierte Achtel + Sechzehntel lesen und ausführen. *(← `not.punkt.dauer`, `rhy.sechzehntel.lesen`)*

**M03.L06 · Triolen und andere Unterteilungen (Tuplets)** — II · GL
- `rhy.triole.begriff` **[K]** Achteltriole, Vierteltriole, Sechzehnteltriole; Duole und Quintole als Konzept.
- `rhy.triole.spielen` **[S]** Wechsel zwischen Achteln und Achteltriolen ohne Temposchwankung. *(← `rhy.unterteilung.innere`)*

**M03.L07 · Zusammengesetzte Taktarten (Compound Meter)** — II · GL
- `rhy.zusammengesetzt.begriff` **[K]** 6/8, 9/8, 12/8 als zwei, drei, vier punktierte Viertel; Unterschied 6/8 vs. 3/4.
- `rhy.zusammengesetzt.lesen` **[S]** Rhythmen in 6/8 lesen und tippen (Takadimi: ta-ki-da). *(← `rhy.einfach.lesen`)*

**M03.L08 · Synkopen (Syncopation)** — II · GL
- `rhy.synkope.begriff` **[K]** Synkope als Betonung leichter Zählzeiten bzw. Überbindung über schwere Zählzeit.
- `rhy.synkope.spielen` **[S]** Synkopierte Achtelrhythmen (Reed-Stil) bei ♩ = 80–100 sicher. *(← `rhy.einfach.lesen`)*

**M03.L09 · Akzente und Gruppierung** — II · GL
- `rhy.akzent.verschoben` **[S]** Akzentmuster (z. B. 3+3+2 in Achteln) über einem 4/4-Puls spielen.

**M03.L10 · Ungerade und wechselnde Taktarten (Odd, Mixed Meter)** — IV · GL
- `rhy.ungerade.lesen` **[S]** 5/4, 7/8 (2+2+3 usw.) lesen und spielen; Taktwechsel.

**M03.L11 · Polyrhythmik (Polyrhythm)** — V · GL
- `rhy.poly.32` **[S]** 3:2 (Hemiole) sicher, beide Ebenen getrennt tippen.
- `rhy.poly.43` **[S]** 4:3 tippen. *(← `rhy.poly.32`)*

**M03.L12 · Groove, Swing und Mikrotiming** — IV · GL
- `rhy.swing.begriff` **[K]** Swing-Achtel als ungleichmäßige Achtel (variabel, ungefähr triolisch); Notation „Swing" über geraden Achteln.
- `rhy.groove.spielen` **[S]** Mit Metronom auf 2 und 4 einen Swing- und einen Straight-Groove stabil spielen.

**M03.L13 · Metronompraxis** — I–V · GL (wiederkehrend)
- `rhy.metronom.luecke` **[S]** Metronom mit Aussetzern (z. B. 2 Takte an, 2 aus) folgen, ohne Tempoverlust > 3 %.

---

# DISZIPLIN II — DIE GITARRE UND DAS GRIFFBRETT (D2)

## Modul 4 — Das Instrument verstehen (Understanding the Instrument)

Strang TE · Stufe I · Werkzeuge: Glossar, beschriftete Instrumentendiagramme
Referenzen: Noad; Herstellerunabhängige Instrumentenkunde [P]

**M04.L01 · Anatomie der Gitarre** — I · TE
- `ins.anatomie.teile` **[K]** Kopf, Mechaniken, Sattel, Hals, Griffbrett, Bünde, Korpus, Decke, Schallloch, Steg, Stegeinlage, Halsstab benennen.

**M04.L02 · Saiten, Mensur und Bundabstände (Scale Length)** — I · TE
- `ins.mensur.begriff` **[K]** Mensur (z. B. ca. 650 mm klassisch, ca. 628–648 mm Steelstring/E-Gitarre); 12. Bund = halbe Mensur.
- `ins.bund.gleichstufig` **[K]** Bundabstand nach dem Faktor 2^(1/12) erklären. *(← `grl.oberton.stimmung`)*

**M04.L03 · Stimmmechanik und Stimmen (Tuning)** — I · TE
- `ins.stimmen.stimmgeraet` **[S]** Gitarre mit Stimmgerät in Standardstimmung stimmen.
- `ins.stimmen.gehoer` **[S]** Gitarre relativ nach Gehör stimmen (5.-Bund-Methode, am 4. Bund für G→H; Flageolett-Methode). *(← `gtr.stimmung.standard`)*

**M04.L04 · Bauarten: Konzert-, Western- und E-Gitarre** — I · TE
- `ins.bauart.vergleich` **[K]** Nylon- vs. Stahlsaiten, Halsbreite, Zugkraft, Bebalkung (Fächer- vs. X-Bebalkung) und Klangfolgen.
- `ins.e.tonabnehmer` **[K]** Tonabnehmer (Single Coil, Humbucker), Wahlschalter, Ton-/Lautstärkeregler, Rolle des Verstärkers. *(Strang E-Gitarre optional)*

**M04.L05 · Einstellung und Pflege** — II · TE
- `ins.einstellung.grund` **[K]** Saitenlage, Halskrümmung, Oktavreinheit (Intonation) als Einflussgrößen auf Spielbarkeit; Saitenwechsel.

## Modul 5 — Standardstimmung und Töne (Standard Tuning and Notes)

Strang GL · Stufe I · Werkzeuge: **Interaktives Griffbrett**, Notennamen-Trainer
Referenzen: Leavitt Bd. 1; Goodrick

**M05.L01 · Standardstimmung E–A–D–G–H–E** — I · GL
- `gtr.stimmung.standard` **[K]** Leersaiten von tief nach hoch nennen, Saitennummern 6–1, klingende Höhe E2–E4.
- `gtr.stimmung.intervalle` **[K]** Abstände der Leersaiten: Quarte, Quarte, Quarte, große Terz (G–H), Quarte. *(← `int.namen.grund`)*

**M05.L02 · Halbton, Ganzton, chromatische Folge** — I · GL
- `gtr.halbton.bund` **[K]** Ein Bund = ein Halbton; zwei Bünde = Ganzton.
- `gtr.chromatisch.reihe` **[F]** Chromatische Folge aufwärts (mit ♯) und abwärts (mit ♭) aufsagen; natürliche Halbtöne E–F und H–C.

**M05.L03 · Natürliche Töne auf jeder Saite** — I · GL
- `gtr.saite6.natuerlich` **[F]** Alle natürlichen Töne auf der 6. Saite (0–12) benennen und finden; ≥ 95 %, ≤ 2 s.
- `gtr.saite5.natuerlich` **[F]** Dasselbe für die 5. Saite.
- `gtr.saiten.alle.natuerlich` **[F]** Dasselbe für alle sechs Saiten (Bünde 0–12). *(← beide vorige)*

**M05.L04 · Alterierte Töne und Enharmonik am Griffbrett** — I · GL
- `gtr.alteriert.finden` **[F]** Jeden der 12 Tonnamen (beide enharmonischen Schreibweisen) auf jeder Saite finden. *(← `gtr.saiten.alle.natuerlich`, `not.enharmonik.paare`)*

**M05.L05 · Ein Ton, alle Orte** — I · GL
- `gtr.ton.alleorte` **[F]** Alle Vorkommen eines Tons in Bünden 0–12 in ≤ 10 s markieren (Griffbrett-Werkzeug).
- `gtr.ton.alleorte.spielen` **[S]** Am Instrument alle Vorkommen eines Tons im Metronomtakt spielen (♩ = 60). *(Mikrofon optional)*

**M05.L06 · Gleiche Tonhöhe, verschiedene Stellen (Unisono)** — I · GL
- `gtr.unisono.positionen` **[K]** Für einen gegebenen klingenden Ton alle Griffstellen nennen (z. B. e¹: 1. Saite leer, 2. Saite 5. Bund, 3. Saite 9. Bund, 4. Saite 14. Bund, 5. Saite 19. Bund).

**M05.L07 · Gitarrennotation und Griffbrett verbinden** — I · GL
- `gtr.notation.oktavierend` **[K]** Gitarre klingt eine Oktave tiefer als notiert; Violinschlüssel mit 8 darunter. *(← `not.violin.stammtoene`)*
- `gtr.notation.ilage` **[F]** Notierte Töne der I. Lage (Bünde 0–4) der Griffstelle zuordnen. *(← `not.hilfslinien.unten`, `gtr.saiten.alle.natuerlich`)*

**M05.L08 · Alternative Stimmungen (Alternate Tunings)** — IV · GL
- `gtr.stimmung.alt` **[K]** Drop D (D–A–D–G–H–E), DADGAD, Open G (D–G–D–G–H–D), Open D (D–A–D–Fis–A–D), Halbton tiefer; Auswirkungen auf Griffbilder und Klang. *(← `gtr.stimmung.intervalle`)*
- `gtr.stimmung.alt.spielen` **[S]** In Drop D und DADGAD umstimmen und je ein kurzes Stück spielen. *(← `gtr.stimmung.alt`, `ins.stimmen.gehoer`)*

## Modul 6 — Griffbrettbeherrschung (Fretboard Mastery)

Strang GL · Stufe II–IV · Werkzeuge: Griffbrett (Intervall-, Skalen-, Akkordmodus), Positions-Trainer
Referenzen: Goodrick, *The Advancing Guitarist*; Edwards, *Fretboard Logic*; Leavitt Bd. 1–3

**M06.L01 · Töne über dem 12. Bund** — II · GL
- `gtr.oberer.bereich` **[F]** Töne in Bünden 12–19 über die Oktavregel (Bund − 12) benennen.

**M06.L02 · Oktavmuster (Octave Shapes)** — II · GL
- `gtr.oktave.muster` **[K]** Oktavmuster: 2 Saiten höher + 2 Bünde (6.→4., 5.→3. Saite); bei Überquerung der G–H-Grenze + 3 Bünde (4.→2., 3.→1.). 3 Saiten höher − 3 Bünde (6.→3. Saite); bei Überquerung der G–H-Grenze − 2 Bünde (5.→2., 4.→1.).
- `gtr.oktave.anwenden` **[F]** Ausgehend von einem Ton alle Oktaven per Muster finden. *(← `gtr.oktave.muster`)*

**M06.L03 · Intervallformen auf dem Griffbrett** — II · GL
- `gtr.intervall.formen` **[K]** Lage aller Intervalle bis zur Oktave auf benachbarten Saiten, inkl. Verschiebung um einen Bund über die G–H-Grenze. *(← `int.alle.namen`, `gtr.stimmung.intervalle`)*
- `gtr.intervall.finden` **[F]** Intervall von beliebigem Ausgangston auf dem Griffbrett zeigen.

**M06.L04 · Ein-Saiten-Spiel (horizontal)** — II · GL
- `gtr.horizontal.skala` **[S]** Dur-Tonleiter auf einer Saite spielen und die Stufen benennen. *(← `skl.dur.bau`)*

**M06.L05 · Lagenspiel (Position Playing)** — II · GL
- `gtr.lage.begriff` **[K]** Lage = Bund des 1. Fingers; Ein-Finger-pro-Bund-Prinzip; Streckungen.
- `gtr.lage.v.vii` **[F]** Töne in V. und VII. Lage benennen und aus Noten finden. *(← `gtr.notation.ilage`)*

**M06.L06 · Das CAGED-System** — II · GL
- `gtr.caged.formen` **[K]** Die fünf Akkordformen C, A, G, E, D als verschiebbare Dur-Formen; Reihenfolge entlang des Halses. *(← `gtr.akkord.offen.dur`)*
- `gtr.caged.intervalle` **[K]** In jeder Form Grundton, Terz, Quinte markieren (Intervallbeschriftung statt nur Form).
- `gtr.caged.verbinden` **[S]** Einen Dur-Akkord in allen fünf Formen nacheinander greifen (z. B. C in C-, A-, G-, E-, D-Form).
- `gtr.caged.moll` **[K]** Moll-Varianten (Am-, Em-, Dm-Form; Cm/Gm-Formen als Teilgriffe).

**M06.L07 · Tonleiterpositionen nach CAGED** — III · GL
- `gtr.caged.skala` **[S]** Dur-Tonleiter in den fünf CAGED-Positionen um den Akkord spielen. *(← `gtr.caged.verbinden`, `skl.dur.bau`)*

**M06.L08 · Drei Töne pro Saite (3NPS)** — III · GL
- `gtr.3nps.sieben` **[S]** Sieben 3NPS-Positionen der Dur-Tonleiter (je mit Startstufe benannt). *(← `skl.dur.bau`)*
- `gtr.3nps.vergleich` **[K]** Vor- und Nachteile 3NPS vs. CAGED.

**M06.L09 · Horizontal und vertikal navigieren** — III · GL
- `gtr.navigation.diagonal` **[S]** Diagonale Tonleitermuster über zwei Oktaven mit geplanten Lagenwechseln.

**M06.L10 · Arpeggien auf dem Griffbrett** — III · GL
- `gtr.arpeggio.dreiklang` **[S]** Dur-, Moll-, verminderte Dreiklangsarpeggien in zwei Lagen. *(← `akk.drei.bau`)*
- `gtr.arpeggio.sept` **[S]** Septakkord-Arpeggien (maj7, 7, m7, m7♭5) in zwei Lagen. *(← `akk.sept.bauen`)*

**M06.L11 · Automatisierung: ganze Griffbrettkenntnis** — IV · GL
- `gtr.griffbrett.flussig` **[F]** Beliebige Position (0–19) → Ton in ≤ 1 s, ≥ 95 %. *(← `gtr.alteriert.finden`, `gtr.oberer.bereich`)*
- `gtr.griffbrett.stufen` **[F]** In gegebener Tonart beliebige Position → Skalenstufe in ≤ 1,5 s. *(← `ton.dur.vorzeichen`)*

---

# DISZIPLIN III — MUSIKTHEORIE (D3)

## Modul 7 — Intervalle (Intervals)

Strang TH (Hören: Modul 15) · Stufe I–II · Werkzeuge: Intervalltrainer, Griffbrett (Intervallmodus)
Referenzen: Kostka/Payne/Almén Kap. 1; Open Music Theory „Intervals"; de la Motte

**M07.L01 · Intervallgröße (Generic Interval)** — I · TH
- `int.groesse.zaehlen` **[K]** Größe durch Zählen der Stammtöne bestimmen (Prime bis Oktave), unabhängig von Vorzeichen.

**M07.L02 · Grundintervalle der Dur-Tonleiter** — I · TH
- `int.namen.grund` **[K]** Vom Grundton der Dur-Tonleiter aus: reine Prime, große Sekunde, große Terz, reine Quarte, reine Quinte, große Sexte, große Septime, reine Oktave; Halbtonanzahl (0, 2, 4, 5, 7, 9, 11, 12).

**M07.L03 · Alle Intervalle bis zur Oktave** — I · TH
- `int.alle.namen` **[K]** Alle 13 Intervalle mit Halbtonzahl: P1 0, k2 1, g2 2, k3 3, g3 4, r4 5, Tritonus 6 (ü4/v5), r5 7, k6 8, g6 9, k7 10, g7 11, r8 12.
- `int.qualitaet.regel` **[K]** Qualitäten: rein / groß / klein / übermäßig / vermindert; Regel: reine Intervalle (1, 4, 5, 8) werden vermindert/übermäßig, große/kleine (2, 3, 6, 7) werden klein→vermindert, groß→übermäßig.
- `int.bestimmen` **[F]** Intervall zwischen zwei notierten Tönen bestimmen, inkl. ü/v (z. B. es–fis = übermäßige Sekunde). *(← `not.vorzeichen.lesen`)*
- `int.konstruieren` **[F]** Vom gegebenen Ton ein Intervall auf- und abwärts korrekt schreiben (z. B. kleine Sexte über Gis = E).

**M07.L04 · Enharmonische Intervalle** — II · TH
- `int.enharmonisch` **[K]** Übermäßige Quarte vs. verminderte Quinte, übermäßige Sekunde vs. kleine Terz: gleiche Halbtonzahl, verschiedene Funktion.

**M07.L05 · Umkehrung (Inversion)** — II · TH
- `int.umkehrung.regel` **[K]** Größen ergänzen sich zu 9; Qualitäten: groß ↔ klein, rein ↔ rein, übermäßig ↔ vermindert.

**M07.L06 · Zusammengesetzte Intervalle (Compound Intervals)** — II · TH
- `int.zusammengesetzt` **[K]** None, Dezime, Undezime, Duodezime, Tredezime; Zusammenhang mit Akkordoptionen 9, 11, 13 (Größe − 7).

**M07.L07 · Konsonanz und Dissonanz** — II · TH
- `int.konsonanz.klassifikation` **[K]** Vollkommene Konsonanzen (P1, P8, P5), unvollkommene (Terzen, Sexten), Quarte als Sonderfall (im zweistimmigen Satz über dem Bass dissonant), Dissonanzen (Sekunden, Septimen, Tritonus); historischer Wandel. *(← `int.alle.namen`)*

## Modul 8 — Tonleitern (Scales)

Strang TH · Stufe I–V · Werkzeuge: Skalen-Explorer, Griffbrett (Skalenmodus)
Referenzen: Kostka/Payne/Almén; Levine Kap. 2–4; Open Music Theory

**M08.L01 · Chromatische Tonleiter** — I · TH
- `skl.chromatisch` **[K]** Zwölf Halbtöne; Schreibweise auf- (♯) und abwärts (♭).

**M08.L02 · Dur-Tonleiter (Major Scale)** — I · TH
- `skl.dur.bau` **[K]** Bauplan G–G–H–G–G–G–H (Ganz-/Halbtonschritte), Halbtöne zwischen 3–4 und 7–8; Stufen 1–7 und Stufennamen (Tonika, Supertonika, Mediante, Subdominante, Dominante, Submediante, Leitton).
- `skl.dur.schreiben` **[F]** Jede Dur-Tonleiter korrekt schreiben (jeder Stammbuchstabe genau einmal). *(← `not.vorzeichen.lesen`)*
- `skl.dur.spielen` **[S]** Dur-Tonleiter in I. Lage (C, G, D, A, E, F) und als verschiebbares Muster spielen.

**M08.L03 · Natürliches Moll (Natural Minor / Aeolian)** — II · TH
- `skl.moll.natuerlich` **[K]** Bauplan G–H–G–G–H–G–G; Ableitung aus Dur (Stufen ♭3, ♭6, ♭7).

**M08.L04 · Harmonisches Moll** — II · TH
- `skl.moll.harmonisch` **[K]** Erhöhte 7. Stufe (Leitton), übermäßige Sekunde zwischen 6 und 7; Grund: Dominante mit großer Terz.

**M08.L05 · Melodisches Moll** — II · TH
- `skl.moll.melodisch` **[K]** Klassisch: aufwärts 6 und 7 erhöht, abwärts natürlich; Jazz-Moll: in beide Richtungen erhöht.
- `skl.moll.vergleich.hoeren` **[H]** Drei Mollformen hörend unterscheiden. *(Hören, s. Modul 15/17)*

**M08.L06 · Pentatonik (Pentatonic Scales)** — II · TH
- `skl.penta.dur.moll` **[K]** Dur-Pentatonik (1 2 3 5 6), Moll-Pentatonik (1 ♭3 4 5 ♭7); Verwandtschaft (C-Dur-Pentatonik = A-Moll-Pentatonik).
- `skl.penta.spielen` **[S]** Moll-Pentatonik in fünf Positionen. *(← `gtr.lage.begriff`)*

**M08.L07 · Blues-Tonleiter und Blue Notes** — II · TH
- `skl.blues.bau` **[K]** Moll-Pentatonik + ♭5 (1 ♭3 4 ♭5 5 ♭7); Dur-Blues-Variante (1 2 ♭3 3 5 6); Blue Notes als Intonationsbereiche, nicht nur feste Töne.

**M08.L08 · Kirchentonarten / Modi (Modes)** — III · TH
- `skl.modi.ableitung` **[K]** Sieben Modi als Rotationen der Dur-Tonleiter: Ionisch, Dorisch, Phrygisch, Lydisch, Mixolydisch, Äolisch, Lokrisch.
- `skl.modi.parallel` **[K]** Jeden Modus als Veränderung von Dur oder Moll ausdrücken (Dorisch = Moll mit großer Sexte; Phrygisch = Moll mit kleiner Sekunde; Lydisch = Dur mit übermäßiger Quarte; Mixolydisch = Dur mit kleiner Septime; Lokrisch = Moll mit ♭2 und ♭5).
- `skl.modi.charakter` **[H]** Charakteristischen Ton jedes Modus über Bordun hören. *(weich ← `gh.stufen.diatonisch`)*
- `skl.modi.anwendung` **[A]** Modale Passagen in Stücken erkennen (z. B. dorische Folk-/Rockmelodien, mixolydische Riffs).

**M08.L09 · Modi des melodischen Moll** — V · TH
- `skl.melmoll.modi` **[K]** Melodisch Moll aufwärts, Dorisch ♭2, Lydisch übermäßig, Lydisch-Dominant (Lydisch ♭7), Mixolydisch ♭6, Lokrisch ♮2, Alteriert (Superlokrisch). *(← `skl.moll.melodisch`, `skl.modi.ableitung`)*

**M08.L10 · Modi des harmonischen Moll (Auswahl)** — V · TH
- `skl.harmoll.modi` **[K]** Phrygisch-Dominant (5. Modus; spanischer/Flamenco-Kontext), Dorisch ♯4 u. a. *(← `skl.moll.harmonisch`)*

**M08.L11 · Ganztonleiter (Whole-Tone Scale)** — V · TH
- `skl.ganzton` **[K]** Sechs Töne, nur Ganztonschritte, zwei Transpositionen; übermäßiger Dreiklang; Debussy; Dominante mit ♯5/♭5.

**M08.L12 · Verminderte Tonleitern (Diminished / Octatonic)** — V · TH
- `skl.vermindert` **[K]** Halbton-Ganzton (über Dominanten: ♭9, ♯9, ♯11, 13) und Ganzton-Halbton (über °7); drei Transpositionen.

**M08.L13 · Weitere Skalen („exotisch") mit Kontext** — VI · TH
- `skl.weitere` **[K]** Ungarisch-Moll, Hirajoshi-Typ, doppelt harmonisch u. a.; Hinweis, dass „exotisch" eurozentrisch ist und Skalen in ihrem kulturellen Kontext (z. B. Maqam, Raga) mehr als Tonvorrat sind.

## Modul 9 — Tonarten und tonale Systeme (Keys and Tonal Systems)

Strang TH · Stufe II–V · Werkzeuge: Quintenzirkel, Skalen-Explorer
Referenzen: Kostka/Payne/Almén; de la Motte

**M09.L01 · Tonart und Tonika (Key, Tonal Center)** — II · TH
- `ton.zentrum.begriff` **[K]** Tonart als Hierarchie um ein tonales Zentrum; Unterschied zu Tonleiter.

**M09.L02 · Vorzeichen der Dur-Tonarten** — II · TH
- `ton.dur.vorzeichen` **[F]** Vorzeichen ↔ Dur-Tonart (bis 7 ♯/♭) in ≤ 3 s; Reihenfolge der Kreuze (Fis Cis Gis Dis Ais Eis His) und Bs (B Es As Des Ges Ces Fes). *(← `skl.dur.schreiben`)*

**M09.L03 · Der Quintenzirkel (Circle of Fifths)** — II · TH
- `ton.quintenzirkel.aufbau` **[K]** Aufbau, enharmonische Grenze (Fis/Ges), Nachbartonarten.
- `ton.quintenzirkel.nutzen` **[A]** Quintenzirkel zur Erklärung von Dominantbeziehungen und Akkordfolgen nutzen (z. B. Quintfallsequenz).

**M09.L04 · Moll-Tonarten und Paralleltonarten (Relative Keys)** — II · TH
- `ton.moll.parallel` **[F]** Paralleltonart (Dur ↔ Moll gleicher Vorzeichen; kleine Terz tiefer) benennen. Deutsch: „Paralleltonart" = engl. *relative key*. *(← `ton.dur.vorzeichen`)*

**M09.L05 · Varianttonarten (Parallel Keys)** — II · TH
- `ton.variante` **[K]** Variante (gleicher Grundton, Dur ↔ Moll; z. B. C-Dur/c-Moll). Achtung Begriffsfalle: engl. *parallel key* = deutsch *Variante*.

**M09.L06 · Tonartbestimmung in Musikstücken** — III · TH
- `ton.bestimmen.stueck` **[A]** Tonart aus Vorzeichen, Schlussakkord, Leittönen und Melodie bestimmen; Dur vs. Parallelmoll unterscheiden. *(← `ton.moll.parallel`, `skl.moll.harmonisch`)*

**M09.L07 · Tonalität vs. Modalität** — III · TH
- `ton.modal.tonal` **[K]** Funktionsharmonische Tonalität (Leitton, Dominante) vs. Modalität (charakteristischer Ton, Bordun, vermiedene V–I-Wirkung). *(← `skl.modi.parallel`)*

**M09.L08 · Modulation (Grundbegriffe)** — V · TH
- `ton.modulation.begriff` **[K]** Modulation vs. Ausweichung (Tonikalisierung); verwandte Tonarten (Quintverwandtschaft, Parallele). Vertiefung in M12.L08.

## Modul 10 — Akkordaufbau (Chord Construction)

Strang TH · Stufe I–V · Werkzeuge: **Akkordlabor**, Akkorddiagramm-Generator, Griffbrett (Akkordmodus)
Referenzen: Kostka/Payne/Almén; Levine; Greene, *Chord Chemistry*; Sikora

Für **jeden Akkordtyp** liefert das Akkordlabor die acht Dimensionen aus dem Brief: (1) Intervallstruktur, (2) Töne, (3) Konstruktion, (4) Klang, (5) Funktion, (6) Griffbilder, (7) Anwendungen, (8) Beziehungen. Diese Daten werden **berechnet** und mit Tests abgesichert; Lektionen erklären sie.

**M10.L01 · Akkordsymbole und Akkorddiagramme lesen** — I · TH
- `akk.diagramm.lesen` **[F]** Akkorddiagramme (Saiten, Bünde, Fingersatz, ×/○, Barré-Bogen) lesen und greifen.
- `akk.symbol.lesen` **[F]** Akkordsymbole lesen: C, Cm/C-, C°/Cdim, C+/Caug, Csus4, C7, Cmaj7/CΔ, Cm7, Cm7♭5/Cø, C°7, C6, Cadd9, C/E; Schreibvarianten erkennen.

**M10.L02 · Dreiklänge (Triads)** — I · TH
- `akk.drei.bau` **[K]** Dur (g3 + k3 = 1 3 5), Moll (1 ♭3 5), vermindert (1 ♭3 ♭5), übermäßig (1 3 ♯5); Terzschichtung.
- `akk.drei.buchstabieren` **[F]** Jeden Dreiklang auf jedem Grundton buchstabieren (z. B. Fis-Moll = Fis A Cis; As-übermäßig = As C E). *(← `int.konstruieren`)*
- `akk.drei.bestimmen` **[F]** Aus drei Tönen Typ und Grundton bestimmen.

**M10.L03 · Offene Akkorde (Open Chords)** — I · TE/TH
- `gtr.akkord.offen.dur` **[S]** C, A, G, E, D in sauberer Ausführung; Wechsel im Viertelpuls bei ♩ = 80.
- `gtr.akkord.offen.moll` **[S]** Am, Em, Dm; dazu E7, A7, D7, G7, C7, B7 (H7).
- `gtr.akkord.offen.analyse` **[K]** In jedem offenen Griff Grundton, Terz, Quinte benennen und Verdopplungen erkennen. *(← `akk.drei.bau`)*

**M10.L04 · Barré-Akkorde** — II · TE/TH
- `gtr.barre.e.form` **[S]** Barré E-Form (Dur, Moll, 7, m7) an beliebigem Bund. *(← `tech.barre.aufbau`)*
- `gtr.barre.a.form` **[S]** Barré A-Form (Dur, Moll, 7, m7, maj7).
- `gtr.barre.benennen` **[F]** Barré-Griff → Akkordname über Grundton auf 6./5. Saite. *(← `gtr.saite6.natuerlich`, `gtr.saite5.natuerlich`)*

**M10.L05 · Sus- und Add-Akkorde** — II · TH
- `akk.sus.add` **[K]** sus2 (1 2 5), sus4 (1 4 5), 7sus4, add9 (1 3 5 9), madd9, 6 und m6 (1 3 5 6 / 1 ♭3 5 6); sus als Ersatz der Terz.

**M10.L06 · Umkehrungen (Inversions)** — II · TH
- `akk.umkehrung.drei` **[K]** Grundstellung, 1. Umkehrung (Sextakkord, Terz im Bass), 2. Umkehrung (Quartsextakkord, Quinte im Bass); Generalbassbezifferung 6, 6/4.
- `akk.umkehrung.bestimmen` **[F]** Umkehrung aus Notation bestimmen. *(← `akk.drei.bestimmen`)*

**M10.L07 · Slash-Akkorde** — II · TH
- `akk.slash` **[K]** C/E als Umkehrung vs. Akkord über Fremdbass (z. B. D/C, F/G als „Dominant-sus"-Klang).

**M10.L08 · Septakkorde (Seventh Chords)** — II · TH
- `akk.sept.bauen` **[K]** Fünf Grundtypen: maj7 (1 3 5 7), Dominantsept 7 (1 3 5 ♭7), m7 (1 ♭3 5 ♭7), halbvermindert m7♭5 (1 ♭3 ♭5 ♭7), vermindert °7 (1 ♭3 ♭5 𝄫7); dazu m(maj7) und maj7♯5. *(← `akk.drei.bau`)*
- `akk.sept.buchstabieren` **[F]** Jeden Septakkord auf jedem Grundton buchstabieren (z. B. H°7 = H D F As; Es7 = Es G B Des).
- `akk.sept.umkehrung` **[K]** Septakkordumkehrungen und Bezifferung (6/5, 4/3, 4/2 bzw. 2).

**M10.L09 · Septakkorde auf der Gitarre: Shell- und Grundgriffe** — III · TH/GL
- `gtr.sept.shell` **[S]** Shell Voicings (1-3-7, 1-7-3) mit Grundton auf 6. und 5. Saite für maj7, 7, m7, m7♭5, °7. *(← `akk.sept.bauen`)*

**M10.L10 · Voicings: Enge und weite Lage, Drop-Voicings** — III · TH/GL
- `akk.lage.eng.weit` **[K]** Enge Lage (Close Position) vs. weite Lage (Open Position); Lage der Oberstimme.
- `gtr.drop2` **[S]** Drop-2-Voicings auf den Saitengruppen 1–4 und 2–5 in allen vier Umkehrungen für maj7, 7, m7, m7♭5. *(← `akk.sept.umkehrung`)*
- `gtr.drop3` **[S]** Drop-3-Voicings mit Bass auf der 6. und 5. Saite.
- `gtr.triaden.saitengruppen` **[S]** Dur- und Moll-Dreiklänge in allen Umkehrungen auf den Saitengruppen 1-2-3, 2-3-4, 3-4-5. *(← `akk.umkehrung.drei`)*

**M10.L11 · Optionstöne: None, Undezime, Tredezime (Extensions)** — IV · TH
- `akk.option.bau` **[K]** 9, 11, 13 als Terzschichtung über der Septime; Auslassungen in der Praxis (Quinte oft, 11 über Dur-Terz vermieden bzw. als ♯11); maj9, 9, m9, 11, m11, 13, m13, maj7♯11. *(← `int.zusammengesetzt`, `akk.sept.bauen`)*
- `akk.option.verfuegbar` **[K]** Verfügbare Optionen pro diatonischem Septakkord (Avoid Notes, z. B. 11 über Imaj7). *(← `skl.modi.ableitung`)*

**M10.L12 · Alterierte Akkorde (Altered Chords)** — V · TH
- `akk.alteriert` **[K]** ♭9, ♯9, ♯11, ♭13 (♯5) über Dominanten; C7alt; 7♯9; Herkunft aus alterierter und Halbton-Ganzton-Skala. *(← `skl.melmoll.modi`, `skl.vermindert`)*

**M10.L13 · Quartakkorde und Cluster** — VI · TH
- `akk.quart` **[K]** Quartenschichtung (z. B. „So What"-Voicing), Cluster, Mehrdeutigkeit des Grundtons.

**M10.L14 · Akkordbeziehungen** — III · TH
- `akk.beziehung.gemeinsam` **[A]** Gemeinsame Töne zwischen Akkorden finden (z. B. C und Am teilen C, E); Grundlage für Stimmführung und Substitution. *(← `akk.drei.buchstabieren`)*

---

# DISZIPLIN IV — HARMONIK UND MUSIKALISCHE ZUSAMMENHÄNGE (D4)

Ziel: Verstehen, **warum** Akkorde zusammen funktionieren, und eigene Progressionen begründet bauen. Römische Ziffern sind die Hauptnotation; Funktionssymbole stehen daneben (Entscheidung E2).

## Modul 11 — Funktionsharmonik (Functional Harmony)

Strang TH · Stufe II–IV · Werkzeuge: Progressionslabor, Harmonische Analyse, Quintenzirkel
Referenzen: Kostka/Payne/Almén Teil II; de la Motte, *Harmonielehre*; Open Music Theory „Diatonic Harmony"

**M11.L01 · Leitereigene Dreiklänge in Dur (Diatonic Triads)** — II · TH
- `har.dur.stufen` **[K]** I ii iii IV V vi vii° (Großbuchstaben Dur, Kleinbuchstaben Moll, ° vermindert); Qualitäten-Muster Dur–Moll–Moll–Dur–Dur–Moll–vermindert. *(← `akk.drei.bau`, `skl.dur.bau`)*
- `har.dur.stufen.f` **[F]** In jeder Dur-Tonart den Akkord einer Stufe in ≤ 3 s nennen (z. B. vi in Es-Dur = c-Moll). *(← `ton.dur.vorzeichen`)*

**M11.L02 · Leitereigene Septakkorde in Dur** — II · TH
- `har.dur.sept` **[K]** Imaj7 ii7 iii7 IVmaj7 V7 vi7 viiø7. *(← `akk.sept.bauen`)*

**M11.L03 · Leitereigene Akkorde in Moll** — II · TH
- `har.moll.stufen` **[K]** i ii° III iv v VI VII aus natürlichem Moll; V (Dur) und vii° aus harmonischem Moll; warum die Dominante in Moll meist Dur ist. *(← `skl.moll.harmonisch`)*

**M11.L04 · Tonika, Subdominante, Dominante (Harmonic Functions)** — II · TH
- `har.funktion.tsd` **[K]** Drei Funktionsgruppen: Tonika (I, vi, iii), Subdominante/Prädominante (IV, ii), Dominante (V, vii°); Leitton und Tritonus als Kern der Dominantwirkung.
- `har.funktion.symbole` **[K]** Funktionstheoretische Symbole: T, S, D, Tp (vi), Sp (ii), Dp (iii), Tg (iii als Gegenklang), verkürzte Dominante (vii°); Zuordnung zu Stufen; Unterschiede der Denkweisen. *(Entscheidung E2)*

**M11.L05 · Römische-Ziffern-Analyse (Roman Numeral Analysis)** — III · TH
- `har.analyse.ziffern` **[A]** Einfache Sätze und Leadsheets mit Stufen inkl. Umkehrungsbezifferung (I6, V6/5, V4/3, V4/2) analysieren. *(← `har.dur.stufen`, `akk.sept.umkehrung`)*

**M11.L06 · Kadenzen (Cadences)** — III · TH
- `har.kadenz.typen` **[K]** Ganzschluss/authentische Kadenz (V–I; vollkommen: Grundstellung + Grundton in der Oberstimme, PAC; unvollkommen, IAC), Plagalschluss (IV–I), Halbschluss (… –V), Trugschluss (V–vi), phrygischer Halbschluss (iv6–V in Moll).
- `har.kadenz.erkennen` **[A]** Kadenzen in Noten und Akkordfolgen bestimmen. *(Hören: `gh.kadenz.typ`)*

**M11.L07 · Der kadenzierende Quartsextakkord (Cadential 6/4)** — IV · TH
- `har.quartsext.kadenz` **[K]** I6/4–V als Doppelvorhalt über der Dominante; Analyse als V6/4–5/3 bzw. Cad6/4; Funktionstheorie: D mit Quartsextvorhalt (D⁶₄ ⁵₃).

**M11.L08 · Phrasenmodell und typische Progressionen** — III · TH
- `har.phrase.modell` **[K]** T → PD → D → T als Grundgerüst; Grundtonbewegungen (Quintfall stark, Terzfall, Sekundschritt); typische Folgen (I–IV–V–I, I–vi–IV–V, ii–V–I, vi–IV–I–V).
- `har.progression.begruenden` **[A]** Erklären, warum eine Progression funktioniert (Funktionsfolge, gemeinsame Töne, Leittonauflösung). *(← `akk.beziehung.gemeinsam`)*

**M11.L09 · Harmonische Sequenzen** — IV · TH
- `har.sequenz.quintfall` **[K]** Diatonische Quintfallsequenz (I–IV–vii°–iii–vi–ii–V–I), aufsteigende 5–6-Sequenz; Wirkung als „Fortspinnung". *(← `ton.quintenzirkel.nutzen`)*

**M11.L10 · Harmonischer Rhythmus (Harmonic Rhythm)** — IV · TH
- `har.rhythmus` **[A]** Geschwindigkeit der Akkordwechsel bestimmen; Beschleunigung zur Kadenz hin erkennen.

**M11.L11 · Nicht-Akkordtöne (Non-Chord Tones)** — III · TH
- `har.nat.typen` **[K]** Durchgang, Wechselnote (Nebennote), Vorhalt (Suspension 4–3, 7–6, 9–8), Vorausnahme (Antizipation), Vorschlag/Appoggiatura, Orgelpunkt (Pedal).
- `har.nat.analyse` **[A]** Nicht-Akkordtöne in einer Melodie über Akkorden markieren. *(← `har.analyse.ziffern`)*

## Modul 12 — Erweiterte Harmonik (Advanced Harmony)

Strang TH · Stufe IV–VII · Werkzeuge: Progressionslabor (Stimmführungsanalyse), Harmonische Analyse
Referenzen: Aldwell/Schachter; Kostka/Payne/Almén Teil III–IV; Levine; Sikora; Schoenberg, *Structural Functions of Harmony*

**M12.L01 · Vierstimmiger Satz: Grundregeln der Stimmführung (Voice Leading)** — IV · TH
- `stf.satz.regeln` **[K]** Stimmumfänge S/A/T/B, Abstände, Verdopplung (Grundton bevorzugt, Leitton nie verdoppeln), verbotene Parallelen (Oktaven, Quinten, auch „verdeckte" in Außenstimmen), Stimmkreuzung, Gegenbewegung, Leittonauflösung, Septime abwärts auflösen. *(← `har.dur.stufen`, `int.konsonanz.klassifikation`)*
- `stf.satz.schreiben` **[G]** Eine Bassstimme mit Stufen vierstimmig aussetzen, regelgeprüft vom Werkzeug.

**M12.L02 · Stimmführung auf der Gitarre** — IV · TH/GL
- `stf.gitarre.guidetones` **[S]** Guide Tones (Terz und Septime) durch ii–V–I mit minimaler Bewegung spielen (7 → 3 Halbton/Ganzton abwärts). *(← `gtr.sept.shell`)*
- `stf.gitarre.voicings` **[S]** Akkordfolge mit Drop-2-Voicings in naher Lage verbinden (gemeinsame Töne halten). *(← `gtr.drop2`)*

**M12.L03 · Zwischendominanten (Secondary Dominants)** — V · TH
- `har.zwdom.bau` **[K]** V/x und V7/x zu jedem Dur- oder Mollakkord der Tonart (nicht zu vii°); vii°7/x; Funktionstheorie: (D), Zwischendominante in Klammern. *(← `har.dur.stufen`, `akk.sept.bauen`)*
- `har.zwdom.analyse` **[A]** Zwischendominanten in Stücken und Leadsheets erkennen (chromatischer Ton als Leitton zum Ziel).

**M12.L04 · Modalmischung und entlehnte Akkorde (Modal Interchange, Borrowed Chords)** — V · TH
- `har.mischung.bau` **[K]** Akkorde aus der Varianttonart in Dur: iv, ii°, ♭III, ♭VI, ♭VII, v; Picardische Terz in Moll. *(← `ton.variante`, `har.moll.stufen`)*
- `har.mischung.analyse` **[A]** Entlehnte Akkorde in Pop, Rock und Klassik erkennen und ihre Farbe beschreiben.

**M12.L05 · Verminderte Durchgangsakkorde (Diminished Passing Chords)** — V · TH
- `har.vermindert.durchgang` **[K]** °7 als chromatischer Durchgang (z. B. I–♯i°7–ii7), als Zwischendominante (vii°7/x) und als Nebenakkord (common-tone °7); Symmetrie des °7 (vier Umkehrungen = vier Akkordnamen). *(← `akk.sept.bauen`)*

**M12.L06 · Der Neapolitaner (Neapolitan Sixth)** — VI · TH
- `har.neapol` **[K]** ♭II, meist in erster Umkehrung (N6 / ♭II6), als Subdominantfunktion vor V; typisch in Moll; Funktionstheorie: sn (Neapolitaner). *(← `har.mischung.bau`)*

**M12.L07 · Übermäßige Sextakkorde (Augmented Sixth Chords)** — VI · TH
- `har.uebsext` **[K]** Italienisch (♭6, 1, ♯4), deutsch (♭6, 1, ♭3, ♯4), französisch (♭6, 1, 2, ♯4); übermäßige Sexte ♭6–♯4 löst nach außen zur Oktave auf die 5. Stufe auf; deutscher Übermäßiger klingt wie ein Dominantseptakkord (enharmonisch). *(← `int.enharmonisch`)*

**M12.L08 · Modulationstechniken** — VI · TH
- `har.mod.drehakkord` **[K]** Diatonische Modulation über einen Drehakkord (Pivot Chord), der in beiden Tonarten leitereigen ist. *(← `ton.modulation.begriff`, `har.zwdom.bau`)*
- `har.mod.chromatisch` **[K]** Chromatische Modulation (Halbtonfortschreitung), Rückung (direkte Modulation), enharmonische Modulation über °7 und deutschen Übermäßigen. *(← `har.uebsext`)*
- `har.mod.analyse` **[A]** Modulationen in Stücken lokalisieren und den Drehakkord benennen.

**M12.L09 · Chromatische Mediantik (Chromatic Mediants)** — VII · TH
- `har.mediant` **[K]** Terzverwandte Akkorde gleichen Geschlechts mit ein oder keinem gemeinsamen Ton (z. B. C–E, C–As, C–A, C–Es in Dur); Romantik und Filmmusik.

**M12.L10 · Tritonussubstitution (Tritone Substitution)** — V · TH
- `har.tritonus.sub` **[K]** ♭II7 ersetzt V7, weil beide denselben Tritonus (3 und ♭7 vertauscht) haben; Basslinie chromatisch abwärts (z. B. Dm7–D♭7–Cmaj7). *(← `har.zwdom.bau`, `int.enharmonisch`)*

**M12.L11 · Jazz-Harmonik: ii–V–I, Turnarounds, Blues** — V · TH
- `har.jazz.iivi` **[K]** ii–V–I in Dur und Moll (iiø7–V7♭9–im6/i(maj7)); Turnaround I–vi–ii–V und Varianten (III7–VI7–II7–V7).
- `har.blues.form` **[K]** 12-taktiger Blues (I7–IV7–I7–V7–IV7–I7 Grundform) und Jazz-Blues-Varianten. *(Formenlehre: `form.blues`)*

**M12.L12 · Reharmonisierung** — VI · TH/KR
- `har.reharm` **[G]** Eine einfache Melodie reharmonisieren mit Zwischendominanten, Tritonussubstitution, Modalmischung, und die Veränderung begründen. *(← `har.tritonus.sub`, `har.mischung.bau`)*

**M12.L13 · Spätromantische und erweiterte Tonalität (Ausblick)** — VII · TH
- `har.spaet` **[K]** Tristan-Akkord, Leittonverwandtschaften, Schwächung der Tonalität; Anschluss an Disziplin IX (Moderne).

## Modul 13 — Akkordfolgen-Labor (Chord Progression Laboratory)

Strang TH/KR · Stufe II–VI · Werkzeug: **Progressionslabor** (Tonart wählen, Akkorde einfügen, hören, umsortieren, Stufen und Funktionen anzeigen, Voicings vergleichen, Substitutionen testen, Stimmführung analysieren)
Dieses Modul ist ein **geführter Werkstattkurs**: jede Lektion ist ein Experiment im Labor mit Fragestellung, Hörvergleich und Reflexion.

**M13.L01 · Erste Progression in einer Tonart** — II · KR
- `lab.progression.bauen` **[G]** Eine 4-taktige Progression aus leitereigenen Akkorden bauen, anhören und Stufen sowie Funktionen ablesen. *(← `har.dur.stufen`)*

**M13.L02 · Funktion hörbar machen** — III · KR
- `lab.funktion.vergleich` **[A]** Gleiche Melodie mit T–S–D–T vs. T–D–S–T harmonisieren und den Unterschied beschreiben. *(← `har.funktion.tsd`)*

**M13.L03 · Voicings und Stimmführung vergleichen** — IV · KR
- `lab.voicing.vergleich` **[A]** Gleiche Progression in Grundstellungsgriffen vs. nahen Drop-2-Voicings vergleichen; Stimmführungsanalyse lesen (Bewegungsarten, gemeinsame Töne). *(← `stf.gitarre.voicings`)*

**M13.L04 · Substitutionen erkunden** — V · KR
- `lab.substitution` **[A]** Für einen Akkord Ersatzakkorde (gleiche Funktion, Tritonussubstitution, Zwischendominante, entlehnter Akkord) testen und ihre Wirkung beschreiben. *(← `har.tritonus.sub`, `har.mischung.bau`)*

**M13.L05 · Progressionsfamilien entdecken** — IV · KR
- `lab.familien` **[K]** Wiederkehrende Muster: Quintfall, I–V–vi–IV (und Rotationen), Andalusische Kadenz (i–♭VII–♭VI–V), Pachelbel-Modell (Bassbewegung I–V–vi–iii–IV–I–IV–V), Blues, mixolydische ♭VII–IV–I. *(← `har.phrase.modell`)*

**M13.L06 · Eigene Progression mit Begründung** — VI · KR
- `lab.eigene.begruendet` **[G]** Eine 8–16-taktige Progression für einen bestimmten Ausdruck entwerfen, mit Stufenanalyse und schriftlicher Begründung im Kompositionsnotizbuch speichern. *(← `lab.substitution`)*

---

# DISZIPLIN V — GEHÖRBILDUNG (D5)

Ziel: Musik hören und verstehen, was passiert, ohne Instrument oder Noten. Zwei Stränge laufen parallel (Forschungsbericht 1.6.3): **kontextfrei** (Intervalle, Akkordqualitäten) und **funktional** (Skalenstufen in einer Tonart). Alle Aufgaben variieren Grundton, Register und Klangfarbe; gemischt wird, sobald Kategorien einzeln sicher sind. Beherrschung: ≥ 85–90 % über ≥ 30 gemischte Aufgaben (Forschungsbericht 6.3). Tägliche Dosis 10–15 Minuten.

## Modul 14 — Tonhöhenwahrnehmung (Pitch Recognition)

Strang GH · Stufe I · Werkzeuge: Gehörlabor, optional Mikrofon (Nachsingen)
Referenzen: Karpinski 2000; Dowling 1978; Gordon

**M14.L01 · Höher oder tiefer** — I · GH
- `gh.tonhoehe.richtung` **[H]** Bei zwei Tönen angeben, ob der zweite höher, tiefer oder gleich ist; Abstand bis hinunter zu einem Halbton.

**M14.L02 · Melodische Kontur (Contour)** — I · GH
- `gh.kontur` **[H]** Kontur von 3–5-Ton-Folgen als Auf/Ab/Gleich-Muster erkennen.

**M14.L03 · Tonhöhe treffen (Pitch Matching)** — I · GH
- `gh.treffen.gitarre` **[H]** Einen gehörten Ton auf der Gitarre finden (innerhalb von drei Versuchen).
- `gh.treffen.singen` **[H]** Einen gehörten Ton nachsingen (Mikrofon optional; sonst Selbstvergleich mit Wiedergabe).

**M14.L04 · Oktaverkennung** — I · GH
- `gh.oktave.gleich` **[H]** Erkennen, ob zwei Töne den gleichen Tonnamen in unterschiedlichen Oktaven haben. *(← `grl.oktave.hoeren`)*

**M14.L05 · Tonhöhengedächtnis (Pitch Memory)** — II · GH
- `gh.gedaechtnis.referenz` **[H]** Einen Referenzton (z. B. A der Leersaite) nach 10 s Ablenkung wieder singen oder finden. Kein Ziel „absolutes Gehör" (Forschungsbericht 1.6.1).

**M14.L06 · Relatives Hören: Grundton und Tonika fühlen** — I · GH
- `gh.tonika.finden` **[H]** Nach einer kurzen Melodie oder Kadenz den Grundton (Tonika) singen oder auf der Gitarre finden.
- `gh.stufen.135` **[H]** Nach einer I–IV–V–I-Kadenz die Stufen 1, 3, 5 erkennen. *(← `gh.tonika.finden`)*

## Modul 15 — Intervallerkennung (Interval Recognition)

Strang GH · Stufe I–III · Werkzeuge: Intervalltrainer (melodisch auf/ab, harmonisch), Verwechslungsmatrix
Referenzen: Karpinski; Little, Cheng & Wright 2019

**M15.L01 · Kontrastpaare aufwärts** — I · GH
- `gh.int.kontrast` **[H]** Paare mit großem Unterschied unterscheiden: r5 vs. g3, r8 vs. r4, g2 vs. g6. *(← `int.namen.grund`)*

**M15.L02 · Alle Intervalle aufwärts, melodisch** — II · GH
- `gh.int.auf.grund` **[H]** g2, g3, r4, r5, g6, r8 aufwärts gemischt.
- `gh.int.auf.alle` **[H]** Alle 13 Intervalle aufwärts gemischt. *(← `int.alle.namen`)*

**M15.L03 · Abwärts, melodisch** — II · GH
- `gh.int.ab.alle` **[H]** Alle Intervalle abwärts gemischt. *(← `gh.int.auf.alle`)*

**M15.L04 · Harmonisch (gleichzeitig)** — III · GH
- `gh.int.harm.alle` **[H]** Alle Intervalle harmonisch, in verschiedenen Registern und Klangfarben. *(← `gh.int.ab.alle`)*

**M15.L05 · Zusammengesetzte Intervalle hören** — III · GH
- `gh.int.zusammengesetzt` **[H]** None, Dezime, Undezime, Duodezime, Tredezime harmonisch erkennen (über Reduktion auf einfache Intervalle). *(← `int.zusammengesetzt`)*

**M15.L06 · Intervalle singen und spielen** — II · GH
- `gh.int.singen` **[H]** Vom gegebenen Ton ein genanntes Intervall singen (Mikrofon optional).
- `gh.int.gitarre` **[H]** Ein gehörtes melodisches Intervall auf der Gitarre vom angegebenen Startton nachspielen. *(← `gtr.intervall.finden`)*

**M15.L07 · Intervalle in Melodien** — III · GH
- `gh.int.melodie` **[H]** Intervalle innerhalb kurzer Melodien (nicht isoliert) bestimmen.

*Hinweis zur Methode [P/D]:* Assoziationen mit bekannten Melodien („Liedanfänge") werden als **Einstiegshilfe** angeboten, aber im Lauf des Moduls ausgeblendet, weil das Ziel direktes Erkennen ist. Die empirische Wirkung solcher Eselsbrücken ist nicht gut belegt.

## Modul 16 — Akkorderkennung (Chord Recognition)

Strang GH · Stufe I–V · Werkzeuge: Gehörlabor (Akkordmodus, harmonisch und arpeggiert)

**M16.L01 · Dur und Moll** — I · GH
- `gh.akk.durmoll` **[H]** Dur- und Molldreiklänge harmonisch und arpeggiert unterscheiden. *(← `akk.drei.bau`)*

**M16.L02 · Vermindert und übermäßig** — II · GH
- `gh.akk.vier.drei` **[H]** Alle vier Dreiklangsqualitäten gemischt. *(← `gh.akk.durmoll`)*

**M16.L03 · Sus-Akkorde** — II · GH
- `gh.akk.sus` **[H]** sus2 und sus4 gegen Dur/Moll unterscheiden. *(← `akk.sus.add`)*

**M16.L04 · Septakkorde I: maj7, 7, m7** — III · GH
- `gh.akk.sept.drei` **[H]** maj7, Dominantsept und m7 gemischt. *(← `akk.sept.bauen`)*

**M16.L05 · Septakkorde II: m7♭5 und °7** — III · GH
- `gh.akk.sept.alle` **[H]** Alle fünf Septakkordtypen gemischt. *(← `gh.akk.sept.drei`)*

**M16.L06 · Umkehrungen hören** — III · GH
- `gh.akk.umkehrung.drei` **[H]** Bei Dur- und Molldreiklängen Grundstellung, 1. und 2. Umkehrung über den Basston bestimmen. *(← `akk.umkehrung.drei`, `gh.akk.durmoll`)*
- `gh.akk.umkehrung.sept` **[H]** Umkehrungen des Dominantseptakkords bestimmen. *(← `gh.akk.umkehrung.drei`)*

**M16.L07 · Erweiterte und alterierte Akkorde** — V · GH
- `gh.akk.erweitert` **[H]** maj9, 9, m9, 13, 7♯9, 7♭9 in typischen Voicings unterscheiden. *(← `akk.option.bau`, `gh.akk.sept.alle`)*

## Modul 17 — Harmonisches Hören (Harmonic Recognition)

Strang GH · Stufe II–VI · Werkzeuge: Gehörlabor (Kadenz-, Stufen-, Progressionsmodus)
Referenzen: Karpinski 2000, 2007; Krumhansl 1990

**M17.L01 · Diatonische Skalenstufen im Kontext** — II · GH
- `gh.stufen.diatonisch` **[H]** Nach einer Kadenz jede der sieben diatonischen Stufen in Dur erkennen. *(← `gh.stufen.135`)*
- `gh.stufen.moll` **[H]** Dasselbe in Moll (natürlich und harmonisch). *(← `gh.stufen.diatonisch`)*

**M17.L02 · Chromatische Stufen** — IV · GH
- `gh.stufen.chromatisch` **[H]** ♭2, ♯4/♭5, ♭6, ♭7 usw. im Dur-Kontext erkennen. *(← `gh.stufen.diatonisch`)*

**M17.L03 · Bassbewegung** — III · GH
- `gh.bass.stufen` **[H]** Die Basslinie einer 4-Akkord-Folge als Stufenfolge erkennen. *(← `gh.stufen.diatonisch`)*

**M17.L04 · Kadenzen hören** — III · GH
- `gh.kadenz.typ` **[H]** Ganzschluss, Halbschluss, Plagalschluss, Trugschluss am Phrasenende unterscheiden. *(← `har.kadenz.typen`, `gh.bass.stufen`)*

**M17.L05 · Progressionen I: I, IV, V** — III · GH
- `gh.prog.ivv` **[H]** Folgen aus I, IV, V (4 Akkorde) bestimmen. *(← `gh.bass.stufen`)*

**M17.L06 · Progressionen II: alle diatonischen Akkorde** — IV · GH
- `gh.prog.diatonisch` **[H]** Folgen mit ii, iii, vi und Umkehrungen bestimmen. *(← `gh.prog.ivv`, `gh.akk.umkehrung.drei`)*

**M17.L07 · Chromatische Harmonik hören** — V · GH
- `gh.prog.zwdom` **[H]** Zwischendominanten (V/V, V/vi, V/ii) und entlehnte Akkorde (iv, ♭VI, ♭VII) in Progressionen erkennen. *(← `har.zwdom.bau`, `har.mischung.bau`, `gh.prog.diatonisch`)*

**M17.L08 · Tonarten und Tonartwechsel hören** — V · GH
- `gh.tonart.wechsel` **[H]** Erkennen, wann und wohin moduliert wird (Dominante, Parallele, Subdominante). *(← `gh.prog.diatonisch`)*

**M17.L09 · Harmonischer Rhythmus und Form hören** — IV · GH
- `gh.form.abschnitte` **[H]** Phrasenlängen, Kadenzpunkte und Formteile (A/B, Strophe/Refrain) beim Hören markieren.

## Modul 18 — Transkription (Transcription)

Strang GH · Stufe III–VII · Werkzeuge: Diktat-Werkzeug (Notationseingabe), Abspieler mit Verlangsamung ohne Tonhöhenänderung und Schleifen, Kompositionsnotizbuch
Referenzen: Karpinski (Diktatphasen); Lehrpraxis Jazz-Transkription [P]

**M18.L01 · Rhythmusdiktat** — III · GH
- `gh.diktat.rhythmus.einfach` **[H]** 2-taktige Rhythmen in 4/4 (Achtel, Viertel, Punktierungen) notieren. *(← `rhy.punktiert.lesen`)*
- `gh.diktat.rhythmus.komplex` **[H]** 4-taktige Rhythmen mit Sechzehnteln, Synkopen, Triolen, 6/8. *(← `rhy.synkope.spielen`, `rhy.zusammengesetzt.lesen`)*

**M18.L02 · Melodiediktat kurz** — III · GH
- `gh.diktat.melodie.kurz` **[H]** 2-taktige diatonische Melodien (Schrittbewegung, Dreiklangssprünge) in Noten notieren. *(← `gh.stufen.diatonisch`, `gh.diktat.rhythmus.einfach`)*

**M18.L03 · Melodiediktat lang** — IV · GH
- `gh.diktat.melodie.lang` **[H]** 4–8-taktige Melodien mit Sprüngen und einzelnen chromatischen Tönen. *(← `gh.diktat.melodie.kurz`, `gh.stufen.chromatisch`)*

**M18.L04 · Bass-Transkription** — IV · GH
- `gh.trans.bass` **[H]** Basslinie eines Aufnahme-Ausschnitts (8 Takte) transkribieren. *(← `gh.bass.stufen`)*

**M18.L05 · Akkord-Transkription (Leadsheet)** — V · GH
- `gh.trans.akkorde` **[H]** Akkordfolge eines Liedes heraushören und als Leadsheet mit Stufen notieren. *(← `gh.prog.diatonisch`, `gh.trans.bass`)*

**M18.L06 · Vollständige Transkription** — VI · GH
- `gh.trans.solo` **[H]** Ein Gitarrensolo oder eine Fingerstyle-Passage (16 Takte) in Noten und Tab transkribieren und spielen. *(← `gh.diktat.melodie.lang`, `gh.trans.akkorde`)*
- `gh.trans.analyse` **[A]** Das Transkribierte harmonisch analysieren (Akkordtöne, Optionstöne, Nicht-Akkordtöne). *(← `har.nat.analyse`)*

---

# DISZIPLIN VI — GITARRENTECHNIK (D6)

Ziel: Zuverlässige, gesunde, ausdrucksvolle Technik. Motorische Lernziele werden über **Tempo-Leitern** geprüft: Starttempo → Zieltempo in Stufen, je Stufe x-mal fehlerfrei in Folge, an zwei Tagen (Forschungsbericht 1.1.7, 6.3). Prüfung ohne Mikrofon per Selbstbewertung nach Rubrik, mit Mikrofon zusätzlich Tonhöhe und Timing.

## Modul 19 — Grundtechnik (Fundamental Technique)

Strang TE · Stufe I–III · Werkzeuge: Metronom, Technik-Bibliothek, Übungsjournal
Referenzen: Carlevaro; Shearer; Tennant; Leavitt; Altenmüller & Jabusch 2010 (Gesundheit)

**M19.L01 · Haltung im Sitzen (klassisch und Folk)** — I · TE
- `tech.haltung.sitzen` **[S]** Klassische Haltung (linkes Bein erhöht oder Gitarrenstütze) und Folk-Haltung; Kriterien-Checkliste mit Selbstaufnahme (Foto/Video).

**M19.L02 · Haltung im Stehen** — II · TE
- `tech.haltung.stehen` **[S]** Gurtlänge so, dass Hals- und Handgelenkswinkel dem Sitzen entsprechen.

**M19.L03 · Linke Hand: Grundstellung** — I · TE
- `tech.lh.grundstellung` **[S]** Daumen hinter dem Hals, Finger gewölbt, Fingerkuppen, Ein-Finger-pro-Bund in V. Lage.

**M19.L04 · Greifgenauigkeit und Druck** — I · TE
- `tech.lh.genauigkeit` **[S]** Finger direkt hinter dem Bundstäbchen; minimaler Druck (Übung: Druck lösen bis Schnarren, dann minimal zurück).

**M19.L05 · Fingerunabhängigkeit** — II · TE
- `tech.lh.unabhaengig` **[S]** Chromatische Permutationen (1234, 1324, 1243 … alle 24) bei ♩ = 60 in Achteln, saubere Ablösung. *(← `tech.lh.genauigkeit`)*
- `tech.lh.spinne` **[S]** „Spinnenübung" (zwei Finger auf benachbarten Saiten im Wechsel) bei ♩ = 60.

**M19.L06 · Entspannung und Bewegungsökonomie** — I–IV · TE (wiederkehrend)
- `tech.entspannung` **[S]** Spannung in Schulter, Daumen, Handgelenk wahrnehmen und lösen; Finger nah am Griffbrett halten.

**M19.L07 · Rechte Hand mit Plektrum: Grundlagen** — I · TE
- `tech.plek.haltung` **[S]** Plektrumhaltung, Bewegung aus Handgelenk/Unterarm, Ab- und Aufschlag auf einer Saite gleichmäßig.
- `tech.plek.wechsel.eine` **[S]** Wechselschlag auf einer Saite in Achteln, ♩ = 60 → 120. *(← `tech.plek.haltung`)*

**M19.L08 · Rechte Hand mit Fingern: Grundlagen** — I · TE
- `tech.finger.grund` **[S]** Freier Anschlag (Tirando) mit i–m im Wechsel auf einer Saite; Daumen (p) auf Basssaiten. *(Vertiefung in Modul 21)*

**M19.L09 · Akkordanschlag und Schlagmuster (Strumming)** — I · TE
- `tech.strum.muster` **[S]** Gleichmäßige Abschlag-/Aufschlagbewegung in Achteln mit Pendelhand; 4 Grundmuster inkl. Synkopen. *(weich ← `rhy.synkope.begriff`)*

**M19.L10 · Dämpfen (Muting)** — II · TE
- `tech.dämpfen.grund` **[S]** Nicht gespielte Saiten mit linker Hand dämpfen; Handballendämpfung (Palm Muting); Abdämpfen von Basstönen.

**M19.L11 · Barré aufbauen** — II · TE
- `tech.barre.aufbau` **[S]** Halbes und ganzes Barré schrittweise (erst 2 Saiten, dann 6); Kraft aus Armgewicht statt Daumendruck; alle sechs Saiten klingen sauber. *(← `tech.lh.genauigkeit`)*

**M19.L12 · Lagenwechsel (Position Shifts)** — II · TE
- `tech.lagenwechsel` **[S]** Lagenwechsel mit Leitfinger und Gleitfinger; ohne hörbare Lücke im Metronomtempo. *(← `gtr.lage.begriff`)*

**M19.L13 · Timing und Koordination beider Hände** — II · TE
- `tech.sync` **[S]** Gleichzeitigkeit von Greifen und Anschlagen bei Tonleitern in Achteln, ♩ = 80; Lückentraining. *(← `rhy.metronom.luecke`)*

**M19.L14 · Tonbildung (Tone Production)** — II · TE
- `tech.ton.bildung` **[S]** Gleichmäßiger, voller Ton; bewusste Klangfarbe über Anschlagsort und -winkel. *(← `grl.klangfarbe.gitarre`)*

**M19.L15 · Gesund üben** — I · TE
- `tech.gesund` **[K]** Aufwärmen, Pausen (z. B. alle 25–30 Minuten), langsame Steigerung nach Spielpause, Warnzeichen (Schmerz, Kontrollverlust einzelner Finger) und wann ärztliche Abklärung angezeigt ist.

## Modul 20 — Fortgeschrittene Technik (Advanced Technique)

Strang TE · Stufe III–VI · E-Gitarren-spezifische Lektionen sind als *(optional E)* markiert.
Referenzen: Leavitt Bd. 2–3; Tennant; Goodrick; Grady (Plektrumtechnik, Praxisquelle)

**M20.L01 · Wechselschlag über Saitenwechsel** — III · TE
- `tech.plek.saitenwechsel` **[S]** Inside und Outside Picking erkennen und beherrschen; Tonleitern in 2 Oktaven, Sechzehntel ♩ = 60 → 100. *(← `tech.plek.wechsel.eine`)*

**M20.L02 · Economy Picking** — IV · TE
- `tech.plek.economy` **[S]** Bei Saitenwechsel in Bewegungsrichtung weiterschlagen (Sweep zwischen zwei Saiten); Dreiklang-Arpeggien. *(← `tech.plek.saitenwechsel`)*

**M20.L03 · Hybrid Picking** — IV · TE
- `tech.plek.hybrid` **[S]** Plektrum + Mittel- und Ringfinger; Bass/Akkord-Muster, Saitensprünge. *(← `tech.plek.saitenwechsel`, `tech.finger.grund`)*

**M20.L04 · Bindungen: Hammer-on und Pull-off (Legato)** — III · TE
- `tech.legato.grund` **[S]** Aufschlag- und Abzugsbindungen mit gleicher Lautstärke wie angeschlagene Töne; Triller.
- `tech.legato.skalen` **[S]** 3NPS-Tonleitern im Legato. *(← `gtr.3nps.sieben`)*

**M20.L05 · Glissando und Slides** — III · TE
- `tech.slide` **[S]** Gebundene und angeschlagene Slides, Ein- und Ausgleiten ohne Zielton.

**M20.L06 · Saitenziehen (Bends)** *(optional E; begrenzt auf Stahlsaiten)* — IV · TE
- `tech.bend` **[S]** Halbton- und Ganztonbendings intonationsrein (Zielton vorher greifen und vergleichen; Mikrofon optional), Release, Pre-Bend.

**M20.L07 · Vibrato** — III · TE
- `tech.vibrato.klassisch` **[S]** Axiales Vibrato (entlang der Saite), klassisch.
- `tech.vibrato.e` **[S]** Radiales Vibrato (quer zur Saite) mit kontrollierter Breite und Geschwindigkeit. *(optional E)*

**M20.L08 · Flageoletts (Harmonics)** — III · TE
- `tech.flageolett.natuerlich` **[S]** Natürliche Flageoletts am 12., 7., 5. und 4. Bund. *(← `grl.oberton.gitarre`)*
- `tech.flageolett.kuenstlich` **[S]** Künstliche Flageoletts (rechter Zeigefinger 12 Bünde über dem gegriffenen Ton, Anschlag mit a oder p); Flageolett-Akkorde.

**M20.L09 · Plektrum-Tremolo** — IV · TE
- `tech.tremolo.plek` **[S]** Gleichmäßiges Tremolo auf einer Saite mit Melodieführung. *(← `tech.plek.wechsel.eine`)*

**M20.L10 · Arpeggien und Sweep Picking** — V · TE
- `tech.sweep` **[S]** Drei- und Fünfsaiten-Sweeps von Dreiklang-Arpeggien, jede Note einzeln klingend (Abdämpfen). *(← `tech.plek.economy`, `gtr.arpeggio.dreiklang`)*

**M20.L11 · Saitensprünge (String Skipping)** — V · TE
- `tech.skipping` **[S]** Intervall- und Arpeggiomuster mit Saitensprüngen. *(← `tech.plek.saitenwechsel`)*

**M20.L12 · Tapping** *(optional E)* — VI · TE
- `tech.tapping` **[S]** Tapping mit der rechten Hand, kombiniert mit Legato der linken Hand. *(← `tech.legato.grund`)*

**M20.L13 · Rasgueado** — V · TE
- `tech.rasgueado` **[S]** Grundformen des Rasgueado (Einzelfinger, Vierschlag e-a-m-i, Triolen-Rasgueado). *(Bezug: spanische Gitarrentradition)*

## Modul 21 — Fingerstyle-Gitarre (Fingerstyle Guitar)

**Eigenständiges Hauptcurriculum.** Strang FS · Stufe I–VII · Werkzeuge: Fingerstyle-Übungsbibliothek, Notation + Tab mit PIMA-Angaben, Metronom, Repertoire-Archiv
Referenzen: Shearer; Tennant; Carlevaro; Giuliani op. 1; Carcassi op. 60; Sor; Noad; Steelstring-Fingerstyle-Praxis [P]

Progression nach Forschungsbericht 1.3.3 und 5.6: klassische rechte Hand als Kern → Daumenunabhängigkeit → Wechselbass → Melodie über Bass → Polyphonie → Arrangement.

**M21.L01 · PIMA-Notation und Handhaltung** — I · FS
- `fs.pima.notation` **[K]** p, i, m, a (und c/ch für kleinen Finger) in Noten lesen; Saitenbezeichnung mit Kreisziffern. *(← `tech.finger.grund`)*
- `fs.hand.haltung` **[S]** Entspannte rechte Hand; Daumen vor den Fingern; Bewegung aus den Grundgelenken.

**M21.L02 · Tirando und Apoyando** — I · FS
- `fs.anschlag.arten` **[S]** Freier Anschlag (Tirando) und angelegter Anschlag (Apoyando) mit i-m, m-a, i-a; gleichmäßige Lautstärke.

**M21.L03 · Arpeggien: Grundmuster** — I · FS
- `fs.arpeggio.grund` **[S]** p-i-m-a, p-a-m-i, p-i-m-i auf Leersaiten, dann mit offenen Akkorden (Giuliani op. 1 Nr. 1–10 in Auswahl). *(← `fs.pima.notation`, `gtr.akkord.offen.dur`)*

**M21.L04 · Daumenunabhängigkeit** — II · FS
- `fs.daumen.konstant` **[S]** Durchgehender Daumen auf Vierteln, während die Finger Achtel- und synkopierte Muster spielen. *(← `fs.arpeggio.grund`)*

**M21.L05 · Wechselbass (Alternating Bass)** — II · FS
- `fs.wechselbass` **[S]** Grundton–Quinte bzw. Grundton–Terz im Wechsel auf zwei Basssaiten, mit Akkordwechsel. *(← `fs.daumen.konstant`)*

**M21.L06 · Travis Picking** — II · FS
- `fs.travis` **[S]** Wechselbass + Finger auf den „und"-Zählzeiten; Grundmuster und zwei Varianten bei ♩ = 60 → 100. *(← `fs.wechselbass`)*

**M21.L07 · Melodie über Bass (auf der Zählzeit)** — III · FS
- `fs.melodie.bass.einfach` **[S]** Einfache Melodie (Volkslied) auf Zählzeiten über Wechselbass. *(← `fs.travis`)*

**M21.L08 · Synkopierte Melodie über Bass** — III · FS
- `fs.melodie.bass.synkope` **[S]** Melodietöne zwischen den Bassschlägen; Daumen bleibt stabil. *(← `fs.melodie.bass.einfach`, `rhy.synkope.spielen`)*

**M21.L09 · Zweistimmiges Spiel (klassisch)** — III · FS
- `fs.zweistimmig` **[S]** Etüden mit Oberstimme und Bass in unterschiedlichen Rhythmen (z. B. Carcassi op. 60 Auswahl, Sor-Etüden leicht); Stimmen klanglich unterscheiden. *(← `fs.anschlag.arten`, `gtr.notation.ilage`)*

**M21.L10 · Chord-Melody: Grundlagen** — IV · FS
- `fs.chordmelody.grund` **[S]** Melodie als höchster Ton eines Akkordgriffs; Voicings so wählen, dass die Melodie oben liegt. *(← `gtr.triaden.saitengruppen`)*

**M21.L11 · Polyphonie und unabhängige Stimmen** — V · FS
- `fs.polyphonie` **[S]** Zweistimmige Polyphonie mit unabhängigen Linien (leichte Bach-Bearbeitungen, z. B. Bourrée aus BWV 996); Stimmen gehalten und abgedämpft. *(← `fs.zweistimmig`)*
- `fs.polyphonie.dreistimmig` **[S]** Dreistimmige Passagen (Melodie, Mittelstimme, Bass). *(← `fs.polyphonie`)*

**M21.L12 · Klassisches Tremolo (p-a-m-i)** — V · FS
- `fs.tremolo` **[S]** Tremolo-Aufbau nach Tennant: langsam, gleichmäßig, Akzentverschiebungen; Ziel: Melodie im Tremolo mit Bass. *(← `fs.arpeggio.grund`)*

**M21.L13 · Perkussives Fingerstyle** — V · FS
- `fs.perkussiv` **[S]** Daumenschlag auf Saiten/Decke, Handballen-Schlag, Kombination mit Wechselbass. *(Steelstring)*

**M21.L14 · Arrangieren für Fingerstyle** — VI · FS/KR
- `fs.arrangement` **[G]** Eine Melodie mit Bass und Harmonie für Fingerstyle setzen. *(Siehe Modul 27, `arr.fingerstyle`)*

**M21.L15 · Fortgeschrittenes Repertoire** — VI–VII · FS
- `fs.repertoire.fortgeschritten` **[S]** Ein Stück auf Niveau etwa ABRSM Grade 6–8 (z. B. Tárrega, *Recuerdos de la Alhambra*; Sor, Etüde h-Moll op. 35 Nr. 22;) konzertreif erarbeiten, mit Interpretation und Aufnahme. *(← `fs.polyphonie.dreistimmig`, `fs.tremolo`)*

---

# DISZIPLIN VII — NOTENLESEN UND BLATTSPIEL (D7)

Ziel: Gitarrennoten fließend lesen und vom Blatt spielen. Forschungsgrundlage: Blattspiel wächst mit der **Menge** gelesenen Materials und mit Mustererkennung (Kopiez & Lee 2008; Mishra 2014). Deshalb erzeugt der Blattspiel-Trainer unbegrenzt neues, leichtes Material.

## Modul 22 — Noten lesen für Gitarre (Reading Sheet Music)

Strang GL · Stufe I–IV · Werkzeuge: Notenleser (Notation + Tab synchron, Griffbrettanzeige), Notennamen-Trainer
Referenzen: Leavitt, *Modern Method* und *Reading Studies*; Shearer

**M22.L01 · Gitarrennotation im Überblick** — I · GL
- `les.gitarre.zeichen` **[K]** Oktavierender Violinschlüssel, Fingersatzziffern links (1–4, 0), PIMA rechts, Saitenziffern im Kreis, Lagenangaben (römische Ziffern), Barré-Angabe (C II / B II, ½ C). *(← `gtr.notation.oktavierend`)*

**M22.L02 · Melodien in der I. Lage lesen** — I · GL
- `les.ilage.melodie` **[S]** Einstimmige Melodien in C-, G- und a-Moll in I. Lage mit Vierteln und Achteln bei ♩ = 72 spielen. *(← `gtr.notation.ilage`, `rhy.einfach.lesen`)*

**M22.L03 · Tabulatur (Tablature)** — I · GL
- `les.tab.lesen` **[F]** Tab lesen (Saiten von oben = hohe E-Saite, Bundzahlen); Rhythmusangaben in Tab; Grenzen der Tab (oft fehlender Rhythmus).

**M22.L04 · Noten und Tab zusammen** — I · GL
- `les.tab.notation.uebertragen` **[F]** Tab in Notation und Notation in Tab übertragen (mit Lagenwahl). *(← `les.tab.lesen`, `gtr.notation.ilage`)*

**M22.L05 · Gitarrenspezifische Zeichen** — II · GL
- `les.spezial.zeichen` **[K]** Zeichen für Hammer-on/Pull-off (H/P, Bogen), Slide (sl.), Bending (Pfeil, ½, full), Vibrato, Flageolett (Raute, „harm."), Palm Mute (P.M.), let ring, Rasgueado, Arpeggio-Schlangenlinie, Tremolo-Striche.

**M22.L06 · Mehrstimmige Gitarrennotation** — III · GL
- `les.mehrstimmig` **[K]** Zwei Stimmen in einem System (Halsrichtung oben/unten, Pausen pro Stimme); Haltedauer von Bass und Melodie ablesen. *(← `not.werte.lesen`)*
- `les.mehrstimmig.spielen` **[S]** Zweistimmige Etüde vom Notenblatt einstudieren. *(← `fs.zweistimmig`)*

**M22.L07 · Lesen in höheren Lagen** — III · GL
- `les.lage.v` **[S]** Melodien in V. Lage lesen und spielen. *(← `gtr.lage.v.vii`)*
- `les.lage.ii.vii.ix` **[S]** Melodien in II., VII. und IX. Lage; Lagenwahl nach Tonart. *(← `les.lage.v`)*

**M22.L08 · Leadsheets und Akkordsymbole lesen** — II · GL
- `les.leadsheet` **[S]** Leadsheet mit Melodie und Akkordsymbolen: Begleitung spielen, dann Melodie. *(← `akk.symbol.lesen`)*

## Modul 23 — Blattspiel (Sight-Reading)

Strang GL · Stufe II–VI · Werkzeug: **Blattspiel-Trainer** (generiert Phrasen nach Lage, Tonart, Rhythmusniveau, Saitenwahl, Mehrstimmigkeit; misst Genauigkeit per Mikrofon oder Selbstbewertung; steigert Schwierigkeit adaptiv)

**M23.L01 · Blattspielstrategie** — II · GL
- `bls.strategie` **[K]** 30-Sekunden-Überblick (Tonart, Takt, Rhythmusmuster, höchster/tiefster Ton, Lage, schwierige Stellen); vorauslesen; Rhythmus vor Tonhöhe; **nicht anhalten**.

**M23.L02 · Rhythmus vom Blatt** — II · GL
- `bls.rhythmus` **[S]** Unbekannte 4-taktige Rhythmen auf einem Ton vom Blatt (Stufe: Viertel/Achtel → Sechzehntel → Synkopen/Triolen). *(← `rhy.einfach.lesen`)*

**M23.L03 · Blattspiel in der I. Lage** — II · GL
- `bls.ilage` **[S]** 8-taktige Melodien, Tonarten C, G, F, a, e; Erfolgsquote ≥ 90 % richtige Töne, durchgehender Puls. *(← `les.ilage.melodie`, `bls.strategie`)*

**M23.L04 · Blattspiel in der V. Lage** — III · GL
- `bls.vlage` **[S]** Dasselbe in V. Lage (Tonarten bis 2 Vorzeichen). *(← `les.lage.v`)*

**M23.L05 · Lagenwechsel beim Blattspiel** — IV · GL
- `bls.lagenwahl` **[S]** Melodien mit Umfang über eine Lage hinaus; geeignete Wechselstellen selbst wählen. *(← `les.lage.ii.vii.ix`, `tech.lagenwechsel`)*

**M23.L06 · Zweistimmiges Blattspiel** — V · GL
- `bls.zweistimmig` **[S]** Einfache zweistimmige Sätze (Bass + Melodie) vom Blatt. *(← `les.mehrstimmig.spielen`)*

**M23.L07 · Begleiten vom Blatt** — III · GL
- `bls.leadsheet` **[S]** Unbekanntes Leadsheet mit gängigen Akkordsymbolen im vorgegebenen Groove vom Blatt begleiten. *(← `les.leadsheet`, `tech.strum.muster`)*

---

# DISZIPLIN VIII — KOMPOSITION UND ARRANGEMENT (D8)

## Modul 24 — Komposition und Improvisation (Musical Composition)

Strang KR · Stufe I–VII · Werkzeuge: Kompositionsnotizbuch, Melodie-Editor, Progressionslabor, Wiedergabe
Referenzen: Schoenberg, *Fundamentals of Musical Composition*; Caplin, *Classical Form*; Huron, *Sweet Anticipation*; Levine; Goodrick
*Designentscheidung:* Improvisation wird hier als **Komposition in Echtzeit** geführt (L10–L14), weil sie dieselben Bausteine (Motiv, Phrase, Spannung/Auflösung, Akkordtöne) nutzt. Der Brief verortet Improvisation in Stufe V; es gibt dafür kein eigenes Modul.

**M24.L01 · Melodiebau: Tonvorrat, Schritt und Sprung** — I · KR
- `kmp.melodie.grund` **[G]** Eine 4-taktige Melodie aus der Dur-Pentatonik bzw. Dur-Tonleiter schreiben, die überwiegend in Schritten verläuft und Sprünge ausgleicht (Gegenbewegung nach Sprung). *(← `skl.dur.bau`)*

**M24.L02 · Melodische Kontur** — II · KR
- `kmp.kontur` **[A]** Konturtypen (Bogen, steigend, fallend, Welle) erkennen; Höhepunkt einer Phrase bestimmen. *(← `gh.kontur`)*

**M24.L03 · Motiv (Motif)** — II · KR
- `kmp.motiv` **[A]** Motiv als kleinste wiedererkennbare Einheit aus Rhythmus und Intervallen bestimmen.

**M24.L04 · Wiederholung und Variation** — II · KR
- `kmp.variation.techniken` **[G]** Ein Motiv durch Transposition, Sequenz, Umkehrung, Krebs, Augmentation/Diminution, rhythmische Veränderung und Intervallveränderung variieren. *(← `kmp.motiv`)*

**M24.L05 · Phrase, Satz und Periode (Phrase, Sentence, Period)** — III · KR
- `kmp.periode` **[K]** Periode (Vordersatz mit Halbschluss, Nachsatz mit Ganzschluss) und Satz (Präsentation 2+2, Fortsetzung, Kadenz; nach Schoenberg/Caplin). *(← `har.kadenz.typen`)*
- `kmp.periode.schreiben` **[G]** Eine 8-taktige Periode komponieren. *(← `kmp.periode`)*

**M24.L06 · Spannung und Auflösung** — III · KR
- `kmp.spannung` **[A]** Quellen von Spannung benennen: Dissonanz, Leitton, Dominante, Register, Dichte, Rhythmus, Erwartungsbruch. *(← `har.nat.typen`)*

**M24.L07 · Harmonische Stütze einer Melodie** — III · KR
- `kmp.harmonisieren` **[G]** Eine Melodie mit leitereigenen Akkorden harmonisieren (Akkordtöne auf schweren Zählzeiten, Nicht-Akkordtöne begründen). *(← `har.nat.analyse`, `lab.progression.bauen`)*

**M24.L08 · Musikalische Entwicklung (Development)** — V · KR
- `kmp.entwicklung` **[G]** Ein Motiv über 16–32 Takte entwickeln (Fortspinnung, Abspaltung, Sequenzierung, Steigerung). *(← `kmp.variation.techniken`, `har.sequenz.quintfall`)*

**M24.L09 · Ein eigenes Stück für Gitarre** — VI · KR
- `kmp.stueck` **[G]** Ein vollständiges kurzes Gitarrenstück (z. B. in Liedform A–B–A) mit Analyse der eigenen Entscheidungen. *(← `kmp.entwicklung`, `form.ternaer`)*

**M24.L10 · Improvisation I: Rhythmische Motive und Pentatonik** — III · KR
- `imp.penta.motiv` **[G]** Über eine Moll-Blues- oder i–iv-Begleitung mit Moll-Pentatonik motivisch improvisieren (Frage–Antwort). *(← `skl.penta.spielen`, `kmp.motiv`)*

**M24.L11 · Improvisation II: Akkordtöne treffen** — V · KR
- `imp.akkordtoene` **[G]** Über ii–V–I und I–vi–ii–V Akkordtöne auf schweren Zählzeiten spielen (Arpeggien als Gerüst). *(← `gtr.arpeggio.sept`, `har.jazz.iivi`)*

**M24.L12 · Improvisation III: Guide-Tone-Linien** — V · KR
- `imp.guidetones` **[G]** Melodielinien aus Terzen und Septimen bilden und ausschmücken (Annäherungstöne, Enclosures). *(← `stf.gitarre.guidetones`)*

**M24.L13 · Improvisation IV: Modale und skalenbasierte Ansätze** — V · KR
- `imp.modal` **[G]** Über modale Vamps (dorisch, mixolydisch, lydisch) den charakteristischen Ton betonen. *(← `skl.modi.charakter`)*

**M24.L14 · Improvisation V: Vokabular, Transkription, Entwicklung** — VI · KR
- `imp.vokabular` **[G]** Transkribierte Phrasen in alle Tonarten übertragen und variiert in eigene Soli einbauen. *(← `gh.trans.solo`)*

## Modul 25 — Kontrapunkt (Counterpoint)

Strang KR/TH · Stufe V–VII · Werkzeuge: Melodie-Editor mit Kontrapunkt-Regelprüfung, Wiedergabe
Referenzen: Fux/Mann, *The Study of Counterpoint*; Jeppesen; de la Motte, *Kontrapunkt*; Open Music Theory „Species Counterpoint"

**M25.L01 · Unabhängige Linien und Bewegungsarten** — V · TH
- `kp.bewegung` **[K]** Parallel-, Seiten-, Gegen- und gleichgerichtete Bewegung; warum Unabhängigkeit Gegenbewegung bevorzugt. *(← `int.konsonanz.klassifikation`)*

**M25.L02 · Cantus firmus** — V · TH
- `kp.cantus` **[K]** Merkmale eines guten Cantus firmus (Schrittbewegung, ein Höhepunkt, Ausgleich nach Sprung, Schluss 2–1).

**M25.L03 · Erste Gattung (Note gegen Note)** — V · KR
- `kp.gattung1` **[G]** Gegenstimme 1:1 nur mit Konsonanzen, ohne Parallelen in vollkommenen Konsonanzen, richtiger Anfang und Schluss. *(← `kp.cantus`, `kp.bewegung`)*

**M25.L04 · Zweite Gattung (2:1)** — VI · KR
- `kp.gattung2` **[G]** Durchgangsdissonanzen auf leichter Zählzeit. *(← `kp.gattung1`)*

**M25.L05 · Dritte Gattung (4:1)** — VI · KR
- `kp.gattung3` **[G]** Durchgänge, Wechselnoten, Cambiata. *(← `kp.gattung2`)*

**M25.L06 · Vierte Gattung (Synkopen, Vorhalte)** — VI · KR
- `kp.gattung4` **[G]** Vorhalte (7–6, 4–3, 9–8 in der Oberstimme; 2–3 im Bass) mit Vorbereitung, Dissonanz, Auflösung abwärts. *(← `kp.gattung3`)*

**M25.L07 · Fünfte Gattung (blühender Kontrapunkt)** — VI · KR
- `kp.gattung5` **[G]** Kombination aller Gattungen zu einer frei fließenden Gegenstimme. *(← `kp.gattung4`)*

**M25.L08 · Tonaler zweistimmiger Kontrapunkt** — VI · KR
- `kp.tonal` **[G]** Zweistimmiger Satz mit impliziter Harmonik (Bachs zweistimmige Inventionen als Modell). *(← `kp.gattung5`, `har.analyse.ziffern`)*

**M25.L09 · Imitation und Kanon** — VI · KR
- `kp.imitation` **[G]** Imitation in Oktave/Quinte; einen zweistimmigen Kanon schreiben und auf der Gitarre spielen. *(← `kp.tonal`)*

**M25.L10 · Grundlagen der Fuge** — VII · TH
- `kp.fuge.analyse` **[A]** Thema (Dux), Antwort (Comes, real/tonal), Kontrasubjekt, Zwischenspiel, Engführung in einer Fuge benennen. *(← `kp.imitation`, `har.mod.drehakkord`)*

**M25.L11 · Kontrapunkt auf der Gitarre** — VI · FS/KR
- `kp.gitarre` **[S]** Eigene zweistimmige Gattungsübung auf der Gitarre spielen, Stimmen getrennt hörbar. *(← `fs.polyphonie`, `kp.gattung1`)*

## Modul 26 — Musikalische Formen (Musical Forms)

Strang TH/KR · Stufe III–VII · Werkzeuge: Harmonische Analyse (Formmarkierung), Repertoire-Archiv
Referenzen: Caplin; Kostka/Payne/Almén (Form); Open Music Theory „Form"; Levine (Jazzformen)

**M26.L01 · Formbegriffe und Formanalyse** — III · TH
- `form.grund` **[K]** Formteil, Buchstabenbezeichnung, Wiederholung, Kontrast, Rückkehr; Formfunktion (Beginn, Mitte, Ende). *(← `kmp.periode`)*

**M26.L02 · Zweiteilige Form (Binary Form)** — IV · TH
- `form.binaer` **[A]** Einfach und gerundet binär (‖: A :‖: B A′ :‖), Tonartenplan (I→V, Rückkehr); Barocktänze als Beispiel. *(← `form.grund`, `ton.bestimmen.stueck`)*

**M26.L03 · Dreiteilige Form (Ternary Form)** — IV · TH
- `form.ternaer` **[A]** A–B–A mit Kontrast (oft Tonart, Charakter), Menuett und Trio. *(← `form.grund`)*

**M26.L04 · Liedformen: Strophe, Refrain, Bridge** — III · TH
- `form.lied.pop` **[A]** Strophe (Verse), Refrain (Chorus), Pre-Chorus, Bridge, Intro/Outro; AABA-Song. *(← `form.grund`)*

**M26.L05 · Bluesform** — III · TH
- `form.blues` **[A]** 12-taktiger Blues (AAB-Textform), 8- und 16-taktige Varianten; Stufenverlauf. *(← `har.dur.stufen`)*

**M26.L06 · Jazzformen** — V · TH
- `form.jazz` **[A]** 32-taktige AABA- und ABAC-Form, Chorus-Struktur, Head–Soli–Head, Rhythm-Changes-Prinzip. *(← `form.lied.pop`, `har.jazz.iivi`)*

**M26.L07 · Thema und Variationen** — V · TH
- `form.variation` **[A]** Variationsprinzipien (melodisch, rhythmisch, harmonisch, Charakter); Beispiele aus der Gitarrenliteratur (z. B. Sor, *Variationen über ein Thema von Mozart* op. 9). *(← `kmp.variation.techniken`)*

**M26.L08 · Rondo** — V · TH
- `form.rondo` **[A]** A–B–A–C–A bzw. A–B–A–C–A–B–A (Sonatenrondo als Ausblick). *(← `form.ternaer`)*

**M26.L09 · Sonatenform (Sonata Form)** — VI · TH
- `form.sonate` **[A]** Exposition (Hauptsatz in der Tonika, Überleitung, Seitensatz in Dominante bzw. Durparallele, Schlussgruppe), Durchführung, Reprise (Seitensatz in der Tonika), Coda. *(← `har.mod.drehakkord`, `form.binaer`)*

**M26.L10 · Freie und moderne Formen** — VII · TH
- `form.frei` **[K]** Präludium, Fantasie, Toccata; Formdenken im 20. Jahrhundert (Momentform, Prozessform, Minimal Music).

## Modul 27 — Arrangieren für Gitarre (Guitar Arrangement)

Strang KR/FS · Stufe IV–VII · Werkzeuge: Arrangement-Arbeitsbereich (Notation + Tab, Griffbrett-Machbarkeitsprüfung), Wiedergabe
Referenzen: Greene; Lehrpraxis Chord-Melody [P]; klassische Bearbeitungspraxis (Tárrega, Segovia). *Hinweis:* systematische Fachliteratur ist dünn (Forschungsbericht 9.1, Punkt 7).

**M27.L01 · Melodie aufbereiten: Tonart und Lage wählen** — IV · KR
- `arr.tonart.wahl` **[A]** Eine Melodie in eine gitarrengünstige Tonart setzen (Ausnutzung offener Saiten, Melodie auf hohen Saiten, Bass auf E/A/D). *(← `ton.dur.vorzeichen`, `gtr.unisono.positionen`)*

**M27.L02 · Melodie + Grundtonbass** — IV · KR
- `arr.melodie.bass` **[G]** Bass auf schweren Zählzeiten unter die Melodie setzen; spielbar prüfen. *(← `arr.tonart.wahl`, `fs.melodie.bass.einfach`)*

**M27.L03 · Akkordtöne ergänzen, Register und Textur** — V · KR
- `arr.textur` **[G]** Mittelstimmen ergänzen, Dichte variieren (ein-, zwei-, dreistimmig), Register bewusst wählen. *(← `arr.melodie.bass`)*

**M27.L04 · Chord-Melody arrangieren** — V · KR
- `arr.chordmelody` **[G]** Eine Leadsheet-Melodie als Chord-Melody setzen (Melodie oben, Voicings darunter, Guide Tones). *(← `fs.chordmelody.grund`, `stf.gitarre.guidetones`)*

**M27.L05 · Stimmführung im Arrangement** — V · KR
- `arr.stimmfuehrung` **[A]** Ein eigenes Arrangement auf Parallelen, Sprünge in Mittelstimmen und Lagenökonomie prüfen. *(← `stf.satz.regeln`)*

**M27.L06 · Offene Saiten und Campanella** — V · KR
- `arr.offen` **[G]** Offene Saiten als Bordun und für Campanella-Effekte (Skalentöne auf verschiedenen Saiten klingen lassen) einsetzen.

**M27.L07 · Polyphone Arrangements** — VI · KR
- `arr.polyphon` **[G]** Zwei unabhängige Linien aus einer Vorlage (z. B. Choral, Klavierstück) auf Gitarre übertragen. *(← `kp.tonal`, `fs.polyphonie`)*

**M27.L08 · Fingerstyle-Arrangement eines Liedes** — VI · KR
- `arr.fingerstyle` **[G]** Vollständiges Fingerstyle-Arrangement (Intro, Wechselbass, Melodie, Ende), notiert in Noten + Tab, eingespielt. *(← `arr.chordmelody`, `fs.melodie.bass.synkope`)*

**M27.L09 · Alternative Stimmungen im Arrangement** — VI · KR
- `arr.stimmung.alt` **[G]** Ein Arrangement in Drop D, DADGAD oder Open G entwerfen; neue Griffbilder berechnen lassen. *(← `gtr.stimmung.alt`)*

## Modul 28 — Kreativwerkstatt (Creative Workshop)

Strang KR · Stufe I–VII · Werkzeuge: **Kompositionsnotizbuch**, Progressions-Editor, Melodie-Editor, Skalen-/Tonartenreferenz, **Ideenarchiv**, Kompositionsanalyse, Arrangement-Arbeitsbereich
Diese Werkstatt ist die **Arbeitsumgebung** für alle kreativen Lernziele (G). Ihre Lektionen führen in die Werkzeuge ein und etablieren Arbeitsweisen.

**M28.L01 · Ideen festhalten** — I · KR
- `wks.idee.archiv` **[G]** Musikalische Ideen (Motiv, Riff, Progression, Text) mit Tonart, Tempo und Stichworten im Ideenarchiv ablegen und wiederfinden.

**M28.L02 · Vom Fragment zum Stück** — III · KR
- `wks.fragment.ausbau` **[G]** Ein archiviertes Fragment über Variation und Form zu einem Abschnitt ausbauen. *(← `kmp.variation.techniken`)*

**M28.L03 · Eigene Werke analysieren** — IV · KR
- `wks.selbstanalyse` **[A]** Eigene Komposition mit der Analysefunktion (Stufen, Funktionen, Form) untersuchen und schriftlich reflektieren. *(← `har.analyse.ziffern`, `form.grund`)*

**M28.L04 · Werkstattprojekt pro Stufe** — III–VII · KR
- `wks.projekt` **[G]** Stufenprojekt (siehe Abschnitt „Meilensteine") abschließen und im Repertoire-Archiv dokumentieren.

---

# DISZIPLIN IX — MUSIKGESCHICHTE UND MUSIKWISSENSCHAFT (D9)

Ziel: Intellektueller Kontext statt Faktenliste. Jedes Modul erzählt, **wie sich die musikalische Sprache verändert hat** und verknüpft das mit Theorie-, Technik- und Repertoire-Lernzielen. Lernziele sind überwiegend **K** (Verstehen) und **A** (Hören und Einordnen). Dieser Strang ist **nicht** durch Voraussetzungen gesperrt, sondern wird **parallel** empfohlen, wenn das zugehörige Theoriethema erreicht ist (weiche Verknüpfungen).
Referenzen (Auswahl): Grout/Burkholder/Palisca, *A History of Western Music* (Norton); Taruskin, *The Oxford History of Western Music*; Tyler & Sparks, *The Guitar and Its Music* (Oxford); Turnbull, *The Guitar from the Renaissance to the Present Day*; Gioia, *The History of Jazz* (Oxford). *Detailangaben vor Zitation prüfen (Status ○ wie im Forschungsbericht).*

## Modul 29 — Grundlagen: Musik, Geschichte, Ästhetik

**M29.L01 · Wie man Musikgeschichte liest** — II · GE
- `ge.methode` **[K]** Epochenbegriffe als nachträgliche Konstruktionen; Quellenarten (Handschriften, Drucke, Aufnahmen); Kanon und seine Grenzen.

**M29.L02 · Musikalische Ästhetik** — V · GE
- `ge.aesthetik` **[K]** Zentrale Positionen: Nachahmung/Affekt (Barock), Ausdruck (Romantik), Form als Gehalt (Hanslick, *Vom Musikalisch-Schönen*, 1854), Moderne und Neuheit.

**M29.L03 · Musikanalyse als Methode** — IV · GE
- `ge.analyse.methode` **[K]** Analyseansätze im Überblick: Funktions- und Stufenanalyse, Formenlehre, Motivanalyse, Schenker (Grundidee), Analyse populärer Musik. *(weich ← `har.analyse.ziffern`)*

**M29.L04 · Musik und kultureller Kontext** — III · GE
- `ge.kontext` **[K]** Funktion von Musik (Kirche, Hof, Bürgertum, Markt, Medien); orale und schriftliche Traditionen.

## Modul 30 — Mittelalter und Renaissance

**M30.L01 · Gregorianik und die Entstehung der Notenschrift** — III · GE
- `ge.mittelalter.notation` **[K]** Neumen, Guido von Arezzo (Linien, Solmisation, 11. Jh.), Kirchentöne. *(weich ← `skl.modi.ableitung`)*

**M30.L02 · Frühe Mehrstimmigkeit** — III · GE
- `ge.mittelalter.polyphonie` **[K]** Organum, Notre-Dame-Schule (Léonin, Pérotin), Ars nova (Machaut); Entwicklung der Konsonanzvorstellungen. *(weich ← `int.konsonanz.klassifikation`)*

**M30.L03 · Renaissance-Polyphonie** — V · GE
- `ge.renaissance.polyphonie` **[K]** Josquin, Palestrina; Imitation; Palestrina-Stil als Grundlage des Gattungskontrapunkts. *(weich ← `kp.gattung1`)*
- `ge.renaissance.hoeren` **[A]** Imitierende Einsätze in einer Motette hörend verfolgen.

**M30.L04 · Laute und Vihuela** — III · GE
- `ge.renaissance.zupf` **[K]** Laute, Vihuela (Luis de Milán, *El Maestro*, 1536), Renaissance-Gitarre (vier Chöre); Tabulaturen als historische Vorläufer der Gitarren-Tab; John Dowland. *(weich ← `les.tab.lesen`)*

## Modul 31 — Barock

**M31.L01 · Generalbass und Dur-Moll-Tonalität** — IV · GE
- `ge.barock.gb` **[K]** Basso continuo, Bezifferung, Durchsetzung der Dur-Moll-Tonalität; Monteverdi und der Übergang. *(weich ← `akk.umkehrung.drei`)*

**M31.L02 · Gattungen und Komponisten** — IV · GE
- `ge.barock.werke` **[K]** Suite, Concerto, Fuge, Oper; Bach, Händel, Vivaldi, Telemann.
- `ge.barock.hoeren` **[A]** Fortspinnung, Sequenzen und Terrassendynamik in Barockwerken erkennen. *(weich ← `har.sequenz.quintfall`)*

**M31.L03 · Die Barockgitarre** — IV · GE
- `ge.barock.gitarre` **[K]** Fünfchörige Barockgitarre, Rasgueado-Tradition, Gaspar Sanz, Robert de Visée; Bach-Lautenwerke auf der modernen Gitarre. *(weich ← `fs.polyphonie`)*

## Modul 32 — Klassik und Romantik

**M32.L01 · Wiener Klassik** — V · GE
- `ge.klassik` **[K]** Haydn, Mozart, Beethoven; Periodik, Sonatenform, Homophonie mit Alberti-Bass. *(weich ← `form.sonate`)*

**M32.L02 · Die Gitarre um 1800** — IV · GE
- `ge.klassik.gitarre` **[K]** Sechssaitige Gitarre, Gitarrenvirtuosen: Sor, Giuliani, Carulli, Aguado, Carcassi; Wien und Paris. *(weich ← `fs.zweistimmig`)*

**M32.L03 · Romantik** — V · GE
- `ge.romantik` **[K]** Schubert, Chopin, Schumann, Liszt, Wagner, Brahms; Chromatik, Programmusik, Lied; Ausweitung der Tonalität. *(weich ← `har.mediant`)*

**M32.L04 · Torres, Tárrega und die moderne Konzertgitarre** — V · GE
- `ge.romantik.gitarre` **[K]** Antonio de Torres (Bauform der modernen Konzertgitarre, Mitte 19. Jh.), Francisco Tárrega (Technik, Bearbeitungen), Llobet. *(weich ← `fs.tremolo`)*

## Modul 33 — Impressionismus, Moderne, Gegenwart

**M33.L01 · Impressionismus** — VI · GE
- `ge.impressionismus` **[K]** Debussy, Ravel; Ganztonleiter, Parallelführungen, Modalität, Klangfarbe. *(weich ← `skl.ganzton`)*

**M33.L02 · Die Moderne** — VII · GE
- `ge.moderne` **[K]** Atonalität und Zwölftontechnik (Schoenberg, Berg, Webern), Strawinsky (*Le Sacre du printemps*, 1913), Bartók, Neoklassizismus. *(weich ← `har.spaet`)*

**M33.L03 · Die Gitarre im 20. Jahrhundert** — VI · GE
- `ge.20jh.gitarre` **[K]** Segovia und das Repertoire-Auftragswesen, Villa-Lobos, Britten (*Nocturnal after John Dowland*, 1963), Brouwer, Takemitsu. *(weich ← `ge.romantik.gitarre`)*

**M33.L04 · Nach 1945 und Gegenwart** — VII · GE
- `ge.gegenwart` **[K]** Serialismus, Aleatorik, Minimal Music (Riley, Reich, Glass), Spektralmusik, Neue Einfachheit, Crossover. *(weich ← `form.frei`)*

## Modul 34 — Blues, Jazz, Folk und Rock

**M34.L01 · Blues** — III · GE
- `ge.blues` **[K]** Ursprünge im afroamerikanischen Süden der USA, Delta-Blues (z. B. Robert Johnson), Chicago-Blues (Muddy Waters), Elektrifizierung, B. B. King; Bluesform und Blue Notes. *(weich ← `form.blues`, `skl.blues.bau`)*

**M34.L02 · Jazzgeschichte** — V · GE
- `ge.jazz` **[K]** New Orleans, Swing, Bebop, Cool, Hard Bop, Modal Jazz (*Kind of Blue*, 1959), Free Jazz, Fusion; Gitarre: Django Reinhardt, Charlie Christian, Wes Montgomery, Jim Hall, Joe Pass. *(weich ← `har.jazz.iivi`)*

**M34.L03 · Folk-Traditionen und Fingerpicking** — III · GE
- `ge.folk` **[K]** Folk-Revival, Fingerpicking-Traditionen (Merle Travis als Namensgeber des Travis Picking, Elizabeth Cotten, Mississippi John Hurt), britische Folk-Gitarre und offene Stimmungen (DADGAD). *(weich ← `fs.travis`)*

**M34.L04 · Rockgeschichte** — IV · GE
- `ge.rock` **[K]** Rock'n'Roll (Chuck Berry), British Invasion, Hendrix, Hard Rock, Progressive Rock, Punk, Metal, Indie; Rolle von Verstärker und Effekten. *(weich ← `ins.e.tonabnehmer`)*

## Modul 35 — Geschichte der Gitarre und Instrumentenentwicklung

**M35.L01 · Vorläufer und Verwandte** — III · GE
- `ge.instr.vorlaeufer` **[K]** Laute, Vihuela, Renaissance- und Barockgitarre; Chöre vs. Einzelsaiten; Darm-, Nylon- (ab Mitte 20. Jh.) und Stahlsaiten. *(weich ← `ge.renaissance.zupf`)*

**M35.L02 · Westerngitarre** — III · GE
- `ge.instr.western` **[K]** C. F. Martin und die X-Bebalkung (19. Jh.), Dreadnought-Bauform (frühes 20. Jh.), Stahlsaiten und Halsstab. *(weich ← `ins.bauart.vergleich`)*

**M35.L03 · E-Gitarre** — IV · GE
- `ge.instr.e` **[K]** Elektromagnetische Tonabnehmer (1930er), Solidbody: Fender Telecaster (1950/51), Gibson Les Paul (1952), Fender Stratocaster (1954); Verstärkerkultur. *(weich ← `ins.e.tonabnehmer`)*

**M35.L04 · Stimmungen und Notationen im Wandel** — IV · GE
- `ge.instr.stimmungen` **[K]** Historische Stimmungen, Tabulaturtypen (italienisch, französisch), Entstehung der modernen Gitarrennotation. *(weich ← `gtr.stimmung.alt`)*

---

# ÜBERGREIFENDE STRUKTUREN

## A. Abhängigkeiten auf Modulebene

Verdichtung der harten Voraussetzungen der Lernziele (automatisch aus diesem Dokument geprüft: keine Zyklen, keine undefinierten Verweise, keine Voraussetzung liegt auf einer höheren Stufe als das abhängige Lernziel). Geschichte (M29–M35) ist nur weich verknüpft und hier weggelassen.

```mermaid
graph LR
  M01[1 Musik verstehen] --> M04[4 Instrument]
  M02[2 Notenschrift] --> M03[3 Rhythmus]
  M02 --> M05[5 Stimmung & Töne]
  M02 --> M07[7 Intervalle]
  M04 --> M05
  M07 --> M05
  M05 --> M06[6 Griffbrett]
  M07 --> M08[8 Tonleitern]
  M08 --> M09[9 Tonarten]
  M07 --> M10[10 Akkordaufbau]
  M08 --> M10
  M09 --> M11[11 Funktionsharmonik]
  M10 --> M11
  M11 --> M12[12 Erw. Harmonik]
  M11 --> M13[13 Progressionslabor]
  M12 --> M13
  M01 --> M14[14 Tonhöhe hören]
  M14 --> M15[15 Intervalle hören]
  M07 --> M15
  M10 --> M16[16 Akkorde hören]
  M14 --> M17[17 Harmonik hören]
  M11 --> M17
  M16 --> M17
  M03 --> M18[18 Transkription]
  M17 --> M18
  M04 --> M19[19 Grundtechnik]
  M19 --> M20[20 Fortg. Technik]
  M06 --> M20
  M19 --> M21[21 Fingerstyle]
  M10 --> M21
  M05 --> M22[22 Noten lesen]
  M03 --> M22
  M22 --> M23[23 Blattspiel]
  M19 --> M23
  M08 --> M24[24 Komposition & Improvisation]
  M11 --> M24
  M12 --> M25[25 Kontrapunkt]
  M21 --> M25
  M24 --> M26[26 Formen]
  M11 --> M26
  M21 --> M27[27 Arrangement]
  M12 --> M27
  M25 --> M27
  M24 --> M28[28 Kreativwerkstatt]
```

## B. Meilensteine je Stufe [D]

Eine Stufe gilt als abgeschlossen, wenn (1) alle harten Lernziele der Stufe beherrscht sind und (2) das Meilensteinprojekt abgeschlossen ist. Inhalte höherer Stufen bleiben jederzeit lesbar.

| Stufe | Meilensteinprojekt (integriert mehrere Stränge) |
|---|---|
| I Fundament | Ein einfaches Lied: Melodie aus Noten in I. Lage spielen, Begleitung nach Akkordsymbolen, alle Akkorde buchstabieren, Melodie-Grundton nach Gehör finden. |
| II Strukturen | Eine Volksliedmelodie in zwei Tonarten mit I–IV–V–vi harmonisieren, Begleitung mit Travis Picking, Stufenanalyse schriftlich. |
| III Wahrnehmung | 8 Takte einer einfachen Aufnahme transkribieren (Melodie + Akkorde), analysieren, spielen. |
| IV Gitarrist | Eine Etüde (etwa ABRSM Grade 3–4) aufnehmen; ein zweistimmiges Stück vom Blatt; vierstimmiger Satz einer kurzen Progression. |
| V Fortg. Musikalität | Jazzstandard-Form oder Blues: Chord-Melody des Themas, improvisierter Chorus über die Form, harmonische Analyse mit Zwischendominanten und Substitutionen. |
| VI Eigenständiges Schaffen | Eigenes Stück in ABA-Form für Fingerstyle, notiert in Noten + Tab, mit Kontrapunkt-Passage, eingespielt und selbst analysiert. |
| VII Fortg. Theorie | Analyseprojekt zu einem größeren Werk (z. B. Sonatensatz oder Fuge) mit historischer Einordnung; Arrangement eines Klavier- oder Chorstücks für Gitarre. |

## C. Einstufungstest (Diagnostik) — Zuordnung zu Lernzielen [D]

Adaptiv pro Block (Forschungsbericht 6.2). Jeder Block prüft **Ankerlernziele**; wird ein Anker beherrscht, gelten seine harten Voraussetzungen als vorläufig beherrscht und werden nur stichprobenartig über Reviews bestätigt.

| Block | Dauer | Ankerlernziele (aufsteigend) | Format |
|---|---|---|---|
| 1 Notenlesen | 6 min | `not.violin.stammtoene` → `not.hilfslinien.unten` → `not.vorzeichen.lesen` → `gtr.notation.ilage` → `gtr.lage.v.vii` | Note → Name / Griffstelle, mit Zeit |
| 2 Rhythmus | 6 min | `rhy.einfach.lesen` → `rhy.punktiert.lesen` → `rhy.synkope.spielen` → `rhy.zusammengesetzt.lesen` → `rhy.triole.spielen` | Mittippen am Rechner |
| 3 Akkordsymbole und -diagramme | 4 min | `akk.diagramm.lesen` → `akk.symbol.lesen` → `gtr.barre.benennen` | Zuordnen |
| 4 Griffbrett | 5 min | `gtr.saite6.natuerlich` → `gtr.saiten.alle.natuerlich` → `gtr.alteriert.finden` → `gtr.oktave.anwenden` → `gtr.griffbrett.flussig` | Klick am Griffbrett, mit Zeit |
| 5 Intervalle, Skalen, Tonarten | 8 min | `int.alle.namen` → `int.bestimmen` → `skl.dur.schreiben` → `ton.dur.vorzeichen` → `skl.modi.parallel` | Notation, Eingabe |
| 6 Akkordbau und Harmonik | 8 min | `akk.drei.buchstabieren` → `akk.sept.buchstabieren` → `har.dur.stufen.f` → `har.analyse.ziffern` → `har.zwdom.bau` | Eingabe, Analyse |
| 7 Gehör | 10 min | `gh.tonhoehe.richtung` → `gh.akk.durmoll` → `gh.int.auf.alle` → `gh.stufen.diatonisch` → `gh.akk.sept.alle` → `gh.prog.ivv` | Höraufgaben |
| 8 Technik (Selbsteinschätzung mit Aufgaben) | 8 min | `gtr.akkord.offen.dur` → `tech.barre.aufbau` → `tech.plek.wechsel.eine` → `fs.arpeggio.grund` → `fs.travis` → `tech.lagenwechsel` | Spielaufgabe + Rubrik (Mikrofon optional) |

Gesamtdauer etwa 55 Minuten, in beliebigen Blöcken an mehreren Tagen. Bei Fehlern fragt das System „Erkennst du das wieder?" und unterscheidet so **vergessen/reaktivierbar** von **unbekannt** (Heuristik, nicht validiert).

## D. Vorläufiger Startpfad für den Lernenden [D]

Bis die Diagnostik läuft, ist dies die wahrscheinlichste Reihenfolge, abgeleitet aus dem Profil im Brief (früher gespielt, Theorie und Notenlesen vergessen, Grundrhythmus vorhanden). Die Diagnostik ersetzt diese Annahme.

**Wochen 1–4 (bei ca. 45 Minuten/Tag):**

| Strang | Fokus | Lernziele |
|---|---|---|
| GL Lesen & Griffbrett | Notennamen, deutsche/internationale Namen, I. Lage, Töne auf 6./5. Saite | `not.violin.stammtoene`, `not.namen.deutsch.intl`, `gtr.saite6.natuerlich`, `gtr.saite5.natuerlich`, `gtr.notation.ilage` |
| TH Theorie | Intervalle, Dur-Tonleiter, Dreiklänge, Akkordsymbole | `int.alle.namen`, `skl.dur.bau`, `akk.drei.bau`, `akk.symbol.lesen` |
| GH Gehör | Tonika finden, Dur/Moll, Kontrastintervalle | `gh.tonika.finden`, `gh.akk.durmoll`, `gh.int.kontrast` |
| TE Technik | Wiedereinstieg mit langsamer Laststeigerung, offene Akkorde, Wechselschlag | `tech.gesund`, `gtr.akkord.offen.dur`, `tech.plek.wechsel.eine`, `tech.lh.genauigkeit` |
| FS Fingerstyle | PIMA, Grundarpeggien | `fs.pima.notation`, `fs.arpeggio.grund` |
| KR Kreativ | Ideenarchiv anlegen | `wks.idee.archiv` |

## E. Werkzeuge und ihre Module

| Nr. | Werkzeug (Brief Abschnitt 7) | Primäre Module | Weitere |
|---|---|---|---|
| 1 | Interaktives Griffbrett | 5, 6 | 7, 8, 10, 21, 27 |
| 2 | Akkordrechner | 10 | 11, 12 |
| 3 | Akkorddiagramm-Generator | 10 | 21, 27 |
| 4 | Skalen-Explorer | 8 | 6, 9, 24 |
| 5 | Quintenzirkel | 9 | 11, 12 |
| 6 | Intervalltrainer | 15 | 7 |
| 7 | Gehörlabor | 14, 16, 17 | 8 |
| 8 | Rhythmustrainer | 3 | 18, 23 |
| 9 | Metronom | 3, 19 | 20, 21, 23 |
| 10 | Progressionslabor | 13 | 11, 12, 24 |
| 11 | Notenleser | 22 | 2, 21, 27 |
| 12 | Blattspiel-Trainer | 23 | 22 |
| 13 | Kompositionsnotizbuch | 28 | 24, 25, 27 |
| 14 | Harmonische Analyse | 11, 12 | 13, 18, 26 |
| 15 | Fingerstyle-Übungsbibliothek | 21 | 27 |
| 16 | Glossar | alle | — |
| 17 | Repertoire-Archiv | 21 | 26, 28 |
| 18 | Übungsjournal | 19 | alle |

Zusätzlich aus diesem Curriculum abgeleitet: **Diktat-Werkzeug** und **Abspieler mit Verlangsamung** (Modul 18), **Kontrapunkt-Regelprüfung** (Modul 25), **Stimmführungs-Regelprüfung** (Modul 12).

## F. Hinweise für Phase 3 (Datenbank und Seed-Daten)

1. **Berechnet statt eingetippt:** Töne, Intervalle, Skalen, Akkordtypen, Voicings, Stufenakkorde aller Tonarten und Griffbrettpositionen für jede Stimmung werden aus wenigen Grunddefinitionen generiert und mit Tests gegen bekannte Werte geprüft (z. B. „H°7 = H D F As", „vi in Es-Dur = c-Moll").
2. **Lehrinhalte als Dateien:** Jede Lektion wird eine Markdown-Datei mit Frontmatter (ID, Stufe, Strang, Lernziele, Voraussetzungen, Werkzeuge). Dieses Dokument ist die Vorlage für diese Frontmatter.
3. **Lernziel-Graph als Daten:** Die Verweise `←` werden zu Zeilen in `prerequisites` (Typ hart/weich). Die hier verwendete Prüfung (keine Zyklen, keine undefinierten IDs, Stufenkonsistenz) wird als automatischer Test übernommen.
4. **Übungen als Generatoren:** Die meisten F- und H-Lernziele brauchen keine fest gespeicherten Fragen, sondern parametrisierte Generatoren (Tonart, Register, Umfang, Schwierigkeit); gespeichert werden Generator-Definitionen und die Versuche.

## G. Offene Punkte

1. Annahmen A1–A3 (Gitarre, Übungszeit, Mikrofon) bestätigen oder korrigieren.
2. Lektionstexte (Phase 9) werden in Reihenfolge der Stufen erstellt; Stufe I–II vollständig zuerst.
3. Repertoireliste mit gemeinfreien Werken je Stufe ist in diesem Dokument nur angedeutet und wird in Phase 9 ausgearbeitet.
