// Spielaufgaben (Format play_tempo_ladder). Die App gibt Anweisung und Metronom vor;
// bewertet wird mit Selbsteinschätzung nach Rubrik (Rahmenwerk 5.3), Tempo über die Tempoleiter.
import type { Generator, Item } from '../types.ts';
import { rng } from '../rng.ts';
import { arr } from './common.ts';

function play(generator: string, seed: number, params: Record<string, unknown>, text: string, detail: string[], rubric?: unknown): Item {
  return {
    generator, seed,
    prompt: { kind: 'play', text, detail, startBpm: Number(params.startBpm ?? 60), targetBpm: Number(params.targetBpm ?? 90) },
    answer: { kind: 'self', rubric: typeof rubric === 'string' ? rubric : undefined },
    explanation: 'Bewerte nur, was du gehört hast: Klang, Gleichmaß, Puls.',
  };
}

export const chord_change_drill: Generator = (params, seed) => {
  const r = rng(seed);
  const chords = arr<string>(params.chords, ['C', 'G']);
  const a = r.pick(chords);
  const b = r.pick(chords.filter((c) => c !== a));
  const beats = Number(params.beatsPerChord ?? 4);
  return play('chord_change_drill', seed, params, `Wechsle zwischen ${a} und ${b}.`, [
    `${beats} Schläge je Akkord, dann wechseln, ohne den Puls anzuhalten.`,
    'Hebe die Finger als Gruppe; gemeinsame Finger bleiben liegen.',
    'Zwischendurch einzeln anschlagen: klingt jede Saite?',
  ]);
};

const BARRE_STEP: Record<string, string> = {
  '2_strings': 'Zeigefinger auf den Saiten 1 und 2',
  '3_strings': 'Zeigefinger auf den Saiten 1 bis 3',
  full: 'volles Barré über alle sechs Saiten',
};

export const barre_build: Generator = (params, seed) => {
  const r = rng(seed);
  const steps = arr<string>(params.steps, ['full']);
  const frets = arr<number>(params.frets, [5]);
  const i = r.int(0, Math.min(steps.length, frets.length) - 1);
  return play('barre_build', seed, params, `Barré-Aufbau, Stufe ${i + 1}: ${BARRE_STEP[steps[i]] ?? steps[i]} im ${frets[i]}. Bund.`, [
    'Finger dicht hinter dem Bundstab, leicht auf die Kante gedreht.',
    'Der Druck kommt aus dem Armgewicht, nicht aus dem Daumen.',
    'Schlage jede Saite einzeln an; erst wenn alle klar klingen, zur nächsten Stufe.',
    'Bei Schmerz sofort lösen und pausieren.',
  ]);
};

export const picking_drill: Generator = (params, seed) => {
  const r = rng(seed);
  const s = r.pick(arr<number>(params.strings, [1]));
  const sub = params.subdivision === 'sixteenth' ? 'Sechzehntel' : 'Achtel';
  return play('picking_drill', seed, params, `Wechselschlag auf Saite ${s} in ${sub}n.`, [
    'Strikt ab – auf – ab – auf, auch wenn du pausierst.',
    'Der Abschlag fällt auf den Schlag des Metronoms.',
    'Ab- und Aufschlag gleich laut; kleine Bewegung aus dem Handgelenk.',
  ]);
};

export const arpeggio_pattern: Generator = (params, seed) => {
  const r = rng(seed);
  const p = r.pick(arr<string>(params.patterns, ['p-i-m-a']));
  const chords = r.shuffle(arr<string>(params.chords, ['C', 'Am'])).slice(0, 2);
  return play('arpeggio_pattern', seed, params, `Arpeggio ${p} über ${chords.join(' und ')}.`, [
    'p spielt den Grundton des Akkords, i, m, a die Saiten 3, 2, 1.',
    'Freier Anschlag; die Finger bleiben nah an den Saiten.',
    'Jeder Ton gleich laut und gleich lang.',
  ]);
};

const TRAVIS: Record<string, string> = {
  basic: 'Grundmuster: Daumen im Wechselbass auf allen Vierteln, Finger auf den „und"-Zählzeiten',
  pinch_on_1: 'mit Pinch auf 1: Daumen und Finger schlagen auf Zählzeit 1 gleichzeitig an',
};

