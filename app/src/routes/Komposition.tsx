// Kompositionsnotizbuch /komposition und /komposition/:id (Roadmap 5.4): Ideenarchiv, Akkordfolgen, Melodien,
// Versionen, Analyse und Wiedergabe. Die Analyse ist ein Vorschlag des Musik-Kerns, keine Bewertung.
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router';
import { BookLayout } from '../layout/BookLayout.tsx';
import { Button, ChapterHead, Label, Table, TextArea, TextField } from '../ui/index.tsx';
import { useClient, useQuery } from '../data/hooks.tsx';
import type { CompositionAnalysis, CompositionContent, CompositionMeta, CompositionRow, CompositionVersion } from '../data/protocol.ts';
import { Staff } from '../music-ui/Staff.tsx';
import { useNaming } from '../music-ui/naming.tsx';
import { playSound, type Playback } from '../audio/audio.ts';
import { removeRecording } from '../audio/recordings.ts';
import { analyzeComposition, compositionSound, type CompAnalysis } from '../tools/composition.ts';
import { keyOptions } from '../tools/harmony.ts';
import { chordSymbol } from '../../../db/src/music/analysis.ts';
import { formatDate, formatDateTime } from '../lib/format.ts';
import { Aufnahmen } from './Aufnahmen.tsx';
import s from './pages.module.css';

const KIND_LABEL: Record<CompositionMeta['kind'], string> = { idea: 'Idee', sketch: 'Skizze', piece: 'Stück', arrangement: 'Arrangement', exercise_work: 'Werkstattaufgabe' };
const KINDS = Object.keys(KIND_LABEL) as CompositionMeta['kind'][];
const TIMES = ['4/4', '3/4', '2/4', '6/8', '12/8', '5/4'];
const FN_KIND: Record<string, string> = { secondary: 'Zwischendominante', borrowed: 'Entlehnung', neapolitan: 'Neapolitaner', tritone: 'Tritonusvertretung', chromatic: 'leiterfremd' };

export function Kompositionen() {
  const q = useQuery(['compositions'], 'listCompositions');
  const c = useClient();
  const nav = useNavigate();
  const [params] = useSearchParams();
  const [title, setTitle] = useState('');
  const [kind, setKind] = useState<CompositionMeta['kind']>('idea');
  const [error, setError] = useState<string | null>(null);
  const fromLab = params.get('akkorde');
  useEffect(() => { document.title = 'Kompositionsnotizbuch · The Guitar Compendium'; }, []);
  const create = async () => {
    setError(null);
    try {
      const keyId = params.get('tonart');
      const id = await c.call('createComposition', { title, kind, keyId: keyId && keyOptions.some((k) => k.value === keyId) ? keyId : null, timeSignature: '4/4', tempoBpm: 80, tags: '' },
        fromLab ? { chords: fromLab, melody: '', notes: '', comment: 'aus dem Progressionslabor' } : null, null);
      void nav(`/komposition/${id}`);
    } catch (e) { setError((e as Error).message); }
  };
  return (
    <BookLayout running="Kompositionsnotizbuch" aside={<>
      <Label as="h2" bare>Arbeitsweise</Label>
      <p className={s.muted}>Jede Idee darf klein sein. Halte sie fest, solange sie frisch ist; ausarbeiten kannst du später. Jede gespeicherte Version bleibt erhalten, so kannst du zu einer früheren Fassung zurück.</p>
      <p className={s.muted}>Akkordfolgen lassen sich im <Link to="/werkzeug/progressionslabor">Progressionslabor</Link> bauen und hierher übernehmen.</p>
    </>}>
      <ChapterHead title="Kompositionsnotizbuch" subtitle="Ideen, Akkordfolgen und Melodien, mit Versionen" />
      <form className={s.panelBox} aria-label="Neue Komposition" onSubmit={(e) => { e.preventDefault(); void create(); }}>
        <Label as="h2">Neue Komposition</Label>
        {fromLab && <p>Übernommen aus dem Progressionslabor: <strong>{fromLab}</strong></p>}
        <div className={s.formGrid}>
          <TextField label="Titel" value={title} onChange={(e) => setTitle(e.target.value)} required />
          <label className={s.selectLabel}>Art
            <select value={kind} onChange={(e) => setKind(e.target.value as CompositionMeta['kind'])}>{KINDS.map((k) => <option key={k} value={k}>{KIND_LABEL[k]}</option>)}</select>
          </label>
        </div>
        <Button type="submit" variant="primary">Anlegen</Button>
        {error && <p role="alert" className={s.muted} style={{ color: 'var(--oxblood)' }}>{error}</p>}
      </form>
      <Label>Alle Kompositionen</Label>
      {q.data?.length === 0 && <p className={s.muted}>Noch keine Einträge.</p>}
      <ul className={s.plainList}>
        {q.data?.map((x) => (
          <li key={x.id}>
            <Link to={`/komposition/${x.id}`}>{x.title}</Link> <span className={s.muted}>· {KIND_LABEL[x.kind]} · {x.versions} {x.versions === 1 ? 'Version' : 'Versionen'} · geändert am {formatDate(x.updatedAt)}{x.latest?.content.chords ? ` · ${x.latest.content.chords.slice(0, 60)}` : ''}</span>
          </li>
        ))}
      </ul>
    </BookLayout>
  );
}

