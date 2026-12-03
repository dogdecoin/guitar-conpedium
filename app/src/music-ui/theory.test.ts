import { test, expect } from 'vitest';
import { chordTones, fretboardMarks, voicingLayout, degreeLabel, noteName, noteByGermanName } from './theory.ts';

test('Tonnamen deutsch und international', () => {
  expect(noteName(noteByGermanName('B')!, 'intl')).toBe('B♭');
  expect(noteName(noteByGermanName('H')!, 'intl')).toBe('B');
  expect(noteName(noteByGermanName('Fis')!, 'intl')).toBe('F♯');
  expect(noteName(noteByGermanName('Heses')!, 'de')).toBe('Heses');
  expect(noteName(noteByGermanName('Heses')!, 'intl')).toBe('B𝄫');
});

test('Akkordtöne und Stufenbezeichnungen', () => {
  expect(chordTones('C', 'dim7')!.tones.map((t) => t.note).map((n) => noteName(n))).toEqual(['C', 'Es', 'Ges', 'Heses']);
  expect(chordTones('C', 'dim7')!.tones.map((t) => degreeLabel(t.iv))).toEqual(['1', '♭3', '♭5', '𝄫7']);
  expect(chordTones('X', 'dim7')).toBeNull();
});

test('Griffbrett: G7 in Bund 0–3, Grundton auf Saite 6 Bund 3', () => {
  const marks = fretboardMarks(chordTones('G', '7')!.tones, 0, 3);
  expect(marks).toContainEqual({ string: 6, fret: 3, label: 'G', role: 'root' });
  expect(marks).toContainEqual({ string: 1, fret: 1, label: 'F', role: 'tone' });
  expect(marks).toContainEqual({ string: 2, fret: 0, label: 'H', role: 'tone' });
  expect(marks.find((m) => m.string === 1 && m.fret === 0)).toBeUndefined(); // E gehört nicht zu G7
});

test('Griffbilder: offen und verschiebbar', () => {
  const e7 = voicingLayout('open_E7')!;
  expect(e7.title).toBe('E7');
  expect(e7.frets).toEqual([0, 2, 0, 1, 0, 0]);
  expect(e7.names).toEqual(['E', 'H', 'D', 'Gis', 'H', 'E']);
  expect(e7.baseFret).toBe(1);
  const h = voicingLayout('barre_a_m7b5', 'H')!;
  expect(h.title).toBe('Hm7♭5');
  expect(h.frets).toEqual([null, 2, 3, 2, 3, null]);
  expect(h.names).toEqual([null, 'H', 'F', 'A', 'D', null]);
  const c = voicingLayout('barre_a_dim7', 'C')!;
  expect(c.frets).toEqual([null, 3, 4, 2, 4, null]);
  expect(c.names).toEqual([null, 'C', 'Ges', 'Heses', 'Es', null]);
  // Grundton A auf der A-Saite: Bund 0 wäre zu tief (relativer Bund −1) → zwölfter Bund
  expect(voicingLayout('barre_a_dim7', 'A')!.frets[1]).toBe(12);
  expect(voicingLayout('barre_a_dim7')).toBeNull();
});
