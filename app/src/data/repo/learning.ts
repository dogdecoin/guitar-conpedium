// Lernstand (Etappe 2): Übungen laden, Versuche speichern, Wiederholungen planen, Beherrschung fortschreiben,
// Spielziele, Einstufung und Tagesplan. Die Regeln selbst stehen in der Engine; hier nur Laden und Speichern.
import { type SqlDb, transaction, first, value } from '../../../../db/src/store/sqldb.ts';
import { deriveRating, newReviewState, provisionalReviewState, retrievability, review, type ReviewState } from '../../engine/fsrs.ts';
import { evaluateMastery, DEFAULT_MASTERY_PARAMS, type MasteryOutput, type MasteryStatus, type ObjectiveType } from '../../engine/mastery.ts';
import { newPlayProgress, recordRun, sessionStartBpm, type PlayProgress } from '../../engine/rotation.ts';
import { planDay, type Plan, type Candidate, type ReviewDue, type Confusion, type PlayMeta } from '../../engine/planner.ts';
import { placements, type BlockState, type BlockKind } from '../../engine/diagnostics.ts';
import type { FixedQuestion } from '../../engine/generators/index.ts';

// ---------------------------------------------------------------------------
// Parameter: Nutzerwert (app_settings) vor Startwert (content.default_settings)

export function param<T>(db: SqlDb, key: string, fallback: T): T {
  const r = first<{ v: string }>(db, `SELECT coalesce((SELECT value_json FROM main.app_settings WHERE key=?), (SELECT value_json FROM content.default_settings WHERE key=?)) AS v`, [key, key]);
  return r?.v ? (JSON.parse(r.v) as T) : fallback;
}

function masteryParams(db: SqlDb) {
  return {
    conceptAccuracy: param(db, 'concept_mastery_accuracy', DEFAULT_MASTERY_PARAMS.conceptAccuracy),
    fluencyAccuracy: param(db, 'fluency_mastery_accuracy', DEFAULT_MASTERY_PARAMS.fluencyAccuracy),
    fluencyTargetMs: param(db, 'fluency_target_ms', DEFAULT_MASTERY_PARAMS.fluencyTargetMs),
    earAccuracy: param(db, 'ear_mastery_accuracy', DEFAULT_MASTERY_PARAMS.earAccuracy),
    earMinItems: param(db, 'ear_mastery_min_items', DEFAULT_MASTERY_PARAMS.earMinItems),
    analysisAccuracy: DEFAULT_MASTERY_PARAMS.analysisAccuracy,
    endangeredRetrievability: param(db, 'endangered_retrievability', DEFAULT_MASTERY_PARAMS.endangeredRetrievability),
  };
}

