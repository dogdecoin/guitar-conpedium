// Harmonische Funktionen und kuratierte Progressionen.
// Progressionen werden in Stufen gespeichert; tests/music.test.ts löst sie in C-Dur bzw. a-Moll auf
// und vergleicht mit bekannten Akkordfolgen.

export const FUNCTIONS = [
  { id: 'T', group: 'T', name_de: 'Tonika', name_en: 'tonic', description_de: 'Ruhepol der Tonart, Dur-Tonika (I).' },
  { id: 'S', group: 'S', name_de: 'Subdominante', name_en: 'subdominant', description_de: 'Dur-Akkord auf der 4. Stufe (IV); führt von der Tonika weg, meist zur Dominante.' },
  { id: 'D', group: 'D', name_de: 'Dominante', name_en: 'dominant', description_de: 'Dur-Akkord auf der 5. Stufe (V, V7); enthält den Leitton und drängt zur Tonika.' },
  { id: 'Tp', group: 'T', name_de: 'Tonikaparallele', name_en: 'tonic relative (vi)', description_de: 'Moll-Akkord eine kleine Terz unter der Dur-Tonika (vi); vertritt die Tonika, z. B. im Trugschluss.' },
  { id: 'Sp', group: 'S', name_de: 'Subdominantparallele', name_en: 'subdominant relative (ii)', description_de: 'ii in Dur; wichtigste Prädominante im ii–V–I.' },
  { id: 'Dp', group: 'D', name_de: 'Dominantparallele', name_en: 'dominant relative (iii)', description_de: 'iii in Dur, funktional mehrdeutig (auch als Tonika-Gegenklang Tg gedeutet).' },
  { id: 'Tg', group: 'T', name_de: 'Tonikagegenklang', name_en: 'tonic counter-relative', description_de: 'Alternative Deutung von iii in Dur als Tonikavertreter (Leittonwechselklang).' },
  { id: 'Dv', group: 'D', name_de: 'Verkürzte Dominante', name_en: 'incomplete dominant (vii°)', description_de: 'vii° bzw. viiø7/vii°7: Dominantseptakkord ohne Grundton; in der Funktionstheorie als durchgestrichenes D notiert.' },
  { id: 't', group: 'T', name_de: 'Moll-Tonika', name_en: 'minor tonic', description_de: 'Tonika in Moll (i).' },
  { id: 's', group: 'S', name_de: 'Moll-Subdominante', name_en: 'minor subdominant', description_de: 'iv in Moll; auch ii° bzw. iiø7 als Subdominantvertreter.' },
  { id: 'd', group: 'D', name_de: 'Moll-Dominante', name_en: 'minor dominant', description_de: 'v in natürlichem Moll; ohne Leitton schwächer als die Dur-Dominante.' },
  { id: 'tP', group: 'T', name_de: 'Tonikaparallele in Moll', name_en: 'relative major of minor tonic (III)', description_de: 'III in Moll; die Dur-Paralleltonart.' },
  { id: 'sP', group: 'S', name_de: 'Subdominantparallele in Moll', name_en: 'submediant in minor (VI)', description_de: 'VI in Moll; wichtiger Subdominantvertreter, Ziel des Trugschlusses in Moll.' },
  { id: 'dP', group: 'D', name_de: 'Dominantparallele in Moll', name_en: 'subtonic (VII)', description_de: 'VII in natürlichem Moll; oft als V/III gedeutet.' },
  { id: 'sn', group: 'S', name_de: 'Neapolitaner', name_en: 'Neapolitan', description_de: '♭II, meist als Sextakkord (N6); Subdominantfunktion vor der Dominante.' },
  { id: '(D)', group: 'D', name_de: 'Zwischendominante', name_en: 'secondary dominant', description_de: 'Dominante zu einer anderen Stufe als der Tonika, z. B. V7/V; in Klammern notiert.' },
] as const;

export interface Step { roman: string; degree: number; alt?: number; type: string; inv?: number; bars?: number; fn?: string }
export interface ProgressionDef { id: string; name_de: string; name_en: string; mode: 'major' | 'minor'; category: string; description_de: string; steps: Step[]; expectedInC?: string[] }

