# ADR 0004: Typisierte Repository-API, kein ORM

*Status: angenommen · 30.11.2026*

## Kontext

Die Oberfläche soll nicht von SQL-Details abhängen, und ein späterer Wechsel auf einen lokalen Server soll möglich bleiben.

## Entscheidung

Die Oberfläche ruft benannte Methoden (DataApi) über postMessage auf. SQL steht nur in Repository-Modulen, die gegen eine kleine Schnittstelle SqlDb geschrieben sind. Dieselben Module laufen im Worker (SQLite-WASM) und in Tests (node:sqlite).

## Folgen

Abfragen sind in Node testbar. Schreibmethoden melden betroffene Bereiche für die Cache-Invalidierung.
