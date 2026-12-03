// Ton-, Akkord- und Intervallnamen für Aufgaben und Antworten; Eingaben in beiden Benennungen verstehen.
import { allSpelledNotes, nameDe, nameIntl, pc, parseIntervalId, intervalNameDe, intervalSemitones, type Note } from '../../../db/src/music/core.ts';
import { CHORDS } from '../../../db/src/music/catalog.ts';

export type Naming = 'de' | 'intl';

export function noteLabel(n: Note, naming: Naming): string {
  if (naming === 'de') return nameDe(n);
  const s = nameIntl(n);
  return s[0] + s.slice(1).replace(/##|x/g, '𝄪').replace(/#/g, '♯').replace(/bb/g, '𝄫').replace(/b/g, '♭');
}

export function chordLabel(root: Note, chordType: string, naming: Naming): string {
  const c = CHORDS.find((x) => x.id === chordType);
  if (!c) throw new Error('Unbekannter Akkordtyp ' + chordType);
  return noteLabel(root, naming) + c.symbol;
}

export function chordName(chordType: string): string {
  return CHORDS.find((x) => x.id === chordType)?.name_de ?? chordType;
}

export function intervalLabel(id: string): string {
  return intervalNameDe(parseIntervalId(id));
}
export function semitonesOf(id: string): number {
  return intervalSemitones(parseIntervalId(id));
}

const ALL = allSpelledNotes();
const DE = new Map(ALL.map((n) => [nameDe(n).toLowerCase(), n]));

/** Tonname aus einer Eingabe lesen. Deutsch: H, B = B♭, Fis, Es. International: B, B♭/Bb, F♯/F#.
 *  Eindeutige Formen der anderen Benennung (Fis, F#) werden immer verstanden; nur das bloße „B" hängt von der Einstellung ab. */
export function parseNoteName(text: string, naming: Naming): Note | null {
  const t = text.trim().replace(/♯/g, '#').replace(/♭/g, 'b').replace(/𝄪/g, '##').replace(/𝄫/g, 'bb');
  if (!t) return null;
  const intl = /^([A-Ga-g])(#{1,2}|b{1,2})?$/.exec(t);
  const de = DE.get(t.toLowerCase());
  if (/^[bB]$/.test(t)) return naming === 'de' ? de! : { letter: 'B', accidental: 0 };
  if (intl && (naming === 'intl' || intl[2] || !de)) {
    const acc = !intl[2] ? 0 : intl[2][0] === '#' ? intl[2].length : -intl[2].length;
    return { letter: intl[1].toUpperCase() as Note['letter'], accidental: acc };
  }
  return de ?? null;
}

/** Notennamen-Folge aus einer Eingabe („C E G H", „C, E, G, H", „C-E-G-H"). */
export function parseNoteList(text: string, naming: Naming): (Note | null)[] {
  return text.split(/[\s,;–—-]+/).filter(Boolean).map((w) => parseNoteName(w, naming));
}

export const samePitchClass = (a: Note, b: Note) => pc(a) === pc(b);
export const sameSpelling = (a: Note, b: Note) => a.letter === b.letter && a.accidental === b.accidental;

/** Akkordsymbol aus einer Eingabe lesen: Grundton + Typ (Hauptsymbol oder Schreibvariante). */
export function parseChordSymbol(text: string, naming: Naming): { root: Note; chordType: string } | null {
  const t = text.trim().replace(/\s+/g, '').replace(/♯/g, '#').replace(/♭/g, 'b');
  const m = /^([A-Ha-h](?:isis|eses|is|es|s|##|#|bb|b)?)(.*)$/.exec(t);
  if (!m) return null;
  // „B" + „b5" mehrdeutig: längsten Grundton probieren, der einen gültigen Typ übrig lässt
  for (let cut = m[1].length; cut >= 1; cut--) {
    const root = parseNoteName(t.slice(0, cut), naming);
    if (!root) continue;
    const rest = t.slice(cut);
    const type = chordTypeFromSuffix(rest);
    if (type) return { root, chordType: type };
  }
  return null;
}

const norm = (s: string) => s.replace(/♯/g, '#').replace(/♭/g, 'b').replace(/\s+/g, '').replace(/Δ/g, 'maj').replace(/^M(?=7|9|$)/, 'maj');

export function chordTypeFromSuffix(suffix: string): string | null {
  const s = norm(suffix);
  for (const c of CHORDS) {
    const variants = [c.symbol, ...c.alt.split(',')].map((v) => norm(v.trim()));
    if (variants.includes(s)) return c.id;
  }
  if (s === 'min' || s === '-') return 'min';
  if (s === 'ø' || s === 'ø7' || s === 'm7b5' || s === '-7b5') return 'm7b5';
  if (s === 'o7' || s === 'dim7') return 'dim7';
  if (s === 'o' || s === 'dim') return 'dim';
  if (s === '-7' || s === 'min7') return 'm7';
  return null;
}
