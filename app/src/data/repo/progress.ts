// Etappe 4: Empfehlungen, Wochenrückblick, Meilensteine (Rahmenwerk 7, 8.3, 10; Roadmap 4.1–4.4).
import { type SqlDb, transaction, first } from '../../../../db/src/store/sqldb.ts';
import { retrievability, type ReviewState } from '../../engine/fsrs.ts';
import { recommend, type Recommendation, type RecObjective } from '../../engine/recommend.ts';
import { param, localDay } from './learning.ts';

export function recommendations(db: SqlDb, now = new Date()): Recommendation[] {
  const retention = param(db, 'fsrs_target_retention', 0.9);
  const minPrereq = param(db, 'prerequisite_mastery_min', 0.8);
  const trig = param(db, 'confusion_trigger', { errors: 3, window: 20 });
  const relations = db.all<{ from_id: string; to_id: string; relation: string }>(
    "SELECT from_id, to_id, relation FROM content.objective_relations WHERE relation IN ('applies','hears','plays')").map((r) => ({ from: r.from_id, to: r.to_id, relation: r.relation }));
  const started = db.all<{ objective_id: string }>('SELECT objective_id FROM main.mastery_records').map((r) => r.objective_id);
  const ids = new Set(started);
  for (const r of relations) if (ids.has(r.from) || ids.has(r.to)) { ids.add(r.from); ids.add(r.to); }
  const prereqs = db.all<{ objective_id: string; requires_id: string }>("SELECT objective_id, requires_id FROM content.objective_prerequisites WHERE strength='hard'");
  for (const p of prereqs) if (started.includes(p.objective_id)) ids.add(p.requires_id);
  const objectives: Record<string, RecObjective> = {};
  for (const id of ids) {
    const o = first<{ text_de: string; type_id: string; status: string | null; mastery: number | null }>(db,
      'SELECT lo.text_de, lo.type_id, m.status, m.mastery FROM content.learning_objectives lo LEFT JOIN main.mastery_records m ON m.objective_id = lo.id WHERE lo.id = ?', [id]);
    if (!o) continue;
    const recent = db.all<{ correct: number }>(
      "SELECT correct FROM main.exercise_attempts WHERE objective_id = ? AND correct IS NOT NULL AND context <> 'diagnostic' ORDER BY created_at DESC, id DESC LIMIT 20", [id]);
    const items = db.all<{ state: ReviewState['state']; stability: number | null; difficulty: number | null; due_at: string; last_review_at: string | null; reps: number; lapses: number }>(
      "SELECT state, stability, difficulty, due_at, last_review_at, reps, lapses FROM main.review_items WHERE objective_id = ? AND suspended = 0 AND state <> 'new'", [id]);
    const rs = items.map((r) => retrievability({ state: r.state, stability: r.stability, difficulty: r.difficulty, dueAt: r.due_at, lastReviewAt: r.last_review_at, reps: r.reps, lapses: r.lapses }, now, retention));
    const last = items.map((r) => r.last_review_at).filter((x): x is string => !!x).sort().pop() ?? null;
    const ex = first<{ id: string }>(db, 'SELECT id FROM content.exercises WHERE objective_id = ? ORDER BY id LIMIT 1', [id]);
    objectives[id] = { id, title: o.text_de, type: o.type_id, status: o.status ?? 'unknown', mastery: o.mastery ?? 0,
      recent: { correct: recent.filter((r) => r.correct === 1).length, total: recent.length },
      retrievability: rs.length ? Math.min(...rs) : null, lastReviewAt: last,
      hardPrereqs: prereqs.filter((p) => p.objective_id === id).map((p) => p.requires_id), exerciseId: ex?.id ?? null };
  }
  const confusions = db.all<{ objective_id: string; a: string; b: string; n: number; errs: number }>(
    `SELECT m.objective_id, m.expected_category AS a, m.given_category AS b, count(*) AS n,
            (SELECT count(*) FROM main.mistakes m2 WHERE m2.objective_id = m.objective_id AND m2.attempt_id IN (SELECT id FROM main.exercise_attempts x WHERE x.objective_id = m.objective_id ORDER BY created_at DESC LIMIT ?)) AS errs
       FROM main.mistakes m
      WHERE m.expected_category IS NOT NULL AND m.given_category IS NOT NULL
        AND m.attempt_id IN (SELECT id FROM main.exercise_attempts x WHERE x.objective_id = m.objective_id ORDER BY created_at DESC LIMIT ?)
      GROUP BY 1,2,3 HAVING n >= ?`, [trig.window, trig.window, trig.errors])
    .map((r) => ({ objectiveId: r.objective_id, a: r.a, b: r.b, count: r.n, errors: r.errs }));
  return recommend({ now, objectives, relations, confusions, minPrereq });
}

export interface WeeklyReview {
  from: string; to: string;
  daysPracticed: number; minutes: number;
  attempts: number; correct: number;
  mastered: { id: string; title: string }[];
  endangered: { id: string; title: string }[];
  tempo: { id: string; title: string; from: number; to: number }[];
  pain: number;
}

