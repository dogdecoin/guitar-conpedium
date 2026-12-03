// Generatoren für Lernziele der Stufen V bis VII, die in keine der anderen Dateien passen.
import type { Generator, RhythmEvent, Sound } from '../types.ts';
import { timbre } from './ear.ts';
import { rng } from '../rng.ts';
import { arr, range } from './common.ts';
import { onsetsOf } from './rhythm.ts';
import { spell, transpose } from '../../../../db/src/music/core.ts';
import { CHORDS } from '../../../../db/src/music/catalog.ts';
import { allKeys } from '../../../../db/src/music/keys.ts';
import { noteLabel, chordLabel } from '../names.ts';

const dotted = (beats: number): RhythmEvent => ({ beats, dots: 1 });
const plain = (beats: number): RhythmEvent => ({ beats });

// Polyrhythmus: Das Metronom spielt die eine Ebene, getippt wird die andere.
// Alle Werte sind ohne Triolen notierbar (Viertelschläge).
const POLY: Record<string, { meter: string; bar: () => RhythmEvent[]; text: string; explain: string }> = {
  '3:2': { meter: '3/4', bar: () => [dotted(1.5), dotted(1.5)],
    text: 'Das Metronom zählt drei Viertel. Tippe zwei gleich lange Schläge pro Takt (punktierte Viertel): die Hemiole 3:2.',
    explain: 'Zwei punktierte Viertel füllen einen 3/4-Takt. Der zweite Schlag liegt genau zwischen Zählzeit 2 und 3 („zwei-und").' },
  '2:3': { meter: '6/8', bar: () => [plain(1), plain(1), plain(1)],
    text: 'Das Metronom zählt zwei punktierte Viertel. Tippe drei gleich lange Schläge pro Takt (Viertel): 3 gegen 2.',
    explain: 'Drei Viertel füllen einen 6/8-Takt. Nur der erste Schlag fällt mit dem Metronom zusammen.' },
  '4:3': { meter: '3/4', bar: () => [dotted(0.75), dotted(0.75), dotted(0.75), dotted(0.75)],
    text: 'Das Metronom zählt drei Viertel. Tippe vier gleich lange Schläge pro Takt (punktierte Achtel): 4 gegen 3.',
    explain: 'Vier punktierte Achtel füllen einen 3/4-Takt. Zähle zwölf Sechzehntel pro Takt und tippe auf jede dritte: 1, 4, 7, 10.' },
};

export const polyrhythm_tap: Generator = (params, seed) => {
  const r = rng(seed);
  const ratio = r.pick(arr<string>(params.ratios, ['3:2']));
  const p = POLY[ratio] ?? POLY['3:2'];
  const nBars = Number(params.bars ?? 2);
  const [b0, b1] = range(params.bpm, [60, 72]);
  const bpm = Math.round(r.int(b0, b1) / 2) * 2;
  const bars = Array.from({ length: nBars }, () => p.bar());
  const beatUnit = p.meter === '6/8' ? 1.5 : 1;
  return { generator: 'polyrhythm_tap', seed,
    prompt: { kind: 'rhythm', text: p.text, meter: p.meter, bpm, beatUnit, bars, metronome: true },
    answer: { kind: 'rhythm', onsets: onsetsOf(bars), bpm, countInBeats: 3 },
    explanation: p.explain, category: ratio };
};

// Entlehnte Akkorde (Modalmischung) und Neapolitaner in Dur-Tonarten: Akkord nennen.
const BORROWED: Record<string, { iv: string; type: string; text: string }> = {
  'iv': { iv: 'P4', type: 'min', text: 'Mollsubdominante aus der Variante' },
  'ii°': { iv: 'M2', type: 'dim', text: 'verminderte II. Stufe aus der Variante' },
  '♭III': { iv: 'm3', type: 'maj', text: 'Durakkord auf der kleinen Terz' },
  '♭VI': { iv: 'm6', type: 'maj', text: 'Durakkord auf der kleinen Sexte' },
  '♭VII': { iv: 'm7', type: 'maj', text: 'Durakkord auf der kleinen Septime' },
  'v': { iv: 'P5', type: 'min', text: 'Molldominante ohne Leitton' },
  '♭II': { iv: 'm2', type: 'maj', text: 'Neapolitaner, meist als Sextakkord (N6)' },
};

