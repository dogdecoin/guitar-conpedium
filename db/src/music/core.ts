// Kern der Musiktheorie-Berechnung: Tonnamen, Intervalle, Transposition.
// Reines TypeScript ohne Abhängigkeiten; wird von Seed-Generator und später der App genutzt.

export const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'] as const;
export type Letter = (typeof LETTERS)[number];
export const NATURAL_PC: Record<Letter, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

export interface Note {
  letter: Letter;
  accidental: number; // -2..+2
}

export const mod = (n: number, m: number): number => ((n % m) + m) % m;

export function pc(n: Note): number {
  return mod(NATURAL_PC[n.letter] + n.accidental, 12);
}

export function letterIndex(l: Letter): number {
  return LETTERS.indexOf(l);
}

/** Stabile ASCII-ID: C, Cs, Css, Db, Dbb */
export function noteId(n: Note): string {
  const acc = n.accidental > 0 ? 's'.repeat(n.accidental) : 'b'.repeat(-n.accidental);
  return n.letter + acc;
}

export function parseNoteId(id: string): Note {
  const letter = id[0] as Letter;
  if (!LETTERS.includes(letter)) throw new Error(`Ungültiger Tonname: ${id}`);
  const rest = id.slice(1);
  if (!/^(s{0,2}|b{0,2})$/.test(rest)) throw new Error(`Ungültige Alteration: ${id}`);
  const accidental = rest.startsWith('s') ? rest.length : -rest.length;
  return { letter, accidental };
}

/** Deutsche Tonnamen: H statt B, B = B♭, Es/As, Cis/Fis, Heses usw. */
export function nameDe(n: Note): string {
  const { letter, accidental: a } = n;
  if (letter === 'B') {
    if (a === 0) return 'H';
    if (a === 1) return 'His';
    if (a === 2) return 'Hisis';
    if (a === -1) return 'B';
    return 'Heses';
  }
  if (a === 0) return letter;
  if (a > 0) return letter + 'is'.repeat(a);
  // Bs: E und A sind Vokale → Es, As, Eses, Asas
  if (letter === 'E') return a === -1 ? 'Es' : 'Eses';
  if (letter === 'A') return a === -1 ? 'As' : 'Asas';
  return letter + 'es'.repeat(-a);
}

export function nameIntl(n: Note): string {
  const sym = n.accidental === 1 ? '♯' : n.accidental === 2 ? '𝄪' : n.accidental === -1 ? '♭' : n.accidental === -2 ? '𝄫' : '';
  return n.letter + sym;
}

export function allSpelledNotes(): Note[] {
  const out: Note[] = [];
  for (const letter of LETTERS) for (let a = -2; a <= 2; a++) out.push({ letter, accidental: a });
  return out;
}

// ---------------------------------------------------------------------------
// Intervalle
// ---------------------------------------------------------------------------

export type Quality = 'd' | 'm' | 'M' | 'P' | 'A';

export interface Interval {
  generic: number; // 1 = Prime … 8 = Oktave … 15 = Doppeloktave
  quality: Quality;
}

const PERFECT_GENERICS = new Set([1, 4, 5]);
const BASE_SEMITONES: Record<number, number> = { 1: 0, 2: 2, 3: 4, 4: 5, 5: 7, 6: 9, 7: 11 };

export function isPerfectType(generic: number): boolean {
  return PERFECT_GENERICS.has(((generic - 1) % 7) + 1);
}

export function intervalSemitones(iv: Interval): number {
  const simple = ((iv.generic - 1) % 7) + 1;
  const octaves = Math.floor((iv.generic - 1) / 7);
  const base = BASE_SEMITONES[simple] + 12 * octaves; // Dur bzw. rein
  if (isPerfectType(iv.generic)) {
    const off: Record<string, number> = { d: -1, P: 0, A: 1 };
    if (!(iv.quality in off)) throw new Error(`Qualität ${iv.quality} nicht möglich für ${iv.generic}`);
    return base + off[iv.quality];
  }
  const off: Record<string, number> = { d: -2, m: -1, M: 0, A: 1 };
  if (!(iv.quality in off)) throw new Error(`Qualität ${iv.quality} nicht möglich für ${iv.generic}`);
  return base + off[iv.quality];
}

export function intervalId(iv: Interval): string {
  return iv.quality + iv.generic;
}

export function parseIntervalId(id: string): Interval {
  const m = /^([dmMPA])(\d{1,2})$/.exec(id);
  if (!m) throw new Error(`Ungültige Intervall-ID: ${id}`);
  return { quality: m[1] as Quality, generic: Number(m[2]) };
}

