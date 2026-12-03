// Fingerstyle-Bibliothek (Werkzeug 15, Roadmap 5.1): Muster als Noten und Tabulatur, PIMA-Angaben, Tempo-Leiter, Wiedergabe.
import { useRef, useState } from 'react';
import { Link } from 'react-router';
import { PATTERNS, realize } from '../engine/fingerstyle.ts';
import { Staff } from '../music-ui/Staff.tsx';
import { playSound, type Playback } from '../audio/audio.ts';
import { Button } from '../ui/index.tsx';
import { Check, Select } from './controls.tsx';
import s from './tools.module.css';

const SEQUENCES = [
  { value: 'C Am Dm G7', label: 'C – Am – Dm – G7' },
  { value: 'C Am G C', label: 'C – Am – G – C' },
  { value: 'G Em C D', label: 'G – Em – C – D' },
  { value: 'Am Dm E Am', label: 'Am – Dm – E – Am' },
  { value: 'E A E7 A', label: 'E – A – E7 – A' },
  { value: 'C C G7 C', label: 'C – C – G7 – C' },
];

export default function Fingerstyle() {
  const [pid, setPid] = useState('pima');
  const [seq, setSeq] = useState(SEQUENCES[0].value);
  const [tab, setTab] = useState(true);
  const [ladder, setLadder] = useState({ from: 50, to: 90, step: 5 });
  const [bpm, setBpm] = useState(50);
  const pb = useRef<Playback | null>(null);
  const p = PATTERNS.find((x) => x.id === pid)!;
  const r = realize(pid, seq.split(' '));
  const fingers = r.bars[0].slots.map((sl) => sl.notes.map((n) => n.finger).join('+')).join(' ');

  const play = () => {
    pb.current?.stop();
    const eighth = 30 / bpm;
    const slots = r.bars.flatMap((b) => b.slots);
    pb.current = playSound({ timbre: 'guitar', bpm: 60, events: slots.map((sl, i) => ({ midi: sl.notes.map((n) => n.midi), at: i * eighth, dur: eighth * 3 })) });
  };
  const rungs: number[] = [];
  for (let t = ladder.from; t <= ladder.to && rungs.length < 30; t += Math.max(1, ladder.step)) rungs.push(t);
  const num = (label: string, v: number, f: (n: number) => void) => (
    <label className={s.control}><span className={s.controlLabel}>{label}</span>
      <input className={s.number} type="number" min={30} max={200} value={v} onChange={(e) => f(Math.max(30, Math.min(200, Number(e.target.value) || 30)))} /></label>
  );

  return (
    <div>
      <div className={s.controls}>
        <Select label="Muster" value={pid} onChange={setPid} options={PATTERNS.map((x) => ({ value: x.id, label: x.name }))} />
        <Select label="Akkordfolge" value={seq} onChange={setSeq} options={SEQUENCES} />
        <Check label="Tabulatur zeigen" checked={tab} onChange={setTab} />
      </div>
      <p className={s.info}>{p.description}</p>
      <p className={s.info} aria-label="Anschlagfolge je Takt"><strong>Anschlag je Takt ({p.meter}):</strong> {fingers}. p = Daumen (pulgar), i = Zeigefinger (índice), m = Mittelfinger (medio), a = Ringfinger (anular).</p>
      <Staff source={r.source} time={r.meter} tab={tab} caption={`${p.name} über ${seq.split(' ').join(' – ')}. Bass mit dem Daumen, i/m/a auf den Saiten 3/2/1.`} />
      <div className={s.row}>
        <Button variant="primary" onClick={play}>Bei {bpm} anhören</Button>
        <Button onClick={() => pb.current?.stop()}>Anhalten</Button>
      </div>

      <h2 className={s.controlLabel}>Tempo-Leiter</h2>
      <div className={s.controls}>
        {num('Start', ladder.from, (from) => setLadder({ ...ladder, from }))}
        {num('Ziel', ladder.to, (to) => setLadder({ ...ladder, to }))}
        {num('Schritt', ladder.step, (step) => setLadder({ ...ladder, step: Math.min(step, 20) }))}
      </div>
      <div className={s.row} role="group" aria-label="Stufen der Tempo-Leiter">
        {rungs.map((t) => <Button key={t} variant={t === bpm ? 'primary' : 'text'} aria-pressed={t === bpm} onClick={() => setBpm(t)}>{t}</Button>)}
      </div>
      <p className={s.info}>Eine Stufe gilt als geschafft, wenn das Muster dreimal hintereinander gleichmäßig und locker klingt; erst dann eine Stufe höher. Verspannt sich die Hand, eine Stufe zurück.</p>
      {p.exercise && <p className={s.info}>Das erreichte Tempo festhalten: <Link to={`/ueben/${p.exercise}`}>zur Übung mit Tempo-Leiter</Link>.</p>}
    </div>
  );
}
