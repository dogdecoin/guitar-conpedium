import { test, expect } from 'vitest';
import { nodeDb } from '../../../../db/src/store/node-adapter.ts';
import { migrate } from '../../../../db/src/store/migrate.ts';
import { loadMigrations } from '../../../../db/src/seed/migrate-user-db.ts';
import { addRecording } from './repertoire.ts';
import { listCompositions, getComposition, createComposition, updateCompositionMeta, saveCompositionVersion, deleteComposition, type CompositionMeta } from './compositions.ts';

const meta: CompositionMeta = { title: 'Herbstwalzer', kind: 'sketch', keyId: 'A-minor', timeSignature: '3/4', tempoBpm: 96, tags: 'walzer' };
const content = { chords: 'Am Dm E7 Am', melody: 'A4/4 C5/4 E5/4 |', notes: 'Idee aus dem Urlaub', comment: 'erste Fassung' };

test('Komposition anlegen, Versionen fortschreiben, Metadaten ändern, löschen mit Aufnahmen', () => {
  const db = nodeDb();
  migrate(db, loadMigrations());
  expect(() => createComposition(db, { ...meta, title: ' ' }, null, null)).toThrow('Titel');
  expect(() => createComposition(db, { ...meta, timeSignature: 'walzer' }, null, null)).toThrow('Taktart');
  const id = createComposition(db, meta, content, { key: 'a-Moll', romans: ['i', 'iv', 'V7', 'i'], cadences: ['Ganzschluss'], melody: null }, '2026-12-01T01:00:00Z');
  expect(() => saveCompositionVersion(db, id, { chords: '', melody: ' ', notes: '', comment: 'x' }, null)).toThrow('leer');
  expect(saveCompositionVersion(db, id, { ...content, chords: 'Am Dm E7 Am F E7 Am', comment: 'Schluss verlängert' }, null, '2026-12-01T02:00:00Z')).toBe(2);
  const c = getComposition(db, id)!;
  expect(c.versions).toBe(2);
  expect(c.history.map((v) => v.versionNo)).toEqual([2, 1]);
  expect(c.history[1].content.chords).toBe('Am Dm E7 Am');
  expect(c.history[1].analysis?.romans).toEqual(['i', 'iv', 'V7', 'i']);
  expect(c.latest?.content.comment).toBe('Schluss verlängert');
  updateCompositionMeta(db, id, { ...meta, kind: 'piece', tempoBpm: 100 });
  expect(listCompositions(db)[0]).toMatchObject({ kind: 'piece', tempoBpm: 100, timeSignature: '3/4' });
  addRecording(db, 'composition', id, 'komp-1-a.webm', 4);
  expect(deleteComposition(db, id)).toEqual(['komp-1-a.webm']);
  expect(listCompositions(db)).toHaveLength(0);
  expect(db.all('SELECT * FROM main.composition_versions')).toHaveLength(0);
});
