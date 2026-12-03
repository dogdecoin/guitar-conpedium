// Fingerstyle-Bibliothek (Werkzeug 15, Roadmap 5.1): Anschlagsmuster als Daten, auf offene Griffe gelegt.
// p = Daumen (Grundbass bzw. Wechselbass), i/m/a = Saiten 3/2/1. Jeder Achtelplatz trägt mindestens einen Anschlag.
import { spell, pc, mod, type Note } from '../../../db/src/music/core.ts';
import { CHORDS } from '../../../db/src/music/catalog.ts';
import { VOICINGS, TUNINGS, stringMidis, parseFrets } from '../../../db/src/music/guitar.ts';
import { notationPitch, spelledOctave } from './generators/common.ts';

export type Pluck = 'p1' | 'p2' | 'i' | 'm' | 'a';
export interface FingerPattern { id: string; name: string; meter: '4/4' | '3/4'; slots: Pluck[][]; description: string; exercise: string | null }

export const PATTERNS: FingerPattern[] = [
  { id: 'pima', name: 'p-i-m-a aufwärts', meter: '4/4', slots: [['p1'], ['i'], ['m'], ['a'], ['p2'], ['i'], ['m'], ['a']], exercise: 'ex.fs.arpeggio.grund',
    description: 'Daumen auf dem Bass, dann Zeige-, Mittel- und Ringfinger nacheinander. Die Grundform aller Arpeggien.' },
  { id: 'pami', name: 'p-a-m-i abwärts', meter: '4/4', slots: [['p1'], ['a'], ['m'], ['i'], ['p2'], ['a'], ['m'], ['i']], exercise: 'ex.fs.arpeggio.grund',
    description: 'Wie p-i-m-a, aber von der hohen Saite abwärts; schult die Unabhängigkeit des Ringfingers.' },
  { id: 'pimi', name: 'p-i-m-i', meter: '4/4', slots: [['p1'], ['i'], ['m'], ['i'], ['p2'], ['i'], ['m'], ['i']], exercise: 'ex.fs.arpeggio.grund',
    description: 'Pendelnde Begleitung mit nur zwei Fingern; ruhig und vielseitig.' },
  { id: 'pimami', name: 'p-i-m-a-m-i im 3/4-Takt', meter: '3/4', slots: [['p1'], ['i'], ['m'], ['a'], ['m'], ['i']], exercise: 'ex.fs.arpeggio.grund',
    description: 'Auf- und absteigendes Arpeggio, ein Takt im Dreiertakt; typisch für Walzerbegleitungen.' },
  { id: 'block', name: 'Wechselbass mit Zupfakkord', meter: '4/4', slots: [['p1'], ['i', 'm', 'a'], ['p2'], ['i', 'm', 'a'], ['p1'], ['i', 'm', 'a'], ['p2'], ['i', 'm', 'a']], exercise: null,
    description: 'Daumen im Wechselbass, die drei Finger zupfen dazwischen gleichzeitig. Vorstufe des Travis Picking.' },
  { id: 'travis', name: 'Travis Picking, Grundmuster', meter: '4/4', slots: [['p1'], ['m'], ['p2'], ['i'], ['p1'], ['m'], ['p2'], ['i']], exercise: 'ex.fs.travis',
    description: 'Daumen im Wechselbass auf allen Vierteln, Finger auf den „und"-Zählzeiten. Den Daumen zuerst allein üben.' },
  { id: 'travis_pinch', name: 'Travis Picking mit Pinch auf 1', meter: '4/4', slots: [['p1', 'm'], ['i'], ['p2'], ['m'], ['p1'], ['i'], ['p2'], ['m']], exercise: 'ex.fs.travis',
    description: 'Auf Zählzeit 1 schlagen Daumen und Mittelfinger gleichzeitig an (Pinch); danach wechseln i und m auf den Zwischenzählzeiten.' },
];

/** Offene Griffe mit Grundbass und Wechselbass (Saite, Bund). Der Wechselbass ist immer ein Akkordton. [D] */
export const FS_CHORDS: Record<string, { voicing: string; bass: [number, number]; alt: [number, number] }> = {
  C: { voicing: 'open_C', bass: [5, 3], alt: [4, 2] },
  G: { voicing: 'open_G', bass: [6, 3], alt: [4, 0] },
  Am: { voicing: 'open_Am', bass: [5, 0], alt: [4, 2] },
  E: { voicing: 'open_E', bass: [6, 0], alt: [4, 2] },
  Em: { voicing: 'open_Em', bass: [6, 0], alt: [4, 2] },
  A: { voicing: 'open_A', bass: [5, 0], alt: [4, 2] },
  D: { voicing: 'open_D', bass: [4, 0], alt: [5, 0] },
  Dm: { voicing: 'open_Dm', bass: [4, 0], alt: [5, 0] },
  G7: { voicing: 'open_G7', bass: [6, 3], alt: [4, 0] },
  E7: { voicing: 'open_E7', bass: [6, 0], alt: [4, 2] },
};

export interface FsNote { string: number; fret: number; midi: number; note: Note; finger: 'p' | 'i' | 'm' | 'a' }
export interface FsSlot { notes: FsNote[] }
export interface FsBar { chord: string; slots: FsSlot[] }

const OPEN = stringMidis(TUNINGS[0]); // Saite 6 → 1
const FINGER_STRING = { i: 3, m: 2, a: 1 } as const;

export function realize(patternId: string, chords: string[]): { bars: FsBar[]; source: string; meter: string } {
  const p = PATTERNS.find((x) => x.id === patternId)!;
  const bars = chords.map((name) => {
    const c = FS_CHORDS[name];
    const v = VOICINGS.find((x) => x.id === c.voicing)!;
    const frets = parseFrets(v);
    const tones = spell({ letter: v.root![0] as Note['letter'], accidental: v.root!.length > 1 ? (v.root![1] === 's' ? 1 : -1) : 0 }, CHORDS.find((x) => x.id === v.chord)!.tones.map((t) => t.iv));
    const make = (string: number, fret: number, finger: FsNote['finger']): FsNote => {
      const midi = OPEN[6 - string] + fret;
      const note = tones.find((t) => pc(t) === mod(midi, 12));
      if (!note) throw new Error(`${name}: Saite ${string} Bund ${fret} ist kein Akkordton`);
      return { string, fret, midi, note, finger };
    };
    const slots = p.slots.map((pl) => ({ notes: pl.map((x) => {
      if (x === 'p1') return make(c.bass[0], c.bass[1], 'p');
      if (x === 'p2') return make(c.alt[0], c.alt[1], 'p');
      const s = FINGER_STRING[x];
      const f = frets[6 - s];
      if (f === null) throw new Error(`${name}: Saite ${s} wird im Griff nicht gespielt`);
      return make(s, f, x);
    }) }));
    return { chord: name, slots };
  });
  const tok = (n: FsNote) => `${notationPitch(n.note, spelledOctave(n.note, n.midi + 12))}:${n.string}`;
  const source = bars.map((b) => b.slots.map((s) => (s.notes.length === 1 ? tok(s.notes[0]) : `[${s.notes.map(tok).join(' ')}]`) + '/8').join(' ')).join(' | ') + ' |';
  return { bars, source, meter: p.meter };
}
