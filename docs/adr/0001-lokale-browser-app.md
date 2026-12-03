# ADR 0001: Lokale Browser-App ohne Server

*Status: angenommen · 30.11.2026*

## Kontext

Der Brief verlangt eine private, dauerhafte Arbeitsumgebung ohne Konten, Abos und unnötige Dienste, Desktop zuerst, auf Tablet nutzbar. Varianten: Browser-App mit SQLite-WASM, lokaler Node-Server, statische App mit IndexedDB, Desktop-Programm (SOFTWARE_ARCHITECTURE 2).

## Entscheidung

Installierbare Browser-App (PWA) ohne Server. Vom Lernenden am 30.11.2026 bestätigt.

## Folgen

Läuft auf Desktop und Tablet ohne laufenden Rechner. Daten liegen im Browserspeicher der jeweiligen Adresse; daher dreistufige Sicherung (ADR 0007). Keine Synchronisierung zwischen Geräten in Version 1.
