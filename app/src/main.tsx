import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/fonts.css';
import './styles/tokens.css';
import './styles/base.css';
import { App } from './App.tsx';
import { DataClient } from './data/client.ts';
import { DataProvider } from './data/hooks.tsx';
import { applyTheme } from './layout/theme.ts';
import { readStorage, requestPersist } from './lib/storage.ts';

applyTheme();

const client = new DataClient(() => new Worker(new URL('./data/worker/db-worker.ts', import.meta.url), { type: 'module', name: 'compendium-daten' }));
client.start();

// Nach dem ersten erfolgreichen Start um dauerhaften Speicher bitten (Architektur 8.1).
const off = client.onPhase(() => {
  if (client.phase.kind !== 'ready') return;
  off();
  void readStorage().then((s) => { if (s.persisted === false) void requestPersist(); });
});

// Offline-Betrieb: Service Worker nur im Build (Architektur 14).
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => { void navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`); });
}

// Zum Testen und Debuggen erreichbar (nur lesend benutzen).
(window as unknown as { compendium: DataClient }).compendium = client;

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <DataProvider client={client}><App /></DataProvider>
  </StrictMode>,
);
