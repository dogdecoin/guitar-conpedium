// Lernstand gegen echte Datenbanken: Versuche, FSRS, Beherrschung, Spielziele, Einstufung, Tagesplan.
import { test, expect, beforeAll } from 'vitest';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { nodeDb } from '../../../../db/src/store/node-adapter.ts';
import { migrate } from '../../../../db/src/store/migrate.ts';
import { literal, value } from '../../../../db/src/store/sqldb.ts';
import { buildContentDb } from '../../../../db/src/seed/build-content-db.ts';
import { loadMigrations } from '../../../../db/src/seed/migrate-user-db.ts';
import * as L from './learning.ts';
import { startBlock, recordAnswer, nextStep, type BlockState } from '../../engine/diagnostics.ts';
import { GENERATORS } from '../../engine/generators/index.ts';

const contentPath = join(mkdtempSync(join(tmpdir(), 'compendium-learn-')), 'content.sqlite');
beforeAll(() => buildContentDb(contentPath));

function userDb() {
  const db = nodeDb();
  migrate(db, loadMigrations());
  db.exec(`ATTACH DATABASE ${literal(contentPath)} AS content`);
  return db;
}
const T0 = new Date('2027-01-04T17:00:00Z');
const at = (days: number, h = 0) => new Date(T0.getTime() + days * 86400000 + h * 3600000);

test('Übungsdefinition mit Rubrik und festen Fragen', () => {
  const db = userDb();
  const ex = L.exerciseDef(db, 'ex.gtr.akkord.offen.dur')!;
  expect(ex.objectiveType).toBe('S');
  expect(ex.rubric!.criteria.length).toBeGreaterThan(1);
  const q = L.exerciseDef(db, 'ex.tech.gesund')!;
  expect(q.questions).toHaveLength(4);
  expect(q.questions[0].options[q.questions[0].answerIndex]).toContain('aufhören');
  expect(L.param(db, 'fsrs_target_retention', 0)).toBe(0.9);
});

test('Versuche: FSRS-Item entsteht, Fehler mit Verwechslungspaar, Konzept beherrscht nach zwei Tagen', () => {
  const db = userDb();
  const ex = 'ex.int.namen';
  const def = L.exerciseDef(db, ex) ?? L.exercisesForObjective(db, 'int.alle.namen')[0];
  const base = { sessionId: null, exerciseId: def.id, item: {}, expected: 'x', given: 'x', responseMs: 1500, attemptNo: 1, context: 'practice' as const };
  const o1 = L.recordAttempt(db, { ...base, correct: false, score: 0, confusion: ['P4', 'P5'] }, at(0));
  expect(o1.mastery.status).toBe('in_progress');
  expect(value(db, 'SELECT count(*) FROM main.mistakes WHERE expected_category=?', ['P4'])).toBe(1);
  expect(value(db, 'SELECT count(*) FROM main.review_log')).toBe(1);
  for (let i = 0; i < 10; i++) L.recordAttempt(db, { ...base, correct: true, score: 1 }, at(0, 0.1)); // 10 von 11 ≥ 90 %
  expect(value(db, 'SELECT count(*) FROM main.review_log')).toBe(1); // am selben Tag nicht erneut geplant
  for (let i = 0; i < 6; i++) L.recordAttempt(db, { ...base, correct: true, score: 1 }, at(2));
  const m = L.masteryOverview(db).find((r) => r.objectiveId === def.objectiveId)!;
  expect(m.status).toBe('mastered');
  expect(value(db, "SELECT count(*) FROM main.learning_history WHERE event='objective_mastered'")).toBe(1);
});

test('Spielziel: Tempo-Leiter wird gespeichert', () => {
  const db = userDb();
  const ex = 'ex.gtr.akkord.offen.dur';
  const st = L.playState(db, ex, T0);
  expect(st.sessionBpm).toBe(50);
  let r;
  for (let i = 0; i < 3; i++) r = L.recordPlayRun(db, { sessionId: null, exerciseId: ex, bpm: 50, clean: true, rubric: [true, true, true] }, at(0));
  expect(r!.progress.currentBpm).toBe(53);
  expect(L.playState(db, ex, at(1)).progress.currentBpm).toBe(53);
  expect(r!.mastery.status).toBe('in_progress');
  expect(() => L.recordPlayRun(db, { sessionId: null, exerciseId: ex, bpm: 5, clean: true, rubric: [] })).toThrow();
});

