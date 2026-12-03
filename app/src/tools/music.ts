// Gemeinsame Hilfen der Theorie-Werkzeuge: enge Lage, Notenzeile, Wiedergabe.
import { intervalSemitones, parseIntervalId, pc, type Note } from '../../../db/src/music/core.ts';
import { notationPitch, spelledOctave } from '../engine/generators/common.ts';
import { playSound } from '../audio/audio.ts';

/** Klingende MIDI-Höhen in enger Lage über dem Grundton (Grundton klingend in Oktave 3). */
export function closeMidis(root: Note, ivs: string[], baseOctave = 3): number[] {
  const r = 12 * (baseOctave + 1) + pc(root);
  return ivs.map((iv) => r + intervalSemitones(parseIntervalId(iv)));
}

/** Notenformat (geschrieben, eine Oktave über klingend) für Töne mit ihren klingenden MIDI-Höhen. */
export const writtenPitch = (n: Note, sounding: number) => notationPitch(n, spelledOctave(n, sounding + 12));

export function playBlock(midis: number[], timbre: 'piano' | 'guitar' = 'piano') {
  return playSound({ timbre, bpm: 60, events: [{ midi: midis, at: 0, dur: 2.5 }] });
}
export function playLine(midis: number[], timbre: 'piano' | 'guitar' = 'piano', beat = 0.5) {
  return playSound({ timbre, bpm: 60, events: midis.map((m, i) => ({ midi: [m], at: i * beat, dur: beat * 1.6 })) });
}
