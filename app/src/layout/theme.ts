// Darstellung: automatisch (Systemeinstellung), Tag oder Abend (DESIGN_SYSTEM 2.2).
// Gerätebezogene Vorliebe, daher im Browser gespeichert und nicht im Lernstand.
import { useCallback, useEffect, useState } from 'react';

export type Theme = 'auto' | 'tag' | 'abend';
export const THEME_LABEL: Record<Theme, string> = { auto: 'automatisch', tag: 'Tag', abend: 'Abend' };
const KEY = 'compendium-darstellung';
const ORDER: Theme[] = ['auto', 'tag', 'abend'];

function read(): Theme {
  try { const v = localStorage.getItem(KEY); return v === 'tag' || v === 'abend' ? v : 'auto'; } catch { return 'auto'; }
}

export function applyTheme(t: Theme = read()): void {
  if (t === 'auto') delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme = t;
}

export function useTheme(): [Theme, () => void] {
  const [theme, setTheme] = useState<Theme>(read);
  useEffect(() => {
    applyTheme(theme);
    try { if (theme === 'auto') localStorage.removeItem(KEY); else localStorage.setItem(KEY, theme); } catch { /* privat */ }
  }, [theme]);
  const cycle = useCallback(() => setTheme((t) => ORDER[(ORDER.indexOf(t) + 1) % ORDER.length]), []);
  return [theme, cycle];
}
