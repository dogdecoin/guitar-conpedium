// Gehörlabor erweitert (Roadmap 5.2): Kadenzen, Basslinien, Melodie- und Rhythmusdiktat.
// Alle Klänge in Dur, enge Lage über dem Bass; Grundton und Klangfarbe wechseln je Aufgabe (Rahmenwerk 4.4).
import { pc, spell } from '../../../../db/src/music/core.ts';
import { SCALES } from '../../../../db/src/music/catalog.ts';
import { allKeys } from '../../../../db/src/music/keys.ts';
import type { Generator, Sound } from '../types.ts';
import { rng, type Rng } from '../rng.ts';
import { noteLabel } from '../names.ts';
import { arr } from './common.ts';

const MAJOR_ST = [0, 2, 4, 5, 7, 9, 11];
/** Oberstimmen je Stufe (Halbtöne über der Tonika) und Grundton-Stufe 1–7. */
const UPPER: Record<string, number[]> = { I: [0, 4, 7], ii: [2, 5, 9], iii: [-1, 4, 7], IV: [0, 5, 9], V: [-1, 2, 7], vi: [0, 4, 9] };
export const ROOT_DEG: Record<string, number> = { I: 1, ii: 2, iii: 3, IV: 4, V: 5, vi: 6 };
const timbre = (r: Rng, allowed?: unknown): Sound['timbre'] => r.pick(arr<Sound['timbre']>(allowed, ['guitar', 'piano']));

/** Bassnote einer Stufe im Bereich Tonika−17 … Tonika−6 Halbtöne. */
function bassMidi(tonic: number, degree: number): number {
  let b = tonic - 12 + MAJOR_ST[degree - 1];
  if (b > tonic - 6) b -= 12;
  return b;
}
export const triadDegrees = (rn: string) => [0, 2, 4].map((k) => ((ROOT_DEG[rn] - 1 + k) % 7) + 1);

export function chordEvents(tonic: number, chords: { rn: string; bass: number }[], beats = 2): Sound['events'] {
  return chords.map((c, i) => ({ midi: [bassMidi(tonic, c.bass), ...UPPER[c.rn].map((x) => tonic + x)], at: i * beats, dur: i === chords.length - 1 ? beats * 1.5 : beats }));
}

// ---------------------------------------------------------------------------
// Kadenztypen (gh.kadenz.typ): Phrase aus vier Akkorden, die letzten zwei bilden den Schluss.

export const CADENCES = {
  ganzschluss: { label: 'Ganzschluss (authentic cadence)', end: ['V', 'I'], hint: 'V – I: die Dominante löst sich in die Tonika; die Phrase ist abgeschlossen.' },
  plagal: { label: 'Plagalschluss (plagal cadence)', end: ['IV', 'I'], hint: 'IV – I: weicher Schluss ohne Leitton, das „Amen" am Ende vieler Choräle.' },
  halbschluss: { label: 'Halbschluss (half cadence)', end: ['?', 'V'], hint: 'Die Phrase endet auf der Dominante V und bleibt offen, wie ein Komma.' },
  trugschluss: { label: 'Trugschluss (deceptive cadence)', end: ['V', 'vi'], hint: 'V – vi: statt der erwarteten Tonika erklingt die Tonikaparallele; überraschend, nicht abgeschlossen.' },
} as const;
type CadenceId = keyof typeof CADENCES;

export function cadencePhrase(type: CadenceId, r: Rng): string[] {
  const c = CADENCES[type];
  const pre = type === 'halbschluss' ? r.pick(['ii', 'IV', 'I', 'vi']) : c.end[0];
  const second = r.pick(['IV', 'vi', 'ii'].filter((x) => x !== pre));
  return ['I', second, pre, c.end[1]];
}

