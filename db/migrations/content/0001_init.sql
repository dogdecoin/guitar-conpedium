-- THE GUITAR COMPENDIUM — Inhaltsdatenbank (content.sqlite)
-- Schichten 1 (universelles Musikwissen) und 2 (Lehrinhalte).
-- Diese Datenbank wird bei jedem Inhalts-Release vollständig neu gebaut
-- (build-content-db.ts) und ist zur Laufzeit schreibgeschützt.
-- Persönlicher Fortschritt liegt in einer getrennten Datenbank (user.sqlite)
-- und verweist nur über stabile Text-IDs hierher.

PRAGMA foreign_keys = ON;

CREATE TABLE content_meta (
  key   TEXT PRIMARY KEY,
  value TEXT NOT NULL
) STRICT;

-- =====================================================================
-- SCHICHT 1: UNIVERSELLES MUSIKWISSEN (berechnet und getestet)
-- =====================================================================

-- Die 12 Tonhöhenklassen (pitch classes), 0 = C.
CREATE TABLE pitch_classes (
  pc INTEGER PRIMARY KEY CHECK (pc BETWEEN 0 AND 11)
) STRICT;

-- Geschriebene Tonnamen: 7 Stammtöne × Alterationen −2..+2 = 35 Schreibweisen.
CREATE TABLE notes (
  id           TEXT PRIMARY KEY,            -- internationale ASCII-ID: C, Cs, Db, Bbb, Fss …
  letter       TEXT NOT NULL CHECK (letter IN ('C','D','E','F','G','A','B')),
  letter_index INTEGER NOT NULL CHECK (letter_index BETWEEN 0 AND 6),
  accidental   INTEGER NOT NULL CHECK (accidental BETWEEN -2 AND 2),
  pc           INTEGER NOT NULL REFERENCES pitch_classes(pc),
  name_de      TEXT NOT NULL,               -- C, Cis, Des, H, B, Heses, Eis …
  name_intl    TEXT NOT NULL,               -- C, C♯, D♭, B, B♭, B𝄫, E♯ …
  UNIQUE (letter, accidental)
) STRICT;
CREATE INDEX idx_notes_pc ON notes(pc);

CREATE TABLE intervals (
  id          TEXT PRIMARY KEY,             -- P1, m2, M2, A4, d5, M9 …
  generic     INTEGER NOT NULL CHECK (generic BETWEEN 1 AND 15),
  quality     TEXT NOT NULL CHECK (quality IN ('d','m','M','P','A')),
  semitones   INTEGER NOT NULL CHECK (semitones BETWEEN 0 AND 25),
  short_de    TEXT NOT NULL,                -- r5, k3, ü4 …
  name_de     TEXT NOT NULL,                -- reine Quinte
  name_en     TEXT NOT NULL,                -- perfect fifth
  consonance  TEXT CHECK (consonance IN ('perfect','imperfect','dissonant','context')),
  inversion_id TEXT REFERENCES intervals(id) DEFERRABLE INITIALLY DEFERRED,
  is_compound INTEGER NOT NULL CHECK (is_compound IN (0,1)),
  UNIQUE (generic, quality)
) STRICT;
CREATE INDEX idx_intervals_semitones ON intervals(semitones);

CREATE TABLE scale_types (
  id          TEXT PRIMARY KEY,             -- major, natural_minor, dorian …
  name_de     TEXT NOT NULL,
  name_en     TEXT NOT NULL,
  family      TEXT NOT NULL CHECK (family IN ('diatonic','minor','mode','melodic_minor_mode',
                                              'harmonic_minor_mode','pentatonic','blues',
                                              'symmetric','chromatic','other')),
  parent_scale_id TEXT REFERENCES scale_types(id),  -- Modus von …
  mode_number INTEGER,                              -- 1..7 innerhalb des Elternsystems
  note_count  INTEGER NOT NULL,
  description_de TEXT NOT NULL,
  sort_order  INTEGER NOT NULL
) STRICT;

CREATE TABLE scale_type_degrees (
  scale_type_id TEXT NOT NULL REFERENCES scale_types(id),
  degree        INTEGER NOT NULL CHECK (degree >= 1),
  interval_id   TEXT NOT NULL REFERENCES intervals(id),
  PRIMARY KEY (scale_type_id, degree)
) STRICT;

