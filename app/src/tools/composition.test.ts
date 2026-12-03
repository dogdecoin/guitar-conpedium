import { describe, expect, it } from 'vitest';
import { analyzeComposition, compositionSound, parseChordBars } from './composition.ts';

describe('Kompositionsnotizbuch: Analyse und Klang', () => {
  it('Takte mit |, Tonart erraten, Stufen und Schluss', () => {
    const a = analyzeComposition('Am | Dm | E7 | Am', '', null, '4/4', 'de');
    expect(a.key.id).toBe('A-minor');
    expect(a.analysis.map((x) => x.roman)).toEqual(['i', 'iv', 'V7', 'i']);
    expect(a.cadences.length).toBeGreaterThan(0);
    expect(parseChordBars('C G | Am F', 'de').bars.map((b) => b.chords.length)).toEqual([2, 2]);
    expect(parseChordBars('C Xyz G', 'de').bad).toEqual(['Xyz']);
  });
  it('Melodie: Taktprüfung und leiterfremde Töne (Moll erlaubt erhöhte 6 und 7)', () => {
    const ok = analyzeComposition('Am E7 Am', 'A4/4 H4/4 C5/4 D5/4 | E5/4 Fis5/4 Gis5/4 A5/4 |', 'A-minor', '4/4', 'de');
    expect(ok.melodyError).toBeNull();
    expect(ok.outOfKey).toEqual([]);
    const bad = analyzeComposition('C', 'C5/4 Dis5/4 E5/2 | C5/2 |', 'C-major', '4/4', 'de');
    expect(bad.melodyError).toMatch(/Takt 2/);
    expect(bad.outOfKey).toEqual([{ name: 'Dis', bar: 1 }]);
  });
  it('Klang: Akkord je Takt verteilt, Melodie klingt eine Oktave tiefer als notiert', () => {
    const a = analyzeComposition('C G | Am', 'C5/2 E5/2 | A4/1 |', 'C-major', '4/4', 'de');
    const s = compositionSound(a, '4/4', 90, { chords: true, melody: true });
    const chordAt = s.events.filter((e) => e.midi.length > 1).map((e) => e.at);
    expect(chordAt).toEqual([0, 2, 4]);
    const mel = s.events.filter((e) => e.midi.length === 1);
    expect(mel.map((e) => [e.midi[0], e.at])).toEqual([[60, 0], [64, 2], [57, 4]]);
  });
});
