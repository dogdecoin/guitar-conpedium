// Schreibt den Inhalt von content.sqlite als lesbares SQL (INSERT-Anweisungen), z. B. für Reviews und Diffs.
// Aufruf: node src/seed/dump-seed-sql.ts <content.sqlite> <ausgabe.sql>
import { DatabaseSync } from 'node:sqlite';
import { writeFileSync } from 'node:fs';

const [src, out] = process.argv.slice(2);
const db = new DatabaseSync(src, { readOnly: true });
const lit = (v: unknown) => v === null ? 'NULL' : typeof v === 'number' || typeof v === 'bigint' ? String(v) : `'${String(v).replace(/'/g, "''")}'`;
// Reihenfolge entspricht der Abhängigkeit der Fremdschlüssel (wie in der Migration)
// Volltextindex (FTS5, virtuelle Tabelle samt Schattentabellen) wird beim Bau aus den Lektionen erzeugt und hier nicht ausgegeben.
const fts = (db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND sql LIKE 'CREATE VIRTUAL TABLE%'").all() as { name: string }[]).map((r) => r.name);
const tables = (db.prepare("SELECT name FROM sqlite_master WHERE type='table' ORDER BY rowid").all() as { name: string }[]).map((r) => r.name)
  .filter((n) => !fts.some((f) => n === f || n.startsWith(f + '_')));
const lines = ['-- Seed-Daten für content.sqlite (automatisch erzeugt aus build-content-db.ts; nicht von Hand bearbeiten)', 'PRAGMA foreign_keys = OFF;', 'BEGIN;'];
for (const t of tables) {
  const rows = db.prepare(`SELECT * FROM "${t}" ORDER BY rowid`).all() as Record<string, unknown>[];
  if (!rows.length) continue;
  lines.push('', `-- ${t} (${rows.length})`);
  const cols = Object.keys(rows[0]);
  for (const r of rows) {
    // Bauzeitpunkt weglassen, damit die Datei nur bei echten Inhaltsänderungen abweicht.
    if (t === "content_meta" && r.key === "built_at") continue;
    lines.push(`INSERT INTO ${t}(${cols.join(',')}) VALUES (${cols.map((c) => lit(r[c])).join(',')});`);
  }
}
lines.push('COMMIT;', 'PRAGMA foreign_keys = ON;', '');
writeFileSync(out, lines.join('\n'));
console.log(`${out}: ${lines.length} Zeilen`);
