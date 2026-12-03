# ADR 0008: URL als Navigationszustand, kleiner Abfrage-Cache

*Status: angenommen · 30.11.2026*

## Kontext

Der dauerhafte Zustand liegt in SQLite; eine globale Zustandsbibliothek würde ihn doppelt führen.

## Entscheidung

Navigation in der URL; Daten über useQuery mit Bereichs-Schlagworten; lokaler React-State für Flüchtiges.

## Folgen

Wenig Code; falls nötig später TanStack Query als Ersatz.
