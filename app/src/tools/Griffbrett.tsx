// Interaktives Griffbrett (Werkzeug 1): Stelle antippen → Ton hören und benennen; einen Ton überall zeigen.
import { useState } from 'react';
import { Fretboard, type FretPick } from '../music-ui/Fretboard.tsx';
import { fretboardMarks, noteName } from '../music-ui/theory.ts';
import { useNaming } from '../music-ui/naming.tsx';
import { playNote } from '../audio/audio.ts';
import { openMidi, STRING_NAME } from '../engine/generators/fretboard.ts';
import { pitchLabel, spellingsOfMidi } from './pitch.ts';
import { Select } from './controls.tsx';
import s from './tools.module.css';

const PCS = Array.from({ length: 12 }, (_, i) => i);

export default function Griffbrett() {
  const naming = useNaming();
  const [to, setTo] = useState(12);
  const [show, setShow] = useState<number | 'none'>('none');
  const [pick, setPick] = useState<{ string: number; fret: number } | null>(null);
  const pcLabel = (p: number) => spellingsOfMidi(60 + p).map((n) => noteName(n, naming)).join(' / ');
  const marks = show === 'none' ? [] : fretboardMarks(spellingsOfMidi(60 + show).slice(0, 1).map((note) => ({ note, iv: '1', role: 'root' })), 0, to, naming);
  const picks: FretPick[] = pick ? [{ ...pick, state: 'selected' }] : [];
  const midi = pick ? openMidi(pick.string) + pick.fret : null;
  return (
    <div>
      <div className={s.controls}>
        <Select label="Ton überall zeigen" value={show} onChange={setShow}
          options={[{ value: 'none' as const, label: 'keiner' }, ...PCS.map((p) => ({ value: p, label: pcLabel(p) }))]} />
        <Select label="Bünde" value={to} onChange={setTo} options={[{ value: 5, label: '0 bis 5' }, { value: 12, label: '0 bis 12' }, { value: 19, label: '0 bis 19' }]} />
      </div>
      <Fretboard marks={marks} from={0} to={to} title="Griffbrett, jede Stelle spielt ihren Ton"
        picks={picks} onPick={(p) => { setPick(p); playNote(openMidi(p.string) + p.fret); }} />
      <p className={s.info} role="status">
        {pick && midi !== null
          ? <>{STRING_NAME[pick.string]}, {pick.fret === 0 ? 'leer' : `Bund ${pick.fret}`}: <strong>{pitchLabel(midi, naming)}</strong> (klingend).</>
          : 'Tippe eine Stelle an, um den Ton zu hören und seinen Namen zu sehen.'}
      </p>
      {show !== 'none' && <p className={s.info}>{marks.length} Stellen für {pcLabel(show)} zwischen Bund 0 und {to}. Gleiche Tonnamen liegen jeweils 12 Bünde auseinander; dieselbe Tonhöhe findest du auf der nächsttieferen Saite fünf Bünde weiter oben (zwischen G- und H-Saite vier).</p>}
    </div>
  );
}
