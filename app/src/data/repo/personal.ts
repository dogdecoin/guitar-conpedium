// Persönliche Daten aus Etappe 1: Lesezeichen, Notizen an Lektionen/Lernzielen/Begriffen, Übungstagebuch, Profil.
import { type SqlDb, isoNow, transaction } from '../../../../db/src/store/sqldb.ts';
import type { Bookmark, BookmarkType, NoteTarget, TargetNote, PracticeLog, PracticeLogInput, Profile, ProfileInput } from '../protocol.ts';

const MAX_NOTE = 20_000;
const MAX_FIELD = 2_000;

// --- Lesezeichen

const BOOKMARK_TYPES: BookmarkType[] = ['lesson', 'objective', 'module', 'glossary_term', 'reference'];

export function toggleBookmark(db: SqlDb, type: BookmarkType, id: string, label: string | null, now = isoNow()): boolean {
  if (!BOOKMARK_TYPES.includes(type)) throw new Error('Unbekannte Art von Lesezeichen.');
  const r = db.run('DELETE FROM main.bookmarks WHERE target_type=? AND target_id=?', [type, id]);
  if (r.changes) return false;
  db.run('INSERT INTO main.bookmarks(target_type,target_id,label,created_at) VALUES (?,?,?,?)', [type, id, label?.slice(0, 200) ?? null, now]);
  return true;
}

/** Lesezeichen mit aktuellem Titel aus dem Inhalt; verwaiste Einträge (Inhalt entfernt) behalten ihr Etikett. */
export function listBookmarks(db: SqlDb): Bookmark[] {
  return db.all<{ id: number; target_type: BookmarkType; target_id: string; label: string | null; created_at: string; title: string | null }>(
    `SELECT b.id, b.target_type, b.target_id, b.label, b.created_at,
            CASE b.target_type
              WHEN 'lesson' THEN (SELECT title_de FROM content.lessons WHERE id = b.target_id)
              WHEN 'module' THEN (SELECT title_de FROM content.modules WHERE id = b.target_id)
              WHEN 'objective' THEN (SELECT text_de FROM content.learning_objectives WHERE id = b.target_id)
              WHEN 'glossary_term' THEN (SELECT term_de FROM content.glossary_terms WHERE id = b.target_id)
              WHEN 'reference' THEN (SELECT citation FROM content.references_bib WHERE id = b.target_id)
            END AS title
       FROM main.bookmarks b ORDER BY b.created_at DESC, b.id DESC`)
    .map((r) => ({ id: Number(r.id), type: r.target_type, targetId: r.target_id, title: r.title ?? r.label ?? r.target_id, missing: r.title === null, createdAt: r.created_at }));
}

// --- Notizen an Inhalten

const NOTE_TARGETS: NoteTarget['type'][] = ['lesson', 'objective', 'module', 'glossary_term'];

function cleanNote(body: string): string {
  const b = body.trim();
  if (!b) throw new Error('Die Notiz ist leer.');
  if (b.length > MAX_NOTE) throw new Error(`Die Notiz ist länger als ${MAX_NOTE} Zeichen.`);
  return b;
}

export function targetNotes(db: SqlDb, t: NoteTarget): TargetNote[] {
  return db.all<{ id: number; body_md: string; created_at: string; updated_at: string }>(
    'SELECT id, body_md, created_at, updated_at FROM main.personal_notes WHERE target_type=? AND target_id=? ORDER BY created_at, id', [t.type, t.id])
    .map((r) => ({ id: Number(r.id), body: r.body_md, createdAt: r.created_at, updatedAt: r.updated_at, target: t }));
}

export function addTargetNote(db: SqlDb, t: NoteTarget, body: string, now = isoNow()): number {
  if (!NOTE_TARGETS.includes(t.type)) throw new Error('Unbekanntes Notizziel.');
  return db.run('INSERT INTO main.personal_notes(target_type,target_id,body_md,created_at,updated_at) VALUES (?,?,?,?,?)',
    [t.type, t.id, cleanNote(body), now, now]).lastInsertRowid;
}

export function updateTargetNote(db: SqlDb, id: number, body: string, now = isoNow()): void {
  const r = db.run("UPDATE main.personal_notes SET body_md=?, updated_at=? WHERE id=? AND target_type<>'free'", [cleanNote(body), now, id]);
  if (!r.changes) throw new Error('Notiz nicht gefunden.');
}