CREATE TABLE chord_types (
  id           TEXT PRIMARY KEY,            -- maj, min, dim, maj7, 7, m7b5 …
  symbol       TEXT NOT NULL,               -- Anzeige-Suffix: "", "m", "°", "maj7" …
  alt_symbols  TEXT NOT NULL DEFAULT '',    -- Komma-getrennt: "-,min"
  name_de      TEXT NOT NULL,
  name_en      TEXT NOT NULL,
  category     TEXT NOT NULL CHECK (category IN ('triad','suspended','sixth','added',
                                                 'seventh','extended','altered')),
  description_de TEXT NOT NULL,
  sort_order   INTEGER NOT NULL
) STRICT;

CREATE TABLE chord_type_tones (
  chord_type_id TEXT NOT NULL REFERENCES chord_types(id),
  position      INTEGER NOT NULL,           -- 0 = Grundton
  interval_id   TEXT NOT NULL REFERENCES intervals(id),
  role          TEXT NOT NULL CHECK (role IN ('root','third','fifth','seventh','sixth',
                                              'suspension','extension','alteration')),
  omissible     INTEGER NOT NULL DEFAULT 0 CHECK (omissible IN (0,1)),
  PRIMARY KEY (chord_type_id, position)
) STRICT;

CREATE TABLE keys (
  id             TEXT PRIMARY KEY,          -- C-major, a-minor, Fs-major …
  tonic_note_id  TEXT NOT NULL REFERENCES notes(id),
  mode           TEXT NOT NULL CHECK (mode IN ('major','minor')),
  name_de        TEXT NOT NULL,             -- C-Dur, a-Moll, Fis-Dur
  name_intl      TEXT NOT NULL,             -- C major, A minor
  fifths         INTEGER NOT NULL CHECK (fifths BETWEEN -7 AND 7),  -- +Kreuze / −Bs
  relative_key_id TEXT REFERENCES keys(id) DEFERRABLE INITIALLY DEFERRED,  -- Paralleltonart
  variant_key_id  TEXT REFERENCES keys(id) DEFERRABLE INITIALLY DEFERRED,  -- Variante (gleicher Grundton)
  UNIQUE (tonic_note_id, mode)
) STRICT;

CREATE TABLE key_signature_accidentals (
  key_id    TEXT NOT NULL REFERENCES keys(id),
  position  INTEGER NOT NULL CHECK (position BETWEEN 1 AND 7),
  note_id   TEXT NOT NULL REFERENCES notes(id),
  PRIMARY KEY (key_id, position)
) STRICT;

CREATE TABLE harmonic_functions (
  id          TEXT PRIMARY KEY,             -- T, S, D, Tp, Sp, Dp, Tg, Dv, t, s, tP, sP, dP …
  group_id    TEXT NOT NULL CHECK (group_id IN ('T','S','D')),
  name_de     TEXT NOT NULL,
  name_en     TEXT NOT NULL,
  description_de TEXT NOT NULL
) STRICT;

-- Leitereigene Akkorde je Tonart und Skala (Dur, natürliches/harmonisches/melodisches Moll).
CREATE TABLE diatonic_chords (
  key_id         TEXT NOT NULL REFERENCES keys(id),
  scale_type_id  TEXT NOT NULL REFERENCES scale_types(id),
  degree         INTEGER NOT NULL CHECK (degree BETWEEN 1 AND 7),
  size           INTEGER NOT NULL CHECK (size IN (3,4)),       -- Dreiklang / Septakkord
  root_note_id   TEXT NOT NULL REFERENCES notes(id),
  chord_type_id  TEXT NOT NULL REFERENCES chord_types(id),
  roman          TEXT NOT NULL,                                -- vi, V7, viiø7 …
  function_id    TEXT REFERENCES harmonic_functions(id),       -- nur für gebräuchliche Stufen
  PRIMARY KEY (key_id, scale_type_id, degree, size)
) STRICT;

CREATE TABLE tunings (
  id          TEXT PRIMARY KEY,             -- standard, drop_d, dadgad …
  name_de     TEXT NOT NULL,
  name_en     TEXT NOT NULL,
  description_de TEXT NOT NULL,
  sort_order  INTEGER NOT NULL
) STRICT;

CREATE TABLE tuning_strings (
  tuning_id  TEXT NOT NULL REFERENCES tunings(id),
  string_no  INTEGER NOT NULL CHECK (string_no BETWEEN 1 AND 6),  -- 1 = höchste Saite
  note_id    TEXT NOT NULL REFERENCES notes(id),
  octave     INTEGER NOT NULL,              -- wissenschaftliche Oktave (E2 = tiefe E-Saite)
  midi       INTEGER NOT NULL CHECK (midi BETWEEN 0 AND 127),
  PRIMARY KEY (tuning_id, string_no)
) STRICT;

