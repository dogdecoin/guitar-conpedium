// Abschnitte einer Lektion (Brief Abschnitt 11, Pädagogisches Rahmenwerk 3.1).
// Gemeinsam genutzt vom Lektions-Import (Node) und von der Lektionsansicht (Browser).
export const BLOCK_TYPES: { heading: string; kind: string; required: boolean }[] = [
  { heading: 'Definition', kind: 'definition', required: true },
  { heading: 'Erklärung', kind: 'explanation', required: true },
  { heading: 'Theorie', kind: 'theory', required: true },
  { heading: 'Notation', kind: 'notation', required: true },
  { heading: 'Gitarre', kind: 'guitar_example', required: true },
  { heading: 'Anwendung', kind: 'application', required: true },
  { heading: 'Typische Fehler', kind: 'common_mistakes', required: true },
  { heading: 'Übungen', kind: 'exercise', required: true },
  { heading: 'Kurztest', kind: 'assessment', required: true },
  { heading: 'Literatur', kind: 'references', required: true },
  { heading: 'Abrufen', kind: 'retrieval_prompt', required: false },
  { heading: 'Hören', kind: 'listening', required: false },
  { heading: 'Geschichte', kind: 'history_note', required: false },
  { heading: 'Ausgearbeitetes Beispiel', kind: 'worked_example', required: false },
  { heading: 'Ergänzendes Beispiel', kind: 'faded_example', required: false },
  { heading: 'Randnotiz', kind: 'aside', required: false },
];

export const BLOCK_HEADING: Record<string, string> = Object.fromEntries(BLOCK_TYPES.map((b) => [b.kind, b.heading]));
