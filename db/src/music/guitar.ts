// Stimmungen, Griffbrett und kuratierte Griffbilder.
// Jedes Griffbild wird in tests/music.test.ts gegen den Tonvorrat seines Akkordtyps geprüft.
import { parseNoteId, type Note, pc, mod, parseIntervalId, intervalSemitones } from './core.ts';
import { CHORDS } from './catalog.ts';

export interface TuningDef {
  id: string; name_de: string; name_en: string; description_de: string;
  strings: { note: string; octave: number }[]; // Saite 6 → 1
}

export const TUNINGS: TuningDef[] = [
  { id: 'standard', name_de: 'Standardstimmung', name_en: 'standard tuning',
    description_de: 'E–A–D–G–H–E (tief nach hoch). Quarten mit einer großen Terz zwischen G- und H-Saite.',
    strings: [{ note: 'E', octave: 2 }, { note: 'A', octave: 2 }, { note: 'D', octave: 3 }, { note: 'G', octave: 3 }, { note: 'B', octave: 3 }, { note: 'E', octave: 4 }] },
  { id: 'drop_d', name_de: 'Drop D', name_en: 'drop D',
    description_de: 'Tiefe E-Saite einen Ganzton tiefer auf D: D–A–D–G–H–E. Erlaubt Quint-Powerchords mit einem Finger und einen tiefen D-Bordun.',
    strings: [{ note: 'D', octave: 2 }, { note: 'A', octave: 2 }, { note: 'D', octave: 3 }, { note: 'G', octave: 3 }, { note: 'B', octave: 3 }, { note: 'E', octave: 4 }] },
  { id: 'dadgad', name_de: 'DADGAD', name_en: 'DADGAD',
    description_de: 'D–A–D–G–A–D. Offene, sus4-artige Leersaiten; verbreitet in keltischer und britischer Folk-Gitarre.',
    strings: [{ note: 'D', octave: 2 }, { note: 'A', octave: 2 }, { note: 'D', octave: 3 }, { note: 'G', octave: 3 }, { note: 'A', octave: 3 }, { note: 'D', octave: 4 }] },
  { id: 'open_g', name_de: 'Open G', name_en: 'open G',
    description_de: 'D–G–D–G–H–D. Leersaiten bilden einen G-Dur-Akkord; Slide- und Bluesgitarre.',
    strings: [{ note: 'D', octave: 2 }, { note: 'G', octave: 2 }, { note: 'D', octave: 3 }, { note: 'G', octave: 3 }, { note: 'B', octave: 3 }, { note: 'D', octave: 4 }] },
  { id: 'open_d', name_de: 'Open D', name_en: 'open D',
    description_de: 'D–A–D–Fis–A–D. Leersaiten bilden einen D-Dur-Akkord.',
    strings: [{ note: 'D', octave: 2 }, { note: 'A', octave: 2 }, { note: 'D', octave: 3 }, { note: 'Fs', octave: 3 }, { note: 'A', octave: 3 }, { note: 'D', octave: 4 }] },
  { id: 'half_step_down', name_de: 'Halbton tiefer (Es-Stimmung)', name_en: 'half step down (E♭ tuning)',
    description_de: 'Es–As–Des–Ges–B–Es: alle Saiten einen Halbton tiefer; Griffbilder wie in Standardstimmung.',
    strings: [{ note: 'Eb', octave: 2 }, { note: 'Ab', octave: 2 }, { note: 'Db', octave: 3 }, { note: 'Gb', octave: 3 }, { note: 'Bb', octave: 3 }, { note: 'Eb', octave: 4 }] },
];

/** MIDI-Nummer: C4 = 60. Oktavgrenze bei C (wissenschaftliche Notation). */
export function midiOf(n: Note, octave: number): number {
  const naturalPc: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  return 12 * (octave + 1) + naturalPc[n.letter] + n.accidental;
}

/** Saitenmidi in der Reihenfolge Saite 6 → 1 */
export function stringMidis(t: TuningDef): number[] {
  return t.strings.map((s) => midiOf(parseNoteId(s.note), s.octave));
}

export interface VoicingDef {
  id: string;
  chord: string;          // Akkordtyp-ID
  root?: string;          // Grundton (feste Griffe)
  rootString?: number;    // verschiebbar: Saite mit Grundton (6 = tiefe E)
  frets: string;          // Saite 6→1. Fest: "x32010". Verschiebbar: relative Bünde, durch Komma getrennt, z. B. "0,2,2,1,0,0"
  fingers?: string;
  family: 'open' | 'barre_e' | 'barre_a' | 'shell' | 'drop2' | 'drop3' | 'triad' | 'other';
  inversion?: number;
  name_de: string;
  notes_de?: string;
  omit?: string[];        // bewusst weggelassene Intervalle (müssen im Akkordtyp als omissible markiert sein oder hier genannt)
}

