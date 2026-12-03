// Verzeichnis der Sicherungen (Tabelle backups) und Aufbewahrungsregel (Architektur 8.2).
import { type SqlDb, isoNow } from '../../../../db/src/store/sqldb.ts';
import type { BackupRow } from '../protocol.ts';

/** Präfix für Sicherungen im internen Speicher (OPFS-Pool). */
export const INTERNAL = 'intern:';
/** Präfix für Sicherungen, die als Datei auf dem Gerät gespeichert wurden. */
export const FILE = 'datei:';
export const KEEP_INTERNAL = 10;

export function internalFileName(reason: string, at: string): string {
  return `/sicherung-${at.replace(/[:.]/g, '-')}-${reason}.sqlite`;
}

export function listBackups(db: SqlDb): BackupRow[] {
  return db.all<{ id: number; created_at: string; reason: BackupRow['reason']; schema_version: number; content_version: string | null; location: string; size_bytes: number | null }>(
    'SELECT id, created_at, reason, schema_version, content_version, location, size_bytes FROM main.backups ORDER BY created_at DESC, id DESC')
    .map((r) => ({ id: Number(r.id), createdAt: r.created_at, reason: r.reason, schemaVersion: Number(r.schema_version), contentVersion: r.content_version,
      location: r.location, sizeBytes: r.size_bytes === null ? null : Number(r.size_bytes), internal: r.location.startsWith(INTERNAL) }));
}

export function recordBackup(db: SqlDb, b: { reason: BackupRow['reason']; schemaVersion: number; contentVersion: string | null; location: string; sizeBytes: number | null; at?: string }): number {
  return db.run('INSERT INTO main.backups(created_at,reason,schema_version,content_version,location,size_bytes) VALUES (?,?,?,?,?,?)',
    [b.at ?? isoNow(), b.reason, b.schemaVersion, b.contentVersion, b.location, b.sizeBytes]).lastInsertRowid;
}

/** Interne Sicherungen über der Aufbewahrungsgrenze: Liste der zu löschenden Einträge (älteste zuerst). */
export function internalBackupsToPrune(db: SqlDb, keep = KEEP_INTERNAL): BackupRow[] {
  return listBackups(db).filter((b) => b.internal).slice(keep);
}

export function lastBackupAt(db: SqlDb, kind: 'internal' | 'file'): string | null {
  const prefix = kind === 'internal' ? INTERNAL : FILE;
  const r = db.all<{ t: string | null }>('SELECT max(created_at) t FROM main.backups WHERE location LIKE ?', [prefix + '%'])[0];
  return r?.t ?? null;
}

/** Tägliche automatische Sicherung fällig? (Architektur 8.2, Stufe 1) */
export function dailyBackupDue(db: SqlDb, now = new Date()): boolean {
  const last = lastBackupAt(db, 'internal');
  return !last || now.getTime() - new Date(last).getTime() >= 20 * 3600 * 1000;
}
