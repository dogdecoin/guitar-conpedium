// Generatoren für Lernziele der Stufen III und IV, die in keine der anderen Dateien passen.
import { type Note } from '../../../../db/src/music/core.ts';
import { CHORDS } from '../../../../db/src/music/catalog.ts';
import { VOICINGS, parseFrets } from '../../../../db/src/music/guitar.ts';
import type { Generator } from '../types.ts';
import { rng } from '../rng.ts';
import { noteLabel, chordLabel } from '../names.ts';
import { ROOTS_MAX1, choiceOptions, arr, transpose, pc } from './common.ts';
import { openMidi } from './fretboard.ts';
import { allKeys, diatonicChords } from '../../../../db/src/music/keys.ts';

const ROLE = ['der Grundton', 'die Terz', 'die Quinte'];
const INV = ['Grundstellung', '1. Umkehrung', '2. Umkehrung'];
const STACK = ['1 – 3 – 5', '3 – 5 – 1', '5 – 1 – 3'];
// Oben liegt in der Grundstellung die Quinte, in der 1. Umkehrung der Grundton, in der 2. die Terz.
const INV_FOR_TOP = [1, 2, 0];
const GROUP_NAME: Record<string, string> = { '321': '3–1', '432': '4–2', '543': '5–3' };
const ROOTS = ROOTS_MAX1.filter((n) => !(n.accidental === -1 && 'CF'.includes(n.letter)) && !(n.accidental === 1 && 'EB'.includes(n.letter)));

/** Dreiklang einer Saitengruppe auf einen Grundton legen: Bünde Saite 6 → 1, tiefste Lage ab Bund 0. */
export function placeTriad(group: string, chordType: string, inv: number, root: Note): (number | null)[] {
  const v = VOICINGS.find((x) => x.id === `triad_${group}_${chordType}_${inv === 0 ? 'root' : 'u' + inv}`);
  if (!v || !v.rootString) throw new Error(`Kein Dreiklang ${group}/${chordType}/${inv}`);
  const rel = parseFrets(v);
  let base = (((pc(root) - openMidi(v.rootString)) % 12) + 12) % 12;
  const played = rel.filter((f): f is number => f !== null);
  while (Math.min(...played) + base < 0) base += 12;
  while (Math.min(...played) + base >= 12) base -= 12;
  return rel.map((f) => (f === null ? null : f + base));
}

export const gripText = (frets: (number | null)[]) => frets.map((f) => (f === null ? 'x' : String(f))).join(' ');

/** Chord-Melody: zum Melodieton den Dreiklangsgriff wählen, der ihn als obersten Ton hat. */
export const chordmelody_top: Generator = (params, seed, ctx) => {
  const r = rng(seed);
  const groups = arr<string>(params.groups, ['321', '432']);
  const types = arr<string>(params.chordTypes, ['maj', 'min']);
  const group = r.pick(groups);
  const type = r.pick(types);
  const c = CHORDS.find((x) => x.id === type)!;
  const odd = (n: Note) => Math.abs(n.accidental) > 1 || (n.accidental === -1 && 'CF'.includes(n.letter)) || (n.accidental === 1 && 'EB'.includes(n.letter));
  let root: Note, tones: Note[];
  do { root = r.pick(ROOTS); tones = c.tones.map((t) => transpose(root, t.iv)); } while (tones.some(odd));
  const role = r.int(0, 2);
  const inv = INV_FOR_TOP[role];
  const melody = tones[role];
  const grips = [0, 1, 2].map((i) => gripText(placeTriad(group, type, i, root)));
  const chord = chordLabel(root, type, ctx.naming);
  const mel = noteLabel(melody, ctx.naming);
  const opts = choiceOptions(r, grips[inv], grips.filter((_, i) => i !== inv), 3);
  return { generator: 'chordmelody_top', seed,
    prompt: { kind: 'text', text: `Melodieton ${mel} über ${chord}: Welcher Griff auf den Saiten ${GROUP_NAME[group]} hat ${mel} als obersten Ton? (Bünde von Saite 6 bis 1, x = nicht gespielt)` },
    answer: { kind: 'choice', ...opts },
    explanation: `${mel} ist ${ROLE[role]} von ${chord} (${tones.map((t) => noteLabel(t, ctx.naming)).join(' – ')}). ${ROLE[role][0].toUpperCase() + ROLE[role].slice(1)} liegt oben in der ${INV[inv]} (${STACK[inv]} von unten): ${grips[inv]}.`,
    category: `${group}.${INV[inv]}` };
};

/** Harmonisieren: Welcher leitereigene Akkord enthält den Melodieton der schweren Zählzeit? */
export const melody_chord_fit: Generator = (params, seed, ctx) => {
  const r = rng(seed);
  const max = Number(params.maxFifths ?? 3);
  const k = r.pick(allKeys().filter((x) => x.mode === 'major' && Math.abs(x.fifths) <= max));
  const chords = diatonicChords(k).filter((c) => c.scale === 'major' && c.size === 3 && c.degree !== 7);
  const toneSet = (c: (typeof chords)[number]) => CHORDS.find((x) => x.id === c.chordType)!.tones.map((t) => transpose(c.root, t.iv));
  const right = r.pick(chords);
  const tones = toneSet(right);
  const role = r.int(0, 2);
  const mel = tones[role];
  const wrong = chords.filter((c) => !toneSet(c).some((t) => pc(t) === pc(mel)));
  const label = (c: (typeof chords)[number]) => `${chordLabel(c.root, c.chordType, ctx.naming)} (${c.roman})`;
  const opts = choiceOptions(r, label(right), wrong.map(label), 4);
  const fits = chords.filter((c) => toneSet(c).some((t) => pc(t) === pc(mel))).map(label);
  const keyName = ctx.naming === 'de' ? k.name_de : k.name_intl;
  return { generator: 'melody_chord_fit', seed,
    prompt: { kind: 'text', text: `${keyName}: Auf der Eins liegt der Melodieton ${noteLabel(mel, ctx.naming)}. Welcher Akkord enthält ihn?` },
    answer: { kind: 'choice', ...opts },
    explanation: `${noteLabel(mel, ctx.naming)} gehört zu ${fits.join(', ')}. In ${label(right)} ist ${noteLabel(mel, ctx.naming)} ${ROLE[role]}.`,
    category: `deg${right.degree}` };
};
