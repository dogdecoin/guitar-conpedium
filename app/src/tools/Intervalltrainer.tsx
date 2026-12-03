// Intervalltrainer (Werkzeug 6, freie Nutzung): Intervall über einem Grundton bilden, sehen und hören.
// Die Hör- und Theorieübungen mit Auswertung stehen darunter als Übungen.
import { useState } from 'react';
import { transpose, invertInterval, intervalNameDe, intervalSemitones, parseIntervalId, pc, type Note } from '../../../db/src/music/core.ts';
import { Staff } from '../music-ui/Staff.tsx';
import { noteByGermanName, noteName } from '../music-ui/theory.ts';
import { useNaming } from '../music-ui/naming.tsx';
import { playSound } from '../audio/audio.ts';
import { Button } from '../ui/index.tsx';
import { notationPitch, spelledOctave } from '../engine/generators/common.ts';
import { Select } from './controls.tsx';
import s from './tools.module.css';

const ROOTS = ['C', 'Cis', 'Des', 'D', 'Es', 'E', 'F', 'Fis', 'Ges', 'G', 'As', 'A', 'B', 'H'];
const IVS = ['m2', 'M2', 'm3', 'M3', 'P4', 'A4', 'd5', 'P5', 'm6', 'M6', 'm7', 'M7', 'P8', 'm9', 'M9', 'm10', 'M10', 'P11', 'P12', 'm13', 'M13'];
/** Zusammengesetzte Intervalle werden für die Schreibweise auf ihr einfaches Intervall zurückgeführt (None → Sekunde usw.). */
const simple = (id: string) => id.replace(/(\d+)$/, (n) => (Number(n) > 8 ? String(Number(n) - 7) : n));
// Merklieder bewusst weggelassen: Sie sind kulturabhängig und lenken vom Klang des Intervalls selbst ab [D].

export default function Intervalltrainer() {
  const naming = useNaming();
  const [root, setRoot] = useState('C');
  const [iv, setIv] = useState('M3');
  const [dir, setDir] = useState<'up' | 'down'>('up');
  const [timbre, setTimbre] = useState<'piano' | 'guitar'>('piano');
  const r = noteByGermanName(root)!;
  let top: Note | null = null;
  try { top = dir === 'up' ? transpose(r, simple(iv)) : transpose(r, invertInterval(parseIntervalId(simple(iv)))); } catch { top = null; }
  const semis = intervalSemitones(parseIntervalId(iv));
  // Grundton klingend in Oktave 3 (geschrieben 4), bei „abwärts" liegt der zweite Ton darunter.
  const rootMidi = 48 + pc(r) + (dir === 'down' ? 12 : 0);
  const otherMidi = dir === 'up' ? rootMidi + semis : rootMidi - semis;
  const otherNote: Note | null = top;
  const pitch = (n: Note, midi: number) => notationPitch(n, spelledOctave(n, midi + 12));
  const source = otherNote ? `${pitch(r, rootMidi)}/2 ${pitch(otherNote, otherMidi)}/2 | [${pitch(r, rootMidi)} ${pitch(otherNote, otherMidi)}]/1 |` : '';
  const play = (kind: 'melodic' | 'harmonic') => playSound({ timbre, bpm: 60, events: kind === 'melodic'
    ? [{ midi: [rootMidi], at: 0, dur: 1 }, { midi: [otherMidi], at: 1, dur: 1.5 }]
    : [{ midi: [rootMidi, otherMidi], at: 0, dur: 2 }] });
  return (
    <div>
      <div className={s.controls}>
        <Select label="Grundton" value={root} onChange={setRoot} options={ROOTS.map((x) => ({ value: x, label: noteName(noteByGermanName(x)!, naming) }))} />
        <Select label="Intervall" value={iv} onChange={setIv} options={IVS.map((x) => ({ value: x, label: intervalNameDe(parseIntervalId(x)) }))} />
        <Select label="Richtung" value={dir} onChange={setDir} options={[{ value: 'up', label: 'aufwärts' }, { value: 'down', label: 'abwärts' }]} />
        <Select label="Klang" value={timbre} onChange={setTimbre} options={[{ value: 'piano', label: 'Klavier' }, { value: 'guitar', label: 'Gitarre' }]} />
      </div>
      {otherNote ? (
        <>
          <Staff source={source} time="frei" caption="Erst nacheinander (melodisch), dann zusammen (harmonisch)." />
          <p className={s.info} role="status">
            {intervalNameDe(parseIntervalId(iv))} {dir === 'up' ? 'über' : 'unter'} {noteName(r, naming)}: <strong>{noteName(otherNote, naming)}</strong>, {semis} Halbtöne.
            {dir === 'down' && ` Abwärts gezählt: Der Ton heißt wie die Umkehrung aufwärts (${intervalNameDe(invertInterval(parseIntervalId(iv)))}), liegt aber unter dem Grundton.`}
          </p>
          <div className={s.row}>
            <Button variant="primary" onClick={() => play('melodic')}>Nacheinander hören</Button>
            <Button onClick={() => play('harmonic')}>Zusammen hören</Button>
          </div>
        </>
      ) : <p className={s.info}>Dieses Intervall wäre über {noteName(r, naming)} nur mit dreifachen Vorzeichen schreibbar. Wähle einen anderen Grundton.</p>}
    </div>
  );
}