export const ear_cadence: Generator = (params, seed) => {
  const r = rng(seed);
  const types = arr<CadenceId>(params.types, ['ganzschluss', 'plagal', 'halbschluss', 'trugschluss']);
  const t = r.pick(types);
  const tonic = r.int(57, 66);
  const tb = timbre(r, params.timbres);
  const make = (x: CadenceId, rr: Rng): Sound => ({ timbre: tb, bpm: 72, events: chordEvents(tonic, cadencePhrase(x, rr).map((rn) => ({ rn, bass: ROOT_DEG[rn] }))) });
  const phrase = cadencePhrase(t, rng(seed + 1));
  const sound: Sound = { timbre: tb, bpm: 72, events: chordEvents(tonic, phrase.map((rn) => ({ rn, bass: ROOT_DEG[rn] }))) };
  const compare = Object.fromEntries(types.map((x) => [x, x === t ? sound : make(x, rng(seed + 1))]));
  return { generator: 'ear_cadence', seed, prompt: { kind: 'audio', text: 'Wie endet die Phrase?', sound },
    answer: { kind: 'choice', options: types.map((x) => CADENCES[x].label), correct: types.indexOf(t) },
    explanation: `${CADENCES[t].label}: ${phrase.join(' – ')}. ${CADENCES[t].hint}`, category: t, optionCategories: types, compare };
};

// ---------------------------------------------------------------------------
// Basslinie als Stufenfolge (gh.bass.stufen): vier Akkorde, auch in erster Umkehrung (Sextakkord).

export const ear_bass_line: Generator = (params, seed) => {
  const r = rng(seed);
  const vocab = arr<string>(params.vocabulary, ['I', 'ii', 'IV', 'V', 'vi']);
  const inv = params.inversions !== false;
  const len = Number(params.length ?? 4);
  const chords: { rn: string; bass: number }[] = [{ rn: 'I', bass: 1 }];
  while (chords.length < len) {
    const last = chords[chords.length - 1].rn;
    const rn = r.pick(vocab.filter((v) => v !== last));
    const bass = inv && r.next() < 0.35 ? triadDegrees(rn)[1] : ROOT_DEG[rn];
    chords.push({ rn, bass });
  }
  const tonic = r.int(57, 66);
  const sound: Sound = { timbre: timbre(r, params.timbres), bpm: 72, events: chordEvents(tonic, chords) };
  const expected = chords.map((c) => String(c.bass));
  const name = (c: { rn: string; bass: number }) => c.bass === ROOT_DEG[c.rn] ? c.rn : `${c.rn}6`;
  return { generator: 'ear_bass_line', seed, prompt: { kind: 'audio', text: `Höre auf den tiefsten Ton. Welche Stufen spielt der Bass in den ${len} Akkorden? Der erste Basston ist 1.`, sound },
    answer: { kind: 'sequence', options: ['1', '2', '3', '4', '5', '6', '7'], expected },
    explanation: `Bass: ${expected.join(' – ')}. Akkorde: ${chords.map(name).join(' – ')}${chords.some((c) => c.bass !== ROOT_DEG[c.rn]) ? ' (6 = Sextakkord, erste Umkehrung: die Terz liegt im Bass)' : ''}.`,
    category: expected.join('-') };
};

// ---------------------------------------------------------------------------
// Melodiediktat (gh.diktat.melodie.kurz): zwei Takte in Vierteln, Schluss auf dem Grundton als Halbe.

