// Griffbrett- und Notenlese-Generatoren.
import { pc, nameDe, type Note } from '../../../../db/src/music/core.ts';
import { TUNINGS, stringMidis, VOICINGS, parseFrets } from '../../../../db/src/music/guitar.ts';
import { CHORDS } from '../../../../db/src/music/catalog.ts';
import type { Generator, Pos } from '../types.ts';
import { rng } from '../rng.ts';
import { noteLabel, chordLabel } from '../names.ts';
import { NOTES, NATURALS, choiceOptions, arr, range, parseSci, midiOf, notationPitch, spelledOctave } from './common.ts';

const OPEN = stringMidis(TUNINGS[0]); // Saite 6 → 1
export const openMidi = (s: number) => OPEN[6 - s];
export const STRING_NAME: Record<number, string> = { 1: 'hohe E-Saite (1)', 2: 'H-Saite (2)', 3: 'G-Saite (3)', 4: 'D-Saite (4)', 5: 'A-Saite (5)', 6: 'tiefe E-Saite (6)' };

/** Alle Stellen eines klingenden Tons im Bundbereich. */
export function positionsOfMidi(midi: number, from: number, to: number, strings = [1, 2, 3, 4, 5, 6]): Pos[] {
  return strings.map((s) => ({ string: s, fret: midi - openMidi(s) })).filter((p) => p.fret >= from && p.fret <= to);
}

/** Gebräuchliche Schreibweisen eines Tons (natürlich, sonst ♯ und ♭). */
function spellingsOfPc(p: number): Note[] {
  return NOTES.filter((n) => Math.abs(n.accidental) <= 1 && pc(n) === p && !(n.accidental !== 0 && NATURALS.some((x) => pc(x) === p)));
}

export const staff_note_name: Generator = (params, seed, ctx) => {
  const r = rng(seed);
  const [lo, hi] = arr<string>(params.range, ['E4', 'F5']).map(parseSci);
  const loM = midiOf(lo.note, lo.octave), hiM = midiOf(hi.note, hi.octave);
  const maxAcc = params.accidentals ? Number(params.maxAccidental ?? 1) : 0;
  const bass = params.clef === 'bass';
  const pool = NOTES.filter((n) => Math.abs(n.accidental) <= maxAcc);
  for (;;) {
    const n = r.pick(pool);
    const oct = r.int(lo.octave - 1, hi.octave + 1);
    const m = midiOf(n, oct);
    if (m < loM || m > hiM) continue;
    if (maxAcc && n.accidental === 0 && r.chance(0.5)) continue; // Versetzungszeichen häufiger zeigen
    return { generator: 'staff_note_name', seed,
      prompt: { kind: 'staff', text: `Wie heißt dieser Ton${bass ? ' im Bassschlüssel' : ''}?`, notation: `${notationPitch(n, oct)}/1 |`, ...(bass ? { clef: 'bass' as const } : {}) },
      answer: { kind: 'notes', expected: [n], ordered: true },
      explanation: bass
        ? `${noteLabel(n, ctx.naming)} (${nameDe(n)}${oct}). Merkhilfe: Linien des Bassschlüssels von unten G H D F A, Zwischenräume A C E G.`
        : `${noteLabel(n, ctx.naming)} (${nameDe(n)}${oct}). Merkhilfe: Linien des Violinschlüssels von unten E G H D F, Zwischenräume F A C E.`,
      category: nameDe(n) };
  }
};

export const fret_to_note: Generator = (params, seed, ctx) => {
  const r = rng(seed);
  const strings = arr<number>(params.strings, [1, 2, 3, 4, 5, 6]);
  const [from, to] = range(params.frets, [0, 12]);
  for (;;) {
    const s = r.pick(strings);
    const f = r.int(from, to);
    const midi = openMidi(s) + f;
    const spellings = spellingsOfPc(midi % 12);
    if (params.naturalOnly && spellings[0].accidental !== 0) continue;
    const names = spellings.map((n) => noteLabel(n, ctx.naming)).join(' oder ');
    return { generator: 'fret_to_note', seed,
      prompt: { kind: 'fretboard', text: 'Welcher Ton ist markiert?', marks: [{ string: s, fret: f }], from: Math.max(0, Math.min(from, f)), to: Math.max(to, 12) },
      answer: { kind: 'notes', expected: [spellings[0]], ordered: true, pitchClassOnly: true },
      explanation: `${STRING_NAME[s]}, Bund ${f}: ${names}.${f >= 12 ? ' Ab Bund 12 wiederholen sich die Töne eine Oktave höher.' : ''}`,
      category: `${s}:${f}` };
  }
};

