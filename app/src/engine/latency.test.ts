import { describe, expect, it } from 'vitest';
import { estimateLatency } from './latency.ts';

describe('estimateLatency', () => {
  const clicks = Array.from({ length: 8 }, (_, i) => 1000 + i * 750);
  it('findet einen gleichmäßigen Versatz', () => {
    const r = estimateLatency(clicks.map((c) => c + 40), clicks);
    expect(r).toEqual({ latencyMs: 40, spreadMs: 0, used: 8 });
  });
  it('ist robust gegen Ausreißer und ignoriert Taps ohne nahen Klick', () => {
    const taps = clicks.map((c, i) => c + (i === 3 ? 300 : 30 + (i % 2) * 10));
    taps.push(clicks[7] + 2000);
    const r = estimateLatency(taps, clicks)!;
    expect(r.latencyMs).toBeGreaterThanOrEqual(30);
    expect(r.latencyMs).toBeLessThanOrEqual(40);
    expect(r.used).toBe(8);
  });
  it('verlangt genug Taps', () => {
    expect(estimateLatency(clicks.slice(0, 3).map((c) => c + 20), clicks)).toBeNull();
  });
});
