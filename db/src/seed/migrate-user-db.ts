// Legt user.sqlite an oder migriert sie (Node-Variante für Kommandozeile und Tests).
// Die eigentliche Logik steckt in src/store/migrate.ts und läuft unverändert auch in der App.
// Aufruf: node src/seed/migrate-user-db.ts <pfad/user.sqlite> [sicherungsordner]
import { readFileSync, readdirSync, mkdirSync, statSync } from 'node:fs';
import { dirname, join, resolve, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { nodeDb } from '../store/node-adapter.ts';
import { migrate, migrationsFromFiles, type Migration } from '../store/migrate.ts';
import { findOrphans as findOrphansIn, type Orphan } from '../store/orphans.ts';
import { literal } from '../store/sqldb.ts';

const HERE = dirname(fileURLToPath(import.meta.url));
const MIGRATIONS = resolve(HERE, '../../migrations/user');

export interface MigrationResult { applied: string[]; backup: string | null; version: number }

export function loadMigrations(dir = MIGRATIONS): Migration[] {
  const files: Record<string, string> = {};
  for (const f of readdirSync(dir)) if (f.endsWith('.sql')) files[f] = readFileSync(join(dir, f), 'utf8');
  return migrationsFromFiles(files);
}

export function listMigrations(): { version: number; name: string; file: string }[] {
  return loadMigrations().map((m) => ({ version: m.version, name: m.name, file: join(MIGRATIONS, m.name + '.sql') }));
}

export function migrateUserDb(path: string, backupDir = join(dirname(path), 'backups'), now = () => new Date().toISOString(),
  migrations: Migration[] = loadMigrations()): MigrationResult {
  const db = nodeDb(path);
  try {
    const r = migrate(db, migrations, {
      now,
      backup: (from) => {
        mkdirSync(backupDir, { recursive: true });
        const file = join(backupDir, `${basename(path, '.sqlite')}-v${from}-${now().replace(/[:.]/g, '-')}.sqlite`);
        db.exec(`VACUUM INTO ${literal(file)}`);
        return { location: file, size: statSync(file).size };
      },
    });
    return { applied: r.applied, backup: r.backup?.location ?? null, version: r.version };
  } finally {
    db.close();
  }
}

/** Findet Verweise der Nutzerdatenbank auf Lernziele/Übungen, die es im Inhalt nicht (mehr) gibt. */
export function findOrphans(userPath: string, contentPath: string): Orphan[] {
  const db = nodeDb(userPath);
  try {
    db.exec(`ATTACH DATABASE ${literal(contentPath)} AS content`);
    return findOrphansIn(db, 'content');
  } finally {
    db.close();
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const p = process.argv[2];
  if (!p) { console.error('Pfad zur user.sqlite angeben'); process.exit(1); }
  const r = migrateUserDb(resolve(p), process.argv[3] ? resolve(process.argv[3]) : undefined);
  console.log(`Schema-Version ${r.version}; angewendet: ${r.applied.join(', ') || 'keine'}${r.backup ? `; Sicherung: ${r.backup}` : ''}`);
}
