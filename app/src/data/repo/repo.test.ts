// Abfragen der App gegen echte Datenbanken (Node, node:sqlite): Inhaltsbaum, Notizen, Sicherungsverzeichnis.
import { test, expect, beforeAll } from 'vitest';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { nodeDb } from '../../../../db/src/store/node-adapter.ts';
import { migrate } from '../../../../db/src/store/migrate.ts';
import { literal } from '../../../../db/src/store/sqldb.ts';
import { buildContentDb } from '../../../../db/src/seed/build-content-db.ts';
import { loadMigrations } from '../../../../db/src/seed/migrate-user-db.ts';
import { contentTree, contentCounts } from './content.ts';
import { addNote, listNotes, updateNote, deleteNote } from './notes.ts';
import { recordBackup, internalBackupsToPrune, dailyBackupDue, lastBackupAt, INTERNAL, FILE } from './backups.ts';
import { getSetting, setSetting } from './settings.ts';

const contentPath = join(mkdtempSync(join(tmpdir(), 'compendium-app-')), 'content.sqlite');
beforeAll(() => buildContentDb(contentPath));

function userDb() {
  const db = nodeDb();
  migrate(db, loadMigrations());
  db.exec(`ATTACH DATABASE ${literal(contentPath)} AS content`);
  return db;
}

test('Inhaltsbaum: 9 Disziplinen, 35 Module, 295 Lektionen in Reihenfolge', () => {
  const db = userDb();
  const tree = contentTree(db);
  expect(tree.map((d) => d.roman)).toEqual(['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX']);
  expect(tree.flatMap((d) => d.modules)).toHaveLength(35);
  expect(tree.flatMap((d) => d.modules.flatMap((m) => m.lessons))).toHaveLength(295);
  expect(tree.flatMap((d) => d.modules).map((m) => m.number)).toEqual(Array.from({ length: 35 }, (_, i) => i + 1));
  expect(contentCounts(db)).toEqual({ objectives: 397, lessons: 295, modules: 35 });
});

test('Notizen: anlegen, ändern, löschen; leere Notiz abgelehnt', () => {
  const db = userDb();
  const id = addNote(db, '  Quintenzirkel üben  ', '2026-11-30T10:00:00.000Z');
  expect(listNotes(db)).toEqual([{ id, body: 'Quintenzirkel üben', createdAt: '2026-11-30T10:00:00.000Z', updatedAt: '2026-11-30T10:00:00.000Z' }]);
  updateNote(db, id, 'Quintenzirkel rückwärts', '2026-11-30T11:00:00.000Z');
  expect(listNotes(db)[0].body).toBe('Quintenzirkel rückwärts');
  expect(() => addNote(db, '   ')).toThrow(/leer/);
  deleteNote(db, id);
  expect(listNotes(db)).toEqual([]);
});

test('Sicherungen: Aufbewahrung der letzten zehn internen, Dateisicherungen bleiben', () => {
  const db = userDb();
  for (let i = 0; i < 13; i++) {
    recordBackup(db, { reason: 'scheduled', schemaVersion: 1, contentVersion: '0.1.0', location: `${INTERNAL}/s${i}.sqlite`, sizeBytes: 1, at: `2026-11-${String(i + 1).padStart(2, '0')}T08:00:00.000Z` });
  }
  recordBackup(db, { reason: 'manual', schemaVersion: 1, contentVersion: '0.1.0', location: `${FILE}compendium.sqlite`, sizeBytes: 1, at: '2026-11-01T00:00:00.000Z' });
  expect(internalBackupsToPrune(db).map((b) => b.location)).toEqual([`${INTERNAL}/s2.sqlite`, `${INTERNAL}/s1.sqlite`, `${INTERNAL}/s0.sqlite`]);
  expect(lastBackupAt(db, 'file')).toBe('2026-11-01T00:00:00.000Z');
  expect(dailyBackupDue(db, new Date('2026-11-13T20:00:00.000Z'))).toBe(false);
  expect(dailyBackupDue(db, new Date('2026-11-14T08:00:00.000Z'))).toBe(true);
});

test('Einstellungen als JSON', () => {
  const db = userDb();
  expect(getSetting(db, 'x')).toBeUndefined();
  setSetting(db, 'x', { a: 1 });
  setSetting(db, 'x', { a: 2 });
  expect(getSetting(db, 'x')).toEqual({ a: 2 });
});