export const VOICINGS: VoicingDef[] = [
  // --- Offene Akkorde (Standardstimmung)
  { id: 'open_C', chord: 'maj', root: 'C', frets: 'x32010', fingers: '-32010', family: 'open', name_de: 'C-Dur offen' },
  { id: 'open_A', chord: 'maj', root: 'A', frets: 'x02220', fingers: '-01230', family: 'open', name_de: 'A-Dur offen' },
  { id: 'open_G', chord: 'maj', root: 'G', frets: '320003', fingers: '210003', family: 'open', name_de: 'G-Dur offen' },
  { id: 'open_E', chord: 'maj', root: 'E', frets: '022100', fingers: '023100', family: 'open', name_de: 'E-Dur offen' },
  { id: 'open_D', chord: 'maj', root: 'D', frets: 'xx0232', fingers: '--0132', family: 'open', name_de: 'D-Dur offen' },
  { id: 'open_Am', chord: 'min', root: 'A', frets: 'x02210', fingers: '-02310', family: 'open', name_de: 'a-Moll offen' },
  { id: 'open_Em', chord: 'min', root: 'E', frets: '022000', fingers: '023000', family: 'open', name_de: 'e-Moll offen' },
  { id: 'open_Dm', chord: 'min', root: 'D', frets: 'xx0231', fingers: '--0231', family: 'open', name_de: 'd-Moll offen' },
  { id: 'open_E7', chord: '7', root: 'E', frets: '020100', fingers: '020100', family: 'open', name_de: 'E7 offen', omit: [] },
  { id: 'open_A7', chord: '7', root: 'A', frets: 'x02020', fingers: '-02030', family: 'open', name_de: 'A7 offen' },
  { id: 'open_D7', chord: '7', root: 'D', frets: 'xx0212', fingers: '--0213', family: 'open', name_de: 'D7 offen' },
  { id: 'open_G7', chord: '7', root: 'G', frets: '320001', fingers: '320001', family: 'open', name_de: 'G7 offen' },
  { id: 'open_C7', chord: '7', root: 'C', frets: 'x32310', fingers: '-32410', family: 'open', name_de: 'C7 offen' },
  { id: 'open_B7', chord: '7', root: 'B', frets: 'x21202', fingers: '-21304', family: 'open', name_de: 'H7 (B7) offen' },
  { id: 'open_Cmaj7', chord: 'maj7', root: 'C', frets: 'x32000', fingers: '-32000', family: 'open', name_de: 'Cmaj7 offen' },
  { id: 'open_Fmaj7', chord: 'maj7', root: 'F', frets: 'xx3210', fingers: '--3210', family: 'open', name_de: 'Fmaj7 offen' },
  { id: 'open_Dmaj7', chord: 'maj7', root: 'D', frets: 'xx0222', fingers: '--0111', family: 'open', name_de: 'Dmaj7 offen' },
  { id: 'open_Amaj7', chord: 'maj7', root: 'A', frets: 'x02120', fingers: '-02130', family: 'open', name_de: 'Amaj7 offen' },
  { id: 'open_Am7', chord: 'm7', root: 'A', frets: 'x02010', fingers: '-02010', family: 'open', name_de: 'Am7 offen' },
  { id: 'open_Em7', chord: 'm7', root: 'E', frets: '020000', fingers: '020000', family: 'open', name_de: 'Em7 offen' },
  { id: 'open_Dm7', chord: 'm7', root: 'D', frets: 'xx0211', fingers: '--0211', family: 'open', name_de: 'Dm7 offen' },
  { id: 'open_Asus2', chord: 'sus2', root: 'A', frets: 'x02200', fingers: '-01200', family: 'open', name_de: 'Asus2 offen' },
  { id: 'open_Asus4', chord: 'sus4', root: 'A', frets: 'x02230', fingers: '-01230', family: 'open', name_de: 'Asus4 offen' },
  { id: 'open_Dsus2', chord: 'sus2', root: 'D', frets: 'xx0230', fingers: '--0130', family: 'open', name_de: 'Dsus2 offen' },
  { id: 'open_Dsus4', chord: 'sus4', root: 'D', frets: 'xx0233', fingers: '--0134', family: 'open', name_de: 'Dsus4 offen' },
  { id: 'open_Esus4', chord: 'sus4', root: 'E', frets: '022200', fingers: '023400', family: 'open', name_de: 'Esus4 offen' },
  { id: 'open_Cadd9', chord: 'add9', root: 'C', frets: 'x32030', fingers: '-21030', family: 'open', name_de: 'Cadd9 offen' },
  { id: 'open_F', chord: 'maj', root: 'F', frets: '133211', fingers: '134211', family: 'barre_e', name_de: 'F-Dur (Barré, 1. Bund)' },

  // --- Verschiebbare Barré-Formen
  { id: 'barre_e_maj', chord: 'maj', rootString: 6, frets: '0,2,2,1,0,0', fingers: '134211', family: 'barre_e', name_de: 'Dur, E-Form (Grundton 6. Saite)' },
  { id: 'barre_e_min', chord: 'min', rootString: 6, frets: '0,2,2,0,0,0', fingers: '134111', family: 'barre_e', name_de: 'Moll, E-Form' },
  { id: 'barre_e_7', chord: '7', rootString: 6, frets: '0,2,0,1,0,0', fingers: '131211', family: 'barre_e', name_de: 'Dominantsept, E-Form' },
  { id: 'barre_e_m7', chord: 'm7', rootString: 6, frets: '0,2,0,0,0,0', fingers: '131111', family: 'barre_e', name_de: 'Moll-Sept, E-Form' },
  { id: 'barre_e_m7b5', chord: 'm7b5', rootString: 6, frets: '0,x,0,0,-1,x', fingers: '2-341-', family: 'barre_e', name_de: 'Halbvermindert, Grundton 6. Saite' },
  { id: 'barre_a_maj', chord: 'maj', rootString: 5, frets: 'x,0,2,2,2,0', fingers: '-12341', family: 'barre_a', name_de: 'Dur, A-Form (Grundton 5. Saite)' },
  { id: 'barre_a_min', chord: 'min', rootString: 5, frets: 'x,0,2,2,1,0', fingers: '-13421', family: 'barre_a', name_de: 'Moll, A-Form' },
  { id: 'barre_a_7', chord: '7', rootString: 5, frets: 'x,0,2,0,2,0', fingers: '-13141', family: 'barre_a', name_de: 'Dominantsept, A-Form' },
  { id: 'barre_a_m7', chord: 'm7', rootString: 5, frets: 'x,0,2,0,1,0', fingers: '-13121', family: 'barre_a', name_de: 'Moll-Sept, A-Form' },
  { id: 'barre_a_maj7', chord: 'maj7', rootString: 5, frets: 'x,0,2,1,2,0', fingers: '-13241', family: 'barre_a', name_de: 'Maj7, A-Form' },
  { id: 'barre_a_m7b5', chord: 'm7b5', rootString: 5, frets: 'x,0,1,0,1,x', fingers: '-1324-', family: 'barre_a', name_de: 'Halbvermindert, Grundton 5. Saite' },
  { id: 'barre_a_dim7', chord: 'dim7', rootString: 5, frets: 'x,0,1,-1,1,x', fingers: '-2314-', family: 'barre_a', name_de: 'Vermindert sept, Grundton 5. Saite' },

  // --- Shell Voicings (1-7-3 bzw. 1-3-7)
  { id: 'shell6_maj7', chord: 'maj7', rootString: 6, frets: '0,x,1,1,x,x', fingers: '1-23--', family: 'shell', name_de: 'Shell maj7 (1-7-3), Grundton 6. Saite' },
  { id: 'shell6_7', chord: '7', rootString: 6, frets: '0,x,0,1,x,x', fingers: '2-34--', family: 'shell', name_de: 'Shell 7 (1-♭7-3), Grundton 6. Saite' },
  { id: 'shell6_m7', chord: 'm7', rootString: 6, frets: '0,x,0,0,x,x', fingers: '2-34--', family: 'shell', name_de: 'Shell m7 (1-♭7-♭3), Grundton 6. Saite' },
  { id: 'shell5_maj7', chord: 'maj7', rootString: 5, frets: 'x,0,x,1,2,x', fingers: '-2-34-', family: 'shell', name_de: 'Shell maj7 (1-7-3), Grundton 5. Saite' },
  { id: 'shell5_7', chord: '7', rootString: 5, frets: 'x,0,x,0,2,x', fingers: '-1-24-', family: 'shell', name_de: 'Shell 7 (1-♭7-3), Grundton 5. Saite' },
  { id: 'shell5_m7', chord: 'm7', rootString: 5, frets: 'x,0,x,0,1,x', fingers: '-1-23-', family: 'shell', name_de: 'Shell m7 (1-♭7-♭3), Grundton 5. Saite' },

  // --- Drop-2, Grundstellung, Saiten 4–1 (Grundton auf der D-Saite)
  { id: 'drop2_4_maj7', chord: 'maj7', rootString: 4, frets: 'x,x,0,2,2,2', fingers: '--1333', family: 'drop2', name_de: 'Drop-2 maj7, Saiten 4–1, Grundstellung' },
  { id: 'drop2_4_7', chord: '7', rootString: 4, frets: 'x,x,0,2,1,2', fingers: '--1324', family: 'drop2', name_de: 'Drop-2 7, Saiten 4–1, Grundstellung' },
  { id: 'drop2_4_m7', chord: 'm7', rootString: 4, frets: 'x,x,0,2,1,1', fingers: '--1423', family: 'drop2', name_de: 'Drop-2 m7, Saiten 4–1, Grundstellung' },
  { id: 'drop2_4_m7b5', chord: 'm7b5', rootString: 4, frets: 'x,x,0,1,1,1', fingers: '--1234', family: 'drop2', name_de: 'Drop-2 m7♭5, Saiten 4–1, Grundstellung' },
  // --- Drop-2, Grundstellung, Saiten 5–2 (Grundton auf der A-Saite)
  { id: 'drop2_5_maj7', chord: 'maj7', rootString: 5, frets: 'x,0,2,1,2,x', fingers: '-1324-', family: 'drop2', name_de: 'Drop-2 maj7, Saiten 5–2, Grundstellung' },
  { id: 'drop2_5_7', chord: '7', rootString: 5, frets: 'x,0,2,0,2,x', fingers: '-1314-', family: 'drop2', name_de: 'Drop-2 7, Saiten 5–2, Grundstellung' },
  { id: 'drop2_5_m7', chord: 'm7', rootString: 5, frets: 'x,0,2,0,1,x', fingers: '-1312-', family: 'drop2', name_de: 'Drop-2 m7, Saiten 5–2, Grundstellung' },
  // --- Drop-3, Grundstellung, Grundton 6. Saite (Saiten 6,4,3,2)
  { id: 'drop3_6_maj7', chord: 'maj7', rootString: 6, frets: '0,x,1,1,0,x', fingers: '2-341-', family: 'drop3', name_de: 'Drop-3 maj7, Grundton 6. Saite' },
  { id: 'drop3_6_7', chord: '7', rootString: 6, frets: '0,x,0,1,0,x', fingers: '2-341-', family: 'drop3', name_de: 'Drop-3 7, Grundton 6. Saite' },
  { id: 'drop3_6_m7', chord: 'm7', rootString: 6, frets: '0,x,0,0,0,x', fingers: '1-111-', family: 'drop3', name_de: 'Drop-3 m7, Grundton 6. Saite' },

  // --- Dreiklänge auf den Saiten 3-2-1, Dur in drei Lagen
  { id: 'triad_321_maj_root', chord: 'maj', rootString: 3, frets: 'x,x,x,0,0,-2', fingers: '---341', family: 'triad', inversion: 0, name_de: 'Dur-Dreiklang Saiten 3–1, Grundstellung' },
  // --- Shell Voicings, Ergänzung: 1-3-7 und vierstimmige Shells für m7♭5 und °7 (die ♭5 unterscheidet sie von m7 bzw. m6)
  { id: 'shell6_m7b5', chord: 'm7b5', rootString: 6, frets: '0,1,0,0,x,x', family: 'shell', name_de: 'Shell m7♭5 (1-♭5-♭7-♭3), Grundton 6. Saite' },
  { id: 'shell6_dim7', chord: 'dim7', rootString: 6, frets: '0,1,-1,0,x,x', family: 'shell', name_de: 'Shell °7 (1-♭5-𝄫7-♭3), Grundton 6. Saite' },
  { id: 'shell5_m7b5', chord: 'm7b5', rootString: 5, frets: 'x,0,1,0,1,x', family: 'shell', name_de: 'Shell m7♭5 (1-♭5-♭7-♭3), Grundton 5. Saite' },
  { id: 'shell6_maj7_137', chord: 'maj7', rootString: 6, frets: '0,-1,1,x,x,x', family: 'shell', name_de: 'Shell maj7 (1-3-7), Grundton 6. Saite' },
  { id: 'shell6_7_137', chord: '7', rootString: 6, frets: '0,-1,0,x,x,x', family: 'shell', name_de: 'Shell 7 (1-3-♭7), Grundton 6. Saite' },
  { id: 'shell6_m7_137', chord: 'm7', rootString: 6, frets: '0,-2,0,x,x,x', family: 'shell', name_de: 'Shell m7 (1-♭3-♭7), Grundton 6. Saite' },
  { id: 'shell5_maj7_137', chord: 'maj7', rootString: 5, frets: 'x,0,-1,1,x,x', family: 'shell', name_de: 'Shell maj7 (1-3-7), Grundton 5. Saite' },
  { id: 'shell5_7_137', chord: '7', rootString: 5, frets: 'x,0,-1,0,x,x', family: 'shell', name_de: 'Shell 7 (1-3-♭7), Grundton 5. Saite' },
  { id: 'shell5_m7_137', chord: 'm7', rootString: 5, frets: 'x,0,-2,0,x,x', family: 'shell', name_de: 'Shell m7 (1-♭3-♭7), Grundton 5. Saite' },
  // --- Drop-2 in allen Umkehrungen (berechnet und mit checkVoicing geprüft)
  { id: 'drop2_4_maj7_u1', chord: 'maj7', rootString: 2, frets: 'x,x,1,3,0,2', family: 'drop2', inversion: 1, name_de: 'Drop-2 maj7, Saiten 4–1, 1. Umkehrung (Terz im Bass)', notes_de: 'Schichtung von unten: 3-7-1-5' },
  { id: 'drop2_4_maj7_u2', chord: 'maj7', rootString: 3, frets: 'x,x,0,0,0,2', family: 'drop2', inversion: 2, name_de: 'Drop-2 maj7, Saiten 4–1, 2. Umkehrung (Quinte im Bass)', notes_de: 'Schichtung von unten: 5-1-3-7' },
  { id: 'drop2_4_maj7_u3', chord: 'maj7', rootString: 1, frets: 'x,x,1,1,0,0', family: 'drop2', inversion: 3, name_de: 'Drop-2 maj7, Saiten 4–1, 3. Umkehrung (Septime im Bass)', notes_de: 'Schichtung von unten: 7-3-5-1' },
  { id: 'drop2_4_7_u1', chord: '7', rootString: 2, frets: 'x,x,1,2,0,2', family: 'drop2', inversion: 1, name_de: 'Drop-2 7, Saiten 4–1, 1. Umkehrung (Terz im Bass)', notes_de: 'Schichtung von unten: 3-♭7-1-5' },
  { id: 'drop2_4_7_u2', chord: '7', rootString: 3, frets: 'x,x,0,0,0,1', family: 'drop2', inversion: 2, name_de: 'Drop-2 7, Saiten 4–1, 2. Umkehrung (Quinte im Bass)', notes_de: 'Schichtung von unten: 5-1-3-♭7' },
  { id: 'drop2_4_7_u3', chord: '7', rootString: 1, frets: 'x,x,0,1,0,0', family: 'drop2', inversion: 3, name_de: 'Drop-2 7, Saiten 4–1, 3. Umkehrung (Septime im Bass)', notes_de: 'Schichtung von unten: ♭7-3-5-1' },
  { id: 'drop2_4_m7_u1', chord: 'm7', rootString: 2, frets: 'x,x,0,2,0,2', family: 'drop2', inversion: 1, name_de: 'Drop-2 m7, Saiten 4–1, 1. Umkehrung (Terz im Bass)', notes_de: 'Schichtung von unten: ♭3-♭7-1-5' },
  { id: 'drop2_4_m7_u2', chord: 'm7', rootString: 3, frets: 'x,x,0,0,-1,1', family: 'drop2', inversion: 2, name_de: 'Drop-2 m7, Saiten 4–1, 2. Umkehrung (Quinte im Bass)', notes_de: 'Schichtung von unten: 5-1-♭3-♭7' },
  { id: 'drop2_4_m7_u3', chord: 'm7', rootString: 1, frets: 'x,x,0,0,0,0', family: 'drop2', inversion: 3, name_de: 'Drop-2 m7, Saiten 4–1, 3. Umkehrung (Septime im Bass)', notes_de: 'Schichtung von unten: ♭7-♭3-5-1' },
  { id: 'drop2_4_m7b5_u1', chord: 'm7b5', rootString: 2, frets: 'x,x,0,2,0,1', family: 'drop2', inversion: 1, name_de: 'Drop-2 m7♭5, Saiten 4–1, 1. Umkehrung (Terz im Bass)', notes_de: 'Schichtung von unten: ♭3-♭7-1-♭5' },
  { id: 'drop2_4_m7b5_u2', chord: 'm7b5', rootString: 3, frets: 'x,x,-1,0,-1,1', family: 'drop2', inversion: 2, name_de: 'Drop-2 m7♭5, Saiten 4–1, 2. Umkehrung (Quinte im Bass)', notes_de: 'Schichtung von unten: ♭5-1-♭3-♭7' },
  { id: 'drop2_4_m7b5_u3', chord: 'm7b5', rootString: 1, frets: 'x,x,0,0,-1,0', family: 'drop2', inversion: 3, name_de: 'Drop-2 m7♭5, Saiten 4–1, 3. Umkehrung (Septime im Bass)', notes_de: 'Schichtung von unten: ♭7-♭3-♭5-1' },
  { id: 'drop2_5_maj7_u1', chord: 'maj7', rootString: 3, frets: 'x,2,4,0,3,x', family: 'drop2', inversion: 1, name_de: 'Drop-2 maj7, Saiten 5–2, 1. Umkehrung (Terz im Bass)', notes_de: 'Schichtung von unten: 3-7-1-5' },
  { id: 'drop2_5_maj7_u2', chord: 'maj7', rootString: 4, frets: 'x,0,0,-1,2,x', family: 'drop2', inversion: 2, name_de: 'Drop-2 maj7, Saiten 5–2, 2. Umkehrung (Quinte im Bass)', notes_de: 'Schichtung von unten: 5-1-3-7' },
  { id: 'drop2_5_maj7_u3', chord: 'maj7', rootString: 2, frets: 'x,1,1,-1,0,x', family: 'drop2', inversion: 3, name_de: 'Drop-2 maj7, Saiten 5–2, 3. Umkehrung (Septime im Bass)', notes_de: 'Schichtung von unten: 7-3-5-1' },
  { id: 'drop2_5_7_u1', chord: '7', rootString: 3, frets: 'x,2,3,0,3,x', family: 'drop2', inversion: 1, name_de: 'Drop-2 7, Saiten 5–2, 1. Umkehrung (Terz im Bass)', notes_de: 'Schichtung von unten: 3-♭7-1-5' },
  { id: 'drop2_5_7_u2', chord: '7', rootString: 4, frets: 'x,0,0,-1,1,x', family: 'drop2', inversion: 2, name_de: 'Drop-2 7, Saiten 5–2, 2. Umkehrung (Quinte im Bass)', notes_de: 'Schichtung von unten: 5-1-3-♭7' },
  { id: 'drop2_5_7_u3', chord: '7', rootString: 2, frets: 'x,0,1,-1,0,x', family: 'drop2', inversion: 3, name_de: 'Drop-2 7, Saiten 5–2, 3. Umkehrung (Septime im Bass)', notes_de: 'Schichtung von unten: ♭7-3-5-1' },
  { id: 'drop2_5_m7_u1', chord: 'm7', rootString: 3, frets: 'x,1,3,0,3,x', family: 'drop2', inversion: 1, name_de: 'Drop-2 m7, Saiten 5–2, 1. Umkehrung (Terz im Bass)', notes_de: 'Schichtung von unten: ♭3-♭7-1-5' },
  { id: 'drop2_5_m7_u2', chord: 'm7', rootString: 4, frets: 'x,0,0,-2,1,x', family: 'drop2', inversion: 2, name_de: 'Drop-2 m7, Saiten 5–2, 2. Umkehrung (Quinte im Bass)', notes_de: 'Schichtung von unten: 5-1-♭3-♭7' },
  { id: 'drop2_5_m7_u3', chord: 'm7', rootString: 2, frets: 'x,0,0,-1,0,x', family: 'drop2', inversion: 3, name_de: 'Drop-2 m7, Saiten 5–2, 3. Umkehrung (Septime im Bass)', notes_de: 'Schichtung von unten: ♭7-♭3-5-1' },
  { id: 'drop2_5_m7b5', chord: 'm7b5', rootString: 5, frets: 'x,0,1,0,1,x', family: 'drop2', inversion: 0, name_de: 'Drop-2 m7♭5, Saiten 5–2, Grundstellung', notes_de: 'Schichtung von unten: 1-♭5-♭7-♭3' },
  { id: 'drop2_5_m7b5_u1', chord: 'm7b5', rootString: 3, frets: 'x,1,3,0,2,x', family: 'drop2', inversion: 1, name_de: 'Drop-2 m7♭5, Saiten 5–2, 1. Umkehrung (Terz im Bass)', notes_de: 'Schichtung von unten: ♭3-♭7-1-♭5' },
  { id: 'drop2_5_m7b5_u2', chord: 'm7b5', rootString: 4, frets: 'x,-1,0,-2,1,x', family: 'drop2', inversion: 2, name_de: 'Drop-2 m7♭5, Saiten 5–2, 2. Umkehrung (Quinte im Bass)', notes_de: 'Schichtung von unten: ♭5-1-♭3-♭7' },
  { id: 'drop2_5_m7b5_u3', chord: 'm7b5', rootString: 2, frets: 'x,0,0,-2,0,x', family: 'drop2', inversion: 3, name_de: 'Drop-2 m7♭5, Saiten 5–2, 3. Umkehrung (Septime im Bass)', notes_de: 'Schichtung von unten: ♭7-♭3-♭5-1' },
  // --- Drop-3, Grundstellung, Bass auf der 6. und 5. Saite
  { id: 'drop3_6_m7b5', chord: 'm7b5', rootString: 6, frets: '0,x,0,0,-1,x', family: 'drop3', inversion: 0, name_de: 'Drop-3 m7♭5, Grundton 6. Saite', notes_de: 'Schichtung von unten: 1-♭7-♭3-♭5' },
  { id: 'drop3_5_maj7', chord: 'maj7', rootString: 5, frets: 'x,0,x,1,2,0', family: 'drop3', inversion: 0, name_de: 'Drop-3 maj7, Grundton 5. Saite', notes_de: 'Schichtung von unten: 1-7-3-5' },
  { id: 'drop3_5_7', chord: '7', rootString: 5, frets: 'x,0,x,0,2,0', family: 'drop3', inversion: 0, name_de: 'Drop-3 7, Grundton 5. Saite', notes_de: 'Schichtung von unten: 1-♭7-3-5' },
  { id: 'drop3_5_m7', chord: 'm7', rootString: 5, frets: 'x,0,x,0,1,0', family: 'drop3', inversion: 0, name_de: 'Drop-3 m7, Grundton 5. Saite', notes_de: 'Schichtung von unten: 1-♭7-♭3-5' },
  { id: 'drop3_5_m7b5', chord: 'm7b5', rootString: 5, frets: 'x,0,x,0,1,-1', family: 'drop3', inversion: 0, name_de: 'Drop-3 m7♭5, Grundton 5. Saite', notes_de: 'Schichtung von unten: 1-♭7-♭3-♭5' },
  // --- Dur- und Moll-Dreiklänge auf drei Saitengruppen, alle Umkehrungen
  { id: 'triad_321_maj_u1', chord: 'maj', rootString: 1, frets: 'x,x,x,1,0,0', family: 'triad', inversion: 1, name_de: 'Dur-Dreiklang Saiten 3–1, 1. Umkehrung', notes_de: 'Schichtung von unten: 3-5-1' },
  { id: 'triad_321_maj_u2', chord: 'maj', rootString: 2, frets: 'x,x,x,-1,0,-1', family: 'triad', inversion: 2, name_de: 'Dur-Dreiklang Saiten 3–1, 2. Umkehrung', notes_de: 'Schichtung von unten: 5-1-3' },
  { id: 'triad_321_min_root', chord: 'min', rootString: 3, frets: 'x,x,x,0,-1,-2', family: 'triad', inversion: 0, name_de: 'Moll-Dreiklang Saiten 3–1, Grundstellung', notes_de: 'Schichtung von unten: 1-♭3-5' },
  { id: 'triad_321_min_u1', chord: 'min', rootString: 1, frets: 'x,x,x,0,0,0', family: 'triad', inversion: 1, name_de: 'Moll-Dreiklang Saiten 3–1, 1. Umkehrung', notes_de: 'Schichtung von unten: ♭3-5-1' },
  { id: 'triad_321_min_u2', chord: 'min', rootString: 2, frets: 'x,x,x,-1,0,-2', family: 'triad', inversion: 2, name_de: 'Moll-Dreiklang Saiten 3–1, 2. Umkehrung', notes_de: 'Schichtung von unten: 5-1-♭3' },
  { id: 'triad_432_maj_root', chord: 'maj', rootString: 4, frets: 'x,x,0,-1,-2,x', family: 'triad', inversion: 0, name_de: 'Dur-Dreiklang Saiten 4–2, Grundstellung', notes_de: 'Schichtung von unten: 1-3-5' },
  { id: 'triad_432_maj_u1', chord: 'maj', rootString: 2, frets: 'x,x,1,-1,0,x', family: 'triad', inversion: 1, name_de: 'Dur-Dreiklang Saiten 4–2, 1. Umkehrung', notes_de: 'Schichtung von unten: 3-5-1' },
  { id: 'triad_432_maj_u2', chord: 'maj', rootString: 3, frets: 'x,x,0,0,0,x', family: 'triad', inversion: 2, name_de: 'Dur-Dreiklang Saiten 4–2, 2. Umkehrung', notes_de: 'Schichtung von unten: 5-1-3' },
  { id: 'triad_432_min_root', chord: 'min', rootString: 4, frets: 'x,x,0,-2,-2,x', family: 'triad', inversion: 0, name_de: 'Moll-Dreiklang Saiten 4–2, Grundstellung', notes_de: 'Schichtung von unten: 1-♭3-5' },
  { id: 'triad_432_min_u1', chord: 'min', rootString: 2, frets: 'x,x,0,-1,0,x', family: 'triad', inversion: 1, name_de: 'Moll-Dreiklang Saiten 4–2, 1. Umkehrung', notes_de: 'Schichtung von unten: ♭3-5-1' },
  { id: 'triad_432_min_u2', chord: 'min', rootString: 3, frets: 'x,x,0,0,-1,x', family: 'triad', inversion: 2, name_de: 'Moll-Dreiklang Saiten 4–2, 2. Umkehrung', notes_de: 'Schichtung von unten: 5-1-♭3' },
  { id: 'triad_543_maj_root', chord: 'maj', rootString: 5, frets: 'x,0,-1,-3,x,x', family: 'triad', inversion: 0, name_de: 'Dur-Dreiklang Saiten 5–3, Grundstellung', notes_de: 'Schichtung von unten: 1-3-5' },
  { id: 'triad_543_maj_u1', chord: 'maj', rootString: 3, frets: 'x,2,0,0,x,x', family: 'triad', inversion: 1, name_de: 'Dur-Dreiklang Saiten 5–3, 1. Umkehrung', notes_de: 'Schichtung von unten: 3-5-1' },
  { id: 'triad_543_maj_u2', chord: 'maj', rootString: 4, frets: 'x,0,0,-1,x,x', family: 'triad', inversion: 2, name_de: 'Dur-Dreiklang Saiten 5–3, 2. Umkehrung', notes_de: 'Schichtung von unten: 5-1-3' },
  { id: 'triad_543_min_root', chord: 'min', rootString: 5, frets: 'x,0,-2,-3,x,x', family: 'triad', inversion: 0, name_de: 'Moll-Dreiklang Saiten 5–3, Grundstellung', notes_de: 'Schichtung von unten: 1-♭3-5' },
  { id: 'triad_543_min_u1', chord: 'min', rootString: 3, frets: 'x,1,0,0,x,x', family: 'triad', inversion: 1, name_de: 'Moll-Dreiklang Saiten 5–3, 1. Umkehrung', notes_de: 'Schichtung von unten: ♭3-5-1' },
  { id: 'triad_543_min_u2', chord: 'min', rootString: 4, frets: 'x,0,0,-2,x,x', family: 'triad', inversion: 2, name_de: 'Moll-Dreiklang Saiten 5–3, 2. Umkehrung', notes_de: 'Schichtung von unten: 5-1-♭3' },
];

