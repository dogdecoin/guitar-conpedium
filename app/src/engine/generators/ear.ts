// Gehör-Generatoren. Jede Aufgabe variiert Grundton, Register und Klang (Rahmenwerk 4.4).
import { pc, spell } from '../../../../db/src/music/core.ts';
import { CHORDS, SCALES } from '../../../../db/src/music/catalog.ts';
import { allKeys } from '../../../../db/src/music/keys.ts';
import type { Generator, Sound } from '../types.ts';
import { rng, type Rng } from '../rng.ts';
import { intervalLabel, semitonesOf, chordName, noteLabel } from '../names.ts';
import { arr } from './common.ts';

export const timbre = (r: Rng, allowed?: unknown): Sound['timbre'] => r.pick(arr<Sound['timbre']>(allowed, ['guitar', 'piano']));

export const ear_pitch_direction: Generator = (params, seed) => {
  const r = rng(seed);
  const min = Number(params.minSemitones ?? 1), max = Number(params.maxSemitones ?? 12);
  const a = r.int(45, 72);
  const kind = r.pick(['höher', 'tiefer', 'höher', 'tiefer', 'gleich']);
  const d = kind === 'gleich' ? 0 : r.int(min, max) * (kind === 'höher' ? 1 : -1);
  const sound: Sound = { timbre: timbre(r, params.timbres), bpm: 60, events: [{ midi: [a], at: 0, dur: 1 }, { midi: [a + d], at: 1.2, dur: 1 }] };
  const opts = ['höher', 'tiefer', 'gleich'];
  return { generator: 'ear_pitch_direction', seed, prompt: { kind: 'audio', text: 'Ist der zweite Ton höher, tiefer oder gleich?', sound },
    answer: { kind: 'choice', options: opts, correct: opts.indexOf(kind) },
    explanation: kind === 'gleich' ? 'Beide Töne waren gleich hoch.' : `Der zweite Ton lag ${Math.abs(d)} ${Math.abs(d) === 1 ? 'Halbton' : 'Halbtöne'} ${kind}.`,
    category: kind, optionCategories: opts };
};

const DESCRIBE: Record<string, string> = {
  P1: 'derselbe Ton', m2: 'sehr eng, reibend', M2: 'ein Ganzton, Schritt der Tonleiter', m3: 'dunkle Terz, Moll', M3: 'helle Terz, Dur', P4: 'offen, Anfang vieler Lieder',
  A4: 'Tritonus, spannungsvoll', d5: 'Tritonus, spannungsvoll', P5: 'leer und offen', m6: 'weich, leicht dunkel', M6: 'weit und warm', m7: 'Septime, will sich auflösen (Dominante)',
  M7: 'große Septime, knapp unter der Oktave', P8: 'derselbe Ton höher',
};

/** Erklärung mit Halbtonzahl; Intervalle über der Oktave werden auf ihr einfaches Intervall zurückgeführt. */
export function describeInterval(iv: string): string {
  const st = semitonesOf(iv);
  const m = /^([a-zA-Z]+)(\d+)$/.exec(iv);
  if (st > 12 && m && Number(m[2]) > 8) {
    const simple = `${m[1]}${Number(m[2]) - 7}`;
    return `${intervalLabel(iv)}, ${st} Halbtöne: Oktave + ${intervalLabel(simple)} (${DESCRIBE[simple] ?? ''}).`;
  }
  return `${intervalLabel(iv)}, ${st} Halbtöne: ${DESCRIBE[iv] ?? ''}.`;
}

function intervalSound(r: Rng, iv: string, melodic: boolean, tb: Sound['timbre'], low = r.int(45, 64), down = false): Sound {
  const hi = low + semitonesOf(iv);
  const [a, b] = down ? [hi, low] : [low, hi];
  return melodic
    ? { timbre: tb, bpm: 70, events: [{ midi: [a], at: 0, dur: 1 }, { midi: [b], at: 1, dur: 1.5 }] }
    : { timbre: tb, bpm: 70, events: [{ midi: [low, hi], at: 0, dur: 2 }] };
}

