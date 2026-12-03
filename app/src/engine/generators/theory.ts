// Theorie-Generatoren: Intervalle, Tonleitern, Tonarten, Akkorde, Stufen, Zwischendominanten.
import { intervalSemitones, parseIntervalId, spell, transpose, type Note } from '../../../../db/src/music/core.ts';
import { SCALES, CHORDS } from '../../../../db/src/music/catalog.ts';
import { allKeys, diatonicChords, type KeyDef } from '../../../../db/src/music/keys.ts';
import type { Generator, Item } from '../types.ts';
import { rng } from '../rng.ts';
import { noteLabel, chordLabel, chordName, intervalLabel, semitonesOf } from '../names.ts';
import { ROOTS_MAX1, choiceOptions, arr, notationPitch } from './common.ts';

function validInterval(id: string): boolean {
  const m = /^([dmMPA])(\d+)$/.exec(id);
  if (!m) return false;
  const g = Number(m[2]);
  const perfect = [1, 4, 5].includes(((g - 1) % 7) + 1);
  return perfect ? ['d', 'P', 'A'].includes(m[1]) : ['d', 'm', 'M', 'A'].includes(m[1]);
}

const MAJOR_KEYS = () => allKeys().filter((k) => k.mode === 'major');
const keyName = (k: KeyDef, naming: 'de' | 'intl') => naming === 'de' ? k.name_de : k.name_intl;

/** Akkordtöne mit höchstens zwei Vorzeichen (Doppel-b/-kreuz erlaubt, z. B. Heses in C°7). */
function spellChord(root: Note, chordType: string): Note[] {
  const c = CHORDS.find((x) => x.id === chordType)!;
  return spell(root, c.tones.map((t) => t.iv));
}
const playable = (ns: Note[]) => ns.every((n) => Math.abs(n.accidental) <= 2);

export const interval_semitones: Generator = (params, seed) => {
  const r = rng(seed);
  const ivs = arr<string>(params.intervals, ['P1', 'm2', 'M2', 'm3', 'M3', 'P4', 'A4', 'P5', 'm6', 'M6', 'm7', 'M7', 'P8']);
  const dir = r.pick(arr<string>(params.directions, ['name>semitones']));
  const iv = r.pick(ivs);
  const st = semitonesOf(iv);
  const why = `${intervalLabel(iv)}: ${st} ${st === 1 ? 'Halbton' : 'Halbtöne'}.`;
  if (dir === 'name>semitones') {
    const near = [st - 2, st - 1, st + 1, st + 2, st + 3].filter((x) => x >= 0 && x <= 12).map(String);
    return { generator: 'interval_semitones', seed, prompt: { kind: 'text', text: `Wie viele Halbtöne umfasst die ${intervalLabel(iv)}?` },
      answer: { kind: 'choice', ...choiceOptions(r, String(st), near) }, explanation: why, category: iv };
  }
  // Halbtöne → Name: gleich große Intervalle (übermäßige Quarte / verminderte Quinte) nicht als Falschantwort anbieten
  const others = ivs.filter((x) => semitonesOf(x) !== st);
  const opts = choiceOptions(r, intervalLabel(iv), others.map(intervalLabel));
  const same = ivs.filter((x) => semitonesOf(x) === st && x !== iv).map(intervalLabel);
  return { generator: 'interval_semitones', seed, prompt: { kind: 'text', text: `Welches Intervall umfasst ${st} ${st === 1 ? 'Halbton' : 'Halbtöne'}?` },
    answer: { kind: 'choice', ...opts }, explanation: why + (same.length ? ` Gleich groß, aber anders geschrieben: ${same.join(', ')}.` : ''), category: iv };
};