export const ear_melody_dictation: Generator = (params, seed, ctx) => {
  const r = rng(seed);
  const maxFifths = Number(params.maxFifths ?? 2);
  const k = r.pick(allKeys().filter((x) => x.mode === 'major' && Math.abs(x.fifths) <= maxFifths));
  const scale = spell(k.tonic, SCALES.find((s) => s.id === 'major')!.formula);
  const tonic = 60 + pc(k.tonic) - (pc(k.tonic) > 6 ? 12 : 0); // Grundton zwischen F3 und Fis4 (klingend)
  const leaps = params.leaps !== false;
  const n = Number(params.notes ?? 7);
  const degs: number[] = [r.pick([0, 2, 4])];
  while (degs.length < n - 2) {
    const d = degs[degs.length - 1];
    degs.push(Math.max(-3, Math.min(6, d + r.pick(leaps ? [-2, -1, -1, 1, 1, 2] : [-1, 1]))));
  }
  // Schluss schrittweise auf den Grundton (oder seine Oktave): über Supertonika oder Leitton
  const prev = degs[degs.length - 1];
  const final = prev >= 4 ? 7 : 0;
  degs.push(Math.abs(prev - (final + 1)) <= Math.abs(prev - (final - 1)) ? final + 1 : final - 1, final);
  const midiOf = (d: number) => tonic + Math.floor(d / 7) * 12 + MAJOR_ST[((d % 7) + 7) % 7];
  const nameOf = (d: number) => noteLabel(scale[((d % 7) + 7) % 7], ctx.naming);
  const midis = degs.map(midiOf);
  const sound: Sound = { timbre: timbre(r, params.timbres), bpm: 80, events: midis.map((m, i) => ({ midi: [m], at: i, dur: i === midis.length - 1 ? 2 : 0.95 })) };
  const context: Sound = { timbre: sound.timbre, bpm: 80, events: chordEvents(tonic, ['I', 'IV', 'V', 'I'].map((rn) => ({ rn, bass: ROOT_DEG[rn] })), 1) };
  const key = `${noteLabel(k.tonic, ctx.naming)}-Dur`;
  return { generator: 'ear_melody_dictation', seed,
    prompt: { kind: 'audio', text: `${key}. Nach der Kadenz erklingt eine Melodie aus ${n} Tönen: Viertel, am Schluss eine Halbe. Der erste Ton ist ${nameOf(degs[0])}. Notiere die Tonnamen der Reihe nach.`, sound, context },
    answer: { kind: 'sequence', options: scale.map((x) => noteLabel(x, ctx.naming)), expected: degs.map(nameOf) },
    explanation: `${degs.map(nameOf).join(' – ')} (Stufen ${degs.map((d) => ((d % 7) + 7) % 7 + 1).join(' ')}). Tipp: zuerst die Kontur hören, dann jeden Ton als Stufe zur Tonika.`,
    category: 'melodie' };
};

// ---------------------------------------------------------------------------
// Rhythmusdiktat (gh.diktat.rhythmus.einfach): zwei Takte 4/4 aus Bausteinen.

export const RHYTHM_CELLS: Record<string, { beats: number[]; label: string }> = {
  viertel: { beats: [1], label: 'Viertel' },
  achtel: { beats: [0.5, 0.5], label: 'zwei Achtel' },
  halbe: { beats: [2], label: 'Halbe' },
  punktiert: { beats: [1.5, 0.5], label: 'punktierte Viertel + Achtel' },
  sechzehntel: { beats: [0.25, 0.25, 0.25, 0.25], label: 'vier Sechzehntel' },
  achtel_sechzehntel: { beats: [0.5, 0.25, 0.25], label: 'Achtel + zwei Sechzehntel' },
  sechzehntel_achtel: { beats: [0.25, 0.25, 0.5], label: 'zwei Sechzehntel + Achtel' },
  synkope: { beats: [0.5, 1, 0.5], label: 'Achtel – Viertel – Achtel (Synkope)' },
  triole: { beats: [1 / 3, 1 / 3, 1 / 3], label: 'Achteltriole' },
  // 6/8: jeder Baustein füllt eine punktierte Viertel (1,5 Viertel)
  sa_drei: { beats: [0.5, 0.5, 0.5], label: 'drei Achtel' },
  sa_viertel_achtel: { beats: [1, 0.5], label: 'Viertel + Achtel' },
  sa_achtel_viertel: { beats: [0.5, 1], label: 'Achtel + Viertel' },
  sa_punktiert: { beats: [1.5], label: 'punktierte Viertel' },
};
const SIX_EIGHT = ['sa_drei', 'sa_viertel_achtel', 'sa_achtel_viertel', 'sa_punktiert'];
const cellLen = (c: string) => Math.round(RHYTHM_CELLS[c].beats.reduce((x, y) => x + y, 0) * 12) / 12;

