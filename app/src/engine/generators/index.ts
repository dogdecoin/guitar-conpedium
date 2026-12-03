// Register aller Generatoren: Name in exercises.generator → Funktion.
import type { Generator, Item } from '../types.ts';
import * as theory from './theory.ts';
import * as fretboard from './fretboard.ts';
import * as rhythm from './rhythm.ts';
import * as ear from './ear.ts';
import * as ear2 from './ear2.ts';
import * as ear3 from './ear3.ts';
import * as play from './play.ts';
import * as basics from './basics.ts';
import * as stufe2 from './stufe2.ts';
import * as stufe34 from './stufe34.ts';
import * as stufe5 from './stufe5.ts';

const isGen = (v: unknown): v is Generator => typeof v === 'function';

export const GENERATORS: Record<string, Generator> = Object.fromEntries(
  [theory, fretboard, rhythm, ear, ear2, ear3, play, basics, stufe2, stufe34, stufe5].flatMap((m) => Object.entries(m).filter(([k, v]) => /^[a-z]+(_[a-z0-9]+)+$/.test(k) && isGen(v))),
) as Record<string, Generator>;

export function hasGenerator(name: string | null | undefined): boolean {
  return !!name && name in GENERATORS;
}

/** Feste Frage aus exercise_questions als Aufgabe. */
export interface FixedQuestion { id: string; prompt: string; options: string[]; answerIndex: number; explanation: string }

export function fixedItem(q: FixedQuestion, seed: number): Item {
  return {
    generator: 'fixed:' + q.id, seed,
    prompt: { kind: 'text', text: q.prompt },
    answer: { kind: 'choice', options: q.options, correct: q.answerIndex },
    explanation: q.explanation,
  };
}

/** Selbsteinschätzung nach Rubrik (Formate self_rubric, workshop). */
export function selfItem(title: string, instructions: string, rubric: string | null, seed: number): Item {
  return {
    generator: 'self', seed,
    prompt: { kind: 'text', text: `${title}. ${instructions}` },
    answer: { kind: 'self', rubric: rubric ?? undefined },
    explanation: 'Bewerte ehrlich nach den Kriterien der Rubrik.',
  };
}
