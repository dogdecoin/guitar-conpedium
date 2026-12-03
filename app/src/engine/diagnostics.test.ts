import { test, expect } from 'vitest';
import { startBlock, nextStep, recordAnswer, placements, abandonBlock, type BlockState, type BlockKind } from './diagnostics.ts';

const LADDER = ['a1', 'a2', 'a3', 'a4', 'a5'];

/** Simulierter Lernender: kann alle Anker bis einschließlich Index `level`. */
function run(kind: BlockKind, level: number, opts: { recognizes?: boolean; flaky?: number } = {}): BlockState {
  let b = startBlock('diag.x', kind, LADDER);
  let k = 0, guard = 0;
  for (let s = nextStep(b); s.kind === 'ask'; s = nextStep(b)) {
    if (++guard > 200) throw new Error('Endlosschleife');
    let ok = s.anchorIndex <= level;
    if (opts.flaky && s.anchorIndex === opts.flaky) ok = k++ % 2 === 0; // genau 50 %
    b = recordAnswer(b, ok, ok ? undefined : opts.recognizes ?? false);
  }
  return b;
}

test('Start beim mittleren Anker', () => {
  const s = nextStep(startBlock('d', 'standard', LADDER));
  expect(s).toMatchObject({ kind: 'ask', objectiveId: 'a3', itemNo: 1, of: 4 });
  expect(nextStep(startBlock('d', 'standard', ['x', 'y']))).toMatchObject({ objectiveId: 'x' });
});

test('kann alles: steigt bis zum obersten Anker', () => {
  const b = run('standard', 99);
  expect(b.anchors.map((a) => a.outcome)).toEqual([null, null, 'mastered', 'mastered', 'mastered']);
  const p = placements([b], new Map());
  expect(p.filter((x) => x.outcome === 'mastered')).toHaveLength(5);
  expect(p.find((x) => x.objectiveId === 'a1')!.provisional).toBe(true);
});

test('kann nichts: steigt bis zum untersten Anker ab', () => {
  const b = run('standard', -1);
  expect(b.anchors.map((a) => a.outcome)).toEqual(['unknown', 'unknown', 'unknown', null, null]);
  expect(placements([b], new Map()).every((p) => p.outcome === 'unknown')).toBe(true);
});

test('Grenze in der Mitte: Abbruch, sobald beherrscht und nicht beherrscht benachbart sind', () => {
  const b = run('standard', 3);
  expect(b.anchors.map((a) => a.outcome)).toEqual([null, null, 'mastered', 'mastered', 'unknown']);
  const c = run('standard', 1, { recognizes: true });
  expect(c.anchors.map((a) => a.outcome)).toEqual([null, 'mastered', 'reactivatable', null, null]);
});

test('2 von 4 verlängert um 4 Aufgaben', () => {
  const b = run('standard', 1, { flaky: 2 });
  const a3 = b.anchors[2];
  expect(a3.asked).toBe(8);
  expect(a3.extended).toBe(true);
  expect(a3.outcome).toBe('unknown'); // 4 von 8 < 5 von 8
});

test('Gehör: 6 Aufgaben je Anker; Spielen: eine Selbsteinschätzung', () => {
  expect(nextStep(startBlock('d', 'ear', LADDER))).toMatchObject({ of: 6 });
  const b = run('ear', 99);
  expect(b.anchors[2].asked).toBe(6);
  const p = run('play', 2);
  expect(p.anchors.map((a) => a.asked)).toEqual([0, 0, 1, 1, 0]);
});

test('Voraussetzungen beherrschter Anker werden vorläufig übernommen, geprüfte Ergebnisse nicht überschrieben', () => {
  const theory = run('standard', 99); // a1..a5 beherrscht
  let ear = startBlock('diag.7', 'ear', ['e1', 'e2', 'e3']);
  for (let s = nextStep(ear); s.kind === 'ask'; s = nextStep(ear)) ear = recordAnswer(ear, false, false);
  const prereqs = new Map([['a5', ['b1']], ['b1', ['b2']], ['a3', ['e1']]]);
  const p = new Map(placements([theory, ear], prereqs).map((x) => [x.objectiveId, x]));
  expect(p.get('b1')).toMatchObject({ outcome: 'mastered', provisional: true });
  expect(p.get('b2')).toMatchObject({ outcome: 'mastered', provisional: true });
  expect(p.get('e1')).toMatchObject({ outcome: 'unknown', provisional: false }); // „kann Theorie, aber nicht hören"
});

test('Abbruch bei Ermüdung behält bisherige Ergebnisse', () => {
  let b = startBlock('d', 'standard', LADDER);
  for (let i = 0; i < 4; i++) b = recordAnswer(b, true);
  b = abandonBlock(b);
  expect(nextStep(b).kind).toBe('done');
  expect(b.anchors[2].outcome).toBe('mastered');
  expect(b.abandoned).toBe(true);
});
