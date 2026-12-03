// Gehör, Stufe III: Umkehrungen hören (gh.akk.umkehrung.drei, gh.akk.umkehrung.sept).
// Der Basston bestimmt die Umkehrung; die Oberstimmen liegen in enger Lage eine Oktave darüber.
import { CHORDS, SCALES } from '../../../../db/src/music/catalog.ts';
import { pc, spell, transpose, type Note } from '../../../../db/src/music/core.ts';
import { allKeys } from '../../../../db/src/music/keys.ts';
import type { Generator, Sound } from '../types.ts';
import { rng, type Rng } from '../rng.ts';
import { semitonesOf, chordName, noteLabel } from '../names.ts';
import { arr } from './common.ts';
import { timbre, cadence } from './ear.ts';
import { cadencePhrase, chordEvents, ROOT_DEG } from './ear2.ts';

export const INVERSION_LABELS: Record<number, string[]> = {
  3: ['Grundstellung', '1. Umkehrung (Sextakkord)', '2. Umkehrung (Quartsextakkord)'],
  4: ['Grundstellung (Septakkord)', '1. Umkehrung (Quintsextakkord)', '2. Umkehrung (Terzquartakkord)', '3. Umkehrung (Sekundakkord)'],
};
const BASS_TONE = ['Grundton', 'Terz', 'Quinte', 'Septime'];

/** MIDI-Töne: Bass = Akkordton Nr. inv, darüber alle Akkordtöne in enger Lage, beginnend eine Oktave über dem Bass. */
export function inversionVoicing(steps: number[], inv: number, bassMidi: number): number[] {
  const rot = steps.slice(inv).concat(steps.slice(0, inv).map((s) => s + 12));
  const upper: number[] = [];
  let prev = bassMidi + 11;
  for (const s of rot) {
    let m = bassMidi + (s - steps[inv]);
    while (m <= prev) m += 12;
    upper.push(m);
    prev = m;
  }
  return [bassMidi, ...upper];
}

export const ear_inversion: Generator = (params, seed) => {
  const r = rng(seed);
  const types = arr<string>(params.chordTypes, ['maj', 'min']);
  const t = r.pick(types);
  const c = CHORDS.find((x) => x.id === t)!;
  const steps = c.tones.map((x) => semitonesOf(x.iv) % 12);
  const n = steps.length;
  const labels = INVERSION_LABELS[n];
  const inv = r.int(0, n - 1);
  const rootPc = r.int(0, 11);
  const tb = timbre(r, params.timbres);
  // Basston zwischen E2 und Es3 (klingend), damit er unter den Oberstimmen deutlich bleibt.
  const bassFor = (i: number) => { let b = 40 + ((rootPc + steps[i] - 40) % 12 + 12) % 12; if (b > 51) b -= 12; return b; };
  const soundFor = (i: number): Sound => {
    const midis = inversionVoicing(steps, i, bassFor(i));
    return { timbre: tb, bpm: 80, events: [{ midi: midis, at: 0, dur: 3, arpeggio: tb === 'guitar' }] };
  };
  const compare = Object.fromEntries(labels.map((_, i) => [String(i), soundFor(i)]));
  return { generator: 'ear_inversion', seed,
    prompt: { kind: 'audio', text: `Ein ${chordName(t)} erklingt. Höre auf den tiefsten Ton: In welcher Stellung steht der Akkord?`, sound: compare[String(inv)] },
    answer: { kind: 'choice', options: labels, correct: inv },
    explanation: `${labels[inv]}: ${BASS_TONE[inv]} im Bass. Tipp: den tiefsten Ton summen und prüfen, ob er der Grundton des Akkords ist.`,
    category: String(inv), optionCategories: labels.map((_, i) => String(i)), compare };
};

// ---------------------------------------------------------------------------
// Chromatische Stufen (gh.stufen.chromatisch): nach der Dur-Kadenz erklingt ein Ton, auch leiterfremd.

export const CHROMATIC_DEGREES: { label: string; st: number; hint: string }[] = [
  { label: '1', st: 0, hint: 'Grundton, Ruhepunkt.' },
  { label: '♭2', st: 1, hint: 'Einen Halbton über dem Grundton; dunkel, phrygische Farbe, drängt zur 1.' },
  { label: '2', st: 2, hint: 'Leitereigen; Durchgang zwischen 1 und 3.' },
  { label: '♭3', st: 3, hint: 'Die Mollterz im Dur-Zusammenhang; Blues- und Moll-Farbe.' },
  { label: '3', st: 4, hint: 'Leitereigen; Durterz, hell.' },
  { label: '4', st: 5, hint: 'Leitereigen; neigt zur 3.' },
  { label: '♯4', st: 6, hint: 'Tritonus über dem Grundton; lydische Farbe, strebt zur 5 (Leitton zur Dominante).' },
  { label: '5', st: 7, hint: 'Leitereigen; Quinte, stabil.' },
  { label: '♭6', st: 8, hint: 'Aus Moll entlehnt; weich-dunkel, neigt zur 5.' },
  { label: '6', st: 9, hint: 'Leitereigen; große Sexte.' },
  { label: '♭7', st: 10, hint: 'Mixolydische Farbe; Septime von I7 (Zwischendominante zur IV), neigt zur 6.' },
  { label: '7', st: 11, hint: 'Leitton; strebt zur 1.' },
];

