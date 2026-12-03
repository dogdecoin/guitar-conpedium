// Kleines Notenformat für Lektionen (SOFTWARE_ARCHITECTURE 10.2).
//
//   D4/8 E4 Fis4 G4 | A4/2 [C4 E4 G4 B4]/4 p/4 |
//
// - Ton: deutscher Tonname (C D E F G A H, B = B♭, Fis, Es, As, Heses …) + Oktave (wissenschaftlich, C4 = eingestrichenes c).
//   Für die Gitarre gilt: geschrieben wird im oktavierenden Violinschlüssel, klingend eine Oktave tiefer.
// - Dauer nach "/": 1 2 4 8 16 32, Punkte mit "." (z. B. /4.); gilt weiter, bis eine neue Dauer kommt.
// - Akkord: [Ton Ton …]/Dauer.   Pause: p/Dauer.   Taktstrich: |.
// - Saite erzwingen (für Tabulatur): Ton:Saite, z. B. G3:3.
import { allSpelledNotes, nameDe, type Note, NATURAL_PC } from './core.ts';

export interface PitchedNote { note: Note; octave: number; string?: number }
export interface Duration { den: number; dots: number }
export type NotationEvent =
  | { kind: 'note'; notes: [PitchedNote]; dur: Duration }
  | { kind: 'chord'; notes: PitchedNote[]; dur: Duration }
  | { kind: 'rest'; dur: Duration };
export interface Notation { measures: NotationEvent[][] }

const BY_GERMAN_NAME = new Map(allSpelledNotes().map((n) => [nameDe(n), n]));
const DENS = new Set([1, 2, 4, 8, 16, 32]);

export class NotationError extends Error {}

export function parsePitch(token: string): PitchedNote {
  const m = /^([A-H][a-z]*)(-?\d)(?::([1-6]))?$/.exec(token);
  if (!m) throw new NotationError(`„${token}" ist kein Ton (erwartet z. B. Fis4 oder H3).`);
  const note = BY_GERMAN_NAME.get(m[1]);
  if (!note) throw new NotationError(`Unbekannter Tonname „${m[1]}".`);
  return { note, octave: Number(m[2]), ...(m[3] ? { string: Number(m[3]) } : {}) };
}

function parseDuration(s: string): Duration {
  const m = /^(\d+)(\.{0,2})$/.exec(s);
  if (!m || !DENS.has(Number(m[1]))) throw new NotationError(`Ungültige Dauer „/${s}" (erlaubt: 1 2 4 8 16 32, Punkte mit .).`);
  return { den: Number(m[1]), dots: m[2].length };
}

/** Dauer als Bruchteil einer Ganzen. */
export function durationValue(d: Duration): number {
  let v = 1 / d.den;
  let add = v;
  for (let i = 0; i < d.dots; i++) { add /= 2; v += add; }
  return v;
}

export function midiOfPitch(p: PitchedNote): number {
  return 12 * (p.octave + 1) + NATURAL_PC[p.note.letter] + p.note.accidental;
}

export function parseNotation(src: string): Notation {
  const tokens = src.replace(/\[/g, ' [ ').replace(/\]/g, ' ] ').replace(/\|/g, ' | ').trim().split(/\s+/).filter(Boolean);
  const measures: NotationEvent[][] = [[]];
  let dur: Duration = { den: 4, dots: 0 };
  let i = 0;
  const takeDur = (tok: string): [string, Duration] => {
    const k = tok.indexOf('/');
    if (k < 0) return [tok, dur];
    dur = parseDuration(tok.slice(k + 1));
    return [tok.slice(0, k), dur];
  };
  while (i < tokens.length) {
    const t = tokens[i];
    if (t === '|') { measures.push([]); i++; continue; }
    if (t === '[') {
      const notes: PitchedNote[] = [];
      i++;
      while (i < tokens.length && tokens[i] !== ']') notes.push(parsePitch(tokens[i++]));
      if (tokens[i] !== ']') throw new NotationError('Akkord ohne schließende Klammer ].');
      i++;
      if (notes.length < 2) throw new NotationError('Ein Akkord braucht mindestens zwei Töne.');
      let d = dur;
      if (tokens[i]?.startsWith('/')) { dur = parseDuration(tokens[i].slice(1)); d = dur; i++; }
      measures[measures.length - 1].push({ kind: 'chord', notes, dur: d });
      continue;
    }
    const [head, d] = takeDur(t);
    if (head === 'p') measures[measures.length - 1].push({ kind: 'rest', dur: d });
    else measures[measures.length - 1].push({ kind: 'note', notes: [parsePitch(head)], dur: d });
    i++;
  }
  if (measures.length > 1 && measures[measures.length - 1].length === 0) measures.pop();
  if (measures.some((m) => m.length === 0)) throw new NotationError('Leerer Takt.');
  return { measures };
}