export const interval_identify_staff: Generator = (params, seed, ctx) => {
  const r = rng(seed);
  const maxG = Number(params.maxGeneric ?? 8);
  const qualities = params.includeAugDim ? ['d', 'm', 'M', 'P', 'A'] : ['m', 'M', 'P'];
  for (let tries = 0; ; tries++) {
    const g = r.int(1, maxG);
    const perfect = [1, 4, 5, 8].includes(g);
    const q = r.pick(qualities.filter((x) => (perfect ? ['d', 'P', 'A'] : ['d', 'm', 'M', 'A']).includes(x)));
    if (g === 1 && q === 'd') continue;
    const iv = `${q}${g}`;
    const lower = r.pick(params.accidentals ? ROOTS_MAX1 : ROOTS_MAX1.filter((n) => n.accidental === 0));
    let upper: Note;
    try { upper = transpose(lower, iv); } catch { continue; } // z. B. Fes + verminderte Sexte: nicht darstellbar
    if (Math.abs(upper.accidental) > (params.accidentals ? 1 : 0) && tries < 200) continue;
    const oct = 4;
    const upperOct = oct + Math.floor((['C', 'D', 'E', 'F', 'G', 'A', 'B'].indexOf(lower.letter) + g - 1) / 7);
    const notation = `[${notationPitch(lower, oct)} ${notationPitch(upper, upperOct)}]/1 |`;
    const label = intervalLabel(iv);
    // Ablenker: gleiche Größe mit anderer Qualität, Nachbargrößen
    const all = ['d', 'm', 'M', 'P', 'A'].flatMap((qq) => [g - 1, g, g + 1].map((gg) => `${qq}${gg}`))
      .filter((x) => validInterval(x) && x !== iv && Number(x.slice(1)) >= 1 && Number(x.slice(1)) <= 8 && x !== 'd1');
    const opts = choiceOptions(r, label, all.map(intervalLabel), 5);
    const st = intervalSemitones(parseIntervalId(iv));
    return { generator: 'interval_identify_staff', seed,
      prompt: { kind: 'staff', text: 'Welches Intervall erklingt zwischen den beiden Noten?', notation, harmonic: true },
      answer: { kind: 'choice', ...opts },
      explanation: `${noteLabel(lower, ctx.naming)} – ${noteLabel(upper, ctx.naming)}: die Notennamen umfassen ${g} Stufen, der Abstand beträgt ${st} Halbtöne, also ${label}.`,
      category: iv };
  }
};

export const scale_spell: Generator = (params, seed, ctx) => {
  const r = rng(seed);
  const type = r.pick(arr<string>(params.scaleTypes, ['major']));
  const sc = SCALES.find((s) => s.id === type)!;
  const maxF = Number(params.maxFifths ?? 7);
  const keys = (type === 'major' ? MAJOR_KEYS() : allKeys().filter((k) => k.mode === 'minor')).filter((k) => Math.abs(k.fifths) <= maxF);
  let k = r.pick(keys);
  let notes = spell(k.tonic, sc.formula);
  // Modi und andere Skalen: Grundtöne vermeiden, die Doppelvorzeichen ergeben
  for (let i = 0; i < 50 && notes.some((n) => Math.abs(n.accidental) > 1); i++) { k = r.pick(keys); notes = spell(k.tonic, sc.formula); }
  const sigNote = type === 'major' || type === 'natural_minor'
    ? `Vorzeichen: ${k.signature.length ? k.signature.length + (k.fifths > 0 ? ' ♯' : ' ♭') : 'keine'}. ` : '';
  return { generator: 'scale_spell', seed,
    prompt: { kind: 'text', text: `Schreibe die Töne von ${noteLabel(k.tonic, ctx.naming)} ${sc.name_de.replace(/ \(.*\)$/, '')} aufwärts.` },
    answer: { kind: 'notes', expected: notes, ordered: true },
    explanation: `Jeder Stammbuchstabe kommt einmal vor. ${sigNote}${notes.map((n) => noteLabel(n, ctx.naming)).join(' ')}.`,
    category: type };
};

const DEGREE_NAMES = ['Tonika', 'Supertonika', 'Mediante', 'Subdominante', 'Dominante', 'Submediante (Tonikaparallele)', 'Leitton'];