/** Rückblick auf die letzten sieben Tage (Roadmap 4.3): Zahlen aus Sitzungen, Versuchen, Verlauf und Spielläufen. */
export function weeklyReview(db: SqlDb, now = new Date()): WeeklyReview {
  const since = new Date(now.getTime() - 7 * 86400000).toISOString();
  const days = new Set([
    ...db.all<{ d: string }>("SELECT created_at AS d FROM main.exercise_attempts WHERE created_at >= ? AND context <> 'diagnostic'", [since]).map((r) => localDay(new Date(r.d))),
    ...db.all<{ d: string }>('SELECT created_at AS d FROM main.play_runs WHERE created_at >= ?', [since]).map((r) => localDay(new Date(r.d))),
  ]);
  const logMinutes = first<{ m: number | null }>(db, 'SELECT sum(minutes) AS m FROM main.practice_logs WHERE log_date >= ?', [localDay(new Date(since))])?.m ?? 0;
  const att = first<{ n: number; c: number | null }>(db, "SELECT count(*) AS n, sum(correct) AS c FROM main.exercise_attempts WHERE created_at >= ? AND correct IS NOT NULL AND context <> 'diagnostic'", [since])!;
  const ev = (e: string) => db.all<{ id: string; title: string }>(
    `SELECT DISTINCT h.target_id AS id, lo.text_de AS title FROM main.learning_history h JOIN content.learning_objectives lo ON lo.id = h.target_id WHERE h.event = ? AND h.occurred_at >= ?`, [e, since]);
  const endangeredNow = db.all<{ id: string; title: string }>("SELECT m.objective_id AS id, lo.text_de AS title FROM main.mastery_records m JOIN content.learning_objectives lo ON lo.id = m.objective_id WHERE m.status = 'endangered'");
  const tempo = db.all<{ id: string; title: string; before: number | null; after: number; low: number }>(
    `SELECT r.objective_id AS id, lo.text_de AS title,
            (SELECT max(bpm) FROM main.play_runs b WHERE b.objective_id = r.objective_id AND b.clean = 1 AND b.created_at < ?) AS before,
            max(r.bpm) AS after, min(r.bpm) AS low
       FROM main.play_runs r JOIN content.learning_objectives lo ON lo.id = r.objective_id
      WHERE r.created_at >= ? AND r.clean = 1 GROUP BY r.objective_id`, [since, since])
    .map((r) => ({ id: r.id, title: r.title, from: r.before ?? r.low, to: r.after }));
  const pain = first<{ n: number }>(db, "SELECT count(*) AS n FROM main.practice_logs WHERE log_date >= ? AND body_state = 'pain'", [localDay(new Date(since))])!.n;
  return { from: since, to: now.toISOString(), daysPracticed: days.size, minutes: logMinutes, attempts: att.n, correct: att.c ?? 0,
    mastered: ev('objective_mastered'), endangered: endangeredNow, tempo, pain };
}

export interface MilestoneInfo {
  id: string; title: string; stage: number; description: string; format: string;
  criteria: string[];
  hardTotal: number; hardMastered: number;
  passedAt: string | null; lastResult: { at: string; met: boolean[]; notes: string | null } | null;
}

/** Prüfkriterien aus der Projektbeschreibung: jede durch Komma getrennte Teilaufgabe wird ein Kriterium [D]. */
export function milestoneCriteria(description: string): string[] {
  const body = description.includes(': ') ? description.slice(description.indexOf(': ') + 2) : description;
  const parts = body.replace(/\.$/, '').split(/,\s*(?![^()]*\))|;\s*/).map((s) => s.trim()).filter((s) => s.length > 3);
  return parts.map((p) => p.charAt(0).toUpperCase() + p.slice(1) + '.');
}

export function milestones(db: SqlDb): MilestoneInfo[] {
  return db.all<{ id: string; title_de: string; stage_id: number; description_de: string; format_de: string | null }>(
    "SELECT id, title_de, stage_id, description_de, format_de FROM content.assessments WHERE kind = 'milestone' ORDER BY sort_order").map((a) => {
    const hard = db.all<{ status: string | null }>(
      `SELECT m.status FROM content.learning_objectives lo LEFT JOIN main.mastery_records m ON m.objective_id = lo.id
        WHERE lo.stage_id = ? AND lo.optional_track IS NULL`, [a.stage_id]);
    const last = first<{ finished_at: string; result_json: string; notes: string | null }>(db,
      'SELECT finished_at, result_json, notes FROM main.assessment_results WHERE assessment_id = ? AND finished_at IS NOT NULL ORDER BY finished_at DESC LIMIT 1', [a.id]);
    const passed = first<{ occurred_at: string }>(db, "SELECT occurred_at FROM main.learning_history WHERE event = 'milestone_passed' AND target_id = ? ORDER BY occurred_at LIMIT 1", [a.id]);
    return { id: a.id, title: a.title_de, stage: a.stage_id, description: a.description_de, format: a.format_de ?? '', criteria: milestoneCriteria(a.description_de),
      hardTotal: hard.length, hardMastered: hard.filter((h) => h.status === 'mastered').length, passedAt: passed?.occurred_at ?? null,
      lastResult: last ? { at: last.finished_at, met: (JSON.parse(last.result_json) as { met: boolean[] }).met, notes: last.notes } : null };
  });
}

/** Ergebnis einer Meilensteinprüfung speichern; alle Kriterien erfüllt → Eintrag „milestone_passed" im Verlauf (Roadmap 4.4). */
export function recordMilestone(db: SqlDb, input: { id: string; met: boolean[]; notes: string }, now = new Date()): { passed: boolean } {
  const iso = now.toISOString();
  const passed = input.met.length > 0 && input.met.every(Boolean);
  transaction(db, () => {
    db.run('INSERT INTO main.assessment_results(assessment_id, started_at, finished_at, result_json, notes) VALUES (?,?,?,?,?)',
      [input.id, iso, iso, JSON.stringify({ met: input.met, passed }), input.notes.trim() || null]);
    if (passed) db.run("INSERT INTO main.learning_history(occurred_at, event, target_type, target_id, detail_json) VALUES (?, 'milestone_passed', 'assessment', ?, ?)",
      [iso, input.id, JSON.stringify({ met: input.met })]);
  });
  return { passed };
}
