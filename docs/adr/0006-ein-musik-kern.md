# ADR 0006: Ein Musik-Kern für Build und App

*Status: angenommen · 30.11.2026*

## Kontext

Musikalische Fakten dürfen nicht an zwei Stellen unterschiedlich berechnet werden (Brief Regeln 4, 5, 14).

## Entscheidung

db/src/music ist die einzige Quelle für Töne, Intervalle, Skalen, Akkorde und Griffbrett; die App importiert dieselben Dateien.

## Folgen

Tests des Kerns sichern Inhalte und App gleichzeitig ab.
