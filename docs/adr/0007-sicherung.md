# ADR 0007: Dreistufige Sicherung

*Status: angenommen · 30.11.2026*

## Kontext

Der Browser kann OPFS-Speicher räumen; die App selbst könnte verloren gehen (Brief Regeln 10, 11).

## Entscheidung

1) Interne Sicherung per VACUUM INTO: täglich beim Start, vor Migrationen, vor Wiederherstellungen; die letzten zehn bleiben. 2) Sicherung als Datei auf Knopfdruck, Erinnerung nach sieben Tagen. 3) Lesbarer JSON-Export. Wiederherstellung sichert vorher, prüft integrity_check und Schema-Version, migriert falls nötig und meldet verwaiste Verweise.

## Folgen

Datenverlust erfordert den Verlust von Browserspeicher und Datei gleichzeitig.
