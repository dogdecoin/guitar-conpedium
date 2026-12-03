// Gesäter Zufallsgenerator (Mulberry32): gleicher Seed → gleiche Aufgabe (Architektur 10.1).
export interface Rng {
  next(): number;
  int(min: number, max: number): number;
  pick<T>(xs: readonly T[]): T;
  shuffle<T>(xs: readonly T[]): T[];
  chance(p: number): boolean;
}

export function rng(seed: number): Rng {
  let a = seed >>> 0;
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const r: Rng = {
    next,
    int: (min, max) => min + Math.floor(next() * (max - min + 1)),
    pick: (xs) => { if (!xs.length) throw new Error('Leere Auswahl'); return xs[Math.floor(next() * xs.length)]; },
    shuffle: (xs) => { const o = [...xs]; for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; },
    chance: (p) => next() < p,
  };
  return r;
}

export function newSeed(): number {
  return (Math.random() * 2 ** 32) >>> 0;
}
