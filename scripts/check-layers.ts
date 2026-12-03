// Prüft die Schichtenregel aus SOFTWARE_ARCHITECTURE 5: Abhängigkeiten zeigen nur nach unten.
// Aufruf: node scripts/check-layers.ts
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

// Ordner → verbotene Ziele (Pfadanfänge relativ zum Repository)
const RULES: [from: string, forbidden: string[]][] = [
  ['db/', ['app/']],
  ['app/src/engine/', ['app/src/routes/', 'app/src/layout/', 'app/src/ui/', 'app/src/music-ui/', 'app/src/tools/', 'app/src/data/', 'app/src/audio/']],
  ['app/src/ui/', ['app/src/routes/', 'app/src/layout/', 'app/src/tools/', 'app/src/data/', 'app/src/lesson/']],
  ['app/src/music-ui/', ['app/src/routes/', 'app/src/layout/', 'app/src/tools/', 'app/src/data/', 'app/src/lesson/']],
  ['app/src/data/', ['app/src/routes/', 'app/src/layout/', 'app/src/ui/', 'app/src/music-ui/', 'app/src/tools/', 'app/src/lesson/']],
  ['app/src/audio/', ['app/src/routes/', 'app/src/layout/', 'app/src/ui/', 'app/src/tools/', 'app/src/data/']],
  ['app/src/exercise/', ['app/src/routes/', 'app/src/layout/', 'app/src/tools/', 'app/src/data/', 'app/src/lesson/']],
  ['app/src/layout/', ['app/src/routes/', 'app/src/tools/', 'app/src/lesson/']],
];

function* files(dir: string): Generator<string> {
  for (const f of readdirSync(dir)) {
    if (f === 'node_modules' || f === 'dist' || f === 'out') continue;
    const p = join(dir, f);
    if (statSync(p).isDirectory()) yield* files(p);
    else if (/\.(ts|tsx)$/.test(f)) yield p;
  }
}

const problems: string[] = [];
for (const base of ['db', 'app/src']) {
  for (const file of files(join(ROOT, base))) {
    const rel = relative(ROOT, file).replace(/\\/g, '/');
    const rule = RULES.find(([from]) => rel.startsWith(from));
    if (!rule) continue;
    for (const m of readFileSync(file, 'utf8').matchAll(/(?:import|export)[^'"]*?from\s+['"](\.[^'"]+)['"]/g)) {
      const target = relative(ROOT, resolve(dirname(file), m[1])).replace(/\\/g, '/');
      const bad = rule[1].find((f) => target.startsWith(f));
      if (bad) problems.push(`${rel}: importiert ${m[1]} (Schicht ${bad} ist für ${rule[0]} verboten)`);
    }
  }
}

if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log('Schichtenregel eingehalten.');
