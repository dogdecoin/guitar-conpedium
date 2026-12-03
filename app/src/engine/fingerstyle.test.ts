import { describe, expect, it } from 'vitest';
import { PATTERNS, FS_CHORDS, realize } from './fingerstyle.ts';
import { parseNotation } from '../../../db/src/music/notation.ts';

describe('Fingerstyle-Bibliothek', () => {
  it('jedes Muster auf jedem Griff: nur Akkordtöne, Grundton im ersten Bass, volle Takte, lesbare Notation', () => {
    for (const p of PATTERNS) for (const c of Object.keys(FS_CHORDS)) {
      const r = realize(p.id, [c]);
      const n = parseNotation(r.source);
      expect(n.measures).toHaveLength(1);
      expect(n.measures[0]).toHaveLength(p.meter === '4/4' ? 8 : 6);
      const first = r.bars[0].slots[0].notes.find((x) => x.finger === 'p')!;
      expect(first.note.letter).toBe(c[0]);
      for (const s of r.bars[0].slots) {
        expect(s.notes.length).toBeGreaterThan(0);
        expect(new Set(s.notes.map((x) => x.string)).size).toBe(s.notes.length); // eine Saite nur einmal je Anschlag
      }
    }
  });
  it('Folge aus mehreren Akkorden', () => {
    const r = realize('travis', ['C', 'Am', 'G', 'C']);
    expect(r.bars.map((b) => b.chord)).toEqual(['C', 'Am', 'G', 'C']);
    expect(parseNotation(r.source).measures).toHaveLength(4);
  });
});
