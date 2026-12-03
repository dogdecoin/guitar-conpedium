// Aus einer Übungsdefinition konkrete Aufgaben erzeugen (Generator, feste Fragen oder Selbsteinschätzung).
import { GENERATORS, fixedItem, selfItem, type FixedQuestion } from '../engine/generators/index.ts';
import type { Item, Naming } from '../engine/types.ts';

export interface ExerciseSource {
  id: string; format: string; generator: string | null; params: Record<string, unknown>;
  title: string; instructions: string; rubric: { id: string } | null; questions: FixedQuestion[];
}

export const isPlay = (e: { format: string }) => e.format === 'play_tempo_ladder' || e.format === 'play_mic_check';

/** n-te Aufgabe einer Übung. Der Startwert macht sie reproduzierbar (gespeichert im Versuch). */
export function makeItem(ex: ExerciseSource, seed: number, index: number, naming: Naming): Item {
  if (ex.generator && GENERATORS[ex.generator]) return GENERATORS[ex.generator](ex.params, seed, { naming });
  if (ex.questions.length) return fixedItem(ex.questions[index % ex.questions.length], seed);
  return selfItem(ex.title, ex.instructions, ex.rubric?.id ?? null, seed);
}

/** Wie viele Aufgaben eine Runde hat: feste Fragen alle, Selbsteinschätzung eine, sonst 8. */
export function roundLength(ex: ExerciseSource, wanted = 8): number {
  if (!ex.generator && ex.questions.length) return ex.questions.length;
  if (!ex.generator) return 1;
  return wanted;
}

export function freshSeed(): number {
  const a = new Uint32Array(1);
  crypto.getRandomValues(a);
  return a[0] || 1;
}