export const borrowed_chord: Generator = (params, seed, ctx) => {
  const r = rng(seed);
  const degrees = arr<string>(params.degrees, ['iv', '♭III', '♭VI', '♭VII']).filter((d) => BORROWED[d]);
  const maxF = Number(params.maxFifths ?? 3);
  const keys = allKeys().filter((k) => k.mode === 'major' && Math.abs(k.fifths) <= maxF);
  for (;;) {
    const k = r.pick(keys);
    const d = r.pick(degrees);
    const b = BORROWED[d];
    const root = transpose(k.tonic, b.iv);
    if (Math.abs(root.accidental) > 1) continue;
    const label = chordLabel(root, b.type, ctx.naming);
    const tones = spell(root, CHORDS.find((c) => c.id === b.type)!.tones.map((t) => t.iv));
    const keyN = ctx.naming === 'de' ? k.name_de : k.name_intl;
    return { generator: 'borrowed_chord', seed,
      prompt: { kind: 'text', text: `Welcher Akkord ist ${d} in ${keyN}?` },
      answer: { kind: 'chord', root, chordType: b.type, enharmonicRoot: false, display: label },
      explanation: `${d} in ${keyN}: ${b.text}. ${label} = ${tones.map((n) => noteLabel(n, ctx.naming)).join(' ')}.`,
      category: d };
  }
};

// Übermäßige Sextakkorde in Moll buchstabieren (ohne Reihenfolge).
const AUG6: Record<string, { name: string; ivs: string[]; text: string }> = {
  It: { name: 'italienischen', ivs: ['m6', 'P1', 'A4'], text: '♭6, 1, ♯4' },
  Fr: { name: 'französischen', ivs: ['m6', 'P1', 'M2', 'A4'], text: '♭6, 1, 2, ♯4' },
  Ger: { name: 'deutschen', ivs: ['m6', 'P1', 'm3', 'A4'], text: '♭6, 1, ♭3, ♯4' },
};

export const aug_sixth_spell: Generator = (params, seed, ctx) => {
  const r = rng(seed);
  const types = arr<string>(params.types, ['It', 'Fr', 'Ger']).filter((t) => AUG6[t]);
  const maxF = Number(params.maxFifths ?? 3);
  const keys = allKeys().filter((k) => k.mode === 'minor' && Math.abs(k.fifths) <= maxF);
  for (;;) {
    const k = r.pick(keys);
    const t = AUG6[r.pick(types)];
    const notes = t.ivs.map((iv) => transpose(k.tonic, iv));
    if (notes.some((n) => Math.abs(n.accidental) > 2)) continue;
    const keyN = ctx.naming === 'de' ? k.name_de : k.name_intl;
    const lbl = notes.map((n) => noteLabel(n, ctx.naming)).join(' ');
    return { generator: 'aug_sixth_spell', seed,
      prompt: { kind: 'text', text: `Schreibe die Töne des ${t.name} übermäßigen Sextakkords in ${keyN} (Reihenfolge beliebig).` },
      answer: { kind: 'notes', expected: notes, ordered: false },
      explanation: `Stufen ${t.text}: ${lbl}. Die übermäßige Sexte ${noteLabel(notes[0], ctx.naming)} – ${noteLabel(notes[notes.length - 1], ctx.naming)} löst nach außen zur Oktave auf ${noteLabel(transpose(k.tonic, 'P5'), ctx.naming)} auf.`,
      category: t.name };
  }
};

// Tritonussubstitution: V7 (oder Zwischendominante) → Dominantseptakkord einen Tritonus entfernt.
export const tritone_sub: Generator = (params, seed, ctx) => {
  const r = rng(seed);
  const maxF = Number(params.maxFifths ?? 3);
  const keys = allKeys().filter((k) => k.mode === 'major' && Math.abs(k.fifths) <= maxF);
  const targets = arr<string>(params.targets, ['I']);
  const DEG: Record<string, string> = { I: 'P1', ii: 'M2', iii: 'M3', IV: 'P4', V: 'P5', vi: 'M6' };
  for (;;) {
    const k = r.pick(keys);
    const t = r.pick(targets.filter((x) => DEG[x]));
    const target = transpose(k.tonic, DEG[t]);
    const dom = transpose(target, 'P5');
    let sub = transpose(dom, 'd5');
    if (sub.accidental < -1 || (sub.accidental === -1 && (sub.letter === 'C' || sub.letter === 'F'))) sub = transpose(dom, 'A4');
    if (Math.abs(dom.accidental) > 1 || Math.abs(sub.accidental) > 1) continue;
    const keyN = ctx.naming === 'de' ? k.name_de : k.name_intl;
    const domL = chordLabel(dom, '7', ctx.naming);
    const subL = chordLabel(sub, '7', ctx.naming);
    const what = t === 'I' ? `V7 (${domL})` : `V7/${t} (${domL})`;
    return { generator: 'tritone_sub', seed,
      prompt: { kind: 'text', text: `Welcher Akkord ersetzt ${what} in ${keyN} als Tritonussubstitut?` },
      answer: { kind: 'chord', root: sub, chordType: '7', enharmonicRoot: true, display: subL },
      explanation: `${subL} liegt einen Tritonus von ${domL} entfernt und einen Halbton über dem Ziel ${noteLabel(target, ctx.naming)}. Beide teilen den Tritonus aus Terz und Septime.`,
      category: t };
  }
};