export const ear_interval: Generator = (params, seed) => {
  const r = rng(seed);
  const sets = params.sets as string[][] | undefined;
  const pool = sets ? r.pick(sets) : arr<string>(params.intervals, ['m3', 'M3', 'P4', 'P5']);
  const iv = r.pick(pool);
  const melodic = (params.playback ?? 'melodic') === 'melodic';
  const down = melodic && params.direction === 'down';
  const tb = timbre(r, params.timbres);
  const low = r.int(45, 64);
  const sound = intervalSound(r, iv, melodic, tb, low, down);
  const options = pool.map(intervalLabel);
  const compare = Object.fromEntries(pool.map((x) => [x, intervalSound(r, x, melodic, tb, low, down)]));
  return { generator: 'ear_interval', seed, prompt: { kind: 'audio', text: `Welches Intervall hörst du (${melodic ? `nacheinander, ${down ? 'abwärts' : 'aufwärts'}` : 'zusammen'})?`, sound },
    answer: { kind: 'choice', options, correct: pool.indexOf(iv) },
    explanation: describeInterval(iv), category: iv, optionCategories: pool, compare };
};

const CHORD_HINT: Record<string, string> = {
  maj: 'hell, stabil', min: 'dunkler, stabil', dim: 'eng und gespannt', aug: 'schwebend, unaufgelöst',
  maj7: 'weich, mit großer Septime knapp unter dem Grundton', '7': 'drängt zur Auflösung (Dominante)', m7: 'weich-dunkel, ruhig',
  m7b5: 'dunkel und gespannt, aber weniger scharf als vermindert', dim7: 'symmetrisch, stark gespannt',
  maj9: 'maj7-Ruhe mit Glanz der großen None', '9': 'Dominante mit großer None, voll und funkig', m9: 'Moll-Septakkord mit None, warm und schwebend',
  '13': 'Dominante mit großer Sexte oben, hell und swingend', '7s9': 'Dominante mit ♯9, rau und bluesig', '7b9': 'Dominante mit ♭9, dunkel und scharf',
};

function chordSound(r: Rng, type: string, rootMidi: number, playback: string, tb: Sound['timbre']): Sound {
  const c = CHORDS.find((x) => x.id === type)!;
  const midis = c.tones.map((t) => rootMidi + semitonesOf(t.iv));
  if (playback === 'arpeggio_up') return { timbre: tb, bpm: 90, events: midis.map((m, i) => ({ midi: [m], at: i * 0.5, dur: 2 - i * 0.25 })).concat([{ midi: midis, at: midis.length * 0.5 + 0.5, dur: 2 }]) };
  return { timbre: tb, bpm: 90, events: [{ midi: midis, at: 0, dur: 3, arpeggio: tb === 'guitar' }] };
}

export const ear_chord_quality: Generator = (params, seed) => {
  const r = rng(seed);
  const types = arr<string>(params.chordTypes, ['maj', 'min']);
  const t = r.pick(types);
  const playback = r.pick(arr<string>(params.playback, ['harmonic']));
  const tb = timbre(r, params.timbres);
  const root = r.int(45, 57);
  const compare = Object.fromEntries(types.map((x) => [x, chordSound(r, x, root, playback, tb)]));
  return { generator: 'ear_chord_quality', seed, prompt: { kind: 'audio', text: 'Welcher Akkordtyp erklingt?', sound: compare[t] },
    answer: { kind: 'choice', options: types.map(chordName), correct: types.indexOf(t) },
    explanation: `${chordName(t)}: ${CHORD_HINT[t] ?? ''}.`, category: t, optionCategories: types, compare };
};

export function cadence(tonicMidi: number, tb: Sound['timbre']): Sound {
  // I – IV – V – I in enger Lage
  const t = tonicMidi;
  return { timbre: tb, bpm: 80, events: [
    { midi: [t - 12, t, t + 4, t + 7], at: 0, dur: 1 }, { midi: [t - 7, t, t + 5, t + 9], at: 1, dur: 1 },
    { midi: [t - 5, t - 1, t + 2, t + 7], at: 2, dur: 1 }, { midi: [t - 12, t, t + 4, t + 7], at: 3, dur: 1.5 },
  ] };
}

