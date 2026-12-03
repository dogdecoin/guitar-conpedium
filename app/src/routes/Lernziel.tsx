// Lernzielseite /lernziel/:id: Text, Art und Messung, Voraussetzungen, worauf es aufbaut, Übungen.
import { useEffect } from 'react';
import { Link, useParams } from 'react-router';
import { BookLayout } from '../layout/BookLayout.tsx';
import { ChapterHead, Label } from '../ui/index.tsx';
import { useQuery } from '../data/hooks.tsx';
import { BookmarkButton, Loaded, ObjectiveList, TargetNotes, paragraph } from './parts.tsx';
import { ExerciseLinks } from './practice.tsx';
import s from './pages.module.css';

const RELATION: Record<string, string> = { applies: 'angewendet in', hears: 'gehört in', plays: 'gespielt in', related: 'verwandt' };

export function Lernziel() {
  const { id = '' } = useParams();
  const q = useQuery(['library', 'bookmarks'], 'objectiveDetail', id);
  useEffect(() => { if (q.data) document.title = `Lernziel ${q.data.id} · The Guitar Compendium`; }, [q.data]);
  return (
    <Loaded q={q} running="Lernziel">
      {(o) => (
        <BookLayout
          running={<Link to={`/lektion/${o.lessonId}`}>{paragraph(o.lessonId)} {o.lessonTitle}</Link>}
          aside={
            <>
              <section aria-labelledby="zum-ziel">
                <Label id="zum-ziel" as="h2" bare>Zu diesem Lernziel</Label>
                <dl className={s.factsSmall}>
                  <div><dt>Art</dt><dd>{o.typeName} ({o.type})</dd></div>
                  <div><dt>Stufe</dt><dd>{o.stage}</dd></div>
                  <div><dt>Strang</dt><dd>{o.strand}</dd></div>
                  <div><dt>Modul</dt><dd><Link to={`/inhalt/${o.module.disciplineId}/${o.module.id}`}>{o.module.title}</Link></dd></div>
                  {o.optionalTrack && <div><dt>Zusatzstrang</dt><dd>{o.optionalTrack === 'electric' ? 'E-Gitarre' : o.optionalTrack}</dd></div>}
                </dl>
                <BookmarkButton type="objective" id={o.id} label={o.text} on={o.bookmarked} />
              </section>
              <TargetNotes target={{ type: 'objective', id: o.id }} />
            </>
          }>
          <ChapterHead number={<code>{o.id}</code>} title="Lernziel" subtitle={<>aus <Link to={`/lektion/${o.lessonId}`}>{paragraph(o.lessonId)} {o.lessonTitle}</Link></>} />
          <p className={s.objectiveText}>{o.text}</p>
          <Label>Wie es geprüft wird</Label>
          <p className={s.body}>{o.measuredBy}</p>
          <Label>Übungen</Label>
          {o.exercises.length ? (
            <ExerciseLinks exercises={o.exercises} />
          ) : <p className={s.muted}>Für dieses Lernziel gibt es noch keine Übung.</p>}
          {o.requires.length > 0 && <><Label>Baut auf</Label><ObjectiveList items={o.requires} showLesson showStrength /></>}
          {o.leadsTo.length > 0 && <><Label>Führt weiter zu</Label><ObjectiveList items={o.leadsTo} showLesson /></>}
          {o.related.length > 0 && (
            <>
              <Label>Verwandt</Label>
              <ul className={s.plainList}>
                {o.related.map((x) => <li key={x.id + x.relation}><span className={s.muted}>{RELATION[x.relation] ?? x.relation}: </span><Link to={`/lernziel/${x.id}`}>{x.text}</Link></li>)}
              </ul>
            </>
          )}
        </BookLayout>
      )}
    </Loaded>
  );
}
