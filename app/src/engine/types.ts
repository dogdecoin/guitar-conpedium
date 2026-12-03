// Aufgaben, Antworten und Bewertungen der Lern-Engine (Architektur 10.1, Rahmenwerk 5).
import type { Note } from '../../../db/src/music/core.ts';
import type { Naming } from './names.ts';

export type { Naming };

export interface Pos { string: number; fret: number }

/** Klang für Höraufgaben; die Audio-Schicht spielt ihn ab. Zeiten in Schlägen. */
export interface Sound {
  timbre: 'guitar' | 'piano';
  bpm: number;
  events: { midi: number[]; at: number; dur: number; arpeggio?: boolean }[];
}

export interface RhythmEvent { beats: number; rest?: boolean; tie?: boolean; triplet?: boolean; dots?: number }

export type Prompt =
  | { kind: 'text'; text: string }
  | { kind: 'staff'; text: string; notation: string; harmonic?: boolean; clef?: 'bass' }
  | { kind: 'fretboard'; text: string; marks: Pos[]; from: number; to: number }
  | { kind: 'diagram'; text: string; voicing: string; root?: string }
  | { kind: 'audio'; text: string; sound: Sound; context?: Sound }
  | { kind: 'rhythm'; text: string; meter: string; bpm: number; beatUnit: number; bars: RhythmEvent[][]; metronome: boolean }
  | { kind: 'play'; text: string; detail: string[]; startBpm: number; targetBpm: number };

export type Answer =
  | { kind: 'choice'; options: string[]; correct: number }
  | { kind: 'notes'; expected: Note[]; ordered: boolean; pitchClassOnly?: boolean }
  | { kind: 'text'; accept: string[]; display: string }
  | { kind: 'chord'; root: Note; chordType: string; enharmonicRoot: boolean; display: string }
  | { kind: 'fret'; targets: Pos[]; mode: 'any' | 'all'; from: number; to: number }
  | { kind: 'sequence'; options: string[]; expected: string[]; free?: boolean }
  | { kind: 'rhythm'; onsets: number[]; bpm: number; countInBeats: number }
  | { kind: 'self'; rubric?: string };

export interface Item {
  generator: string;
  seed: number;
  prompt: Prompt;
  answer: Answer;
  /** Warum die Lösung stimmt (Rahmenwerk 5: sofortige Rückmeldung mit Begründung) */
  explanation: string;
  /** Kategorie für Verwechslungsstatistik, z. B. Intervall- oder Akkordtyp */
  category?: string;
  /** Kategorie zu einer gewählten Option (für Fehlerpaare bei Kategorieaufgaben) */
  optionCategories?: string[];
  /** Gehör: zweiter Klang zum Vergleich der verwechselten Kategorie */
  compare?: Record<string, Sound>;
}

export type Response =
  | { kind: 'choice'; index: number }
  | { kind: 'text'; text: string }
  | { kind: 'fret'; picks: Pos[] }
  | { kind: 'sequence'; values: string[] }
  | { kind: 'rhythm'; tapsMs: number[] }
  | { kind: 'self'; result: 'correct' | 'partial' | 'wrong' };

export type Result = 'correct' | 'partial' | 'wrong';

export interface Grade {
  result: Result;
  score: number;
  expected: string;
  given: string;
  feedback: string;
  confusion?: [expected: string, given: string];
  /** Rhythmus: Abweichungen in ms je Schlag (positiv = zu spät) */
  deviationsMs?: (number | null)[];
}

export interface GenContext { naming: Naming }
export type Generator = (params: Record<string, unknown>, seed: number, ctx: GenContext) => Item;
