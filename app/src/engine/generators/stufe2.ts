// Generatoren für Lernziele der Stufe II: Paralleltonart, Umkehrungen aus Noten,
// Intervalle auf dem Griffbrett, Mollformen hören.
import { type Note, parseNoteId } from '../../../../db/src/music/core.ts';
import { allKeys, diatonicChords, type KeyDef } from '../../../../db/src/music/keys.ts';
import { PROGRESSIONS, resolveProgression } from '../../../../db/src/music/harmony.ts';
import { CHORDS } from '../../../../db/src/music/catalog.ts';
import type { Generator, Pos, Sound } from '../types.ts';
import { rng } from '../rng.ts';
import { noteLabel, intervalLabel, semitonesOf, chordLabel } from '../names.ts';
import { ROOTS_MAX1, choiceOptions, arr, range, midiOf, notationPitch, spelledOctave, transpose, pc } from './common.ts';
import { openMidi, positionsOfMidi, STRING_NAME } from './fretboard.ts';
import { timbre } from './ear.ts';

const keyName = (k: KeyDef, naming: 'de' | 'intl') => (naming === 'de' ? k.name_de : k.name_intl);
const sig = (f: number) => (f === 0 ? 'keine Vorzeichen' : `${Math.abs(f)} ${f > 0 ? '♯' : '♭'}`);

/** Paralleltonart (engl. relative key): gleiche Vorzeichen, Moll eine kleine Terz tiefer. */
export const relative_key: Generator = (params, seed, ctx) => {
  const r = rng(seed);
  const max = Number(params.maxFifths ?? 4);
  const dir = r.pick(arr<string>(params.directions, ['major>minor', 'minor>major']));
  const from = dir === 'major>minor' ? 'major' : 'minor';
  const keys = allKeys().filter((k) => Math.abs(k.fifths) <= max);
  const k = r.pick(keys.filter((x) => x.mode === from));
  const rel = keys.find((x) => x.id === k.relative)!;
  const others = keys.filter((x) => x.mode !== from && x.id !== rel.id && Math.abs(x.fifths - k.fifths) <= 3).map((x) => keyName(x, ctx.naming));
  const [maj, min] = from === 'major' ? [k, rel] : [rel, k];
  return { generator: 'relative_key', seed,
    prompt: { kind: 'text', text: `Wie heißt die Paralleltonart von ${keyName(k, ctx.naming)}?` },
    answer: { kind: 'choice', ...choiceOptions(r, keyName(rel, ctx.naming), others) },
    explanation: `${keyName(maj, ctx.naming)} und ${keyName(min, ctx.naming)} haben dieselben Vorzeichen (${sig(k.fifths)}). Der Moll-Grundton liegt eine kleine Terz unter dem Dur-Grundton.`,
    category: from };
};

const TRIAD_INV = ['Grundstellung', '1. Umkehrung (Sextakkord)', '2. Umkehrung (Quartsextakkord)'];
const SEVENTH_INV = ['Grundstellung', '1. Umkehrung (Quintsextakkord)', '2. Umkehrung (Terzquartakkord)', '3. Umkehrung (Sekundakkord)'];
// Grundtöne ohne die seltenen Schreibweisen Ces, Fes, Eis, His
const ROOTS = ROOTS_MAX1.filter((n) => !(n.accidental === -1 && 'CF'.includes(n.letter)) && !(n.accidental === 1 && 'EB'.includes(n.letter)));
const BASS_ROLE = ['Grundton', 'Terz', 'Quinte', 'Septime'];

