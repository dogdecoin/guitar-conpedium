-- THE GUITAR COMPENDIUM — Nutzerdatenbank (user.sqlite)
-- Schicht 3: persönlicher Lernstand und persönlicher Arbeitsbereich.
-- Diese Datenbank wird NIE neu gebaut, nur migriert. Vor jeder Migration
-- legt die Anwendung eine Sicherung an (Tabelle backups, Brief Regel 11).
-- Verweise auf Lehrinhalte (objective_id, lesson_id, exercise_id …) sind
-- stabile Text-IDs aus content.sqlite. Sie sind bewusst KEINE Fremdschlüssel,
-- weil die Inhaltsdatenbank getrennt ausgeliefert wird; die Anwendung prüft
-- sie beim Start (Waisenprüfung, siehe DATABASE_SCHEMA.md Abschnitt 6).

PRAGMA foreign_keys = ON;

CREATE TABLE schema_migrations (
  version    INTEGER PRIMARY KEY,
  name       TEXT NOT NULL,
  applied_at TEXT NOT NULL                     -- ISO 8601
) STRICT;

CREATE TABLE backups (
  id          INTEGER PRIMARY KEY,
  created_at  TEXT NOT NULL,
  reason      TEXT NOT NULL CHECK (reason IN ('manual','pre_migration','scheduled','pre_restore')),
  schema_version INTEGER NOT NULL,
  content_version TEXT,
  location    TEXT NOT NULL,                   -- Dateiname/Handle der Exportdatei
  size_bytes  INTEGER
) STRICT;

-- ---------------------------------------------------------------------
-- Profil und Einstellungen
-- ---------------------------------------------------------------------

CREATE TABLE user_profile (
  id              INTEGER PRIMARY KEY CHECK (id = 1),   -- genau eine Zeile
  display_name    TEXT,
  note_naming     TEXT NOT NULL DEFAULT 'de' CHECK (note_naming IN ('de','intl')),
  instruments     TEXT NOT NULL DEFAULT 'steelstring,classical',  -- Annahme A1
  electric_track  INTEGER NOT NULL DEFAULT 0 CHECK (electric_track IN (0,1)),
  microphone_enabled INTEGER NOT NULL DEFAULT 0 CHECK (microphone_enabled IN (0,1)),  -- Annahme A3
  daily_minutes   INTEGER NOT NULL DEFAULT 45 CHECK (daily_minutes BETWEEN 5 AND 480), -- Annahme A2
  practice_days_per_week INTEGER NOT NULL DEFAULT 6 CHECK (practice_days_per_week BETWEEN 1 AND 7),
  reentry_started_at TEXT,                    -- Beginn des Wiedereinstiegs (Rahmenwerk 11)
  created_at      TEXT NOT NULL,
  updated_at      TEXT NOT NULL
) STRICT;

CREATE TABLE app_settings (
  key        TEXT PRIMARY KEY,                -- überschreibt content.default_settings
  value_json TEXT NOT NULL,
  updated_at TEXT NOT NULL
) STRICT;

CREATE TABLE learning_goals (
  id          INTEGER PRIMARY KEY,
  title       TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  target_date TEXT,
  status      TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','achieved','dropped')),
  created_at  TEXT NOT NULL,
  updated_at  TEXT NOT NULL
) STRICT;

CREATE TABLE learning_goal_objectives (
  goal_id      INTEGER NOT NULL REFERENCES learning_goals(id) ON DELETE CASCADE,
  objective_id TEXT NOT NULL,
  PRIMARY KEY (goal_id, objective_id)
) STRICT;

-- ---------------------------------------------------------------------
-- Lernstand
-- ---------------------------------------------------------------------

-- Aktueller Zustand je Lernziel (Rahmenwerk 6.1). Wird aus Versuchen abgeleitet,
-- aber gespeichert, damit Tagesplanung ohne Neuberechnung funktioniert.
CREATE TABLE mastery_records (
  objective_id   TEXT PRIMARY KEY,
  status         TEXT NOT NULL CHECK (status IN ('unknown','reactivatable','in_progress',
                                                 'mastered','endangered')),
  mastery        REAL NOT NULL DEFAULT 0 CHECK (mastery BETWEEN 0 AND 1),
  provisional    INTEGER NOT NULL DEFAULT 0 CHECK (provisional IN (0,1)),  -- aus Diagnose übernommen
  criterion_met_at TEXT,                       -- erstes Erfüllen des Beherrschungskriteriums
  criterion_days  INTEGER NOT NULL DEFAULT 0,  -- Anzahl Tage mit erfülltem Kriterium
  last_assessed_at TEXT,
  source         TEXT NOT NULL CHECK (source IN ('diagnostic','lesson','review','manual_override','practice')),
  updated_at     TEXT NOT NULL
) STRICT;
CREATE INDEX idx_mastery_status ON mastery_records(status);

