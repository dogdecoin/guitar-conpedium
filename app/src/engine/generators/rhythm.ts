// Rhythmus-Generatoren: Muster aus erlaubten Notenwerten, taktweise aus Schlag-Zellen zusammengesetzt.
import type { Generator, RhythmEvent } from '../types.ts';
import { rng, type Rng } from '../rng.ts';
import { arr, range } from './common.ts';

type Cell = { beats: number; events: RhythmEvent[]; needs: string[] };
const e = (beats: number, extra: Partial<RhythmEvent> = {}): RhythmEvent => ({ beats, ...extra });

// Zellen in Viertelschlägen. needs = Notenwerte, die erlaubt sein müssen.
const CELLS_SIMPLE: Cell[] = [
  { beats: 1, events: [e(1)], needs: ['quarter'] },
  { beats: 2, events: [e(2)], needs: ['half'] },
  { beats: 1, events: [e(0.5), e(0.5)], needs: ['eighth'] },
  { beats: 1, events: [e(0.75, { dots: 1 }), e(0.25)], needs: ['dotted_eighth', 'sixteenth'] },
  { beats: 1, events: [e(0.25), e(0.25), e(0.25), e(0.25)], needs: ['sixteenth'] },
  { beats: 1, events: [e(0.5), e(0.25), e(0.25)], needs: ['eighth', 'sixteenth'] },
  { beats: 1, events: [e(0.25), e(0.25), e(0.5)], needs: ['eighth', 'sixteenth'] },
  { beats: 1, events: [e(1 / 3, { triplet: true }), e(1 / 3, { triplet: true }), e(1 / 3, { triplet: true })], needs: ['eighth_triplet'] },
  { beats: 2, events: [e(1.5, { dots: 1 }), e(0.5)], needs: ['dotted_quarter', 'eighth'] },
  { beats: 4, events: [e(4)], needs: ['whole'] },
];
// Synkope: Achtel – Achtel über den Schlag gebunden – Achtel (Einsätze 0; 0,5; 1,5)
const SYNCOPE: Cell = { beats: 2, events: [e(0.5), e(0.5, { tie: true }), e(0.5), e(0.5)], needs: ['eighth'] };
// 6/8: ein Schlag = punktierte Viertel = 1,5 Viertel
const CELLS_COMPOUND: Cell[] = [
  { beats: 1.5, events: [e(1.5, { dots: 1 })], needs: ['dotted_quarter'] },
  { beats: 1.5, events: [e(1), e(0.5)], needs: ['quarter', 'eighth'] },
  { beats: 1.5, events: [e(0.5), e(0.5), e(0.5)], needs: ['eighth'] },
  { beats: 1.5, events: [e(0.5), e(1)], needs: ['quarter', 'eighth'] },
];

// Ungerade Takte: 5/4 in Vierteln; 7/8 als Gruppen 2+2+3 Achtel (Klick auf jeder Achtel).
const METER: Record<string, { bar: number; beat: number; groups?: number[] }> = {
  '4/4': { bar: 4, beat: 1 }, '3/4': { bar: 3, beat: 1 }, '2/4': { bar: 2, beat: 1 }, '6/8': { bar: 3, beat: 1.5 },
  '5/4': { bar: 5, beat: 1 }, '7/8': { bar: 3.5, beat: 0.5, groups: [1, 1, 1.5] },
};