/** Umkehrung eines Akkords in enger Lage aus dem Notenbild bestimmen. */
export const inversion_identify: Generator = (params, seed, ctx) => {
  const r = rng(seed);
  const types = arr<string>(params.chordTypes, ['maj', 'min']);
  for (;;) {
    const root = r.pick(ROOTS);
    const t = r.pick(types);
    const c = CHORDS.find((x) => x.id === t)!;
    let tones: Note[];
    try { tones = c.tones.map((x) => transpose(root, x.iv)); } catch { continue; }
    if (tones.some((x) => Math.abs(x.accidental) > 1)) continue;
    const labels = tones.length === 4 ? SEVENTH_INV : TRIAD_INV;
    const inv = r.int(0, tones.length - 1);
    const order = [...tones.slice(inv), ...tones.slice(0, inv)];
    // geschrieben ab der eingestrichenen Oktave, eng gestapelt
    let m = midiOf(order[0], 4);
    if (m > 69) m -= 12;
    const midis = [m];
    for (const n of order.slice(1)) {
      let x = midis[midis.length - 1] + 1;
      while ((x - pc(n) + 120) % 12 !== 0) x++;
      midis.push(x);
    }
    const notation = '[' + order.map((n, i) => notationPitch(n, spelledOctave(n, midis[i]))).join(' ') + ']/1 |';
    return { generator: 'inversion_identify', seed,
      prompt: { kind: 'staff', text: 'In welcher Stellung steht dieser Akkord?', notation },
      answer: { kind: 'choice', options: labels, correct: inv },
      explanation: `Die Töne lassen sich zu ${tones.map((x) => noteLabel(x, ctx.naming)).join(' – ')} in Terzen schichten; Grundton ${noteLabel(root, ctx.naming)}. Im Bass liegt ${noteLabel(order[0], ctx.naming)} (${BASS_ROLE[inv]}): ${labels[inv]}.`,
      category: tones.length === 4 ? 'sept' + inv : 'inv' + inv };
  }
};

/** Vom markierten Ton aus ein Intervall aufwärts auf dem Griffbrett zeigen. */
export const fret_interval_find: Generator = (params, seed) => {
  const r = rng(seed);
  const ivs = arr<string>(params.intervals, ['m2', 'M2', 'm3', 'M3', 'P4', 'A4', 'P5', 'm6', 'M6', 'm7', 'M7', 'P8']);
  const [from, to] = range(params.frets, [0, 12]);
  for (;;) {
    const iv = r.pick(ivs);
    const s = r.int(2, 6);
    const f = r.int(from, Math.min(to, from + 7));
    const target = openMidi(s) + f + semitonesOf(iv);
    const targets = positionsOfMidi(target, from, to).filter((p) => !(p.string === s && p.fret === f));
    if (!targets.length) continue;
    const start: Pos = { string: s, fret: f };
    return { generator: 'fret_interval_find', seed,
      prompt: { kind: 'fretboard', text: `Markiert ist ${STRING_NAME[s]}, Bund ${f}. Zeige eine Stelle für die ${intervalLabel(iv)} aufwärts.`, marks: [start], from, to },
      answer: { kind: 'fret', targets, mode: 'any', from, to },
      explanation: `${intervalLabel(iv)} = ${semitonesOf(iv)} Halbtöne. Mögliche Stellen: ${targets.map((p) => `Saite ${p.string}, Bund ${p.fret}`).join('; ')}. Auf benachbarten Saiten liegt die Quarte im selben Bund, über die G–H-Grenze hinweg einen Bund höher.`,
      category: iv };
  }
};

const MINOR_FORMS: Record<string, { label: string; up: number[]; hint: string }> = {
  natural_minor: { label: 'Natürliches Moll (Äolisch)', up: [0, 2, 3, 5, 7, 8, 10, 12], hint: 'kleine 6 und kleine 7, kein Leitton' },
  harmonic_minor: { label: 'Harmonisches Moll', up: [0, 2, 3, 5, 7, 8, 11, 12], hint: 'Leitton und die übermäßige Sekunde zwischen 6. und 7. Stufe' },
  melodic_minor: { label: 'Melodisches Moll (aufwärts)', up: [0, 2, 3, 5, 7, 9, 11, 12], hint: 'große 6 und große 7: unten Moll, oben wie Dur' },
};

