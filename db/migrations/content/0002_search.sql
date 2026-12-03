-- Volltextsuche über Lektionen, Lernziele, Glossar und Lektionstexte (SOFTWARE_ARCHITECTURE 6).
-- unicode61 mit remove_diacritics: „Grundton" findet auch „Grundtönen" (ö → o).
CREATE VIRTUAL TABLE search_index USING fts5(
  kind UNINDEXED,      -- lesson | objective | glossary | module | block
  ref UNINDEXED,       -- Ziel-ID (Lektion, Lernziel, Begriff, Modul)
  title,
  body,
  tokenize = 'unicode61 remove_diacritics 2'
);
