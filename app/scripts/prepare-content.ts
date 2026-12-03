// Kopiert content.sqlite in den öffentlichen Ordner der App und schreibt ein Manifest mit Prüfsumme.
// Baut die Inhaltsdatenbank vorher, falls sie fehlt.
import { existsSync, readFileSync, writeFileSync, copyFileSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import { buildContentDb } from '../../db/src/seed/build-content-db.ts';

const HERE = dirname(fileURLToPath(import.meta.url));
const src = resolve(HERE, '../../db/out/content.sqlite');
const pub = resolve(HERE, '../public');

if (!existsSync(src) || process.argv.includes('--rebuild')) buildContentDb(src);
mkdirSync(pub, { recursive: true });
copyFileSync(src, resolve(pub, 'content.sqlite'));

const bytes = readFileSync(src);
const db = new DatabaseSync(src, { readOnly: true });
const meta = Object.fromEntries((db.prepare('SELECT key, value FROM content_meta').all() as { key: string; value: string }[]).map((r) => [r.key, r.value]));
db.close();
const manifest = {
  content_version: meta.content_version,
  built_at: meta.built_at,
  file_sha256: createHash('sha256').update(bytes).digest('hex'),
  bytes: bytes.length,
};
writeFileSync(resolve(pub, 'content-manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
console.log(`content.sqlite ${manifest.content_version} (${(bytes.length / 1024).toFixed(0)} KB) bereitgestellt`);
