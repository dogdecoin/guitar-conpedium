// Schlüssel-Wert-Einstellungen der Nutzerdatenbank (app_settings), als JSON gespeichert.
import { type SqlDb, isoNow } from '../../../../db/src/store/sqldb.ts';

export function getSetting<T>(db: SqlDb, key: string): T | undefined {
  const r = db.all<{ value_json: string }>('SELECT value_json FROM main.app_settings WHERE key=?', [key])[0];
  return r ? (JSON.parse(r.value_json) as T) : undefined;
}

export function setSetting(db: SqlDb, key: string, v: unknown, now = isoNow()): void {
  db.run('INSERT INTO main.app_settings(key,value_json,updated_at) VALUES (?,?,?) ON CONFLICT(key) DO UPDATE SET value_json=excluded.value_json, updated_at=excluded.updated_at',
    [key, JSON.stringify(v), now]);
}
