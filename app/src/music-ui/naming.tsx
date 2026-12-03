// Einstellung „deutsche oder internationale Tonnamen" für alle Musikbausteine.
import { createContext, useContext, type ReactNode } from 'react';
import type { Naming } from './theory.ts';

const NamingCtx = createContext<Naming>('de');

export function NamingProvider({ naming, children }: { naming: Naming; children: ReactNode }) {
  return <NamingCtx.Provider value={naming}>{children}</NamingCtx.Provider>;
}

export function useNaming(): Naming {
  return useContext(NamingCtx);
}
