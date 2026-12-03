// Tonarten, Vorzeichen, leitereigene Akkorde und Funktionen.
import { type Note, transpose, spell, noteId, nameDe, nameIntl, pc, intervalBetween, intervalId, parseNoteId } from './core.ts';
import { SCALES, CHORDS } from './catalog.ts';

export const SHARP_ORDER = ['Fs', 'Cs', 'Gs', 'Ds', 'As', 'Es', 'Bs'];
export const FLAT_ORDER = ['Bb', 'Eb', 'Ab', 'Db', 'Gb', 'Cb', 'Fb'];
// Dur-Tonarten im Quintenzirkel, −7 … +7
const MAJOR_TONICS = ['Cb', 'Gb', 'Db', 'Ab', 'Eb', 'Bb', 'F', 'C', 'G', 'D', 'A', 'E', 'B', 'Fs', 'Cs'];

export interface KeyDef {
  id: string;
  tonic: Note;
  mode: 'major' | 'minor';
  fifths: number;
  name_de: string;
  name_intl: string;
  signature: string[];
  relative: string;
  variant: string | null;
}

export function keyId(tonic: Note, mode: 'major' | 'minor'): string {
  return `${noteId(tonic)}-${mode}`;
}

function keyNameDe(tonic: Note, mode: 'major' | 'minor'): string {
  const n = nameDe(tonic);
  return mode === 'major' ? `${n}-Dur` : `${n.toLowerCase()}-Moll`;
}
function keyNameIntl(tonic: Note, mode: 'major' | 'minor'): string {
  return `${nameIntl(tonic)} ${mode}`;
}

export function allKeys(): KeyDef[] {
  const keys: KeyDef[] = [];
  MAJOR_TONICS.forEach((t, i) => {
    const fifths = i - 7;
    const tonic = parseNoteId(t);
    const minorTonic = transpose(tonic, 'M6'); // Paralleltonart: große Sexte aufwärts = kleine Terz abwärts
    const signature = fifths > 0 ? SHARP_ORDER.slice(0, fifths) : FLAT_ORDER.slice(0, -fifths);
    keys.push({ id: keyId(tonic, 'major'), tonic, mode: 'major', fifths, name_de: keyNameDe(tonic, 'major'),
      name_intl: keyNameIntl(tonic, 'major'), signature, relative: keyId(minorTonic, 'minor'), variant: null });
    keys.push({ id: keyId(minorTonic, 'minor'), tonic: minorTonic, mode: 'minor', fifths, name_de: keyNameDe(minorTonic, 'minor'),
      name_intl: keyNameIntl(minorTonic, 'minor'), signature, relative: keyId(tonic, 'major'), variant: null });
  });
  const ids = new Set(keys.map((k) => k.id));
  for (const k of keys) {
    const v = keyId(k.tonic, k.mode === 'major' ? 'minor' : 'major');
    k.variant = ids.has(v) ? v : null; // z. B. Cis-Dur ↔ cis-Moll; gis-Moll hat keine notierbare Variante in diesem Bereich (Gis-Dur = 8 ♯)
  }
  return keys;
}

/** Bestimmt den Akkordtyp anhand der Intervalle über dem Grundton. */
export function identifyChordType(root: Note, notes: Note[]): string {
  const ivs = notes.map((n) => intervalId(intervalBetween(root, n)));
  for (const c of CHORDS) {
    const f = c.tones.map((t) => t.iv);
    if (f.length === ivs.length && f.every((x, i) => x === ivs[i])) return c.id;
  }
  throw new Error(`Unbekannter Akkord: ${notes.map(noteId).join(' ')}`);
}

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];

export function romanFor(degree: number, chordType: string): string {
  const base = ROMAN[degree - 1];
  switch (chordType) {
    case 'maj': return base;
    case 'min': return base.toLowerCase();
    case 'dim': return base.toLowerCase() + '°';
    case 'aug': return base + '+';
    case 'maj7': return base + 'maj7';
    case '7': return base + '7';
    case 'm7': return base.toLowerCase() + '7';
    case 'm7b5': return base.toLowerCase() + 'ø7';
    case 'dim7': return base.toLowerCase() + '°7';
    case 'mmaj7': return base.toLowerCase() + '(maj7)';
    case 'maj7s5': return base + '+maj7';
    default: return base + `(${chordType})`;
  }
}

// Funktionsbezeichnungen (Funktionstheorie) je Stufe — nur für die gebräuchlichen Stufen.
// Dur: I T, ii Sp, iii Dp, IV S, V D, vi Tp, vii° verkürzte Dominante.
// Moll (natürlich/harmonisch): i t, ii° s (Subdominante mit Sexte, verkürzt), III tP, iv s, v d, V D, VI sP, VII dP, vii° Dv.
export function functionFor(mode: 'major' | 'minor', degree: number, chordType: string): string | null {
  const t = chordType.replace(/7.*$/, '');
  if (mode === 'major') {
    return ({ 1: 'T', 2: 'Sp', 3: 'Dp', 4: 'S', 5: 'D', 6: 'Tp', 7: 'Dv' } as Record<number, string>)[degree] ?? null;
  }
  switch (degree) {
    case 1: return 't';
    case 2: return 's'; // ii° / iiø7 als Subdominantvertreter
    case 3: return chordType.startsWith('aug') || chordType === 'maj7s5' ? null : 'tP';
    case 4: return chordType === 'maj' || chordType === '7' ? 'S' : 's';
    case 5: return chordType === 'maj' || chordType === '7' ? 'D' : chordType === 'min' || chordType === 'm7' ? 'd' : null;
    case 6: return chordType === 'maj' || chordType === 'maj7' ? 'sP' : null;
    case 7: return t === 'dim' || chordType === 'm7b5' || chordType === 'dim7' ? 'Dv' : chordType === 'maj' || chordType === '7' ? 'dP' : null;
  }
  return null;
}

export interface DiatonicChord {
  key: string; scale: string; degree: number; size: 3 | 4; root: Note; chordType: string; roman: string; fn: string | null;
}

export function diatonicChords(k: KeyDef): DiatonicChord[] {
  const scales = k.mode === 'major' ? ['major'] : ['natural_minor', 'harmonic_minor', 'melodic_minor'];
  const out: DiatonicChord[] = [];
  for (const sid of scales) {
    const sc = SCALES.find((s) => s.id === sid)!;
    const notes = spell(k.tonic, sc.formula);
    for (let d = 1; d <= 7; d++) {
      for (const size of [3, 4] as const) {
        const tones = [0, 2, 4, 6].slice(0, size).map((o) => notes[(d - 1 + o) % 7]);
        const ct = identifyChordType(tones[0], tones);
        out.push({ key: k.id, scale: sid, degree: d, size, root: tones[0], chordType: ct, roman: romanFor(d, ct), fn: functionFor(k.mode, d, ct) });
      }
    }
  }
  return out;
}

export { pc };
