// Kataloge: Tonleitern und Akkordtypen als Intervallformeln.
// Alle Formeln werden in tests/music.test.ts gegen bekannte Tonfolgen geprüft.

export interface ScaleDef {
  id: string;
  name_de: string;
  name_en: string;
  family: string;
  parent?: string;
  mode_number?: number;
  formula: string[];
  description_de: string;
}

export const SCALES: ScaleDef[] = [
  { id: 'chromatic', name_de: 'Chromatische Tonleiter', name_en: 'chromatic scale', family: 'chromatic',
    formula: ['P1', 'm2', 'M2', 'm3', 'M3', 'P4', 'A4', 'P5', 'm6', 'M6', 'm7', 'M7'],
    description_de: 'Alle zwölf Halbtöne der Oktave. Die Schreibweise hängt in der Praxis von Richtung und Kontext ab (aufwärts meist mit ♯, abwärts mit ♭); die hier gespeicherte Formel legt nur den Tonvorrat fest.' },
  { id: 'major', name_de: 'Dur-Tonleiter (Ionisch)', name_en: 'major scale (Ionian)', family: 'diatonic', parent: 'major', mode_number: 1,
    formula: ['P1', 'M2', 'M3', 'P4', 'P5', 'M6', 'M7'],
    description_de: 'Schrittfolge Ganzton–Ganzton–Halbton–Ganzton–Ganzton–Ganzton–Halbton; Halbtöne zwischen 3.–4. und 7.–8. Stufe. Grundlage der Dur-Moll-Tonalität.' },
  { id: 'dorian', name_de: 'Dorisch', name_en: 'Dorian', family: 'mode', parent: 'major', mode_number: 2,
    formula: ['P1', 'M2', 'm3', 'P4', 'P5', 'M6', 'm7'],
    description_de: 'Moll mit großer Sexte. Charakteristischer Ton: die große Sexte. Häufig in Folk, Rock, Funk und modalem Jazz.' },
  { id: 'phrygian', name_de: 'Phrygisch', name_en: 'Phrygian', family: 'mode', parent: 'major', mode_number: 3,
    formula: ['P1', 'm2', 'm3', 'P4', 'P5', 'm6', 'm7'],
    description_de: 'Moll mit kleiner Sekunde. Charakteristischer Ton: die kleine Sekunde; dunkler, „spanisch" wirkender Klang.' },
  { id: 'lydian', name_de: 'Lydisch', name_en: 'Lydian', family: 'mode', parent: 'major', mode_number: 4,
    formula: ['P1', 'M2', 'M3', 'A4', 'P5', 'M6', 'M7'],
    description_de: 'Dur mit übermäßiger Quarte. Charakteristischer Ton: die übermäßige Quarte; schwebender, heller Klang.' },
  { id: 'mixolydian', name_de: 'Mixolydisch', name_en: 'Mixolydian', family: 'mode', parent: 'major', mode_number: 5,
    formula: ['P1', 'M2', 'M3', 'P4', 'P5', 'M6', 'm7'],
    description_de: 'Dur mit kleiner Septime. Tonleiter des Dominantseptakkords; typisch für Rock, Blues-nahe Musik und Folk.' },
  { id: 'natural_minor', name_de: 'Natürliches Moll (Äolisch)', name_en: 'natural minor (Aeolian)', family: 'minor', parent: 'major', mode_number: 6,
    formula: ['P1', 'M2', 'm3', 'P4', 'P5', 'm6', 'm7'],
    description_de: 'Schrittfolge Ganzton–Halbton–Ganzton–Ganzton–Halbton–Ganzton–Ganzton. Gleicher Tonvorrat wie die Dur-Tonleiter eine kleine Terz höher (Paralleltonart).' },
  { id: 'locrian', name_de: 'Lokrisch', name_en: 'Locrian', family: 'mode', parent: 'major', mode_number: 7,
    formula: ['P1', 'm2', 'm3', 'P4', 'd5', 'm6', 'm7'],
    description_de: 'Moll mit kleiner Sekunde und verminderter Quinte. Tonika ist ein verminderter Dreiklang, daher selten als eigenständige Tonart; wichtig als Skala über dem halbverminderten Akkord.' },
  { id: 'harmonic_minor', name_de: 'Harmonisches Moll', name_en: 'harmonic minor', family: 'minor',
    formula: ['P1', 'M2', 'm3', 'P4', 'P5', 'm6', 'M7'],
    description_de: 'Natürliches Moll mit erhöhter 7. Stufe (Leitton). Ermöglicht die Dur-Dominante in Moll; zwischen 6. und 7. Stufe liegt eine übermäßige Sekunde.' },
  { id: 'melodic_minor', name_de: 'Melodisches Moll (aufwärts / Jazz-Moll)', name_en: 'melodic minor (ascending / jazz minor)', family: 'minor',
    formula: ['P1', 'M2', 'm3', 'P4', 'P5', 'M6', 'M7'],
    description_de: 'Natürliches Moll mit erhöhter 6. und 7. Stufe. In der klassischen Praxis nur aufwärts, abwärts natürliches Moll; im Jazz in beide Richtungen.' },
  { id: 'dorian_b2', name_de: 'Dorisch ♭2', name_en: 'Dorian ♭2', family: 'melodic_minor_mode', parent: 'melodic_minor', mode_number: 2,
    formula: ['P1', 'm2', 'm3', 'P4', 'P5', 'M6', 'm7'],
    description_de: '2. Modus des melodischen Moll. Dorisch mit kleiner Sekunde; über sus4(♭9)-Klängen.' },
  { id: 'lydian_augmented', name_de: 'Lydisch übermäßig', name_en: 'Lydian augmented', family: 'melodic_minor_mode', parent: 'melodic_minor', mode_number: 3,
    formula: ['P1', 'M2', 'M3', 'A4', 'A5', 'M6', 'M7'],
    description_de: '3. Modus des melodischen Moll. Passt zu maj7♯5.' },
  { id: 'lydian_dominant', name_de: 'Lydisch-Dominant (Lydisch ♭7)', name_en: 'Lydian dominant', family: 'melodic_minor_mode', parent: 'melodic_minor', mode_number: 4,
    formula: ['P1', 'M2', 'M3', 'A4', 'P5', 'M6', 'm7'],
    description_de: '4. Modus des melodischen Moll. Skala über 7♯11, u. a. über der Tritonussubstitution.' },
  { id: 'mixolydian_b6', name_de: 'Mixolydisch ♭6', name_en: 'Mixolydian ♭6', family: 'melodic_minor_mode', parent: 'melodic_minor', mode_number: 5,
    formula: ['P1', 'M2', 'M3', 'P4', 'P5', 'm6', 'm7'],
    description_de: '5. Modus des melodischen Moll. Dominante mit ♭13.' },
  { id: 'locrian_nat2', name_de: 'Lokrisch ♮2', name_en: 'Locrian ♮2', family: 'melodic_minor_mode', parent: 'melodic_minor', mode_number: 6,
    formula: ['P1', 'M2', 'm3', 'P4', 'd5', 'm6', 'm7'],
    description_de: '6. Modus des melodischen Moll. Bevorzugte Skala über m7♭5 im Jazz, weil die None groß ist.' },
  { id: 'altered', name_de: 'Alteriert (Superlokrisch)', name_en: 'altered scale (super Locrian)', family: 'melodic_minor_mode', parent: 'melodic_minor', mode_number: 7,
    formula: ['P1', 'm2', 'A2', 'M3', 'A4', 'm6', 'm7'],
    description_de: '7. Modus des melodischen Moll, hier in Jazz-Schreibweise als 1 ♭9 ♯9 3 ♯11 ♭13 ♭7. Enthält alle Alterationen über einem Dominantseptakkord (7alt).' },
  { id: 'phrygian_dominant', name_de: 'Phrygisch-Dominant', name_en: 'Phrygian dominant', family: 'harmonic_minor_mode', parent: 'harmonic_minor', mode_number: 5,
    formula: ['P1', 'm2', 'M3', 'P4', 'P5', 'm6', 'm7'],
    description_de: '5. Modus des harmonischen Moll. Skala über V7 in Moll (7♭9♭13); prägend für Flamenco und Musik des östlichen Mittelmeerraums.' },
  { id: 'dorian_s4', name_de: 'Dorisch ♯4', name_en: 'Dorian ♯4', family: 'harmonic_minor_mode', parent: 'harmonic_minor', mode_number: 4,
    formula: ['P1', 'M2', 'm3', 'A4', 'P5', 'M6', 'm7'],
    description_de: '4. Modus des harmonischen Moll; in osteuropäischer und jüdischer Volksmusik verbreitet.' },
  { id: 'major_pentatonic', name_de: 'Dur-Pentatonik', name_en: 'major pentatonic', family: 'pentatonic',
    formula: ['P1', 'M2', 'M3', 'P5', 'M6'],
    description_de: 'Fünf Töne ohne Halbtonschritte (Stufen 1 2 3 5 6 der Dur-Tonleiter). Gleicher Tonvorrat wie die Moll-Pentatonik eine kleine Terz tiefer.' },
  { id: 'minor_pentatonic', name_de: 'Moll-Pentatonik', name_en: 'minor pentatonic', family: 'pentatonic',
    formula: ['P1', 'm3', 'P4', 'P5', 'm7'],
    description_de: 'Stufen 1 ♭3 4 5 ♭7. Grundlage vieler Blues- und Rockmelodien; auf der Gitarre in fünf Positionen gegriffen.' },
  { id: 'blues', name_de: 'Blues-Tonleiter (Moll)', name_en: 'blues scale (minor)', family: 'blues',
    formula: ['P1', 'm3', 'P4', 'd5', 'P5', 'm7'],
    description_de: 'Moll-Pentatonik mit verminderter Quinte (♭5) als „Blue Note". Blue Notes sind in der Praxis Intonationsbereiche, nicht nur feste Töne.' },
  { id: 'major_blues', name_de: 'Dur-Blues-Tonleiter', name_en: 'major blues scale', family: 'blues',
    formula: ['P1', 'M2', 'm3', 'M3', 'P5', 'M6'],
    description_de: 'Dur-Pentatonik mit kleiner Terz als chromatischem Durchgang zur großen Terz.' },
  { id: 'whole_tone', name_de: 'Ganztonleiter', name_en: 'whole-tone scale', family: 'symmetric',
    formula: ['P1', 'M2', 'M3', 'A4', 'A5', 'm7'],
    description_de: 'Sechs Töne im Ganztonabstand; nur zwei verschiedene Transpositionen. Die letzte Stufe wird hier als kleine Septime geschrieben (Dominantkontext); als übermäßige Sexte ist sie enharmonisch gleich.' },
  { id: 'diminished_hw', name_de: 'Halbton-Ganzton-Leiter', name_en: 'half-whole diminished scale', family: 'symmetric',
    formula: ['P1', 'm2', 'A2', 'M3', 'A4', 'P5', 'M6', 'm7'],
    description_de: 'Acht Töne, abwechselnd Halbton und Ganzton. Skala über Dominanten mit ♭9, ♯9, ♯11 und 13. Drei Transpositionen.' },
  { id: 'diminished_wh', name_de: 'Ganzton-Halbton-Leiter', name_en: 'whole-half diminished scale', family: 'symmetric',
    formula: ['P1', 'M2', 'm3', 'P4', 'd5', 'm6', 'M6', 'M7'],
    description_de: 'Acht Töne, abwechselnd Ganzton und Halbton. Skala über dem verminderten Septakkord.' },
  { id: 'hungarian_minor', name_de: 'Ungarisch-Moll (Zigeunermoll)', name_en: 'Hungarian minor', family: 'other',
    formula: ['P1', 'M2', 'm3', 'A4', 'P5', 'm6', 'M7'],
    description_de: 'Harmonisches Moll mit übermäßiger Quarte; zwei übermäßige Sekunden. Die historische Bezeichnung ist eine Fremdzuschreibung des 19. Jahrhunderts.' },
  { id: 'double_harmonic', name_de: 'Doppelt-harmonisches Dur', name_en: 'double harmonic major', family: 'other',
    formula: ['P1', 'm2', 'M3', 'P4', 'P5', 'm6', 'M7'],
    description_de: 'Dur mit kleiner Sekunde und kleiner Sexte; zwei übermäßige Sekunden. Ähnelt dem Maqam Hijaz Kar, ersetzt ihn aber nicht (keine Mikrotöne).' },
];

