// Harmonische Analyse und Progressionslabor (Roadmap Etappe 3): Akkordsymbole lesen, in einer Tonart deuten,
// Schlüsse erkennen, Stimmen führen. Getestet in tests/analysis.test.ts gegen alle gespeicherten Progressionen.
import { type Note, allSpelledNotes, nameDe, nameIntl, pc, mod, transpose, spell, letterIndex, NATURAL_PC, intervalSemitones, parseIntervalId } from './core.ts';
import { CHORDS, SCALES } from './catalog.ts';
import { allKeys, diatonicChords, functionFor, romanFor, type KeyDef } from './keys.ts';

export type Naming = 'de' | 'intl';
const KEYS = allKeys();

const BY_DE = new Map(allSpelledNotes().map((n) => [nameDe(n), n]));
const BY_INTL = new Map(allSpelledNotes().map((n) => [nameIntl(n), n]));

/** Symbole aller Akkordtypen, längste zuerst (damit „m7♭5" vor „m7" passt). Schreibvarianten aus `alt`. */
const SYMBOLS: [string, string][] = CHORDS.flatMap((c) => [c.symbol, ...c.alt.split(',').filter(Boolean)].map((s) => [s, c.id] as [string, string]))
  .concat([['M7', 'maj7'], ['Δ', 'maj7'], ['Δ7', 'maj7'], ['ø', 'm7b5'], ['ø7', 'm7b5'], ['dim7', 'dim7'], ['o7', 'dim7'], ['o', 'dim'], ['mb5', 'dim'], ['m7b5', 'm7b5'], ['-7', 'm7'], ['min7', 'm7'], ['7b9', '7b9'], ['7#9', '7s9'], ['7#11', '7s11'], ['maj7#11', 'maj7s11'], ['7b5', '7b5'], ['7#5', 'aug7'], ['+7', 'aug7']])
  .sort((a, b) => b[0].length - a[0].length);
const norm = (s: string) => s.replace(/♭/g, 'b').replace(/♯/g, '#').replace(/°/g, 'o').trim();

export interface ParsedChord { root: Note; chordId: string; bass?: Note; text: string }

