// SqlDb-Implementierung über SQLite-WASM (oo1-API).
import type { Database } from '@sqlite.org/sqlite-wasm';
import type { SqlDb, SqlValue } from '../../../../db/src/store/sqldb.ts';

export function wasmDb(db: Database): SqlDb {
  // Die oo1-API hat viele Überladungen; hier wird nur die Objekt-Zeilenform benutzt.
  const exec = db.exec.bind(db) as unknown as (o: object) => unknown;
  const bind = (params: readonly SqlValue[]) => (params.length ? (params as SqlValue[]) : undefined);
  return {
    exec: (sql) => { exec({ sql }); },
    all: <T>(sql: string, params: readonly SqlValue[] = []) =>
      exec({ sql, bind: bind(params), rowMode: 'object', returnValue: 'resultRows' }) as T[],
    run: (sql, params = []) => {
      exec({ sql, bind: bind(params) });
      const id = exec({ sql: 'SELECT last_insert_rowid() AS id', rowMode: 'object', returnValue: 'resultRows' }) as { id: number | bigint }[];
      return { changes: db.changes(), lastInsertRowid: Number(id[0].id) };
    },
  };
}
