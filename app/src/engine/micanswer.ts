// Gespielten Ton (klingende MIDI-Nummer) einer Griffstelle zuordnen: zuerst unter den Zielen, sonst irgendwo im Ausschnitt.
import type { Pos } from './types.ts';

const OPEN = [64, 59, 55, 50, 45, 40]; // Saite 1 bis 6, Standardstimmung
export const soundingMidi = (p: Pos) => OPEN[p.string - 1] + p.fret;

export function matchPosition(midi: number, targets: Pos[], from: number, to: number): Pos | null {
  const hit = targets.find((t) => soundingMidi(t) === midi);
  if (hit) return hit;
  for (let string = 6; string >= 1; string--) {
    const fret = midi - OPEN[string - 1];
    if (fret >= from && fret <= to) return { string, fret };
  }
  return null;
}