export interface ChordTone {
  iv: string;
  role: 'root' | 'third' | 'fifth' | 'seventh' | 'sixth' | 'suspension' | 'extension' | 'alteration';
  omissible?: boolean;
}

export interface ChordDef {
  id: string;
  symbol: string;
  alt: string;
  name_de: string;
  name_en: string;
  category: string;
  tones: ChordTone[];
  description_de: string;
}

const R: ChordTone = { iv: 'P1', role: 'root' };
const M3: ChordTone = { iv: 'M3', role: 'third' };
const m3: ChordTone = { iv: 'm3', role: 'third' };
const P5: ChordTone = { iv: 'P5', role: 'fifth' };
const P5o: ChordTone = { iv: 'P5', role: 'fifth', omissible: true };
const d5: ChordTone = { iv: 'd5', role: 'fifth' };
const A5: ChordTone = { iv: 'A5', role: 'fifth' };
const m7: ChordTone = { iv: 'm7', role: 'seventh' };
const M7: ChordTone = { iv: 'M7', role: 'seventh' };
const d7: ChordTone = { iv: 'd7', role: 'seventh' };
const ext = (iv: string, omissible = false): ChordTone => ({ iv, role: 'extension', omissible });
const alt = (iv: string): ChordTone => ({ iv, role: 'alteration' });

