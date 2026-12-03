// Etappe 4: Empfehlungen, Gefährdung, Wochenrückblick und Meilensteine gegen echte Datenbanken.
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
import * as P from './progress.ts';

const contentPath = join(mkdtempSync(join(tmpdir(), 'compendium-progress-')), 'content.sqlite');
beforeAll(() => buildContentDb(contentPath));
function userDb() {
  const db = nodeDb();
  migrate(db, loadMigrations());
  db.exec(`ATTACH DATABASE ${literal(contentPath)} AS content`);
  return db;
}
const T0 = new Date('2027-01-04T17:00:00Z');
const at = (days: number, h = 0) => new Date(T0.getTime() + days * 86400000 + h * 3600000);

test('Verwechslungen und vergessene Ziele werden mit Zahlen empfohlen; Gefährdung ohne neuen Versuch', () => {
  const db = userDb();
  const def = L.exercisesForObjective(db, 'int.alle.namen')[0];
  const base = { sessionId: null, exerciseId: def.id, item: {}, expected: 'x', given: 'y', responseMs: 1500, attemptNo: 1, context: 'practice' as const };
  for (let i = 0; i < 3; i++) L.recordAttempt(db, { ...base, correct: false, score: 0, confusion: ['P4', 'P5'] }, at(0, i * 0.01));
  const r1 = P.recommendations(db, at(0, 1));
  expect(r1[0].kind).toBe('confusion');
  expect(r1[0].text).toContain('reine Quarte und reine Quinte (3 von 3 Fehlern');
  // gemeistert, dann lange Pause → Erinnerung sinkt → Empfehlung und Gefährdung
  for (let i = 0; i < 25; i++) L.recordAttempt(db, { ...base, correct: true, score: 1, given: 'x' }, at(1, i * 0.01));
  for (let i = 0; i < 6; i++) L.recordAttempt(db, { ...base, correct: true, score: 1, given: 'x' }, at(3));
  expect(L.masteryOverview(db).find((m) => m.objectiveId === def.objectiveId)!.status).toBe('mastered');
  const later = at(200);
  expect(P.recommendations(db, later).some((r) => r.kind === 'stale' && /seit \d+ Tagen/.test(r.text))).toBe(true);
  L.todayPlan(db, later);
  expect(L.masteryOverview(db).find((m) => m.objectiveId === def.objectiveId)!.status).toBe('endangered');
  expect(value(db, "SELECT count(*) FROM main.learning_history WHERE event='objective_endangered'")).toBe(1);
  expect(L.refreshEndangered(db, later)).toEqual([]); // nur einmal
});

test('Wochenrückblick zählt Tage, Aufgaben, Gemeistertes und Tempo', () => {
  const db = userDb();
  const def = L.exercisesForObjective(db, 'int.alle.namen')[0];
  const base = { sessionId: null, exerciseId: def.id, item: {}, expected: 'x', given: 'x', responseMs: 1500, attemptNo: 1, context: 'practice' as const };
  for (let i = 0; i < 11; i++) L.recordAttempt(db, { ...base, correct: i > 0, score: i > 0 ? 1 : 0 }, at(0, i * 0.01));
  for (let i = 0; i < 6; i++) L.recordAttempt(db, { ...base, correct: true, score: 1 }, at(2));
  for (let i = 0; i < 3; i++) L.recordPlayRun(db, { sessionId: null, exerciseId: 'ex.gtr.akkord.offen.dur', bpm: 50, clean: true, rubric: [true, true, true] }, at(1));
  L.recordPlayRun(db, { sessionId: null, exerciseId: 'ex.gtr.akkord.offen.dur', bpm: 53, clean: true, rubric: [true, true, true] }, at(2));
  const w = P.weeklyReview(db, at(3));
  expect(w.daysPracticed).toBe(3);
  expect(w.attempts).toBe(17);
  expect(w.correct).toBe(16);
  expect(w.mastered.map((m) => m.id)).toContain(def.objectiveId);
  expect(w.tempo[0]).toMatchObject({ from: 50, to: 53 });
  expect(P.weeklyReview(db, at(30)).attempts).toBe(0);
});

test('Meilensteine: sieben Projekte mit Kriterien; bestanden nur mit allen Kriterien', () => {
  const db = userDb();
  const ms = P.milestones(db);
  expect(ms).toHaveLength(7);
  expect(ms[0].criteria).toEqual(['Melodie aus Noten in I. Lage spielen.', 'Begleitung nach Akkordsymbolen.', 'Alle Akkorde buchstabieren.', 'Melodie-Grundton nach Gehör finden.']);
  expect(ms[0].hardTotal).toBeGreaterThan(50);
  expect(P.recordMilestone(db, { id: ms[0].id, met: [true, true, false, true], notes: '' }, at(0)).passed).toBe(false);
  expect(P.milestones(db)[0].passedAt).toBeNull();
  expect(P.milestones(db)[0].lastResult!.met).toEqual([true, true, false, true]);
  expect(P.recordMilestone(db, { id: ms[0].id, met: [true, true, true, true], notes: 'Lied: Muss i denn' }, at(1)).passed).toBe(true);
  expect(P.milestones(db)[0].passedAt).not.toBeNull();
  expect(value(db, "SELECT count(*) FROM main.learning_history WHERE event='milestone_passed'")).toBe(1);
});
