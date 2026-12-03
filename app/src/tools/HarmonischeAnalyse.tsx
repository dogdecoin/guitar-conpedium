// Harmonische Analyse (Werkzeug 14, Grundform): Akkordfolge eingeben → Stufen, Funktionen, Zwischendominanten,
// Entlehnungen und Schlüsse. Die Deutung ist ein Vorschlag; mehrdeutige Akkorde werden als solche benannt.
import { useState } from 'react';
import { analyzeChord, chordSymbol, findCadences, parseChordSymbol } from '../../../db/src/music/analysis.ts';
import { useNaming } from '../music-ui/naming.tsx';
import { playSound } from '../audio/audio.ts';
import { voiceChord } from '../../../db/src/music/analysis.ts';
import { Button, Table, TextArea } from '../ui/index.tsx';
import { guessKey, keyById, keyOptions, type ChordItem } from './harmony.ts';
import { Select } from './controls.tsx';
import s from './tools.module.css';

const KIND: Record<string, string> = { diatonic: 'leitereigen', secondary: 'Zwischendominante', borrowed: 'Entlehnung (Variante)', neapolitan: 'Neapolitaner', tritone: 'Tritonusvertretung', chromatic: 'leiterfremd' };

export default function HarmonischeAnalyse() {
  const naming = useNaming();
  const [text, setText] = useState(naming === 'de' ? 'C Am Dm7 G7 | C E7 Am | F Fm C/G G7 C' : 'C Am Dm7 G7 | C E7 Am | F Fm C/G G7 C');
  const [keyChoice, setKeyChoice] = useState('auto');
  const tokens = text.split(/[\s|,]+/).filter(Boolean);
  const parsed = tokens.map((t) => ({ t, p: parseChordSymbol(t, naming) }));
  const chords: ChordItem[] = parsed.filter((x) => x.p).map((x) => x.p!);
  const bad = parsed.filter((x) => !x.p).map((x) => x.t);
  const key = keyChoice === 'auto' ? (chords.length ? guessKey(chords) : keyById('C-major')) : keyById(keyChoice);
  const analysis = chords.map((c) => analyzeChord(key, c.root, c.chordId));
  const cadences = findCadences(analysis, key.mode);
  const play = () => { let prev: number[] | null = null; playSound({ timbre: 'piano', bpm: 60, events: chords.map((c, i) => ({ midi: (prev = voiceChord(c.root, c.chordId, prev, c.bass)), at: i * 1.4, dur: 1.3 })) }); };
  return (
    <div>
      <TextArea label="Akkordfolge" rows={3} value={text} onChange={(e) => setText(e.target.value)}
        hint={naming === 'de' ? 'Deutsche Akkordsymbole, getrennt durch Leerzeichen oder Taktstriche: H = H, B = B♭, Fis7, Esmaj7, Hm7b5, C/E.' : 'Chord symbols separated by spaces or bar lines: F#7, Ebmaj7, Bm7b5, C/E.'} />
      <div className={s.controls}>
        <Select label="Tonart" value={keyChoice} onChange={setKeyChoice} options={[{ value: 'auto', label: `automatisch (${key.name_de})` }, ...keyOptions]} />
        <Button onClick={play} disabled={!chords.length}>Abspielen</Button>
      </div>
      {bad.length > 0 && <p className={s.result} data-tone="warn" role="status">Nicht gelesen: {bad.join(', ')}. Prüfe die Schreibweise{naming === 'de' ? ' (deutsch: B = B♭, H = H, Fis, Es, As)' : ''}.</p>}
      {chords.length > 0 && (
        <Table caption={`Deutung in ${key.name_de}`}>
          <thead><tr><th>Nr.</th><th>Akkord</th><th>Stufe</th><th>Funktion</th><th>Deutung</th></tr></thead>
          <tbody>
            {chords.map((c, i) => (
              <tr key={i}>
                <td>{i + 1}</td>
                <td>{chordSymbol(c.root, c.chordId, naming)}{c.bass ? `/${chordSymbol(c.bass, 'maj', naming)}` : ''}</td>
                <td>{analysis[i].roman}{c.bass ? ' (Umkehrung)' : ''}</td>
                <td>{analysis[i].fn ?? '–'}</td>
                <td>{analysis[i].kind === 'diatonic' ? analysis[i].note : `${KIND[analysis[i].kind]}: ${analysis[i].note}`}{cadences.filter((x) => x.at === i).map((x) => ` · ${x.name}`).join('')}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}
      <p className={s.info}>Die Tonart wird erraten, wenn du keine wählst: Gewonnen hat die Tonart mit den meisten leitereigenen Akkorden, bei Gleichstand die, deren Tonika am Anfang oder Ende steht. Eine Analyse ist eine Deutung: Prüfe sie am Klang und im Zusammenhang (Modul 13).</p>
    </div>
  );
}