export function deleteTargetNote(db: SqlDb, id: number): void {
  db.run("DELETE FROM main.personal_notes WHERE id=? AND target_type<>'free'", [id]);
}

/** Alle Notizen an Inhalten, mit Titel des Ziels (für die Notizenübersicht). */
export function allTargetNotes(db: SqlDb): (TargetNote & { targetTitle: string })[] {
  return db.all<{ id: number; target_type: NoteTarget['type']; target_id: string; body_md: string; created_at: string; updated_at: string; title: string | null }>(
    `SELECT n.id, n.target_type, n.target_id, n.body_md, n.created_at, n.updated_at,
            CASE n.target_type
              WHEN 'lesson' THEN (SELECT title_de FROM content.lessons WHERE id = n.target_id)
              WHEN 'module' THEN (SELECT title_de FROM content.modules WHERE id = n.target_id)
              WHEN 'objective' THEN (SELECT text_de FROM content.learning_objectives WHERE id = n.target_id)
              WHEN 'glossary_term' THEN (SELECT term_de FROM content.glossary_terms WHERE id = n.target_id)
            END AS title
       FROM main.personal_notes n WHERE n.target_type <> 'free' ORDER BY n.updated_at DESC, n.id DESC`)
    .map((r) => ({ id: Number(r.id), body: r.body_md, createdAt: r.created_at, updatedAt: r.updated_at,
      target: { type: r.target_type, id: r.target_id }, targetTitle: r.title ?? r.target_id }));
}

// --- Übungstagebuch (practice_logs)

const DATE = /^\d{4}-\d{2}-\d{2}$/;

function cleanLog(i: PracticeLogInput): PracticeLogInput {
  if (!DATE.test(i.date) || Number.isNaN(Date.parse(i.date + 'T00:00:00Z'))) throw new Error('Ungültiges Datum.');
  if (i.minutes !== null && (!Number.isInteger(i.minutes) || i.minutes < 0 || i.minutes > 1440)) throw new Error('Minuten zwischen 0 und 1440 angeben.');
  const txt = (s: string | null) => { const t = s?.trim() ?? ''; if (t.length > MAX_FIELD) throw new Error(`Ein Feld ist länger als ${MAX_FIELD} Zeichen.`); return t || null; };
  const out = { ...i, goal: txt(i.goal), difficulty: txt(i.difficulty), nextStep: txt(i.nextStep), objectiveId: i.objectiveId?.trim() || null };
  if (!out.goal && !out.difficulty && !out.nextStep && out.minutes === null) throw new Error('Der Eintrag ist leer.');
  return out;
}

const LOG_COLS = 'id, log_date, minutes, goal, achieved, difficulty, next_step, body_state, objective_id, created_at, updated_at';
type LogRow = { id: number; log_date: string; minutes: number | null; goal: string | null; achieved: PracticeLog['achieved']; difficulty: string | null;
  next_step: string | null; body_state: PracticeLog['bodyState']; objective_id: string | null; created_at: string; updated_at: string };
const toLog = (r: LogRow): PracticeLog => ({ id: Number(r.id), date: r.log_date, minutes: r.minutes === null ? null : Number(r.minutes), goal: r.goal,
  achieved: r.achieved, difficulty: r.difficulty, nextStep: r.next_step, bodyState: r.body_state, objectiveId: r.objective_id, createdAt: r.created_at, updatedAt: r.updated_at });

export function listPracticeLogs(db: SqlDb, limit = 200): PracticeLog[] {
  return db.all<LogRow>(`SELECT ${LOG_COLS} FROM main.practice_logs ORDER BY log_date DESC, id DESC LIMIT ?`, [limit]).map(toLog);
}

export function addPracticeLog(db: SqlDb, input: PracticeLogInput, now = isoNow()): number {
  const i = cleanLog(input);
  return db.run(`INSERT INTO main.practice_logs(log_date,minutes,goal,achieved,difficulty,next_step,body_state,objective_id,created_at,updated_at)
                 VALUES (?,?,?,?,?,?,?,?,?,?)`, [i.date, i.minutes, i.goal, i.achieved, i.difficulty, i.nextStep, i.bodyState, i.objectiveId, now, now]).lastInsertRowid;
}

