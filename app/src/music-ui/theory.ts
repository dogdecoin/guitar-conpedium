// Reine Hilfsfunktionen für die Musikdarstellung: Tonnamen, Akkordtöne, Griffbrett- und Griffbildlage.
// Keine React-Abhängigkeit, damit alles ohne Browser getestet werden kann.
import { allSpelledNotes, nameDe, nameIntl, pc, spell, mod, parseNoteId, type Note } from '../../../db/src/music/core.ts';
import { CHORDS, SCALES } from '../../../db/src/music/catalog.ts';
import { VOICINGS, TUNINGS, stringMidis, parseFrets, type VoicingDef } from '../../../db/src/music/guitar.ts';

export type Naming = 'de' | 'intl';

const BY_DE = new Map(allSpelledNotes().map((n) => [nameDe(n), n]));

export function noteByGermanName(name: string): Note | null {
  return BY_DE.get(name) ?? null;
}

/** Tonname nach Einstellung; „intl" mit ♯/♭ statt # und b. */
export function noteName(n: Note, naming: Naming = 'de'): string {
  if (naming === 'de') return nameDe(n);
  return nameIntl(n).replace(/##|x/, '𝄪').replace(/#/g, '♯').replace(/bb$/, '𝄫').replace(/(?<=^[A-G])b/, '♭');
}

export interface ChordTones { root: Note; tones: { note: Note; iv: string; role: string }[]; symbol: string; name: string }

export function chordTones(rootName: string, chordId: string): ChordTones | null {
  const root = noteByGermanName(rootName);
  const chord = CHORDS.find((c) => c.id === chordId);
  if (!root || !chord) return null;
  const notes = spell(root, chord.tones.map((t) => t.iv));
  return { root, tones: chord.tones.map((t, i) => ({ note: notes[i], iv: t.iv, role: t.role })), symbol: chord.symbol, name: chord.name_de };
}

export function scaleTones(rootName: string, scaleId: string): { root: Note; tones: { note: Note; iv: string; role: string }[]; name: string } | null {
  const root = noteByGermanName(rootName);
  const sc = SCALES.find((s) => s.id === scaleId);
  if (!root || !sc) return null;
  const notes = spell(root, sc.formula);
  return { root, tones: sc.formula.map((iv, i) => ({ note: notes[i], iv, role: i === 0 ? 'root' : 'tone' })), name: sc.name_de };
}

/** Kurze Intervallbezeichnung relativ zum Grundton (1, ♭3, 5, 𝄫7 …), wie in Akkordformeln üblich. */
export function degreeLabel(iv: string): string {
  const m = /^([dmMPA]+)(\d+)$/.exec(iv);
  if (!m) return iv;
  const [, q, n] = m;
  const num = Number(n);
  const perfect = [1, 4, 5, 8, 11, 12].includes(num);
  if (q === 'P' || q === 'M') return n;
  if (q === 'm') return '♭' + n;
  if (q === 'A') return '♯' + n;
  if (q === 'AA') return '𝄪' + n;
  if (q === 'd') return (perfect ? '♭' : '𝄫') + n;
  return iv;
}

export type MarkRole = 'root' | 'tone' | 'extra';
export interface FretMark { string: number; fret: number; label: string; role: MarkRole }

/** Alle Stellen der Töne (Akkord oder Skala) im Bundbereich; Saite 1 = hohe E-Saite. */
export function fretboardMarks(tones: { note: Note; iv: string; role: string }[], from: number, to: number, naming: Naming = 'de',
  labels: 'name' | 'degree' = 'name', tuning = TUNINGS[0]): FretMark[] {
  const open = stringMidis(tuning); // Saite 6 → 1
  const out: FretMark[] = [];
  for (let s = 6; s >= 1; s--) {
    for (let f = from; f <= to; f++) {
      const p = mod(open[6 - s] + f, 12);
      const t = tones.find((x) => pc(x.note) === p);
      if (!t) continue;
      const role: MarkRole = t.role === 'root' ? 'root' : ['extension', 'alteration', 'suspension'].includes(t.role) ? 'extra' : 'tone';
      out.push({ string: s, fret: f, label: labels === 'degree' ? degreeLabel(t.iv) : noteName(t.note, naming), role });
    }
  }
  return out;
}

export interface VoicingLayout {
  id: string; title: string;
  /** Bünde je Saite 6→1 (absolut), null = nicht gespielt */
  frets: (number | null)[];
  fingers: (string | null)[];
  /** Tonnamen je Saite 6→1 */
  names: (string | null)[];
  /** erster dargestellter Bund (1 = mit Sattel) */
  baseFret: number;
  rootString: number | null;
}

/** Griffbild absolut setzen. Verschiebbare Formen brauchen einen Grundton (deutscher Name). */
export function voicingLayout(id: string, rootName?: string, naming: Naming = 'de', tuning = TUNINGS[0]): VoicingLayout | null {
  const v: VoicingDef | undefined = VOICINGS.find((x) => x.id === id);
  if (!v) return null;
  const rootN = rootName ? noteByGermanName(rootName) : v.root ? parseNoteId(v.root) : null;
  if (!rootN) return null;
  const chord = chordTones(nameDe(rootN), v.chord);
  if (!chord) return null;
  const open = stringMidis(tuning);
  const rel = parseFrets(v);
  let frets: (number | null)[];
  if (v.rootString) {
    const idx = 6 - v.rootString;
    let rootFret = mod(pc(rootN) - open[idx], 12);
    const min = Math.min(...rel.filter((f): f is number => f !== null));
    if (rootFret + min < 1) rootFret += 12;
    frets = rel.map((f) => (f === null ? null : f + rootFret));
  } else {
    frets = rel;
  }
  const names = frets.map((f, i) => {
    if (f === null) return null;
    const p = mod(open[i] + f, 12);
    const t = chord.tones.find((x) => pc(x.note) === p);
    return t ? noteName(t.note, naming) : '?';
  });
  const played = frets.filter((f): f is number => f !== null && f > 0);
  const maxF = played.length ? Math.max(...played) : 0;
  const minF = played.length ? Math.min(...played) : 1;
  const baseFret = maxF <= 4 ? 1 : minF;
  const fingers = v.fingers ? v.fingers.split('').map((c, i) => (frets[i] === null || c === '-' || c === '0' ? null : c)) : frets.map(() => null);
  return { id: v.id, title: noteName(chord.root, naming) + chord.symbol, frets, fingers, names, baseFret, rootString: v.rootString ?? null };
}

/** Griffbild aus absoluten Bünden (z. B. berechnet) für ChordDiagram. */
export function layoutFromFrets(frets: (number | null)[], rootName: string, chordId: string, naming: Naming = 'de', tuning = TUNINGS[0], id = 'berechnet'): VoicingLayout | null {
  const chord = chordTones(rootName, chordId);
  if (!chord) return null;
  const open = stringMidis(tuning);
  const names = frets.map((f, i) => {
    if (f === null) return null;
    const t = chord.tones.find((x) => pc(x.note) === mod(open[i] + f, 12));
    return t ? noteName(t.note, naming) : '?';
  });
  const played = frets.filter((f): f is number => f !== null && f > 0);
  const maxF = played.length ? Math.max(...played) : 0;
  const minF = played.length ? Math.min(...played) : 1;
  return { id, title: noteName(chord.root, naming) + chord.symbol, frets, fingers: frets.map(() => null), names, baseFret: maxF <= 4 ? 1 : minF, rootString: null };
}
