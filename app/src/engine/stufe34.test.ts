// Unabhängige Nachrechnung: Der richtige Griff hat den Melodieton als obersten Ton, die anderen nicht.
import { test, expect } from 'vitest';
import { GENERATORS } from './generators/index.ts';
import { openMidi } from './generators/fretboard.ts';

const ctx = { naming: 'de' as const };
const PC: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, H: 11, B: 10 };
const pcOf = (name: string) => {
  const m = /^([A-H])(is|es|s)?$/.exec(name)!;
  if (name === 'B') return 10;
  return (PC[m[1]] + (m[2] === 'is' ? 1 : m[2] ? -1 : 0) + 12) % 12;
};

test('Chord-Melody: nur der richtige Griff hat die Melodie oben, alle Griffe sind derselbe Dreiklang', () => {
  for (let seed = 1; seed <= 300; seed++) {
    const it = GENERATORS.chordmelody_top({}, seed, ctx);
    if (it.prompt.kind !== 'text' || it.answer.kind !== 'choice') throw new Error('Form');
    const mel = /^Melodieton (\S+) über/.exec(it.prompt.text)![1];
    const tops = it.answer.options.map((o) => {
      const frets = o.split(' ').map((f) => (f === 'x' ? null : Number(f)));
      expect(frets.length).toBe(6);
      const played = frets.map((f, i) => (f === null ? null : openMidi(6 - i) + f)).filter((m): m is number => m !== null);
      expect(played.length).toBe(3);
      frets.forEach((f) => f !== null && expect(f).toBeGreaterThanOrEqual(0));
      expect(Math.max(...frets.filter((f): f is number => f !== null))).toBeLessThanOrEqual(15);
      return { top: played[played.length - 1] % 12, set: [...new Set(played.map((m) => m % 12))].sort().join() };
    });
    expect(it.answer.options.length).toBe(3);
    expect(new Set(tops.map((t) => t.set)).size).toBe(1);
    const correct = it.answer.correct;
    tops.forEach((t, i) => expect(t.top === pcOf(mel)).toBe(i === correct));
  }
});

test('Harmonisieren: richtige Antwort enthält den Melodieton, die anderen nicht', () => {
  const PCS: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, H: 11 };
  const pcN = (n: string) => n === 'B' ? 10 : (PCS[n[0]] + (n.endsWith('is') ? 1 : n.length > 1 ? -1 : 0) + 12) % 12;
  const TRI: Record<string, number[]> = { '': [0, 4, 7], m: [0, 3, 7] };
  for (let seed = 1; seed <= 300; seed++) {
    const it = GENERATORS.melody_chord_fit({}, seed, ctx);
    if (it.prompt.kind !== 'text' || it.answer.kind !== 'choice') throw new Error('Form');
    const mel = pcN(/Melodieton (\S+)\./.exec(it.prompt.text)![1]);
    const correct = it.answer.correct;
    expect(it.answer.options.length).toBe(4);
    it.answer.options.forEach((o, i) => {
      const m = /^([A-H](?:is|es|s)?)(m?) \(/.exec(o)!;
      const root = pcN(m[1]);
      const has = TRI[m[2]].some((iv) => (root + iv) % 12 === mel);
      expect(has).toBe(i === correct);
    });
  }
});