-- FSRS-Items (Rahmenwerk 6.2).
CREATE TABLE review_items (
  id            INTEGER PRIMARY KEY,
  objective_id  TEXT NOT NULL,
  exercise_id   TEXT NOT NULL,
  scope_json    TEXT NOT NULL DEFAULT '{}',    -- eingeschränkter Generatorbereich, z. B. {"string":5}
  state         TEXT NOT NULL CHECK (state IN ('new','learning','review','relearning')),
  stability     REAL,
  difficulty    REAL,
  due_at        TEXT NOT NULL,
  last_review_at TEXT,
  reps          INTEGER NOT NULL DEFAULT 0,
  lapses        INTEGER NOT NULL DEFAULT 0,
  suspended     INTEGER NOT NULL DEFAULT 0 CHECK (suspended IN (0,1)),
  created_at    TEXT NOT NULL,
  UNIQUE (exercise_id, scope_json)
) STRICT;
CREATE INDEX idx_review_due ON review_items(suspended, due_at);
CREATE INDEX idx_review_objective ON review_items(objective_id);

-- Planungsansicht: das Brief-Entity review_schedule als View über review_items.
CREATE VIEW review_schedule AS
  SELECT id AS review_item_id, objective_id, exercise_id, due_at, state, stability
  FROM review_items WHERE suspended = 0;

CREATE TABLE review_log (
  id             INTEGER PRIMARY KEY,
  review_item_id INTEGER NOT NULL REFERENCES review_items(id) ON DELETE CASCADE,
  attempt_id     INTEGER REFERENCES exercise_attempts(id),
  rating         INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 4),   -- 1 Again … 4 Easy (abgeleitet)
  state_before   TEXT NOT NULL,
  stability_before REAL,
  difficulty_before REAL,
  elapsed_days   REAL,
  scheduled_days REAL,
  reviewed_at    TEXT NOT NULL
) STRICT;
CREATE INDEX idx_review_log_item ON review_log(review_item_id, reviewed_at);

-- Übungssitzungen (Brief: learning_sessions).
CREATE TABLE learning_sessions (
  id           INTEGER PRIMARY KEY,
  started_at   TEXT NOT NULL,
  ended_at     TEXT,
  planned_minutes INTEGER,
  plan_json    TEXT,                           -- erzeugter Tagesplan mit Begründungen
  kind         TEXT NOT NULL DEFAULT 'daily' CHECK (kind IN ('daily','free','diagnostic','review_only'))
) STRICT;
CREATE INDEX idx_sessions_started ON learning_sessions(started_at);

-- Jeder einzelne Versuch (Brief: exercise_attempts). Grundlage aller Auswertungen.
CREATE TABLE exercise_attempts (
  id            INTEGER PRIMARY KEY,
  session_id    INTEGER REFERENCES learning_sessions(id) ON DELETE SET NULL,
  exercise_id   TEXT NOT NULL,
  objective_id  TEXT NOT NULL,
  question_id   TEXT,                          -- bei festen Fragen
  item_json     TEXT NOT NULL,                 -- erzeugte Aufgabe (Generator-Ausgabe)
  expected_json TEXT NOT NULL,
  given_json    TEXT,
  correct       INTEGER CHECK (correct IN (0,1)),   -- NULL bei Selbstbewertung ohne richtig/falsch
  score         REAL CHECK (score BETWEEN 0 AND 1),
  response_ms   INTEGER CHECK (response_ms >= 0),
  attempt_no    INTEGER NOT NULL DEFAULT 1,    -- 2 = zweiter Versuch derselben Aufgabe
  context       TEXT NOT NULL CHECK (context IN ('lesson','review','practice','diagnostic','assessment')),
  created_at    TEXT NOT NULL
) STRICT;
CREATE INDEX idx_attempts_objective ON exercise_attempts(objective_id, created_at);
CREATE INDEX idx_attempts_session ON exercise_attempts(session_id);

