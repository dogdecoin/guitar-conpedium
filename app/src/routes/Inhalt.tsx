// Inhaltsverzeichnis des Curriculums (Disziplin → Modul → Lektion).
import { useEffect } from 'react';
import { Link, useLocation } from 'react-router';
import { BookLayout } from '../layout/BookLayout.tsx';
import { ChapterHead } from '../ui/index.tsx';
import { useQuery } from '../data/hooks.tsx';
import s from './routes.module.css';

export function Inhalt() {
  const tree = useQuery(['content'], 'contentTree');
  const { hash } = useLocation();
  useEffect(() => {
    if (tree.data && hash) document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [tree.data, hash]);

  return (
    <BookLayout running="Inhaltsverzeichnis">
      <ChapterHead title="Inhaltsverzeichnis" subtitle="Neun Disziplinen in sieben Stufen" />
      {tree.error && <p role="alert">{tree.error.message}</p>}
      {tree.data?.map((d) => (
        <section key={d.id} className={s.discipline} aria-labelledby={d.id}>
          <h2 id={d.id} className={s.disciplineTitle}><span className={s.roman}>{d.roman}</span>{d.title}</h2>
          {d.goal && <p className={s.lead}>{d.goal}</p>}
          {d.modules.map((m) => (
            <div key={m.id} className={s.module}>
              <h3 className={s.moduleTitle}>
                <Link to={`/inhalt/${d.id}/${m.id}`}>Modul {m.number} · {m.title}</Link>{m.titleEn && <> <span className={s.moduleEn}>({m.titleEn})</span></>}
              </h3>
              <ol className={s.lessons}>
                {m.lessons.map((l) => (
                  <li key={l.id} className={s.lesson}>
                    <span className={s.lessonNo}>§ {m.number}.{l.number}</span>
                    <Link to={`/lektion/${l.id}`}>{l.title}</Link>
                    <span className={s.lessonMeta}>
                      Stufe {l.stage}{l.stageMax ? `–${l.stageMax}` : ''} · {l.strands} · {l.objectives} {l.objectives === 1 ? 'Lernziel' : 'Lernziele'}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </section>
      ))}
    </BookLayout>
  );
}
