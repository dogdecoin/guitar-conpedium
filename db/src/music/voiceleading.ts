// Stimmführungs-Regelprüfung für den vierstimmigen Satz (Curriculum M12.L01, Werkzeug 22).
// Regeln nach dem Lehrbuchkonsens (Kostka/Payne/Almén, Aldwell/Schachter/Cadwallader):
// Stimmumfänge, Abstände, Stimmkreuzung, Parallelen, verdeckte Parallelen in den Außenstimmen,
// Leittonverdopplung, Leitton- und Septimauflösung, Vollständigkeit der Akkorde.
import { CHORDS } from './catalog.ts';
import { NATURAL_PC, pc, transpose, mod, letterIndex, type Note } from './core.ts';
import { diatonicChords, type KeyDef } from './keys.ts';

export interface Pitch { note: Note; octave: number }
export const midiOfPitch = (p: Pitch) => 12 * (p.octave + 1) + NATURAL_PC[p.note.letter] + p.note.accidental;

export const VOICE_NAMES = ['Sopran', 'Alt', 'Tenor', 'Bass'] as const;
/** Übliche Umfänge (MIDI, klingend): S c'–g'', A g–d'', T c–g', B E–c' */
export const RANGES: [number, number][] = [[60, 79], [55, 74], [48, 67], [40, 60]];

export interface ChordSpec { roman: string; root: Note; chordType: string; tones: Note[]; bassIndex: number; seventh: boolean }

const FIG: Record<string, number> = { '': 0, '6': 1, '64': 2, '7': 0, '65': 1, '43': 2, '42': 3, '2': 3 };