function minorCadence(tonicMidi: number, tb: Sound['timbre']): Sound {
  // i – iv – V – i, Dominante mit Leitton aus harmonischem Moll
  const t = tonicMidi;
  return { timbre: tb, bpm: 80, events: [
    { midi: [t - 12, t, t + 3, t + 7], at: 0, dur: 1 }, { midi: [t - 7, t, t + 5, t + 8], at: 1, dur: 1 },
    { midi: [t - 5, t - 1, t + 2, t + 7], at: 2, dur: 1 }, { midi: [t - 12, t, t + 3, t + 7], at: 3, dur: 1.5 },
  ] };
}

/** Molltonleiterstufen: natürliches Moll plus erhöhte 7 (harmonisches Moll). */
const MINOR_DEG: Record<string, { st: number; hint: string }> = {
  '1': { st: 0, hint: 'Grundton: Ruhepunkt.' }, '2': { st: 2, hint: 'Spannungston, löst sich zur 1 oder zur ♭3.' },
  '♭3': { st: 3, hint: 'Mollterz, Ton des Tonika-Dreiklangs: ruhig.' }, '4': { st: 5, hint: 'Spannungston, neigt zur ♭3.' },
  '5': { st: 7, hint: 'Ton des Tonika-Dreiklangs: ruhig.' }, '♭6': { st: 8, hint: 'Kleine Sexte, drängt abwärts zur 5.' },
  '♭7': { st: 10, hint: 'Kleine Septime des natürlichen Molls: kein Leitton, kein Zug zur 1.' },
  '7': { st: 11, hint: 'Leitton des harmonischen Molls: drängt einen Halbton aufwärts zur 1.' },
};

const DEG_LABEL = ['1 (Do)', '2 (Re)', '3 (Mi)', '4 (Fa)', '5 (So)', '6 (La)', '7 (Ti)'];
const MAJOR_ST = [0, 2, 4, 5, 7, 9, 11];

export const ear_scale_degree: Generator = (params, seed) => {
  const r = rng(seed);
  if (params.mode === 'minor') {
    const degs = arr<string>(params.minorDegrees, ['1', '2', '♭3', '4', '5', '♭6', '♭7', '7']);
    const d = r.pick(degs);
    const tonic = r.int(55, 66);
    const tb = timbre(r);
    return { generator: 'ear_scale_degree', seed,
      prompt: { kind: 'audio', text: 'Nach der Mollkadenz erklingt ein Ton. Welche Stufe ist es?', sound: { timbre: tb, bpm: 80, events: [{ midi: [tonic + MINOR_DEG[d].st], at: 0, dur: 2 }] }, context: minorCadence(tonic, tb) },
      answer: { kind: 'choice', options: degs, correct: degs.indexOf(d) },
      explanation: `Stufe ${d}. ${MINOR_DEG[d].hint}`, category: 'moll' + d, optionCategories: degs.map((x) => 'moll' + x) };
  }
  const degrees = arr<number>(params.degrees, [1, 2, 3, 4, 5, 6, 7]);
  const d = r.pick(degrees);
  const tonic = r.int(55, 66);
  const tb = timbre(r);
  const target: Sound = { timbre: tb, bpm: 80, events: [{ midi: [tonic + MAJOR_ST[d - 1]], at: 0, dur: 2 }] };
  return { generator: 'ear_scale_degree', seed,
    prompt: { kind: 'audio', text: 'Nach der Kadenz erklingt ein Ton. Welche Stufe ist es?', sound: target, context: cadence(tonic, tb) },
    answer: { kind: 'choice', options: degrees.map((x) => DEG_LABEL[x - 1]), correct: degrees.indexOf(d) },
    explanation: `Stufe ${DEG_LABEL[d - 1]}. ${d === 7 ? 'Die 7 strebt zur 1.' : d === 4 ? 'Die 4 neigt zur 3.' : d === 1 || d === 3 || d === 5 ? 'Ein Ton des Tonika-Dreiklangs: ruhig.' : 'Ein Spannungston, der sich zu einem Nachbarton auflöst.'}`,
    category: 'deg' + d, optionCategories: degrees.map((x) => 'deg' + x) };
};