-- Fehler mit Verwechslungspaar (Rahmenwerk 6.5).
CREATE TABLE mistakes (
  id            INTEGER PRIMARY KEY,
  attempt_id    INTEGER NOT NULL REFERENCES exercise_attempts(id) ON DELETE CASCADE,
  objective_id  TEXT NOT NULL,
  expected_category TEXT,                      -- z. B. 'P5'
  given_category    TEXT,                      -- z. B. 'P4'
  created_at    TEXT NOT NULL
) STRICT;
CREATE INDEX idx_mistakes_pair ON mistakes(objective_id, expected_category, given_category);

-- Spielziele: Tempo-Leiter und Rotation (Rahmenwerk 6.3).
CREATE TABLE play_progress (
  objective_id    TEXT PRIMARY KEY,
  exercise_id     TEXT,
  start_bpm       INTEGER NOT NULL,
  current_bpm     INTEGER NOT NULL,
  target_bpm      INTEGER NOT NULL,
  clean_runs      INTEGER NOT NULL DEFAULT 0,
  target_reached_days INTEGER NOT NULL DEFAULT 0,
  in_rotation     INTEGER NOT NULL DEFAULT 1 CHECK (in_rotation IN (0,1)),
  maintenance_due_at TEXT,                     -- Pflegeplan 7/21/60 Tage
  maintenance_step INTEGER NOT NULL DEFAULT 0,
  last_practiced_at TEXT,
  updated_at      TEXT NOT NULL,
  CHECK (start_bpm > 0 AND current_bpm > 0 AND target_bpm > 0)
) STRICT;

CREATE TABLE play_runs (
  id            INTEGER PRIMARY KEY,
  objective_id  TEXT NOT NULL REFERENCES play_progress(objective_id) ON DELETE CASCADE,
  session_id    INTEGER REFERENCES learning_sessions(id) ON DELETE SET NULL,
  bpm           INTEGER NOT NULL,
  clean         INTEGER NOT NULL CHECK (clean IN (0,1)),
  rubric_json   TEXT,                          -- erfüllte Kriterien
  mic_json      TEXT,                          -- optionale Mikrofonauswertung
  created_at    TEXT NOT NULL
) STRICT;
CREATE INDEX idx_play_runs_obj ON play_runs(objective_id, created_at);

-- Diagnostik und Prüfungen (Brief: assessment_results).
CREATE TABLE assessment_results (
  id             INTEGER PRIMARY KEY,
  assessment_id  TEXT NOT NULL,
  started_at     TEXT NOT NULL,
  finished_at    TEXT,
  result_json    TEXT,                         -- z. B. höchster beherrschter Anker
  notes          TEXT
) STRICT;
CREATE INDEX idx_assessment_results ON assessment_results(assessment_id, started_at);

CREATE TABLE assessment_objective_results (
  result_id     INTEGER NOT NULL REFERENCES assessment_results(id) ON DELETE CASCADE,
  objective_id  TEXT NOT NULL,
  items_total   INTEGER NOT NULL,
  items_correct INTEGER NOT NULL,
  recognized    INTEGER CHECK (recognized IN (0,1)),   -- "Kanntest du das?"
  outcome       TEXT NOT NULL CHECK (outcome IN ('mastered','reactivatable','unknown','inconclusive')),
  PRIMARY KEY (result_id, objective_id)
) STRICT;

-- ---------------------------------------------------------------------
-- Persönlicher Arbeitsbereich
-- ---------------------------------------------------------------------

-- Übungsjournal (Brief: practice_logs; Rahmenwerk 10).
CREATE TABLE practice_logs (
  id           INTEGER PRIMARY KEY,
  session_id   INTEGER REFERENCES learning_sessions(id) ON DELETE SET NULL,
  log_date     TEXT NOT NULL,                  -- YYYY-MM-DD
  minutes      INTEGER,
  goal         TEXT,
  achieved     TEXT CHECK (achieved IN ('yes','partly','no')),
  difficulty   TEXT,
  next_step    TEXT,
  body_state   TEXT CHECK (body_state IN ('ok','tension','pain')),
  objective_id TEXT,
  created_at   TEXT NOT NULL,
  updated_at   TEXT NOT NULL
) STRICT;
CREATE INDEX idx_practice_logs_date ON practice_logs(log_date);

