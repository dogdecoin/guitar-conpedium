import { describe, expect, it } from 'vitest';
import { recommend, type RecObjective } from './recommend.ts';

const obj = (id: string, p: Partial<RecObjective> = {}): RecObjective => ({ id, title: id.toUpperCase(), type: 'K', status: 'in_progress', mastery: 0.3, recent: { correct: 0, total: 0 }, retrievability: null, lastReviewAt: null, hardPrereqs: [], exerciseId: 'ex.' + id, ...p });
const now = new Date('2026-12-10T10:00:00Z');

describe('recommend', () => {
  it('erzeugt die vier Muster aus Rahmenwerk 8.3 mit Zahlen aus den Daten', () => {
    const objectives = {
      k: obj('k', { mastery: 0.92, status: 'mastered' }),
      f: obj('f', { type: 'F', recent: { correct: 6, total: 12 } }),
      ear: obj('ear', { type: 'H' }),
      old: obj('old', { status: 'mastered', mastery: 0.9, retrievability: 0.62, lastReviewAt: '2026-11-20T10:00:00Z' }),
      top: obj('top', { hardPrereqs: ['pre'] }),
      pre: obj('pre', { mastery: 0.4 }),
    };
    const r = recommend({ now, objectives, relations: [{ from: 'k', to: 'f', relation: 'applies' }], confusions: [{ objectiveId: 'ear', a: 'P4', b: 'P5', count: 4, errors: 7 }], minPrereq: 0.8 }, 10);
    expect(r.map((x) => x.kind)).toEqual(['confusion', 'stale', 'apply', 'blocked']);
    expect(r[0].text).toContain('reine Quarte und reine Quinte (4 von 7 Fehlern');
    expect(r[1].text).toContain('seit 20 Tagen');
    expect(r[1].text).toContain('62 %');
    expect(r[2].text).toContain('Beherrschung 92 %');
    expect(r[2].text).toContain('50 % in den letzten 12 Versuchen');
    expect(r[3].text).toContain('fehlt noch: „PRE"');
  });
  it('schweigt ohne Anlass', () => {
    expect(recommend({ now, objectives: { a: obj('a') }, relations: [], confusions: [], minPrereq: 0.8 })).toEqual([]);
  });
});
