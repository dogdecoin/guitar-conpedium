// Repertoire-Archiv /repertoire (Roadmap 5.3, Architektur 6): eigene Stücke mit Status, Tempo, Lernzielen und Aufnahmen.
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import { BookLayout } from '../layout/BookLayout.tsx';
import { Button, ChapterHead, Label, Notice, TextArea, TextField } from '../ui/index.tsx';
import { useClient, useQuery } from '../data/hooks.tsx';
import type { RepertoireInput, RepertoireItem } from '../data/protocol.ts';
import { removeRecording } from '../audio/recordings.ts';
import { formatAgo } from '../lib/format.ts';
import { Aufnahmen } from './Aufnahmen.tsx';
import s from './pages.module.css';

export const STATUS_LABEL: Record<RepertoireInput['status'], string> = {
  wishlist: 'Wunschliste', learning: 'im Lernen', polishing: 'im Feinschliff', performance_ready: 'vorspielreif', maintenance: 'in Pflege', archived: 'archiviert',
};
const STATUS_KEYS = Object.keys(STATUS_LABEL) as RepertoireInput['status'][];
const empty = (): RepertoireInput => ({ title: '', composer: '', arranger: '', style: '', difficulty: '', status: 'learning', source: '', currentBpm: null, targetBpm: null, notes: '', objectiveIds: [] });

export function Repertoire() {
  const q = useQuery(['repertoire', 'recordings'], 'listRepertoire');
  const [filter, setFilter] = useState<'aktiv' | RepertoireInput['status'] | 'alle'>('aktiv');
  const [edit, setEdit] = useState<{ id: number | null; input: RepertoireInput } | null>(null);
  useEffect(() => { document.title = 'Repertoire · The Guitar Compendium'; }, []);
  const items = (q.data ?? []).filter((r) => filter === 'alle' || (filter === 'aktiv' ? r.status !== 'archived' : r.status === filter));
  const due = (q.data ?? []).filter((r) => r.due);

  return (
    <BookLayout running="Repertoire" aside={<>
      <Label as="h2" bare>Status</Label>
      <dl className={s.muted}>
        <dt>Wunschliste</dt><dd>noch nicht begonnen</dd>
        <dt>im Lernen</dt><dd>Noten und Griffe erarbeiten, Abschnitt für Abschnitt</dd>
        <dt>im Feinschliff</dt><dd>alles spielbar; Tempo, Klang und Ausdruck</dd>
        <dt>vorspielreif</dt><dd>sicher am Stück, auch nach kurzem Einspielen</dd>
        <dt>in Pflege</dt><dd>regelmäßig wiederholen, damit es nicht verloren geht</dd>
      </dl>
      <p className={s.muted}>Stücke in Pflege und vorspielreife Stücke, die {14} Tage nicht gespielt wurden, erscheinen oben als fällig.</p>
    </>}>
      <ChapterHead title="Repertoire" subtitle="Die eigenen Stücke: was gelernt, gepflegt und vorgespielt wird" />
      {due.length > 0 && (
        <Notice title="Wieder einmal spielen">
          <p>{due.map((r) => r.title).join('; ')}: zuletzt gespielt {due.map((r) => formatAgo(r.lastPlayedAt)).join(', ')}.</p>
        </Notice>
      )}
      <div className={s.formGrid}>
        <label className={s.selectLabel}>Anzeigen
          <select value={filter} onChange={(e) => setFilter(e.target.value as typeof filter)}>
            <option value="aktiv">alle außer Archiv</option>
            {STATUS_KEYS.map((k) => <option key={k} value={k}>{STATUS_LABEL[k]}</option>)}
            <option value="alle">alle</option>
          </select>
        </label>
        <div><Button variant="primary" onClick={() => setEdit({ id: null, input: empty() })}>Neues Stück</Button></div>
      </div>
      {edit && <StueckForm key={edit.id ?? 'neu'} id={edit.id} initial={edit.input} onDone={() => setEdit(null)} />}
      {q.data && items.length === 0 && <p className={s.muted}>{q.data.length === 0 ? 'Noch keine Stücke. Lege das erste an, auch als Wunsch.' : 'Keine Stücke mit diesem Status.'}</p>}
      {items.map((r) => <Stueck key={r.id} r={r} onEdit={() => setEdit({ id: r.id, input: { ...r } })} />)}
    </BookLayout>
  );
}