-- Jede Griffbrettstelle je Stimmung (Bund 0–22), klingende Tonhöhe als MIDI-Nummer.
CREATE TABLE fretboard_positions (
  tuning_id  TEXT NOT NULL REFERENCES tunings(id),
  string_no  INTEGER NOT NULL CHECK (string_no BETWEEN 1 AND 6),
  fret       INTEGER NOT NULL CHECK (fret BETWEEN 0 AND 22),
  midi       INTEGER NOT NULL CHECK (midi BETWEEN 0 AND 127),
  pc         INTEGER NOT NULL REFERENCES pitch_classes(pc),
  PRIMARY KEY (tuning_id, string_no, fret),
  FOREIGN KEY (tuning_id, string_no) REFERENCES tuning_strings(tuning_id, string_no)
) STRICT;
CREATE INDEX idx_fretboard_pc ON fretboard_positions(tuning_id, pc);
CREATE INDEX idx_fretboard_midi ON fretboard_positions(tuning_id, midi);

-- Griffbilder. Feste Griffe (offene Akkorde) haben absolute Bünde;
-- verschiebbare Formen haben Bünde relativ zum Grundton-Bund (root_string_no).
CREATE TABLE chord_voicings (
  id             TEXT PRIMARY KEY,
  tuning_id      TEXT NOT NULL REFERENCES tunings(id),
  chord_type_id  TEXT NOT NULL REFERENCES chord_types(id),
  root_note_id   TEXT REFERENCES notes(id),        -- NULL bei verschiebbaren Formen
  movable        INTEGER NOT NULL CHECK (movable IN (0,1)),
  root_string_no INTEGER CHECK (root_string_no BETWEEN 1 AND 6),
  frets          TEXT NOT NULL,                    -- Saite 6→1, 'x' = nicht gespielt, z. B. "x32010" bzw. "0,2,2,1,0,0" relativ
  fingers        TEXT,                             -- Saite 6→1, 0 = leer, T = Daumen, '-' = nicht gespielt
  barre_fret     INTEGER,
  family         TEXT NOT NULL CHECK (family IN ('open','barre_e','barre_a','shell','drop2',
                                                 'drop3','triad','other')),
  inversion      INTEGER NOT NULL DEFAULT 0 CHECK (inversion BETWEEN 0 AND 3),
  name_de        TEXT NOT NULL,
  notes_de       TEXT NOT NULL DEFAULT '',
  CHECK ((movable = 1 AND root_note_id IS NULL AND root_string_no IS NOT NULL)
      OR (movable = 0 AND root_note_id IS NOT NULL))
) STRICT;
CREATE INDEX idx_voicings_type ON chord_voicings(chord_type_id);

CREATE TABLE note_values (
  id          TEXT PRIMARY KEY,             -- whole, half, quarter, eighth, dotted_quarter, eighth_triplet …
  name_de     TEXT NOT NULL,
  name_en     TEXT NOT NULL,
  num         INTEGER NOT NULL,             -- Dauer als Bruch einer ganzen Note: num/den
  den         INTEGER NOT NULL,
  dots        INTEGER NOT NULL DEFAULT 0,
  tuplet      TEXT,                         -- '3:2' für Triolen
  takadimi    TEXT,                         -- Silben für eine Zählzeit, falls zutreffend
  sort_order  INTEGER NOT NULL
) STRICT;

CREATE TABLE time_signatures (
  id          TEXT PRIMARY KEY,             -- '4/4', '6/8' …
  numerator   INTEGER NOT NULL,
  denominator INTEGER NOT NULL CHECK (denominator IN (1,2,4,8,16)),
  meter_type  TEXT NOT NULL CHECK (meter_type IN ('simple','compound','asymmetric')),
  beats       INTEGER NOT NULL,             -- Zählzeiten pro Takt
  beat_unit_id TEXT NOT NULL REFERENCES note_values(id),
  grouping    TEXT NOT NULL,                -- in Unterteilungseinheiten, z. B. '3+3' oder '2+2+3'
  description_de TEXT NOT NULL
) STRICT;

