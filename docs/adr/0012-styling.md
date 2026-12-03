# ADR 0012: CSS Modules mit Design-Tokens, lokale Schriften

*Status: angenommen · 30.11.2026*

## Kontext

Eigenständige Buchtypografie, keine Laufzeitkosten, keine Abfragen bei Schriftdiensten.

## Entscheidung

Tokens als CSS-Variablen (styles/tokens.css), Komponenten in CSS Modules, Schriften EB Garamond und Source Sans 3 aus Fontsource (nur lateinische Zeichensätze), Abendmodus über Variablen.

## Folgen

Design-System gilt überall; Abendmodus ohne Sonderfälle in Komponenten.
