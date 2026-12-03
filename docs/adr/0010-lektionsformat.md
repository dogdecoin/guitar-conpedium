# ADR 0010: Lektionen als Markdown mit Direktiven

*Status: angenommen · 30.11.2026*

## Kontext

Inhalte sollen ohne Code bearbeitbar und prüfbar sein (Brief Abschnitt 8).

## Entscheidung

Eine Markdown-Datei pro Lektion, Pflichtblöcke als feste Überschriften, Musikbeispiele als Direktiven mit kleinem Notenformat; Prüfung beim Build. Umsetzung in Etappe 1.

## Folgen

Lektionsfehler fallen beim Build auf, nicht beim Lesen.
