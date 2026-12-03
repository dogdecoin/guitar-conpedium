// Lektionsseite /lektion/:id (Brief 10.4, DESIGN_SYSTEM 3.2): Kapitelkopf, Lernziele, Lehrtext, Literatur, Blättern.
import { useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { BookLayout } from '../layout/BookLayout.tsx';
import { ChapterHead, Label, Notice } from '../ui/index.tsx';
import { useClient, useQuery } from '../data/hooks.tsx';
import type { LessonDetail } from '../data/protocol.ts';
import { LessonBlocks } from '../lesson/LessonBlocks.tsx';
import { Inline } from '../lib/markdown.tsx';
import { BookmarkButton, Loaded, ObjectiveList, TargetNotes, paragraph } from './parts.tsx';
import { TOOLS, ALSO_COVERS, PAGE_TOOLS } from '../tools/index.ts';
import s from './pages.module.css';

export function Lektion() {
  const { id = '' } = useParams();
  const q = useQuery(['library', 'bookmarks'], 'lessonDetail', id);
  return <Loaded q={q} running="Lektion">{(l) => <LessonPage l={l} />}</Loaded>;
}

function LessonPage({ l }: { l: LessonDetail }) {
  const c = useClient();
  const navigate = useNavigate();
  useEffect(() => { void c.call('recordLessonOpened', l.id).catch(() => undefined); }, [c, l.id]);
  useEffect(() => { document.title = `${paragraph(l.id)} ${l.title} · The Guitar Compendium`; }, [l.id, l.title]);
  // Blättern mit [ und ] (DESIGN_SYSTEM 4), nicht während einer Eingabe.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.ctrlKey || e.metaKey || e.altKey || t.closest('input, textarea, select, [contenteditable="true"]')) return;
      if (e.key === '[' && l.prev) navigate(`/lektion/${l.prev.id}`);
      if (e.key === ']' && l.next) navigate(`/lektion/${l.next.id}`);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [l.prev, l.next, navigate]);

  const running = (
    <>
      <Link to={`/inhalt#${l.discipline.id}`}>{l.discipline.roman} · {l.discipline.title}</Link>
      {' — '}
      <Link to={`/inhalt/${l.discipline.id}/${l.module.id}`}>Modul {l.module.number} · {l.module.title}</Link>
    </>
  );
  const aside = (
    <>
      <section aria-labelledby="zu-dieser-lektion">
        <Label id="zu-dieser-lektion" as="h2" bare>Zu dieser Lektion</Label>
        <dl className={s.factsSmall}>
          <div><dt>Stufe</dt><dd>{l.stage}{l.stageMax ? `–${l.stageMax}` : ''}</dd></div>
          <div><dt>Stränge</dt><dd>{l.strands}</dd></div>
          {l.tools && <div><dt>Werkzeuge</dt><dd><Inline md={l.tools} /></dd></div>}
        </dl>
        <BookmarkButton type="lesson" id={l.id} label={l.title} on={l.bookmarked} />
      </section>
      {l.prerequisites.length > 0 && (
        <section aria-labelledby="voraussetzungen">
          <Label id="voraussetzungen" as="h2">Voraussetzungen</Label>
          <ul className={s.asideList}>
            {l.prerequisites.map((o) => (
              <li key={o.id}><Link to={`/lernziel/${o.id}`}>{o.text}</Link> <span className={s.muted}>({paragraph(o.lessonId)}{o.strength === 'soft' ? ', hilfreich' : ''})</span></li>
            ))}
          </ul>
        </section>
      )}
      {l.leadsTo.length > 0 && (
        <section aria-labelledby="fuehrt-zu">
          <Label id="fuehrt-zu" as="h2">Führt weiter zu</Label>
          <ul className={s.asideList}>
            {l.leadsTo.slice(0, 8).map((o) => <li key={o.id}><Link to={`/lektion/${o.lessonId}`}>{paragraph(o.lessonId)} {o.lessonTitle}</Link></li>)}
            {l.leadsTo.length > 8 && <li className={s.muted}>und {l.leadsTo.length - 8} weitere</li>}
          </ul>
        </section>
      )}
      {l.terms.length > 0 && (
        <section aria-labelledby="begriffe">
          <Label id="begriffe" as="h2">Begriffe</Label>
          <ul className={s.asideList}>{l.terms.map((t) => <li key={t.id}><Link to={`/glossar/${t.id}`}>{t.term}</Link>{t.termEn && <span className={s.muted}> ({t.termEn})</span>}</li>)}</ul>
        </section>
      )}
      <TargetNotes target={{ type: 'lesson', id: l.id }} />
    </>
  );

  return (
    <BookLayout running={running} aside={aside}>
      <article>
        <ChapterHead number={paragraph(l.id)} title={l.title} subtitle={`Modul ${l.module.number} · ${l.module.title}`} />
        <section aria-labelledby="lernziele">
          <Label id="lernziele">Lernziele</Label>
          <ObjectiveList items={l.objectives} />
        </section>
        {l.blocks.length ? <LessonBlocks lesson={l} /> : (
          <Notice title="Text folgt">
            <p>Der Lehrtext dieser Lektion ist noch nicht geschrieben. Lernziele, Voraussetzungen und Einordnung oben stehen fest;
              Text, Beispiele und Übungen entstehen nach dem Plan in späteren Inhaltswellen.</p>
          </Notice>
        )}
        <UebenUndWerkzeuge lesson={l} />
        {l.references.length > 0 && (
          <section aria-labelledby="quellen" className={s.sources}>
            <Label id="quellen">Quellen dieser Lektion</Label>
            <ul className={s.refs}>
              {l.references.map((r) => (
                <li key={r.id}>
                  <span className={s.refMark} title={r.verified ? 'online gegengeprüft' : 'nicht online gegengeprüft'}>{r.verified ? '✔' : '○'}</span>
                  <span><Inline md={r.citation.replace(/https?:\/\/\S+$/, '').trim()} />{r.locator && <>, {r.locator}</>}{r.url && <> <a href={r.url} target="_blank" rel="noreferrer noopener">Online</a></>}</span>
                </li>
              ))}
            </ul>
          </section>
        )}
        <nav className={s.pager} aria-label="Blättern">
          {l.prev ? <Link to={`/lektion/${l.prev.id}`} rel="prev"><span aria-hidden="true">← </span>{paragraph(l.prev.id)} {l.prev.title}</Link> : <span />}
          {l.next ? <Link to={`/lektion/${l.next.id}`} rel="next" className={s.pagerNext}>{paragraph(l.next.id)} {l.next.title}<span aria-hidden="true"> →</span></Link> : <span />}
        </nav>
      </article>
    </BookLayout>
  );
}