export const scale_structure: Generator = (params, seed) => {
  const r = rng(seed);
  const ask = r.pick(arr<string>(params.ask, ['step_pattern']));
  if (ask === 'step_pattern') {
    const correct = 'G G H G G G H';
    const wrong = ['G H G G H G G', 'G G G H G G H', 'G H G G G H G', 'H G G G H G G', 'G G H G G H G'];
    return { generator: 'scale_structure', seed, prompt: { kind: 'text', text: 'Welche Schrittfolge hat die Dur-Tonleiter? (G = Ganzton, H = Halbton)' },
      answer: { kind: 'choice', ...choiceOptions(r, correct, wrong) },
      explanation: 'Dur: Ganzton, Ganzton, Halbton, Ganzton, Ganzton, Ganzton, Halbton. Die Halbtöne liegen zwischen 3.–4. und 7.–8. Stufe.', category: 'step_pattern' };
  }
  if (ask === 'semitone_positions') {
    return { generator: 'scale_structure', seed, prompt: { kind: 'text', text: 'Zwischen welchen Stufen liegen in Dur die Halbtonschritte?' },
      answer: { kind: 'choice', ...choiceOptions(r, '3–4 und 7–8', ['2–3 und 5–6', '3–4 und 6–7', '2–3 und 7–8', '4–5 und 7–8']) },
      explanation: 'In C-Dur: E–F (3–4) und H–C (7–8).', category: 'semitones' };
  }
  const d = r.int(1, 7);
  return { generator: 'scale_structure', seed, prompt: { kind: 'text', text: `Wie heißt die ${d}. Stufe der Tonleiter?` },
    answer: { kind: 'choice', ...choiceOptions(r, DEGREE_NAMES[d - 1], DEGREE_NAMES) },
    explanation: `Stufen: ${DEGREE_NAMES.map((n, i) => `${i + 1} ${n}`).join(', ')}.`, category: 'degree' + d };
};

export const key_signature: Generator = (params, seed, ctx) => {
  const r = rng(seed);
  const mode = r.pick(arr<string>(params.modes, ['major'])) as 'major' | 'minor';
  const keys = allKeys().filter((k) => k.mode === mode && !k.variant);
  const k = r.pick(keys);
  const sig = (f: number) => (f === 0 ? 'keine Vorzeichen' : `${Math.abs(f)} ${f > 0 ? '♯' : '♭'}`);
  const dir = r.pick(arr<string>(params.directions, ['signature>key']));
  const why = `${keyName(k, ctx.naming)}: ${sig(k.fifths)}${k.signature.length ? ' (' + k.signature.map((id) => noteLabel({ letter: id[0] as Note['letter'], accidental: id.includes('b') ? -1 : 1 }, ctx.naming)).join(', ') + ')' : ''}.`;
  if (dir === 'signature>key') {
    return { generator: 'key_signature', seed, prompt: { kind: 'text', text: `Welche ${mode === 'major' ? 'Dur' : 'Moll'}-Tonart hat ${sig(k.fifths)}?` },
      answer: { kind: 'choice', ...choiceOptions(r, keyName(k, ctx.naming), keys.filter((x) => Math.abs(x.fifths - k.fifths) <= 3).map((x) => keyName(x, ctx.naming))) },
      explanation: why, category: k.id };
  }
  const opts = [-7, -6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7].filter((f) => Math.abs(f - k.fifths) <= 3 || f === -k.fifths).map(sig);
  return { generator: 'key_signature', seed, prompt: { kind: 'text', text: `Wie viele Vorzeichen hat ${keyName(k, ctx.naming)}?` },
    answer: { kind: 'choice', ...choiceOptions(r, sig(k.fifths), opts) }, explanation: why, category: k.id };
};

const MODE_CHAR: Record<string, string> = {
  dorian: 'Moll mit großer Sexte', phrygian: 'Moll mit kleiner Sekunde', lydian: 'Dur mit übermäßiger Quarte',
  mixolydian: 'Dur mit kleiner Septime', locrian: 'Moll mit kleiner Sekunde und verminderter Quinte',
};