export const travis_pattern: Generator = (params, seed) => {
  const r = rng(seed);
  const v = r.pick(arr<string>(params.variants, ['basic']));
  const chord = r.pick(arr<string>(params.chords, ['C']));
  return play('travis_pattern', seed, params, `Travis Picking über ${chord}, ${TRAVIS[v] ?? v}.`, [
    'Übe den Daumen zuerst allein, bis er ohne Nachdenken läuft.',
    'Dann einen Finger dazu, dann den zweiten.',
    'Der Daumen bleibt gleichmäßig, auch wenn ein Finger stolpert.',
  ]);
};

export const shift_drill: Generator = (params, seed) => {
  const r = rng(seed);
  const shifts = (params.shifts as number[][] | undefined) ?? [[1, 5]];
  const [a, b] = r.pick(shifts);
  return play('shift_drill', seed, params, `Lagenwechsel zwischen ${a}. und ${b}. Lage.`, [
    params.guideFinger ? 'Ein Leitfinger bleibt leicht auf der Saite und gleitet zur neuen Lage.' : 'Löse den Druck vor dem Wechsel, dann gleite.',
    'Der Wechsel beginnt früh genug, damit der Zielton pünktlich kommt.',
    'Kein hörbares Rutschgeräusch, keine Lücke.',
  ]);
};

// ---------------------------------------------------------------------------
// Fortgeschrittene Technik (Modul 20): eine Aufgabe je Technik, Variante zufällig; bewertet nach Rubrik.