/** Tafel am Ende der Lektion: Übungen zu ihren Lernzielen und die Werkzeuge des Moduls (Roadmap Etappe 3). */
function UebenUndWerkzeuge({ lesson: l }: { lesson: LessonDetail }) {
  const tools = [
    ...TOOLS.filter((t) => (t.toolId && l.toolIds.includes(t.toolId)) || l.toolIds.some((id) => ALSO_COVERS[id] === t.slug)).map((t) => ({ title: t.title, path: `/werkzeug/${t.slug}` })),
    ...PAGE_TOOLS.filter((t) => t.toolId !== 'tool.glossar' && t.toolId !== 'tool.uebungsjournal' && l.toolIds.includes(t.toolId)),
  ];
  if (!l.exercises.length && !tools.length) return null;
  return (
    <section aria-labelledby="ueben" className={s.panelBox}>
      <Label id="ueben">Üben und Werkzeuge</Label>
      {l.exercises.length > 0 && (
        <ul className={s.plainList}>
          {l.exercises.map((e) => <li key={e.id}><Link to={`/ueben/${e.id}`}>{e.title}</Link></li>)}
        </ul>
      )}
      {tools.length > 0 && <p>Werkzeuge zu diesem Kapitel: {tools.map((t, i) => <span key={t.path}>{i > 0 && ', '}<Link to={t.path}>{t.title}</Link></span>)}</p>}
    </section>
  );
}
