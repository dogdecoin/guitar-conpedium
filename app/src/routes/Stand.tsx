// Lernstand /stand (DESIGN_SYSTEM 5.5): Lernziele je Stufe und Strang mit Zustand in Wort und Zeichen; Einstufung von Hand korrigieren.
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { BookLayout } from '../layout/BookLayout.tsx';
import { ChapterHead, Label, MasteryMark, Tabs } from '../ui/index.tsx';
import { useClient, useQuery } from '../data/hooks.tsx';
import type { MasteryRow, MasteryStatus } from '../data/protocol.ts';
import s from './pages.module.css';

const STRANDS: Record<string, string> = { TH: 'Theorie', GL: 'Griffbrett und Lesen', GH: 'Gehör', TE: 'Technik', FS: 'Fingerstyle', KR: 'Kreativ', GE: 'Geschichte' };
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
const OVERRIDE: { v: MasteryStatus; l: string }[] = [
  { v: 'unknown', l: 'noch nicht begonnen' }, { v: 'reactivatable', l: 'früher gekannt' }, { v: 'in_progress', l: 'in Arbeit' }, { v: 'mastered', l: 'gemeistert' },
];

export function Stand() {
  const [stage, setStage] = useState('1');
  const q = useQuery(['learning'], 'masteryOverview', stage === '0' ? undefined : Number(stage));
  useEffect(() => { document.title = 'Lernstand · The Guitar Compendium'; }, []);
  const rows = q.data ?? [];
  const byStrand = new Map<string, MasteryRow[]>();
  for (const r of rows) byStrand.set(r.strand, [...(byStrand.get(r.strand) ?? []), r]);
  const mastered = rows.filter((r) => r.status === 'mastered').length;
  return (
    <BookLayout running="Lernstand" aside={<>
      <Label as="h2" bare>Zeichen</Label>
      <ul className={s.legend}>
        {(['unknown', 'reactivatable', 'in_progress', 'mastered', 'endangered'] as const).map((m) => <li key={m}><MasteryMark state={m} /></li>)}
      </ul>
      <p className={s.muted}>„vorläufig" heißt: aus der Einstufung abgeleitet und noch nicht durch eigene Übung bestätigt.</p>
      <p><Link to="/einstufung">Zur Einstufung</Link></p>
    </>}>
      <ChapterHead title="Lernstand" subtitle="Was du kannst und was als Nächstes kommt" />
      <Tabs label="Stufe" value={stage} onChange={setStage} options={[{ value: '0', label: 'Überblick' }, ...ROMAN.map((r, i) => ({ value: String(i + 1), label: `Stufe ${r}` }))]} />
      {stage === '0' ? <Ueberblick rows={rows} /> : <>
      <p className={s.body}>{mastered} von {rows.length} Lernzielen der Stufe {ROMAN[Number(stage) - 1]} gemeistert.</p>
      <Segments rows={rows} />
      {[...byStrand].map(([strand, list]) => (
        <section key={strand} aria-labelledby={`str-${strand}`}>
          <Label id={`str-${strand}`}>{STRANDS[strand] ?? strand} <span className={s.planMinutes}>{list.filter((r) => r.status === 'mastered').length} von {list.length}</span></Label>
          <ul className={s.standList}>{list.map((r) => <Row key={r.objectiveId} r={r} />)}</ul>
        </section>
      ))}
      </>}
    </BookLayout>
  );
}

/** Fortschritt über alle Stufen (Roadmap 4.5, DESIGN_SYSTEM 5.5): je Stufe eine Segmentlinie, darunter die Stränge in Worten. */
function Ueberblick({ rows }: { rows: MasteryRow[] }) {
  const strands = [...new Set(rows.map((r) => r.strand))];
  return (
    <>
      <p className={s.body}>{rows.filter((r) => r.status === 'mastered').length} von {rows.length} Lernzielen gemeistert, {rows.filter((r) => r.status === 'endangered').length} zu wiederholen.</p>
      {ROMAN.map((r, i) => {
        const list = rows.filter((x) => x.stage === i + 1);
        if (!list.length) return null;
        const m = list.filter((x) => x.status === 'mastered').length;
        return (
          <section key={r} aria-labelledby={`stufe-${r}`}>
            <Label id={`stufe-${r}`} as="h3">Stufe {r} <span className={s.planMinutes}>{m} von {list.length} gemeistert</span></Label>
            <Segments rows={list} />
            <p className={s.muted}>{strands.map((st) => { const l = list.filter((x) => x.strand === st); return l.length ? `${STRANDS[st] ?? st} ${l.filter((x) => x.status === 'mastered').length}/${l.length}` : null; }).filter(Boolean).join(' · ')}</p>
          </section>
        );
      })}
    </>
  );
}

function Segments({ rows }: { rows: MasteryRow[] }) {
  return (
    <div className={s.segments} aria-hidden="true">
      {rows.map((r) => <span key={r.objectiveId} className={s['seg_' + r.status]} />)}
    </div>
  );
}

function Row({ r }: { r: MasteryRow }) {
  const client = useClient();
  const [edit, setEdit] = useState(false);
  return (
    <li className={s.standRow}>
      <MasteryMark state={r.status} withText={false} />
      <span className={s.standText}><Link to={`/lernziel/${r.objectiveId}`}>{r.title}</Link>
        {r.provisional && <span className={s.muted}> · vorläufig</span>}
        {r.source === 'manual_override' && <span className={s.muted}> · von Hand gesetzt</span>}
      </span>
      {edit ? (
        <select aria-label={`Zustand für ${r.title}`} value={r.status} onChange={async (e) => { await client.call('overrideMastery', r.objectiveId, e.target.value as MasteryStatus); setEdit(false); }}
          onBlur={() => setEdit(false)} autoFocus className={s.select}>
          {OVERRIDE.map((o) => <option key={o.v} value={o.v}>{o.l}</option>)}
          {r.status === 'endangered' && <option value="endangered">zu wiederholen</option>}
        </select>
      ) : <button type="button" className={s.linkButton} onClick={() => setEdit(true)} aria-label={`Zustand von „${r.title}" ändern`}>ändern</button>}
    </li>
  );
}