export const ear_chromatic_degree: Generator = (params, seed) => {
  const r = rng(seed);
  const chromaticShare = Number(params.chromaticShare ?? 0.5);
  const chromatic = CHROMATIC_DEGREES.filter((d) => d.label.length > 1);
  const diatonic = CHROMATIC_DEGREES.filter((d) => d.label.length === 1);
  const d = r.next() < chromaticShare ? r.pick(chromatic) : r.pick(diatonic);
  const tonic = r.int(55, 66);
  const tb = timbre(r, params.timbres);
  const target: Sound = { timbre: tb, bpm: 80, events: [{ midi: [tonic + d.st], at: 0, dur: 2 }] };
  const compare = Object.fromEntries(CHROMATIC_DEGREES.map((x) => [x.label, { timbre: tb, bpm: 80, events: [{ midi: [tonic + x.st], at: 0, dur: 2 }] } as Sound]));
  return { generator: 'ear_chromatic_degree', seed,
    prompt: { kind: 'audio', text: 'Nach der Dur-Kadenz erklingt ein Ton, leitereigen oder chromatisch. Welche Stufe ist es?', sound: target, context: cadence(tonic, tb) },
    answer: { kind: 'choice', options: CHROMATIC_DEGREES.map((x) => x.label), correct: CHROMATIC_DEGREES.indexOf(d) },
    explanation: `Stufe ${d.label}. ${d.hint} Tipp: den Ton zur nächsten leitereigenen Stufe auflösen und prüfen, ob es ein Halbtonschritt ist.`,
    category: 'chr' + d.st, optionCategories: CHROMATIC_DEGREES.map((x) => 'chr' + x.st), compare };
};

// ---------------------------------------------------------------------------
// Phrasen und Kadenzpunkte (gh.form.abschnitte): vier Phrasen zu je vier Takten; jede endet mit
// Halbschluss oder Ganzschluss, die letzte immer mit Ganzschluss.

export const ear_phrase_cadences: Generator = (params, seed) => {
  const r = rng(seed);
  const phrases = Number(params.phrases ?? 4);
  const tonic = r.int(57, 66);
  const tb = timbre(r, params.timbres);
  const ends: ('Halbschluss' | 'Ganzschluss')[] = [];
  for (let i = 0; i < phrases - 1; i++) ends.push(r.next() < 0.5 ? 'Halbschluss' : 'Ganzschluss');
  ends.push('Ganzschluss');
  const events: Sound['events'] = [];
  const all: string[][] = [];
  ends.forEach((e, p) => {
    const chords = cadencePhrase(e === 'Halbschluss' ? 'halbschluss' : 'ganzschluss', r);
    all.push(chords);
    // Ein Akkord pro Takt (2 Schläge); der Schlussakkord jeder Phrase klingt länger, danach eine kurze Pause.
    chordEvents(tonic, chords.map((rn) => ({ rn, bass: ROOT_DEG[rn] }))).forEach((ev) => events.push({ ...ev, at: ev.at + p * 9.5 }));
  });
  return { generator: 'ear_phrase_cadences', seed,
    prompt: { kind: 'audio', text: `${phrases} Phrasen zu je vier Takten erklingen. Wie endet jede Phrase?`, sound: { timbre: tb, bpm: 80, events } },
    answer: { kind: 'sequence', options: ['Halbschluss', 'Ganzschluss'], expected: ends },
    explanation: `${all.map((c, i) => `Phrase ${i + 1}: ${c.join(' – ')} (${ends[i]})`).join('; ')}. Ein Halbschluss endet offen auf V, ein Ganzschluss geschlossen mit V – I.`,
    category: ends.join('-') };
};

// ---------------------------------------------------------------------------
// Langes Melodiediktat (gh.diktat.melodie.lang): vier Takte Viertel, Schluss als Halbe auf dem Grundton,
// Sprünge bis zur Sexte und mindestens ein chromatischer Durchgang (♯4 zwischen 4 und 5 oder ♭7 zwischen 8 und 6).

const MAJ = [0, 2, 4, 5, 7, 9, 11];
type Tok = { midiOff: number; deg: string; chrom?: 'sharp4' | 'flat7' };