CREATE TABLE personal_notes (
  id          INTEGER PRIMARY KEY,
  target_type TEXT NOT NULL CHECK (target_type IN ('lesson','objective','module','glossary_term',
                                                   'composition','repertoire','free')),
  target_id   TEXT,
  body_md     TEXT NOT NULL,
  created_at  TEXT NOT NULL,
  updated_at  TEXT NOT NULL
) STRICT;
CREATE INDEX idx_notes_target ON personal_notes(target_type, target_id);

CREATE TABLE compositions (
  id          INTEGER PRIMARY KEY,
  title       TEXT NOT NULL,
  kind        TEXT NOT NULL CHECK (kind IN ('idea','sketch','piece','arrangement','exercise_work')),
  key_id      TEXT,
  time_signature_id TEXT,
  tempo_bpm   INTEGER,
  tags        TEXT NOT NULL DEFAULT '',
  objective_id TEXT,                           -- falls als Werkstattaufgabe entstanden
  created_at  TEXT NOT NULL,
  updated_at  TEXT NOT NULL
) STRICT;

-- Versionierte Inhalte einer Komposition (Akkordfolge, Melodie, Notation, Text).
CREATE TABLE composition_versions (
  id             INTEGER PRIMARY KEY,
  composition_id INTEGER NOT NULL REFERENCES compositions(id) ON DELETE CASCADE,
  version_no     INTEGER NOT NULL,
  content_json   TEXT NOT NULL,                -- z. B. {"progression":[…],"melody":[…],"notes_md":"…"}
  analysis_json  TEXT,                         -- automatische Analyse (Stufen, Funktionen, Form)
  created_at     TEXT NOT NULL,
  UNIQUE (composition_id, version_no)
) STRICT;

CREATE TABLE repertoire (
  id           INTEGER PRIMARY KEY,
  title        TEXT NOT NULL,
  composer     TEXT,
  arranger     TEXT,
  style        TEXT,
  difficulty   TEXT,
  status       TEXT NOT NULL DEFAULT 'learning' CHECK (status IN ('wishlist','learning','polishing',
                                                               'performance_ready','maintenance','archived')),
  source       TEXT,                           -- Ausgabe, Link, eigene Transkription
  current_bpm  INTEGER,
  target_bpm   INTEGER,
  stage_id     INTEGER,
  last_played_at TEXT,
  notes_md     TEXT NOT NULL DEFAULT '',
  created_at   TEXT NOT NULL,
  updated_at   TEXT NOT NULL
) STRICT;

CREATE TABLE repertoire_objectives (
  repertoire_id INTEGER NOT NULL REFERENCES repertoire(id) ON DELETE CASCADE,
  objective_id  TEXT NOT NULL,
  PRIMARY KEY (repertoire_id, objective_id)
) STRICT;

CREATE TABLE recordings (
  id           INTEGER PRIMARY KEY,
  owner_type   TEXT NOT NULL CHECK (owner_type IN ('repertoire','composition','play_run','practice_log')),
  owner_id     INTEGER NOT NULL,
  blob_ref     TEXT NOT NULL,                  -- Verweis auf lokal gespeicherte Audiodatei
  duration_s   REAL,
  created_at   TEXT NOT NULL
) STRICT;

CREATE TABLE bookmarks (
  id          INTEGER PRIMARY KEY,
  target_type TEXT NOT NULL CHECK (target_type IN ('lesson','objective','module','glossary_term',
                                                   'tool','reference','composition','repertoire')),
  target_id   TEXT NOT NULL,
  label       TEXT,
  created_at  TEXT NOT NULL,
  UNIQUE (target_type, target_id)
) STRICT;

-- Ereignisprotokoll für Verlauf und Fortschrittsanzeige (Brief: learning_history).
CREATE TABLE learning_history (
  id          INTEGER PRIMARY KEY,
  occurred_at TEXT NOT NULL,
  event       TEXT NOT NULL CHECK (event IN ('lesson_opened','lesson_test_passed','objective_mastered',
               'objective_endangered','objective_override','stage_completed','milestone_passed',
               'diagnostic_completed','content_updated','backup_created','backup_restored')),
  target_type TEXT,
  target_id   TEXT,
  detail_json TEXT
) STRICT;
CREATE INDEX idx_history_time ON learning_history(occurred_at);