export const ear_rhythm_dictation: Generator = (params, seed) => {
  const r = rng(seed);
  const meter = r.pick(arr<string>(params.meters, [String(params.meter ?? '4/4')]));
  const six = meter === '6/8';
  const cells = six ? arr<string>(params.cells68, SIX_EIGHT) : arr<string>(params.cells, ['viertel', 'achtel', 'halbe', 'punktiert']);
  const bars = Number(params.bars ?? 2);
  const bpm = Number(params.bpm ?? 80);
  const barLen = six ? 3 : 4;
  const seq: string[] = [];
  for (let b = 0; b < bars; b++) {
    let left = barLen;
    while (left > 1e-6) {
      const fit = cells.filter((c) => cellLen(c) <= left + 1e-6);
      const c = r.pick(fit);
      seq.push(c);
      left -= cellLen(c);
    }
  }
  const pitch = r.int(64, 72);
  let t = 0;
  const events: Sound['events'] = [];
  for (const c of seq) for (const d of RHYTHM_CELLS[c].beats) { events.push({ midi: [pitch], at: t, dur: d * 0.85 }); t += d; }
  const sound: Sound = { timbre: 'piano', bpm, events };
  // Vorzählen: 4/4 vier Viertel; 6/8 sechs Achtel mit Betonung auf 1 und 4.
  const clicks = six ? [0, 0.5, 1, 1.5, 2, 2.5] : [0, 1, 2, 3];
  const context: Sound = { timbre: 'piano', bpm, events: clicks.map((at, i) => ({ midi: [i === 0 ? 84 : six && i === 3 ? 81 : 79], at, dur: 0.15 })) };
  const options = cells.map((c) => RHYTHM_CELLS[c].label);
  const hint = six ? 'Im 6/8-Takt zählt man zwei Schläge zu je drei Achteln; jeder Baustein füllt einen Schlag.' : 'Achte auf die Länge der Töne: eine Halbe klingt doppelt so lang wie eine Viertel.';
  return { generator: 'ear_rhythm_dictation', seed,
    prompt: { kind: 'audio', text: `Ein Takt wird vorgezählt, dann erklingen ${bars} Takte im ${meter}-Takt. Setze den Rhythmus aus Bausteinen zusammen. ${hint}`, sound, context },
    answer: { kind: 'sequence', options, expected: seq.map((c) => RHYTHM_CELLS[c].label), free: true },
    explanation: `Rhythmus: ${seq.map((c) => RHYTHM_CELLS[c].label).join(' | ')}.`, category: six ? 'rhythmus68' : 'rhythmus' };
};

// ---------------------------------------------------------------------------
// Intervalle in Melodien (gh.int.melodie): kurze leitereigene Melodie, gefragt ist ein Intervall zwischen zwei Nachbartönen.

const NAT_MINOR_ST = [0, 2, 3, 5, 7, 8, 10];
/** Intervall-Id aus Stufenabstand (0 = Prime … 7 = Oktave) und Halbtonzahl; Tritonus als A4 bzw. d5. */
export function diatonicIntervalId(steps: number, semis: number): string | null {
  const table: Record<number, Record<number, string>> = {
    1: { 1: 'm2', 2: 'M2' }, 2: { 3: 'm3', 4: 'M3' }, 3: { 5: 'P4', 6: 'A4' }, 4: { 6: 'd5', 7: 'P5' },
    5: { 8: 'm6', 9: 'M6' }, 6: { 10: 'm7', 11: 'M7' }, 7: { 12: 'P8' },
  };
  return table[steps]?.[semis] ?? null;
}
/** Antwortoptionen; Index + 1 = Halbtonzahl. */
const MELODY_OPTIONS = ['m2', 'M2', 'm3', 'M3', 'P4', 'A4', 'P5', 'm6', 'M6', 'm7', 'M7', 'P8'];
const OPTION_LABEL: Record<string, string> = { m2: 'kleine Sekunde', M2: 'große Sekunde', m3: 'kleine Terz', M3: 'große Terz', P4: 'reine Quarte',
  A4: 'Tritonus', P5: 'reine Quinte', m6: 'kleine Sexte', M6: 'große Sexte', m7: 'kleine Septime', M7: 'große Septime', P8: 'Oktave' };