const emptyContent = (): CompositionContent => ({ chords: '', melody: '', notes: '', comment: '' });

export function Komposition() {
  const { id: idParam = '' } = useParams();
  const id = Number(idParam);
  const q = useQuery(['compositions'], 'getComposition', id);
  const comp = q.data;
  useEffect(() => { if (comp) document.title = `${comp.title} · Kompositionsnotizbuch`; }, [comp]);
  if (q.loading && !comp) return <BookLayout running="Kompositionsnotizbuch"><p className={s.muted}>Lädt …</p></BookLayout>;
  if (!comp) return <BookLayout running="Kompositionsnotizbuch"><ChapterHead title="Nicht gefunden" /><p><Link to="/komposition">Zum Kompositionsnotizbuch</Link></p></BookLayout>;
  return <Editor key={comp.id} comp={comp} />;
}

function Editor({ comp }: { comp: CompositionRow & { history: CompositionVersion[] } }) {
  const c = useClient();
  const nav = useNavigate();
  const naming = useNaming();
  const [meta, setMeta] = useState<CompositionMeta>({ title: comp.title, kind: comp.kind, keyId: comp.keyId, timeSignature: comp.timeSignature, tempoBpm: comp.tempoBpm, tags: comp.tags });
  const [content, setContent] = useState<CompositionContent>(() => ({ ...(comp.latest?.content ?? emptyContent()), comment: '' }));
  const [msg, setMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [confirm, setConfirm] = useState(false);
  const pb = useRef<Playback | null>(null);
  const a = useMemo(() => analyzeComposition(content.chords, content.melody, meta.keyId, meta.timeSignature, naming), [content.chords, content.melody, meta.keyId, meta.timeSignature, naming]);
  const setM = <K extends keyof CompositionMeta>(k: K, v: CompositionMeta[K]) => setMeta((x) => ({ ...x, [k]: v }));
  const setC = <K extends keyof CompositionContent>(k: K, v: CompositionContent[K]) => setContent((x) => ({ ...x, [k]: v }));
  const play = (parts: { chords: boolean; melody: boolean }) => { pb.current?.stop(); pb.current = playSound(compositionSound(a, meta.timeSignature, meta.tempoBpm ?? 80, parts)); };
  useEffect(() => () => pb.current?.stop(), []);
  const run = async (f: () => Promise<string>) => { setError(null); setMsg(null); try { setMsg(await f()); } catch (e) { setError((e as Error).message); } };

  return (
    <BookLayout running="Kompositionsnotizbuch" aside={<>
      <Label as="h2" bare>Notenformat</Label>
      <p className={s.muted}>Töne mit Oktave und Dauer, Takte mit |: <code>E5/4 D5/8 C5/8 H4/2 |</code>. Pause: <code>r/4</code>. Punktiert: <code>/4.</code> Notiert wird wie für Gitarre, eine Oktave über dem Klang.</p>
      <Label as="h2" bare>Akkorde</Label>
      <p className={s.muted}>Takte mit | trennen; mehrere Akkorde in einem Takt teilen ihn gleichmäßig. Ohne | gilt ein Akkord je Takt.</p>
      <Label as="h2" bare>Versionen</Label>
      <ol className={s.plainList} reversed>
        {comp.history.map((v) => <VersionItem key={v.versionNo} v={v} onLoad={() => setContent({ ...v.content, comment: '' })} />)}
      </ol>
      {comp.history.length === 0 && <p className={s.muted}>Noch keine Version gespeichert.</p>}
    </>}>
      <ChapterHead title={comp.title} subtitle={`${KIND_LABEL[comp.kind]} · ${comp.versions} ${comp.versions === 1 ? 'Version' : 'Versionen'}`} />
      <p><Link to="/komposition">← Alle Kompositionen</Link></p>

      <form className={s.panelBox} aria-label="Angaben" onSubmit={(e) => { e.preventDefault(); void run(async () => { await c.call('updateCompositionMeta', comp.id, meta); return 'Angaben gespeichert.'; }); }}>
        <div className={s.formGrid}>
          <TextField label="Titel" value={meta.title} onChange={(e) => setM('title', e.target.value)} required />
          <label className={s.selectLabel}>Art<select value={meta.kind} onChange={(e) => setM('kind', e.target.value as CompositionMeta['kind'])}>{KINDS.map((k) => <option key={k} value={k}>{KIND_LABEL[k]}</option>)}</select></label>
          <label className={s.selectLabel}>Tonart<select value={meta.keyId ?? ''} onChange={(e) => setM('keyId', e.target.value || null)}>
            <option value="">automatisch ({a.key.name_de})</option>{keyOptions.map((k) => <option key={k.value} value={k.value}>{k.label}</option>)}</select></label>
          <label className={s.selectLabel}>Taktart<select value={meta.timeSignature} onChange={(e) => setM('timeSignature', e.target.value)}>{TIMES.map((t) => <option key={t}>{t}</option>)}</select></label>
          <TextField label="Tempo" type="number" min={20} max={300} value={meta.tempoBpm ?? ''} onChange={(e) => setM('tempoBpm', e.target.value === '' ? null : Number(e.target.value))} />
          <TextField label="Schlagwörter" value={meta.tags} onChange={(e) => setM('tags', e.target.value)} />
        </div>
        <Button type="submit">Angaben speichern</Button>
      </form>

      <section aria-labelledby="akkorde">
        <Label id="akkorde">Akkordfolge</Label>
        <TextArea label="Akkorde" rows={2} value={content.chords} onChange={(e) => setC('chords', e.target.value)}
          hint={naming === 'de' ? 'Deutsche Symbole: H = H, B = B♭, Fis7, Hm7b5, C/E.' : 'Chord symbols: F#7, Bm7b5, C/E.'} />
        {a.bad.length > 0 && <p role="status" className={s.muted} style={{ color: 'var(--oxblood)' }}>Nicht gelesen: {a.bad.join(', ')}.</p>}
        {a.chords.length > 0 && <AnalysisTable a={a} naming={naming} />}
      </section>

      <section aria-labelledby="melodie">
        <Label id="melodie">Melodie</Label>
        <TextArea label="Melodie im Notenformat" rows={3} value={content.melody} onChange={(e) => setC('melody', e.target.value)} spellCheck={false} />
        {a.melodyError && <p role="status" className={s.muted} style={{ color: 'var(--oxblood)' }}>{a.melodyError}</p>}
        {a.outOfKey.length > 0 && <p className={s.muted}>Leiterfremd in {a.key.name_de}: {a.outOfKey.map((x) => `${x.name} (Takt ${x.bar})`).join(', ')}. Das kann gewollt sein (Chromatik, Ausweichung).</p>}
        {a.melody && !a.melodyError && <Staff source={content.melody} time={meta.timeSignature} caption={`Melodie, ${a.key.name_de}, ${meta.timeSignature}`} />}
      </section>

      <div className={s.row}>
        <Button variant="primary" onClick={() => play({ chords: true, melody: true })} disabled={!a.chords.length && !a.melody}>Alles anhören</Button>
        <Button onClick={() => play({ chords: true, melody: false })} disabled={!a.chords.length}>Nur Akkorde</Button>
        <Button onClick={() => play({ chords: false, melody: true })} disabled={!a.melody}>Nur Melodie</Button>
        <Button variant="text" onClick={() => pb.current?.stop()}>Anhalten</Button>
      </div>

      <TextArea label="Notizen" rows={4} value={content.notes} onChange={(e) => setC('notes', e.target.value)} hint="Form, Text, Spielanweisungen, was als Nächstes kommt" />
      <div className={s.inlineForm}>
        <TextField label="Kommentar zur Version" value={content.comment} onChange={(e) => setC('comment', e.target.value)} />
        <Button variant="primary" onClick={() => void run(async () => {
          const analysis: CompositionAnalysis = { key: a.key.name_de, romans: a.analysis.map((x) => x.roman), cadences: a.cadences.map((x) => x.name),
            melody: a.melodyError ?? (a.outOfKey.length ? `leiterfremd: ${a.outOfKey.map((x) => x.name).join(' ')}` : null) };
          const n = await c.call('saveCompositionVersion', comp.id, content, analysis);
          setC('comment', '');
          return `Version ${n} gespeichert.`;
        })}>Als neue Version speichern</Button>
      </div>
      {msg && <p role="status" className={s.muted}>{msg}</p>}
      {error && <p role="alert" className={s.muted} style={{ color: 'var(--oxblood)' }}>{error}</p>}

      <Label>Aufnahmen</Label>
      <Aufnahmen ownerType="composition" ownerId={comp.id} title={comp.title} />

      <div className={s.row}>
        {!confirm ? <Button variant="text" danger onClick={() => setConfirm(true)}>Komposition löschen</Button> : (<>
          <Button variant="text" danger onClick={async () => { for (const ref of await c.call('deleteComposition', comp.id)) await removeRecording(ref); void nav('/komposition'); }}>Wirklich löschen, mit allen Versionen und Aufnahmen</Button>
          <Button variant="text" onClick={() => setConfirm(false)}>Abbrechen</Button>
        </>)}
      </div>
    </BookLayout>
  );
}

function AnalysisTable({ a, naming }: { a: CompAnalysis; naming: 'de' | 'intl' }) {
  return (
    <Table caption={`Deutung in ${a.key.name_de}`}>
      <thead><tr><th>Nr.</th><th>Akkord</th><th>Stufe</th><th>Funktion</th><th>Hinweis</th></tr></thead>
      <tbody>
        {a.chords.map((ch, i) => (
          <tr key={i}>
            <td>{i + 1}</td>
            <td>{chordSymbol(ch.root, ch.chordId, naming)}{ch.bass ? `/${chordSymbol(ch.bass, 'maj', naming)}` : ''}</td>
            <td>{a.analysis[i].roman}</td>
            <td>{a.analysis[i].fn ?? '–'}</td>
            <td>{a.analysis[i].kind !== 'diatonic' ? `${FN_KIND[a.analysis[i].kind]}: ${a.analysis[i].note}` : ''}{a.cadences.filter((x) => x.at === i).map((x) => ` ${x.name}`).join('')}</td>
          </tr>
        ))}
      </tbody>
    </Table>
  );
}

function VersionItem({ v, onLoad }: { v: CompositionVersion; onLoad: () => void }) {
  return (
    <li value={v.versionNo} aria-label={`Version ${v.versionNo}`}>
      <span className={s.muted}>{formatDateTime(v.createdAt)}</span>{v.content.comment && <> · {v.content.comment}</>}
      {v.analysis && v.analysis.romans.length > 0 && <div className={s.muted}>{v.analysis.romans.join(' – ')} ({v.analysis.key})</div>}
      <Button variant="text" onClick={onLoad}>In den Editor laden</Button>
    </li>
  );
}