/** Prüft, dass jeder Takt der Taktart entspricht. Liefert eine Fehlerbeschreibung oder null. */
export function checkMeasures(n: Notation, timeSignature: string): string | null {
  if (timeSignature === 'frei') return null;
  const m = /^(\d+)\/(\d+)$/.exec(timeSignature);
  if (!m) return `Ungültige Taktart „${timeSignature}".`;
  const target = Number(m[1]) / Number(m[2]);
  for (let k = 0; k < n.measures.length; k++) {
    const sum = n.measures[k].reduce((s, e) => s + durationValue(e.dur), 0);
    if (Math.abs(sum - target) > 1e-9) return `Takt ${k + 1} hat ${fmt(sum)} statt ${timeSignature}.`;
  }
  return null;
}

const fmt = (x: number) => { for (const d of [1, 2, 4, 8, 16, 32, 64]) if (Math.abs(x * d - Math.round(x * d)) < 1e-9) return `${Math.round(x * d)}/${d}`; return x.toFixed(3); };

/**
 * Ordnet Töne Saiten und Bünden zu (Standardstimmung, klingend = geschrieben − 12).
 * Bevorzugt tiefe Lagen; Akkorde werden auf verschiedene Saiten verteilt (Spannweite höchstens 4 Bünde, Leersaiten frei).
 * Liefert null, wenn keine spielbare Zuordnung bis Bund 19 existiert (Griffbrett der klassischen Gitarre).
 */
export function assignFrets(notes: PitchedNote[], openMidis = [40, 45, 50, 55, 59, 64], writtenOctaveUp = true): { string: number; fret: number }[] | null {
  const sounding = notes.map((p) => midiOfPitch(p) - (writtenOctaveUp ? 12 : 0));
  const order = sounding.map((m, i) => ({ m, i })).sort((a, b) => a.m - b.m);
  let best: { string: number; fret: number }[] | null = null;
  let bestScore = Infinity;
  const used: number[] = [];
  const result: ({ string: number; fret: number } | undefined)[] = new Array(notes.length);
  const rec = (k: number) => {
    if (k === order.length) {
      const fretted = result.filter((r) => r!.fret > 0).map((r) => r!.fret);
      const span = fretted.length ? Math.max(...fretted) - Math.min(...fretted) : 0;
      if (span > 4) return;
      const score = (fretted.length ? Math.max(...fretted) : 0) * 10 + span;
      if (score < bestScore) { bestScore = score; best = result.map((r) => ({ ...r! })); }
      return;
    }
    const { m, i } = order[k];
    const forced = notes[i].string;
    for (let s = 6; s >= 1; s--) {
      if (forced && forced !== s) continue;
      if (used.includes(s)) continue;
      // tiefere Töne auf tieferen Saiten (Saitennummer absteigend mit steigender Tonhöhe)
      if (k > 0 && s >= result[order[k - 1].i]!.string) continue;
      const fret = m - openMidis[6 - s];
      if (fret < 0 || fret > 19) continue;
      used.push(s); result[i] = { string: s, fret };
      rec(k + 1);
      used.pop(); result[i] = undefined;
    }
  };
  rec(0);
  return best;
}