const ORD = ['ersten', 'zweiten', 'dritten', 'vierten', 'fünften', 'sechsten'];

export const ear_melody_interval: Generator = (params, seed) => {
  const r = rng(seed);
  const n = Number(params.notes ?? 5);
  const maxLeap = Number(params.maxLeap ?? 7);
  const minor = params.mode === 'minor' || (params.mode === 'both' && r.next() < 0.5);
  const st = minor ? NAT_MINOR_ST : MAJOR_ST;
  const tonic = r.int(55, 64);
  const midiOf = (d: number) => tonic + Math.floor(d / 7) * 12 + st[((d % 7) + 7) % 7];
  const degs: number[] = [r.pick([0, 2, 4])];
  while (degs.length < n) {
    const d = degs[degs.length - 1];
    const moves = [-1, 1, -1, 1, -2, 2, -3, 3, -4, 4, -5, 5, -6, 6, -7, 7].filter((m) => Math.abs(m) <= maxLeap && d + m >= -4 && d + m <= 9);
    degs.push(d + r.pick(moves));
  }
  const k = r.int(0, n - 2);
  const a = midiOf(degs[k]), b = midiOf(degs[k + 1]);
  const iv = diatonicIntervalId(Math.abs(degs[k + 1] - degs[k]), Math.abs(b - a))!;
  const cat = iv === 'd5' ? 'A4' : iv;
  const tb = timbre(r, params.timbres);
  const midis = degs.map(midiOf);
  const sound: Sound = { timbre: tb, bpm: 80, events: midis.map((m, i) => ({ midi: [m], at: i, dur: i === n - 1 ? 2 : 0.95 })) };
  const dir = b > a ? 1 : -1;
  const compare = Object.fromEntries(MELODY_OPTIONS.map((x) => [x, { timbre: tb, bpm: 80, events: [{ midi: [a], at: 0, dur: 0.95 }, { midi: [a + dir * (MELODY_OPTIONS.indexOf(x) + 1)], at: 1, dur: 1.5 }] } as Sound]));
  const name = iv === 'A4' ? 'Tritonus (übermäßige Quarte)' : iv === 'd5' ? 'Tritonus (verminderte Quinte)' : OPTION_LABEL[iv];
  return { generator: 'ear_melody_interval', seed,
    prompt: { kind: 'audio', text: `Eine Melodie aus ${n} Tönen erklingt. Welches Intervall liegt zwischen dem ${ORD[k]} und dem ${ORD[k + 1]} Ton?`, sound },
    answer: { kind: 'choice', options: MELODY_OPTIONS.map((x) => OPTION_LABEL[x]), correct: MELODY_OPTIONS.indexOf(cat) },
    explanation: `${name} ${dir > 0 ? 'aufwärts' : 'abwärts'}, ${Math.abs(b - a)} Halbtöne (${minor ? 'natürliches Moll' : 'Dur'}, Stufe ${((degs[k] % 7) + 7) % 7 + 1} nach ${((degs[k + 1] % 7) + 7) % 7 + 1}). Tipp: die beiden Töne innerlich wiederholen und als einzelnes Intervall hören.`,
    category: cat, optionCategories: MELODY_OPTIONS, compare };
};
