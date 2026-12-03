// Generatoren für Stufe I (Inhaltsarbeit 2.9): Grundlagen der Notation, Intervalle, Dreiklänge, Griffbrett, einfache Höraufgaben.
import { pc, transpose, invertInterval, parseIntervalId, intervalId, nameDe, NATURAL_PC, LETTERS, type Note } from '../../../../db/src/music/core.ts';
import { CHORDS } from '../../../../db/src/music/catalog.ts';
import type { Generator, Pos, Sound } from '../types.ts';
import { rng } from '../rng.ts';
import { noteLabel, chordLabel, chordName, intervalLabel, semitonesOf } from '../names.ts';
import { NOTES, NATURALS, ROOTS_MAX1, arr, choiceOptions, range } from './common.ts';
import { openMidi, STRING_NAME, positionsOfMidi } from './fretboard.ts';

const GENERIC = ['Prime', 'Sekunde', 'Terz', 'Quarte', 'Quinte', 'Sexte', 'Septime', 'Oktave'];
const letterIdx = (n: Note) => LETTERS.indexOf(n.letter);

/** Intervallgröße allein aus den Notennamen zählen (Vorzeichen ändern die Größe nicht). */
export const interval_size: Generator = (params, seed, ctx) => {
  const r = rng(seed);
  const a = r.pick(ROOTS_MAX1);
  const g = r.int(1, 8);
  const letter = LETTERS[(letterIdx(a) + g - 1) % 7];
  const b: Note = { letter, accidental: r.pick([0, 0, 1, -1]) };
  const span = Array.from({ length: g }, (_, i) => LETTERS[(letterIdx(a) + i) % 7]).map((l) => (l === 'B' ? 'H' : l));
  return { generator: 'interval_size', seed,
    prompt: { kind: 'text', text: `Welche Größe hat das Intervall von ${noteLabel(a, ctx.naming)} aufwärts nach ${noteLabel(b, ctx.naming)}?` },
    answer: { kind: 'choice', options: GENERIC, correct: g - 1 },
    explanation: `Stammtöne zählen, beide Enden mit: ${span.join(' ')} = ${g} Stufen, also ${GENERIC[g - 1]}. Vorzeichen ändern nur die Art (groß, klein …), nicht die Größe.`,
    category: GENERIC[g - 1], optionCategories: GENERIC };
};

/** Vom gegebenen Ton ein Intervall auf- oder abwärts schreiben. */
export const interval_construct: Generator = (params, seed, ctx) => {
  const r = rng(seed);
  const ivs = arr<string>(params.intervals, ['m2', 'M2', 'm3', 'M3', 'P4', 'A4', 'd5', 'P5', 'm6', 'M6', 'm7', 'M7', 'P8']);
  const dirs = arr<string>(params.directions, ['up', 'down']);
  for (;;) {
    const from = r.pick(ROOTS_MAX1);
    const iv = r.pick(ivs);
    const dir = r.pick(dirs);
    let target: Note;
    try { target = dir === 'up' ? transpose(from, iv) : transpose(from, intervalId(invertInterval(parseIntervalId(iv)))); } catch { continue; }
    if (Math.abs(target.accidental) > 1) continue;
    return { generator: 'interval_construct', seed,
      prompt: { kind: 'text', text: `Welcher Ton liegt eine ${intervalLabel(iv)} ${dir === 'up' ? 'über' : 'unter'} ${noteLabel(from, ctx.naming)}?` },
      answer: { kind: 'notes', expected: [target], ordered: true },
      explanation: dir === 'up'
        ? `${noteLabel(from, ctx.naming)} + ${intervalLabel(iv)} = ${noteLabel(target, ctx.naming)}: erst die Größe über die Stammtöne (${parseIntervalId(iv).generic} Stufen), dann die Halbtöne (${semitonesOf(iv)}) mit Vorzeichen einstellen.`
        : `Abwärts: ${noteLabel(target, ctx.naming)} liegt ${semitonesOf(iv)} Halbtöne und ${parseIntervalId(iv).generic} Stufen unter ${noteLabel(from, ctx.naming)}. Probe: ${noteLabel(target, ctx.naming)} + ${intervalLabel(iv)} = ${noteLabel(from, ctx.naming)}.`,
      category: iv };
  }
};

