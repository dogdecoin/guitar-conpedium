// Simulierter Übungsmonat mit festem Startwert (Prüftor Etappe 2): Zeitbudget- und Anteilsregeln.
import { test, expect } from 'vitest';
import { planDay, splitMinutes, type Candidate, type ReviewDue, type PlayMeta } from './planner.ts';
import { review, newReviewState, retrievability, deriveRating, type ReviewState } from './fsrs.ts';
import { newPlayProgress, recordRun, type PlayProgress } from './rotation.ts';
import { rng } from './rng.ts';

test('Minuten nach Anteilen, Summe stimmt', () => {
  expect(splitMinutes(45)).toEqual({ warmup: 3, review: 9, new: 11, ear: 7, technique: 8, music: 6, journal: 1 });
  for (const t of [10, 20, 30, 45, 60, 90, 120]) expect(Object.values(splitMinutes(t)).reduce((s, x) => s + x, 0)).toBe(t);
});

test('simulierter Monat folgt Budget, Anteilen, Rotation und Belastungsregeln', () => {
  const r = rng(20270104);
  const T0 = new Date('2027-01-04T17:00:00Z');
  const strands = ['TH', 'GL', 'GH', 'KR'];
  const pool: Candidate[] = strands.flatMap((s, si) => Array.from({ length: 12 }, (_, i) => ({
    objectiveId: `${s}.${i}`, title: `${s} ${i}`, strand: s, stage: 1 + Math.floor(i / 6), order: si * 100 + i, status: 'unknown' as const, hasExercise: true })));
  const learned = new Set<string>();
  const items = new Map<number, { objectiveId: string; s: ReviewState; good: number }>();
  let nextId = 1;
  const play: PlayProgress[] = [newPlayProgress('tech.barre', 40, 72), newPlayProgress('gtr.wechsel', 50, 80), newPlayProgress('fs.pima', 50, 90), newPlayProgress('tech.lagen', 50, 90)];
  const playMeta: Record<string, PlayMeta> = { 'tech.barre': { highLoad: true, title: 'Barré' }, 'gtr.wechsel': { highLoad: false, title: 'Wechsel' }, 'fs.pima': { highLoad: false, title: 'PIMA' }, 'tech.lagen': { highLoad: false, title: 'Lagen' } };
  let lastStrand: string | null = null;
  const strandSeq: string[] = [];
  const barreDays: number[] = [];

  for (let d = 0; d < 30; d++) {
    const now = new Date(T0.getTime() + d * 86400000);
    const minutes = d % 7 === 6 ? 20 : 45; // ein kurzer Tag pro Woche
    const due: ReviewDue[] = [...items].filter(([, x]) => x.s.dueAt <= now.toISOString()).map(([id, x]) => {
      const R = retrievability(x.s, now);
      return { itemId: id, exerciseId: 'ex', objectiveId: x.objectiveId, title: x.objectiveId, dueAt: x.s.dueAt, endangered: R < 0.8, dependents: 0, retrievability: R };
    });
    const plan = planDay({ now, minutes, dayIndex: d, reviews: due, candidates: pool.filter((c) => !learned.has(c.objectiveId)), lastNewStrand: lastStrand,
      confusions: d === 10 ? [{ objectiveId: 'GH.0', a: 'Quarte', b: 'Quinte', count: 4, of: 20 }] : [], play, playMeta });

    // Budget und Anteile
    expect(plan.blocks.reduce((s, b) => s + b.minutes, 0)).toBe(minutes);
    const tech = plan.blocks.find((b) => b.kind === 'technique')!;
    expect(tech.minutes).toBeLessThanOrEqual(15);
    const rev = plan.blocks.find((b) => b.kind === 'review');
    const reviewEntries = rev ? rev.entries.filter((e) => e.type === 'review').length : 0;
    expect(reviewEntries * 0.75).toBeLessThanOrEqual(rev?.minutes ?? 0);
    const share = splitMinutes(minutes);
    for (const b of plan.blocks) if (b.kind !== 'new') expect(b.minutes).toBeLessThanOrEqual(share[b.kind]);
    for (const b of plan.blocks) for (const e of b.entries) expect(e.reason.length).toBeGreaterThan(5);
    if (d === 10) expect(plan.blocks.find((b) => b.kind === 'new')!.entries[0].type).toBe('discrimination');

    // neues Lernziel „lernen" und Review-Item anlegen
    const nw = plan.blocks.find((b) => b.kind === 'new')!.entries.find((e) => e.type === 'objective');
    if (nw && nw.type === 'objective') {
      learned.add(nw.objectiveId);
      items.set(nextId++, { objectiveId: nw.objectiveId, s: review(newReviewState(now), 3, now).next, good: 1 });
      strandSeq.push(plan.newStrand!);
    }
    lastStrand = plan.newStrand;

    // Wiederholungen beantworten (85 % richtig)
    for (const e of rev?.entries ?? []) {
      if (e.type !== 'review') continue;
      const it = items.get(e.itemId)!;
      const ok = r.chance(0.85);
      const rating = deriveRating({ correct: ok, responseMs: r.int(800, 3000), targetMs: 2000, attemptNo: 1, goodStreak: it.good });
      it.good = rating === 3 ? it.good + 1 : 0;
      it.s = review(it.s, rating, now).next;
    }
    // Spielziele üben
    for (const e of tech.entries) {
      if (e.type !== 'play') continue;
      if (e.objectiveId === 'tech.barre') barreDays.push(d);
      const i = play.findIndex((x) => x.objectiveId === e.objectiveId);
      for (let k = 0; k < 4; k++) play[i] = recordRun(play[i], play[i].currentBpm, r.chance(0.8), now).next;
    }
  }
  // Rotation über die Stränge
  expect(strandSeq.slice(0, 8)).toEqual(['TH', 'GL', 'GH', 'KR', 'TH', 'GL', 'GH', 'KR']);
  // Barré in den ersten 4 Wochen nie an zwei Tagen hintereinander
  const early = barreDays.filter((d) => d < 28);
  for (let i = 1; i < early.length; i++) expect(early[i] - early[i - 1]).toBeGreaterThanOrEqual(2);
  expect(barreDays.length).toBeGreaterThan(3);
  // Wiederholungen entstehen und werden abgearbeitet
  expect([...items.values()].some((x) => x.s.reps > 2)).toBe(true);
});

test('Wiederholungen: gefährdete zuerst, Rest wird vertagt statt bestraft', () => {
  const now = new Date('2027-02-01T17:00:00Z');
  const reviews: ReviewDue[] = Array.from({ length: 30 }, (_, i) => ({ itemId: i, exerciseId: 'ex', objectiveId: 'o' + i, title: 'o' + i, dueAt: `2027-01-${String(10 + (i % 20)).padStart(2, '0')}T00:00:00Z`, endangered: i === 29, dependents: 0, retrievability: i === 29 ? 0.6 : 0.85 }));
  const plan = planDay({ now, minutes: 45, dayIndex: 60, reviews, candidates: [], lastNewStrand: null, confusions: [], play: [], playMeta: {} });
  const rev = plan.blocks.find((b) => b.kind === 'review')!;
  expect(rev.entries[0]).toMatchObject({ type: 'review', itemId: 29 });
  expect(rev.entries.filter((e) => e.type === 'review')).toHaveLength(12);
  expect(rev.entries.at(-1)!.label).toContain('18 weitere');
  expect(plan.blocks.find((b) => b.kind === 'ear')).toBeUndefined(); // kein Gehörziel offen → Zeit geht ins neue Lernen
  expect(plan.blocks.reduce((s, b) => s + b.minutes, 0)).toBe(45);
});
