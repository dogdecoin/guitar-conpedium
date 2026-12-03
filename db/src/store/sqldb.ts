// Gemeinsame, laufzeitunabhängige Datenbankschnittstelle.
// Implementiert von node:sqlite (Build, Tests) und SQLite-WASM (App, Daten-Worker).
// So laufen Migrationen, Export und Abfragen überall mit demselben Code (Architektur 7.3).

export type SqlValue = string | number | bigint | null | Uint8Array;
export type Row = Record<string, SqlValue>;

export interface SqlDb {
  /** Führt eine oder mehrere Anweisungen ohne Parameter aus. */
  exec(sql: string): void;
  /** Liefert alle Zeilen als Objekte. */
  all<T = Row>(sql: string, params?: readonly SqlValue[]): T[];
  /** Führt eine Anweisung mit Parametern aus. */
  run(sql: string, params?: readonly SqlValue[]): { changes: number; lastInsertRowid: number };
}

export function first<T = Row>(db: SqlDb, sql: string, params?: readonly SqlValue[]): T | undefined {
  return db.all<T>(sql, params)[0];
}

export function value<T extends SqlValue = SqlValue>(db: SqlDb, sql: string, params?: readonly SqlValue[]): T | undefined {
  const r = db.all<Row>(sql, params)[0];
  return r ? (Object.values(r)[0] as T) : undefined;
}

/** Führt fn in einer Transaktion aus; bei Fehler wird zurückgerollt und der Fehler weitergegeben. */
export function transaction<T>(db: SqlDb, fn: () => T): T {
  db.exec('BEGIN');
  try {
    const r = fn();
    db.exec('COMMIT');
    return r;
  } catch (e) {
    db.exec('ROLLBACK');
    throw e;
  }
}

/** Setzt einen Bezeichner sicher in Anführungszeichen (nur für geprüfte Tabellen- und Spaltennamen). */
export function ident(name: string): string {
  return '"' + name.replace(/"/g, '""') + '"';
}

/** SQL-Zeichenkettenliteral (für Dateinamen in VACUUM INTO / ATTACH, die keine Parameter erlauben). */
export function literal(s: string): string {
  return "'" + s.replace(/'/g, "''") + "'";
}

export const isoNow = (): string => new Date().toISOString();
