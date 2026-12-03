// Stimmführungs-Regelprüfung (Werkzeug 22): Bass mit Stufen vorgegeben, Sopran, Alt und Tenor werden eingegeben
// und nach den Regeln des vierstimmigen Satzes geprüft. Klingende Tonhöhen, C4 = eingestrichenes c.
import { useMemo, useState } from 'react';
import { checkSatz, parseRoman, solveSatz, bassLine, midiOfPitch, VOICE_NAMES, type Pitch, type ChordSpec } from '../../../db/src/music/voiceleading.ts';
import { nameDe } from '../../../db/src/music/core.ts';
import { noteByGermanName } from '../music-ui/theory.ts';
import { Staff } from '../music-ui/Staff.tsx';
import { playSound } from '../audio/audio.ts';
import { Button, Table, TextField } from '../ui/index.tsx';
import { keyById, keyOptions } from './harmony.ts';
import { Select } from './controls.tsx';
import s from './tools.module.css';

export const SATZ_AUFGABEN: { mode: 'major' | 'minor'; romans: string }[] = [
  { mode: 'major', romans: 'I IV V I' },
  { mode: 'major', romans: 'I ii6 V I' },
  { mode: 'major', romans: 'I vi IV V I' },
  { mode: 'major', romans: 'I V6 I IV V7 I' },
  { mode: 'major', romans: 'I vi ii V7 I' },
  { mode: 'major', romans: 'I IV I64 V I' },
  { mode: 'major', romans: 'I ii65 V I' },
  { mode: 'minor', romans: 'i iv V i' },
  { mode: 'minor', romans: 'i ii°6 V i' },
  { mode: 'minor', romans: 'i VI ii°6 V i' },
  { mode: 'minor', romans: 'i iv6 V i' },
];

const show = (p: Pitch) => nameDe(p.note) + p.octave;

/** „E4 D4 C4" → Tonhöhen; null bei Lesefehler, mit dem fehlerhaften Wort. */
export function parsePitches(text: string): { pitches: Pitch[]; bad: string[] } {
  const pitches: Pitch[] = [], bad: string[] = [];
  for (const w of text.split(/[\s,|]+/).filter(Boolean)) {
    const m = /^(.+?)(\d)$/.exec(w);
    const n = m ? noteByGermanName(m[1].charAt(0).toUpperCase() + m[1].slice(1).toLowerCase()) : null;
    if (!m || !n) { bad.push(w); continue; }
    pitches.push({ note: n, octave: Number(m[2]) });
  }
  return { pitches, bad };
}