export const mode_characteristic: Generator = (params, seed) => {
  const r = rng(seed);
  const modes = arr<string>(params.modes, Object.keys(MODE_CHAR));
  const m = r.pick(modes);
  const name = SCALES.find((s) => s.id === m)!.name_de;
  return { generator: 'mode_characteristic', seed, prompt: { kind: 'text', text: `Wie lässt sich ${name} als veränderte Dur- oder Moll-Tonleiter beschreiben?` },
    answer: { kind: 'choice', ...choiceOptions(r, MODE_CHAR[m], Object.values(MODE_CHAR).concat(['Dur mit kleiner Sexte', 'Moll mit übermäßiger Quarte'])) },
    explanation: `${name}: ${MODE_CHAR[m]}. ${SCALES.find((s) => s.id === m)!.description_de}`, category: m };
};

export const chord_spell: Generator = (params, seed, ctx) => {
  const r = rng(seed);
  const types = arr<string>(params.chordTypes, ['maj', 'min', 'dim', 'aug']);
  for (;;) {
    const type = r.pick(types);
    const root = r.pick(ROOTS_MAX1);
    const notes = spellChord(root, type);
    if (!playable(notes)) continue;
    const c = CHORDS.find((x) => x.id === type)!;
    return { generator: 'chord_spell', seed,
      prompt: { kind: 'text', text: `Buchstabiere ${chordLabel(root, type, ctx.naming)} (${c.name_de}) von unten nach oben.` },
      answer: { kind: 'notes', expected: notes, ordered: true },
      explanation: `${chordLabel(root, type, ctx.naming)} = ${notes.map((n) => noteLabel(n, ctx.naming)).join(' ')}: Formel ${c.tones.map((t) => t.iv.replace(/^P1$/, '1')).join(' ')}, jeder Ton auf dem nächsten Terz-Notennamen.`,
      category: type };
  }
};

const STRUCTURE: Record<string, string> = {
  maj: 'große Terz + kleine Terz', min: 'kleine Terz + große Terz', dim: 'kleine Terz + kleine Terz', aug: 'große Terz + große Terz',
  maj7: 'große Terz + kleine Terz + große Terz', '7': 'große Terz + kleine Terz + kleine Terz', m7: 'kleine Terz + große Terz + kleine Terz',
  m7b5: 'kleine Terz + kleine Terz + große Terz', dim7: 'kleine Terz + kleine Terz + kleine Terz',
};

export const chord_structure: Generator = (params, seed) => {
  const r = rng(seed);
  const types = arr<string>(params.chordTypes, ['maj', 'min', 'dim', 'aug']).filter((t) => STRUCTURE[t]);
  const t = r.pick(types);
  const size = STRUCTURE[t].split('+').length;
  const pool = Object.entries(STRUCTURE).filter(([, v]) => v.split('+').length === size).map(([, v]) => v);
  return { generator: 'chord_structure', seed, prompt: { kind: 'text', text: `Aus welchen Terzen (von unten) besteht ein ${chordName(t)}?` },
    answer: { kind: 'choice', ...choiceOptions(r, STRUCTURE[t], pool) }, explanation: `${chordName(t)}: ${STRUCTURE[t]}.`, category: t };
};

export const chord_symbol_meaning: Generator = (params, seed, ctx) => {
  const r = rng(seed);
  const types = arr<string>(params.chordTypes, ['maj', 'min', '7', 'maj7', 'm7']).filter((t) => CHORDS.some((c) => c.id === t));
  const t = r.pick(types);
  const c = CHORDS.find((x) => x.id === t)!;
  const variants = [c.symbol, ...(params.includeAltSymbols ? c.alt.split(',').map((s) => s.trim()).filter(Boolean) : [])];
  const sym = r.pick(variants);
  const root = r.pick(ROOTS_MAX1.filter((n) => n.accidental >= -1 && n.accidental <= 1));
  let shown = noteLabel(root, ctx.naming) + sym;
  let extra = '';
  if (params.slash && r.chance(0.25)) {
    const tones = spellChord(root, t);
    const bass = tones[r.int(1, tones.length - 1)];
    shown += '/' + noteLabel(bass, ctx.naming);
    extra = ` Der Schrägstrich nennt den Basston (${noteLabel(bass, ctx.naming)}); der Akkordtyp bleibt gleich.`;
  }
  return { generator: 'chord_symbol_meaning', seed, prompt: { kind: 'text', text: `Was bedeutet das Akkordsymbol ${shown}?` },
    answer: { kind: 'choice', ...choiceOptions(r, c.name_de, types.map(chordName)) },
    explanation: `„${sym || '(ohne Zusatz)'}" steht für ${c.name_de}${c.alt ? ` (Schreibweisen: ${[c.symbol || 'ohne Zusatz', ...c.alt.split(',')].join(', ')})` : ''}.${extra}`,
    category: t };
};

