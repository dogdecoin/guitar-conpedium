// Analyse und Wiedergabe für das Kompositionsnotizbuch (Roadmap 5.4): Akkordfolge (Takte mit |) und Melodie im Notenformat.
import { analyzeChord, chordSymbol, findCadences, parseChordSymbol, voiceChord, type ChordAnalysis } from '../../../db/src/music/analysis.ts';
import { checkMeasures, durationValue, midiOfPitch, parseNotation, type Notation } from '../../../db/src/music/notation.ts';
import { SCALES } from '../../../db/src/music/catalog.ts';
import { pc, spell, type Note } from '../../../db/src/music/core.ts';
import type { KeyDef } from '../../../db/src/music/keys.ts';
import type { Sound } from '../engine/types.ts';
import { guessKey, keyById, type ChordItem } from './harmony.ts';

type Naming = 'de' | 'intl';
export interface ChordBar { chords: (ChordItem & { text: string })[] }
export interface CompAnalysis {
  key: KeyDef; bars: ChordBar[]; chords: (ChordItem & { text: string })[]; bad: string[];
  analysis: ChordAnalysis[]; cadences: { at: number; name: string }[];
  melody: Notation | null; melodyError: string | null; outOfKey: { name: string; bar: number }[];
}

export function parseChordBars(text: string, naming: Naming): { bars: ChordBar[]; bad: string[] } {
  const bad: string[] = [];
  const hasBars = text.includes('|');
  const segs = hasBars ? text.split('|') : text.split(/\s+/);
  const bars = segs.map((seg) => ({ chords: seg.split(/[\s,]+/).filter(Boolean).flatMap((t) => {
    const p = parseChordSymbol(t, naming);
    if (!p) { bad.push(t); return []; }
    return [{ root: p.root, chordId: p.chordId, bass: p.bass, text: t }];
  }) })).filter((b) => b.chords.length);
  return { bars, bad };
}

/** Leitereigene Tonhöhenklassen; in Moll zählen auch die erhöhte 6. und 7. Stufe (harmonisch/melodisch). */
function keyPcs(k: KeyDef): Set<number> {
  const ids = k.mode === 'major' ? ['major'] : ['natural_minor', 'harmonic_minor', 'melodic_minor'];
  return new Set(ids.flatMap((id) => spell(k.tonic, SCALES.find((s) => s.id === id)!.formula).map((n: Note) => pc(n))));
}

export function analyzeComposition(chordsText: string, melodySrc: string, keyId: string | null, timeSig: string, naming: Naming): CompAnalysis {
  const { bars, bad } = parseChordBars(chordsText, naming);
  const chords = bars.flatMap((b) => b.chords);
  const key = keyId ? keyById(keyId) : chords.length ? guessKey(chords) : keyById('C-major');
  const analysis = chords.map((c) => analyzeChord(key, c.root, c.chordId));
  const cadences = findCadences(analysis, key.mode);
  let melody: Notation | null = null, melodyError: string | null = null;
  const outOfKey: { name: string; bar: number }[] = [];
  if (melodySrc.trim()) {
    try {
      melody = parseNotation(melodySrc);
      melodyError = checkMeasures(melody, timeSig);
      const pcs = keyPcs(key);
      melody.measures.forEach((m, i) => m.forEach((e) => { if (e.kind !== 'rest') for (const p of e.notes) if (!pcs.has(pc(p.note))) outOfKey.push({ name: chordSymbol(p.note, 'maj', naming), bar: i + 1 }); }));
    } catch (e) { melodyError = (e as Error).message; }
  }
  return { key, bars, chords, bad, analysis, cadences, melody, melodyError, outOfKey };
}

const barBeats = (timeSig: string) => { const [n, d] = timeSig.split('/').map(Number); return (n * 4) / d; };

/** Akkorde (je Takt gleichmäßig verteilt) und Melodie (klingend eine Oktave tiefer als notiert) als Klang. */
export function compositionSound(a: CompAnalysis, timeSig: string, bpm: number, parts: { chords: boolean; melody: boolean }): Sound {
  const beats = barBeats(timeSig);
  const events: Sound['events'] = [];
  if (parts.chords) {
    let prev: number[] | null = null;
    a.bars.forEach((b, i) => b.chords.forEach((c, j) => {
      const len = beats / b.chords.length;
      prev = voiceChord(c.root, c.chordId, prev, c.bass);
      events.push({ midi: prev, at: i * beats + j * len, dur: len * 0.95 });
    }));
  }
  if (parts.melody && a.melody) {
    a.melody.measures.forEach((m, i) => {
      let t = i * beats;
      for (const e of m) {
        const d = durationValue(e.dur) * 4;
        if (e.kind !== 'rest') events.push({ midi: e.notes.map((p) => midiOfPitch(p) - 12), at: t, dur: d * 0.95 });
        t += d;
      }
    });
  }
  return { timbre: 'piano', bpm, events };
}