export default function Satzpruefung() {
  const [keyId, setKeyId] = useState('C-major');
  const [romans, setRomans] = useState('I IV V I');
  const [upper, setUpper] = useState(['', '', '']);
  const [checked, setChecked] = useState(false);
  const k = keyById(keyId);
  const specs = useMemo(() => romans.split(/\s+/).filter(Boolean).map((r) => parseRoman(k, r)), [k, romans]);
  const badRoman = romans.split(/\s+/).filter(Boolean).filter((_, i) => !specs[i]);
  const okSpecs = specs.every(Boolean) ? (specs as ChordSpec[]) : null;
  const bass = useMemo(() => (okSpecs ? bassLine(okSpecs) : []), [okSpecs]);
  const parsed = upper.map(parsePitches);
  const bad = parsed.flatMap((p) => p.bad);
  const complete = okSpecs && parsed.every((p) => p.pitches.length === okSpecs.length) && bad.length === 0;
  const voices: Pitch[][] = complete ? okSpecs.map((_, i) => [parsed[0].pitches[i], parsed[1].pitches[i], parsed[2].pitches[i], bass[i]]) : [];
  const findings = complete && checked ? checkSatz(k, voices, okSpecs) : [];
  const errors = findings.filter((f) => f.severity === 'fehler');

  const newTask = () => {
    const t = SATZ_AUFGABEN[Math.floor(Math.random() * SATZ_AUFGABEN.length)];
    const keys = keyOptions.map((o) => keyById(o.value)).filter((x) => x.mode === t.mode && Math.abs(x.fifths) <= 3);
    setKeyId(keys[Math.floor(Math.random() * keys.length)].id);
    setRomans(t.romans); setUpper(['', '', '']); setChecked(false);
  };
  const solution = () => {
    if (!okSpecs) return;
    const sol = solveSatz(k, okSpecs, bass);
    if (sol) { setUpper([0, 1, 2].map((v) => sol.map((c) => show(c[v])).join(' '))); setChecked(true); }
  };
  const play = () => voices.length && playSound({ timbre: 'piano', bpm: 60, events: voices.map((c, i) => ({ midi: c.map(midiOfPitch), at: i * 1.5, dur: 1.4 })) });

  const staffUpper = voices.length ? voices.map((c) => `[${show(c[1])} ${show(c[0])}]/1`).join(' | ') + ' |' : '';
  const staffLower = bass.length ? bass.map((b, i) => (voices.length ? `[${show(b)} ${show(voices[i][2])}]/1` : `${show(b)}/1`)).join(' | ') + ' |' : '';

  return (
    <div>
      <div className={s.controls}>
        <Select label="Tonart" value={keyId} onChange={(v) => { setKeyId(v); setChecked(false); }} options={keyOptions} />
        <Button onClick={newTask}>Neue Aufgabe</Button>
      </div>
      <TextField label="Stufen mit Bezifferung" value={romans} onChange={(e) => { setRomans(e.target.value); setChecked(false); }}
        hint="Zum Beispiel I ii6 V7 I oder i iv6 V i. Bezifferung: 6, 64, 7, 65, 43, 42." />
      {badRoman.length > 0 && <p className={s.result} data-tone="warn" role="status">Nicht gelesen: {badRoman.join(', ')}.</p>}
      {okSpecs && <p className={s.info}>Bass (vorgegeben): <strong>{bass.map(show).join(' ')}</strong>. Akkorde: {okSpecs.map((x) => `${x.roman} = ${x.tones.map(nameDe).join(' ')}`).join('; ')}.</p>}
      {[0, 1, 2].map((v) => (
        <TextField key={v} label={VOICE_NAMES[v]} value={upper[v]} placeholder={okSpecs ? okSpecs.map(() => '…').join(' ') : ''}
          onChange={(e) => { const u = [...upper]; u[v] = e.target.value; setUpper(u); setChecked(false); }} />
      ))}
      <p className={s.info}>Je Akkord ein Ton, getrennt durch Leerzeichen, mit Oktavzahl: C4 ist das eingestrichene c (die Mitte der Klaviatur), A3 liegt darunter. Deutsche Namen: H, B, Fis, Es. Umfänge: Sopran C4–G5, Alt G3–D5, Tenor C3–G4, Bass E2–C4.</p>
      {bad.length > 0 && <p className={s.result} data-tone="warn" role="status">Nicht gelesen: {bad.join(', ')}.</p>}
      <div className={s.controls}>
        <Button variant="primary" onClick={() => setChecked(true)} disabled={!complete}>Prüfen</Button>
        <Button onClick={play} disabled={!complete}>Abspielen</Button>
        <Button onClick={solution} disabled={!okSpecs}>Musterlösung</Button>
      </div>
      {staffLower && (
        <>
          {staffUpper && <Staff source={staffUpper} clef="violin" caption="Sopran und Alt" />}
          <Staff source={staffLower} clef="bass" caption={voices.length ? 'Tenor und Bass' : 'Bass'} />
        </>
      )}
      {checked && complete && (
        <>
          <p className={s.result} data-tone={errors.length ? 'warn' : 'ok'} role="status">
            {errors.length ? `${errors.length} Regelverstoß${errors.length === 1 ? '' : 'e'} gefunden.` : 'Keine Regelverstöße gefunden.'}
          </p>
          {findings.length > 0 && (
            <Table caption="Befund">
              <thead><tr><th>Stelle</th><th>Art</th><th>Befund</th></tr></thead>
              <tbody>
                {findings.map((f, i) => (
                  <tr key={i}><td>{f.to !== undefined ? `Akkord ${f.at + 1} → ${f.to + 1}` : `Akkord ${f.at + 1}`}</td><td>{f.severity === 'fehler' ? 'Fehler' : 'Hinweis'}</td><td>{f.text}</td></tr>
                ))}
              </tbody>
            </Table>
          )}
        </>
      )}
      <p className={s.info}>Geprüft werden: Akkordtöne und Bass, Vollständigkeit, Umfänge, Abstände (Sopran–Alt und Alt–Tenor höchstens eine Oktave), Stimmkreuzung, Quint- und Oktavparallelen (auch in Gegenbewegung), verdeckte Parallelen in den Außenstimmen bei springendem Sopran, Verdopplung des Leittons, Auflösung des Leittons im Sopran und der Septime abwärts, übermäßige Sekunden. Hinweise sind Empfehlungen, keine Fehler. Die Regeln gelten für den Satz im Stil des Chorals (Modul 12); andere Stile folgen anderen Regeln.</p>
    </div>
  );
}
