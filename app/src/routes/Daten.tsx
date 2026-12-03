// Einstellungen → Daten: Speicherstatus, Sicherung, Export, Wiederherstellung (Architektur 8).
import { useRef, useState } from 'react';
import { BookLayout } from '../layout/BookLayout.tsx';
import { Button, ChapterHead, Label, Notice, Table, numCell } from '../ui/index.tsx';
import { useClient, useQuery } from '../data/hooks.tsx';
import type { BackupRow, RestoreReport, StatusInfo } from '../data/protocol.ts';
import { backupFileName, formatAgo, formatBytes, formatDateTime } from '../lib/format.ts';
import { saveFile } from '../lib/files.ts';
import { useStorage } from '../lib/storage.ts';
import s from './routes.module.css';

const REASON: Record<BackupRow['reason'], string> = {
  manual: 'von Hand', pre_migration: 'vor Aktualisierung', scheduled: 'täglich', pre_restore: 'vor Wiederherstellung',
};

export function Daten({ status }: { status: StatusInfo }) {
  return (
    <BookLayout running={<>Einstellungen · Daten und Sicherung</>}>
      <ChapterHead title="Daten und Sicherung" subtitle="Dein Lernstand gehört dir und bleibt auf diesem Gerät" />
      <Speicher status={status} />
      <Dateisicherung status={status} />
      <InterneSicherungen />
      <Wiederherstellen />
      {status.orphans.length > 0 && <Waisen status={status} />}
    </BookLayout>
  );
}

function Speicher({ status }: { status: StatusInfo }) {
  const st = useStorage();
  const [asked, setAsked] = useState<boolean | null>(null);
  return (
    <section aria-labelledby="speicher">
      <Label id="speicher">Speicher</Label>
      <p>Der Lernstand liegt im privaten Speicher dieses Browsers für die Adresse <strong className="nums-lining">{location.origin}</strong>.
        Unter einer anderen Adresse oder in einem anderen Browser ist er nicht sichtbar.</p>
      <dl className={s.facts}>
        <div><dt>Dauerhafter Speicher</dt><dd>{st.persisted === null ? 'unbekannt' : st.persisted ? 'ja, der Browser räumt ihn nicht automatisch' : 'nein, der Browser könnte ihn bei Platzmangel räumen'}</dd></div>
        <div><dt>Belegt</dt><dd>{formatBytes(st.usage)}{st.quota ? ` von ${formatBytes(st.quota)}` : ''}</dd></div>
        <div><dt>Schema der Nutzerdaten</dt><dd>Version {status.schemaVersion}</dd></div>
        <div><dt>Inhalte</dt><dd>Version {status.contentVersion}, erstellt {status.contentBuiltAt ? formatDateTime(status.contentBuiltAt) : '–'}</dd></div>
        <div><dt>SQLite</dt><dd>{status.sqliteVersion}</dd></div>
      </dl>
      {st.persisted === false && (
        <div className={s.actions}>
          <Button onClick={async () => setAsked(await st.request())}>Dauerhaften Speicher anfordern</Button>
          {asked === false && <span className="nums-lining">Der Browser hat abgelehnt. Er entscheidet das selbst, oft nach Nutzung oder Installation der App. Regelmäßige Dateisicherungen sind deshalb wichtig.</span>}
        </div>
      )}
    </section>
  );
}

function Dateisicherung({ status }: { status: StatusInfo }) {
  const client = useClient();
  const [msg, setMsg] = useState<{ tone: 'ok' | 'warn'; text: string }>();
  const [busy, setBusy] = useState(false);
  const run = async (kind: 'sqlite' | 'json') => {
    setBusy(true); setMsg(undefined);
    try {
      const name = backupFileName(kind);
      const data = kind === 'sqlite' ? await client.call('exportDatabase') : await client.call('exportJson');
      const r = await saveFile(data, name, kind === 'sqlite' ? 'application/vnd.sqlite3' : 'application/json');
      if (!r.saved) return;
      const size = typeof data === 'string' ? new TextEncoder().encode(data).byteLength : data.byteLength;
      if (kind === 'sqlite') await client.call('recordFileBackup', r.name, size);
      await client.refreshStatus();
      setMsg({ tone: 'ok', text: `Gespeichert als ${r.name} (${formatBytes(size)}).` });
    } catch (e) {
      setMsg({ tone: 'warn', text: (e as Error).message });
    } finally { setBusy(false); }
  };
  return (
    <section aria-labelledby="datei">
      <Label id="datei">Sicherung als Datei</Label>
      <p>Eine vollständige Kopie deines Lernstands als Datei auf deinem Gerät. Empfohlen einmal pro Woche; zuletzt: {formatAgo(status.lastFileBackupAt)}.</p>
      <div className={s.actions}>
        <Button variant="primary" disabled={busy} onClick={() => run('sqlite')}>Sicherung speichern</Button>
        <Button disabled={busy} onClick={() => run('json')}>Als lesbare Datei exportieren (JSON)</Button>
      </div>
      <p className={s.lead}>Die JSON-Datei enthält dieselben Daten in einer Form, die auch ohne das Compendium lesbar bleibt.</p>
      {msg && <Notice tone={msg.tone} role="status"><p>{msg.text}</p></Notice>}
    </section>
  );
}