function longWalk(r: Rng, n: number, maxLeap: number): Tok[] {
  const diat = (d: number): Tok => ({ midiOff: Math.floor(d / 7) * 12 + MAJ[((d % 7) + 7) % 7], deg: String(((d % 7) + 7) % 7 + 1) });
  const out: Tok[] = [];
  let d = r.pick([0, 2, 4]);
  out.push(diat(d));
  let chrom = 0;
  let lastMove = 0;
  while (out.length < n - 2) {
    const room = n - 2 - out.length;
    // Chromatischer Durchgang, wenn möglich: 4 → ♯4 → 5 aufwärts, 8 → ♭7 → 6 abwärts.
    if (chrom < 2 && room >= 2 && r.next() < 0.45) {
      if (((d % 7) + 7) % 7 === 3 && d + 1 <= 9) { out.push({ midiOff: diat(d).midiOff + 1, deg: '♯4', chrom: 'sharp4' }); d += 1; out.push(diat(d)); chrom++; lastMove = 1; continue; }
      if (((d % 7) + 7) % 7 === 0 && d - 2 >= -3) { out.push({ midiOff: diat(d).midiOff - 2, deg: '♭7', chrom: 'flat7' }); d -= 2; out.push(diat(d)); chrom++; lastMove = -1; continue; }
    }
    // Nach einem Sprung (größer als eine Terz) folgt ein Schritt in Gegenrichtung.
    const moves = Math.abs(lastMove) > 2 ? [-Math.sign(lastMove)] : [-1, 1, -1, 1, -2, 2, -3, 3, -4, 4, -5, 5].filter((m) => Math.abs(m) <= maxLeap);
    const ok = moves.filter((m) => d + m >= -3 && d + m <= 9);
    const m = r.pick(ok.length ? ok : [d > 3 ? -1 : 1]);
    d += m; lastMove = m;
    out.push(diat(d));
  }
  // Schluss schrittweise auf den Grundton (oder seine Oktave)
  const final = d >= 4 ? 7 : 0;
  const pen = Math.abs(d - (final + 1)) <= Math.abs(d - (final - 1)) ? final + 1 : final - 1;
  out.push(diat(pen), diat(final));
  return out;
}

export const ear_melody_dictation_long: Generator = (params, seed, ctx) => {
  const r = rng(seed);
  const maxFifths = Number(params.maxFifths ?? 3);
  const bars = Number(params.bars ?? 4);
  const n = bars * 4 - 1;
  const k = r.pick(allKeys().filter((x) => x.mode === 'major' && Math.abs(x.fifths) <= maxFifths));
  const scale = spell(k.tonic, SCALES.find((x) => x.id === 'major')!.formula);
  const sharp4 = transpose(k.tonic, 'A4');
  const flat7 = transpose(k.tonic, 'm7');
  const tonic = 60 + pc(k.tonic) - (pc(k.tonic) > 6 ? 12 : 0);
  let toks = longWalk(r, n, Number(params.maxLeap ?? 5));
  for (let i = 0; i < 50 && !toks.some((t) => t.chrom); i++) toks = longWalk(r, n, Number(params.maxLeap ?? 5));
  const noteOf = (t: Tok): Note => t.chrom === 'sharp4' ? sharp4 : t.chrom === 'flat7' ? flat7 : scale[Number(t.deg) - 1];
  const names = toks.map((t) => noteLabel(noteOf(t), ctx.naming));
  const midis = toks.map((t) => tonic + t.midiOff);
  const sound: Sound = { timbre: timbre(r, params.timbres), bpm: 84, events: midis.map((m, i) => ({ midi: [m], at: i, dur: i === n - 1 ? 2 : 0.95 })) };
  const context: Sound = { timbre: sound.timbre, bpm: 84, events: chordEvents(tonic, ['I', 'IV', 'V', 'I'].map((rn) => ({ rn, bass: ROOT_DEG[rn] })), 1) };
  const options = [...scale, sharp4, flat7].map((x) => noteLabel(x, ctx.naming));
  const key = `${noteLabel(k.tonic, ctx.naming)}-Dur`;
  return { generator: 'ear_melody_dictation_long', seed,
    prompt: { kind: 'audio', text: `${key}. Nach der Kadenz erklingt eine Melodie aus ${bars} Takten (${n} Töne): Viertel, am Schluss eine Halbe. Sie enthält Sprünge und mindestens einen leiterfremden Ton. Der erste Ton ist ${names[0]}. Notiere die Tonnamen der Reihe nach.`, sound, context },
    answer: { kind: 'sequence', options, expected: names },
    explanation: `${names.join(' – ')} (Stufen ${toks.map((t) => t.deg).join(' ')}). Tipp: Takt für Takt arbeiten; leiterfremde Töne sind hier chromatische Durchgänge zwischen zwei Nachbarstufen.`,
    category: 'melodie.lang' };
};
