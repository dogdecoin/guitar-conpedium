// Skalen-Explorer (Werkzeug 4): Aufbau, Töne, Klang und Griffbrettlage jeder Tonleiter; Modi mit ihrer Elternskala.
import { useState } from 'react';
import { intervalSemitones, invertInterval, parseIntervalId, transpose } from '../../../db/src/music/core.ts';
import { SCALES } from '../../../db/src/music/catalog.ts';
import { degreeLabel, fretboardMarks, noteName, scaleTones } from '../music-ui/theory.ts';
import { useNaming } from '../music-ui/naming.tsx';
import { Fretboard } from '../music-ui/Fretboard.tsx';
import { Staff } from '../music-ui/Staff.tsx';
import { Button, Label } from '../ui/index.tsx';
import { closeMidis, playLine, writtenPitch } from './music.ts';
import { ROOT_NAMES } from './Akkordlabor.tsx';
import { Select } from './controls.tsx';
import s from './tools.module.css';

const FAMILY: Record<string, string> = { diatonic: 'Dur', mode: 'Kirchentonart', minor: 'Moll', melodic_minor_mode: 'Modus von melodisch Moll', harmonic_minor_mode: 'Modus von harmonisch Moll', pentatonic: 'Pentatonik', blues: 'Blues', symmetric: 'symmetrisch', chromatic: 'chromatisch', other: 'weitere' };
const STEP: Record<number, string> = { 1: 'H', 2: 'G', 3: '1½', 4: '2' };

export default function SkalenExplorer() {
  const naming = useNaming();
  const [root, setRoot] = useState('C');
  const [id, setId] = useState('dorian');
  const [labels, setLabels] = useState<'name' | 'degree'>('name');
  const [to, setTo] = useState(12);
  const sc = SCALES.find((x) => x.id === id)!;
  let st: ReturnType<typeof scaleTones> = null;
  try { st = scaleTones(root, id); } catch { st = null; }
  if (!st) return <p className={s.info}>Nicht schreibbar über {root}.</p>;
  const ivs = sc.formula;
  const midis = closeMidis(st.root, ivs);
  const up = [...midis, midis[0] + 12];
  const notesUp = [...st.tones.map((t) => t.note), st.root];
  const semis = ivs.map((iv) => intervalSemitones(parseIntervalId(iv)));
  const steps = [...semis.slice(1), 12].map((x, i) => x - semis[i]);
  const parent = sc.parent ? SCALES.find((x) => x.id === sc.parent) : undefined;
  let parentRoot = null;
  if (parent && sc.mode_number && sc.mode_number > 1) {
    try { parentRoot = transpose(st.root, invertInterval(parseIntervalId(parent.formula[sc.mode_number - 1]))); } catch { parentRoot = null; }
  }
  const marks = fretboardMarks(st.tones, 0, to, naming, labels);
  return (
    <div>
      <div className={s.controls}>
        <Select label="Grundton" value={root} onChange={setRoot} options={ROOT_NAMES.map((x) => ({ value: x, label: x }))} />
        <Select label="Tonleiter" value={id} onChange={setId} options={SCALES.map((x) => ({ value: x.id, label: `${x.name_de} · ${FAMILY[x.family] ?? x.family}` }))} />
        <Select label="Beschriftung" value={labels} onChange={setLabels} options={[{ value: 'name', label: 'Tonnamen' }, { value: 'degree', label: 'Stufen' }]} />
        <Select label="Bünde" value={to} onChange={setTo} options={[{ value: 5, label: '0 bis 5' }, { value: 12, label: '0 bis 12' }, { value: 15, label: '0 bis 15' }]} />
      </div>
      <p className={s.tempo}>{noteName(st.root, naming)} {sc.name_de}</p>
      <p className={s.info}>{sc.description_de}</p>
      <Label as="h3">Aufbau</Label>
      <p className={s.info}>
        Töne: <strong>{st.tones.map((t) => noteName(t.note, naming)).join(' ')}</strong><br />
        Stufen im Vergleich zu Dur: {ivs.map(degreeLabel).join(' ')}<br />
        Schritte: {steps.map((x) => STEP[x] ?? `${x}`).join(' – ')} <span className={s.stringMeta}>(H = Halbton, G = Ganzton, 1½ = übermäßige Sekunde bzw. kleine Terz)</span>
      </p>
      {parent && sc.mode_number && (
        <p className={s.info}>{sc.mode_number}. Modus von {parent.name_de}{parentRoot ? `: dieselben Töne wie ${noteName(parentRoot, naming)} ${parent.name_de}, aber mit ${noteName(st.root, naming)} als Grundton.` : '.'}</p>
      )}
      <Staff source={`${notesUp.map((n, i) => writtenPitch(n, up[i])).join(' ')}/8 |`} time="frei" caption="Eine Oktave aufwärts (oktavierender Violinschlüssel)." />
      <div className={s.row}>
        <Button variant="primary" onClick={() => playLine(up)}>Aufwärts hören</Button>
        <Button onClick={() => playLine([...up].reverse())}>Abwärts hören</Button>
      </div>
      <Fretboard marks={marks} from={0} to={to} title={`${noteName(st.root, naming)} ${sc.name_de} auf dem Griffbrett`} caption="Grundton gefüllt; alle Töne bis zum gewählten Bund." />
    </div>
  );
}
