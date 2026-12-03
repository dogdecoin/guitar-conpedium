// Migrationen der Nutzerdatenbank (DATABASE_SCHEMA 6.2, Brief Regeln 10 und 11).
// Vor jeder Migration einer bestehenden Datenbank wird über den übergebenen Rückruf gesichert.
import { type SqlDb, value, isoNow } from './sqldb.ts';

export interface Migration { version: number; name: string; sql: string }

export interface BackupRef { location: string; size: number | null }

export interface MigrateOptions {
  now?: () => string;
  /** Wird vor der ersten ausstehenden Migration einer bestehenden Datenbank aufgerufen. Muss eine vollständige Kopie anlegen. */
  backup?: (fromVersion: number) => BackupRef;
  contentVersion?: string | null;
  /** Nur bis zu dieser Version migrieren (für Wiederherstellung älterer Exporte). */
  upTo?: number;
}

export interface MigrateResult { from: number; version: number; applied: string[]; backup: BackupRef | null }

/** Wandelt {Dateipfad: SQL} (z. B. aus import.meta.glob oder readdir) in eine sortierte Liste. */
export function migrationsFromFiles(files: Record<string, string>): Migration[] {
  const out: Migration[] = [];
  for (const [path, sql] of Object.entries(files)) {
    const base = path.split('/').pop()!;
    const m = /^(\d{4})_(.+)\.sql$/.exec(base);
    if (!m) continue;
    out.push({ version: Number(m[1]), name: base.replace(/\.sql$/, ''), sql });
  }
  out.sort((a, b) => a.version - b.version);
  out.forEach((m, i) => {
    if (m.version !== i + 1) throw new Error(`Migrationen lückenhaft: erwartet ${i + 1}, gefunden ${m.name}`);
  });
  return out;
}

export function currentVersion(db: SqlDb): number {
  const has = value(db, "SELECT count(*) FROM main.sqlite_master WHERE type='table' AND name='schema_migrations'");
  if (!Number(has)) return 0;
  return Number(value(db, 'SELECT COALESCE(MAX(version),0) FROM main.schema_migrations') ?? 0);
}

export function latestVersion(migrations: Migration[]): number {
  return migrations.length ? migrations[migrations.length - 1].version : 0;
}

export function migrate(db: SqlDb, migrations: Migration[], opts: MigrateOptions = {}): MigrateResult {
  const now = opts.now ?? isoNow;
  db.exec('PRAGMA foreign_keys = ON');
  const from = currentVersion(db);
  const target = opts.upTo ?? latestVersion(migrations);
  if (from > latestVersion(migrations)) {
    throw new Error(`Die Datenbank hat Schema-Version ${from}, diese Programmversion kennt nur bis ${latestVersion(migrations)}. Bitte die App aktualisieren.`);
  }
  const pending = migrations.filter((m) => m.version > from && m.version <= target);
  let backup: BackupRef | null = null;
  if (pending.length && from > 0) {
    if (!opts.backup) throw new Error('Migration einer bestehenden Datenbank ohne Sicherung ist nicht erlaubt.');
    backup = opts.backup(from);
  }
  const applied: string[] = [];
  for (const m of pending) {
    db.exec('BEGIN');
    try {
      db.exec(m.sql);
      db.run('INSERT INTO main.schema_migrations(version,name,applied_at) VALUES (?,?,?)', [m.version, m.name, now()]);
      db.exec('COMMIT');
      applied.push(m.name);
    } catch (e) {
      db.exec('ROLLBACK');
      throw new Error(`Migration ${m.name} fehlgeschlagen; Datenbank unverändert${backup ? `, Sicherung: ${backup.location}` : ''}: ${(e as Error).message}`);
    }
  }
  if (backup) {
    db.run('INSERT INTO main.backups(created_at,reason,schema_version,content_version,location,size_bytes) VALUES (?,?,?,?,?,?)',
      [now(), 'pre_migration', from, opts.contentVersion ?? null, backup.location, backup.size]);
  }
  ensureProfile(db, now);
  const fk = db.all('PRAGMA main.foreign_key_check');
  if (fk.length) throw new Error(`Fremdschlüsselverletzungen nach Migration: ${fk.length}`);
  return { from, version: currentVersion(db), applied, backup };
}

/** Legt die Profilzeile mit den Startwerten (Annahmen A1–A3) an, falls sie fehlt. */
export function ensureProfile(db: SqlDb, now: () => string = isoNow): void {
  if (!Number(value(db, "SELECT count(*) FROM main.sqlite_master WHERE type='table' AND name='user_profile'"))) return;
  if (!Number(value(db, 'SELECT count(*) FROM main.user_profile WHERE id=1'))) {
    const t = now();
    db.run('INSERT INTO main.user_profile(id,created_at,updated_at,reentry_started_at) VALUES (1,?,?,?)', [t, t, t]);
  }
}
