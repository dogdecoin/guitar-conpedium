import { test, expect } from 'vitest';
import { deriveRating, newReviewState, review, retrievability, provisionalReviewState } from './fsrs.ts';
import { evaluateMastery, type AttemptLite } from './mastery.ts';
import { newPlayProgress, recordRun, sessionStartBpm, pickPlayObjectives } from './rotation.ts';

const T0 = new Date('2027-01-04T18:00:00Z');
const addDays = (d: Date, n: number) => new Date(d.getTime() + n * 86400000);

test('FSRS-Stufe aus Richtigkeit und Zeit', () => {
  const base = { correct: true, responseMs: 1500, targetMs: 2000, attemptNo: 1, goodStreak: 0 };
  expect(deriveRating({ ...base, correct: false })).toBe(1);
  expect(deriveRating({ ...base, responseMs: 4500 })).toBe(2);
  expect(deriveRating({ ...base, attemptNo: 2 })).toBe(2);
  expect(deriveRating(base)).toBe(3);
  expect(deriveRating({ ...base, responseMs: 900 })).toBe(3);          // schnell, aber noch keine 3 Good
  expect(deriveRating({ ...base, responseMs: 900, goodStreak: 3 })).toBe(4);
  expect(deriveRating({ ...base, targetMs: null, responseMs: 99999 })).toBe(3); // ohne Zielzeit zählt nur Richtigkeit
});

test('FSRS: Abstände wachsen bei Erfolg, Lapse setzt zurück', () => {
  let s = newReviewState(T0);
  expect(retrievability(s, T0)).toBe(0);
  let now = T0;
  const intervals: number[] = [];
  for (let i = 0; i < 5; i++) {
    const r = review(s, 3, now);
    intervals.push(r.scheduledDays);
    s = r.next;
    now = new Date(s.dueAt);
  }
  expect(s.state).toBe('review');
  for (let i = 2; i < intervals.length; i++) expect(intervals[i]).toBeGreaterThan(intervals[i - 1]);
  const R = retrievability(s, now);
  expect(R).toBeGreaterThan(0.85);
  expect(R).toBeLessThan(0.95);
  const lapse = review(s, 1, now);
  expect(lapse.next.lapses).toBe(1);
  expect(lapse.scheduledDays).toBeLessThan(intervals[intervals.length - 1]);
  // Vorläufig übernommen: fällig nach 3 Tagen
  expect(provisionalReviewState(T0).dueAt).toBe(addDays(T0, 3).toISOString());
});

const attempts = (dayOffsets: number[], correct: boolean[] | boolean, ms = 1500): AttemptLite[] =>
  dayOffsets.map((d, i) => ({ correct: Array.isArray(correct) ? correct[i] : correct, score: null, responseMs: ms, at: addDays(T0, d).toISOString() }));

test('Konzept: beherrscht erst an zwei Tagen', () => {
  const one = evaluateMastery({ type: 'K', attempts: attempts([0, 0, 0, 0, 0], true), retrievabilities: [], now: T0 });
  expect(one.status).toBe('in_progress');
  expect(one.criterionDays).toBe(1);
  const two = evaluateMastery({ type: 'K', attempts: attempts([0, 0, 0, 0, 0, 2, 2, 2, 2, 2], true), retrievabilities: [0.95], now: addDays(T0, 2) });
  expect(two.status).toBe('mastered');
  expect(two.mastery).toBeCloseTo(0.95);
  const endangered = evaluateMastery({ type: 'K', attempts: [], retrievabilities: [0.7],
    previous: { status: 'mastered', criterionMetAt: T0.toISOString(), criterionDays: 2, provisional: false }, now: addDays(T0, 60) });
  expect(endangered.status).toBe('endangered');
});

test('Flüssigkeit: Genauigkeit und Median-Zeit', () => {
  const twenty = Array.from({ length: 20 }, () => 0);
  expect(evaluateMastery({ type: 'F', attempts: attempts(twenty, true, 1800), retrievabilities: [], now: T0 }).status).toBe('mastered');
  expect(evaluateMastery({ type: 'F', attempts: attempts(twenty, true, 2600), retrievabilities: [], now: T0 }).status).toBe('in_progress');
  const oneWrong = attempts(twenty, twenty.map((_, i) => i !== 3), 1500);
  expect(evaluateMastery({ type: 'F', attempts: oneWrong, retrievabilities: [], now: T0 }).status).toBe('mastered'); // 95 %
});

test('Gehör: mindestens 30 Aufgaben', () => {
  const xs = Array.from({ length: 29 }, () => 0);
  expect(evaluateMastery({ type: 'H', attempts: attempts(xs, true), retrievabilities: [], now: T0 }).status).toBe('in_progress');
  expect(evaluateMastery({ type: 'H', attempts: attempts([...xs, 0], true), retrievabilities: [], now: T0 }).status).toBe('mastered');
});

test('Unbekannt und reaktivierbar bleiben ohne Versuche erhalten', () => {
  expect(evaluateMastery({ type: 'K', attempts: [], retrievabilities: [], now: T0 }).status).toBe('unknown');
  expect(evaluateMastery({ type: 'K', attempts: [], retrievabilities: [], now: T0,
    previous: { status: 'reactivatable', criterionMetAt: null, criterionDays: 0, provisional: false } }).status).toBe('reactivatable');
});

test('Tempo-Leiter: drei saubere Durchgänge, +5 %, Zieltempo an zwei Tagen, Pflege', () => {
  let p = newPlayProgress('gtr.akkord.offen.dur', 60, 70);
  let now = T0;
  const run = (clean: boolean) => { const r = recordRun(p, p.currentBpm, clean, now); p = r.next; return r; };
  run(true); run(true);
  expect(p.currentBpm).toBe(60);
  run(false);
  expect(p.cleanRuns).toBe(0);
  run(true); run(true); run(true);
  expect(p.currentBpm).toBe(63);
  for (let i = 0; i < 9; i++) run(true); // 63 → 66 → 69 → 70
  expect(p.currentBpm).toBe(70);
  run(true); run(true); const day1 = run(true);
  expect(p.targetReachedDays).toBe(1);
  expect(day1.mastered).toBe(false);
  run(true); run(true); run(true); // gleicher Tag zählt nicht doppelt
  expect(p.targetReachedDays).toBe(1);
  now = addDays(T0, 1);
  run(true); run(true); const day2 = run(true);
  expect(day2.mastered).toBe(true);
  expect(p.inRotation).toBe(false);
  expect(p.maintenanceDueAt).toBe(addDays(now, 7).toISOString());
  expect(pickPlayObjectives([p], addDays(now, 3), 3)).toEqual([]);
  expect(pickPlayObjectives([p], addDays(now, 8), 3)).toHaveLength(1);
  now = addDays(now, 30);
  expect(sessionStartBpm(p, now)).toBe(60); // 80 % von 70 = 56, nicht unter Starttempo
  const fail = run(false);
  expect(p.inRotation).toBe(true);
  expect(fail.message).toContain('Rotation');
});