CREATE TABLE chord_progressions (
  id          TEXT PRIMARY KEY,
  name_de     TEXT NOT NULL,
  name_en     TEXT NOT NULL,
  mode        TEXT NOT NULL CHECK (mode IN ('major','minor')),
  category    TEXT NOT NULL CHECK (category IN ('cadence','progression','sequence','turnaround','form')),
  description_de TEXT NOT NULL,
  sort_order  INTEGER NOT NULL
) STRICT;

CREATE TABLE chord_progression_steps (
  progression_id TEXT NOT NULL REFERENCES chord_progressions(id),
  position       INTEGER NOT NULL,
  roman          TEXT NOT NULL,             -- Anzeige, z. B. '♭VII', 'V7/V', 'iv6'
  degree         INTEGER NOT NULL CHECK (degree BETWEEN 1 AND 7),
  alteration     INTEGER NOT NULL DEFAULT 0 CHECK (alteration BETWEEN -1 AND 1),  -- Grundton relativ zur Durtonleiter der Tonika bzw. Molltonleiter
  chord_type_id  TEXT NOT NULL REFERENCES chord_types(id),
  inversion      INTEGER NOT NULL DEFAULT 0 CHECK (inversion BETWEEN 0 AND 3),
  bars           REAL NOT NULL DEFAULT 1,
  function_id    TEXT REFERENCES harmonic_functions(id),
  PRIMARY KEY (progression_id, position)
) STRICT;

CREATE TABLE musical_forms (
  id          TEXT PRIMARY KEY,
  name_de     TEXT NOT NULL,
  name_en     TEXT NOT NULL,
  scheme      TEXT NOT NULL,                -- z. B. '||: A :||: B A′ :||'
  typical_bars TEXT,
  era_context TEXT NOT NULL,
  description_de TEXT NOT NULL,
  sort_order  INTEGER NOT NULL
) STRICT;

-- =====================================================================
-- SCHICHT 2: LEHRINHALTE (redaktionell, versioniert)
-- =====================================================================

CREATE TABLE stages (
  id       INTEGER PRIMARY KEY CHECK (id BETWEEN 1 AND 7),
  roman    TEXT NOT NULL UNIQUE,
  name_de  TEXT NOT NULL,
  description_de TEXT NOT NULL
) STRICT;

CREATE TABLE strands (
  id      TEXT PRIMARY KEY,                 -- TH, GL, GH, TE, FS, KR, GE
  name_de TEXT NOT NULL,
  name_en TEXT NOT NULL
) STRICT;

CREATE TABLE objective_types (
  id      TEXT PRIMARY KEY,                 -- K, F, H, S, A, G
  name_de TEXT NOT NULL,
  measured_by_de TEXT NOT NULL,
  uses_fsrs INTEGER NOT NULL CHECK (uses_fsrs IN (0,1))
) STRICT;

CREATE TABLE disciplines (
  id         TEXT PRIMARY KEY,              -- D1..D9
  roman      TEXT NOT NULL UNIQUE,
  title_de   TEXT NOT NULL,
  goal_de    TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL
) STRICT;

CREATE TABLE modules (
  id            TEXT PRIMARY KEY,           -- M01..M35
  discipline_id TEXT NOT NULL REFERENCES disciplines(id),
  number        INTEGER NOT NULL UNIQUE,
  title_de      TEXT NOT NULL,
  title_en      TEXT,
  meta_de       TEXT NOT NULL DEFAULT '',   -- Strang/Stufe/Werkzeuge-Zeile aus dem Curriculum
  references_de TEXT NOT NULL DEFAULT '',
  intro_de      TEXT NOT NULL DEFAULT '',
  sort_order    INTEGER NOT NULL
) STRICT;
CREATE INDEX idx_modules_discipline ON modules(discipline_id);

CREATE TABLE lessons (
  id         TEXT PRIMARY KEY,              -- M10.L03
  module_id  TEXT NOT NULL REFERENCES modules(id),
  number     INTEGER NOT NULL,
  title_de   TEXT NOT NULL,
  stage_id   INTEGER NOT NULL REFERENCES stages(id),
  stage_max_id INTEGER REFERENCES stages(id),   -- wiederkehrende Lektionen, z. B. I–V
  strands    TEXT NOT NULL,                 -- 'TH' oder 'TE/TH'
  tools_de   TEXT NOT NULL DEFAULT '',
  content_version INTEGER NOT NULL DEFAULT 1,
  sort_order INTEGER NOT NULL,
  UNIQUE (module_id, number)
) STRICT;
CREATE INDEX idx_lessons_module ON lessons(module_id);
CREATE INDEX idx_lessons_stage ON lessons(stage_id);

