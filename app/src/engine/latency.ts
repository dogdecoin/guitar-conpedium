// Latenzkalibrierung für den Rhythmustrainer (Roadmap 2.3, Architektur 12.3):
// Wer zum Klick klopft, tippt im Mittel um die Ausgabe- plus Eingabelatenz des Geräts versetzt.
// Der Median der Abweichungen ist robust gegen einzelne Ausreißer [D].

export interface LatencyEstimate { latencyMs: number; spreadMs: number; used: number }

const median = (xs: number[]) => {
  const s = [...xs].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

/** Taps und Klicks in ms auf derselben Uhr. Taps, die weiter als einen halben Abstand vom nächsten Klick liegen, zählen nicht. */
export function estimateLatency(tapsMs: number[], clicksMs: number[], minTaps = 6): LatencyEstimate | null {
  if (clicksMs.length < 2) return null;
  const gap = clicksMs[1] - clicksMs[0];
  const devs: number[] = [];
  for (const t of tapsMs) {
    let best = Infinity;
    for (const c of clicksMs) if (Math.abs(t - c) < Math.abs(best)) best = t - c;
    if (Math.abs(best) < gap / 2) devs.push(best);
  }
  if (devs.length < minTaps) return null;
  const latency = median(devs);
  return { latencyMs: Math.round(latency), spreadMs: Math.round(median(devs.map((d) => Math.abs(d - latency)))), used: devs.length };
}
