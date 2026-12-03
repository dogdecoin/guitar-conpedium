// Tests für die gemeinsame Datenbankschicht (Migration mit Sicherung, JSON-Export und -Import).
import { test, expect } from 'vitest';
import { nodeDb } from '../src/store/node-adapter.ts';
import { migrate, migrationsFromFiles, currentVersion } from '../src/store/migrate.ts';
import { exportUserJson, importUserJson, validateExport } from '../src/store/export-json.ts';
import { loadMigrations } from '../src/seed/migrate-user-db.ts';
import { value } from '../src/store/sqldb.ts';

const base = loadMigrations();
const probe = { version: base.length + 1, name: `${String(base.length + 1).padStart(4, '0')}_probe`,
  sql: "ALTER TABLE personal_notes ADD COLUMN pinned INTEGER NOT NULL DEFAULT 0 CHECK (pinned IN (0,1));" };
const broken = { ...probe, sql: 'ALTER TABLE gibt_es_nicht ADD COLUMN x INTEGER;' };
const T = '2026-11-30T12:00:00.000Z';

test('Migrationsdateien: Reihenfolge und Lücken', () => {
  expect(migrationsFromFiles({ 'a/0002_b.sql': 'B', 'a/0001_a.sql': 'A', 'a/readme.md': '' }).map((m) => m.version)).toEqual([1, 2]);
  expect(() => migrationsFromFiles({ '0001_a.sql': '', '0003_c.sql': '' })).toThrow(/lückenhaft/);
});

test('Neue Datenbank: keine Sicherung, Profil mit Startwerten', () => {
  const db = nodeDb();
  const r = migrate(db, base, { now: () => T, backup: () => { throw new Error('darf nicht gerufen werden'); } });
  expect(r.from).toBe(0);
  expect(r.backup).toBeNull();
  expect(value(db, 'SELECT daily_minutes FROM user_profile')).toBe(45);
});

test('Bestehende Datenbank: Sicherung vor Migration, Daten bleiben erhalten', () => {
  const db = nodeDb();
  migrate(db, base, { now: () => T });
  db.run("INSERT INTO personal_notes(target_type,target_id,body_md,created_at,updated_at) VALUES ('free',NULL,'Merke: H ist B',?,?)", [T, T]);
  const calls: number[] = [];
  const r = migrate(db, [...base, probe], { now: () => T, backup: (from) => { calls.push(from); return { location: '/sicherung.sqlite', size: 1 }; } });
  expect(calls).toEqual([base.length]);
  expect(r.applied).toEqual([probe.name]);
  expect(value(db, 'SELECT body_md || pinned FROM personal_notes')).toBe('Merke: H ist B0');
  expect(value(db, "SELECT reason FROM backups")).toBe('pre_migration');
});

test('Ohne Sicherungsfunktion wird eine bestehende Datenbank nicht migriert', () => {
  const db = nodeDb();
  migrate(db, base, { now: () => T });
  expect(() => migrate(db, [...base, probe])).toThrow(/ohne Sicherung/);
  expect(currentVersion(db)).toBe(base.length);
});

test('Fehlgeschlagene Migration wird zurückgerollt', () => {
  const db = nodeDb();
  migrate(db, base, { now: () => T });
  expect(() => migrate(db, [...base, broken], { backup: () => ({ location: 'x', size: null }) })).toThrow(/fehlgeschlagen.*Sicherung: x/);
  expect(currentVersion(db)).toBe(base.length);
});

test('Neuere Datenbank als Programm wird abgelehnt', () => {
  const db = nodeDb();
  migrate(db, [...base, probe], { now: () => T });
  expect(() => migrate(db, base)).toThrow(/Schema-Version/);
});

test('JSON-Export und -Import: verlustfrei, auch aus älterer Schema-Version', () => {
  const src = nodeDb();
  migrate(src, base, { now: () => T });
  src.run("INSERT INTO personal_notes(target_type,target_id,body_md,created_at,updated_at) VALUES ('lesson','M10.L03','Septakkorde: vier Typen',?,?)", [T, T]);
  src.run("INSERT INTO practice_logs(log_date,minutes,created_at,updated_at) VALUES ('2026-11-30',45,?,?)", [T, T]);
  const json = JSON.parse(JSON.stringify(exportUserJson(src, '0.1.0', T)));
  const data = validateExport(json);
  expect(data.tables.personal_notes).toHaveLength(1);

  const dst = nodeDb();
  importUserJson(dst, data, [...base, probe], () => T);
  expect(currentVersion(dst)).toBe(base.length);            // erst Stand des Exports
  migrate(dst, [...base, probe], { now: () => T, backup: () => ({ location: 'vor-update', size: null }) });
  expect(currentVersion(dst)).toBe(base.length + 1);
  expect(value(dst, 'SELECT body_md FROM personal_notes')).toBe('Septakkorde: vier Typen');
  expect(value(dst, 'SELECT minutes FROM practice_logs')).toBe(45);
  expect(value(dst, 'SELECT count(*) FROM user_profile')).toBe(1);
});

test('Import lehnt fremde Dateien und unbekannte Spalten ab', () => {
  expect(() => validateExport({ format: 'etwas-anderes' })).toThrow(/kein Export/);
  const src = nodeDb();
  migrate(src, base, { now: () => T });
  const data = exportUserJson(src, null, T);
  data.tables.personal_notes = [{ id: 1, target_type: 'free', body_md: 'x', created_at: T, updated_at: T, boese: 1 }];
  expect(() => importUserJson(nodeDb(), data, base, () => T)).toThrow(/Unbekannte Spalte/);
});
