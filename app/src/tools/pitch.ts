// Tonnamen zu MIDI-Höhen für die Werkzeuge: natürliche Töne einfach, sonst beide üblichen Schreibweisen (Cis/Des).
import { allSpelledNotes, pc, type Note } from '../../../db/src/music/core.ts';
import { spelledOctave } from '../engine/generators/common.ts';
import { noteName, type Naming } from '../music-ui/theory.ts';

export function spellingsOfMidi(midi: number): Note[] {
  const p = ((midi % 12) + 12) % 12;
  const c = allSpelledNotes().filter((n) => pc(n) === p && Math.abs(n.accidental) <= 1);
  const natural = c.find((n) => n.accidental === 0);
  if (natural) return [natural];
  return c.filter((n) => !['E', 'B', 'F', 'C'].includes(n.letter) || n.accidental === 0).sort((a, b) => b.accidental - a.accidental);
}

/** „Cis3 / Des3" bzw. „C♯3 / D♭3" in wissenschaftlicher Oktavzählung. */
export function pitchLabel(midi: number, naming: Naming): string {
  return spellingsOfMidi(midi).map((n) => noteName(n, naming) + spelledOctave(n, midi)).join(' / ');
}