/** Transponiert einen geschriebenen Ton um ein Intervall aufwärts (Tonname, ohne Oktave). */
export function transpose(n: Note, iv: Interval | string): Note {
  const i = typeof iv === 'string' ? parseIntervalId(iv) : iv;
  const li = mod(letterIndex(n.letter) + i.generic - 1, 7);
  const letter = LETTERS[li];
  const target = mod(pc(n) + intervalSemitones(i), 12);
  let acc = mod(target - NATURAL_PC[letter], 12);
  if (acc > 6) acc -= 12;
  if (acc < -2 || acc > 2) throw new Error(`Nicht darstellbar: ${noteId(n)} + ${intervalId(i)}`);
  return { letter, accidental: acc };
}

/** Einfaches Intervall (Prime bis Septime) aufwärts von a nach b. */
export function intervalBetween(a: Note, b: Note): Interval {
  const generic = mod(letterIndex(b.letter) - letterIndex(a.letter), 7) + 1;
  const semis = mod(pc(b) - pc(a), 12);
  const base = BASE_SEMITONES[generic];
  const diff = semis - base;
  const norm = diff > 6 ? diff - 12 : diff < -6 ? diff + 12 : diff;
  let quality: Quality;
  if (PERFECT_GENERICS.has(generic)) {
    quality = norm === 0 ? 'P' : norm === 1 ? 'A' : norm === -1 ? 'd' : (() => { throw new Error('zu stark alteriert'); })();
  } else {
    quality = norm === 0 ? 'M' : norm === -1 ? 'm' : norm === -2 ? 'd' : norm === 1 ? 'A' : (() => { throw new Error('zu stark alteriert'); })();
  }
  return { generic, quality };
}

export function invertInterval(iv: Interval): Interval {
  if (iv.generic > 8) throw new Error('Nur einfache Intervalle');
  const generic = iv.generic === 8 ? 1 : 9 - iv.generic;
  const q: Record<Quality, Quality> = { d: 'A', A: 'd', m: 'M', M: 'm', P: 'P' };
  return { generic: iv.generic === 1 ? 8 : generic, quality: q[iv.quality] };
}

const GENERIC_DE = ['', 'Prime', 'Sekunde', 'Terz', 'Quarte', 'Quinte', 'Sexte', 'Septime', 'Oktave',
  'None', 'Dezime', 'Undezime', 'Duodezime', 'Tredezime', 'Quartdezime', 'Quintdezime'];
const GENERIC_EN = ['', 'unison', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'octave',
  'ninth', 'tenth', 'eleventh', 'twelfth', 'thirteenth', 'fourteenth', 'double octave'];
const Q_DE: Record<Quality, string> = { d: 'verminderte', m: 'kleine', M: 'große', P: 'reine', A: 'übermäßige' };
const Q_DE_SHORT: Record<Quality, string> = { d: 'v', m: 'k', M: 'g', P: 'r', A: 'ü' };
const Q_EN: Record<Quality, string> = { d: 'diminished', m: 'minor', M: 'major', P: 'perfect', A: 'augmented' };

export function intervalNameDe(iv: Interval): string {
  // "reine Prime", "verminderte Quinte"; Tritonus wird zusätzlich in der Beschreibung genannt.
  return `${Q_DE[iv.quality]} ${GENERIC_DE[iv.generic]}`;
}
export function intervalNameEn(iv: Interval): string {
  if (iv.generic === 15 && iv.quality === 'P') return 'double octave';
  return `${Q_EN[iv.quality]} ${GENERIC_EN[iv.generic]}`;
}
export function intervalShortDe(iv: Interval): string {
  return Q_DE_SHORT[iv.quality] + iv.generic;
}

/** Alle in der Datenbank geführten Intervalle (Prime bis Doppeloktave). */
export function allIntervals(): Interval[] {
  const out: Interval[] = [];
  for (let g = 1; g <= 15; g++) {
    const qs: Quality[] = isPerfectType(g) ? (g === 1 ? ['P', 'A'] : ['d', 'P', 'A']) : ['d', 'm', 'M', 'A'];
    for (const q of qs) out.push({ generic: g, quality: q });
  }
  return out;
}

export function consonanceOf(iv: Interval): 'perfect' | 'imperfect' | 'dissonant' | 'context' {
  const simple = ((iv.generic - 1) % 7) + 1;
  if (iv.quality === 'P' && (simple === 1 || simple === 5)) return 'perfect';
  if (iv.quality === 'P' && simple === 4) return 'context'; // Quarte: über dem Bass dissonant
  if ((simple === 3 || simple === 6) && (iv.quality === 'M' || iv.quality === 'm')) return 'imperfect';
  return 'dissonant';
}

/** Wendet eine Intervallformel auf einen Grundton an. */
export function spell(root: Note, formula: string[]): Note[] {
  return formula.map((id) => transpose(root, id));
}