function runBlock(info: L.DiagnosticBlockInfo, knows: (anchorIndex: number) => boolean): BlockState {
  let b = startBlock(info.id, info.kind, info.anchors.map((a) => a.objectiveId));
  for (let s = nextStep(b); s.kind === 'ask'; s = nextStep(b)) {
    const ok = knows(s.anchorIndex);
    b = recordAnswer(b, ok, ok ? undefined : false);
  }
  return b;
}

test('Einstufung: Blöcke, Anker mit Übungen, plausible Startzustände', () => {
  const db = userDb();
  const blocks = L.diagnosticBlocks(db);
  expect(blocks).toHaveLength(8);
  expect(blocks.find((b) => b.id === 'diag.7')!.kind).toBe('ear');
  expect(blocks.find((b) => b.id === 'diag.8')!.kind).toBe('play');
  for (const b of blocks) for (const a of b.anchors) expect(a.exerciseId && GENERATORS[L.exerciseDef(db, a.exerciseId)!.generator!], `${b.id} ${a.objectiveId}`).toBeTruthy();

  // „kann Theorie, aber nicht hören"
  for (const b of blocks) L.saveDiagnosticBlock(db, runBlock(b, () => b.kind !== 'ear'), T0);
  const ov = new Map(L.masteryOverview(db).map((r) => [r.objectiveId, r]));
  expect(ov.get('akk.sept.buchstabieren')!.status).toBe('mastered');
  expect(ov.get('gh.akk.durmoll')!.status).toBe('unknown');
  expect(ov.get('gh.tonhoehe.richtung')!.status).toBe('unknown');
  // Voraussetzungen vorläufig übernommen, mit Review-Items, die bald fällig sind
  const prov = L.masteryOverview(db).filter((r) => r.provisional);
  expect(prov.length).toBeGreaterThan(10);
  expect(Number(value(db, 'SELECT count(*) FROM main.review_items'))).toBeGreaterThan(5);
  expect(blocks.every((b) => L.diagnosticBlocks(db).find((x) => x.id === b.id)!.finishedAt)).toBe(true);
});

test('Einstufung „kann nichts" und „kann alles"', () => {
  const none = userDb();
  for (const b of L.diagnosticBlocks(none)) L.saveDiagnosticBlock(none, runBlock(b, () => false), T0);
  expect(L.masteryOverview(none).filter((r) => r.status === 'mastered')).toHaveLength(0);
  const plan = L.todayPlan(none, T0).plan;
  const first = plan.blocks.find((b) => b.kind === 'new')!.entries[0];
  expect(first.type).toBe('objective');
  if (first.type === 'objective') expect(L.masteryOverview(none, 1).some((r) => r.objectiveId === first.objectiveId)).toBe(true); // Stufe I zuerst

  const all = userDb();
  for (const b of L.diagnosticBlocks(all)) L.saveDiagnosticBlock(all, runBlock(b, () => true), T0);
  const mastered = L.masteryOverview(all).filter((r) => r.status === 'mastered').length;
  expect(mastered).toBeGreaterThan(60);
  // Eigene Übungsdaten werden von einer späteren Einstufung nicht überschrieben
  L.overrideMastery(all, 'gh.akk.durmoll', 'in_progress', T0);
  L.saveDiagnosticBlock(all, runBlock(L.diagnosticBlocks(all).find((b) => b.id === 'diag.7')!, () => true), at(1));
  expect(L.masteryOverview(all).find((r) => r.objectiveId === 'gh.akk.durmoll')!.status).toBe('in_progress');
});

test('Tagesplan: einmal pro Tag erzeugt, fortsetzbar, Erledigtes gemerkt', () => {
  const db = userDb();
  const p1 = L.todayPlan(db, T0);
  expect(p1.plan.blocks.reduce((s, b) => s + b.minutes, 0)).toBe(45);
  L.markPlanEntry(db, p1.sessionId, L.entryKey('new', 0), true);
  const p2 = L.todayPlan(db, at(0, 2));
  expect(p2.sessionId).toBe(p1.sessionId);
  expect(p2.done).toEqual(['new:0']);
  L.endSession(db, p1.sessionId, at(0, 3));
  const p3 = L.todayPlan(db, at(1));
  expect(p3.sessionId).not.toBe(p1.sessionId);
  expect(p3.plan.newStrand).not.toBe(p1.plan.newStrand); // Rotation der Stränge
});
