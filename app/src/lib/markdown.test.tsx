import { test, expect } from 'vitest';
import { parseBlocks } from './markdown.tsx';

test('Blöcke: Absatz, Liste, Tabelle, Überschrift, Zitat', () => {
  const b = parseBlocks('# Titel\n\nErster Satz\nzweite Zeile.\n\n- a\n- b\n\n1. eins\n2. zwei\n\n| Typ | Formel |\n|---|---|\n| maj7 | 1 3 5 7 |\n\n> Merke');
  expect(b.map((x) => x.t)).toEqual(['h', 'p', 'ul', 'ol', 'table', 'quote']);
  expect(b[1]).toEqual({ t: 'p', text: 'Erster Satz zweite Zeile.' });
  expect(b[4]).toEqual({ t: 'table', head: ['Typ', 'Formel'], rows: [['maj7', '1 3 5 7']] });
});

test('Direktiven werden als eigener Block erkannt', () => {
  const b = parseBlocks('Text davor\n:::noten{takt=4/4 tab=ja}\nC4/1 |\n:::\nDanach');
  expect(b).toEqual([
    { t: 'p', text: 'Text davor' },
    { t: 'directive', d: { name: 'noten', attrs: { takt: '4/4', tab: 'ja' }, body: 'C4/1 |' } },
    { t: 'p', text: 'Danach' },
  ]);
});