// --- Gehör: chromatische Harmonik und Tonartwechsel -------------------------------------------
const QUAL: Record<string, number[]> = { maj: [0, 4, 7], min: [0, 3, 7], dom7: [0, 4, 7, 10] };
/** Akkord als MIDI-Töne: Bass eine Oktave unter der Tonika-Lage, Oberstimmen eng über der Tonika. */
function voice(tonic: number, root: number, q: string): number[] {
  const bass = tonic - 12 + ((((root % 12) + 12) % 12) > 6 ? (((root % 12) + 12) % 12) - 12 : (((root % 12) + 12) % 12));
  const upper = QUAL[q].map((x) => tonic + ((((root + x) % 12) + 12) % 12)).sort((a, b) => a - b);
  return [bass, ...upper];
}

const CHROM: Record<string, [number, string]> = {
  I: [0, 'maj'], ii: [2, 'min'], iii: [4, 'min'], IV: [5, 'maj'], V: [7, 'maj'], vi: [9, 'min'],
  'V/V': [2, 'dom7'], 'V/vi': [4, 'dom7'], 'V/ii': [9, 'dom7'], iv: [5, 'min'], '♭VI': [8, 'maj'], '♭VII': [10, 'maj'],
};
const CHROM_PATTERNS = [
  ['I', 'V/V', 'V', 'I'], ['I', 'vi', 'V/V', 'V'], ['I', 'V/vi', 'vi', 'IV'], ['I', 'V/ii', 'ii', 'V'],
  ['I', 'IV', 'iv', 'I'], ['I', 'iv', 'V', 'I'], ['I', '♭VI', '♭VII', 'I'], ['I', '♭VII', 'IV', 'I'],
  ['I', 'ii', 'V', 'I'], ['I', 'IV', 'V', 'I'], ['I', 'vi', 'IV', 'V'],
];

export const ear_chromatic_progression: Generator = (params, seed) => {
  const r = rng(seed);
  const vocab = arr<string>(params.vocabulary, Object.keys(CHROM)).filter((v) => CHROM[v]);
  const pats = CHROM_PATTERNS.filter((p) => p.every((x) => vocab.includes(x)));
  const seq = r.pick(pats);
  const tonic = r.int(52, 59);
  const sound: Sound = { timbre: timbre(r, params.timbres), bpm: 72,
    events: seq.map((rn, i) => ({ midi: voice(tonic, CHROM[rn][0], CHROM[rn][1]), at: i * 2, dur: 2 })) };
  const chrom = seq.filter((x) => ['V/V', 'V/vi', 'V/ii', 'iv', '♭VI', '♭VII'].includes(x));
  return { generator: 'ear_chromatic_progression', seed,
    prompt: { kind: 'audio', text: 'Welche vier Akkorde erklingen? Der erste ist die Tonika (I).', sound },
    answer: { kind: 'sequence', options: vocab, expected: seq },
    explanation: `Folge: ${seq.join(' – ')}.${chrom.length ? ` Leiterfremd: ${chrom.join(', ')}. Zwischendominanten klingen hell und ziehen zum nächsten Akkord, entlehnte Akkorde (iv, ♭VI, ♭VII) klingen dunkler.` : ' Alle Akkorde sind leitereigen.'}`,
    category: chrom.join('+') || 'diatonisch' };
};

const MOD_TARGETS: Record<string, { label: string; d: number; minor: boolean; pivot: [number, string] }> = {
  dominante: { label: 'zur Dominante', d: 7, minor: false, pivot: [9, 'min'] },
  subdominante: { label: 'zur Subdominante', d: 5, minor: false, pivot: [0, 'dom7'] },
  parallele: { label: 'zur Paralleltonart (Moll)', d: -3, minor: true, pivot: [2, 'min'] },
  keine: { label: 'keine Modulation', d: 0, minor: false, pivot: [9, 'min'] },
};

