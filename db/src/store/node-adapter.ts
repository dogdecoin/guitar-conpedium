// SqlDb-Implementierung über node:sqlite (Build-Skripte und Tests).
import { DatabaseSync } from 'node:sqlite';
import type { SqlDb, SqlValue } from './sqldb.ts';

export function nodeDb(path = ':memory:'): SqlDb & { raw: DatabaseSync; close(): void } {
  const raw = new DatabaseSync(path);
  return {
    raw,
    exec: (sql) => raw.exec(sql),
    all: <T>(sql: string, params: readonly SqlValue[] = []) => raw.prepare(sql).all(...(params as never[])) as T[],
    run: (sql, params = []) => {
      const r = raw.prepare(sql).run(...(params as never[]));
      return { changes: Number(r.changes), lastInsertRowid: Number(r.lastInsertRowid) };
    },
    close: () => raw.close(),
  };
}