export function updatePracticeLog(db: SqlDb, id: number, input: PracticeLogInput, now = isoNow()): void {
  const i = cleanLog(input);
  const r = db.run(`UPDATE main.practice_logs SET log_date=?, minutes=?, goal=?, achieved=?, difficulty=?, next_step=?, body_state=?, objective_id=?, updated_at=? WHERE id=?`,
    [i.date, i.minutes, i.goal, i.achieved, i.difficulty, i.nextStep, i.bodyState, i.objectiveId, now, id]);
  if (!r.changes) throw new Error('Eintrag nicht gefunden.');
}

export function deletePracticeLog(db: SqlDb, id: number): void {
  db.run('DELETE FROM main.practice_logs WHERE id=?', [id]);
}

/** Minuten pro Tag der letzten n Tage (für die Wochenübersicht). Gezählt wird ehrlich, ohne Serien oder Punkte. */
export function practiceMinutesByDay(db: SqlDb, since: string): { date: string; minutes: number }[] {
  return db.all<{ d: string; m: number }>('SELECT log_date AS d, coalesce(sum(minutes),0) AS m FROM main.practice_logs WHERE log_date >= ? GROUP BY log_date ORDER BY log_date', [since])
    .map((r) => ({ date: r.d, minutes: Number(r.m) }));
}

// --- Profil

export function getProfile(db: SqlDb): Profile {
  const r = db.all<{ display_name: string | null; note_naming: 'de' | 'intl'; instruments: string; electric_track: number; microphone_enabled: number; daily_minutes: number; practice_days_per_week: number; reentry_started_at: string | null }>(
    'SELECT display_name, note_naming, instruments, electric_track, microphone_enabled, daily_minutes, practice_days_per_week, reentry_started_at FROM main.user_profile WHERE id=1')[0];
  return { displayName: r.display_name, noteNaming: r.note_naming, instruments: r.instruments.split(',').filter(Boolean), electricTrack: !!r.electric_track, microphone: !!r.microphone_enabled,
    dailyMinutes: Number(r.daily_minutes), daysPerWeek: Number(r.practice_days_per_week), reentryStartedAt: r.reentry_started_at };
}

const INSTRUMENTS = ['steelstring', 'classical', 'electric'];

export function updateProfile(db: SqlDb, p: ProfileInput, now = isoNow()): void {
  const name = p.displayName?.trim().slice(0, 80) || null;
  if (!['de', 'intl'].includes(p.noteNaming)) throw new Error('Ungültige Notennamen-Einstellung.');
  if (!Number.isInteger(p.dailyMinutes) || p.dailyMinutes < 5 || p.dailyMinutes > 480) throw new Error('Tägliche Übezeit zwischen 5 und 480 Minuten.');
  if (!Number.isInteger(p.daysPerWeek) || p.daysPerWeek < 1 || p.daysPerWeek > 7) throw new Error('Übetage pro Woche zwischen 1 und 7.');
  const inst = p.instruments.filter((i) => INSTRUMENTS.includes(i));
  if (!inst.length) throw new Error('Mindestens ein Instrument auswählen.');
  db.run(`UPDATE main.user_profile SET display_name=?, note_naming=?, instruments=?, electric_track=?, microphone_enabled=?, daily_minutes=?, practice_days_per_week=?, updated_at=? WHERE id=1`,
    [name, p.noteNaming, inst.join(','), p.electricTrack ? 1 : 0, p.microphone ? 1 : 0, p.dailyMinutes, p.daysPerWeek, now]);
}

// --- Verlauf: Lektion geöffnet (höchstens einmal pro Lektion und Tag)

export function recordLessonOpened(db: SqlDb, lessonId: string, now = isoNow()): void {
  transaction(db, () => {
    const day = now.slice(0, 10);
    const seen = db.all("SELECT 1 FROM main.learning_history WHERE event='lesson_opened' AND target_id=? AND substr(occurred_at,1,10)=?", [lessonId, day]);
    if (!seen.length) db.run("INSERT INTO main.learning_history(occurred_at,event,target_type,target_id) VALUES (?,'lesson_opened','lesson',?)", [now, lessonId]);
  });
}

export function recentLessons(db: SqlDb, limit = 5): { id: string; title: string; openedAt: string }[] {
  return db.all<{ id: string; title: string; at: string }>(
    `SELECT h.target_id AS id, l.title_de AS title, max(h.occurred_at) AS at FROM main.learning_history h JOIN content.lessons l ON l.id = h.target_id
      WHERE h.event='lesson_opened' GROUP BY h.target_id ORDER BY at DESC LIMIT ?`, [limit]).map((r) => ({ id: r.id, title: r.title, openedAt: r.at }));
}
