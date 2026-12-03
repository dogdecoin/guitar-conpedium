// Einstufung (Rahmenwerk 9, Curriculum Anhang C): adaptive Ankerleitern je Block. Reiner Zustandsautomat.
export type BlockKind = 'standard' | 'ear' | 'play';
export type AnchorOutcome = 'mastered' | 'reactivatable' | 'unknown' | 'inconclusive';

export interface AnchorState { objectiveId: string; asked: number; correct: number; extended: boolean; recognized: boolean | null; outcome: AnchorOutcome | null }
export interface BlockState { blockId: string; kind: BlockKind; anchors: AnchorState[]; current: number | null; finished: boolean; abandoned: boolean }

/** Aufgaben je Anker: 4, beim Hören 6; Spielaufgaben werden einmal nach Rubrik selbst eingeschätzt [D]. */
export const ITEMS_PER_ANCHOR: Record<BlockKind, number> = { standard: 4, ear: 6, play: 1 };

export function startBlock(blockId: string, kind: BlockKind, anchorIds: string[]): BlockState {
  if (!anchorIds.length) throw new Error('Diagnoseblock ohne Anker: ' + blockId);
  return {
    blockId, kind, finished: false, abandoned: false,
    anchors: anchorIds.map((objectiveId) => ({ objectiveId, asked: 0, correct: 0, extended: false, recognized: null, outcome: null })),
    current: Math.floor((anchorIds.length - 1) / 2), // mittlerer Anker (bei gerader Zahl der untere der beiden)
  };
}

export type Step = { kind: 'ask'; objectiveId: string; anchorIndex: number; itemNo: number; of: number } | { kind: 'done' };

export function nextStep(b: BlockState): Step {
  if (b.finished || b.current === null) return { kind: 'done' };
  const a = b.anchors[b.current];
  const of = ITEMS_PER_ANCHOR[b.kind] * (a.extended ? 2 : 1);
  return { kind: 'ask', objectiveId: a.objectiveId, anchorIndex: b.current, itemNo: a.asked + 1, of };
}

/** Antwort eintragen. `recognized` ist die Antwort auf „Kanntest du das?" nach einem Fehler (sonst undefined). */
export function recordAnswer(b: BlockState, correct: boolean, recognized?: boolean): BlockState {
  if (b.current === null || b.finished) throw new Error('Block ist abgeschlossen');
  const anchors = b.anchors.map((x) => ({ ...x }));
  const a = anchors[b.current];
  a.asked++;
  if (correct) a.correct++;
  if (recognized !== undefined) a.recognized = (a.recognized ?? false) || recognized;
  const n = ITEMS_PER_ANCHOR[b.kind];
  const next: BlockState = { ...b, anchors };
  if (a.asked < n * (a.extended ? 2 : 1)) return next;

  const share = a.correct / a.asked;
  let passed: boolean | null;
  if (b.kind === 'play') passed = correct;
  else if (!a.extended) passed = share >= 0.75 ? true : share <= 0.25 ? false : null;
  else passed = share >= 0.625; // [D] nach Verlängerung: mindestens 5 von 8 (Hören 8 von 12)
  if (passed === null) { a.extended = true; return next; }
  a.outcome = passed ? 'mastered' : a.recognized ? 'reactivatable' : 'unknown';
  return advance(next);
}

function advance(b: BlockState): BlockState {
  const as = b.anchors;
  const highestMastered = lastIndex(as, (x) => x.outcome === 'mastered');
  const lowestFailed = as.findIndex((x) => x.outcome !== null && x.outcome !== 'mastered');
  const cur = b.current!;
  const passed = as[cur].outcome === 'mastered';
  let target = passed ? cur + 1 : cur - 1;
  // schon entschiedene Anker überspringen nicht nötig: die Leiter bewegt sich nur in unentschiedene Richtung
  const done = target < 0 || target >= as.length || as[target].outcome !== null
    || (highestMastered >= 0 && lowestFailed >= 0 && lowestFailed - highestMastered === 1);
  if (done) return { ...b, current: null, finished: true };
  return { ...b, current: target };
}

/** Block vorzeitig beenden (Ermüdung). Bisherige Ergebnisse bleiben gültig. */
export function abandonBlock(b: BlockState): BlockState {
  return { ...b, current: null, finished: true, abandoned: true };
}

const lastIndex = <T>(xs: T[], f: (x: T) => boolean) => { for (let i = xs.length - 1; i >= 0; i--) if (f(xs[i])) return i; return -1; };

export interface Placement { objectiveId: string; outcome: AnchorOutcome; provisional: boolean; via: string }

/**
 * Ergebnis eines Blocks in Startzustände übersetzen:
 * - geprüfte Anker wie ermittelt;
 * - Anker unterhalb des höchsten beherrschten gelten als beherrscht (vorläufig);
 * - harte Voraussetzungen beherrschter Anker (transitiv) gelten als beherrscht (vorläufig), Rahmenwerk 7.
 */
export function placements(blocks: BlockState[], hardPrereqs: Map<string, string[]>): Placement[] {
  const out = new Map<string, Placement>();
  const set = (p: Placement) => {
    const old = out.get(p.objectiveId);
    if (!old || (old.provisional && !p.provisional) || (old.outcome !== 'mastered' && p.outcome === 'mastered' && old.provisional)) out.set(p.objectiveId, p);
  };
  for (const b of blocks) {
    const hi = lastIndex(b.anchors, (x) => x.outcome === 'mastered');
    b.anchors.forEach((a, i) => {
      if (a.outcome) set({ objectiveId: a.objectiveId, outcome: a.outcome, provisional: false, via: b.blockId });
      else if (i < hi) set({ objectiveId: a.objectiveId, outcome: 'mastered', provisional: true, via: b.blockId });
    });
  }
  const queue = [...out.values()].filter((p) => p.outcome === 'mastered').map((p) => p.objectiveId);
  const seen = new Set(queue);
  while (queue.length) {
    const id = queue.shift()!;
    for (const req of hardPrereqs.get(id) ?? []) {
      if (seen.has(req)) continue;
      seen.add(req);
      const tested = out.get(req);
      if (tested && !tested.provisional) continue; // ein geprüftes Ergebnis wird nicht überschrieben
      set({ objectiveId: req, outcome: 'mastered', provisional: true, via: id });
      queue.push(req);
    }
  }
  return [...out.values()];
}

/** Ergebnisbericht in Worten je Block. */
export function describeBlock(b: BlockState, title: (objectiveId: string) => string): string {
  const m = b.anchors.filter((a) => a.outcome === 'mastered').map((a) => title(a.objectiveId));
  const r = b.anchors.filter((a) => a.outcome === 'reactivatable').map((a) => title(a.objectiveId));
  const u = b.anchors.filter((a) => a.outcome === 'unknown').map((a) => title(a.objectiveId));
  const parts: string[] = [];
  if (m.length) parts.push(`Sicher: ${m.join('; ')}.`);
  if (r.length) parts.push(`Bekannt, aber aufzufrischen: ${r.join('; ')}.`);
  if (u.length) parts.push(`Neu zu lernen: ${u.join('; ')}.`);
  if (b.abandoned) parts.push('Der Block wurde vorzeitig beendet; nicht geprüfte Anker bleiben offen.');
  return parts.join(' ') || 'Noch keine Ergebnisse.';
}
