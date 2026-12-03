// Gehörlabor (Werkzeug 7, Roadmap 5.2): Schlüsse und Stufenfolgen frei anhören; geübt wird in den Übungen darunter.
import { useRef, useState } from 'react';
import { CADENCES, cadencePhrase, chordEvents, ROOT_DEG, triadDegrees } from '../engine/generators/ear2.ts';
import { rng } from '../engine/rng.ts';
import { playSound, type Playback } from '../audio/audio.ts';
import type { Sound } from '../engine/types.ts';
import { Button } from '../ui/index.tsx';
import { Check, Select } from './controls.tsx';
import s from './tools.module.css';

const TONICS = [['C', 60], ['D', 62], ['E', 64], ['F', 65], ['G', 55], ['A', 57]] as const;
const DEGREES = ['I', 'ii', 'iii', 'IV', 'V', 'vi'];

export default function Gehoerlabor() {
  const [tonic, setTonic] = useState<number>(60);
  const [timbre, setTimbre] = useState<Sound['timbre']>('piano');
  const [seq, setSeq] = useState<{ rn: string; bass: number }[]>([{ rn: 'I', bass: 1 }, { rn: 'vi', bass: 6 }, { rn: 'IV', bass: 4 }, { rn: 'V', bass: 5 }]);
  const [sixth, setSixth] = useState(false);
  const pb = useRef<Playback | null>(null);
  const play = (events: Sound['events']) => { pb.current?.stop(); pb.current = playSound({ timbre, bpm: 72, events }); };
  const name = (c: { rn: string; bass: number }) => (c.bass === ROOT_DEG[c.rn] ? c.rn : `${c.rn}6`);

  return (
    <div>
      <div className={s.controls}>
        <Select label="Tonart" value={tonic} onChange={setTonic} options={TONICS.map(([n, m]) => ({ value: m as number, label: `${n}-Dur` }))} />
        <Select label="Klang" value={timbre} onChange={setTimbre} options={[{ value: 'piano' as const, label: 'Klavier' }, { value: 'guitar' as const, label: 'Gitarre' }]} />
      </div>

      <h2 className={s.controlLabel}>Schlüsse vergleichen</h2>
      <p className={s.info}>Dieselbe Phrase, vier Enden. Höre jeweils auf den letzten Akkord: Ruhe, Offenheit oder Überraschung.</p>
      <ul className={s.list}>
        {(Object.keys(CADENCES) as (keyof typeof CADENCES)[]).map((k) => {
          const phrase = cadencePhrase(k, rng(3));
          return (
            <li key={k} className={s.card}>
              <h3 className={s.controlLabel}>{CADENCES[k].label}</h3>
              <p>{phrase.join(' – ')}</p>
              <p className={s.info}>{CADENCES[k].hint}</p>
              <Button onClick={() => play(chordEvents(tonic, phrase.map((rn) => ({ rn, bass: ROOT_DEG[rn] }))))}>Anhören</Button>
            </li>
          );
        })}
      </ul>

      <h2 className={s.controlLabel}>Stufenfolge bauen</h2>
      <p className={s.info} aria-live="polite">Folge: {seq.length ? seq.map(name).join(' – ') : '—'}. Bass: {seq.map((c) => c.bass).join(' – ') || '—'}.</p>
      <div className={s.row} role="group" aria-label="Stufe anfügen">
        {DEGREES.map((rn) => <Button key={rn} disabled={seq.length >= 8} onClick={() => setSeq([...seq, { rn, bass: sixth ? triadDegrees(rn)[1] : ROOT_DEG[rn] }])}>{sixth ? `${rn}6` : rn}</Button>)}
        <Check label="als Sextakkord (Terz im Bass)" checked={sixth} onChange={setSixth} />
      </div>
      <div className={s.row}>
        <Button variant="primary" disabled={!seq.length} onClick={() => play(chordEvents(tonic, seq))}>Folge anhören</Button>
        <Button onClick={() => play(seq.map((c, i) => ({ midi: [chordEvents(tonic, [c])[0].midi[0]], at: i * 2, dur: 2 })))} disabled={!seq.length}>Nur den Bass</Button>
        <Button variant="text" disabled={!seq.length} onClick={() => setSeq(seq.slice(0, -1))}>Letzte entfernen</Button>
        <Button variant="text" onClick={() => setSeq([])}>Leeren</Button>
      </div>
      <p className={s.info}>Erst die Folge, dann nur den Bass hören und mitsingen: So lernt das Ohr, die Basslinie aus dem Akkordklang herauszulösen.</p>
    </div>
  );
}