/** Enharmonische Verwechslung: gleicher Klang, anderer Name. */
export const enharmonic_pair: Generator = (params, seed, ctx) => {
  const r = rng(seed);
  const pool = NOTES.filter((n) => Math.abs(n.accidental) <= 1);
  for (;;) {
    const n = r.pick(pool);
    const others = pool.filter((x) => pc(x) === pc(n) && x.letter !== n.letter);
    if (!others.length) continue;
    const right = r.pick(others);
    const wrong = pool.filter((x) => pc(x) !== pc(n) && Math.abs(pc(x) - pc(n)) <= 2 && x.letter !== n.letter).map((x) => noteLabel(x, ctx.naming));
    const opts = choiceOptions(r, noteLabel(right, ctx.naming), [...new Set(wrong)]);
    return { generator: 'enharmonic_pair', seed,
      prompt: { kind: 'text', text: `Welcher Ton klingt gleich wie ${noteLabel(n, ctx.naming)}?` },
      answer: { kind: 'choice', ...opts },
      explanation: `${noteLabel(n, ctx.naming)} und ${noteLabel(right, ctx.naming)} sind derselbe Ton (enharmonische Verwechslung). Natürliche Halbtöne liegen zwischen E–F und H–C; deshalb gilt z. B. Eis = F und Ces = H.`,
      category: nameDe(n) };
  }
};

/** Chromatischer Nachbar: aufwärts mit ♯, abwärts mit ♭; E–F und H–C sind schon Halbtöne. */
export const chromatic_step: Generator = (params, seed, ctx) => {
  const r = rng(seed);
  const n = r.pick(NATURALS);
  const dir = r.pick(arr<string>(params.directions, ['up', 'down']));
  const nextLetter = LETTERS[(letterIdx(n) + (dir === 'up' ? 1 : 6)) % 7];
  const natural = Math.abs(((NATURAL_PC[nextLetter] - NATURAL_PC[n.letter]) % 12 + 12) % 12 - (dir === 'up' ? 1 : 11)) === 0;
  const target: Note = natural ? { letter: nextLetter, accidental: 0 } : { letter: n.letter, accidental: dir === 'up' ? 1 : -1 };
  return { generator: 'chromatic_step', seed,
    prompt: { kind: 'text', text: `Welcher Ton liegt einen Halbton ${dir === 'up' ? 'über' : 'unter'} ${noteLabel(n, ctx.naming)}? (${dir === 'up' ? 'aufwärts mit ♯' : 'abwärts mit ♭'})` },
    answer: { kind: 'notes', expected: [target], ordered: true },
    explanation: natural ? `Zwischen ${noteLabel(dir === 'up' ? n : target, ctx.naming)} und ${noteLabel(dir === 'up' ? target : n, ctx.naming)} liegt von Natur aus nur ein Halbton (E–F, H–C).`
      : `${noteLabel(n, ctx.naming)} ${dir === 'up' ? '+ ♯' : '+ ♭'} = ${noteLabel(target, ctx.naming)}. Chromatisch aufwärts schreibt man ♯, abwärts ♭.`,
    category: dir };
};

/** Dreiklang aus drei Tönen (auch umgekehrt) bestimmen. */
export const triad_identify: Generator = (params, seed, ctx) => {
  const r = rng(seed);
  const types = arr<string>(params.chordTypes, ['maj', 'min', 'dim', 'aug']);
  for (;;) {
    const root = r.pick(ROOTS_MAX1);
    const t = r.pick(types);
    const c = CHORDS.find((x) => x.id === t)!;
    let tones: Note[];
    try { tones = c.tones.map((x) => transpose(root, x.iv)); } catch { continue; }
    if (tones.some((x) => Math.abs(x.accidental) > 1)) continue;
    const inv = params.inversions === false ? 0 : r.int(0, 2);
    const shown = [...tones.slice(inv), ...tones.slice(0, inv)];
    const display = chordLabel(root, t, ctx.naming);
    return { generator: 'triad_identify', seed,
      prompt: { kind: 'text', text: `Welcher Dreiklang ist ${shown.map((x) => noteLabel(x, ctx.naming)).join(' – ')} (von unten)? Antwort als Akkordsymbol.` },
      answer: { kind: 'chord', root, chordType: t, enharmonicRoot: false, display },
      explanation: `In Terzen geschichtet: ${tones.map((x) => noteLabel(x, ctx.naming)).join(' – ')}. Grundton ${noteLabel(root, ctx.naming)}, ${chordName(t)}: ${display}.${inv ? ` Hier in der ${inv === 1 ? 'ersten' : 'zweiten'} Umkehrung (${inv === 1 ? 'Terz' : 'Quinte'} im Bass).` : ''}`,
      category: t };
  }
};

