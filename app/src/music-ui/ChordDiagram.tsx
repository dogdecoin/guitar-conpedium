// Akkorddiagramm (DESIGN_SYSTEM 6.3): senkrecht, Sattel oben, x/o über den Saiten, Fingernummern in den Punkten,
// Bundangabe links („5. Bd."), Tonnamen unter den Saiten.
import type { VoicingLayout } from './theory.ts';
import s from './music.module.css';

export function ChordDiagram({ layout, caption }: { layout: VoicingLayout; caption?: string }) {
  const cw = 22, rh = 26, rows = 4, left = 34, top = 44;
  const width = left + 5 * cw + 24;
  const height = top + rows * rh + 34;
  const xs = (i: number) => left + i * cw; // i = 0 (Saite 6) … 5 (Saite 1)
  const withNut = layout.baseFret === 1;
  const desc = layout.frets.map((f, i) => `Saite ${6 - i}: ${f === null ? 'nicht gespielt' : f === 0 ? 'leer' : `Bund ${f}`}${layout.names[i] ? ` (${layout.names[i]})` : ''}`).join(', ');
  return (
    <figure className={`${s.figure} ${s.chordFigure}`}>
      <svg className={s.chord} viewBox={`0 0 ${width} ${height}`} role="img" aria-label={`${layout.title}: ${desc}`} style={{ maxWidth: width * 1.3 }}>
        <text x={xs(0) + 2.5 * cw} y={14} className={s.chordTitle}>{layout.title}</text>
        {!withNut && <text x={left - 10} y={top + rh / 2 + 4} className={s.baseFret}>{layout.baseFret}. Bd.</text>}
        <line x1={xs(0)} x2={xs(5)} y1={top} y2={top} className={withNut ? s.nut : s.fret} />
        {Array.from({ length: rows }, (_, r) => <line key={r} x1={xs(0)} x2={xs(5)} y1={top + (r + 1) * rh} y2={top + (r + 1) * rh} className={s.fret} />)}
        {[0, 1, 2, 3, 4, 5].map((i) => <line key={i} x1={xs(i)} x2={xs(i)} y1={top} y2={top + rows * rh} className={s.string} style={{ strokeWidth: 1.6 - i * 0.15 }} />)}
        {layout.frets.map((f, i) => {
          if (f === null) return <text key={i} x={xs(i)} y={top - 8} className={s.openMark}>×</text>;
          if (f === 0) return <circle key={i} cx={xs(i)} cy={top - 12} r={5} className={s.openCircle} />;
          const row = f - layout.baseFret;
          const cy = top + row * rh + rh / 2;
          const root = layout.rootString !== null ? 6 - i === layout.rootString : i === layout.names.findIndex((n) => n !== null);
          return (
            <g key={i}>
              <circle cx={xs(i)} cy={cy} r={8.5} className={root ? s.markRoot : s.dot} />
              {layout.fingers[i] && <text x={xs(i)} y={cy + 0.5} className={root ? s.markTextRoot : s.dotText}>{layout.fingers[i]}</text>}
            </g>
          );
        })}
        {layout.names.map((n, i) => n && <text key={i} x={xs(i)} y={top + rows * rh + 20} className={s.stringName}>{n}</text>)}
      </svg>
      {caption && <figcaption className={s.caption}>{caption}</figcaption>}
    </figure>
  );
}