/** Drei Mollformen hörend unterscheiden. Gespielt wird die Tonleiter aufwärts (melodisches Moll klassisch nur aufwärts erhöht). */
export const ear_minor_form: Generator = (params, seed) => {
  const r = rng(seed);
  const forms = arr<string>(params.forms, Object.keys(MINOR_FORMS));
  const f = r.pick(forms);
  const tonic = r.int(52, 62);
  const tb = timbre(r, params.timbres);
  const play = (id: string): Sound => {
    const steps = MINOR_FORMS[id].up;
    return { timbre: tb, bpm: 120, events: steps.map((st, i) => ({ midi: [tonic + st], at: i, dur: i === steps.length - 1 ? 2 : 1 })) };
  };
  const compare = Object.fromEntries(forms.map((x) => [x, play(x)]));
  return { generator: 'ear_minor_form', seed,
    prompt: { kind: 'audio', text: 'Welche Mollform erklingt (aufwärts gespielt)?', sound: compare[f] },
    answer: { kind: 'choice', options: forms.map((x) => MINOR_FORMS[x].label), correct: forms.indexOf(f) },
    explanation: `${MINOR_FORMS[f].label}: ${MINOR_FORMS[f].hint}. Achte auf die letzten drei Töne vor dem Grundton oben.`, category: f, optionCategories: forms, compare };
};

export const MINOR_FORM_IDS = Object.keys(MINOR_FORMS);

/** Markierte Griffbrettstelle → Stufe in einer Dur-Tonart (Automatisierung, Stufe IV). */
export const fret_to_degree: Generator = (params, seed, ctx) => {
  const r = rng(seed);
  const max = Number(params.maxFifths ?? 3);
  const [from, to] = range(params.frets, [0, 19]);
  const keys = allKeys().filter((k) => k.mode === 'major' && Math.abs(k.fifths) <= max);
  const k = r.pick(keys);
  const scale = [0, 2, 4, 5, 7, 9, 11].map((st) => (pc(k.tonic) + st) % 12);
  for (;;) {
    const s = r.int(1, 6), f = r.int(from, to);
    const deg = scale.indexOf((openMidi(s) + f) % 12);
    if (deg < 0) continue;
    const note = transpose(k.tonic, ['P1', 'M2', 'M3', 'P4', 'P5', 'M6', 'M7'][deg]);
    return { generator: 'fret_to_degree', seed,
      prompt: { kind: 'fretboard', text: `Tonart ${keyName(k, ctx.naming)}: Welche Stufe ist der markierte Ton?`, marks: [{ string: s, fret: f }], from, to },
      answer: { kind: 'choice', options: ['1', '2', '3', '4', '5', '6', '7'], correct: deg },
      explanation: `${STRING_NAME[s]}, Bund ${f}: ${noteLabel(note, ctx.naming)}, die ${deg + 1}. Stufe von ${keyName(k, ctx.naming)}.`,
      category: 'deg' + (deg + 1) };
  }
};

const MODES: Record<string, { label: string; st: number[]; mark: string }> = {
  ionian: { label: 'Ionisch (Dur)', st: [0, 2, 4, 5, 7, 9, 11, 12], mark: 'große Terz, große Septime: Dur' },
  dorian: { label: 'Dorisch', st: [0, 2, 3, 5, 7, 9, 10, 12], mark: 'Moll mit großer Sexte' },
  phrygian: { label: 'Phrygisch', st: [0, 1, 3, 5, 7, 8, 10, 12], mark: 'Moll mit kleiner Sekunde direkt über dem Grundton' },
  lydian: { label: 'Lydisch', st: [0, 2, 4, 6, 7, 9, 11, 12], mark: 'Dur mit übermäßiger Quarte' },
  mixolydian: { label: 'Mixolydisch', st: [0, 2, 4, 5, 7, 9, 10, 12], mark: 'Dur mit kleiner Septime' },
  aeolian: { label: 'Äolisch (natürliches Moll)', st: [0, 2, 3, 5, 7, 8, 10, 12], mark: 'Moll mit kleiner Sexte und kleiner Septime' },
};

/** Modus über einem Bordun (Grundton und Quinte) hören: Tonleiter aufwärts, der Bordun klingt durch. */
export const ear_mode_character: Generator = (params, seed) => {
  const r = rng(seed);
  const modes = arr<string>(params.modes, ['dorian', 'phrygian', 'lydian', 'mixolydian']);
  const m = r.pick(modes);
  const tonic = r.int(55, 62);
  const tb = timbre(r, params.timbres);
  const play = (id: string): Sound => ({ timbre: tb, bpm: 100, events: [
    { midi: [tonic - 12, tonic - 5], at: 0, dur: 10 },
    ...MODES[id].st.map((st, i) => ({ midi: [tonic + st], at: 1 + i, dur: i === 7 ? 2 : 1 })),
  ] });
  const compare = Object.fromEntries(modes.map((x) => [x, play(x)]));
  return { generator: 'ear_mode_character', seed,
    prompt: { kind: 'audio', text: 'Über dem Bordun erklingt eine Tonleiter. Welcher Modus ist es?', sound: compare[m] },
    answer: { kind: 'choice', options: modes.map((x) => MODES[x].label), correct: modes.indexOf(m) },
    explanation: `${MODES[m].label}: ${MODES[m].mark}.`, category: m, optionCategories: modes, compare };
};
export const MODE_STEPS = Object.fromEntries(Object.entries(MODES).map(([k, v]) => [k, v.st]));