// ---------------------------------------------------------------------------
// Auflösung und Prüfung von Griffbildern
// ---------------------------------------------------------------------------

export function parseFrets(v: VoicingDef): (number | null)[] {
  const parts = v.rootString ? v.frets.split(',') : v.frets.split('');
  if (parts.length !== 6) throw new Error(`${v.id}: 6 Saiten erwartet`);
  return parts.map((p) => (p === 'x' ? null : Number(p)));
}

/** Klingende MIDI-Töne (Saite 6→1, null = nicht gespielt). Verschiebbare Formen werden auf rootFret gesetzt. */
export function voicingMidis(v: VoicingDef, tuning: TuningDef, rootFret = 5): (number | null)[] {
  const open = stringMidis(tuning);
  const rel = parseFrets(v);
  return rel.map((f, i) => (f === null ? null : open[i] + (v.rootString ? f + rootFret : f)));
}

/** Liefert eine Fehlerbeschreibung oder null, wenn das Griffbild zum Akkordtyp passt. */
export function checkVoicing(v: VoicingDef, tuning: TuningDef = TUNINGS[0]): string | null {
  const chord = CHORDS.find((c) => c.id === v.chord);
  if (!chord) return `${v.id}: unbekannter Akkordtyp ${v.chord}`;
  const midis = voicingMidis(v, tuning);
  if (midis.some((m) => m !== null && m < 0)) return `${v.id}: negativer Bund`;
  let rootPc: number;
  if (v.rootString) {
    const m = midis[6 - v.rootString];
    if (m === null) return `${v.id}: Grundtonsaite nicht gespielt`;
    rootPc = mod(m, 12);
  } else {
    rootPc = pc(parseNoteId(v.root!));
  }
  const toneSemis = chord.tones.map((t) => mod(intervalSemitones(parseIntervalId(t.iv)), 12));
  const played = midis.filter((m): m is number => m !== null).map((m) => mod(m - rootPc, 12));
  for (const p of played) if (!toneSemis.includes(p)) return `${v.id}: fremder Ton (${p} Halbtöne über dem Grundton)`;
  chord.tones.forEach((t, i) => {
    if (!t.omissible && !(v.omit ?? []).includes(t.iv) && !played.includes(toneSemis[i])) {
      throw new Error(`${v.id}: Pflichtton ${t.iv} fehlt`);
    }
  });
  const bass = played[0];
  const inv = v.inversion ?? 0;
  const expectedBass = toneSemis[[0, 1, 2, 3][inv]];
  if (bass !== expectedBass) return `${v.id}: Basston passt nicht zur Umkehrung ${inv}`;
  return null;
}