function fillBar(r: Rng, meter: string, values: string[], opts: { rests: boolean; syncopation: boolean }): RhythmEvent[] {
  const { bar, beat, groups } = METER[meter] ?? METER['4/4'];
  if (groups) {
    // jede Gruppe aus einer Zelle ihrer Länge: 2 Achtel wie ein einfacher Schlag, 3 Achtel wie ein zusammengesetzter
    return groups.flatMap((g) => {
      const pool = (g === 1.5 ? CELLS_COMPOUND : CELLS_SIMPLE).filter((c) => c.beats === g && c.needs.every((n) => values.includes(n)));
      return r.pick(pool).events.map((x) => ({ ...x }));
    });
  }
  const cells = (beat === 1.5 ? CELLS_COMPOUND : CELLS_SIMPLE).filter((c) => c.needs.every((n) => values.includes(n)));
  const out: RhythmEvent[] = [];
  let pos = 0;
  while (pos < bar - 1e-9) {
    const left = bar - pos;
    let choices = cells.filter((c) => c.beats <= left + 1e-9 && (c.beats < 2 || Math.abs(pos % 2) < 1e-9)); // Halbe/2-Schlag-Zellen auf betonter Zeit
    if (opts.syncopation && left >= 2 && Math.abs(pos % 2) < 1e-9 && r.chance(0.4)) choices = [SYNCOPE];
    const c = r.pick(choices.length ? choices : cells.filter((x) => x.beats <= left + 1e-9));
    const evs = c.events.map((x) => ({ ...x }));
    if (opts.rests && pos > 0 && c.beats === beat && evs.length === 1 && r.chance(0.25)) evs[0].rest = true;
    out.push(...evs);
    pos += c.beats;
  }
  return out;
}

/** Einsatzzeiten (in Viertelschlägen ab Taktbeginn 1) aller angeschlagenen Noten; Überbindungen und Pausen zählen nicht. */
export function onsetsOf(bars: RhythmEvent[][]): number[] {
  const out: number[] = [];
  let t = 0, tieNext = false;
  for (const b of bars) for (const ev of b) {
    if (!ev.rest && !tieNext) out.push(Math.round(t * 1000) / 1000);
    tieNext = !!ev.tie;
    t += ev.beats;
  }
  return out;
}

export const rhythm_pattern: Generator = (params, seed) => {
  const r = rng(seed);
  const meter = r.pick(arr<string>(params.meter, ['4/4']));
  const values = arr<string>(params.values, ['quarter', 'eighth']);
  const nBars = Number(params.bars ?? 2);
  const [b0, b1] = range(params.bpm, [70, 90]);
  const bpm = Math.round(r.int(b0, b1) / 2) * 2;
  let bars: RhythmEvent[][];
  do {
    bars = Array.from({ length: nBars }, () => fillBar(r, meter, values, { rests: !!params.rests, syncopation: !!params.syncopation }));
  } while (onsetsOf(bars).length < 3);
  const beatUnit = METER[meter]?.beat ?? 1;
  return { generator: 'rhythm_pattern', seed,
    prompt: { kind: 'rhythm', text: 'Tippe den Rhythmus nach dem Vorzählen (Leertaste oder Fläche).', meter, bpm, beatUnit, bars, metronome: true },
    answer: { kind: 'rhythm', onsets: onsetsOf(bars), bpm, countInBeats: METER[meter]?.bar ?? 4 },
    explanation: `${meter}, ${bpm} Schläge pro Minute${beatUnit === 1.5 ? ' (Schlag = punktierte Viertel)' : ''}${meter === '7/8' ? ' (Viertel; der Klick kommt auf jede Achtel, Gruppen 2+2+3)' : ''}. Überbundene Noten werden nicht neu angeschlagen.`,
    category: meter };
};

export const steady_pulse: Generator = (params, seed) => {
  const r = rng(seed);
  const [b0, b1] = range(params.bpm, [60, 120]);
  const bpm = Math.round(r.int(b0, b1) / 4) * 4;
  const nBars = Number(params.bars ?? 4);
  const bars = Array.from({ length: nBars }, () => [e(1), e(1), e(1), e(1)]);
  return { generator: 'steady_pulse', seed,
    prompt: { kind: 'rhythm', text: `Tippe gleichmäßig auf jeden Schlag (${bpm} Schläge pro Minute).`, meter: '4/4', bpm, beatUnit: 1, bars, metronome: params.metronome !== 'off' },
    answer: { kind: 'rhythm', onsets: onsetsOf(bars), bpm, countInBeats: 4 },
    explanation: 'Gleichmäßiger Abstand ist wichtiger als jeder einzelne Schlag; die Auswertung zeigt, ob du eilst oder schleppst.', category: 'pulse' };
};
