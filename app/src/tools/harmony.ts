// Gemeinsames für Progressionslabor und Harmonische Analyse.
import { allKeys, diatonicChords, type KeyDef } from '../../../db/src/music/keys.ts';
import { analyzeChord } from '../../../db/src/music/analysis.ts';
import type { Note } from '../../../db/src/music/core.ts';

export const KEYS: KeyDef[] = allKeys().sort((a, b) => (a.mode === b.mode ? a.fifths - b.fifths : a.mode === 'major' ? -1 : 1));
export const keyOptions = KEYS.map((k) => ({ value: k.id, label: `${k.name_de} (${k.fifths > 0 ? k.fifths + ' ♯' : k.fifths < 0 ? -k.fifths + ' ♭' : 'ohne'})` }));
export const keyById = (id: string) => KEYS.find((k) => k.id === id)!;
export interface ChordItem { root: Note; chordId: string; bass?: Note }

/** Tonart mit den meisten leitereigenen Akkorden; bei Gleichstand die, deren Tonika am Anfang oder Ende steht. */
export function guessKey(chords: ChordItem[]): KeyDef {
  let best = KEYS[0], score = -Infinity;
  for (const k of KEYS) {
    let sc = 0;
    chords.forEach((c, i) => {
      const a = analyzeChord(k, c.root, c.chordId);
      if (a.kind === 'diatonic') sc += 2; else if (a.kind === 'secondary' || a.kind === 'borrowed') sc += 1;
      if ((i === 0 || i === chords.length - 1) && a.degree === 1 && a.alt === 0 && a.kind === 'diatonic') sc += 1.5;
    });
    sc -= Math.abs(k.fifths) * 0.01;
    if (sc > score) { score = sc; best = k; }
  }
  return best;
}

export const paletteFor = (k: KeyDef, size: 3 | 4) => diatonicChords(k).filter((d) => d.size === size && d.scale === (k.mode === 'major' ? 'major' : d.degree === 5 || d.degree === 7 ? 'harmonic_minor' : 'natural_minor'));
