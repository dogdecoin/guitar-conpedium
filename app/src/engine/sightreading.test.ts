import { describe, expect, it } from 'vitest';
import { sightPhrase, type SightOptions } from './sightreading.ts';
import { parseNotation } from '../../../db/src/music/notation.ts';
import { pc, parseNoteId, spell } from '../../../db/src/music/core.ts';
import { SCALES } from '../../../db/src/music/catalog.ts';
import { openMidi } from './generators/fretboard.ts';

describe('sightPhrase', () => {
  const keys = ['C-major', 'G-major', 'D-major', 'F-major', 'A-minor', 'E-minor', 'D-minor'];
  it('liefert volle Takte, leitereigene Töne, greifbar in der Lage, Schluss auf dem Grundton', () => {
    for (const key of keys) for (const position of [0, 2, 5, 7]) for (const rhythm of [1, 2, 3] as const) for (const leaps of [1, 2, 3] as const) {
      for (let seed = 1; seed <= 4; seed++) {
        const o: SightOptions = { key, position, rhythm, leaps, bars: 4 };
        const p = sightPhrase(o, seed * 7919 + position);
        expect(p.bars).toHaveLength(4);
        for (const bar of p.bars) expect(bar.reduce((a, n) => a + n.dur, 0)).toBe(4);
        const [t, mode] = key.split('-');
        const sc = spell(parseNoteId(t), SCALES.find((s) => s.id === (mode === 'major' ? 'major' : 'natural_minor'))!.formula).map(pc);
        for (const n of p.notes) {
          expect(sc).toContain(n.midi % 12);
          expect(openMidi(n.string) + n.fret).toBe(n.midi);
          if (position === 0) expect(n.fret).toBeLessThanOrEqual(4);
          else { expect(n.fret).toBeGreaterThanOrEqual(position); expect(n.fret).toBeLessThanOrEqual(position + 3); }
        }
        expect(pc(p.notes[p.notes.length - 1].note)).toBe(pc(parseNoteId(t)));
        expect(() => parseNotation(p.source)).not.toThrow();
      }
    }
  });
  it('ist mit gleichem Startwert gleich', () => {
    const o: SightOptions = { key: 'G-major', position: 0, rhythm: 2, leaps: 2, bars: 4 };
    expect(sightPhrase(o, 42).source).toBe(sightPhrase(o, 42).source);
  });
});
