// Blattlese-Trainer (Werkzeug 12): erzeugt neue Lesephrasen nach Lage, Tonart, Rhythmus und Schwierigkeit.
// Rein und mit festem Startwert reproduzierbar; geprüft in sightreading.test.ts.
import { spell, pc, parseNoteId, type Note } from '../../../db/src/music/core.ts';
import { SCALES } from '../../../db/src/music/catalog.ts';
import { rng } from './rng.ts';
import { positionsOfMidi } from './generators/fretboard.ts';
import { notationPitch, spelledOctave } from './generators/common.ts';

export interface SightOptions {
  key: string;            // z. B. 'C-major', 'A-minor'
  position: number;       // 0 = I. Lage (Bund 0–4), sonst Bund p bis p+3
  rhythm: 1 | 2 | 3;      // 1 Ganze bis Viertel, 2 mit Achteln, 3 mit punktierten Werten
  leaps: 1 | 2 | 3;       // 1 fast nur Schritte, 2 Terzen, 3 bis zur Quinte
  bars: number;
}
export interface SightNote { midi: number; note: Note; string: number; fret: number; dur: number /* in Vierteln */ }
export interface SightPhrase { notes: SightNote[]; bars: SightNote[][]; source: string; tonic: Note }

const CELLS: Record<number, number[][]> = {
  1: [[4], [2, 2], [2, 1, 1], [1, 1, 2], [1, 1, 1, 1], [3, 1]],
  2: [[1, 0.5, 0.5, 1, 1], [0.5, 0.5, 0.5, 0.5, 2], [1, 1, 0.5, 0.5, 1], [2, 0.5, 0.5, 1], [1, 0.5, 0.5, 0.5, 0.5, 1]],
  3: [[1.5, 0.5, 1, 1], [1.5, 0.5, 2], [1, 1.5, 0.5, 1], [3, 1], [1.5, 0.5, 1.5, 0.5]],
};
const DUR: Record<number, string> = { 4: '1', 3: '2.', 2: '2', 1.5: '4.', 1: '4', 0.5: '8' };

export function sightPhrase(o: SightOptions, seed: number): SightPhrase {
  const r = rng(seed);
  const [tonicId, mode] = o.key.split('-');
  const tonic = parseNoteId(tonicId);
  const scale = spell(tonic, SCALES.find((s) => s.id === (mode === 'major' ? 'major' : 'natural_minor'))!.formula);
  const from = o.position, to = o.position === 0 ? 4 : o.position + 3;
  const pitches: { midi: number; note: Note; string: number; fret: number }[] = [];
  for (let m = 40; m <= 84; m++) {
    const n = scale.find((x) => pc(x) === m % 12);
    if (!n) continue;
    const pos = positionsOfMidi(m, from, to);
    if (!pos.length) continue;
    // Zwei Möglichkeiten gibt es im Fenster nur zwischen G- und H-Saite: dann die höhere Saite (in der I. Lage die leere H-Saite)
    const p = [...pos].sort((a, b) => a.string - b.string)[0];
    pitches.push({ midi: m, note: n, string: p.string, fret: p.fret });
  }
  const tonics = pitches.map((p, i) => (pc(p.note) === pc(tonic) ? i : -1)).filter((i) => i >= 0);
  const mid = pitches.length / 2;
  let idx = tonics.reduce((a, b) => (Math.abs(b - mid) < Math.abs(a - mid) ? b : a), tonics[0]);
  const maxLeap = [0, 2, 3, 5][o.leaps];
  const leapChance = [0, 0.15, 0.3, 0.4][o.leaps];
  const bars: SightNote[][] = [];
  for (let b = 0; b < o.bars; b++) {
    const last = b === o.bars - 1;
    const cell = last ? (o.rhythm === 1 ? r.pick([[4], [2, 2], [1, 1, 2]]) : r.pick([[2, 2], [1, 1, 2], [1, 0.5, 0.5, 2]].filter((c) => o.rhythm > 1 || !c.includes(0.5)))) : r.pick(CELLS[r.int(1, o.rhythm)]);
    const bar: SightNote[] = [];
    cell.forEach((dur, i) => {
      const final = last && i === cell.length - 1;
      if (b > 0 || i > 0) {
        if (final) idx = tonics.reduce((a, t) => (Math.abs(t - idx) < Math.abs(a - idx) ? t : a), tonics[0]);
        else {
          const step = r.chance(leapChance) ? r.int(2, maxLeap) : 1;
          let dir = r.chance(0.5) ? 1 : -1;
          if (idx + dir * step < 0 || idx + dir * step >= pitches.length) dir = -dir;
          idx = Math.max(0, Math.min(pitches.length - 1, idx + dir * step));
        }
      }
      bar.push({ ...pitches[idx], dur });
    });
    bars.push(bar);
  }
  const notes = bars.flat();
  const tok = (n: SightNote) => `${notationPitch(n.note, spelledOctave(n.note, n.midi + 12))}:${n.string}/${DUR[n.dur]}`;
  const source = bars.map((bar) => bar.map(tok).join(' ')).join(' | ') + ' |';
  return { notes, bars, source, tonic };
}
