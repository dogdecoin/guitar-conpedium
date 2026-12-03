// Übungsseite /ueben/:id: freie Runde einer Übung außerhalb des Tagesplans.
import { useEffect } from 'react';
import { Link, useParams } from 'react-router';
import { BookLayout } from '../layout/BookLayout.tsx';
import { ChapterHead, Label } from '../ui/index.tsx';
import { useQuery } from '../data/hooks.tsx';
import { Loaded, paragraph } from './parts.tsx';
import { PracticeRound } from './practice.tsx';
import s from './pages.module.css';

export function Ueben() {
  const { id = '' } = useParams();
  const q = useQuery([], 'exerciseDef', id);
  useEffect(() => { if (q.data) document.title = `${q.data.title} · Üben · The Guitar Compendium`; }, [q.data]);
  return (
    <Loaded q={q} running="Üben">
      {(ex) => (
        <BookLayout running={<Link to={`/lektion/${ex.lessonId}`}>{paragraph(ex.lessonId)}</Link>}
          aside={
            <>
              <Label as="h2" bare>Lernziel</Label>
              <p><Link to={`/lernziel/${ex.objectiveId}`}>{ex.objectiveText}</Link></p>
              <p className={s.muted}>Zur Lektion: <Link to={`/lektion/${ex.lessonId}`}>{paragraph(ex.lessonId)}</Link></p>
            </>
          }>
          <ChapterHead title={ex.title} subtitle="Üben" />
          <p className={s.body}>{ex.instructions}</p>
          <PracticeRound key={ex.id} exerciseId={ex.id} context="practice" sessionId={null} />
        </BookLayout>
      )}
    </Loaded>
  );
}
