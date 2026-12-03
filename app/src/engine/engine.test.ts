// Prüft jede Übung mit Generator über viele Startwerte: Aufgabe entsteht, Musterlösung wird als richtig bewertet,
// und ausgewählte Aufgabentypen werden unabhängig vom Generator nachgerechnet.
import { test, expect } from 'vitest';
import { EXERCISES as BASE } from '../../../db/data/exercises.ts';
import { STAGE1_EXERCISES } from '../../../db/data/stage1.ts';
import { STAGE2_EXERCISES } from '../../../db/data/stage2.ts';
import { WAVE2_EXERCISES } from '../../../db/data/welle2.ts';

const EXERCISES = [...BASE, ...STAGE1_EXERCISES, ...STAGE2_EXERCISES, ...WAVE2_EXERCISES];
import { GENERATORS } from './generators/index.ts';
import { grade, solutionResponse, matchTaps, DEFAULT_RHYTHM_TOLERANCE } from './grading.ts';
import { parseNoteName, parseChordSymbol, semitonesOf, noteLabel } from './names.ts';
import { rng } from './rng.ts';
import type { Item, Naming } from './types.ts';

const SEEDS = 60;
const NAMINGS: Naming[] = ['de', 'intl'];

test('jede Übung mit Generator hat eine Implementierung', () => {
  const missing = EXERCISES.filter((e) => e.generator && !GENERATORS[e.generator]).map((e) => `${e.id}: ${e.generator}`);
  expect(missing).toEqual([]);
});

test('Zufallsgenerator ist reproduzierbar', () => {
  const a = rng(42), b = rng(42);
  expect([a.next(), a.int(0, 9), a.next()]).toEqual([b.next(), b.int(0, 9), b.next()]);
  expect(rng(1).next()).not.toBe(rng(2).next());
});

for (const ex of EXERCISES.filter((e) => e.generator)) {
  test(`${ex.id} (${ex.generator}): lösbar und Lösung richtig bewertet`, () => {
    const gen = GENERATORS[ex.generator!];
    for (const naming of NAMINGS) {
      for (let seed = 1; seed <= SEEDS; seed++) {
        const item: Item = gen(ex.params, seed, { naming });
        expect(gen(ex.params, seed, { naming })).toEqual(item); // deterministisch
        const a = item.answer;
        if (a.kind === 'choice') {
          expect(new Set(a.options).size, `${seed}: doppelte Optionen ${a.options}`).toBe(a.options.length);
          expect(a.correct).toBeGreaterThanOrEqual(0);
          expect(a.correct).toBeLessThan(a.options.length);
        }
        if (a.kind === 'fret') expect(a.targets.length).toBeGreaterThan(0);
        const res = grade(item, solutionResponse(item, { naming }), { naming });
        expect(res.result, `${ex.id} seed ${seed} ${naming}: ${res.feedback}`).toBe('correct');
      }
    }
  });
}

test('Tonnamen: B hängt von der Benennung ab, eindeutige Formen nicht', () => {
  expect(parseNoteName('B', 'de')).toEqual({ letter: 'B', accidental: -1 });
  expect(parseNoteName('B', 'intl')).toEqual({ letter: 'B', accidental: 0 });
  expect(parseNoteName('H', 'intl')).toEqual({ letter: 'B', accidental: 0 });
  expect(parseNoteName('Fis', 'intl')).toEqual({ letter: 'F', accidental: 1 });
  expect(parseNoteName('F#', 'de')).toEqual({ letter: 'F', accidental: 1 });
  expect(parseNoteName('Es', 'de')).toEqual({ letter: 'E', accidental: -1 });
  expect(parseNoteName('Bb', 'de')).toEqual({ letter: 'B', accidental: -1 });
  expect(parseChordSymbol('Hm7b5', 'de')).toMatchObject({ root: { letter: 'B', accidental: 0 }, chordType: 'm7b5' });
  expect(parseChordSymbol('Bbmaj7', 'intl')).toMatchObject({ root: { letter: 'B', accidental: -1 }, chordType: 'maj7' });
});

test('Intervall-Halbtöne unabhängig geprüft', () => {
  const expected: Record<string, number> = { m2: 1, M2: 2, m3: 3, M3: 4, P4: 5, A4: 6, d5: 6, P5: 7, m6: 8, M6: 9, m7: 10, M7: 11, P8: 12 };
  for (const [k, v] of Object.entries(expected)) expect(semitonesOf(k)).toBe(v);
});

test('Akkordbuchstabieren: Enharmonik zählt als Teilfehler, falsche Töne als Fehler', () => {
  const item: Item = { generator: 't', seed: 0, prompt: { kind: 'text', text: '' }, explanation: '',
    answer: { kind: 'notes', expected: ['E', 'G', 'H'].map((x) => parseNoteName(x, 'de')!), ordered: true } };
  const ctx = { naming: 'de' as const };
  expect(grade(item, { kind: 'text', text: 'E G H' }, ctx).result).toBe('correct');
  expect(grade(item, { kind: 'text', text: 'e, g, h' }, ctx).result).toBe('correct');
  expect(grade(item, { kind: 'text', text: 'E G Ces' }, ctx).result).toBe('partial');
  expect(grade(item, { kind: 'text', text: 'E Gis H' }, ctx).result).toBe('partial');
  expect(grade(item, { kind: 'text', text: 'F A C' }, ctx).result).toBe('wrong');
  expect(noteLabel(parseNoteName('Ces', 'de')!, 'intl')).toBe('C♭');
});

test('Rhythmus: Abweichungen, Tendenz, verpasste und zusätzliche Anschläge', () => {
  const onsets = [0, 1, 2, 3];
  const bpm = 60, countIn = 4; // ein Schlag = 1000 ms
  const exact = onsets.map((b) => (countIn + b) * 1000);
  const tol = DEFAULT_RHYTHM_TOLERANCE;
  expect(matchTaps(onsets, bpm, countIn, exact, tol).deviations).toEqual([0, 0, 0, 0]);
  const item: Item = { generator: 't', seed: 0, prompt: { kind: 'text', text: '' }, explanation: '', answer: { kind: 'rhythm', onsets, bpm, countInBeats: countIn } };
  const late = grade(item, { kind: 'rhythm', tapsMs: exact.map((t) => t + 90) }, { naming: 'de' });
  expect(late.result).toBe('partial');
  expect(late.feedback).toContain('schleppst');
  const missed = grade(item, { kind: 'rhythm', tapsMs: exact.slice(0, 2) }, { naming: 'de' });
  expect(missed.deviationsMs).toEqual([0, 0, null, null]);
  expect(missed.result).toBe('wrong');
  const extra = grade(item, { kind: 'rhythm', tapsMs: [...exact, 5500] }, { naming: 'de' });
  expect(extra.result).toBe('partial');
  // Latenzausgleich
  expect(grade(item, { kind: 'rhythm', tapsMs: exact.map((t) => t + 80) }, { naming: 'de', rhythm: { ...tol, latencyMs: 80 } }).result).toBe('correct');
});