function InterneSicherungen() {
  const client = useClient();
  const list = useQuery(['backups'], 'listBackups');
  const [busy, setBusy] = useState(false);
  const download = async (b: BackupRow) => {
    const bytes = await client.call('backupFile', b.id);
    await saveFile(bytes, `compendium-${b.createdAt.slice(0, 10)}-${b.reason}.sqlite`, 'application/vnd.sqlite3');
  };
  return (
    <section aria-labelledby="intern">
      <Label id="intern">Sicherungsverzeichnis</Label>
      <p>Das Compendium sichert sich automatisch: täglich beim Start, vor jeder Aktualisierung und vor jeder Wiederherstellung. Die letzten zehn internen Sicherungen bleiben erhalten.</p>
      <div className={s.actions}>
        <Button disabled={busy} onClick={async () => { setBusy(true); try { await client.call('createInternalBackup'); await client.refreshStatus(); } finally { setBusy(false); } }}>Jetzt intern sichern</Button>
      </div>
      {list.data && list.data.length > 0 ? (
        <Table caption="Sicherungen">
          <thead><tr><th>Zeitpunkt</th><th>Anlass</th><th>Ort</th><th className={numCell}>Größe</th><th><span className="visually-hidden">Aktion</span></th></tr></thead>
          <tbody>
            {list.data.map((b) => (
              <tr key={b.id}>
                <td>{formatDateTime(b.createdAt)}</td>
                <td>{REASON[b.reason]}</td>
                <td>{b.internal ? 'intern' : b.location.replace(/^datei:/, 'Datei ')}</td>
                <td className={numCell}>{formatBytes(b.sizeBytes)}</td>
                <td>{b.internal && <Button variant="text" onClick={() => download(b)}>Herunterladen</Button>}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      ) : <p className={s.lead}>Noch keine Sicherungen.</p>}
    </section>
  );
}

function Wiederherstellen() {
  const client = useClient();
  const input = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [report, setReport] = useState<RestoreReport>();
  const [error, setError] = useState<string>();
  const run = async () => {
    if (!file) return;
    setBusy(true); setError(undefined); setReport(undefined);
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const kind = file.name.toLowerCase().endsWith('.json') ? 'json' : 'sqlite';
      const r = await client.call('restore', kind, bytes);
      await client.refreshStatus();
      setReport(r); setFile(null);
      if (input.current) input.current.value = '';
    } catch (e) { setError((e as Error).message); } finally { setBusy(false); }
  };
  return (
    <section aria-labelledby="wiederherstellen">
      <Label id="wiederherstellen">Wiederherstellen</Label>
      <p>Spielt eine Sicherung (.sqlite) oder einen Export (.json) ein. Der aktuelle Stand wird vorher automatisch gesichert und kann jederzeit zurückgeholt werden.</p>
      <div className={s.actions}>
        <input ref={input} type="file" accept=".sqlite,.json,application/json,application/vnd.sqlite3,application/octet-stream"
          aria-label="Sicherungsdatei wählen" onChange={(e) => { setFile(e.target.files?.[0] ?? null); setReport(undefined); setError(undefined); }} />
      </div>
      {file && (
        <Notice title="Bestätigen" tone="warn">
          <p>Der aktuelle Lernstand wird durch den Stand aus <strong>{file.name}</strong> ersetzt. Vorher wird er intern gesichert.</p>
          <div className={s.actions}>
            <Button variant="primary" disabled={busy} onClick={run}>Wiederherstellen</Button>
            <Button variant="text" onClick={() => { setFile(null); if (input.current) input.current.value = ''; }}>Abbrechen</Button>
          </div>
        </Notice>
      )}
      {error && <Notice title="Nicht wiederhergestellt" tone="warn" role="alert"><p>{error}</p><p>Dein bisheriger Lernstand ist unverändert.</p></Notice>}
      {report && (
        <Notice title="Wiederhergestellt" tone="ok" role="status">
          <p>{report.notes} Notizen, {report.attempts} Übungsversuche, {report.sessions} Sitzungen und {report.mastery} Lernzielstände übernommen
            {report.schemaVersionBefore !== report.schemaVersionAfter ? `; von Schema-Version ${report.schemaVersionBefore} auf ${report.schemaVersionAfter} gebracht` : ''}.
            {report.orphans.length > 0 ? ` ${report.orphans.length} Verweise zeigen auf Inhalte, die es nicht mehr gibt.` : ''}</p>
          <p>Der vorherige Stand liegt im Sicherungsverzeichnis („vor Wiederherstellung").</p>
        </Notice>
      )}
    </section>
  );
}

function Waisen({ status }: { status: StatusInfo }) {
  return (
    <section aria-labelledby="waisen">
      <Label id="waisen">Verweise auf entfernte Inhalte</Label>
      <p>Diese Einträge bleiben gespeichert, erscheinen aber nicht mehr im Plan.</p>
      <Table caption="Verwaiste Verweise">
        <thead><tr><th>Tabelle</th><th>Feld</th><th>Kennung</th></tr></thead>
        <tbody>{status.orphans.map((o, i) => <tr key={i}><td>{o.table}</td><td>{o.column}</td><td>{o.id}</td></tr>)}</tbody>
      </Table>
    </section>
  );
}
