# ADR 0002: SQLite-WASM im Worker mit opfs-sahpool

*Status: angenommen · 30.11.2026*

## Kontext

Das relationale Schema aus Phase 3 soll unverändert laufen. OPFS ist nur in Workern nutzbar; das VFS „opfs“ braucht COOP/COEP-Header, „opfs-sahpool“ nicht (sqlite.org/wasm, persistence.md).

## Entscheidung

Offizielles Paket @sqlite.org/sqlite-wasm in einem eigenen Daten-Worker, VFS opfs-sahpool im Verzeichnis „.compendium“. content.sqlite wird in den Pool importiert und per ATTACH (nur lesend) an user.sqlite gehängt.

## Folgen

Jeder statische Host genügt. Nur eine Verbindung pro Herkunft (ADR 0003). Pool-Kapazität 40 Dateien (zwei Datenbanken, Journale, zehn Sicherungen).
