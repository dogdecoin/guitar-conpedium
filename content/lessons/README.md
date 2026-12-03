# Lektionstexte

Jede Lektion ist eine Markdown-Datei unter `content/lessons/<Modul>/`. Beim Bau von `content.sqlite` wird jede Datei geprüft; ein Fehler bricht den Bau ab (`db/src/seed/lessons.ts`, Tests in `db/tests/lessons.test.ts`).

## Kopf

```
---
lektion: M10.L08
quellen:
  - kostka2018
  - gotham: Kapitel „Seventh Chords"
---
```

`quellen` nennt IDs aus dem Literaturverzeichnis (`references_bib`, aus RESEARCH_REPORT.md). Nach dem Doppelpunkt optional eine Fundstelle. Seitenzahlen nur, wenn sie am Buch geprüft sind.

## Abschnitte

Pflicht, in dieser Reihenfolge: `## Definition`, `## Erklärung`, `## Theorie`, `## Notation`, `## Gitarre`, `## Anwendung`, `## Typische Fehler`, `## Übungen`, `## Kurztest`, `## Literatur`.

Wahlweise dazwischen: `## Abrufen`, `## Hören`, `## Geschichte`, `## Ausgearbeitetes Beispiel`, `## Ergänzendes Beispiel`, `## Randnotiz`.

## Verweise

`[Text](/glossar/<begriff>)`, `[Text](/lektion/M10.L02)`, `[Text](/lernziel/akk.drei.bau)`. Ziele, die es nicht gibt, sind ein Fehler.

## Direktiven

| Direktive | Wirkung |
|---|---|
| `:::noten{takt=4/4 tab=ja}` … `:::` | Notenzeile im oktavierenden Violinschlüssel; Format siehe `db/src/music/notation.ts`. Mit `tab=ja` wird geprüft, ob alles greifbar ist. |
| `:::griffbild{griff=open_E7}` | Akkorddiagramm aus `VOICINGS`; verschiebbare Griffe brauchen `grundton=H`. |
| `:::griffbrett{grundton=G akkord=7 bereich=0-5}` | Griffbrett mit allen Akkord- oder Skalentönen (`skala=…`); `beschriftung=stufe` zeigt 1, 3, ♭7 statt Tonnamen. |
| `:::uebung{id=ex.akk.sept.buchstabieren}` | Verweis auf eine Übung aus `data/exercises.ts`. |
| `:::loesung` … `:::` | Aufklappbare Lösung. |

Tonnamen sind deutsch (C D E F G A H, B = B♭, Fis, Es, Heses). Für die Musterlektion prüft ein Test jede Buchstabierung der Form „Symbol = Töne" gegen die Musik-Engine.