export const note_to_fret: Generator = (params, seed, ctx) => {
  const r = rng(seed);
  const strings = arr<number>(params.strings, [1, 2, 3, 4, 5, 6]);
  const [from, to] = range(params.frets, [0, 12]);
  const s = r.pick(strings);
  const f = r.int(from, Math.min(to, 11));
  const p = (openMidi(s) + f) % 12;
  const sp = spellingsOfPc(p);
  const n = params.spellings === 'both' ? r.pick(sp) : sp[0];
  const targets = Array.from({ length: to - from + 1 }, (_, i) => from + i).filter((x) => (openMidi(s) + x) % 12 === p).map((x) => ({ string: s, fret: x }));
  return { generator: 'note_to_fret', seed,
    prompt: { kind: 'text', text: `Wo liegt ${noteLabel(n, ctx.naming)} auf der ${STRING_NAME[s]}?` },
    answer: { kind: 'fret', targets, mode: 'any', from, to },
    explanation: `${noteLabel(n, ctx.naming)} auf der ${STRING_NAME[s]}: Bund ${targets.map((t) => t.fret).join(' und ')}.`,
    category: `${s}:${p}` };
};

export const staff_to_fret: Generator = (params, seed, ctx) => {
  const r = rng(seed);
  let from: number, to: number, where: string;
  if (Array.isArray(params.positions)) {
    const p = r.pick(params.positions as number[]);
    from = p; to = p + 3; where = ` in der ${['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'][p]}. Lage (Bund ${p}–${p + 3})`;
  } else {
    [from, to] = range(params.frets, [0, 4]); where = ` in der I. Lage (Bund ${from}–${to})`;
  }
  const maxAcc = params.accidentals ? 1 : 0;
  for (;;) {
    const n = r.pick(NOTES.filter((x) => Math.abs(x.accidental) <= maxAcc));
    const sounding = r.int(40, 76);
    if (sounding % 12 !== pc(n)) continue;
    const targets = positionsOfMidi(sounding, from, to);
    if (!targets.length) continue;
    const written = sounding + 12; // Gitarre: notiert eine Oktave höher
    const oct = spelledOctave(n, written);
    return { generator: 'staff_to_fret', seed,
      prompt: { kind: 'staff', text: `Wo greifst du diesen Ton${where}?`, notation: `${notationPitch(n, oct)}/1 |` },
      answer: { kind: 'fret', targets, mode: 'any', from: Math.max(0, from), to },
      explanation: `${noteLabel(n, ctx.naming)} (notiert ${nameDe(n)}${oct}, klingt eine Oktave tiefer): ${targets.map((t) => `Saite ${t.string}, Bund ${t.fret}`).join(' oder ')}.`,
      category: nameDe(n) + oct };
  }
};

export const octave_shapes: Generator = (params, seed, ctx) => {
  const r = rng(seed);
  const [from, to] = range(params.frets, [0, 12]);
  const s = r.int(2, 6);
  const f = r.int(from, Math.min(to, 10));
  const midi = openMidi(s) + f;
  const targets: Pos[] = [];
  for (let st = 1; st <= 6; st++) for (let x = from; x <= to; x++) {
    const m = openMidi(st) + x;
    if (m !== midi && (m - midi) % 12 === 0) targets.push({ string: st, fret: x });
  }
  const n = spellingsOfPc(midi % 12)[0];
  return { generator: 'octave_shapes', seed,
    prompt: { kind: 'fretboard', text: `Markiere alle Oktaven des markierten Tons (${noteLabel(n, ctx.naming)}) bis Bund ${to}.`, marks: [{ string: s, fret: f }], from, to },
    answer: { kind: 'fret', targets, mode: 'all', from, to },
    explanation: `Oktavformen: zwei Saiten höher und zwei Bünde weiter (auf H- und hoher E-Saite drei Bünde), oder drei Saiten höher und drei Bünde zurück. Hier: ${targets.map((t) => `${t.string}/${t.fret}`).join(', ')}.`,
    category: 'octave' };
};