export const diatonic_chord_lookup: Generator = (params, seed, ctx) => {
  const r = rng(seed);
  const size = Number(params.size ?? 3) as 3 | 4;
  const k = r.pick(MAJOR_KEYS());
  const chords = diatonicChords(k).filter((c) => c.scale === 'major' && c.size === size);
  const ch = r.pick(chords);
  const label = chordLabel(ch.root, ch.chordType, ctx.naming);
  return { generator: 'diatonic_chord_lookup', seed,
    prompt: { kind: 'text', text: `Welcher Akkord steht auf der Stufe ${ch.roman} in ${keyName(k, ctx.naming)}?` },
    answer: { kind: 'chord', root: ch.root, chordType: ch.chordType, enharmonicRoot: false, display: label },
    explanation: `${keyName(k, ctx.naming)}: ${chords.map((c) => `${c.roman} = ${chordLabel(c.root, c.chordType, ctx.naming)}`).join(', ')}.`,
    category: ch.roman };
};

export const secondary_dominant: Generator = (params, seed, ctx) => {
  const r = rng(seed);
  const targets = arr<string>(params.targets, ['ii', 'iii', 'IV', 'V', 'vi']);
  const seventh = params.sevenths !== false;
  for (;;) {
    const k = r.pick(MAJOR_KEYS());
    const t = r.pick(targets);
    const deg = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'].indexOf(t.toUpperCase().replace(/[°ø7]/g, '')) + 1;
    const target = diatonicChords(k).find((c) => c.scale === 'major' && c.size === 3 && c.degree === deg)!;
    const root = transpose(target.root, 'P5');
    if (Math.abs(root.accidental) > 1) continue;
    const type = seventh ? '7' : 'maj';
    const tones = spellChord(root, type);
    if (!playable(tones)) continue;
    const label = chordLabel(root, type, ctx.naming);
    return { generator: 'secondary_dominant', seed,
      prompt: { kind: 'text', text: `Wie heißt ${seventh ? 'V7' : 'V'}/${t} in ${keyName(k, ctx.naming)}?` },
      answer: { kind: 'chord', root, chordType: type, enharmonicRoot: false, display: label },
      explanation: `Ziel ${t} = ${chordLabel(target.root, target.chordType, ctx.naming)}. Seine Dominante steht eine reine Quinte darüber: ${label} (${tones.map((n) => noteLabel(n, ctx.naming)).join(' ')}). ${tones[1] ? `Die Terz ${noteLabel(tones[1], ctx.naming)} ist der Leitton zu ${noteLabel(target.root, ctx.naming)}.` : ''}`,
      category: t };
  }
};

// --- Stufenanalyse: kurze funktionale Folge in einer Dur-Tonart, Akkordsymbole mit Basston
const NEXT: Record<string, string[]> = {
  I: ['IV', 'ii', 'vi', 'V', 'iii'], ii: ['V', 'V7', 'vii°'], iii: ['vi', 'IV'], IV: ['V', 'I', 'ii', 'V7', 'vii°'],
  V: ['I', 'vi'], V7: ['I', 'vi'], vi: ['ii', 'IV', 'V'], 'vii°': ['I'],
};
const FIG_TRIAD = ['', '6', '64'];
const FIG_SEVENTH = ['7', '65', '43', '42'];

