// Rhythmusbild: Notenwerte auf einer Linie, mit Bögen, Triolen und Balken nach Taktart (VexFlow).
import { useEffect, useRef, useState } from 'react';
import s from './music.module.css';

export interface RhythmEv { beats: number; rest?: boolean; tie?: boolean; triplet?: boolean; dots?: number }

type VF = typeof import('vexflow/bravura');
let vfPromise: Promise<VF> | null = null;
const loadVF = () => (vfPromise ??= import('vexflow/bravura').then(async (m) => { await document.fonts.load('30px Bravura').catch(() => undefined); return m; }));

/** Viertelschläge → VexFlow-Dauer. */
export function vfDuration(e: RhythmEv): string {
  if (e.triplet) return '8';
  const base: Record<string, string> = { '4': 'w', '3': 'h', '2': 'h', '1.5': 'q', '1': 'q', '0.75': '8', '0.5': '8', '0.25': '16' };
  const d = base[String(e.beats)];
  if (!d) throw new Error('Notenwert nicht darstellbar: ' + e.beats);
  const dotted = e.dots ?? ([3, 1.5, 0.75].includes(e.beats) ? 1 : 0);
  return d + 'd'.repeat(dotted);
}

const DUR_DE: Record<string, string> = { w: 'Ganze', h: 'Halbe', q: 'Viertel', '8': 'Achtel', '16': 'Sechzehntel' };

export function describeRhythm(bars: RhythmEv[][]): string {
  return bars.map((b, i) => `Takt ${i + 1}: ` + b.map((e) => {
    const d = vfDuration(e);
    const name = (d.includes('d') ? 'punktierte ' : '') + DUR_DE[d.replace(/d/g, '')] + (e.triplet ? '-Triole' : '');
    return (e.rest ? name + ' Pause' : name) + (e.tie ? ' (übergebunden)' : '');
  }).join(', ')).join('; ');
}

export function RhythmStaff({ bars, meter, caption }: { bars: RhythmEv[][]; meter: string; caption?: string }) {
  const host = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setWidth(Math.floor(e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const key = JSON.stringify(bars) + meter;
  useEffect(() => {
    const el = host.current;
    if (!el || width < 50) return;
    let cancelled = false;
    loadVF().then((VF) => {
      if (cancelled) return;
      el.querySelector('svg')?.remove();
      try { draw(VF, el, bars, meter, width); } catch (e) { setError((e as Error).message); }
    }, (e: Error) => setError('Notensatz konnte nicht geladen werden: ' + e.message));
    return () => { cancelled = true; };
  }, [key, width]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <figure className={s.figure}>
      <div ref={host} className={s.rhythm} role="img" aria-label={`Rhythmus im ${meter}-Takt. ${describeRhythm(bars)}`} />
      {error && <p className={s.error} role="alert">{error}</p>}
      {caption && <figcaption className={s.caption}>{caption}</figcaption>}
    </figure>
  );
}

function draw(VF: VF, el: HTMLDivElement, bars: RhythmEv[][], meter: string, avail: number) {
  const { Renderer, Stave, StaveNote, Voice, Formatter, Beam, Tuplet, StaveTie, Dot, Fraction } = VF;
  const perLine = avail < 520 ? 1 : 2;
  const lines = Math.ceil(bars.length / perLine);
  const lineH = 120;
  const r = new Renderer(el, Renderer.Backends.SVG);
  r.resize(avail, lines * lineH);
  const ctx = r.getContext();
  ctx.setFillStyle('currentColor');
  ctx.setStrokeStyle('currentColor');
  const [num, den] = meter.split('/').map(Number);
  // Balkengruppen: 7/8 als 2+2+3, 5/8 als 2+3, sonst punktierte Viertel (x/8) oder Viertel
  const groups = meter === '7/8' ? [new Fraction(2, 8), new Fraction(2, 8), new Fraction(3, 8)]
    : meter === '5/8' ? [new Fraction(2, 8), new Fraction(3, 8)]
    : den === 8 ? [new Fraction(3, 8)] : [new Fraction(1, 4)];
  let prevLast: InstanceType<VF['StaveNote']> | null = null;
  let tiePending = false;
  bars.forEach((bar, i) => {
    const line = Math.floor(i / perLine), col = i % perLine;
    const w = (avail - 10) / perLine;
    const stave = new Stave(5 + col * w, line * lineH + 20, w, { numLines: 1 });
    if (i === 0) stave.addTimeSignature(meter);
        stave.setContext(ctx).draw();
    // Bei einer Linie zeichnet VexFlow keine sichtbaren Taktstriche: selbst setzen.
    const ly = stave.getYForLine(0);
    const bx = stave.getX() + stave.getWidth();
    ctx.fillRect(bx - 1, ly - 12, 1, 24);
    if (i === bars.length - 1) ctx.fillRect(bx - 5, ly - 12, 1, 24), ctx.fillRect(bx - 3, ly - 12, 3, 24);
    if (col === 0 && i > 0) ctx.fillRect(stave.getX(), ly - 12, 1, 24);
    const notes = bar.map((e) => {
      const d = vfDuration(e);
      const n = new StaveNote({ keys: ['f/5'], duration: d.replace(/d/g, '') + (e.rest ? 'r' : ''), stemDirection: 1 });
      for (let k = 0; k < (d.match(/d/g)?.length ?? 0); k++) Dot.buildAndAttach([n], { all: true });
      return n;
    });
    const voice = new Voice({ numBeats: num, beatValue: den }).setMode(Voice.Mode.SOFT).addTickables(notes);
    const tuplets: InstanceType<VF['Tuplet']>[] = [];
    for (let k = 0; k < bar.length; k++) {
      if (bar[k].triplet && bar[k + 1]?.triplet && bar[k + 2]?.triplet) { tuplets.push(new Tuplet(notes.slice(k, k + 3), { numNotes: 3, notesOccupied: 2, location: 1, bracketed: false })); k += 2; }
    }
    const beams = Beam.generateBeams(notes.filter((_, k) => !bar[k].rest), { groups, stemDirection: 1 });
    new Formatter().joinVoices([voice]).format([voice], w - (stave.getNoteStartX() - stave.getX()) - 16);
    voice.draw(ctx, stave);
    beams.forEach((b) => b.setContext(ctx).draw());
    tuplets.forEach((t) => t.setContext(ctx).draw());
    bar.forEach((e, k) => {
      if (tiePending && k === 0 && prevLast) new StaveTie({ firstNote: prevLast, lastNote: notes[0], firstIndexes: [0], lastIndexes: [0] }).setContext(ctx).draw();
      if (e.tie && k + 1 < bar.length) new StaveTie({ firstNote: notes[k], lastNote: notes[k + 1], firstIndexes: [0], lastIndexes: [0] }).setContext(ctx).draw();
    });
    tiePending = !!bar[bar.length - 1].tie;
    prevLast = notes[notes.length - 1];
  });
  const svg = el.querySelector('svg');
  if (svg) { svg.setAttribute('aria-hidden', 'true'); svg.removeAttribute('width'); svg.setAttribute('viewBox', `0 0 ${avail} ${lines * lineH}`); svg.style.width = '100%'; svg.style.height = 'auto'; }
}
