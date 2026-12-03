// Akkordlabor (Curriculum Modul 10, Roadmap Etappe 3): Funktionen, Beziehungen und berechnete Griffbilder.
// Alles wird aus Katalog und Musik-Kern berechnet; tests/chordlab.test.ts prüft gegen bekannte Werte.
import { type Note, pc, mod, intervalSemitones, parseIntervalId, transpose, nameDe, allSpelledNotes, spell } from './core.ts';
import { CHORDS, type ChordDef } from './catalog.ts';
import { allKeys, diatonicChords } from './keys.ts';
import { TUNINGS, stringMidis, type TuningDef } from './guitar.ts';

const chordById = (id: string): ChordDef => {
  const c = CHORDS.find((x) => x.id === id);
  if (!c) throw new Error('Unbekannter Akkordtyp ' + id);
  return c;
};
const semis = (iv: string) => mod(intervalSemitones(parseIntervalId(iv)), 12);

/** Aufbau aus Terzen: Abstände zwischen benachbarten Akkordtönen in Halbtönen (Grundstellung, eng). */
export function stackedIntervals(chordId: string): number[] {
  const s = chordById(chordId).tones.map((t) => intervalSemitones(parseIntervalId(t.iv))).sort((a, b) => a - b);
  return s.slice(1).map((x, i) => x - s[i]);
}

export interface ChordOccurrence { key: string; keyName: string; scale: string; degree: number; roman: string; fn: string | null }

/** In welchen Tonarten kommt genau dieser Akkord (Grundton in dieser Schreibweise, Typ) leitereigen vor? */
export function chordOccurrences(root: Note, chordId: string): ChordOccurrence[] {
  const out: ChordOccurrence[] = [];
  for (const k of allKeys()) {
    for (const d of diatonicChords(k)) {
      if (d.chordType === chordId && d.root.letter === root.letter && d.root.accidental === root.accidental) {
        out.push({ key: k.id, keyName: k.name_de, scale: d.scale, degree: d.degree, roman: d.roman, fn: d.fn });
      }
    }
  }
  return out;
}

export interface ChordRelation { root: Note; chordId: string; kind: 'same' | 'plus' | 'minus' }

const RELATION_TYPES = ['maj', 'min', 'dim', 'aug', 'sus2', 'sus4', '6', 'm6', 'maj7', '7', 'm7', 'm7b5', 'dim7', 'mmaj7', 'add9', 'madd9'];

/**
 * Verwandte Akkorde über gemeinsame Töne (Tonhöhenklassen): gleiche Töne (z. B. C6 = Am7),
 * ein Ton mehr (C → Cmaj7, C7, Am7 …) oder ein Ton weniger. Nur die gängigen Typen.
 */
export function chordRelations(root: Note, chordId: string): ChordRelation[] {
  const set = new Set(chordById(chordId).tones.map((t) => mod(pc(root) + semis(t.iv), 12)));
  const roots = allSpelledNotes().filter((n) => Math.abs(n.accidental) <= 1 && !['Cb', 'Fb', 'Es', 'Bs'].includes(n.letter + (n.accidental < 0 ? 'b' : n.accidental > 0 ? 's' : '')));
  const out: ChordRelation[] = [];
  const seen = new Set<string>();
  for (const r of roots) {
    for (const id of RELATION_TYPES) {
      if (r.letter === root.letter && r.accidental === root.accidental && id === chordId) continue;
      let notes: Note[];
      try { notes = spell(r, chordById(id).tones.map((t) => t.iv)); } catch { continue; }
      if (notes.some((n) => Math.abs(n.accidental) > 2)) continue;
      const other = new Set(notes.map(pc));
      const shared = [...other].filter((x) => set.has(x)).length;
      let kind: ChordRelation['kind'] | null = null;
      if (shared === set.size && other.size === set.size) kind = 'same';
      else if (shared === set.size && other.size === set.size + 1) kind = 'plus';
      else if (shared === other.size && other.size === set.size - 1 && other.size >= 3) kind = 'minus';
      if (!kind) continue;
      // Pro Tonhöhenklasse des Grundtons nur die gebräuchlichere Schreibweise (weniger Vorzeichen in den Akkordtönen)
      const key = `${pc(r)}:${id}`;
      if (seen.has(key)) {
        const i = out.findIndex((x) => `${pc(x.root)}:${x.chordId}` === key);
        const acc = (n: Note, cid: string) => spell(n, chordById(cid).tones.map((t) => t.iv)).reduce((a, x) => a + Math.abs(x.accidental), 0);
        if (i >= 0 && acc(r, id) < acc(out[i].root, id)) out[i] = { root: r, chordId: id, kind };
        continue;
      }
      seen.add(key);
      out.push({ root: r, chordId: id, kind });
    }
  }
  const order = { same: 0, minus: 1, plus: 2 };
  return out.sort((a, b) => order[a.kind] - order[b.kind] || RELATION_TYPES.indexOf(a.chordId) - RELATION_TYPES.indexOf(b.chordId));
}

export interface ComputedVoicing {
  /** Bünde je Saite 6→1, null = nicht gespielt */
  frets: (number | null)[];
  /** niedrigster gegriffener Bund (0 = offener Griff) */
  position: number;
  fingers: number;
  barre: boolean;
}

