// Metronom (Werkzeug 9): Tempo, Taktart, Unterteilung, Betonung, Aussetzer, Tempo durch Tippen.
// Planung auf der Audio-Uhr (Architektur 12.3); die Anzeige folgt dem Klang, nicht umgekehrt.
import { useEffect, useRef, useState } from 'react';
import { Metronome } from '../audio/audio.ts';
import { Button } from '../ui/index.tsx';
import { Check, Select } from './controls.tsx';
import s from './tools.module.css';

const clampBpm = (n: number) => Math.max(30, Math.min(240, Math.round(n)));
const GAPS = [
  { value: '0', label: 'aus' }, { value: '1-1', label: '1 Takt klingt, 1 Takt Stille' }, { value: '2-2', label: '2 Takte klingen, 2 Takte Stille' },
  { value: '3-1', label: '3 Takte klingen, 1 Takt Stille' }, { value: '4-4', label: '4 Takte klingen, 4 Takte Stille' },
];

export default function Metronom() {
  const [bpm, setBpm] = useState(80);
  const [beats, setBeats] = useState(4);
  const [sub, setSub] = useState(1);
  const [accent, setAccent] = useState(true);
  const [gap, setGap] = useState('0');
  const [running, setRunning] = useState(false);
  const [beat, setBeat] = useState<{ n: number; silent: boolean } | null>(null);
  const met = useRef<Metronome | null>(null);
  const taps = useRef<number[]>([]);

  // Einstellungen wirken sofort, auch während das Metronom läuft.
  useEffect(() => {
    const m = met.current;
    if (!m) return;
    const [p, q] = gap === '0' ? [0, 0] : gap.split('-').map(Number);
    Object.assign(m, { bpm, beatsPerBar: beats, subdivision: sub, accent, playBars: p, silentBars: q });
  }, [bpm, beats, sub, accent, gap]);
  useEffect(() => () => met.current?.stop(), []);

  const toggle = () => {
    if (running) { met.current?.stop(); setRunning(false); setBeat(null); return; }
    const [p, q] = gap === '0' ? [0, 0] : gap.split('-').map(Number);
    const m = met.current ?? new Metronome(bpm, beats);
    Object.assign(m, { bpm, beatsPerBar: beats, subdivision: sub, accent, playBars: p, silentBars: q });
    m.onBeat = (b, _t, silent) => setBeat({ n: b % m.beatsPerBar, silent });
    met.current = m;
    m.start();
    setRunning(true);
  };
  const tapTempo = () => {
    const now = performance.now();
    const t = taps.current.filter((x) => now - x < 2500);
    t.push(now);
    taps.current = t.slice(-5);
    if (taps.current.length >= 2) {
      const d = taps.current.slice(1).map((x, i) => x - taps.current[i]);
      setBpm(clampBpm(60000 / (d.reduce((a, b) => a + b, 0) / d.length)));
    }
  };

  return (
    <div className={s.panel}>
      <div className={s.row} aria-live="off">
        <span className={s.tempo}>{bpm}</span><span className={s.tempoUnit}>Schläge pro Minute</span>
      </div>
      <input className={s.range} type="range" min={30} max={240} value={bpm} aria-label="Tempo" onChange={(e) => setBpm(Number(e.target.value))} />
      <div className={s.row}>
        <Button onClick={() => setBpm(clampBpm(bpm - 5))} aria-label="5 langsamer">−5</Button>
        <Button onClick={() => setBpm(clampBpm(bpm - 1))} aria-label="1 langsamer">−1</Button>
        <Button onClick={() => setBpm(clampBpm(bpm + 1))} aria-label="1 schneller">+1</Button>
        <Button onClick={() => setBpm(clampBpm(bpm + 5))} aria-label="5 schneller">+5</Button>
        <Button onClick={tapTempo}>Tempo tippen</Button>
      </div>
      <div className={s.beats} aria-hidden="true">
        {Array.from({ length: beats }, (_, i) => (
          <span key={i} className={s.beat} data-first={i === 0} data-on={running && beat?.n === i && !beat.silent} data-silent={running && beat?.silent === true} />
        ))}
      </div>
      <div className={s.row}><Button variant="primary" onClick={toggle}>{running ? 'Anhalten' : 'Starten'}</Button></div>
      <div className={s.controls}>
        <Select label="Schläge pro Takt" value={beats} onChange={setBeats} options={[1, 2, 3, 4, 5, 6, 7].map((n) => ({ value: n, label: String(n) }))} />
        <Select label="Unterteilung" value={sub} onChange={setSub}
          options={[{ value: 1, label: 'keine' }, { value: 2, label: 'Achtel' }, { value: 3, label: 'Triolen' }, { value: 4, label: 'Sechzehntel' }]} />
        <Select label="Aussetzer" value={gap} onChange={setGap} options={GAPS} />
        <Check label="Erster Schlag betont" checked={accent} onChange={setAccent} />
      </div>
      <p className={s.info}>Mit Aussetzern prüfst du deinen inneren Puls: Spiele in der Stille weiter und achte darauf, ob du beim Wiedereinsetzen noch mit dem Klick zusammen bist. Für langsam steigende Tempi nutze die Tempo-Leiter in den Spielübungen.</p>
    </div>
  );
}
