# ADR 0003: Nur ein Fenster gleichzeitig

*Status: angenommen · 30.11.2026*

## Kontext

opfs-sahpool erlaubt keine gleichzeitigen Verbindungen aus mehreren Tabs.

## Entscheidung

Web Lock „compendium-db“. Ein zweiter Tab zeigt einen Hinweis mit „Hierhin wechseln“; der erste schließt dann über einen BroadcastChannel die Datenbank (pauseVfs) und gibt die Sperre frei.

## Folgen

Kein Datenverlust durch parallele Schreibzugriffe; geringe Einschränkung im Alltag.