/** Notenwerte und Punkte als Verhältnis. */
const VALUES: [string, number][] = [['Ganze', 8], ['Halbe', 4], ['Viertel', 2], ['Achtel', 1], ['Sechzehntel', 0.5]];
export const note_value_ratio: Generator = (params, seed) => {
  const r = rng(seed);
  const dots = arr<number>(params.dots, [0, 1]);
  for (;;) {
    const [bigName, big] = r.pick(VALUES.slice(0, 3));
    const d = r.pick(dots);
    const bigVal = big * (d === 0 ? 1 : d === 1 ? 1.5 : 1.75);
    const [smallName, small] = r.pick(VALUES.filter(([, v]) => v < big));
    const n = bigVal / small;
    if (!Number.isInteger(n) || n < 2) continue;
    const label = `${d === 1 ? 'punktierte ' : d === 2 ? 'doppelt punktierte ' : ''}${bigName}`;
    const near = [n - 2, n - 1, n + 1, n + 2, n * 2].filter((x) => x > 0 && x !== n).map(String);
    const o = choiceOptions(r, String(n), near);
    return { generator: 'note_value_ratio', seed,
      prompt: { kind: 'text', text: `Wie viele ${smallName} dauern zusammen so lange wie eine ${label}?` },
      answer: { kind: 'choice', ...o },
      explanation: `In Achteln gezählt: ${label} = ${bigVal} Achtel${d ? ` (der Punkt verlängert um ${d === 1 ? 'die Hälfte' : 'die Hälfte und ein Viertel'})` : ''}, ${smallName} = ${small} Achtel; ${bigVal} : ${small} = ${n}.`,
      category: label };
  }
};

/** Tabulatur lesen: Linie von oben = Saite, Zahl = Bund. */
export const tab_read: Generator = (params, seed, ctx) => {
  const r = rng(seed);
  const [from, to] = range(params.frets, [0, 5]);
  const line = r.int(1, 6);
  const fret = r.int(from, to);
  const m = openMidi(line) + fret;
  const sp = NOTES.filter((n) => Math.abs(n.accidental) <= 1 && pc(n) === m % 12).sort((a, b) => Math.abs(a.accidental) - Math.abs(b.accidental))[0];
  const ordinal = ['erste', 'zweite', 'dritte', 'vierte', 'fünfte', 'sechste'][line - 1];
  return { generator: 'tab_read', seed,
    prompt: { kind: 'text', text: `In einer Tabulatur steht auf der ${ordinal} Linie von oben die Zahl ${fret}. Welcher Ton erklingt?` },
    answer: { kind: 'notes', expected: [sp], ordered: true, pitchClassOnly: true },
    explanation: `Die oberste Linie der Tabulatur ist die hohe E-Saite. Die ${ordinal} Linie ist die ${STRING_NAME[line]}; Bund ${fret} ergibt ${noteLabel(sp, ctx.naming)}.`,
    category: `${line}:${fret}` };
};

/** Alle Stellen eines Tons im Bereich markieren. */
export const note_all_positions: Generator = (params, seed, ctx) => {
  const r = rng(seed);
  const [from, to] = range(params.frets, [0, 12]);
  const n = r.pick(params.accidentals ? ROOTS_MAX1 : NATURALS);
  const targets: Pos[] = [1, 2, 3, 4, 5, 6].flatMap((s) => Array.from({ length: to - from + 1 }, (_, i) => from + i).filter((f) => (openMidi(s) + f) % 12 === pc(n)).map((f) => ({ string: s, fret: f })));
  return { generator: 'note_all_positions', seed,
    prompt: { kind: 'text', text: `Markiere alle ${noteLabel(n, ctx.naming)} zwischen Bund ${from} und ${to}.` },
    answer: { kind: 'fret', targets, mode: 'all', from, to },
    explanation: `${targets.length} Stellen. Hilfe: Oktavformen (zwei Saiten und zwei Bünde weiter; über die H-Saite drei Bünde) und Bund 12 = Leersaite.`,
    category: nameDe(n) };
};