CREATE TABLE learning_objectives (
  id          TEXT PRIMARY KEY,             -- semantisch und stabil: akk.sept.bauen
  lesson_id   TEXT NOT NULL REFERENCES lessons(id),
  type_id     TEXT NOT NULL REFERENCES objective_types(id),
  strand_id   TEXT NOT NULL REFERENCES strands(id),
  stage_id    INTEGER NOT NULL REFERENCES stages(id),
  text_de     TEXT NOT NULL,
  optional_track TEXT,                      -- z. B. 'electric' für den E-Gitarren-Zusatzstrang
  sort_order  INTEGER NOT NULL
) STRICT;
CREATE INDEX idx_objectives_lesson ON learning_objectives(lesson_id);
CREATE INDEX idx_objectives_stage_strand ON learning_objectives(stage_id, strand_id);

CREATE TABLE objective_prerequisites (
  objective_id    TEXT NOT NULL REFERENCES learning_objectives(id),
  requires_id     TEXT NOT NULL REFERENCES learning_objectives(id),
  strength        TEXT NOT NULL CHECK (strength IN ('hard','soft')),
  min_mastery     REAL NOT NULL DEFAULT 0.8 CHECK (min_mastery BETWEEN 0 AND 1),
  PRIMARY KEY (objective_id, requires_id),
  CHECK (objective_id <> requires_id)
) STRICT;
CREATE INDEX idx_prereq_requires ON objective_prerequisites(requires_id);

-- Weitere Beziehungen zwischen Lernzielen, z. B. Konzept → zugehörige Fertigkeit.
CREATE TABLE objective_relations (
  from_id  TEXT NOT NULL REFERENCES learning_objectives(id),
  to_id    TEXT NOT NULL REFERENCES learning_objectives(id),
  relation TEXT NOT NULL CHECK (relation IN ('applies','hears','plays','related')),
  PRIMARY KEY (from_id, to_id, relation)
) STRICT;

-- Inhaltsblöcke einer Lektion (Pädagogisches Rahmenwerk 3.1). Texte entstehen in Phase 9.
CREATE TABLE content_blocks (
  id         INTEGER PRIMARY KEY,
  lesson_id  TEXT NOT NULL REFERENCES lessons(id),
  position   INTEGER NOT NULL,
  kind       TEXT NOT NULL CHECK (kind IN ('definition','explanation','theory','notation',
              'guitar_example','application','common_mistakes','exercise','assessment',
              'references','retrieval_prompt','listening','history_note','worked_example',
              'faded_example','aside')),
  body_md    TEXT NOT NULL,
  payload_json TEXT,                        -- Notation, Griffbilder, Audio-Parameter
  UNIQUE (lesson_id, position)
) STRICT;

-- Glossar = Begriffs-/Konzeptkatalog (concepts). Siehe DATABASE_SCHEMA.md, Entscheidung DB-4.
CREATE TABLE glossary_terms (
  id          TEXT PRIMARY KEY,
  term_de     TEXT NOT NULL,
  term_en     TEXT,
  definition_de TEXT NOT NULL,
  discipline_id TEXT REFERENCES disciplines(id),
  lesson_id   TEXT REFERENCES lessons(id),  -- Lektion, in der der Begriff eingeführt wird
  sort_key    TEXT NOT NULL
) STRICT;
CREATE INDEX idx_glossary_sort ON glossary_terms(sort_key);

CREATE TABLE concept_relations (
  from_term_id TEXT NOT NULL REFERENCES glossary_terms(id),
  to_term_id   TEXT NOT NULL REFERENCES glossary_terms(id),
  relation     TEXT NOT NULL CHECK (relation IN ('is_a','part_of','see_also','contrast','prerequisite')),
  PRIMARY KEY (from_term_id, to_term_id, relation)
) STRICT;

CREATE TABLE references_bib (
  id         TEXT PRIMARY KEY,              -- ericsson1993
  category   TEXT NOT NULL,
  citation   TEXT NOT NULL,                 -- vollständige Literaturangabe (Markdown)
  year       INTEGER,
  verified   INTEGER NOT NULL CHECK (verified IN (0,1)),  -- 1 = online gegengeprüft (✔)
  url        TEXT,
  sort_key   TEXT NOT NULL
) STRICT;

