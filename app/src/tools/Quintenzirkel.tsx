// Quintenzirkel (Werkzeug 5): Tonarten mit Vorzeichen, Parallel- und Varianttonart, leitereigene Akkorde mit Stufen und Funktionen.
import { useState } from 'react';
import { parseNoteId, spell, type Note } from '../../../db/src/music/core.ts';
import { SCALES, CHORDS } from '../../../db/src/music/catalog.ts';
import { allKeys, diatonicChords, type KeyDef } from '../../../db/src/music/keys.ts';
import { noteName } from '../music-ui/theory.ts';
import { useNaming } from '../music-ui/naming.tsx';
import { Label, Table } from '../ui/index.tsx';
import { Select } from './controls.tsx';
import s from './tools.module.css';

const KEYS = allKeys();
const SIZE = 340, C = SIZE / 2, R_OUT = 138, R_IN = 92;

export default function Quintenzirkel() {
  const naming = useNaming();
  const [sel, setSel] = useState('C-major');
  const [size, setSize] = useState<3 | 4>(3);
  const key = KEYS.find((k) => k.id === sel)!;
  const label = (k: KeyDef) => (k.mode === 'major' ? noteName(k.tonic, naming) : noteName(k.tonic, naming).toLowerCase());
  const pos = (f: number) => ((f % 12) + 12) % 12;
  const xy = (p: number, r: number) => [C + r * Math.sin((p * Math.PI) / 6), C - r * Math.cos((p * Math.PI) / 6)];
  const ring = (mode: 'major' | 'minor', r: number) => Array.from({ length: 12 }, (_, p) => {
    const ks = KEYS.filter((k) => k.mode === mode && pos(k.fifths) === p).sort((a, b) => b.fifths - a.fifths);
    const [x, y] = xy(p, r);
    return (
      <g key={mode + p}>
        {ks.map((k, j) => (
          <text key={k.id} x={x} y={y + (ks.length > 1 ? (j - 0.5) * 16 : 0) + 5} textAnchor="middle" role="button" tabIndex={0}
            aria-label={`${k.name_de}, ${sigText(k)}`} aria-pressed={k.id === sel}
            className={k.id === sel ? 'qz-sel' : 'qz-key'} onClick={() => setSel(k.id)}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSel(k.id); } }}
            style={{ cursor: 'pointer', font: mode === 'major' ? 'var(--type-h3, 600 17px serif)' : 'var(--type-ui)', fill: k.id === sel ? 'var(--green)' : 'currentColor', fontWeight: k.id === sel ? 700 : undefined }}>
            {label(k)}
          </text>
        ))}
      </g>
    );
  });
  const scaleIds = key.mode === 'major' ? ['major'] : ['natural_minor', 'harmonic_minor', 'melodic_minor'];
  const chords = diatonicChords(key).filter((d) => d.size === size);
  const rel = KEYS.find((k) => k.id === key.relative)!;
  const variant = key.variant ? KEYS.find((k) => k.id === key.variant) : undefined;
  return (
    <div>
      <div className={s.row} style={{ alignItems: 'flex-start', gap: 'var(--space-4, 32px)' }}>
        <svg viewBox={`0 0 ${SIZE} ${SIZE}`} width={SIZE} style={{ maxWidth: '100%' }} aria-label="Quintenzirkel: außen Dur, innen Moll. Eine Tonart wählen.">
          <circle cx={C} cy={C} r={R_OUT + 26} fill="none" stroke="var(--rule-strong)" />
          <circle cx={C} cy={C} r={(R_OUT + R_IN) / 2 - 2} fill="none" stroke="var(--rule)" />
          <circle cx={C} cy={C} r={R_IN - 26} fill="none" stroke="var(--rule)" />
          {ring('major', R_OUT)}
          {ring('minor', R_IN)}
          <text x={C} y={C + 5} textAnchor="middle" style={{ font: 'var(--type-ui-small)', fill: 'var(--ink-3)' }}>{key.fifths > 0 ? `${key.fifths} ♯` : key.fifths < 0 ? `${-key.fifths} ♭` : 'keine Vorzeichen'}</text>
        </svg>
        <div className={s.info} style={{ flex: '1 1 260px' }}>
          <p className={s.tempo} style={{ fontSize: '2rem' }}>{key.name_de}</p>
          <p>Vorzeichen: {sigText(key, naming)}<br />
            Paralleltonart: <a href="#qz" onClick={(e) => { e.preventDefault(); setSel(rel.id); }}>{rel.name_de}</a> (gleiche Vorzeichen)<br />
            {variant ? <>Varianttonart: <a href="#qz" onClick={(e) => { e.preventDefault(); setSel(variant.id); }}>{variant.name_de}</a> (gleicher Grundton)</> : 'Varianttonart: nur mit mehr als sieben Vorzeichen notierbar'}</p>
          {scaleIds.map((sid) => (
            <p key={sid}>{SCALES.find((x) => x.id === sid)!.name_de}: <strong>{spell(key.tonic, SCALES.find((x) => x.id === sid)!.formula).map((n: Note) => noteName(n, naming)).join(' ')}</strong></p>
          ))}
        </div>
      </div>
      <Label as="h3">Leitereigene Akkorde</Label>
      <div className={s.controls}>
        <Select label="Akkorde" value={size} onChange={setSize} options={[{ value: 3, label: 'Dreiklänge' }, { value: 4, label: 'Vierklänge' }]} />
      </div>
      <Table caption={`Leitereigene ${size === 3 ? 'Dreiklänge' : 'Vierklänge'} in ${key.name_de}`}>
        <thead><tr><th>Stufe</th><th>Akkord</th><th>Funktion</th>{key.mode === 'minor' && <th>Tonleiter</th>}</tr></thead>
        <tbody>
          {chords.map((d) => (
            <tr key={d.scale + d.degree}>
              <td>{d.roman}</td>
              <td>{noteName(d.root, naming)}{CHORDS.find((c) => c.id === d.chordType)?.symbol}</td>
              <td>{d.fn ?? '–'}</td>
              {key.mode === 'minor' && <td>{SCALES.find((x) => x.id === d.scale)!.name_de}</td>}
            </tr>
          ))}
        </tbody>
      </Table>
      <p className={s.info}>Funktionen nach der Funktionstheorie: T Tonika, S Subdominante, D Dominante, p Parallele, Dv verkürzte Dominante; kleine Buchstaben für Moll.</p>
    </div>
  );
}

function sigText(k: KeyDef, naming: 'de' | 'intl' = 'de'): string {
  if (!k.signature.length) return 'keine';
  return `${k.signature.length} ${k.fifths > 0 ? 'Kreuz' : k.fifths < 0 ? (k.signature.length === 1 ? 'B' : 'Be') : ''} (${k.signature.map((n) => noteName(parseNoteId(n), naming)).join(', ')})`;
}