export const chord_diagram_name: Generator = (params, seed, ctx) => {
  const r = rng(seed);
  const fams = arr<string>(params.voicingFamilies, ['open']);
  const pool = VOICINGS.filter((v) => fams.includes(v.family) && v.root);
  const v = r.pick(pool);
  const label = (x: typeof v) => chordLabel(parseRoot(x.root!), x.chord, ctx.naming);
  const opts = choiceOptions(r, label(v), pool.filter((x) => x.id !== v.id).map(label), Number(params.options ?? 4));
  return { generator: 'chord_diagram_name', seed,
    prompt: { kind: 'diagram', text: 'Welcher Akkord ist dargestellt?', voicing: v.id },
    answer: { kind: 'choice', ...opts },
    explanation: `${label(v)}: ${v.frets} (Saite 6 → 1, x = nicht gespielt, 0 = leer).`, category: v.id };
};

function parseRoot(id: string): Note {
  return { letter: id[0] as Note['letter'], accidental: id.slice(1) === 'b' ? -1 : id.slice(1) === 's' || id.slice(1) === '#' ? 1 : 0 };
}

export const barre_chord_name: Generator = (params, seed, ctx) => {
  const r = rng(seed);
  const fams = arr<string>(params.families, ['barre_e', 'barre_a']);
  const [lo, hi] = range(params.frets, [1, 12]);
  const pool = VOICINGS.filter((v) => fams.includes(v.family) && v.rootString && Math.min(...parseFrets(v).filter((x): x is number => x !== null)) >= 0);
  const v = r.pick(pool);
  const fret = r.int(lo, hi);
  const p = (openMidi(v.rootString!) + fret) % 12;
  const roots = spellingsOfPc(p);
  const root = roots[0];
  const type = CHORDS.find((c) => c.id === v.chord)!;
  const names = roots.map((x) => chordLabel(x, v.chord, ctx.naming)).join(' oder ');
  return { generator: 'barre_chord_name', seed,
    prompt: { kind: 'diagram', text: `Wie heißt dieser Griff im ${fret}. Bund? (Grundton auf der ${STRING_NAME[v.rootString!]})`, voicing: v.id, root: nameDe(root) },
    answer: { kind: 'chord', root, chordType: v.chord, enharmonicRoot: true, display: names },
    explanation: `Grundton auf der ${STRING_NAME[v.rootString!]} im ${fret}. Bund = ${roots.map((x) => noteLabel(x, ctx.naming)).join('/')}; Form: ${type.name_de}. Ergebnis: ${names}.`,
    category: v.id };
};

export const pima_symbols: Generator = (params, seed) => {
  const r = rng(seed);
  const ask = r.pick(arr<string>(params.ask, ['finger_name']));
  if (ask === 'finger_name') {
    const F: [string, string][] = [['p', 'Daumen (pulgar)'], ['i', 'Zeigefinger (índice)'], ['m', 'Mittelfinger (medio)'], ['a', 'Ringfinger (anular)'], ['c', 'kleiner Finger (chiquito)']];
    const [sym, name] = r.pick(F.slice(0, 4));
    return { generator: 'pima_symbols', seed, prompt: { kind: 'text', text: `Welcher Finger der Anschlagshand ist mit „${sym}" gemeint?` },
      answer: { kind: 'choice', ...choiceOptions(r, name, F.map((x) => x[1])) },
      explanation: 'Anschlagshand: p = Daumen, i = Zeigefinger, m = Mittelfinger, a = Ringfinger (spanische Namen). Die Greifhand wird mit 1–4 bezeichnet.', category: sym };
  }
  const s = r.int(1, 6);
  const circ = '①②③④⑤⑥'[s - 1];
  return { generator: 'pima_symbols', seed, prompt: { kind: 'text', text: `Welche Saite bezeichnet ${circ}?` },
    answer: { kind: 'choice', ...choiceOptions(r, STRING_NAME[s], Object.values(STRING_NAME)) },
    explanation: 'Saitenziffern im Kreis zählen von der höchsten Saite: ① = hohe E-Saite, ⑥ = tiefe E-Saite.', category: 'string' + s };
};