function Stueck({ r, onEdit }: { r: RepertoireItem; onEdit: () => void }) {
  const c = useClient();
  const [bpm, setBpm] = useState<string>(r.currentBpm ? String(r.currentBpm) : '');
  const [showRec, setShowRec] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const pct = r.currentBpm && r.targetBpm ? Math.min(100, Math.round((r.currentBpm / r.targetBpm) * 100)) : null;
  return (
    <article className={s.entry} aria-label={r.title}>
      <Label as="h3">{r.title}</Label>
      <div className={s.entryDate}>{[r.composer, r.arranger && `bearb. ${r.arranger}`, r.style, r.difficulty].filter(Boolean).join(' · ')}</div>
      <dl>
        <dt>Status</dt><dd>{STATUS_LABEL[r.status]}{r.due && ' · fällig'}</dd>
        {(r.currentBpm || r.targetBpm) && <><dt>Tempo</dt><dd>{r.currentBpm ?? '–'} von {r.targetBpm ?? '–'} Schlägen pro Minute{pct !== null && ` (${pct} %)`}</dd></>}
        <dt>Zuletzt gespielt</dt><dd>{formatAgo(r.lastPlayedAt)}</dd>
        {r.source && <><dt>Quelle</dt><dd>{r.source}</dd></>}
        {r.objectives.length > 0 && <><dt>Lernziele</dt><dd><ul className={s.plainList}>{r.objectives.map((o) => <li key={o.id}><Link to={`/lernziel/${o.id}`}>{o.text}</Link></li>)}</ul></dd></>}
        {r.notes && <><dt>Notizen</dt><dd style={{ whiteSpace: 'pre-wrap' }}>{r.notes}</dd></>}
        <dt>Aufnahmen</dt><dd>{r.recordings}</dd>
      </dl>
      <div className={s.inlineForm}>
        <TextField label="Sauberes Tempo heute" type="number" min={20} max={300} inputMode="numeric" value={bpm} onChange={(e) => setBpm(e.target.value)} />
        <Button onClick={() => void c.call('markPlayed', r.id, bpm ? Number(bpm) : null)}>Heute gespielt</Button>
      </div>
      <Button variant="text" onClick={onEdit}>Bearbeiten</Button>
      <Button variant="text" aria-expanded={showRec} onClick={() => setShowRec(!showRec)}>{showRec ? 'Aufnahmen schließen' : 'Aufnahmen'}</Button>
      {!confirm ? <Button variant="text" danger onClick={() => setConfirm(true)}>Löschen</Button> : (
        <>
          <Button variant="text" danger onClick={async () => { for (const ref of await c.call('deleteRepertoire', r.id)) await removeRecording(ref); }}>Wirklich löschen, mit Aufnahmen</Button>
          <Button variant="text" onClick={() => setConfirm(false)}>Abbrechen</Button>
        </>
      )}
      {showRec && <Aufnahmen ownerType="repertoire" ownerId={r.id} title={r.title} />}
    </article>
  );
}

function StueckForm({ id, initial, onDone }: { id: number | null; initial: RepertoireInput; onDone: () => void }) {
  const c = useClient();
  const objectives = useQuery([], 'objectiveChoices');
  const [f, setF] = useState(initial);
  const [obj, setObj] = useState('');
  const [error, setError] = useState<string | null>(null);
  const set = <K extends keyof RepertoireInput>(k: K, v: RepertoireInput[K]) => setF((x) => ({ ...x, [k]: v }));
  const byLabel = useMemo(() => new Map((objectives.data ?? []).map((o) => [`${o.text} (${o.id})`, o.id])), [objectives.data]);
  const textOf = (oid: string) => objectives.data?.find((o) => o.id === oid)?.text ?? oid;
  const num = (v: string) => (v === '' ? null : Number(v));
  const addObj = () => {
    const oid = byLabel.get(obj) ?? (objectives.data?.some((o) => o.id === obj.trim()) ? obj.trim() : null);
    if (!oid) { setError('Bitte ein Lernziel aus der Liste wählen.'); return; }
    if (!f.objectiveIds.includes(oid)) set('objectiveIds', [...f.objectiveIds, oid]);
    setObj(''); setError(null);
  };
  return (
    <form className={s.panelBox} aria-label={id ? 'Stück bearbeiten' : 'Neues Stück'} onSubmit={async (e) => {
      e.preventDefault(); setError(null);
      try { await c.call('saveRepertoire', id, f); onDone(); } catch (err) { setError((err as Error).message); }
    }}>
      <Label as="h2">{id ? 'Stück bearbeiten' : 'Neues Stück'}</Label>
      <div className={s.formGrid}>
        <TextField label="Titel" value={f.title} onChange={(e) => set('title', e.target.value)} required />
        <TextField label="Komponist" value={f.composer} onChange={(e) => set('composer', e.target.value)} />
        <TextField label="Bearbeitung" value={f.arranger} onChange={(e) => set('arranger', e.target.value)} />
        <TextField label="Stil" value={f.style} onChange={(e) => set('style', e.target.value)} />
        <TextField label="Schwierigkeit" value={f.difficulty} onChange={(e) => set('difficulty', e.target.value)} hint="eigene Einschätzung, z. B. Stufe III" />
        <label className={s.selectLabel}>Status
          <select value={f.status} onChange={(e) => set('status', e.target.value as RepertoireInput['status'])}>
            {STATUS_KEYS.map((k) => <option key={k} value={k}>{STATUS_LABEL[k]}</option>)}
          </select>
        </label>
        <TextField label="Tempo jetzt" type="number" min={20} max={300} value={f.currentBpm ?? ''} onChange={(e) => set('currentBpm', num(e.target.value))} />
        <TextField label="Zieltempo" type="number" min={20} max={300} value={f.targetBpm ?? ''} onChange={(e) => set('targetBpm', num(e.target.value))} />
      </div>
      <TextField label="Quelle" hint="Ausgabe, Link oder eigene Transkription" value={f.source} onChange={(e) => set('source', e.target.value)} />
      <TextArea label="Notizen" rows={3} value={f.notes} onChange={(e) => set('notes', e.target.value)} />
      <fieldset className={s.fieldset}>
        <legend>Lernziele, die das Stück übt</legend>
        <ul className={s.plainList}>{f.objectiveIds.map((o) => <li key={o}>{textOf(o)} <Button variant="text" onClick={() => set('objectiveIds', f.objectiveIds.filter((x) => x !== o))}>entfernen</Button></li>)}</ul>
        <div className={s.inlineForm}>
          <TextField label="Lernziel suchen" list="rep-objectives" value={obj} onChange={(e) => setObj(e.target.value)} />
          <Button onClick={addObj}>Verknüpfen</Button>
        </div>
        <datalist id="rep-objectives">{objectives.data?.map((o) => <option key={o.id} value={`${o.text} (${o.id})`} />)}</datalist>
      </fieldset>
      {error && <p role="alert" className={s.muted} style={{ color: 'var(--oxblood)' }}>{error}</p>}
      <Button type="submit" variant="primary">Speichern</Button> <Button variant="text" onClick={onDone}>Abbrechen</Button>
    </form>
  );
}