/** Gleicher klingender Ton an mehreren Stellen (Unisono). */
export const unison_positions: Generator = (params, seed, ctx) => {
  const r = rng(seed);
  const [from, to] = range(params.frets, [0, 19]);
  for (;;) {
    const midi = r.int(50, 69);
    const targets = positionsOfMidi(midi, from, to);
    if (targets.length < 3) continue;
    const n = NOTES.filter((x) => Math.abs(x.accidental) <= 1 && pc(x) === midi % 12).sort((a, b) => Math.abs(a.accidental) - Math.abs(b.accidental))[0];
    const oct = Math.floor(midi / 12) - 1;
    return { generator: 'unison_positions', seed,
      prompt: { kind: 'text', text: `Markiere alle Stellen, an denen der klingende Ton ${noteLabel(n, ctx.naming)}${oct} liegt (Bund ${from}–${to}).` },
      answer: { kind: 'fret', targets, mode: 'all', from, to },
      explanation: `${targets.map((t) => `Saite ${t.string}, ${t.fret === 0 ? 'leer' : `Bund ${t.fret}`}`).join('; ')}. Von Saite zu Saite: 5 Bünde höher auf der tieferen Saite, zwischen G- und H-Saite 4.`,
      category: String(midi) };
  }
};

// --- Hören

const tb = (r: ReturnType<typeof rng>): Sound['timbre'] => r.pick(['guitar', 'piano']);

export const ear_octave_same: Generator = (params, seed) => {
  const r = rng(seed);
  const a = r.int(45, 64);
  const same = r.chance(0.5);
  const d = same ? r.pick([12, -12]) : r.pick([11, 13, -11, -13, 7, -5]);
  const opts = ['gleicher Tonname', 'verschiedene Tonnamen'];
  return { generator: 'ear_octave_same', seed,
    prompt: { kind: 'audio', text: 'Haben die beiden Töne denselben Tonnamen (nur in anderer Oktave)?', sound: { timbre: tb(r), bpm: 60, events: [{ midi: [a], at: 0, dur: 1 }, { midi: [a + d], at: 1.2, dur: 1.2 }] } },
    answer: { kind: 'choice', options: opts, correct: same ? 0 : 1 },
    explanation: same ? 'Oktave: Die Töne verschmelzen fast, der zweite klingt wie der erste, nur höher oder tiefer.' : `Kein Oktavabstand (${Math.abs(d)} Halbtöne): Die Töne verschmelzen nicht.`,
    category: same ? 'octave' : 'other', optionCategories: ['octave', 'other'] };
};

export const ear_contour: Generator = (params, seed) => {
  const r = rng(seed);
  const [n0, n1] = range(params.notes, [3, 5]);
  const n = r.int(n0, n1);
  const midis = [r.int(52, 64)];
  const steps: string[] = [];
  for (let i = 1; i < n; i++) {
    const s = r.pick(['auf', 'ab', 'gleich', 'auf', 'ab']);
    const d = s === 'gleich' ? 0 : r.int(1, 5) * (s === 'auf' ? 1 : -1);
    midis.push(midis[i - 1] + d);
    steps.push(s);
  }
  return { generator: 'ear_contour', seed,
    prompt: { kind: 'audio', text: `Wie bewegt sich die Melodie von Ton zu Ton? (${n - 1} Schritte)`, sound: { timbre: tb(r), bpm: 80, events: midis.map((m, i) => ({ midi: [m], at: i, dur: 0.9 })) } },
    answer: { kind: 'sequence', options: ['auf', 'ab', 'gleich'], expected: steps },
    explanation: `Kontur: ${steps.join(' – ')}.`, category: 'contour' };
};

export const ear_find_note: Generator = (params, seed, ctx) => {
  const r = rng(seed);
  const [from, to] = range(params.frets, [0, 5]);
  for (;;) {
    const midi = r.int(40, 69);
    const targets = positionsOfMidi(midi, from, to);
    if (!targets.length) continue;
    const n = NOTES.filter((x) => Math.abs(x.accidental) <= 1 && pc(x) === midi % 12).sort((a, b) => Math.abs(a.accidental) - Math.abs(b.accidental))[0];
    return { generator: 'ear_find_note', seed,
      prompt: { kind: 'audio', text: `Suche den gehörten Ton auf der Gitarre (Bund ${from}–${to}) und markiere die Stelle. Du darfst ihn beliebig oft hören.`, sound: { timbre: 'guitar', bpm: 60, events: [{ midi: [midi], at: 0, dur: 2 }] } },
      answer: { kind: 'fret', targets, mode: 'any', from, to },
      explanation: `${noteLabel(n, ctx.naming)} (klingend ${nameDe(n)}${Math.floor(midi / 12) - 1}): ${targets.map((t) => `Saite ${t.string}, ${t.fret === 0 ? 'leer' : `Bund ${t.fret}`}`).join(' oder ')}. Erst die Richtung (höher/tiefer als ein Bezugston), dann in Halbtönen annähern.`,
      category: String(midi) };
  }
};