/** Lokales Datum JJJJ-MM-TT (der Übungstag richtet sich nach der Uhr des Geräts). */
export function localDay(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

// ---------------------------------------------------------------------------
// Übungen

export interface ExerciseDef {
  id: string; objectiveId: string; objectiveText: string; objectiveType: ObjectiveType; strand: string; lessonId: string;
  format: string; generator: string | null; params: Record<string, unknown>; title: string; instructions: string;
  timeTargetMs: number | null; review: boolean;
  rubric: { id: string; title: string; criteria: string[] } | null;
  questions: FixedQuestion[];
}

type ExRow = { id: string; objective_id: string; text_de: string; type_id: ObjectiveType; strand_id: string; lesson_id: string; format: string; generator: string | null;
  params_json: string; title_de: string; instructions_de: string; time_target_ms: number | null; is_review_item: number; rubric_id: string | null; rubric_title: string | null };

const EX_SQL = `SELECT e.id, e.objective_id, lo.text_de, lo.type_id, lo.strand_id, lo.lesson_id, e.format, e.generator, e.params_json, e.title_de, e.instructions_de,
  e.time_target_ms, e.is_review_item, er.rubric_id, r.title_de AS rubric_title
  FROM content.exercises e JOIN content.learning_objectives lo ON lo.id = e.objective_id
  LEFT JOIN content.exercise_rubrics er ON er.exercise_id = e.id LEFT JOIN content.rubrics r ON r.id = er.rubric_id`;

function toDef(db: SqlDb, r: ExRow): ExerciseDef {
  const fluency = r.type_id === 'F' ? param(db, 'fluency_target_ms', 2000) : null;
  return {
    id: r.id, objectiveId: r.objective_id, objectiveText: r.text_de, objectiveType: r.type_id, strand: r.strand_id, lessonId: r.lesson_id,
    format: r.format, generator: r.generator, params: JSON.parse(r.params_json), title: r.title_de, instructions: r.instructions_de,
    timeTargetMs: r.time_target_ms ?? fluency, review: r.is_review_item === 1,
    rubric: r.rubric_id ? { id: r.rubric_id, title: r.rubric_title ?? '', criteria: db.all<{ text_de: string }>('SELECT text_de FROM content.rubric_criteria WHERE rubric_id=? ORDER BY position', [r.rubric_id]).map((c) => c.text_de) } : null,
    questions: db.all<{ id: string; prompt_de: string; payload_json: string; answer_json: string; explanation_de: string }>(
      'SELECT id, prompt_de, payload_json, answer_json, explanation_de FROM content.exercise_questions WHERE exercise_id=? ORDER BY position', [r.id])
      .map((q) => ({ id: q.id, prompt: q.prompt_de, options: JSON.parse(q.payload_json).options, answerIndex: JSON.parse(q.answer_json).index, explanation: q.explanation_de })),
  };
}

export function exerciseDef(db: SqlDb, id: string): ExerciseDef | null {
  const r = first<ExRow>(db, `${EX_SQL} WHERE e.id=?`, [id]);
  return r ? toDef(db, r) : null;
}

export function exercisesForObjective(db: SqlDb, objectiveId: string): ExerciseDef[] {
  return db.all<ExRow>(`${EX_SQL} WHERE e.objective_id=? ORDER BY e.difficulty, e.id`, [objectiveId]).map((r) => toDef(db, r));
}

// ---------------------------------------------------------------------------
// Versuche, Wiederholung, Beherrschung

export type AttemptContext = 'lesson' | 'review' | 'practice' | 'diagnostic' | 'assessment';

export interface AttemptInput {
  sessionId: number | null;
  exerciseId: string;
  questionId?: string | null;
  item: unknown;
  expected: string;
  given: string;
  /** null bei reiner Selbsteinschätzung ohne richtig/falsch */
  correct: boolean | null;
  score: number;
  responseMs: number | null;
  attemptNo: number;
  context: AttemptContext;
  confusion?: [string, string];
}

export interface AttemptOutcome { attemptId: number; mastery: MasteryOutput; nextReview: string | null; statusChanged: boolean }

type ItemRow = { id: number; state: ReviewState['state']; stability: number | null; difficulty: number | null; due_at: string; last_review_at: string | null; reps: number; lapses: number };
const toState = (r: ItemRow): ReviewState => ({ state: r.state, stability: r.stability, difficulty: r.difficulty, dueAt: r.due_at, lastReviewAt: r.last_review_at, reps: r.reps, lapses: r.lapses });

function saveItem(db: SqlDb, id: number, s: ReviewState) {
  db.run('UPDATE main.review_items SET state=?, stability=?, difficulty=?, due_at=?, last_review_at=?, reps=?, lapses=? WHERE id=?',
    [s.state, s.stability, s.difficulty, s.dueAt, s.lastReviewAt, s.reps, s.lapses, id]);
}

function ensureItem(db: SqlDb, objectiveId: string, exerciseId: string, now: Date): ItemRow {
  let r = first<ItemRow>(db, "SELECT id, state, stability, difficulty, due_at, last_review_at, reps, lapses FROM main.review_items WHERE exercise_id=? AND scope_json='{}'", [exerciseId]);
  if (!r) {
    const s = newReviewState(now);
    db.run("INSERT INTO main.review_items(objective_id, exercise_id, scope_json, state, stability, difficulty, due_at, last_review_at, reps, lapses, created_at) VALUES (?,?,'{}',?,?,?,?,?,?,?,?)",
      [objectiveId, exerciseId, s.state, s.stability, s.difficulty, s.dueAt, s.lastReviewAt, s.reps, s.lapses, now.toISOString()]);
    r = first<ItemRow>(db, "SELECT id, state, stability, difficulty, due_at, last_review_at, reps, lapses FROM main.review_items WHERE exercise_id=? AND scope_json='{}'", [exerciseId])!;
  }
  return r;
}

export function recordAttempt(db: SqlDb, a: AttemptInput, now = new Date()): AttemptOutcome {
  const ex = exerciseDef(db, a.exerciseId);
  if (!ex) throw new Error('Unbekannte Übung: ' + a.exerciseId);
  return transaction(db, () => {
    const iso = now.toISOString();
    const attemptId = db.run(`INSERT INTO main.exercise_attempts(session_id, exercise_id, objective_id, question_id, item_json, expected_json, given_json, correct, score, response_ms, attempt_no, context, created_at)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`,
    [a.sessionId, a.exerciseId, ex.objectiveId, a.questionId ?? null, JSON.stringify(a.item), JSON.stringify(a.expected), JSON.stringify(a.given),
      a.correct === null ? null : a.correct ? 1 : 0, Math.max(0, Math.min(1, a.score)), a.responseMs === null ? null : Math.max(0, Math.round(a.responseMs)), a.attemptNo, a.context, iso]).lastInsertRowid;
    if (a.correct === false) {
      db.run('INSERT INTO main.mistakes(attempt_id, objective_id, expected_category, given_category, created_at) VALUES (?,?,?,?,?)',
        [attemptId, ex.objectiveId, a.confusion?.[0] ?? null, a.confusion?.[1] ?? null, iso]);
    }
    // FSRS: nur wenn das Item neu oder fällig ist; weitere Versuche am selben Tag sind Übung, keine Wiederholung [D].
    let nextReview: string | null = null;
    if (ex.review && a.correct !== null && a.context !== 'diagnostic' && a.attemptNo === 1) {
      const item = ensureItem(db, ex.objectiveId, ex.id, now);
      if (item.state === 'new' || item.due_at <= iso) {
        const streak = goodStreak(db, item.id);
        const rating = deriveRating({ correct: a.correct, responseMs: a.responseMs, targetMs: ex.timeTargetMs, attemptNo: a.attemptNo, goodStreak: streak, hardFactor: param(db, 'hard_threshold_factor', 2) });
        const s = toState(item);
        const out = review(s, rating, now, param(db, 'fsrs_target_retention', 0.9));
        saveItem(db, item.id, out.next);
        db.run('INSERT INTO main.review_log(review_item_id, attempt_id, rating, state_before, stability_before, difficulty_before, elapsed_days, scheduled_days, reviewed_at) VALUES (?,?,?,?,?,?,?,?,?)',
          [item.id, attemptId, rating, s.state, s.stability, s.difficulty, out.elapsedDays, out.scheduledDays, iso]);
        nextReview = out.next.dueAt;
      } else nextReview = item.due_at;
    }
    const before = first<{ status: MasteryStatus }>(db, 'SELECT status FROM main.mastery_records WHERE objective_id=?', [ex.objectiveId])?.status ?? 'unknown';
    // Einstufung: Ergebnisse gelten erst über die Ankerleiter (saveDiagnosticBlock), nicht pro Versuch.
    if (a.context === 'diagnostic') {
      return { attemptId, nextReview, statusChanged: false,
        mastery: { status: before, mastery: 0, criterionMetAt: null, criterionDays: 0, provisional: false, reason: '' } };
    }
    const mastery = updateMastery(db, ex.objectiveId, sourceOf(a.context), now);
    return { attemptId, mastery, nextReview, statusChanged: before !== mastery.status };
  });
}

const sourceOf = (c: AttemptContext) => (c === 'diagnostic' ? 'diagnostic' : c === 'review' ? 'review' : c === 'lesson' ? 'lesson' : 'practice');

function goodStreak(db: SqlDb, itemId: number): number {
  const ratings = db.all<{ rating: number }>('SELECT rating FROM main.review_log WHERE review_item_id=? ORDER BY reviewed_at DESC, id DESC LIMIT 10', [itemId]).map((r) => r.rating);
  let n = 0;
  for (const r of ratings) { if (r !== 3) break; n++; }
  return n;
}

/** Beherrschung eines Lernziels aus gespeicherten Daten neu berechnen und speichern. */
export function updateMastery(db: SqlDb, objectiveId: string, source: string, now = new Date()): MasteryOutput {
  const type = value<string>(db, 'SELECT type_id FROM content.learning_objectives WHERE id=?', [objectiveId]) as ObjectiveType;
  const attempts = db.all<{ correct: number | null; score: number | null; response_ms: number | null; created_at: string }>(
    "SELECT correct, score, response_ms, created_at FROM main.exercise_attempts WHERE objective_id=? AND context<>'diagnostic' ORDER BY created_at DESC, id DESC LIMIT 200", [objectiveId])
    .reverse().map((r) => ({ correct: r.correct === null ? null : r.correct === 1, score: r.score, responseMs: r.response_ms, at: r.created_at }));
  const retention = param(db, 'fsrs_target_retention', 0.9);
  const rs = db.all<ItemRow>("SELECT id, state, stability, difficulty, due_at, last_review_at, reps, lapses FROM main.review_items WHERE objective_id=? AND suspended=0 AND state<>'new'", [objectiveId])
    .map((r) => retrievability(toState(r), now, retention));
  const prev = first<{ status: MasteryStatus; criterion_met_at: string | null; criterion_days: number; provisional: number }>(db,
    'SELECT status, criterion_met_at, criterion_days, provisional FROM main.mastery_records WHERE objective_id=?', [objectiveId]);
  const pp = first<{ current_bpm: number; target_bpm: number; target_reached_days: number; last_practiced_at: string | null }>(db,
    'SELECT current_bpm, target_bpm, target_reached_days, last_practiced_at FROM main.play_progress WHERE objective_id=?', [objectiveId]);
  const out = evaluateMastery({
    type, attempts, retrievabilities: rs, now, params: masteryParams(db),
    previous: prev ? { status: prev.status, criterionMetAt: prev.criterion_met_at, criterionDays: prev.criterion_days, provisional: prev.provisional === 1 } : undefined,
    play: pp ? { currentBpm: pp.current_bpm, targetBpm: pp.target_bpm, targetReachedDays: pp.target_reached_days, lastPracticedAt: pp.last_practiced_at } : undefined,
  });
  db.run(`INSERT INTO main.mastery_records(objective_id, status, mastery, provisional, criterion_met_at, criterion_days, last_assessed_at, source, updated_at)
    VALUES (?,?,?,?,?,?,?,?,?) ON CONFLICT(objective_id) DO UPDATE SET status=excluded.status, mastery=excluded.mastery, provisional=excluded.provisional,
    criterion_met_at=excluded.criterion_met_at, criterion_days=excluded.criterion_days, last_assessed_at=excluded.last_assessed_at, source=excluded.source, updated_at=excluded.updated_at`,
  [objectiveId, out.status, out.mastery, out.provisional ? 1 : 0, out.criterionMetAt, out.criterionDays, now.toISOString(), source, now.toISOString()]);
  if (prev?.status !== out.status && (out.status === 'mastered' || out.status === 'endangered')) {
    db.run('INSERT INTO main.learning_history(occurred_at, event, target_type, target_id, detail_json) VALUES (?,?,?,?,?)',
      [now.toISOString(), out.status === 'mastered' ? 'objective_mastered' : 'objective_endangered', 'objective', objectiveId, JSON.stringify({ mastery: out.mastery, reason: out.reason })]);
  }
  return out;
}

// ---------------------------------------------------------------------------
// Spielziele

export interface PlayState { progress: PlayProgress; sessionBpm: number }

function loadPlay(db: SqlDb, objectiveId: string): PlayProgress | null {
  const r = first<{ objective_id: string; start_bpm: number; current_bpm: number; target_bpm: number; clean_runs: number; target_reached_days: number; in_rotation: number;
    maintenance_due_at: string | null; maintenance_step: number; last_practiced_at: string | null; last_target_day: string | null }>(db,
    `SELECT p.*, (SELECT substr(max(created_at),1,10) FROM main.play_runs r WHERE r.objective_id=p.objective_id AND r.clean=1 AND r.bpm>=p.target_bpm) AS last_target_day
       FROM main.play_progress p WHERE objective_id=?`, [objectiveId]);
  return r ? { objectiveId: r.objective_id, startBpm: r.start_bpm, currentBpm: r.current_bpm, targetBpm: r.target_bpm, cleanRuns: r.clean_runs, targetReachedDays: r.target_reached_days,
    inRotation: r.in_rotation === 1, maintenanceDueAt: r.maintenance_due_at, maintenanceStep: r.maintenance_step, lastPracticedAt: r.last_practiced_at, lastTargetDay: r.last_target_day } : null;
}

function ladder(db: SqlDb) {
  const re = param(db, 'reentry_tempo_factor', { factor: 0.8, afterDays: 14 });
  return { stepPercent: param(db, 'tempo_step_percent', 5), cleanRuns: param(db, 'tempo_clean_runs', 3), reentryFactor: re.factor, reentryAfterDays: re.afterDays };
}

export function playState(db: SqlDb, exerciseId: string, now = new Date()): PlayState {
  const ex = exerciseDef(db, exerciseId);
  if (!ex) throw new Error('Unbekannte Übung: ' + exerciseId);
  const p = loadPlay(db, ex.objectiveId) ?? newPlayProgress(ex.objectiveId, Number(ex.params.startBpm ?? 60), Number(ex.params.targetBpm ?? 90));
  return { progress: p, sessionBpm: sessionStartBpm(p, now, ladder(db)) };
}

export function recordPlayRun(db: SqlDb, i: { sessionId: number | null; exerciseId: string; bpm: number; clean: boolean; rubric: boolean[] }, now = new Date()) {
  const ex = exerciseDef(db, i.exerciseId);
  if (!ex) throw new Error('Unbekannte Übung: ' + i.exerciseId);
  if (!(i.bpm >= 20 && i.bpm <= 300)) throw new Error('Tempo außerhalb von 20–300 bpm.');
  return transaction(db, () => {
    const cur = loadPlay(db, ex.objectiveId) ?? newPlayProgress(ex.objectiveId, Number(ex.params.startBpm ?? 60), Number(ex.params.targetBpm ?? 90));
    const out = recordRun(cur, Math.round(i.bpm), i.clean, now, ladder(db));
    const n = out.next, iso = now.toISOString();
    db.run(`INSERT INTO main.play_progress(objective_id, exercise_id, start_bpm, current_bpm, target_bpm, clean_runs, target_reached_days, in_rotation, maintenance_due_at, maintenance_step, last_practiced_at, updated_at)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(objective_id) DO UPDATE SET exercise_id=excluded.exercise_id, current_bpm=excluded.current_bpm, clean_runs=excluded.clean_runs,
      target_reached_days=excluded.target_reached_days, in_rotation=excluded.in_rotation, maintenance_due_at=excluded.maintenance_due_at, maintenance_step=excluded.maintenance_step,
      last_practiced_at=excluded.last_practiced_at, updated_at=excluded.updated_at`,
    [n.objectiveId, ex.id, n.startBpm, n.currentBpm, n.targetBpm, n.cleanRuns, n.targetReachedDays, n.inRotation ? 1 : 0, n.maintenanceDueAt, n.maintenanceStep, n.lastPracticedAt, iso]);
    db.run('INSERT INTO main.play_runs(objective_id, session_id, bpm, clean, rubric_json, created_at) VALUES (?,?,?,?,?,?)',
      [n.objectiveId, i.sessionId, Math.round(i.bpm), i.clean ? 1 : 0, JSON.stringify(i.rubric), iso]);
    const mastery = updateMastery(db, ex.objectiveId, 'practice', now);
    return { progress: n, message: out.message, mastery };
  });
}

// ---------------------------------------------------------------------------
// Einstufung

export interface DiagnosticAnchor { objectiveId: string; title: string; type: ObjectiveType; exerciseId: string | null }
export interface DiagnosticBlockInfo { id: string; title: string; minutes: number; kind: BlockKind; anchors: DiagnosticAnchor[]; state: BlockState | null; finishedAt: string | null }

export function diagnosticBlocks(db: SqlDb): DiagnosticBlockInfo[] {
  const blocks = db.all<{ id: string; title_de: string; duration_min: number }>("SELECT id, title_de, duration_min FROM content.assessments WHERE kind='diagnostic_block' ORDER BY sort_order");
  return blocks.map((b) => {
    const anchors = db.all<{ objective_id: string; text_de: string; type_id: ObjectiveType; ex: string | null }>(
      `SELECT ao.objective_id, lo.text_de, lo.type_id, (SELECT e.id FROM content.exercises e WHERE e.objective_id=ao.objective_id AND e.generator IS NOT NULL ORDER BY e.difficulty, e.id LIMIT 1) AS ex
         FROM content.assessment_objectives ao JOIN content.learning_objectives lo ON lo.id=ao.objective_id WHERE ao.assessment_id=? ORDER BY ao.position`, [b.id])
      .map((a) => ({ objectiveId: a.objective_id, title: a.text_de, type: a.type_id, exerciseId: a.ex }));
    const kind: BlockKind = anchors.every((a) => a.type === 'H') ? 'ear' : anchors.every((a) => a.type === 'S') && anchors.every((a) => a.exerciseId && exerciseDef(db, a.exerciseId)?.format.startsWith('play')) ? 'play' : 'standard';
    const r = first<{ result_json: string | null; finished_at: string | null }>(db, 'SELECT result_json, finished_at FROM main.assessment_results WHERE assessment_id=? ORDER BY started_at DESC, id DESC LIMIT 1', [b.id]);
    return { id: b.id, title: b.title_de, minutes: b.duration_min, kind, anchors, state: r?.result_json ? (JSON.parse(r.result_json) as BlockState) : null, finishedAt: r?.finished_at ?? null };
  });
}

/** Zwischenstand oder Ergebnis eines Blocks speichern (fortsetzbar). Abgeschlossene Blöcke werden in Startzustände übertragen. */
export function saveDiagnosticBlock(db: SqlDb, state: BlockState, now = new Date()): void {
  transaction(db, () => {
    const iso = now.toISOString();
    const open = first<{ id: number }>(db, 'SELECT id FROM main.assessment_results WHERE assessment_id=? AND finished_at IS NULL ORDER BY id DESC LIMIT 1', [state.blockId]);
    const id = open ? open.id : db.run('INSERT INTO main.assessment_results(assessment_id, started_at) VALUES (?,?)', [state.blockId, iso]).lastInsertRowid;
    db.run('UPDATE main.assessment_results SET result_json=?, finished_at=? WHERE id=?', [JSON.stringify(state), state.finished ? iso : null, id]);
    if (!state.finished) return;
    for (const a of state.anchors) {
      if (!a.outcome) continue;
      db.run(`INSERT INTO main.assessment_objective_results(result_id, objective_id, items_total, items_correct, recognized, outcome) VALUES (?,?,?,?,?,?)
        ON CONFLICT(result_id, objective_id) DO UPDATE SET items_total=excluded.items_total, items_correct=excluded.items_correct, recognized=excluded.recognized, outcome=excluded.outcome`,
      [id, a.objectiveId, a.asked, a.correct, a.recognized === null ? null : a.recognized ? 1 : 0, a.outcome]);
    }
    applyPlacements(db, [state], now);
    db.run("INSERT INTO main.learning_history(occurred_at, event, target_type, target_id, detail_json) VALUES (?, 'diagnostic_completed', 'assessment', ?, ?)",
      [iso, state.blockId, JSON.stringify({ abandoned: state.abandoned })]);
  });
}

function applyPlacements(db: SqlDb, blocks: BlockState[], now: Date) {
  const hard = new Map<string, string[]>();
  for (const r of db.all<{ objective_id: string; requires_id: string }>("SELECT objective_id, requires_id FROM content.objective_prerequisites WHERE strength='hard'")) {
    hard.set(r.objective_id, [...(hard.get(r.objective_id) ?? []), r.requires_id]);
  }
  const iso = now.toISOString();
  for (const p of placements(blocks, hard)) {
    const existing = first<{ status: MasteryStatus; source: string; provisional: number }>(db, 'SELECT status, source, provisional FROM main.mastery_records WHERE objective_id=?', [p.objectiveId]);
    // Eigene Übungsdaten und manuelle Korrekturen haben Vorrang vor der Einstufung.
    if (existing && (existing.source !== 'diagnostic' || (p.provisional && existing.provisional === 0))) continue;
    const status: MasteryStatus = p.outcome === 'mastered' ? 'mastered' : p.outcome === 'reactivatable' ? 'reactivatable' : 'unknown';
    db.run(`INSERT INTO main.mastery_records(objective_id, status, mastery, provisional, criterion_met_at, criterion_days, last_assessed_at, source, updated_at)
      VALUES (?,?,?,?,?,?,?, 'diagnostic', ?) ON CONFLICT(objective_id) DO UPDATE SET status=excluded.status, mastery=excluded.mastery, provisional=excluded.provisional,
      criterion_met_at=excluded.criterion_met_at, criterion_days=excluded.criterion_days, last_assessed_at=excluded.last_assessed_at, source='diagnostic', updated_at=excluded.updated_at`,
    [p.objectiveId, status, status === 'mastered' ? 0.9 : 0, p.provisional ? 1 : 0, status === 'mastered' ? iso : null, status === 'mastered' ? 2 : 0, iso, iso]);
    if (status === 'mastered') {
      // Review-Items mit kurzer Anfangsstabilität, damit die Übernahme bald stichprobenartig bestätigt wird (Rahmenwerk 7)
      for (const e of db.all<{ id: string }>('SELECT id FROM content.exercises WHERE objective_id=? AND is_review_item=1 AND generator IS NOT NULL', [p.objectiveId])) {
        const s = provisionalReviewState(now, p.provisional ? 3 : 7);
        db.run(`INSERT INTO main.review_items(objective_id, exercise_id, scope_json, state, stability, difficulty, due_at, last_review_at, reps, lapses, created_at)
          VALUES (?,?,'{}',?,?,?,?,?,?,?,?) ON CONFLICT(exercise_id, scope_json) DO NOTHING`,
        [p.objectiveId, e.id, s.state, s.stability, s.difficulty, s.dueAt, s.lastReviewAt, s.reps, s.lapses, iso]);
      }
    }
  }
}

/** Einstufung eines Lernziels von Hand korrigieren (Rahmenwerk 9: manual_override). */
export function overrideMastery(db: SqlDb, objectiveId: string, status: MasteryStatus, now = new Date()): void {
  const iso = now.toISOString();
  transaction(db, () => {
    db.run(`INSERT INTO main.mastery_records(objective_id, status, mastery, provisional, criterion_met_at, criterion_days, last_assessed_at, source, updated_at)
      VALUES (?,?,?,0,?,?,?, 'manual_override', ?) ON CONFLICT(objective_id) DO UPDATE SET status=excluded.status, mastery=excluded.mastery, provisional=0,
      criterion_met_at=excluded.criterion_met_at, criterion_days=excluded.criterion_days, source='manual_override', updated_at=excluded.updated_at`,
    [objectiveId, status, status === 'mastered' ? 0.9 : 0, status === 'mastered' ? iso : null, status === 'mastered' ? 2 : 0, iso, iso]);
    db.run("INSERT INTO main.learning_history(occurred_at, event, target_type, target_id, detail_json) VALUES (?, 'objective_override', 'objective', ?, ?)", [iso, objectiveId, JSON.stringify({ status })]);
  });
}

// ---------------------------------------------------------------------------
// Überblick

export interface MasteryRow { objectiveId: string; title: string; strand: string; stage: number; type: ObjectiveType; lessonId: string; status: MasteryStatus; mastery: number; provisional: boolean; source: string | null }

export function masteryOverview(db: SqlDb, stage?: number): MasteryRow[] {
  return db.all<{ id: string; text_de: string; strand_id: string; stage_id: number; type_id: ObjectiveType; lesson_id: string; status: MasteryStatus | null; mastery: number | null; provisional: number | null; source: string | null }>(
    `SELECT lo.id, lo.text_de, lo.strand_id, lo.stage_id, lo.type_id, lo.lesson_id, m.status, m.mastery, m.provisional, m.source
       FROM content.learning_objectives lo LEFT JOIN main.mastery_records m ON m.objective_id = lo.id
      WHERE (? IS NULL OR lo.stage_id = ?) ORDER BY lo.stage_id, lo.sort_order`, [stage ?? null, stage ?? null])
    .map((r) => ({ objectiveId: r.id, title: r.text_de, strand: r.strand_id, stage: r.stage_id, type: r.type_id, lessonId: r.lesson_id, status: r.status ?? 'unknown', mastery: r.mastery ?? 0, provisional: r.provisional === 1, source: r.source }));
}

// ---------------------------------------------------------------------------
// Tagesplan und Sitzung

export interface SessionPlan { sessionId: number; plan: Plan; done: string[]; startedAt: string; endedAt: string | null }

/** Schlüssel eines Planeintrags, um Erledigtes zu merken. */
export const entryKey = (blockKind: string, i: number) => `${blockKind}:${i}`;

export function todayPlan(db: SqlDb, now = new Date()): SessionPlan {
  const today = localDay(now);
  const open = db.all<{ id: number; plan_json: string; started_at: string; ended_at: string | null }>(
    "SELECT id, plan_json, started_at, ended_at FROM main.learning_sessions WHERE kind='daily' ORDER BY started_at DESC, id DESC LIMIT 5")
    .find((s) => localDay(new Date(s.started_at)) === today);
  if (open) {
    const stored = JSON.parse(open.plan_json) as { plan: Plan; done: string[] };
    return { sessionId: open.id, plan: stored.plan, done: stored.done, startedAt: open.started_at, endedAt: open.ended_at };
  }
  refreshEndangered(db, now);
  const plan = planDay(plannerInput(db, now));
  const id = db.run("INSERT INTO main.learning_sessions(started_at, planned_minutes, plan_json, kind) VALUES (?,?,?, 'daily')",
    [now.toISOString(), plan.minutes, JSON.stringify({ plan, done: [] })]).lastInsertRowid;
  return { sessionId: id, plan, done: [], startedAt: now.toISOString(), endedAt: null };
}

/**
 * Gefährdete Ziele erkennen, auch ohne neuen Versuch (Rahmenwerk 6.1, Roadmap 4.3): Ist die geschätzte Abrufwahrscheinlichkeit
 * eines gemeisterten Ziels unter die Schwelle gefallen, wird es „zu wiederholen". Läuft einmal am Tag beim Erstellen des Tagesplans.
 */
export function refreshEndangered(db: SqlDb, now = new Date()): string[] {
  const retention = param(db, 'fsrs_target_retention', 0.9);
  const limit = param(db, 'endangered_retrievability', 0.8);
  const changed: string[] = [];
  const rows = db.all<ItemRow & { objective_id: string }>(
    `SELECT ri.id, ri.state, ri.stability, ri.difficulty, ri.due_at, ri.last_review_at, ri.reps, ri.lapses, ri.objective_id
       FROM main.review_items ri JOIN main.mastery_records m ON m.objective_id = ri.objective_id
      WHERE m.status = 'mastered' AND ri.suspended = 0 AND ri.state <> 'new'`);
  const byObj = new Map<string, number>();
  for (const r of rows) byObj.set(r.objective_id, Math.min(byObj.get(r.objective_id) ?? 1, retrievability(toState(r), now, retention)));
  transaction(db, () => {
    for (const [id, R] of byObj) {
      if (R >= limit) continue;
      db.run("UPDATE main.mastery_records SET status='endangered', updated_at=? WHERE objective_id=?", [now.toISOString(), id]);
      db.run("INSERT INTO main.learning_history(occurred_at, event, target_type, target_id, detail_json) VALUES (?, 'objective_endangered', 'objective', ?, ?)",
        [now.toISOString(), id, JSON.stringify({ retrievability: Math.round(R * 100) / 100, reason: 'Abrufwahrscheinlichkeit unter Schwelle' })]);
      changed.push(id);
    }
  });
  return changed;
}

export function markPlanEntry(db: SqlDb, sessionId: number, key: string, done: boolean): void {
  const s = first<{ plan_json: string }>(db, 'SELECT plan_json FROM main.learning_sessions WHERE id=?', [sessionId]);
  if (!s) throw new Error('Sitzung nicht gefunden.');
  const stored = JSON.parse(s.plan_json) as { plan: Plan; done: string[] };
  const set = new Set(stored.done);
  if (done) set.add(key); else set.delete(key);
  db.run('UPDATE main.learning_sessions SET plan_json=? WHERE id=?', [JSON.stringify({ ...stored, done: [...set] }), sessionId]);
}

export function endSession(db: SqlDb, sessionId: number, now = new Date()): void {
  db.run('UPDATE main.learning_sessions SET ended_at=? WHERE id=? AND ended_at IS NULL', [now.toISOString(), sessionId]);
}

/** Planer-Eingabe aus der Datenbank zusammenstellen. */
export function plannerInput(db: SqlDb, now: Date) {
  const iso = now.toISOString();
  const retention = param(db, 'fsrs_target_retention', 0.9);
  const minutes = Number(value(db, 'SELECT daily_minutes FROM main.user_profile WHERE id=1') ?? param(db, 'daily_minutes', 45));
  const firstDay = value<string>(db, "SELECT coalesce((SELECT reentry_started_at FROM main.user_profile WHERE id=1), (SELECT min(started_at) FROM main.learning_sessions WHERE kind='daily'))");
  const dayIndex = firstDay ? Math.max(0, Math.floor((now.getTime() - new Date(firstDay).getTime()) / 86400000)) : 0;

  const endangered = new Set(db.all<{ objective_id: string }>("SELECT objective_id FROM main.mastery_records WHERE status='endangered'").map((r) => r.objective_id));
  const reviews: ReviewDue[] = db.all<ItemRow & { objective_id: string; exercise_id: string; text_de: string; deps: number }>(
    `SELECT ri.id, ri.exercise_id, ri.state, ri.stability, ri.difficulty, ri.due_at, ri.last_review_at, ri.reps, ri.lapses, ri.objective_id, lo.text_de,
            (SELECT count(*) FROM content.objective_prerequisites p WHERE p.requires_id = ri.objective_id AND p.strength='hard') AS deps
       FROM main.review_items ri JOIN content.learning_objectives lo ON lo.id = ri.objective_id
      WHERE ri.suspended = 0 AND ri.state <> 'new' AND ri.due_at <= ?`, [iso])
    .map((r) => {
      const R = retrievability(toState(r), now, retention);
      return { itemId: r.id, exerciseId: r.exercise_id, objectiveId: r.objective_id, title: r.text_de, dueAt: r.due_at, endangered: endangered.has(r.objective_id) || R < param(db, 'endangered_retrievability', 0.8), dependents: r.deps, retrievability: R };
    });

  const minPrereq = param(db, 'prerequisite_mastery_min', 0.8);
  const electric = Number(value(db, 'SELECT electric_track FROM main.user_profile WHERE id=1') ?? 0) === 1;
  const candidates: Candidate[] = db.all<{ id: string; text_de: string; strand_id: string; stage_id: number; sort_order: number; status: MasteryStatus | null; has_ex: number; optional_track: string | null }>(
    `SELECT lo.id, lo.text_de, lo.strand_id, lo.stage_id, lo.sort_order, m.status, lo.optional_track,
            EXISTS (SELECT 1 FROM content.exercises e WHERE e.objective_id = lo.id) AS has_ex
       FROM content.learning_objectives lo LEFT JOIN main.mastery_records m ON m.objective_id = lo.id
      WHERE coalesce(m.status, 'unknown') IN ('unknown','reactivatable','in_progress')
        AND NOT EXISTS (SELECT 1 FROM content.objective_prerequisites p LEFT JOIN main.mastery_records pm ON pm.objective_id = p.requires_id
                         WHERE p.objective_id = lo.id AND p.strength = 'hard' AND coalesce(pm.mastery, 0) < ? AND coalesce(pm.status,'') <> 'mastered')`, [minPrereq])
    .filter((r) => r.optional_track === null || (r.optional_track === 'electric' && electric))
    .map((r) => ({ objectiveId: r.id, title: r.text_de, strand: r.strand_id, stage: r.stage_id, order: r.sort_order, status: (r.status ?? 'unknown') as Candidate['status'], hasExercise: r.has_ex === 1 }));

  const lastNewStrand = (() => {
    const s = first<{ plan_json: string }>(db, "SELECT plan_json FROM main.learning_sessions WHERE kind='daily' ORDER BY started_at DESC, id DESC LIMIT 1");
    return s ? ((JSON.parse(s.plan_json) as { plan: Plan }).plan.newStrand ?? null) : null;
  })();

  const trig = param(db, 'confusion_trigger', { errors: 3, window: 20 });
  const confusions: Confusion[] = db.all<{ objective_id: string; a: string; b: string; n: number }>(
    `SELECT m.objective_id, m.expected_category AS a, m.given_category AS b, count(*) AS n FROM main.mistakes m
      WHERE m.expected_category IS NOT NULL AND m.attempt_id IN (SELECT id FROM main.exercise_attempts x WHERE x.objective_id = m.objective_id ORDER BY created_at DESC LIMIT ?)
      GROUP BY 1,2,3 HAVING n >= ?`, [trig.window, trig.errors])
    .map((r) => ({ objectiveId: r.objective_id, a: r.a, b: r.b, count: r.n, of: trig.window }));

  const play = db.all<{ objective_id: string }>('SELECT objective_id FROM main.play_progress').map((r) => loadPlay(db, r.objective_id)!);
  const playMeta: Record<string, PlayMeta> = Object.fromEntries(db.all<{ objective_id: string; text_de: string; ex: string | null }>(
    'SELECT p.objective_id, lo.text_de, p.exercise_id AS ex FROM main.play_progress p JOIN content.learning_objectives lo ON lo.id=p.objective_id')
    .map((r) => [r.objective_id, { title: r.text_de, highLoad: /barre|streck|bend/i.test(r.objective_id + ' ' + (r.ex ?? '')) }]));

  const tb = param(db, 'technique_budget_first_weeks', { minutes: 15, weeks: 4 });
  return {
    now, minutes, dayIndex, reviews, candidates, lastNewStrand, confusions, play, playMeta,
    params: { techniqueCapFirstWeeks: tb.minutes, reentryWeeks: tb.weeks, earMaxMinutes: param(db, 'ear_session_max_minutes', 15),
      confusionTrigger: trig.errors, activePlayMax: param(db, 'active_play_objectives_max', 5) },
  };
}