/** Gemeinsame Töne zweier diatonischer Akkorde einer Dur-Tonart (nur Paare mit mindestens einem gemeinsamen Ton). */
export const common_tones: Generator = (params, seed, ctx) => {
  const r = rng(seed);
  const size = Number(params.size ?? 3) as 3 | 4;
  const max = Number(params.maxFifths ?? 3);
  const keys = allKeys().filter((k) => k.mode === 'major' && Math.abs(k.fifths) <= max);
  for (;;) {
    const k = r.pick(keys);
    const chords = diatonicChords(k).filter((c) => c.scale === 'major' && c.size === size);
    const a = r.pick(chords), b = r.pick(chords);
    if (a.degree === b.degree) continue;
    const tones = (c: typeof a) => CHORDS.find((x) => x.id === c.chordType)!.tones.map((t) => transpose(c.root, t.iv));
    const ta = tones(a), tb = tones(b);
    const common = ta.filter((n) => tb.some((m) => m.letter === n.letter && m.accidental === n.accidental));
    if (common.length === 0) continue;
    const L = (c: typeof a) => chordLabel(c.root, c.chordType, ctx.naming);
    const list = (ns: Note[]) => ns.map((n) => noteLabel(n, ctx.naming)).join(' ');
    return { generator: 'common_tones', seed,
      prompt: { kind: 'text', text: `${keyName(k, ctx.naming)}: Welche Töne haben ${L(a)} (${a.roman}) und ${L(b)} (${b.roman}) gemeinsam?` },
      answer: { kind: 'notes', expected: common, ordered: false },
      explanation: `${L(a)} = ${list(ta)}, ${L(b)} = ${list(tb)}. Gemeinsam: ${list(common)}. Die Grundtöne liegen ${Math.abs(a.degree - b.degree) % 7 === 2 || Math.abs(a.degree - b.degree) === 5 ? 'eine Terz' : Math.abs(a.degree - b.degree) === 4 || Math.abs(a.degree - b.degree) === 3 ? 'eine Quinte (bzw. Quarte)' : 'eine Sekunde (bzw. Septime)'} auseinander.`,
      category: String(common.length) };
  }
};

export const CADENCE_TYPES: Record<string, { label: string; major: string[][]; minor: string[][]; hint: string }> = {
  ganzschluss: { label: 'Ganzschluss (authentische Kadenz)', major: [['I', 'IV', 'V', 'I'], ['I', 'ii', 'V7', 'I'], ['I', 'vi', 'V7', 'I']], minor: [['i', 'iv', 'V', 'i'], ['i', 'VI', 'V7', 'i']], hint: 'Dominante – Tonika am Schluss.' },
  plagal: { label: 'Plagalschluss', major: [['I', 'V', 'IV', 'I'], ['I', 'vi', 'IV', 'I']], minor: [['i', 'v', 'iv', 'i']], hint: 'Subdominante – Tonika am Schluss, ohne Leitton.' },
  halbschluss: { label: 'Halbschluss', major: [['I', 'IV', 'V'], ['I', 'vi', 'ii', 'V'], ['I', 'IV', 'I', 'V']], minor: [['i', 'iv', 'V'], ['i', 'VI', 'iv', 'V']], hint: 'Die Folge endet auf der Dominante.' },
  trugschluss: { label: 'Trugschluss', major: [['I', 'IV', 'V', 'vi'], ['I', 'ii', 'V7', 'vi']], minor: [['i', 'iv', 'V', 'VI']], hint: 'Die Dominante löst sich nicht zur Tonika, sondern zur sechsten Stufe.' },
  phrygisch: { label: 'Phrygischer Halbschluss', major: [], minor: [['i', 'iv6', 'V']], hint: 'In Moll iv6 – V: der Bass steigt einen Halbton abwärts zum Grundton der Dominante.' },
};

