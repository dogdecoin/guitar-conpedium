// Wurzel der Oberfläche: wartet auf die Datenbank und zeigt dann die Seiten.
import { BrowserRouter, Route, Routes } from 'react-router';
import { usePhase, useClient, useQuery } from './data/hooks.tsx';
import type React from 'react';
import { Arbeitstisch } from './routes/Arbeitstisch.tsx';
import { Inhalt } from './routes/Inhalt.tsx';
import { Daten } from './routes/Daten.tsx';
import { Muster } from './routes/Muster.tsx';
import { NichtGefunden } from './routes/NichtGefunden.tsx';
import { Modul } from './routes/Modul.tsx';
import { Lektion } from './routes/Lektion.tsx';
import { Lernziel } from './routes/Lernziel.tsx';
import { Glossar, Begriff } from './routes/Glossar.tsx';
import { Bibliothek } from './routes/Bibliothek.tsx';
import { Suche } from './routes/Suche.tsx';
import { Journal } from './routes/Journal.tsx';
import { Notizen } from './routes/Notizen.tsx';
import { Einstellungen } from './routes/Einstellungen.tsx';
import { Ueben } from './routes/Ueben.tsx';
import { Sitzung } from './routes/Sitzung.tsx';
import { Einstufung, EinstufungBlock } from './routes/Einstufung.tsx';
import { Stand } from './routes/Stand.tsx';
import { Werkzeuge, Werkzeug } from './routes/Werkzeuge.tsx';
import { Meilensteine } from './routes/Meilensteine.tsx';
import { Repertoire } from './routes/Repertoire.tsx';
import { Kompositionen, Komposition } from './routes/Komposition.tsx';
import { NamingProvider } from './music-ui/naming.tsx';
import { MicProvider } from './audio/mic.tsx';
import { Button, ChapterHead, Notice } from './ui/index.tsx';
import s from './app.module.css';

export function App() {
  const phase = usePhase();
  const client = useClient();
  if (phase.kind === 'starting') {
    return <div className={s.gate} role="status" aria-live="polite"><p className={s.gateText}>Das Compendium wird geöffnet …</p></div>;
  }
  if (phase.kind === 'elsewhere') {
    return (
      <div className={s.gate}>
        <ChapterHead title="Bereits geöffnet" />
        <p>{phase.handedOver ? 'Das Compendium wurde in einem anderen Fenster übernommen.' : 'Das Compendium ist bereits in einem anderen Fenster oder Tab geöffnet.'}
          {' '}Damit dein Lernstand nicht gleichzeitig an zwei Stellen verändert wird, ist es nur in einem Fenster aktiv.</p>
        <Button variant="primary" onClick={() => client.takeOver()}>Hierhin wechseln</Button>
      </div>
    );
  }
  if (phase.kind === 'fatal') {
    return (
      <div className={s.gate}>
        <ChapterHead title="Das Compendium kann nicht starten" />
        <Notice tone="warn" role="alert"><p>{phase.message}</p></Notice>
        {phase.code === 'no-opfs' && <p>Mögliche Ursachen: ein privates Fenster, ein sehr alter Browser oder blockierte Website-Daten. Das Compendium braucht den privaten Dateispeicher des Browsers (Origin Private File System).</p>}
        {phase.code === 'migration-failed' && <p>Dein Lernstand ist unverändert; vor jeder Aktualisierung wird gesichert. Bitte die App neu laden. Bleibt der Fehler, die Sicherung unter „Daten" nicht löschen.</p>}
        <Button onClick={() => location.reload()}>Neu laden</Button>
      </div>
    );
  }
  const status = phase.status;
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '')}>
      <Naming>
      <Routes>
        <Route path="/" element={<Arbeitstisch status={status} />} />
        <Route path="/inhalt" element={<Inhalt />} />
        <Route path="/inhalt/:disziplin/:modul" element={<Modul />} />
        <Route path="/modul/:modul" element={<Modul />} />
        <Route path="/lektion/:id" element={<Lektion />} />
        <Route path="/lernziel/:id" element={<Lernziel />} />
        <Route path="/glossar" element={<Glossar />} />
        <Route path="/glossar/:begriff" element={<Begriff />} />
        <Route path="/bibliothek" element={<Bibliothek />} />
        <Route path="/suche" element={<Suche />} />
        <Route path="/journal" element={<Journal />} />
        <Route path="/ueben/:id" element={<Ueben />} />
        <Route path="/sitzung" element={<Sitzung />} />
        <Route path="/einstufung" element={<Einstufung />} />
        <Route path="/einstufung/:block" element={<EinstufungBlock />} />
        <Route path="/stand" element={<Stand />} />
        <Route path="/werkzeuge" element={<Werkzeuge />} />
        <Route path="/meilensteine" element={<Meilensteine />} />
        <Route path="/repertoire" element={<Repertoire />} />
        <Route path="/komposition" element={<Kompositionen />} />
        <Route path="/komposition/:id" element={<Komposition />} />
        <Route path="/werkzeug/:slug" element={<Werkzeug />} />
        <Route path="/notizen" element={<Notizen />} />
        <Route path="/einstellungen" element={<Einstellungen />} />
        <Route path="/einstellungen/daten" element={<Daten status={status} />} />
        {import.meta.env.DEV && <Route path="/muster" element={<Muster />} />}
        <Route path="*" element={<NichtGefunden />} />
      </Routes>
      </Naming>
    </BrowserRouter>
  );
}

/** Tonnamen-Einstellung aus dem Profil für alle Musikbausteine. */
function Naming({ children }: { children: React.ReactNode }) {
  const profile = useQuery(['profile', '*'], 'getProfile');
  return <NamingProvider naming={profile.data?.noteNaming ?? 'de'}><MicProvider enabled={!!profile.data?.microphone}>{children}</MicProvider></NamingProvider>;
}
