// Unabhängige Nachrechnung der Polyrhythmen: gleiche Abstände, Takt genau gefüllt.
import { test, expect } from 'vitest';
import { GENERATORS } from './generators/index.ts';

const ctx = { naming: 'de' as const };
const BAR: Record<string, { bar: number; n: number }> = { '3:2': { bar: 3, n: 2 }, '2:3': { bar: 3, n: 3 }, '4:3': { bar: 3, n: 4 } };

test('Polyrhythmus: n gleich lange Schläge pro Takt, Takt genau gefüllt', () => {
  const seen = new Set<string>();
  for (let seed = 1; seed <= 200; seed++) {
    const it = GENERATORS.polyrhythm_tap({ ratios: ['3:2', '2:3', '4:3'], bars: 2 }, seed, ctx);
    if (it.prompt.kind !== 'rhythm' || it.answer.kind !== 'rhythm') throw new Error('Form');
    const ratio = it.category!;
    seen.add(ratio);
    const { bar, n } = BAR[ratio];
    for (const b of it.prompt.bars) expect(b.reduce((s, e) => s + e.beats, 0)).toBeCloseTo(bar, 9);
    const step = bar / n;
    expect(it.answer.onsets).toEqual(Array.from({ length: 2 * n }, (_, i) => Math.round(i * step * 1000) / 1000));
  }
  expect(seen.size).toBe(3);
});

test('borrowed_chord: ♭VI in C-Dur ist As-Dur, Neapolitaner in C ist Des-Dur', async () => {
  const { borrowed_chord } = await import('./generators/stufe5.ts');
  for (let s = 1; s < 200; s++) {
    const it = borrowed_chord({ degrees: ['♭VI', '♭II'], maxFifths: 0 }, s, { naming: 'de' } as never);
    const a = it.answer as unknown as { root: { letter: string; accidental: number }; chordType: string };
    expect(a.chordType).toBe('maj');
    expect(a.root.accidental).toBe(-1);
    expect(['A', 'D']).toContain(a.root.letter);
  }
});

test('aug_sixth_spell: deutscher Übermäßiger in a-Moll ist F A C Dis', async () => {
  const { aug_sixth_spell } = await import('./generators/stufe5.ts');
  const { noteLabel } = await import('./names.ts');
  for (let s = 1; s < 200; s++) {
    const it = aug_sixth_spell({ types: ['Ger'], maxFifths: 0 }, s, { naming: 'de' } as never);
    const a = it.answer as unknown as { expected: never[] };
    expect(a.expected.map((n) => noteLabel(n, 'de'))).toEqual(['F', 'A', 'C', 'Dis']);
  }
});

test('tritone_sub: in C-Dur ersetzt Des7 den G7, Substitut liegt einen Halbton über dem Ziel', async () => {
  const { tritone_sub } = await import('./generators/stufe5.ts');
  const PC: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  for (let s = 1; s < 300; s++) {
    const it = tritone_sub({ targets: ['I', 'ii', 'V', 'vi'], maxFifths: 0 }, s, { naming: 'de' } as never);
    const a = it.answer as unknown as { root: { letter: string; accidental: number }; chordType: string };
    const pc = (PC[a.root.letter] + a.root.accidental + 12) % 12;
    const tgt = { I: 0, ii: 2, V: 7, vi: 9 }[it.category as 'I'] as number;
    expect(pc).toBe((tgt + 1) % 12);
    expect(a.chordType).toBe('7');
  }
});

test('ear_modulation: Schlussakkord liegt auf der Zieltonika, Antwort passt', async () => {
  const { ear_modulation } = await import('./generators/stufe5.ts');
  const D: Record<string, number> = { 'zur Dominante': 7, 'zur Subdominante': 5, 'zur Paralleltonart (Moll)': 9, 'keine Modulation': 0 };
  for (let s = 1; s < 200; s++) {
    const it = ear_modulation({}, s, ctx);
    const a = it.answer as unknown as { options: string[]; correct: number };
    const ev = (it.prompt as unknown as { sound: { events: { midi: number[] }[] } }).sound.events;
    const first = ev[0].midi[0] % 12, last = ev[ev.length - 1].midi[0] % 12;
    expect((last - first + 12) % 12).toBe(D[a.options[a.correct]]);
  }
});

test('ear_chromatic_progression: beginnt auf I, nur Akkorde aus dem Vokabular', async () => {
  const { ear_chromatic_progression } = await import('./generators/stufe5.ts');
  for (let s = 1; s < 100; s++) {
    const it = ear_chromatic_progression({ vocabulary: ['I', 'ii', 'IV', 'V', 'vi', 'V/V', 'V/vi', 'V/ii'] }, s, ctx);
    const a = it.answer as unknown as { options: string[]; expected: string[] };
    expect(a.expected[0]).toBe('I');
    expect(a.expected.every((x) => a.options.includes(x))).toBe(true);
  }
});

test('motion_type: Antwort passt zu den Richtungen der Stimmen', async () => {
  const { motion_type } = await import('./generators/stufe5.ts');
  const IDX = (s: string) => 'CDEFGAH'.indexOf(s[0]) + 7 * (Number(s.slice(1)) - 3);
  for (let s = 1; s < 300; s++) {
    const it = motion_type({}, s, ctx);
    const m = /Oberstimme (\S+) → (\S+), Unterstimme (\S+) → (\S+)\./.exec((it.prompt as { text: string }).text)!;
    const [u1, u2, l1, l2] = [m[1], m[2], m[3], m[4]].map(IDX);
    const a = it.answer as unknown as { options: string[]; correct: number };
    const du = Math.sign(u2 - u1), dl = Math.sign(l2 - l1);
    const exp = du === 0 || dl === 0 ? 'Seitenbewegung' : du !== dl ? 'Gegenbewegung' : u2 - u1 === l2 - l1 ? 'Parallelbewegung' : 'gleichgerichtete Bewegung';
    expect(a.options[a.correct]).toBe(exp);
  }
});
