// Hilfen für Generatoren.
import { allSpelledNotes, nameDe, pc, transpose, type Note, type Letter, LETTERS, NATURAL_PC } from '../../../../db/src/music/core.ts';
import type { Rng } from '../rng.ts';

export const NOTES = allSpelledNotes();

/** Grundtöne mit höchstens einem Vorzeichen (C, Cis, Ces …). */
export const ROOTS_MAX1 = NOTES.filter((n) => Math.abs(n.accidental) <= 1);
export const NATURALS = NOTES.filter((n) => n.accidental === 0);

/** Wissenschaftliche Tonhöhe (international, z. B. E4, Fs3, Bb2) → MIDI */
export function midiOf(n: Note, octave: number): number {
  return 12 * (octave + 1) + NATURAL_PC[n.letter] + n.accidental;
}

export function parseSci(s: string): { note: Note; octave: number } {
  const m = /^([A-G])(s{1,2}|b{1,2}|#{1,2})?(-?\d)$/.exec(s);
  if (!m) throw new Error('Tonhöhe? ' + s);
  const a = m[2] ? (m[2][0] === 'b' ? -m[2].length : m[2].length) : 0;
  return { note: { letter: m[1] as Letter, accidental: a }, octave: Number(m[3]) };
}

/** Tonhöhe im Notenformat der Lektionen: deutscher Name + Oktave (C4 = eingestrichenes c). */
export function notationPitch(n: Note, octave: number): string {
  return nameDe(n) + octave;
}

/** Oktave für die Schreibweise: Oktavzahl wechselt am Buchstaben C (His3 klingt wie C4). */
export function spelledOctave(n: Note, midi: number): number {
  return Math.floor((midi - NATURAL_PC[n.letter] - n.accidental) / 12) - 1;
}

export function choiceOptions(rng: Rng, correct: string, distractors: string[], count = 4): { options: string[]; correct: number } {
  const pool = [...new Set(distractors.filter((d) => d !== correct))];
  const opts = rng.shuffle([correct, ...rng.shuffle(pool).slice(0, count - 1)]);
  return { options: opts, correct: opts.indexOf(correct) };
}

export function arr<T>(v: unknown, fallback: T[]): T[] {
  return Array.isArray(v) && v.length ? (v as T[]) : fallback;
}
export function range(v: unknown, fallback: [number, number]): [number, number] {
  return Array.isArray(v) && v.length === 2 ? [Number(v[0]), Number(v[1])] : fallback;
}

export { pc, transpose, LETTERS };