const TECHNIQUE: Record<string, { text: (v: string) => string; variants: string[]; detail: string[] }> = {
  saitenwechsel: {
    text: (v) => `Wechselschlag über Saitenwechsel: ${v}, Sechzehntel.`,
    variants: ['C-Dur über zwei Oktaven ab der A-Saite', 'G-Dur über zwei Oktaven ab der E-Saite', 'A-Moll über zwei Oktaven ab der E-Saite', 'Outside-Picking-Zelle: zwei Töne je Saite, Abschlag auf der tieferen Saite', 'Inside-Picking-Zelle: zwei Töne je Saite, Aufschlag auf der tieferen Saite'],
    detail: ['Strikt ab – auf, auch beim Saitenwechsel.', 'Achte darauf, wo das Plektrum die Saite wechselt: innen oder außen.', 'Kleine Bewegung; das Plektrum hebt sich nur so weit wie nötig über die Saite.'],
  },
  economy: {
    text: (v) => `Economy Picking: ${v}.`,
    variants: ['C-Dur-Dreiklang auf den Saiten 3–2–1, aufwärts und abwärts', 'G-Dur-Dreiklang auf den Saiten 4–3–2', 'A-Moll-Dreiklang auf den Saiten 3–2–1', 'Tonleiter mit drei Tönen je Saite, Saitenwechsel in Schlagrichtung'],
    detail: ['Beim Wechsel zur nächsten Saite in Bewegungsrichtung weiterschlagen: ein Zug über zwei Saiten.', 'Jeder Ton klingt einzeln; den vorigen Ton abdämpfen.', 'Kein Beschleunigen beim Zug: Der Rhythmus bleibt gleichmäßig.'],
  },
  hybrid: {
    text: (v) => `Hybrid Picking: ${v}.`,
    variants: ['Bass mit dem Plektrum, Akkord auf den Saiten 3–2 mit m und a (C – Am – F – G)', 'Wechselbass mit dem Plektrum, Melodie mit m auf der H-Saite', 'Saitensprung: Plektrum auf Saite 4, m auf Saite 2, a auf Saite 1'],
    detail: ['Plektrum zwischen Daumen und Zeigefinger; m und a schlagen nach innen in die Hand.', 'Plektrum und Finger gleich laut.', 'Hand ruhig; nur die Finger bewegen sich.'],
  },
  legato: {
    text: (v) => `Legato: ${v}.`,
    variants: ['Triller zwischen 5. und 7. Bund auf der G-Saite (Finger 1 und 3)', 'Triller zwischen 5. und 8. Bund auf der H-Saite (Finger 1 und 4)', 'Aufschlag- und Abzugsbindungen 5–7–8 auf jeder Saite', 'Abzugsbindungen 8–7–5 auf jeder Saite'],
    detail: ['Nur der erste Ton wird angeschlagen.', 'Aufschlag: Fingerkuppe kräftig und genau hinter den Bundstab.', 'Abzug: den Finger leicht seitlich von der Saite ziehen, nicht nur abheben.', 'Gebundene Töne so laut wie der angeschlagene.'],
  },
  legato_skalen: {
    text: (v) => `3NPS-Tonleiter im Legato: ${v}.`,
    variants: ['G-Dur ab der E-Saite, 3. Lage', 'A-Moll ab der E-Saite, 5. Lage', 'C-Dur ab der A-Saite, 3. Lage', 'D-Dur ab der E-Saite, 10. Lage'],
    detail: ['Auf jeder Saite nur den ersten Ton anschlagen, die beiden anderen binden.', 'Gleiche Lautstärke für alle drei Töne einer Saite.', 'Nicht benutzte Saiten mit der linken und rechten Hand abdämpfen.'],
  },
  slide: {
    text: (v) => `Slides: ${v}.`,
    variants: ['gebundener Slide 5 → 7 auf der G-Saite, nur der erste Ton angeschlagen', 'angeschlagener Slide 7 → 9 auf der H-Saite, beide Töne angeschlagen', 'Einsliden in den 7. Bund aus etwa zwei Bünden darunter', 'Aussliden aus dem 9. Bund abwärts ohne Zielton'],
    detail: ['Fingerdruck während des Gleitens halten, sonst reißt der Ton ab.', 'Zielton im Rhythmus erreichen, nicht zu früh und nicht zu spät.', 'Am Ziel genau hinter dem Bundstab anhalten.'],
  },
  tremolo: {
    text: (v) => `Plektrum-Tremolo: ${v}.`,
    variants: ['Sechzehntel auf der H-Saite, Ton wechselt jede Halbe: 5. – 7. – 8. – 7. Bund', 'Sechzehntel auf der E-Saite, Melodie aus der A-Moll-Tonleiter', 'Sechzehnteltriolen auf der G-Saite, Ton wechselt jede Viertel'],
    detail: ['Kleine, lockere Bewegung aus dem Handgelenk; kein Verkrampfen im Unterarm.', 'Gleichmäßige Anschläge, beim Tonwechsel keine Lücke.', 'Die Melodie soll hörbar bleiben: Tonwechsel genau auf dem Schlag.'],
  },
  melodie_bass: {
    text: (v) => `Melodie über Wechselbass, Melodie auf den Zählzeiten: ${v}.`,
    variants: ['„Ode an die Freude" in C-Dur (C – G)', '„Alle meine Entchen" in C-Dur (C – G7)', '„When the Saints" in C-Dur (C – G7 – F)', '„Hänschen klein" in G-Dur (G – D7)', 'ein eigenes Volkslied mit drei Akkorden'],
    detail: ['Erst den Bass allein durch das ganze Lied, dann die Melodie allein, dann beides.', 'Jeder Melodieton fällt mit einem Basston zusammen (Pinch).', 'Melodie lauter als der Bass; der Daumen bleibt im Wechselbass, auch wenn die Melodie springt.'],
  },
  melodie_synkope: {
    text: (v) => `Synkopierte Melodie über Wechselbass: ${v}.`,
    variants: ['„Ode an die Freude", jeder Melodieton eine Achtel nach dem Bass', '„Ode an die Freude", jeder zweite Takt mit vorgezogenem Ton auf 4+', '„When the Saints", lange Melodietöne auf 2+ vorziehen', 'eigenes Lied aus § 21.7, drei Melodietöne vorziehen'],
    detail: ['Der Daumen spielt unverändert Viertel; nur die Melodie verschiebt sich.', 'Laut zählen: „1 und 2 und"; die Synkope kommt genau auf dem „und".', 'Vorgezogene Töne klingen weiter, bis der nächste Melodieton kommt.'],
  },
  sweep: {
    text: (v) => `Sweep Picking: ${v}.`,
    variants: ['A-Moll-Dreiklang über drei Saiten (G-, H-, E-Saite: 14 – 13 – 12), Triolen', 'D-Dur-Dreiklang über drei Saiten (G-, H-, E-Saite: 7 – 7 – 5), Triolen', 'A-Moll über fünf Saiten ab der A-Saite (12 – 14 – 14 – 13 – 12 – 17), Sechzehntel', 'C-Dur über fünf Saiten ab der A-Saite (15 – 14 – 12 – 13 – 12 – 15), Sechzehntel'],
    detail: ['Eine durchgehende Plektrumbewegung pro Richtung, wie ein langsames Durchstreichen.', 'Jeder Ton klingt einzeln: Die linke Hand hebt den vorigen Finger, sobald der nächste Ton kommt (Rollen bei gleichem Bund).', 'Erst sehr langsam, bis kein Ton mehr zusammenklingt; dann steigern.'],
  },
  skipping: {
    text: (v) => `Saitensprünge: ${v}.`,
    variants: ['Oktaven auf den Saiten 6 und 4 durch die C-Dur-Tonleiter', 'Dezimen auf den Saiten 5 und 3 in G-Dur', 'Dreiklangsarpeggien mit Sprung über eine Saite (Saiten 4 – 2 – 1 und zurück)', 'Tonleiter in Terzen, jede Terz auf zwei nicht benachbarten Saiten'],
    detail: ['Die übersprungene Saite bleibt stumm: rechte Handfläche und linke Finger dämpfen.', 'Das Plektrum springt in einem kleinen Bogen, nicht weit über die Saiten.', 'Gleichmäßiger Rhythmus auch beim Sprung; erst langsam, dann steigern.'],
  },
  tapping: {
    text: (v) => `Tapping: ${v}.`,
    variants: ['H-Saite: Tap 13 – Abzug auf 5 – Aufschlag 10 (Am: C – E – A), Triolen', 'E-Saite: Tap 12 – 5 – 8, dann Tap 10 – 3 – 7', 'G-Saite: Tap 14 – 7 – 10 und Tap 12 – 5 – 9 im Wechsel', 'Zwei Saiten: Am auf der H-Saite, dann G auf der E-Saite'],
    detail: ['Der Mittel- oder Zeigefinger der rechten Hand schlägt kräftig direkt hinter den Bundstab und zieht seitlich ab.', 'Plektrum zwischen Daumen und Zeigefinger halten oder in die Handfläche legen.', 'Die anderen Saiten dämpfen; alle drei Töne gleich laut.'],
  },
  rasgueado: {
    text: (v) => `Rasgueado: ${v}.`,
    variants: ['Einzelfinger-Rasgueado mit i abwärts und aufwärts, E-Dur, Achtel', 'Vierschlag e – a – m – i abwärts auf E-Dur, als Sechzehntel auf jedem Schlag', 'Triolen-Rasgueado (i abwärts, Daumen abwärts, i aufwärts) auf Am – G – F – E', 'Fortlaufender Rasgueado e – a – m – i, an die Andalusische Kadenz angepasst'],
    detail: ['Finger aus der Faust nacheinander nach außen schnellen lassen; die Hand bleibt fast still.', 'Jeder Finger soll einzeln hörbar sein, wie ein Trommelwirbel.', 'Nägel treffen die Saiten; locker bleiben, nicht aus dem Arm schlagen.'],
  },
  tremolo_klassisch: {
    text: (v) => `Klassisches Tremolo p – a – m – i: ${v}.`,
    variants: ['Daumen auf der leeren A-Saite, a – m – i auf der leeren hohen E-Saite, Sechzehntel', 'Daumen wechselt zwischen A- und D-Saite, a – m – i auf der H-Saite', 'Akzent auf a, dann auf m, dann auf i (Akzentverschiebung)', 'Am – E7 – Am: Bass als Arpeggio mit p, Melodie im Tremolo auf der hohen E-Saite'],
    detail: ['Erst sehr langsam: Jeder Ton gleich laut und gleich lang.', 'Die Finger a, m, i bleiben nah an der Saite und schlagen tirando.', 'Der Daumen spielt leicht lauter, die Tremolotöne bilden eine gleichmäßige Linie.', 'Akzente verschieben, damit kein Finger schwächer bleibt.'],
  },
  perkussiv: {
    text: (v) => `Perkussives Fingerstyle: ${v}.`,
    variants: ['Daumenschlag (Slap) auf die tiefen Saiten auf 2 und 4, dazwischen Wechselbass', 'Handballen schlägt auf 2 und 4 auf die Decke neben dem Steg, Akkord auf 1 und 3', 'Travis-Muster in C mit Slap auf 2 und 4', 'Bassnote auf 1, Fingerschlag auf die Decke auf 2, Akkord auf 3, Slap auf 4'],
    detail: ['Der Schlag ersetzt die Snare: kurz, trocken und immer auf derselben Zählzeit.', 'Nach dem Slap liegen die Saiten kurz gedämpft; der nächste Ton kommt pünktlich.', 'Leise beginnen; die Decke nicht mit den Nägeln treffen.'],
  },
};

export const technique_drill: Generator = (params, seed) => {
  const r = rng(seed);
  const t = TECHNIQUE[String(params.task)] ?? TECHNIQUE.saitenwechsel;
  const v = r.pick(arr<string>(params.variants, t.variants));
  return play('technique_drill', seed, params, t.text(v), t.detail);
};
