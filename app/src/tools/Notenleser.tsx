// Notenleser (Werkzeug 11, Grundform): eine Note im oktavierenden Violinschlüssel, auf Wunsch aufgelöst
// mit Namen, Griffstellen und Klang. Gitarre klingt eine Oktave tiefer als notiert.
import { useState } from 'react';
import { Staff } from '../music-ui/Staff.tsx';
import { Fretboard } from '../music-ui/Fretboard.tsx';
import { noteName } from '../music-ui/theory.ts';
import { useNaming } from '../music-ui/naming.tsx';
import { playNote } from '../audio/audio.ts';
import { Button } from '../ui/index.tsx';
import { positionsOfMidi, STRING_NAME } from '../engine/generators/fretboard.ts';
import { notationPitch, spelledOctave } from '../engine/generators/common.ts';
import { spellingsOfMidi } from './pitch.ts';
import { Check, Select } from './controls.tsx';
import s from './tools.module.css';

const RANGES = [
  { value: 'ilage', label: 'I. Lage (klingend E2 bis A4)', lo: 40, hi: 69, to: 4 },
  { value: 'system', label: 'im System (geschrieben E4 bis F5)', lo: 52, hi: 65, to: 12 },
  { value: 'tief', label: 'Hilfslinien unten (geschrieben E3 bis D4)', lo: 40, hi: 50, to: 12 },
  { value: 'hoch', label: 'Hilfslinien oben (geschrieben G5 bis H6)', lo: 67, hi: 83, to: 19 },
];

function randomPitch(lo: number, hi: number, accidentals: boolean, last: number | null): number {
  for (;;) {
    const m = lo + Math.floor(Math.random() * (hi - lo + 1));
    if (m === last) continue;
    if (!accidentals && spellingsOfMidi(m)[0].accidental !== 0) continue;
    return m;
  }
}

export default function Notenleser() {
  const naming = useNaming();
  const [rangeId, setRangeId] = useState('ilage');
  const [acc, setAcc] = useState(false);
  const range = RANGES.find((r) => r.value === rangeId)!;
  const [midi, setMidi] = useState(() => randomPitch(range.lo, range.hi, false, null));
  const [variant, setVariant] = useState(0);
  const [shown, setShown] = useState(false);
  const spellings = spellingsOfMidi(midi);
  const n = spellings[variant % spellings.length];
  const written = midi + 12;
  const next = (r = range, a = acc) => { setMidi((m) => randomPitch(r.lo, r.hi, a, m)); setVariant(Math.floor(Math.random() * 2)); setShown(false); };
  const positions = positionsOfMidi(midi, 0, range.to);
  return (
    <div>
      <div className={s.controls}>
        <Select label="Bereich" value={rangeId} onChange={(v) => { setRangeId(v); next(RANGES.find((r) => r.value === v)!); }} options={RANGES} />
        <Check label="mit Versetzungszeichen" checked={acc} onChange={(v) => { setAcc(v); next(range, v); }} />
      </div>
      <Staff source={`${notationPitch(n, spelledOctave(n, written))}/1 |`} time="frei" caption="Oktavierender Violinschlüssel: klingt eine Oktave tiefer als notiert." />
      <div className={s.row}>
        {!shown && <Button variant="primary" onClick={() => { setShown(true); playNote(midi); }}>Auflösen</Button>}
        <Button variant={shown ? 'primary' : 'secondary'} onClick={() => next()}>Nächste Note</Button>
        <Button onClick={() => playNote(midi)}>Anhören</Button>
      </div>
      {shown && (
        <>
          <p className={s.info} role="status">
            <strong>{noteName(n, naming)}</strong>, notiert {noteName(n, naming)}{spelledOctave(n, written)}, klingend {noteName(n, naming)}{spelledOctave(n, midi)}.{' '}
            {positions.length ? `Griffstellen bis Bund ${range.to}: ${positions.map((p) => `${STRING_NAME[p.string]} ${p.fret === 0 ? 'leer' : 'Bund ' + p.fret}`).join('; ')}.` : ''}
          </p>
          <Fretboard marks={positions.map((p) => ({ ...p, label: noteName(n, naming), role: 'root' as const }))} from={0} to={Math.max(5, range.to)} title="Griffstellen der Note" />
        </>
      )}
    </div>
  );
}