/** Stufe mit Bezifferung (I, ii6, V65, viiø7, I64 …) in einer Tonart auflösen. Moll: V und vii° aus harmonischem Moll. */
export function parseRoman(k: KeyDef, roman: string): ChordSpec | null {
  const m = /^(b?)(VII|VI|V|IV|III|II|I|vii|vi|v|iv|iii|ii|i)([°ø]?)(7|65|43|42|2|64|6)?$/.exec(roman.replace(/\//g, ''));
  if (!m) return null;
  const deg = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'].indexOf(m[2].toUpperCase()) + 1;
  const fig = m[4] ?? '';
  const seventh = ['7', '65', '43', '42', '2'].includes(fig) || m[3] === 'ø';
  const scale = k.mode === 'major' ? 'major' : deg === 5 || deg === 7 ? 'harmonic_minor' : 'natural_minor';
  const c = diatonicChords(k).find((x) => x.scale === scale && x.degree === deg && x.size === (seventh ? 4 : 3));
  if (!c) return null;
  const tones = CHORDS.find((x) => x.id === c.chordType)!.tones.map((t) => transpose(c.root, t.iv));
  return { roman, root: c.root, chordType: c.chordType, tones, bassIndex: FIG[fig] ?? 0, seventh };
}

export function leadingTone(k: KeyDef): Note { return transpose(k.tonic, 'M7'); }

export type Severity = 'fehler' | 'hinweis';
export interface Finding { at: number; to?: number; rule: string; severity: Severity; text: string }

const same = (a: Note, b: Note) => a.letter === b.letter && a.accidental === b.accidental;
const ivClass = (lo: number, hi: number) => mod(hi - lo, 12);
const isPerfect = (x: number) => x === 0 || x === 7;
const pName = (x: number) => (x === 0 ? 'Oktav' : 'Quint');

/** Prüft einen vierstimmigen Satz. voices[i] = [S, A, T, B] des i-ten Akkords; specs optional zur Prüfung der Akkordtöne. */
export function checkSatz(k: KeyDef, voices: Pitch[][], specs?: (ChordSpec | null)[]): Finding[] {
  const out: Finding[] = [];
  const lt = leadingTone(k);
  const m = voices.map((ch) => ch.map(midiOfPitch));
  voices.forEach((ch, i) => {
    const mm = m[i];
    // Umfang
    ch.forEach((p, v) => { const [lo, hi] = RANGES[v]; if (mm[v] < lo || mm[v] > hi) out.push({ at: i, rule: 'umfang', severity: 'hinweis', text: `${VOICE_NAMES[v]} außerhalb des üblichen Umfangs.` }); });
    // Kreuzung und Abstände
    for (let v = 0; v < 3; v++) if (mm[v] < mm[v + 1]) out.push({ at: i, rule: 'kreuzung', severity: 'fehler', text: `Stimmkreuzung: ${VOICE_NAMES[v]} liegt unter ${VOICE_NAMES[v + 1]}.` });
    if (mm[0] - mm[1] > 12) out.push({ at: i, rule: 'abstand', severity: 'fehler', text: 'Sopran und Alt liegen mehr als eine Oktave auseinander.' });
    if (mm[1] - mm[2] > 12) out.push({ at: i, rule: 'abstand', severity: 'fehler', text: 'Alt und Tenor liegen mehr als eine Oktave auseinander.' });
    // Leitton verdoppelt
    if (ch.filter((p) => same(p.note, lt)).length > 1) out.push({ at: i, rule: 'leitton.verdoppelt', severity: 'fehler', text: 'Der Leitton ist verdoppelt.' });
    // Akkordtöne
    const sp = specs?.[i];
    if (sp) {
      const foreign = ch.filter((p) => !sp.tones.some((t) => same(t, p.note)));
      if (foreign.length) out.push({ at: i, rule: 'akkordton', severity: 'fehler', text: `Nicht im Akkord ${sp.roman}: ${foreign.map((p) => p.note.letter + (p.note.accidental > 0 ? '♯' : p.note.accidental < 0 ? '♭' : '')).join(', ')}.` });
      if (!same(ch[3].note, sp.tones[sp.bassIndex])) out.push({ at: i, rule: 'bass', severity: 'fehler', text: `Der Bass passt nicht zur Bezifferung von ${sp.roman}.` });
      const has = (t: Note) => ch.some((p) => same(p.note, t));
      if (!has(sp.tones[1])) out.push({ at: i, rule: 'vollstaendig', severity: 'fehler', text: 'Die Terz fehlt.' });
      if (!has(sp.tones[0])) out.push({ at: i, rule: 'vollstaendig', severity: 'fehler', text: 'Der Grundton fehlt.' });
      if (sp.seventh && !has(sp.tones[3])) out.push({ at: i, rule: 'vollstaendig', severity: 'fehler', text: 'Die Septime fehlt.' });
      if (!has(sp.tones[2]) && !(sp.bassIndex === 0 && ch.filter((p) => same(p.note, sp.tones[0])).length >= 2))
        out.push({ at: i, rule: 'vollstaendig', severity: 'fehler', text: 'Die Quinte fehlt, ohne dass der Grundton verdoppelt ist.' });
      if (!sp.seventh && has(sp.tones[0]) && has(sp.tones[1]) && !has(sp.tones[2]) && i < voices.length - 1)
        out.push({ at: i, rule: 'vollstaendig', severity: 'hinweis', text: 'Dreiklang ohne Quinte: im Satz meist nur im Schlussakkord.' });
      if (!sp.seventh && sp.bassIndex === 0 && foreign.length === 0) {
        const doubled = sp.tones.find((t) => ch.filter((p) => same(p.note, t)).length >= 2);
        if (doubled && !same(doubled, sp.tones[0]) && !same(doubled, lt))
          out.push({ at: i, rule: 'verdopplung', severity: 'hinweis', text: 'In Grundstellung verdoppelt man meist den Grundton.' });
      }
    }
  });
  for (let i = 0; i + 1 < voices.length; i++) {
    const a = m[i], b = m[i + 1];
    // Parallelen zwischen allen Stimmpaaren
    for (let u = 0; u < 4; u++) for (let l = u + 1; l < 4; l++) {
      const x = ivClass(a[l], a[u]), y = ivClass(b[l], b[u]);
      const du = b[u] - a[u], dl = b[l] - a[l];
      if (!isPerfect(x) || x !== y || (du === 0 && dl === 0)) continue;
      if (Math.sign(du) === Math.sign(dl) && du !== 0) out.push({ at: i, to: i + 1, rule: 'parallele', severity: 'fehler', text: `${pName(x)}parallele zwischen ${VOICE_NAMES[u]} und ${VOICE_NAMES[l]}.` });
      else if (du !== 0 && dl !== 0) out.push({ at: i, to: i + 1, rule: 'gegenparallele', severity: 'fehler', text: `${pName(x)}en in Gegenbewegung zwischen ${VOICE_NAMES[u]} und ${VOICE_NAMES[l]} (Gegenparallele).` });
    }
    // verdeckte Parallelen in den Außenstimmen
    const ds = b[0] - a[0], db = b[3] - a[3];
    const y = ivClass(b[3], b[0]);
    if (isPerfect(y) && ivClass(a[3], a[0]) !== y && ds !== 0 && Math.sign(ds) === Math.sign(db) && Math.abs(ds) > 2)
      out.push({ at: i, to: i + 1, rule: 'verdeckt', severity: 'fehler', text: `Verdeckte ${y === 0 ? 'Oktave' : 'Quinte'} in den Außenstimmen: gleiche Richtung, Sopran springt.` });
    // Leitton in der Oberstimme löst zur Tonika auf, wenn der nächste Akkord sie enthält
    const nextHasTonic = voices[i + 1].some((p) => same(p.note, k.tonic));
    if (same(voices[i][0].note, lt) && nextHasTonic && b[0] - a[0] !== 1)
      out.push({ at: i, to: i + 1, rule: 'leitton', severity: 'fehler', text: 'Der Leitton im Sopran löst sich nicht aufwärts zur Tonika auf.' });
    // Septime abwärts
    const sp = specs?.[i];
    if (sp?.seventh) {
      voices[i].forEach((p, v) => {
        if (!same(p.note, sp.tones[3])) return;
        const d = b[v] - a[v];
        if (!(d === -1 || d === -2) && !(d === 0 && specs?.[i + 1]?.tones.some((t) => same(t, p.note))))
          out.push({ at: i, to: i + 1, rule: 'septime', severity: 'fehler', text: `Die Septime im ${VOICE_NAMES[v]} löst sich nicht stufenweise abwärts auf.` });
      });
    }
    // übermäßige Sekunde und große Sprünge
    for (let v = 0; v < 4; v++) {
      const d = Math.abs(b[v] - a[v]);
      const steps = Math.abs(letterIndex(voices[i + 1][v].note.letter) - letterIndex(voices[i][v].note.letter));
      if (d === 3 && (steps === 1 || steps === 6)) out.push({ at: i, to: i + 1, rule: 'uebermaessig', severity: 'fehler', text: `Übermäßige Sekunde im ${VOICE_NAMES[v]}.` });
      if (v < 3 && d > 12) out.push({ at: i, to: i + 1, rule: 'sprung', severity: 'hinweis', text: `Sprung über eine Oktave im ${VOICE_NAMES[v]}.` });
    }
  }
  return out;
}

/** Sucht einen regelgerechten Satz (Tiefensuche, Stimmen möglichst nah). Für Musterlösungen und Selbsttests. */
export function solveSatz(k: KeyDef, specs: ChordSpec[], bass: Pitch[]): Pitch[][] | null {
  const cands = (sp: ChordSpec, v: number): Pitch[] => {
    const out: Pitch[] = [];
    for (const t of sp.tones) for (let o = 2; o <= 6; o++) {
      const p = { note: t, octave: o }; const x = midiOfPitch(p);
      if (x >= RANGES[v][0] && x <= RANGES[v][1]) out.push(p);
    }
    return out;
  };
  const res: Pitch[][] = [];
  const go = (i: number): boolean => {
    if (i === specs.length) return true;
    const prev = res[i - 1];
    const opts: Pitch[][] = [];
    for (const s of cands(specs[i], 0)) for (const a of cands(specs[i], 1)) for (const t of cands(specs[i], 2)) opts.push([s, a, t, bass[i]]);
    const complete = (c: Pitch[]) => specs[i].tones.every((t) => c.some((p) => p.note.letter === t.letter && p.note.accidental === t.accidental));
    const cost = (c: Pitch[]) => (prev ? c.slice(0, 3).reduce((acc, p, v) => acc + Math.abs(midiOfPitch(p) - midiOfPitch(prev[v])), 0) : Math.abs(midiOfPitch(c[0]) - 67))
      + (complete(c) ? 0 : 5) + (midiOfPitch(c[2]) === midiOfPitch(c[3]) ? 3 : 0);
    opts.sort((x, y) => cost(x) - cost(y));
    for (const c of opts.slice(0, 60)) {
      res[i] = c;
      const f = checkSatz(k, res.slice(Math.max(0, i - 1), i + 1), specs.slice(Math.max(0, i - 1), i + 1)).filter((x) => x.severity === 'fehler' || (x.rule === 'vollstaendig' && i < specs.length - 1));
      if (f.length === 0 && go(i + 1)) return true;
    }
    res.length = i;
    return false;
  };
  return go(0) ? res.map((c) => [...c]) : null;
}

/** Bassstimme zu Stufen: nächstgelegene Lage im Bassumfang, beginnend um c. */
export function bassLine(specs: ChordSpec[]): Pitch[] {
  const out: Pitch[] = [];
  let last = 50;
  for (const sp of specs) {
    const n = sp.tones[sp.bassIndex];
    let best: Pitch | null = null;
    for (let o = 1; o <= 4; o++) {
      const p = { note: n, octave: o }; const x = midiOfPitch(p);
      if (x < RANGES[3][0] || x > 57) continue;
      if (!best || Math.abs(x - last) < Math.abs(midiOfPitch(best) - last)) best = p;
    }
    out.push(best!); last = midiOfPitch(best!);
  }
  return out;
}

export { pc };
