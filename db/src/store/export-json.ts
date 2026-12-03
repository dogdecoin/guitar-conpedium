// Lesbarer JSON-Export und -Import der Nutzerdatenbank (Architektur 8.2 Stufe 3, 8.4).
import { type SqlDb, type Row, type SqlValue, ident, transaction, value } from './sqldb.ts';
import { type Migration, currentVersion, migrate, latestVersion } from './migrate.ts';

export const EXPORT_FORMAT = 'guitar-compendium-user-export';
export const EXPORT_FORMAT_VERSION = 1;

export interface UserExport {
  format: typeof EXPORT_FORMAT;
  format_version: number;
  exported_at: string;
  schema_version: number;
  content_version: string | null;
  tables: Record<string, Row[]>;
}

/** Tabellen der Nutzerdatenbank in Abhängigkeitsreihenfolge (Elterntabellen zuerst). */
export function userTables(db: SqlDb): string[] {
  return db.all<{ name: string }>(
    "SELECT name FROM main.sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY rowid").map((r) => r.name);
}

function plain(v: SqlValue): SqlValue {
  if (typeof v === 'bigint') return Number(v);
  if (v instanceof Uint8Array) return Array.from(v) as unknown as SqlValue; // BLOBs (derzeit keine im Schema)
  return v;
}

export function exportUserJson(db: SqlDb, contentVersion: string | null, now = new Date().toISOString()): UserExport {
  const tables: Record<string, Row[]> = {};
  for (const t of userTables(db)) {
    tables[t] = db.all<Row>(`SELECT * FROM main.${ident(t)} ORDER BY rowid`).map((r) => {
      const o: Row = {};
      for (const [k, v] of Object.entries(r)) o[k] = plain(v);
      return o;
    });
  }
  return { format: EXPORT_FORMAT, format_version: EXPORT_FORMAT_VERSION, exported_at: now, schema_version: currentVersion(db), content_version: contentVersion, tables };
}

export function validateExport(data: unknown): UserExport {
  const d = data as Partial<UserExport>;
  if (!d || d.format !== EXPORT_FORMAT) throw new Error('Diese Datei ist kein Export des Compendiums.');
  if (d.format_version !== EXPORT_FORMAT_VERSION) throw new Error(`Unbekannte Exportversion ${String(d.format_version)}.`);
  if (typeof d.schema_version !== 'number' || !d.tables || typeof d.tables !== 'object') throw new Error('Der Export ist unvollständig.');
  return d as UserExport;
}

/**
 * Spielt einen Export in eine LEERE Datenbank ein: erst bis zur Schema-Version des Exports migrieren,
 * Zeilen einfügen, dann auf den neuesten Stand migrieren. Unbekannte Tabellen oder Spalten führen zum Abbruch.
 */
export function importUserJson(db: SqlDb, data: UserExport, migrations: Migration[], now?: () => string): { rows: number } {
  if (currentVersion(db) !== 0) throw new Error('Import nur in eine leere Datenbank.');
  if (data.schema_version > latestVersion(migrations)) throw new Error('Der Export stammt aus einer neueren Programmversion.');
  migrate(db, migrations, { upTo: data.schema_version, now });
  let rows = 0;
  db.exec('PRAGMA foreign_keys = OFF');
  try {
    transaction(db, () => {
      const known = new Set(userTables(db));
      for (const t of Object.keys(data.tables)) if (!known.has(t)) throw new Error(`Unbekannte Tabelle im Export: ${t}`);
      for (const t of userTables(db)) {
        const list = data.tables[t];
        if (!list) continue;
        const cols = new Set(db.all<{ name: string }>(`PRAGMA main.table_info(${ident(t)})`).map((c) => c.name));
        db.run(`DELETE FROM main.${ident(t)}`);
        for (const r of list) {
          const keys = Object.keys(r);
          for (const k of keys) if (!cols.has(k)) throw new Error(`Unbekannte Spalte ${t}.${k}`);
          db.run(`INSERT INTO main.${ident(t)} (${keys.map(ident).join(',')}) VALUES (${keys.map(() => '?').join(',')})`, keys.map((k) => r[k]));
          rows++;
        }
      }
      const fk = db.all('PRAGMA main.foreign_key_check');
      if (fk.length) throw new Error(`Der Export enthält ${fk.length} ungültige Verweise.`);
    });
  } finally {
    db.exec('PRAGMA foreign_keys = ON');
  }
  if (Number(value(db, 'SELECT count(*) FROM main.schema_migrations')) === 0) throw new Error('Export ohne Migrationsverlauf.');
  return { rows };
}