/**
 * Berechnete Griffbilder in Grundstellung: Jede gespielte Saite trägt einen Akkordton, der tiefste ist der Grundton,
 * alle nicht weglassbaren Töne kommen vor, gegriffen wird in einem Fenster von höchstens `span + 1` Bünden mit
 * höchstens vier Fingern (Barré zählt als ein Finger und lässt darunter keine Leersaite zu). Je Lage das beste Griffbild. [D]
 */
export function computeVoicings(root: Note, chordId: string, opts: { tuning?: TuningDef; maxFret?: number; span?: number; limit?: number } = {}): ComputedVoicing[] {
  const tuning = opts.tuning ?? TUNINGS[0];
  const maxFret = opts.maxFret ?? 12, span = opts.span ?? 3, limit = opts.limit ?? 8;
  const chord = chordById(chordId);
  const rootPc = pc(root);
  const tones = chord.tones.map((t) => semis(t.iv));
  const required = chord.tones.filter((t) => !t.omissible).map((t) => semis(t.iv));
  const open = stringMidis(tuning); // Saite 6 → 1
  const minStrings = Math.min(6, Math.max(3, required.length));
  const best = new Map<number, { v: ComputedVoicing; score: number }>();

  for (let start = 0; start <= maxFret; start++) {
    const lo = Math.max(1, start), hi = start + span;
    const options = open.map((o) => {
      const fs: (number | null)[] = [null];
      for (const f of [0, ...Array.from({ length: hi - lo + 1 }, (_, i) => lo + i)]) if (tones.includes(mod(o + f - rootPc, 12))) fs.push(f);
      return fs;
    });
    const cur: (number | null)[] = [];
    const walk = (i: number) => {
      if (i === 6) { consider(cur.slice(), start); return; }
      for (const f of options[i]) { cur[i] = f; walk(i + 1); }
    };
    walk(0);
  }

  function consider(frets: (number | null)[], start: number) {
    const played = frets.map((f, i) => (f === null ? null : i)).filter((i): i is number => i !== null);
    if (played.length < minStrings) return;
    const first = played[0], last = played[played.length - 1];
    const innerMutes = last - first + 1 - played.length;
    if (innerMutes > 1) return;
    if (mod(open[first] + frets[first]! - rootPc, 12) !== 0) return;
    const pcs = new Set(played.map((i) => mod(open[i] + frets[i]! - rootPc, 12)));
    if (!required.every((r) => pcs.has(r))) return;
    const fretted = played.filter((i) => frets[i]! > 0);
    if (start === 0 ? fretted.some((i) => frets[i]! > span + 1) : !fretted.some((i) => frets[i] === Math.max(1, start))) return;
    let fingers = fretted.length, barre = false;
    if (fingers > 4) {
      const minF = Math.min(...fretted.map((i) => frets[i]!));
      const atMin = fretted.filter((i) => frets[i] === minF);
      const lowest = atMin[0];
      // Barré ab der tiefsten Saite mit dem kleinsten Bund bis zur höchsten gespielten Saite: dort keine Leersaite
      if (atMin.length >= 2 && !played.some((i) => i > lowest && frets[i] === 0)) { fingers = fretted.length - atMin.length + 1; barre = true; }
      if (fingers > 4) return;
    }
    if (fretted.length && Math.max(...fretted.map((i) => frets[i]!)) - Math.min(...fretted.map((i) => frets[i]!)) > span) return;
    const hasOpen = played.some((i) => frets[i] === 0);
    const position = hasOpen || !fretted.length ? 0 : Math.min(...fretted.map((i) => frets[i]!));
    // Leersaiten nur in Griffen der ersten Lagen (bis Bund 4); höher gelegene Griffe sind geschlossen und verschiebbar [D]
    if (hasOpen && Math.max(0, ...fretted.map((i) => frets[i]!)) > span + 1) return;
    const score = played.length * 3 - innerMutes * 4 - fingers * 0.6 - (barre ? 0.5 : 0) + pcs.size * 0.5 - position * 0.05;
    const prev = best.get(position);
    if (!prev || score > prev.score) best.set(position, { v: { frets, position, fingers, barre }, score });
  }

  const unique = new Map<string, { v: ComputedVoicing; score: number }>();
  for (const x of best.values()) { const k = x.v.frets.join(','); if (!unique.has(k)) unique.set(k, x); }
  return [...unique.values()].sort((a, b) => b.score - a.score).slice(0, limit).map((x) => x.v).sort((a, b) => a.position - b.position);
}

/** Klingende Tonnamen eines Griffbilds (deutsch) zur Kontrolle und Anzeige. */
export function voicingNoteNames(root: Note, chordId: string, frets: (number | null)[], tuning: TuningDef = TUNINGS[0]): (string | null)[] {
  const open = stringMidis(tuning);
  const chord = chordById(chordId);
  return frets.map((f, i) => {
    if (f === null) return null;
    const p = mod(open[i] + f - pc(root), 12);
    const t = chord.tones.find((x) => semis(x.iv) === p);
    return t ? nameDe(transpose(root, t.iv)) : '?';
  });
}
