import { test, expect, beforeAll } from 'vitest';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { nodeDb } from '../../../../db/src/store/node-adapter.ts';
import { migrate } from '../../../../db/src/store/migrate.ts';
import { literal } from '../../../../db/src/store/sqldb.ts';
import { buildContentDb } from '../../../../db/src/seed/build-content-db.ts';
import { loadMigrations } from '../../../../db/src/seed/migrate-user-db.ts';
import { listRepertoire, saveRepertoire, markPlayed, deleteRepertoire, addRecording, listRecordings, deleteRecording, type RepertoireInput } from './repertoire.ts';

const contentPath = join(mkdtempSync(join(tmpdir(), 'compendium-rep-')), 'content.sqlite');
beforeAll(() => buildContentDb(contentPath));
function userDb() {
  const db = nodeDb();
  migrate(db, loadMigrations());
  db.exec(`ATTACH DATABASE ${literal(contentPath)} AS content`);
  return db;
}
const base: RepertoireInput = { title: 'Lágrima', composer: 'Francisco Tárrega', arranger: '', style: 'Romantik', difficulty: 'mittel', status: 'learning',
  source: '', currentBpm: 50, targetBpm: 72, notes: '', objectiveIds: ['fs.arpeggio.grund'] };

test('Stück anlegen, ändern, gespielt markieren, Pflege fällig, löschen mit Aufnahmen', () => {
  const db = userDb();
  expect(() => saveRepertoire(db, null, { ...base, title: '  ' })).toThrow('Titel');
  expect(() => saveRepertoire(db, null, { ...base, objectiveIds: ['gibt.es.nicht'] })).toThrow('gibt es nicht');
  expect(listRepertoire(db)).toHaveLength(0); // fehlgeschlagene Transaktion hinterlässt nichts
  const id = saveRepertoire(db, null, base, '2026-11-01T10:00:00Z');
  let [r] = listRepertoire(db, new Date('2026-12-01T00:00:00Z'));
  expect(r).toMatchObject({ title: 'Lágrima', composer: 'Francisco Tárrega', arranger: '', status: 'learning', currentBpm: 50, targetBpm: 72, due: false });
  expect(r.objectives[0].id).toBe('fs.arpeggio.grund');
  saveRepertoire(db, id, { ...base, status: 'maintenance', objectiveIds: [] }, '2026-11-02T10:00:00Z');
  [r] = listRepertoire(db, new Date('2026-12-01T00:00:00Z'));
  expect(r.due).toBe(true);
  expect(r.objectives).toHaveLength(0);
  markPlayed(db, id, 60, '2026-11-30T10:00:00Z');
  [r] = listRepertoire(db, new Date('2026-12-01T00:00:00Z'));
  expect(r).toMatchObject({ due: false, currentBpm: 60, lastPlayedAt: '2026-11-30T10:00:00Z' });
  expect(() => addRecording(db, 'repertoire', id, '../x', null)).toThrow();
  const rec = addRecording(db, 'repertoire', id, 'rep-1-abc.webm', 12.5);
  addRecording(db, 'repertoire', id, 'rep-1-def.webm', 3);
  expect(listRecordings(db, 'repertoire', id)).toHaveLength(2);
  expect(listRepertoire(db)[0].recordings).toBe(2);
  expect(deleteRecording(db, rec)).toBe('rep-1-abc.webm');
  expect(deleteRepertoire(db, id)).toEqual(['rep-1-def.webm']);
  expect(listRepertoire(db)).toHaveLength(0);
});