export const CHORDS: ChordDef[] = [
  { id: 'maj', symbol: '', alt: 'M,maj', name_de: 'Dur-Dreiklang', name_en: 'major triad', category: 'triad', tones: [R, M3, P5],
    description_de: 'Große Terz + kleine Terz. Stabiler, heller Klang; Tonika, Subdominante und Dominante in Dur.' },
  { id: 'min', symbol: 'm', alt: '-,min', name_de: 'Moll-Dreiklang', name_en: 'minor triad', category: 'triad', tones: [R, m3, P5],
    description_de: 'Kleine Terz + große Terz. Stabil, dunkler als Dur; Stufen ii, iii, vi in Dur.' },
  { id: 'dim', symbol: '°', alt: 'dim,m♭5', name_de: 'Verminderter Dreiklang', name_en: 'diminished triad', category: 'triad', tones: [R, m3, d5],
    description_de: 'Zwei kleine Terzen; Rahmenintervall verminderte Quinte (Tritonus). Instabil; Stufe vii° in Dur, ii° in Moll; Teil der Dominante.' },
  { id: 'aug', symbol: '+', alt: 'aug,(♯5)', name_de: 'Übermäßiger Dreiklang', name_en: 'augmented triad', category: 'triad', tones: [R, M3, A5],
    description_de: 'Zwei große Terzen; symmetrisch, teilt die Oktave in drei gleiche Teile. Instabil; Stufe III+ im harmonischen Moll, chromatischer Durchgangsklang.' },
  { id: 'sus2', symbol: 'sus2', alt: '', name_de: 'Sus2-Akkord', name_en: 'suspended second', category: 'suspended', tones: [R, { iv: 'M2', role: 'suspension' }, P5],
    description_de: 'Terz durch große Sekunde ersetzt; weder Dur noch Moll, offen.' },
  { id: 'sus4', symbol: 'sus4', alt: 'sus', name_de: 'Sus4-Akkord', name_en: 'suspended fourth', category: 'suspended', tones: [R, { iv: 'P4', role: 'suspension' }, P5],
    description_de: 'Terz durch reine Quarte ersetzt; historisch ein Quartvorhalt, der zur Terz aufgelöst wird.' },
  { id: '6', symbol: '6', alt: 'add6', name_de: 'Dur-Sextakkord', name_en: 'major sixth chord', category: 'sixth', tones: [R, M3, P5o, { iv: 'M6', role: 'sixth' }],
    description_de: 'Dur-Dreiklang mit großer Sexte. Tonika-Klang in Swing und Pop. Achtung: „Sextakkord" bezeichnet in der klassischen Harmonielehre auch die 1. Umkehrung eines Dreiklangs.' },
  { id: 'm6', symbol: 'm6', alt: '-6', name_de: 'Moll-Sextakkord (Moll mit großer Sexte)', name_en: 'minor sixth chord', category: 'sixth', tones: [R, m3, P5o, { iv: 'M6', role: 'sixth' }],
    description_de: 'Moll-Dreiklang mit großer Sexte; dorische Farbe, Moll-Tonika im Jazz.' },
  { id: 'add9', symbol: 'add9', alt: 'add2', name_de: 'Dur mit hinzugefügter None', name_en: 'added ninth', category: 'added', tones: [R, M3, P5o, ext('M9')],
    description_de: 'Dur-Dreiklang plus None, ohne Septime.' },
  { id: 'madd9', symbol: 'madd9', alt: 'm(add9)', name_de: 'Moll mit hinzugefügter None', name_en: 'minor added ninth', category: 'added', tones: [R, m3, P5o, ext('M9')],
    description_de: 'Moll-Dreiklang plus große None, ohne Septime.' },
  { id: '69', symbol: '6/9', alt: '69', name_de: 'Sext-None-Akkord', name_en: 'six-nine chord', category: 'added', tones: [R, M3, P5o, { iv: 'M6', role: 'sixth' }, ext('M9')],
    description_de: 'Dur mit großer Sexte und None; pentatonischer Tonika-Klang.' },
  { id: 'maj7', symbol: 'maj7', alt: 'Δ,Δ7,M7,ma7', name_de: 'Großer Durseptakkord (Major-Septakkord)', name_en: 'major seventh', category: 'seventh', tones: [R, M3, P5o, M7],
    description_de: 'Dur-Dreiklang + große Septime. Stabil, weich; Stufen Imaj7 und IVmaj7 in Dur.' },
  { id: '7', symbol: '7', alt: 'dom7', name_de: 'Dominantseptakkord', name_en: 'dominant seventh', category: 'seventh', tones: [R, M3, P5o, m7],
    description_de: 'Dur-Dreiklang + kleine Septime. Enthält den Tritonus zwischen Terz und Septime, der zur Tonika drängt; Stufe V7.' },
  { id: 'm7', symbol: 'm7', alt: '-7,min7', name_de: 'Moll-Septakkord', name_en: 'minor seventh', category: 'seventh', tones: [R, m3, P5o, m7],
    description_de: 'Moll-Dreiklang + kleine Septime. Stufen ii7, iii7, vi7 in Dur.' },
  { id: 'm7b5', symbol: 'm7♭5', alt: 'ø,ø7,-7♭5', name_de: 'Halbverminderter Septakkord', name_en: 'half-diminished seventh', category: 'seventh', tones: [R, m3, d5, m7],
    description_de: 'Verminderter Dreiklang + kleine Septime. Stufe viiø7 in Dur, iiø7 in Moll; Prädominante im Moll-ii–V–i.' },
  { id: 'dim7', symbol: '°7', alt: 'dim7,o7', name_de: 'Verminderter Septakkord', name_en: 'diminished seventh', category: 'seventh', tones: [R, m3, d5, d7],
    description_de: 'Drei kleine Terzen; teilt die Oktave in vier gleiche Teile. vii°7 im harmonischen Moll. Jede Umkehrung klingt wie ein verminderter Septakkord auf einem anderen Grundton; daher nur drei verschiedene Klänge.' },
  { id: 'mmaj7', symbol: 'm(maj7)', alt: 'mΔ,-Δ7,mM7', name_de: 'Moll mit großer Septime', name_en: 'minor-major seventh', category: 'seventh', tones: [R, m3, P5o, M7],
    description_de: 'Moll-Dreiklang + große Septime; Tonika im harmonischen oder melodischen Moll, Klischee-Linien.' },
  { id: 'maj7s5', symbol: 'maj7♯5', alt: '+maj7,Δ♯5', name_de: 'Übermäßiger großer Septakkord', name_en: 'augmented major seventh', category: 'seventh', tones: [R, M3, A5, M7],
    description_de: 'Übermäßiger Dreiklang + große Septime; III im melodischen Moll.' },
  { id: '7sus4', symbol: '7sus4', alt: '7sus', name_de: 'Dominantseptakkord mit Quartvorhalt', name_en: 'dominant seventh suspended fourth', category: 'suspended', tones: [R, { iv: 'P4', role: 'suspension' }, P5o, m7],
    description_de: 'Dominante ohne Terz, mit Quarte. Modaler Dominantklang.' },
  { id: '7b5', symbol: '7♭5', alt: '', name_de: 'Dominantseptakkord mit verminderter Quinte', name_en: 'dominant seventh flat five', category: 'altered', tones: [R, M3, d5, m7],
    description_de: 'Symmetrisch zum Tritonus: gleiche Töne wie der Akkord einen Tritonus entfernt. Verwandt mit dem französischen übermäßigen Sextakkord.' },
  { id: 'aug7', symbol: '7♯5', alt: '+7,aug7', name_de: 'Übermäßiger Dominantseptakkord', name_en: 'augmented seventh', category: 'altered', tones: [R, M3, A5, m7],
    description_de: 'Dominante mit erhöhter Quinte; Quinte strebt zur Terz der Tonika.' },
  { id: 'maj9', symbol: 'maj9', alt: 'Δ9', name_de: 'Major-None-Akkord', name_en: 'major ninth', category: 'extended', tones: [R, M3, P5o, M7, ext('M9')],
    description_de: 'Großer Durseptakkord mit großer None.' },
  { id: '9', symbol: '9', alt: '', name_de: 'Dominantseptnonakkord', name_en: 'dominant ninth', category: 'extended', tones: [R, M3, P5o, m7, ext('M9')],
    description_de: 'Dominantseptakkord mit großer None.' },
  { id: 'm9', symbol: 'm9', alt: '-9', name_de: 'Moll-None-Akkord', name_en: 'minor ninth', category: 'extended', tones: [R, m3, P5o, m7, ext('M9')],
    description_de: 'Moll-Septakkord mit großer None; typischer ii- und Moll-Tonika-Klang.' },
  { id: '11', symbol: '11', alt: '', name_de: 'Undezimakkord (Dominante)', name_en: 'eleventh', category: 'extended', tones: [R, { iv: 'M3', role: 'third', omissible: true }, P5o, m7, ext('M9', true), ext('P11')],
    description_de: 'Volle Terzschichtung bis zur Undezime. In der Praxis wird die Terz meist weggelassen, weil sie mit der reinen Undezime einen Reibungsklang (kleine None) bildet; klanglich nahe 9sus4.' },
  { id: 'm11', symbol: 'm11', alt: '-11', name_de: 'Moll-Undezimakkord', name_en: 'minor eleventh', category: 'extended', tones: [R, m3, P5o, m7, ext('M9', true), ext('P11')],
    description_de: 'Moll-Septakkord mit None und reiner Undezime; über Moll ist die Undezime unproblematisch.' },
  { id: '13', symbol: '13', alt: '', name_de: 'Dominant-Tredezimakkord', name_en: 'dominant thirteenth', category: 'extended', tones: [R, M3, P5o, m7, ext('M9', true), ext('M13')],
    description_de: 'Dominantseptakkord mit großer Tredezime (meist mit None, ohne Undezime und oft ohne Quinte gespielt).' },
  { id: 'm13', symbol: 'm13', alt: '-13', name_de: 'Moll-Tredezimakkord', name_en: 'minor thirteenth', category: 'extended', tones: [R, m3, P5o, m7, ext('M9', true), ext('M13')],
    description_de: 'Moll-Septakkord mit großer Tredezime; dorische Farbe.' },
  { id: 'maj7s11', symbol: 'maj7♯11', alt: 'Δ♯11', name_de: 'Lydischer Major-Septakkord', name_en: 'major seventh sharp eleven', category: 'extended', tones: [R, M3, P5o, M7, ext('A11')],
    description_de: 'Großer Durseptakkord mit übermäßiger Undezime; lydische Farbe, häufig auf IVmaj7.' },
  { id: '7b9', symbol: '7♭9', alt: '', name_de: 'Dominantseptakkord mit kleiner None', name_en: 'dominant seventh flat nine', category: 'altered', tones: [R, M3, P5o, m7, alt('m9')],
    description_de: 'Dominante mit kleiner None; typisch für V7 in Moll (aus harmonischem Moll).' },
  { id: '7s9', symbol: '7♯9', alt: '', name_de: 'Dominantseptakkord mit übermäßiger None', name_en: 'dominant seventh sharp nine', category: 'altered', tones: [R, M3, P5o, m7, alt('A9')],
    description_de: 'Dominante mit übermäßiger None (klingt wie kleine Terz über der großen Terz); im Blues und Rock verbreitet.' },
  { id: '7s11', symbol: '7♯11', alt: '7(♯11)', name_de: 'Lydisch-dominanter Septakkord', name_en: 'dominant seventh sharp eleven', category: 'altered', tones: [R, M3, P5o, m7, ext('M9', true), alt('A11')],
    description_de: 'Dominante mit übermäßiger Undezime; Skala: Lydisch-Dominant. Typisch für ♭II7 (Tritonussubstitution) und IV7 im Blues.' },
  { id: '7b13', symbol: '7♭13', alt: '', name_de: 'Dominantseptakkord mit kleiner Tredezime', name_en: 'dominant seventh flat thirteen', category: 'altered', tones: [R, M3, P5o, m7, alt('m13')],
    description_de: 'Dominante mit kleiner Tredezime; Skala Mixolydisch ♭6 bzw. Phrygisch-Dominant (mit ♭9).' },
  { id: '7alt', symbol: '7alt', alt: 'alt', name_de: 'Alterierter Dominantseptakkord', name_en: 'altered dominant', category: 'altered',
    tones: [R, M3, m7, alt('m9'), alt('A9'), alt('A11'), alt('m13')],
    description_de: 'Dominante mit alterierten Optionstönen aus der alterierten Skala (♭9, ♯9, ♯11, ♭13), ohne reine Quinte. Welche Alterationen klingen, entscheidet das Voicing; hier ist der volle Tonvorrat gespeichert.' },
];