/** Liest ein Akkordsymbol: deutsch (Fis7, B, Hm7, Esmaj7) oder international (F#7, Bb, Bm7). Basston nach „/" wird gelesen. */
export function parseChordSymbol(text: string, naming: Naming = 'de'): ParsedChord | null {
  const raw = norm(text);
  // „6/9“ ist ein Symbol, kein Basston
  const slash = raw.search(/\/(?=[A-H])/);
  const main = slash >= 0 ? raw.slice(0, slash) : raw;
  const bassTxt = slash >= 0 ? raw.slice(slash + 1) : '';
  const map = naming === 'de' ? BY_DE : BY_INTL;
  const conv = (t: string) => (naming === 'de' ? t : t.replace(/#/g, '♯').replace(/(?<=^[A-G]♯*)b/g, '♭'));
  let root: Note | undefined, chordId: string | undefined;
  // Längster Tonname zuerst, der zusammen mit dem Rest ein bekanntes Symbol ergibt („Esus4" = E + sus4, „Es7" = Es + 7)
  for (let len = Math.min(5, main.length); len >= 1 && !chordId; len--) {
    const r = map.get(conv(main.slice(0, len))) ?? map.get(main.slice(0, len));
    if (!r) continue;
    const rest = main.slice(len);
    let id: string | undefined;
    if (rest === '') id = 'maj';
    else for (const [sym, cid] of SYMBOLS) if (norm(sym) === rest) { id = cid; break; }
    if (id) { root = r; chordId = id; }
  }
  if (!root || !chordId) return null;
  let bass: Note | undefined;
  if (bassTxt) {
    const b = parseChordSymbol(bassTxt, naming);
    if (!b || b.chordId !== 'maj') return null;
    bass = b.root;
  }
  return { root, chordId, bass, text };
}

export function chordSymbol(root: Note, chordId: string, naming: Naming = 'de'): string {
  const n = naming === 'de' ? nameDe(root) : nameIntl(root).replace(/#/g, '♯').replace(/(?<=^[A-G])b/, '♭');
  return n + (CHORDS.find((c) => c.id === chordId)?.symbol ?? '');
}

export type AnalysisKind = 'diatonic' | 'secondary' | 'borrowed' | 'neapolitan' | 'tritone' | 'chromatic';
export interface ChordAnalysis { roman: string; fn: string | null; kind: AnalysisKind; note: string; degree: number; alt: number }

const scaleOf = (k: KeyDef) => spell(k.tonic, SCALES.find((s) => s.id === (k.mode === 'major' ? 'major' : 'natural_minor'))!.formula);
const sameNote = (a: Note, b: Note) => a.letter === b.letter && a.accidental === b.accidental;

/** Stufe und Alteration eines Grundtons relativ zur Tonleiter der Tonart (z. B. B in C-Dur → 7, −1). */
function degreeOf(k: KeyDef, root: Note): { degree: number; alt: number } {
  const degree = mod(letterIndex(root.letter) - letterIndex(k.tonic.letter), 7) + 1;
  const target = scaleOf(k)[degree - 1];
  let alt = mod(pc(root) - pc(target), 12);
  if (alt > 6) alt -= 12;
  return { degree, alt };
}
const prefix = (alt: number) => (alt < 0 ? '♭'.repeat(-alt) : '♯'.repeat(alt));

export function analyzeChord(k: KeyDef, root: Note, chordId: string): ChordAnalysis {
  const { degree, alt } = degreeOf(k, root);
  const base = (id: string) => (['maj', 'min', 'dim', 'aug', 'maj7', '7', 'm7', 'm7b5', 'dim7', 'mmaj7', 'maj7s5'].includes(id) ? id : null);
  // 1. leitereigen (Moll: natürlich, harmonisch, melodisch)
  const dia = diatonicChords(k).find((d) => sameNote(d.root, root) && d.chordType === chordId);
  if (dia) return { roman: dia.roman, fn: dia.fn, kind: 'diatonic', note: k.mode === 'minor' && dia.scale !== 'natural_minor' ? `leitereigen in ${SCALES.find((s) => s.id === dia.scale)!.name_de}` : 'leitereigen', degree, alt: 0 };
  // Erweiterte Typen (sus, 6, add9, 9 …) über einem leitereigenen Grundton: Stufe mit Typ
  if (alt === 0 && !base(chordId)) {
    const triad = diatonicChords(k).find((d) => sameNote(d.root, root) && d.size === 3);
    return { roman: romanFor(degree, chordId), fn: triad?.fn ?? null, kind: 'diatonic', note: 'leitereigener Grundton, erweiterter Akkordtyp', degree, alt };
  }
  const pcR = pc(root), tonicPc = pc(k.tonic);
  // 2. Neapolitaner und Tritonusvertretung (♭II)
  if (mod(pcR - tonicPc, 12) === 1 && degree === 2) {
    if (chordId === 'maj') return { roman: '♭II', fn: 'sn', kind: 'neapolitan', note: 'Neapolitaner (meist als Sextakkord N6)', degree, alt };
    if (chordId === '7') return { roman: '♭II7', fn: 'D', kind: 'tritone', note: 'Tritonusvertretung der Dominante (subV7): gleicher Tritonus wie V7', degree, alt };
  }
  // 3. Tonika als Dominantseptakkord (Blues): I7, auch als V7/IV deutbar
  if (alt === 0 && degree === 1 && chordId === '7' && k.mode === 'major') return { roman: 'I7', fn: 'T', kind: 'chromatic', note: 'Tonika mit kleiner Septime (Blues); auch als V7/IV deutbar', degree, alt };
  // 4. Zwischendominante: Dur oder Dominantseptakkord eine Quinte über einer leitereigenen Stufe (nicht I, nicht vermindert)
  if (chordId === 'maj' || chordId === '7') {
    const scale = scaleOf(k);
    for (let d = 2; d <= 7; d++) {
      const target = diatonicChords(k).find((x) => x.size === 3 && x.degree === d && x.scale === (k.mode === 'major' ? 'major' : 'natural_minor'))!;
      if (target.chordType === 'dim') continue;
      if (mod(pc(scale[d - 1]) + 7, 12) === pcR) {
        const v = chordId === '7' ? 'V7' : 'V';
        return { roman: `${v}/${target.roman}`, fn: '(D)', kind: 'secondary', note: `Zwischendominante zu ${target.roman}`, degree, alt };
      }
    }
  }
  // 5. Entlehnung aus der Varianttonart
  const variant = KEYS.find((x) => x.id === k.variant);
  if (variant) {
    const vd = diatonicChords(variant).find((d) => sameNote(d.root, root) && d.chordType === chordId && d.scale !== 'melodic_minor');
    if (vd) {
      const roman = prefix(alt) + romanFor(degree, chordId);
      return { roman, fn: functionFor(variant.mode, vd.degree, chordId), kind: 'borrowed', note: `entlehnt aus ${variant.name_de}`, degree, alt };
    }
  }
  return { roman: prefix(alt) + romanFor(degree, chordId), fn: null, kind: 'chromatic', note: 'leiterfremd', degree, alt };
}

export interface Cadence { at: number; name: string }

/** Schlüsse an Phrasenenden: hier zwischen jedem Paar und am Ende (Ganz-, Plagal-, Trug-, Halbschluss, phrygischer Schluss). */
export function findCadences(analysis: ChordAnalysis[], mode: 'major' | 'minor'): Cadence[] {
  const out: Cadence[] = [];
  const isDom = (a: ChordAnalysis) => a.degree === 5 && a.alt === 0 && /^V7?$/.test(a.roman);
  const isTonic = (a: ChordAnalysis) => a.degree === 1 && a.alt === 0 && (a.fn === 'T' || a.fn === 't');
  for (let i = 1; i < analysis.length; i++) {
    const a = analysis[i - 1], b = analysis[i];
    if (isDom(a) && isTonic(b)) out.push({ at: i, name: 'Ganzschluss (authentische Kadenz)' });
    else if (a.degree === 4 && a.alt === 0 && (a.fn === 'S' || a.fn === 's') && isTonic(b)) out.push({ at: i, name: 'Plagalschluss' });
    else if (isDom(a) && b.degree === 6 && b.alt === 0) out.push({ at: i, name: 'Trugschluss' });
    else if (mode === 'minor' && a.degree === 4 && a.fn === 's' && isDom(b) && i === analysis.length - 1) out.push({ at: i, name: 'phrygischer Halbschluss (wenn iv in der ersten Umkehrung steht)' });
  }
  const last = analysis[analysis.length - 1];
  if (last && isDom(last) && !out.some((c) => c.at === analysis.length - 1)) out.push({ at: analysis.length - 1, name: 'Halbschluss' });
  return out;
}

/** Ersetzungen für einen Akkord in einer Tonart: Parallelen gleicher Funktion, Tritonusvertretung, Zwischendominante davor. */
export function substitutions(k: KeyDef, root: Note, chordId: string): { root: Note; chordId: string; why: string }[] {
  const a = analyzeChord(k, root, chordId);
  const out: { root: Note; chordId: string; why: string }[] = [];
  const tri = diatonicChords(k).filter((d) => d.size === 3 && d.scale === (k.mode === 'major' ? 'major' : 'natural_minor'));
  const group = (fn: string | null) => (fn ? fn.replace(/[pPg]$/, '').replace('Dv', 'D').toUpperCase() : null);
  if (a.kind === 'diatonic' && a.fn) {
    for (const d of tri) if (d.degree !== a.degree && d.fn && group(d.fn) === group(a.fn) && d.fn !== 'Dp') out.push({ root: d.root, chordId: d.chordType, why: `gleiche Funktionsgruppe (${d.fn} statt ${a.fn})` });
  }
  if ((chordId === '7' || chordId === 'maj') && a.degree === 5 && a.alt === 0) {
    out.push({ root: transpose(root, 'd5'), chordId: '7', why: 'Tritonusvertretung: gleiche Terz und Septime, Bass einen Halbton über dem Ziel' });
  }
  if (a.degree !== 5 || a.alt !== 0) {
    const dom = transpose(root, 'P5');
    if (Math.abs(dom.accidental) <= 1 && chordId !== 'dim') out.push({ root: dom, chordId: '7', why: `Zwischendominante davor setzen (V7/${a.roman})` });
  }
  return out;
}

/** Klingende Töne eines Akkords: Bass + drei Oberstimmen, möglichst nah an den vorherigen Oberstimmen (Stimmführung). */
export function voiceChord(root: Note, chordId: string, prev: number[] | null, bass?: Note): number[] {
  const c = CHORDS.find((x) => x.id === chordId)!;
  const rp = pc(root);
  const pcs = c.tones.map((t) => mod(rp + intervalSemitones(parseIntervalId(t.iv)), 12));
  const required = c.tones.filter((t) => !t.omissible && t.role !== 'fifth').map((t) => mod(rp + intervalSemitones(parseIntervalId(t.iv)), 12));
  const bassPc = bass ? pc(bass) : rp;
  const bassCands = [];
  for (let m = 40; m <= 55; m++) if (mod(m, 12) === bassPc) bassCands.push(m);
  const bassMidi = prev ? bassCands.reduce((a, b) => (Math.abs(b - prev[0]) < Math.abs(a - prev[0]) ? b : a)) : bassCands[bassCands.length - 1] > 50 ? bassCands[0] : bassCands[bassCands.length - 1];
  const cands: number[] = [];
  for (let m = 55; m <= 77; m++) if (pcs.includes(mod(m, 12))) cands.push(m);
  const ref = prev ? prev.slice(1) : [60, 64, 67];
  let best: number[] | null = null, bestCost = Infinity;
  for (let i = 0; i < cands.length; i++) for (let j = i + 1; j < cands.length; j++) for (let l = j + 1; l < cands.length; l++) {
    const v = [cands[i], cands[j], cands[l]];
    if (v[2] - v[0] > 12) continue;
    const have = new Set(v.map((x) => mod(x, 12)));
    const need = pcs.length <= 3 ? pcs : required.length >= 3 ? required.slice(0, 3) : pcs.filter((p) => p !== mod(rp + 7, 12));
    if (!need.every((p) => have.has(p) || (p === rp && bassPc === rp && need.length > 3))) continue;
    const cost = v.reduce((a, x, n) => a + Math.abs(x - ref[n]), 0);
    if (cost < bestCost) { bestCost = cost; best = v; }
  }
  return [bassMidi, ...(best ?? [rp + 60, rp + 64, rp + 67])];
}

export { KEYS as ANALYSIS_KEYS, NATURAL_PC };