export const ear_find_tonic: Generator = (params, seed, ctx) => {
  const r = rng(seed);
  const k = r.pick(allKeys().filter((x) => x.mode === 'major' && Math.abs(x.fifths) <= 4));
  const scale = spell(k.tonic, SCALES.find((s) => s.id === 'major')!.formula);
  const tonicMidi = 52 + ((pc(k.tonic) - 4 + 12) % 12); // Grundton zwischen E3 und Es4
  let deg = r.pick([0, 2, 4]);
  const notes: number[] = [];
  const len = r.int(6, 8);
  for (let i = 0; i < len - 1; i++) {
    notes.push(tonicMidi + MAJOR_ST[deg] + (deg < 0 ? -12 : 0));
    deg = Math.max(-2, Math.min(6, deg + r.pick([-2, -1, -1, 1, 1, 2])));
    if (deg < 0) deg = 0;
  }
  notes.push(tonicMidi);
  const sound: Sound = { timbre: timbre(r), bpm: 96, events: notes.map((m, i) => ({ midi: [m], at: i, dur: i === notes.length - 1 ? 2 : 0.9 })) };
  const targets = [1, 2, 3, 4, 5, 6].flatMap((s) => Array.from({ length: 13 }, (_, f) => ({ string: s, fret: f })))
    .filter((p) => (stringOpen(p.string) + p.fret) % 12 === pc(k.tonic));
  return { generator: 'ear_find_tonic', seed,
    prompt: { kind: 'audio', text: 'Höre die Melodie. Wo liegt ihr Grundton? Probiere auf der Gitarre und markiere eine Stelle auf dem Griffbrett.', sound },
    answer: { kind: 'fret', targets, mode: 'any', from: 0, to: 12 },
    explanation: `Grundton ${noteLabel(k.tonic, ctx.naming)} (${scale.map((n) => noteLabel(n, ctx.naming)).join(' ')}); die Melodie endet auf ihm.`, category: 'tonic' };
};

const OPEN = [64, 59, 55, 50, 45, 40];
const stringOpen = (s: number) => OPEN[s - 1];

export const ear_progression: Generator = (params, seed) => {
  const r = rng(seed);
  const vocab = arr<string>(params.vocabulary, ['I', 'IV', 'V']);
  const len = Number(params.length ?? 4);
  const seq: string[] = params.startsOnTonic === false ? [] : ['I'];
  const base = (x: string) => x.replace(/6$/, '');
  while (seq.length < len) {
    const last = seq[seq.length - 1];
    seq.push(r.pick(vocab.filter((v) => !last || base(v) !== base(last))));
  }
  const tonic = r.int(48, 57);
  const ST: Record<string, number[]> = { I: [0, 4, 7], ii: [2, 5, 9], iii: [4, 7, 11], IV: [5, 9, 12], V: [7, 11, 14], vi: [9, 12, 16] };
  const BASS: Record<string, number> = { I: 0, ii: 2, iii: 4, IV: 5, V: -5, vi: -3 };
  const tb = timbre(r);
  // „X6" = erste Umkehrung: die Terz des Akkords liegt im Bass (Abstand zur Tonika −5 … +5 Halbtöne).
  const bassOf = (rn: string) => {
    if (!rn.endsWith('6')) return BASS[rn];
    const x = ST[base(rn)][1] % 12;
    return x > 5 ? x - 12 : x;
  };
  const sound: Sound = { timbre: tb, bpm: 72, events: seq.map((rn, i) => ({ midi: [tonic - 12 + bassOf(rn), ...ST[base(rn)].map((x) => tonic + x)], at: i * 2, dur: 2 })) };
  return { generator: 'ear_progression', seed, prompt: { kind: 'audio', text: `Welche ${len} Akkorde erklingen? Der erste ist die Tonika (I).`, sound },
    answer: { kind: 'sequence', options: vocab, expected: seq },
    explanation: `Folge: ${seq.join(' – ')}. Hinweis: V klingt gespannt und will zu I; IV klingt offen, „weg von zu Hause".${seq.some((x) => x.endsWith('6')) ? ' „6" heißt Sextakkord: die Terz liegt im Bass.' : ''}`, category: seq.join('-') };
};
