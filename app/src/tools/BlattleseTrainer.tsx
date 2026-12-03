// Blattlese-Trainer (Werkzeug 12): unbegrenzt neue Lesephrasen nach Lage, Tonart, Rhythmus und Sprüngen.
import { useState } from 'react';
import { sightPhrase, type SightOptions } from '../engine/sightreading.ts';
import { freshSeed } from '../exercise/items.ts';
import { Staff } from '../music-ui/Staff.tsx';
import { playSound, Metronome } from '../audio/audio.ts';
import { Button } from '../ui/index.tsx';
import { Check, Select } from './controls.tsx';
import s from './tools.module.css';

const KEYS = [['C-major', 'C-Dur'], ['G-major', 'G-Dur'], ['D-major', 'D-Dur'], ['F-major', 'F-Dur'], ['A-minor', 'a-Moll'], ['E-minor', 'e-Moll'], ['D-minor', 'd-Moll']];
const POSITIONS = [0, 2, 5, 7, 9].map((p) => ({ value: p, label: p === 0 ? 'I. Lage (Bund 0–4)' : `${['', '', 'II', '', '', 'V', '', 'VII', '', 'IX'][p]}. Lage (Bund ${p}–${p + 3})` }));

export default function BlattleseTrainer() {
  const [o, setO] = useState<SightOptions>({ key: 'C-major', position: 0, rhythm: 1, leaps: 1, bars: 4 });
  const [seed, setSeed] = useState(freshSeed);
  const [tab, setTab] = useState(false);
  const [bpm, setBpm] = useState(60);
  const p = sightPhrase(o, seed);
  const set = (patch: Partial<SightOptions>) => { setO({ ...o, ...patch }); setSeed(freshSeed()); };
  const play = () => {
    let t = 0;
    const beat = 60 / bpm;
    playSound({ timbre: 'guitar', bpm: 60, events: p.notes.map((n) => { const e = { midi: [n.midi], at: t, dur: n.dur * beat }; t += n.dur * beat; return e; }) });
  };
  const countIn = () => { const m = new Metronome(bpm, 4); m.start(); setTimeout(() => m.stop(), (4 * 60000) / bpm - 30); };
  return (
    <div>
      <div className={s.controls}>
        <Select label="Tonart" value={o.key} onChange={(key) => set({ key })} options={KEYS.map(([value, label]) => ({ value, label }))} />
        <Select label="Lage" value={o.position} onChange={(position) => set({ position })} options={POSITIONS} />
        <Select label="Rhythmus" value={o.rhythm} onChange={(rhythm) => set({ rhythm })} options={[{ value: 1 as const, label: 'Ganze bis Viertel' }, { value: 2 as const, label: 'mit Achteln' }, { value: 3 as const, label: 'mit Punktierungen' }]} />
        <Select label="Sprünge" value={o.leaps} onChange={(leaps) => set({ leaps })} options={[{ value: 1 as const, label: 'fast nur Schritte' }, { value: 2 as const, label: 'bis zur Quarte' }, { value: 3 as const, label: 'bis zur Sexte' }]} />
        <Select label="Takte" value={o.bars} onChange={(bars) => set({ bars })} options={[2, 4, 8].map((n) => ({ value: n, label: String(n) }))} />
      </div>
      <Staff source={p.source} time="4/4" tab={tab} caption="Erst lesen und innerlich hören, dann spielen; das Abspielen dient der Kontrolle danach." />
      <div className={s.row}>
        <Button variant="primary" onClick={() => setSeed(freshSeed())}>Neue Phrase</Button>
        <Button onClick={countIn}>Einzählen</Button>
        <Button onClick={play}>Zur Kontrolle anhören</Button>
        <label className={s.control}><span className={s.controlLabel}>Tempo</span>
          <input className={s.number} type="number" min={40} max={160} value={bpm} onChange={(e) => setBpm(Math.max(40, Math.min(160, Number(e.target.value) || 60)))} /></label>
        <Check label="Tabulatur zeigen" checked={tab} onChange={setTab} />
      </div>
      <p className={s.info}>Regeln fürs Blattspiel: Tempo vorher festlegen und nicht anhalten; falsche Töne stehen lassen und weiterspielen; vor dem Spielen Tonart, Lage und schwierigste Stelle suchen.</p>
    </div>
  );
}