export const roman_numeral_analysis: Generator = (params, seed, ctx) => {
  const r = rng(seed);
  const vocab = arr<string>(params.vocabulary, ['I', 'IV', 'V', 'vi']);
  const [lo, hi] = arr<number>(params.length, [4, 8]);
  const len = r.int(lo, hi);
  const k = r.pick(MAJOR_KEYS().filter((x) => Math.abs(x.fifths) <= 4));
  const dc = diatonicChords(k).filter((c) => c.scale === 'major');
  const seq: string[] = ['I'];
  while (seq.length < len) {
    const last = seq[seq.length - 1];
    const remaining = len - seq.length;
    if (remaining === 2 && vocab.includes('V7')) { seq.push(r.pick(['V7', 'V'].filter((x) => vocab.includes(x)))); continue; }
    if (remaining === 1) { seq.push('I'); break; }
    const opts = (NEXT[last] ?? ['I']).filter((x) => vocab.includes(x));
    seq.push(opts.length ? r.pick(opts) : 'I');
  }
  const chords = seq.map((rn, i) => {
    const seventh = rn.endsWith('7');
    const deg = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'].indexOf(rn.toUpperCase().replace(/[°7]/g, '')) + 1;
    const c = dc.find((x) => x.degree === deg && x.size === (seventh ? 4 : 3))!;
    const tones = spellChord(c.root, c.chordType);
    // Umkehrungen nur in der Mitte, Kadenzakkorde in Grundstellung
    const inv = params.inversions && i > 0 && i < seq.length - 2 && r.chance(0.35) ? r.int(1, seventh ? 3 : 1) : 0;
    const bass = tones[inv];
    const symbol = chordLabel(c.root, c.chordType, ctx.naming) + (inv ? '/' + noteLabel(bass, ctx.naming) : '');
    const fig = seventh ? FIG_SEVENTH[inv] : FIG_TRIAD[inv];
    const romanBase = rn.replace(/7$/, '');
    return { symbol, answer: romanBase + fig };
  });
  return { generator: 'roman_numeral_analysis', seed,
    prompt: { kind: 'text', text: `${keyName(k, ctx.naming)}: ${chords.map((c) => c.symbol).join(' – ')}. Schreibe zu jedem Akkord die Stufe mit Umkehrungsbezeichnung (z. B. I, V6, V65, IV64).` },
    answer: { kind: 'sequence', options: [], expected: chords.map((c) => c.answer), free: true },
    explanation: chords.map((c) => `${c.symbol} = ${c.answer}`).join(', ') + '. Umkehrung: Terz im Bass = 6 (Septakkord 65), Quinte = 64 (43), Septime = 42.',
    category: 'analysis' };
};

export const note_name_translate: Generator = (params, seed) => {
  const r = rng(seed);
  const include = arr<string>(params.include, ['H', 'B', 'Es', 'Fis']);
  const de = r.pick(include);
  const n = (ROOTS_MAX1.concat()).find((x) => noteLabel(x, 'de') === de) ?? ROOTS_MAX1[0];
  const intl = noteLabel(n, 'intl');
  const dir = r.pick(arr<string>(params.directions, ['de>intl']));
  if (dir === 'de>intl') {
    return { generator: 'note_name_translate', seed, prompt: { kind: 'text', text: `Wie heißt der deutsche Ton ${de} international?` },
      answer: { kind: 'text', accept: [intl, intl.replace('♯', '#').replace('♭', 'b')], display: intl },
      explanation: `${de} = ${intl}. Deutsch: H = B (international), B = B♭; -is = ♯, -es = ♭.`, category: de };
  }
  return { generator: 'note_name_translate', seed, prompt: { kind: 'text', text: `Wie heißt der internationale Ton ${intl} auf Deutsch?` },
    answer: { kind: 'text', accept: [de], display: de },
    explanation: `${intl} = ${de}. ♯ wird zu -is, ♭ zu -es (Ausnahmen: E♭ = Es, A♭ = As, B♭ = B; B = H).`, category: de };
};

export type { Item };