CREATE TABLE lesson_references (
  lesson_id    TEXT NOT NULL REFERENCES lessons(id),
  reference_id TEXT NOT NULL REFERENCES references_bib(id),
  locator      TEXT,                        -- Kapitel/Seite
  PRIMARY KEY (lesson_id, reference_id)
) STRICT;

CREATE TABLE tools (
  id         TEXT PRIMARY KEY,
  number     INTEGER,                       -- Nummer aus Brief Abschnitt 7 (NULL = abgeleitet)
  name_de    TEXT NOT NULL,
  description_de TEXT NOT NULL
) STRICT;

CREATE TABLE tool_modules (
  tool_id   TEXT NOT NULL REFERENCES tools(id),
  module_id TEXT NOT NULL REFERENCES modules(id),
  primary_use INTEGER NOT NULL CHECK (primary_use IN (0,1)),
  PRIMARY KEY (tool_id, module_id)
) STRICT;

-- Übungsdefinitionen. Meist Generatoren mit Parametern (Rahmenwerk 4.2).
CREATE TABLE exercises (
  id            TEXT PRIMARY KEY,
  objective_id  TEXT NOT NULL REFERENCES learning_objectives(id),
  format        TEXT NOT NULL CHECK (format IN ('choice','input_text','fretboard_click',
                 'fretboard_name','staff_input','staff_name','rhythm_tap','ear_identify',
                 'ear_dictation','play_tempo_ladder','play_mic_check','analysis','workshop',
                 'self_rubric')),
  generator     TEXT,                       -- Generator-Schlüssel; NULL = feste Fragen
  params_json   TEXT NOT NULL DEFAULT '{}',
  title_de      TEXT NOT NULL,
  instructions_de TEXT NOT NULL,
  difficulty    INTEGER NOT NULL DEFAULT 1 CHECK (difficulty BETWEEN 1 AND 5),
  time_target_ms INTEGER,
  is_review_item INTEGER NOT NULL DEFAULT 1 CHECK (is_review_item IN (0,1))
) STRICT;
CREATE INDEX idx_exercises_objective ON exercises(objective_id);

CREATE TABLE exercise_questions (
  id            TEXT PRIMARY KEY,
  exercise_id   TEXT NOT NULL REFERENCES exercises(id),
  position      INTEGER NOT NULL,
  prompt_de     TEXT NOT NULL,
  payload_json  TEXT,
  answer_json   TEXT NOT NULL,
  explanation_de TEXT,
  UNIQUE (exercise_id, position)
) STRICT;

CREATE TABLE rubrics (
  id         TEXT PRIMARY KEY,
  title_de   TEXT NOT NULL
) STRICT;

CREATE TABLE rubric_criteria (
  rubric_id  TEXT NOT NULL REFERENCES rubrics(id),
  position   INTEGER NOT NULL,
  text_de    TEXT NOT NULL,
  PRIMARY KEY (rubric_id, position)
) STRICT;

CREATE TABLE exercise_rubrics (
  exercise_id TEXT NOT NULL REFERENCES exercises(id),
  rubric_id   TEXT NOT NULL REFERENCES rubrics(id),
  PRIMARY KEY (exercise_id, rubric_id)
) STRICT;

CREATE TABLE assessments (
  id          TEXT PRIMARY KEY,
  kind        TEXT NOT NULL CHECK (kind IN ('diagnostic_block','milestone','lesson_test','module_test')),
  title_de    TEXT NOT NULL,
  stage_id    INTEGER REFERENCES stages(id),
  lesson_id   TEXT REFERENCES lessons(id),
  duration_min INTEGER,
  format_de   TEXT NOT NULL DEFAULT '',
  description_de TEXT NOT NULL DEFAULT '',
  sort_order  INTEGER NOT NULL
) STRICT;

-- Diagnostik: geordnete Ankerleiter je Block.
CREATE TABLE assessment_objectives (
  assessment_id TEXT NOT NULL REFERENCES assessments(id),
  position      INTEGER NOT NULL,
  objective_id  TEXT NOT NULL REFERENCES learning_objectives(id),
  PRIMARY KEY (assessment_id, position)
) STRICT;

-- Startwerte für Parameter der Lern-Engine (Rahmenwerk 13). Die Nutzerdatenbank überschreibt.
CREATE TABLE default_settings (
  key        TEXT PRIMARY KEY,
  value_json TEXT NOT NULL,
  description_de TEXT NOT NULL
) STRICT;
