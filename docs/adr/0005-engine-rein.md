# ADR 0005: Lern-Engine als reine Funktionen

*Status: angenommen · 30.11.2026*

## Kontext

Planer, FSRS-Ableitung, Beherrschung und Generatoren müssen exakt testbar und reproduzierbar sein.

## Entscheidung

app/src/engine enthält nur Funktionen ohne React und ohne Datenbank; Zufall über einen übergebenen Seed. Die Schichtenregel (scripts/check-layers.ts) erzwingt das.

## Folgen

Fehlerberichte sind reproduzierbar; Engine kann im Worker und in Tests laufen.
