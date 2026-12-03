// Griffbrett als Strichgrafik (DESIGN_SYSTEM 6.2): waagerecht, Sattel links, Saite 1 oben.
// Markierungen nach Rolle: Grundton grün gefüllt, Akkord-/Leiterton Kreis, Zusatzton Raute.
import type { FretMark } from './theory.ts';
import s from './music.module.css';

const INLAYS = [3, 5, 7, 9, 15, 17];

export interface FretPick { string: number; fret: number; state: 'selected' | 'right' | 'wrong' | 'missed' }

export function Fretboard({ marks, from = 0, to = 12, title, caption, onPick, picks = [] }: {
  marks: FretMark[]; from?: number; to?: number; title: string; caption?: string;
  /** Griffbrett zum Antworten: jede Stelle ist eine Schaltfläche */
  onPick?: (p: { string: number; fret: number }) => void; picks?: FretPick[];
}) {
  const showNut = from === 0;
  const first = showNut ? 1 : from;
  const frets = to - first + 1;
  const fw = 52, sh = 22, left = showNut ? 34 : 18, top = 16;
  const width = left + frets * fw + 10;
  const height = top + 5 * sh + 34;
  const x = (f: number) => (f === 0 ? left - 16 : left + (f - first) * fw + fw / 2);
  const y = (str: number) => top + (str - 1) * sh;
  return (
    <figure className={s.figure}>
      <svg className={s.fretboard} viewBox={`0 0 ${width} ${height}`} role={onPick ? "group" : "img"} aria-label={title} style={{ maxWidth: width * 1.15 }}>
        <title>{title}</title>
        {INLAYS.filter((f) => f >= first && f <= to).map((f) => <circle key={f} cx={x(f)} cy={top + 2.5 * sh} r={4} className={s.inlay} />)}
        {[12, 24].filter((f) => f >= first && f <= to).map((f) => (
          <g key={f}><circle cx={x(f)} cy={top + 1.5 * sh} r={4} className={s.inlay} /><circle cx={x(f)} cy={top + 3.5 * sh} r={4} className={s.inlay} /></g>
        ))}
        {Array.from({ length: frets + 1 }, (_, i) => (
          <line key={i} x1={left + i * fw} x2={left + i * fw} y1={top} y2={top + 5 * sh} className={i === 0 && showNut ? s.nut : s.fret} />
        ))}
        {[1, 2, 3, 4, 5, 6].map((str) => (
          <line key={str} x1={showNut ? left : left - 6} x2={left + frets * fw} y1={y(str)} y2={y(str)} className={s.string} style={{ strokeWidth: 0.6 + str * 0.22 }} />
        ))}
        {Array.from({ length: frets }, (_, i) => first + i).map((f) => (
          <text key={f} x={x(f)} y={top + 5 * sh + 22} className={s.fretNo}>{f}</text>
        ))}
        {marks.map((m) => {
          const cx = x(m.fret), cy = y(m.string);
          const label = <text x={cx} y={cy + 0.5} className={m.role === 'root' ? s.markTextRoot : s.markText}>{m.label}</text>;
          return (
            <g key={`${m.string}-${m.fret}`}>
              {m.role === 'extra'
                ? <rect x={cx - 9} y={cy - 9} width={18} height={18} transform={`rotate(45 ${cx} ${cy})`} className={s.markExtra} />
                : <circle cx={cx} cy={cy} r={m.label.length > 2 ? 11 : 10} className={m.role === 'root' ? s.markRoot : s.markTone} />}
              {label}
            </g>
          );
        })}
        {picks.map((p) => {
          const cx = x(p.fret), cy = y(p.string);
          return <circle key={`p${p.string}-${p.fret}`} cx={cx} cy={cy} r={9} className={s['pick_' + p.state]} />;
        })}
        {onPick && [1, 2, 3, 4, 5, 6].flatMap((str) => (showNut ? [0] : []).concat(Array.from({ length: frets }, (_, i) => first + i)).map((f) => {
          const cx = x(f), cy = y(str);
          const w = f === 0 ? 24 : fw;
          const sel = picks.some((p) => p.string === str && p.fret === f);
          return (
            <rect key={`h${str}-${f}`} x={cx - w / 2} y={cy - sh / 2} width={w} height={sh} className={s.hit} tabIndex={0} role="button"
              aria-pressed={sel} aria-label={`Saite ${str}, ${f === 0 ? 'leer' : `${f}. Bund`}`}
              onClick={() => onPick({ string: str, fret: f })}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onPick({ string: str, fret: f }); } }} />
          );
        }))}
      </svg>
      {caption && <figcaption className={s.caption}>{caption}</figcaption>}
    </figure>
  );
}