/** Kadenztyp aus einer Akkordfolge in Akkordsymbolen bestimmen. */
export const cadence_identify: Generator = (params, seed, ctx) => {
  const r = rng(seed);
  const types = arr<string>(params.types, Object.keys(CADENCE_TYPES));
  const t = r.pick(types);
  const def = CADENCE_TYPES[t];
  const mode = def.major.length === 0 ? 'minor' : def.minor.length === 0 || !params.minor ? 'major' : r.pick(['major', 'minor']);
  const keys = allKeys().filter((k) => k.mode === mode && Math.abs(k.fifths) <= Number(params.maxFifths ?? 3));
  const k = r.pick(keys);
  const prog = r.pick(mode === 'major' ? def.major : def.minor);
  const dc = diatonicChords(k);
  const sym = (rn: string) => {
    const inv6 = rn.endsWith('6');
    const seventh = rn.endsWith('7');
    const base = rn.replace(/[67]$/, '');
    const deg = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'].indexOf(base.toUpperCase()) + 1;
    const scale = mode === 'major' ? 'major' : base === 'V' ? 'harmonic_minor' : 'natural_minor';
    const c = dc.find((x) => x.scale === scale && x.degree === deg && x.size === (seventh ? 4 : 3))!;
    const tones = CHORDS.find((x) => x.id === c.chordType)!.tones.map((x) => transpose(c.root, x.iv));
    return chordLabel(c.root, c.chordType, ctx.naming) + (inv6 ? '/' + noteLabel(tones[1], ctx.naming) : '');
  };
  const chords = prog.map(sym);
  return { generator: 'cadence_identify', seed,
    prompt: { kind: 'text', text: `${keyName(k, ctx.naming)}: ${chords.join(' – ')}. Welcher Schluss steht am Ende?` },
    answer: { kind: 'choice', options: types.map((x) => CADENCE_TYPES[x].label), correct: types.indexOf(t) },
    explanation: `${chords.join(' – ')} = ${prog.join(' – ')}. ${def.label}: ${def.hint}`,
    category: t };
};

export const FAMILIES: Record<string, { label: string; preset: string }> = {
  quintfall: { label: 'Quintfallsequenz', preset: 'seq_fifths' },
  popachse: { label: 'Pop-Achse (I–V–vi–IV oder Rotation)', preset: 'prog_I_V_vi_IV' },
  andalusisch: { label: 'Andalusische Kadenz', preset: 'prog_andalusian' },
  pachelbel: { label: 'Pachelbel-Modell', preset: 'prog_pachelbel' },
  blues: { label: '12-taktiger Blues', preset: 'blues_12' },
  mixolydisch: { label: 'Mixolydische Wendung ♭VII–IV–I', preset: 'prog_mixolydian' },
};

/** Progressionsfamilie an einer Akkordfolge in beliebiger Tonart erkennen. */
export const progression_family: Generator = (params, seed, ctx) => {
  const r = rng(seed);
  const fams = arr<string>(params.families, Object.keys(FAMILIES));
  const f = r.pick(fams);
  const p = PROGRESSIONS.find((x) => x.id === FAMILIES[f].preset)!;
  const keys = allKeys().filter((k) => k.mode === p.mode && Math.abs(k.fifths) <= Number(params.maxFifths ?? 3));
  const k = r.pick(keys);
  let chords = resolveProgression(p, k.tonic).map((c) => { const [root, t] = c.split(':'); return chordLabel(parseNoteId(root), t, ctx.naming); });
  if (f === 'popachse') { const rot = r.int(0, 3); chords = [...chords.slice(rot), ...chords.slice(0, rot)]; }
  return { generator: 'progression_family', seed,
    prompt: { kind: 'text', text: `${keyName(k, ctx.naming)}: ${chords.join(' – ')}. Zu welcher Familie gehört die Folge?` },
    answer: { kind: 'choice', options: fams.map((x) => FAMILIES[x].label), correct: fams.indexOf(f) },
    explanation: `${FAMILIES[f].label}: ${p.description_de}`, category: f };
};
