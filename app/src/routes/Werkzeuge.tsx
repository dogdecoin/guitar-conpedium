// Werkzeuge: Übersicht /werkzeuge und Werkzeugseite /werkzeug/:slug (freie Nutzung + zugehörige Übungen).
import { Suspense, useEffect } from 'react';
import { Link, useParams } from 'react-router';
import { BookLayout } from '../layout/BookLayout.tsx';
import { ChapterHead, Label } from '../ui/index.tsx';
import { useQuery } from '../data/hooks.tsx';
import { TOOLS, PAGE_TOOLS, toolBySlug } from '../tools/index.ts';
import { NichtGefunden } from './NichtGefunden.tsx';
import s from './pages.module.css';
import t from '../tools/tools.module.css';

export function Werkzeuge() {
  useEffect(() => { document.title = 'Werkzeuge · The Guitar Compendium'; }, []);
  return (
    <BookLayout running="Werkzeuge">
      <ChapterHead title="Werkzeuge" subtitle="für Übung und Theorie" />
      <p className={s.body}>Jedes Werkzeug lässt sich frei benutzen. Darunter stehen die Übungen, die mit ihm arbeiten und deinen Lernstand fortschreiben. Die Regelprüfungen für Kontrapunkt und Stimmführung folgen nach dem Plan.</p>
      <ul className={t.list}>
        {TOOLS.map((x) => (
          <li key={x.slug} className={t.card}>
            <h2><Link to={`/werkzeug/${x.slug}`}>{x.title}</Link></h2>
            <p>{x.summary}</p>
          </li>
        ))}
        {PAGE_TOOLS.map((x) => (
          <li key={x.path} className={t.card}>
            <h2><Link to={x.path}>{x.title}</Link></h2>
            <p>{x.summary}</p>
          </li>
        ))}
      </ul>
    </BookLayout>
  );
}

export function Werkzeug() {
  const { slug = '' } = useParams();
  const tool = toolBySlug(slug);
  useEffect(() => { if (tool) document.title = `${tool.title} · Werkzeuge · The Guitar Compendium`; }, [tool]);
  if (!tool) return <NichtGefunden />;
  const Explore = tool.Explore;
  return (
    <BookLayout running={<Link to="/werkzeuge">Werkzeuge</Link>}
      aside={<><Label as="h2" bare>Weitere Werkzeuge</Label><ul className={s.plainList}>{TOOLS.filter((x) => x !== tool).map((x) => <li key={x.slug}><Link to={`/werkzeug/${x.slug}`}>{x.title}</Link></li>)}</ul></>}>
      <ChapterHead title={tool.title} subtitle="Werkzeug" />
      <p className={s.body}>{tool.summary}</p>
      <Suspense fallback={<p role="status">Werkzeug wird geladen …</p>}><Explore /></Suspense>
      <Label>Üben mit diesem Werkzeug</Label>
      <ul className={s.plainList}>{tool.exercises.map((id) => <ExerciseLink key={id} id={id} />)}</ul>
    </BookLayout>
  );
}

function ExerciseLink({ id }: { id: string }) {
  const q = useQuery([], 'exerciseDef', id);
  if (!q.data) return null;
  return <li><Link to={`/ueben/${id}`}>{q.data.title}</Link> <span className={s.muted}>{q.data.objectiveText}</span></li>;
}
