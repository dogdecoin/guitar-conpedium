// Lehrtext einer Lektion: Abschnitte mit Etikett, Direktiven als Noten, Griffbilder, Griffbrett, Übungstafeln, Lösungen.
import { Fragment, type ReactNode } from 'react';
import { Link } from 'react-router';
import { Markdown, type MdDirective } from '../lib/markdown.tsx';
import { Label } from '../ui/index.tsx';
import { BLOCK_HEADING } from '../../../db/src/content/blocks.ts';
import { Staff } from '../music-ui/Staff.tsx';
import { Fretboard } from '../music-ui/Fretboard.tsx';
import { ChordDiagram } from '../music-ui/ChordDiagram.tsx';
import { chordTones, scaleTones, fretboardMarks, voicingLayout, noteName } from '../music-ui/theory.ts';
import { useNaming } from '../music-ui/naming.tsx';
import type { BlockRow, LessonDetail } from '../data/protocol.ts';
import s from './lesson.module.css';

const FIGURES = new Set(['noten', 'griffbild', 'griffbrett']);

export function LessonBlocks({ lesson }: { lesson: LessonDetail }) {
  const naming = useNaming();
  // Abbildungen fortlaufend nummerieren: „Abb. 10.8-3"
  let fig = 0;
  const prefix = `${lesson.module.number}.${lesson.number}`;
  const render = (d: MdDirective, key: number): ReactNode => {
    const n = FIGURES.has(d.name) ? ++fig : 0;
    const num = `Abb. ${prefix}-${n}`;
    const cap = (t?: string) => (t ? `${num} · ${t}` : num);
    switch (d.name) {
      case 'noten':
        return <Staff key={key} source={d.body} time={d.attrs.takt ?? '4/4'} tab={d.attrs.tab === 'ja'} clef={(d.attrs.schluessel as 'violin-8' | 'violin' | 'bass' | undefined) ?? 'violin-8'} caption={cap(d.attrs.titel)} />;
      case 'griffbild': {
        const l = voicingLayout(d.attrs.griff, d.attrs.grundton, naming);
        return l ? <ChordDiagram key={key} layout={l} caption={cap(d.attrs.titel)} /> : null;
      }
      case 'griffbrett': {
        const tones = d.attrs.akkord ? chordTones(d.attrs.grundton, d.attrs.akkord) : d.attrs.skala ? scaleTones(d.attrs.grundton, d.attrs.skala) : null;
        if (!tones) return null;
        const [from, to] = (d.attrs.bereich ?? '0-12').split('-').map(Number);
        const what = 'symbol' in tones ? noteName(tones.root, naming) + tones.symbol : `${noteName(tones.root, naming)} ${tones.name}`;
        return <Fretboard key={key} marks={fretboardMarks(tones.tones, from, to, naming, d.attrs.beschriftung === 'stufe' ? 'degree' : 'name')} from={from} to={to}
          title={`Griffbrett, Bünde ${from} bis ${to}: Töne von ${what}`} caption={cap(d.attrs.titel ?? `Töne von ${what}, Bünde ${from}–${to}`)} />;
      }
      case 'uebung': {
        const ex = lesson.exercises.find((e) => e.id === d.attrs.id);
        return (
          <section key={key} className={s.panel} aria-label="Übung">
            <div className={s.panelHead}>Übung · {ex?.title ?? d.attrs.id}</div>
            {ex && <p>{ex.instructions}</p>}
            {ex && <p className={s.panelNote}><Link to={`/ueben/${ex.id}`}>Übung beginnen</Link> · Lernziel: <Link to={`/lernziel/${ex.objectiveId}`}>{ex.objectiveId}</Link></p>}
          </section>
        );
      }
      case 'loesung':
        return (
          <details key={key} className={s.solution}>
            <summary>Lösung zeigen</summary>
            <Markdown md={d.body} />
          </details>
        );
      default:
        return null;
    }
  };

  return (
    <>
      {lesson.blocks.map((b, i) => <Block key={i} block={b} index={i} render={render} />)}
    </>
  );
}

function Block({ block, index, render }: { block: BlockRow; index: number; render: (d: MdDirective, key: number) => ReactNode }) {
  const heading = BLOCK_HEADING[block.kind] ?? block.kind;
  const id = `abschnitt-${index + 1}`;
  const body = <Markdown md={block.body} directive={render} className={s.text} />;
  switch (block.kind) {
    case 'aside':
      return <aside className={s.aside} aria-labelledby={id}><div id={id} className={s.asideLabel}>{heading}</div>{body}</aside>;
    case 'retrieval_prompt':
      return <section className={s.retrieval} aria-labelledby={id}><Label id={id}>Erst erinnern</Label>{body}</section>;
    default:
      return (
        <section className={`${s.block} ${s['k_' + block.kind] ?? ''}`} aria-labelledby={id}>
          <Label id={id}>{heading}</Label>
          {block.kind === 'common_mistakes' ? <div className={s.mistakes}>{body}</div> : <Fragment>{body}</Fragment>}
        </section>
      );
  }
}