// expectedInC: erwartete Akkordnamen in C-Dur bzw. a-Moll (Test). Format: Grundton-ID + Typ.
export const PROGRESSIONS: ProgressionDef[] = [
  { id: 'cad_authentic', name_de: 'Ganzschluss (authentische Kadenz)', name_en: 'authentic cadence', mode: 'major', category: 'cadence',
    description_de: 'Dominante zur Tonika. Vollkommen, wenn beide Akkorde in Grundstellung stehen und die Oberstimme auf dem Grundton endet.',
    steps: [{ roman: 'V7', degree: 5, type: '7', fn: 'D' }, { roman: 'I', degree: 1, type: 'maj', fn: 'T' }], expectedInC: ['G:7', 'C:maj'] },
  { id: 'cad_plagal', name_de: 'Plagalschluss', name_en: 'plagal cadence', mode: 'major', category: 'cadence',
    description_de: 'Subdominante zur Tonika („Amen-Kadenz"); weicher als der Ganzschluss.',
    steps: [{ roman: 'IV', degree: 4, type: 'maj', fn: 'S' }, { roman: 'I', degree: 1, type: 'maj', fn: 'T' }], expectedInC: ['F:maj', 'C:maj'] },
  { id: 'cad_half', name_de: 'Halbschluss', name_en: 'half cadence', mode: 'major', category: 'cadence',
    description_de: 'Phrasenende auf der Dominante; offen, verlangt Fortsetzung.',
    steps: [{ roman: 'ii', degree: 2, type: 'min', fn: 'Sp' }, { roman: 'V', degree: 5, type: 'maj', fn: 'D' }], expectedInC: ['D:min', 'G:maj'] },
  { id: 'cad_deceptive', name_de: 'Trugschluss', name_en: 'deceptive cadence', mode: 'major', category: 'cadence',
    description_de: 'Dominante löst statt zur Tonika zur Tonikaparallele (vi) auf; Erwartung wird umgelenkt.',
    steps: [{ roman: 'V7', degree: 5, type: '7', fn: 'D' }, { roman: 'vi', degree: 6, type: 'min', fn: 'Tp' }], expectedInC: ['G:7', 'A:min'] },
  { id: 'cad_phrygian', name_de: 'Phrygischer Halbschluss', name_en: 'Phrygian half cadence', mode: 'minor', category: 'cadence',
    description_de: 'iv in erster Umkehrung zu V in Moll; Bass steigt einen Halbton ab (♭6–5).',
    steps: [{ roman: 'iv6', degree: 4, type: 'min', inv: 1, fn: 's' }, { roman: 'V', degree: 5, type: 'maj', fn: 'D' }], expectedInC: ['D:min', 'E:maj'] },
  { id: 'prog_I_IV_V_I', name_de: 'Grundkadenz I–IV–V–I', name_en: 'I–IV–V–I', mode: 'major', category: 'progression',
    description_de: 'Tonika – Subdominante – Dominante – Tonika: das Funktionsgerüst T–S–D–T in einfachster Form.',
    steps: [{ roman: 'I', degree: 1, type: 'maj', fn: 'T' }, { roman: 'IV', degree: 4, type: 'maj', fn: 'S' }, { roman: 'V', degree: 5, type: 'maj', fn: 'D' }, { roman: 'I', degree: 1, type: 'maj', fn: 'T' }],
    expectedInC: ['C:maj', 'F:maj', 'G:maj', 'C:maj'] },
  { id: 'prog_I_V_vi_IV', name_de: 'I–V–vi–IV', name_en: 'I–V–vi–IV', mode: 'major', category: 'progression',
    description_de: 'Sehr verbreitete Pop-Folge; Rotationen davon (vi–IV–I–V usw.) ebenso.',
    steps: [{ roman: 'I', degree: 1, type: 'maj', fn: 'T' }, { roman: 'V', degree: 5, type: 'maj', fn: 'D' }, { roman: 'vi', degree: 6, type: 'min', fn: 'Tp' }, { roman: 'IV', degree: 4, type: 'maj', fn: 'S' }],
    expectedInC: ['C:maj', 'G:maj', 'A:min', 'F:maj'] },
  { id: 'prog_I_vi_IV_V', name_de: 'I–vi–IV–V', name_en: 'I–vi–IV–V', mode: 'major', category: 'progression',
    description_de: 'Typisch für Popmusik der 1950er-Jahre; Tonika und Tonikaparallele, dann Subdominante und Dominante.',
    steps: [{ roman: 'I', degree: 1, type: 'maj', fn: 'T' }, { roman: 'vi', degree: 6, type: 'min', fn: 'Tp' }, { roman: 'IV', degree: 4, type: 'maj', fn: 'S' }, { roman: 'V', degree: 5, type: 'maj', fn: 'D' }],
    expectedInC: ['C:maj', 'A:min', 'F:maj', 'G:maj'] },
  { id: 'prog_ii_V_I', name_de: 'ii–V–I (Dur)', name_en: 'ii–V–I (major)', mode: 'major', category: 'progression',
    description_de: 'Grundbaustein der Jazzharmonik: Prädominante – Dominante – Tonika im Quintfall.',
    steps: [{ roman: 'ii7', degree: 2, type: 'm7', fn: 'Sp' }, { roman: 'V7', degree: 5, type: '7', fn: 'D' }, { roman: 'Imaj7', degree: 1, type: 'maj7', fn: 'T' }],
    expectedInC: ['D:m7', 'G:7', 'C:maj7'] },
  { id: 'prog_ii_V_i_minor', name_de: 'iiø7–V7–i (Moll)', name_en: 'ii–V–i (minor)', mode: 'minor', category: 'progression',
    description_de: 'Moll-Variante: halbverminderter ii-Akkord, Dominante aus harmonischem Moll.',
    steps: [{ roman: 'iiø7', degree: 2, type: 'm7b5', fn: 's' }, { roman: 'V7', degree: 5, type: '7', fn: 'D' }, { roman: 'i', degree: 1, type: 'min', fn: 't' }],
    expectedInC: ['B:m7b5', 'E:7', 'A:min'] },
  { id: 'turnaround_I_vi_ii_V', name_de: 'Turnaround I–vi–ii–V', name_en: 'turnaround I–vi–ii–V', mode: 'major', category: 'turnaround',
    description_de: 'Führt am Formende zurück zum Anfang; vi kann durch VI7 (V7/ii) ersetzt werden.',
    steps: [{ roman: 'Imaj7', degree: 1, type: 'maj7', fn: 'T' }, { roman: 'vi7', degree: 6, type: 'm7', fn: 'Tp' }, { roman: 'ii7', degree: 2, type: 'm7', fn: 'Sp' }, { roman: 'V7', degree: 5, type: '7', fn: 'D' }],
    expectedInC: ['C:maj7', 'A:m7', 'D:m7', 'G:7'] },
  { id: 'seq_fifths', name_de: 'Diatonische Quintfallsequenz', name_en: 'diatonic circle-of-fifths sequence', mode: 'major', category: 'sequence',
    description_de: 'Alle Stufen im Quintfall; die verminderte Quinte zwischen IV und vii° hält die Folge leitereigen.',
    steps: [1, 4, 7, 3, 6, 2, 5, 1].map((d) => ({ roman: ['I', 'IV', 'vii°', 'iii', 'vi', 'ii', 'V', 'I'][[1, 4, 7, 3, 6, 2, 5, 1].indexOf(d)], degree: d,
      type: ({ 1: 'maj', 4: 'maj', 7: 'dim', 3: 'min', 6: 'min', 2: 'min', 5: 'maj' } as Record<number, string>)[d] })),
    expectedInC: ['C:maj', 'F:maj', 'B:dim', 'E:min', 'A:min', 'D:min', 'G:maj', 'C:maj'] },
  { id: 'prog_pachelbel', name_de: 'Pachelbel-Modell', name_en: 'Pachelbel progression', mode: 'major', category: 'sequence',
    description_de: 'Nach Johann Pachelbels Kanon in D: Bass fällt in Quarten und steigt in Sekunden; vielfach in späterer Musik verwendet.',
    steps: [{ roman: 'I', degree: 1, type: 'maj' }, { roman: 'V', degree: 5, type: 'maj' }, { roman: 'vi', degree: 6, type: 'min' }, { roman: 'iii', degree: 3, type: 'min' },
      { roman: 'IV', degree: 4, type: 'maj' }, { roman: 'I', degree: 1, type: 'maj' }, { roman: 'IV', degree: 4, type: 'maj' }, { roman: 'V', degree: 5, type: 'maj' }],
    expectedInC: ['C:maj', 'G:maj', 'A:min', 'E:min', 'F:maj', 'C:maj', 'F:maj', 'G:maj'] },
  { id: 'prog_andalusian', name_de: 'Andalusische Kadenz', name_en: 'Andalusian cadence', mode: 'minor', category: 'progression',
    description_de: 'i–VII–VI–V in Moll mit stufenweise fallendem Bass (8–7–6–5); prägend für Flamenco, endet auf der Dur-Dominante (phrygische Wirkung).',
    steps: [{ roman: 'i', degree: 1, type: 'min', fn: 't' }, { roman: 'VII', degree: 7, type: 'maj', fn: 'dP' }, { roman: 'VI', degree: 6, type: 'maj', fn: 'sP' }, { roman: 'V', degree: 5, type: 'maj', fn: 'D' }],
    expectedInC: ['A:min', 'G:maj', 'F:maj', 'E:maj'] },
  { id: 'prog_mixolydian', name_de: 'Mixolydische Wendung ♭VII–IV–I', name_en: '♭VII–IV–I', mode: 'major', category: 'progression',
    description_de: 'Entlehnter ♭VII-Akkord (aus Mixolydisch bzw. Moll); typisch für Rock.',
    steps: [{ roman: '♭VII', degree: 7, alt: -1, type: 'maj' }, { roman: 'IV', degree: 4, type: 'maj', fn: 'S' }, { roman: 'I', degree: 1, type: 'maj', fn: 'T' }],
    expectedInC: ['Bb:maj', 'F:maj', 'C:maj'] },
  { id: 'prog_tritone_sub', name_de: 'ii–♭II7–I (Tritonussubstitution)', name_en: 'ii–♭II7–I', mode: 'major', category: 'progression',
    description_de: '♭II7 ersetzt V7; beide teilen den Tritonus (H–F bzw. Ces–F), der Bass fällt chromatisch.',
    steps: [{ roman: 'ii7', degree: 2, type: 'm7', fn: 'Sp' }, { roman: '♭II7', degree: 2, alt: -1, type: '7', fn: 'D' }, { roman: 'Imaj7', degree: 1, type: 'maj7', fn: 'T' }],
    expectedInC: ['D:m7', 'Db:7', 'C:maj7'] },
  { id: 'blues_12', name_de: '12-taktiger Blues (Grundform)', name_en: '12-bar blues', mode: 'major', category: 'form',
    description_de: 'I7 (4 Takte) – IV7 (2) – I7 (2) – V7 (1) – IV7 (1) – I7 (2). Häufige Varianten: IV7 im 2. Takt („quick change"), V7 im letzten Takt (Turnaround).',
    steps: [{ roman: 'I7', degree: 1, type: '7', bars: 4 }, { roman: 'IV7', degree: 4, type: '7', bars: 2 }, { roman: 'I7', degree: 1, type: '7', bars: 2 },
      { roman: 'V7', degree: 5, type: '7', bars: 1 }, { roman: 'IV7', degree: 4, type: '7', bars: 1 }, { roman: 'I7', degree: 1, type: '7', bars: 2 }],
    expectedInC: ['C:7', 'F:7', 'C:7', 'G:7', 'F:7', 'C:7'] },
];

import { type Note, spell, noteId } from './core.ts';
import { SCALES } from './catalog.ts';

/** Löst eine Progression in einer Tonart auf: Liste "Grundton-ID:Akkordtyp". */
export function resolveProgression(p: ProgressionDef, tonic: Note): string[] {
  const scale = SCALES.find((s) => s.id === (p.mode === 'major' ? 'major' : 'natural_minor'))!;
  const notes = spell(tonic, scale.formula);
  return p.steps.map((s) => {
    const r = notes[s.degree - 1];
    const root = { letter: r.letter, accidental: r.accidental + (s.alt ?? 0) };
    return `${noteId(root)}:${s.type}`;
  });
}