export const ear_modulation: Generator = (params, seed) => {
  const r = rng(seed);
  const keys = arr<string>(params.targets, Object.keys(MOD_TARGETS)).filter((k) => MOD_TARGETS[k]);
  const k = r.pick(keys);
  const t = MOD_TARGETS[k];
  const tonic = r.int(52, 59);
  const chords: [number, string][] = [[0, 'maj'], [5, 'maj'], [7, 'dom7'], [0, 'maj'], t.pivot,
    [t.d + 5, t.minor ? 'min' : 'maj'], [t.d + 7, 'dom7'], [t.d, t.minor ? 'min' : 'maj']];
  const sound: Sound = { timbre: timbre(r, params.timbres), bpm: 76,
    events: chords.map(([root, q], i) => ({ midi: voice(tonic, root, q), at: i * 2, dur: i === chords.length - 1 ? 4 : 2 })) };
  const opts = keys.map((x) => MOD_TARGETS[x].label);
  return { generator: 'ear_modulation', seed,
    prompt: { kind: 'audio', text: 'Die ersten vier Akkorde stehen in der Ausgangstonart. Wohin führt der Schluss?', sound },
    answer: { kind: 'choice', options: opts, correct: keys.indexOf(k) },
    explanation: k === 'keine'
      ? 'Der Schluss ist eine Kadenz in der Ausgangstonart: IV – V7 – I.'
      : `Der Schluss ist eine Kadenz in der neuen Tonart (${t.label.replace('zur ', '')}). Achte auf den neuen Leitton in der Dominante vor dem letzten Akkord.`,
    category: k };
};

// --- Kontrapunkt: Bewegungsarten zweier Stimmen (nur Stammtöne, diatonisch) -------------------
const DIA = ['C', 'D', 'E', 'F', 'G', 'A', 'H'];
const dn = (i: number) => `${DIA[((i % 7) + 7) % 7]}${Math.floor(i / 7) + 3}`;
const MOTIONS: Record<string, string> = {
  parallel: 'Parallelbewegung', gleich: 'gleichgerichtete Bewegung', seiten: 'Seitenbewegung', gegen: 'Gegenbewegung',
};
const IV_NAME = ['Prime', 'Sekunde', 'Terz', 'Quarte', 'Quinte', 'Sexte', 'Septime', 'Oktave', 'None', 'Dezime', 'Undezime', 'Duodezime'];

export const motion_type: Generator = (params, seed) => {
  const r = rng(seed);
  const kinds = arr<string>(params.kinds, Object.keys(MOTIONS)).filter((k) => MOTIONS[k]);
  for (;;) {
    const k = r.pick(kinds);
    const lo1 = r.int(4, 10); // E3 … D4 (Index ab C3)
    const up1 = lo1 + r.int(2, 9); // Terz bis Dezime darüber
    const dir = r.pick([1, -1]);
    const a = r.int(1, 3);
    let lo2 = lo1, up2 = up1;
    if (k === 'parallel') { lo2 = lo1 + dir * a; up2 = up1 + dir * a; }
    else if (k === 'gleich') { const b = a === 1 ? r.int(2, 3) : 1; lo2 = lo1 + dir * a; up2 = up1 + dir * b; }
    else if (k === 'seiten') { if (r.int(0, 1)) up2 = up1 + dir * a; else lo2 = lo1 + dir * a; }
    else { lo2 = lo1 - dir * a; up2 = up1 + dir * r.int(1, 3); }
    if (up2 - lo2 < 2 || up2 - lo2 > 11 || lo2 < 2) continue;
    const opts = kinds.map((x) => MOTIONS[x]);
    const iv1 = IV_NAME[up1 - lo1], iv2 = IV_NAME[up2 - lo2];
    return { generator: 'motion_type', seed,
      prompt: { kind: 'text', text: `Oberstimme ${dn(up1)} → ${dn(up2)}, Unterstimme ${dn(lo1)} → ${dn(lo2)}. Welche Bewegungsart?` },
      answer: { kind: 'choice', options: opts, correct: kinds.indexOf(k) },
      explanation: `${MOTIONS[k]}: Intervall ${iv1} → ${iv2}. ${k === 'parallel' ? 'Beide Stimmen gehen gleich weit in dieselbe Richtung; das Intervall bleibt.' : k === 'gleich' ? 'Beide Stimmen gehen in dieselbe Richtung, aber unterschiedlich weit.' : k === 'seiten' ? 'Eine Stimme bleibt liegen, die andere bewegt sich.' : 'Die Stimmen bewegen sich in entgegengesetzte Richtungen.'}`,
      category: k };
  }
};
