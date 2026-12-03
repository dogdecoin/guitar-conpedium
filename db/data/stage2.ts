// Übungen für alle Lernziele der Stufe II ohne bisherige Übung (ersetzen die Papieraufgaben der Lektionen).
// Wissensfragen sind feste Fragen mit Begründung (Antwort jeweils an Position 0, die App mischt);
// Spielziele werden nach Rubrik selbst eingeschätzt (Rahmenwerk 2, 5.3).
import type { ExerciseSeed } from './exercises.ts';

type Q = [prompt: string, options: string[], answer: number, explanation: string];

const q = (objective: string, title: string, instructions: string): ExerciseSeed =>
  ({ id: 'ex.' + objective, objective, format: 'choice', generator: null, params: {}, title_de: title, instructions_de: instructions });
const gen = (objective: string, format: string, generator: string, params: Record<string, unknown>, title: string, instructions: string, extra: Partial<ExerciseSeed> = {}): ExerciseSeed =>
  ({ id: 'ex.' + objective, objective, format, generator, params, title_de: title, instructions_de: instructions, ...extra });
const self = (objective: string, rubric: string, title: string, instructions: string, format = 'self_rubric'): ExerciseSeed =>
  ({ id: 'ex.' + objective, objective, format, generator: null, params: {}, review: false, rubric, title_de: title, instructions_de: instructions });

const ALL_IV = ['m2', 'M2', 'm3', 'M3', 'P4', 'A4', 'P5', 'm6', 'M6', 'm7', 'M7', 'P8'];

export const STAGE2_EXERCISES: ExerciseSeed[] = [
  // M02/M23 Notation, Lesen, Blattspiel
  gen('not.bass.stammtoene', 'staff_name', 'staff_note_name', { clef: 'bass', range: ['G2', 'A3'] }, 'Bassschlüssel: Stammtöne', 'Benenne den Ton im Bassschlüssel (große G bis kleine a).', { time_target_ms: 5000 }),
  q('not.bass.violin.vergleich', 'Bass- und Violinschlüssel', 'Beantworte die Fragen zu gleichen Tonhöhen in beiden Schlüsseln.'),
  q('not.form.wiederholung', 'Wiederholungszeichen', 'Ordne Wiederholungszeichen, Volten und Sprungangaben zu.'),
  q('not.form.ablauf', 'Ablauf mit Wiederholungen', 'Gib den Ablauf als Taktfolge an.'),
  q('les.spezial.zeichen', 'Spieltechnische Zeichen', 'Ordne die Zeichen für Bindungen, Bending, Flageolett und Dämpfen zu.'),
  self('les.leadsheet', 'rub.leadsheet', 'Leadsheet spielen', 'Nimm ein Leadsheet mit Melodie und Akkordsymbolen (z. B. aus einer Liedsammlung). Spiele zuerst nur die Begleitung in gleichmäßigen Vierteln, dann die Melodie; zum Schluss nimm die Begleitung auf und spiele die Melodie dazu.'),
  q('bls.strategie', 'Blattspielstrategie', 'Beantworte die Fragen zum Überblick und zum Spielen ohne Anhalten.'),
  self('bls.ilage', 'rub.blattspiel.acht', 'Achttaktige Melodien vom Blatt', 'Spiele eine unbekannte achttaktige Melodie in C-, G- oder F-Dur, a- oder e-Moll in der I. Lage vom Blatt. Mache vorher den 30-Sekunden-Überblick, dann spiele ohne anzuhalten zum Metronom.'),
  gen('bls.rhythmus', 'rhythm_tap', 'rhythm_pattern', { meter: ['4/4'], values: ['quarter', 'eighth', 'sixteenth', 'eighth_triplet'], ties: true, syncopation: true, bars: 4, bpm: [60, 76] }, 'Unbekannte Rhythmen vom Blatt', 'Lies den viertaktigen Rhythmus einmal durch und tippe ihn dann ohne anzuhalten zum Metronom.'),

  // M03 Rhythmus
  q('rhy.synkope.begriff', 'Was eine Synkope ist', 'Beantworte die Fragen zu Betonung und Überbindung.'),
  q('rhy.triole.begriff', 'Triolen und andere Gruppen', 'Beantworte die Fragen zu Triolen, Duolen und Quintolen.'),
  q('rhy.zusammengesetzt.begriff', 'Zusammengesetzte Taktarten', 'Beantworte die Fragen zu 6/8, 9/8, 12/8 und zum Unterschied zu 3/4.'),
  gen('rhy.sechzehntel.lesen', 'rhythm_tap', 'rhythm_pattern', { meter: ['4/4'], values: ['quarter', 'eighth', 'sixteenth'], bars: 2, bpm: [56, 72] }, 'Sechzehntelfiguren tippen', 'Tippe den Rhythmus; zähle die Sechzehntel innerlich mit (ta-ka-di-mi).'),
  self('rhy.akzent.verschoben', 'rub.akzent', 'Akzente 3+3+2', 'Spiele gleichmäßige Achtel auf einem Ton zum Metronom (Viertel = Klick) und betone die 1., 4. und 7. Achtel jedes Takts (3+3+2). Beginne bei ♩ = 60.'),

  // M04 Instrument
  q('ins.einstellung.grund', 'Einstellung der Gitarre', 'Beantworte die Fragen zu Saitenlage, Halskrümmung und Oktavreinheit.'),

  // M05 Technik
  self('tech.haltung.stehen', 'rub.haltung.stehen', 'Haltung im Stehen', 'Stelle den Gurt so ein, dass die Gitarre im Stehen etwa so hängt wie im Sitzen. Spiele eine bekannte Tonleiter erst sitzend, dann stehend, und vergleiche Handgelenk und Hals.'),
  self('tech.lh.spinne', 'rub.lh.spinne', 'Spinnenübung', 'Setze zwei Finger auf benachbarte Saiten und bewege sie im Wechsel um je eine Saite weiter (z. B. 1 und 3, dann 2 und 4). Achtel bei ♩ = 60.'),
  self('tech.lh.unabhaengig', 'rub.lh.permutation', 'Chromatische Permutationen', 'Spiele die Fingerfolgen 1234, 1324, 1243 usw. auf jeder Saite in der V. Lage, Achtel bei ♩ = 60. Nimm pro Tag einige Folgen, bis du alle 24 gespielt hast.'),
  self('tech.sync', 'rub.sync', 'Greifen und Anschlagen gleichzeitig', 'Spiele eine Dur-Tonleiter in Achteln bei ♩ = 80. Dann Lückentraining: zwei Achtel spielen, zwei Achtel Pause, ohne den Puls zu verlieren.'),
  self('tech.ton.bildung', 'rub.ton', 'Tonbildung', 'Spiele eine langsame Melodie zweimal: einmal mit vollem, rundem Ton über dem Schallloch, einmal bewusst heller nahe am Steg. Nimm dich auf und vergleiche.'),
  self('tech.dämpfen.grund', 'rub.daempfen', 'Dämpfen', 'Spiele einen Akkord mit Schlagmuster und dämpfe nicht gespielte Saiten mit der linken Hand. Dann einige Takte mit Handballendämpfung (P.M.) auf den Basssaiten.'),

  // M06 Griffbrett
  q('gtr.lage.begriff', 'Lage und Fingersatz', 'Beantworte die Fragen zur Lage und zum Ein-Finger-pro-Bund-Prinzip.'),
  q('gtr.oktave.muster', 'Oktavmuster', 'Bestimme, wo die Oktave eines Tons auf einer anderen Saite liegt.'),
  q('gtr.intervall.formen', 'Intervallformen auf benachbarten Saiten', 'Beantworte die Fragen zur Lage der Intervalle, auch über die G–H-Grenze.'),
  gen('gtr.intervall.finden', 'fretboard_click', 'fret_interval_find', { intervals: ALL_IV, frets: [0, 12] }, 'Intervalle auf dem Griffbrett', 'Zeige vom markierten Ton aus eine Stelle für das genannte Intervall aufwärts.', { time_target_ms: 8000 }),
  gen('gtr.oberer.bereich', 'fretboard_name', 'fret_to_note', { frets: [12, 19] }, 'Töne ab dem 12. Bund', 'Benenne den Ton; Bund minus 12 ergibt die Stelle mit demselben Namen.', { time_target_ms: 4000 }),
  self('gtr.horizontal.skala', 'rub.horizontal', 'Tonleiter auf einer Saite', 'Spiele die C-Dur-Tonleiter auf der A-Saite vom 3. bis zum 15. Bund und sage bei jedem Ton die Stufe (1 bis 7, dann 1). Danach auf einer anderen Saite und in G-Dur.'),
  q('gtr.caged.formen', 'Die fünf CAGED-Formen', 'Beantworte die Fragen zu den verschiebbaren Dur-Formen und ihrer Reihenfolge.'),
  q('gtr.caged.intervalle', 'Grundton, Terz und Quinte in den Formen', 'Bestimme die Funktion einzelner Töne in den Formen.'),
  q('gtr.caged.moll', 'Moll-Formen', 'Beantworte die Fragen zu den Moll-Varianten der Formen.'),
  self('gtr.caged.verbinden', 'rub.caged', 'Ein Akkord in fünf Formen', 'Greife C-Dur nacheinander in C-, A-, G-, E- und D-Form den Hals hinauf. Schlage jede Form einmal an und benenne den Grundton.'),
  self('gtr.barre.e.form', 'rub.barre.form', 'Barré E-Form', 'Greife die E-Form als Dur, Moll, 7 und m7 im 1., 3. und 5. Bund. Schlage jede Saite einzeln an.'),
  self('gtr.barre.a.form', 'rub.barre.form', 'Barré A-Form', 'Greife die A-Form als Dur, Moll, 7, m7 und maj7 im 2., 3. und 5. Bund. Schlage jede Saite einzeln an; die tiefe E-Saite bleibt stumm.'),

  // M07 Intervalle
  q('int.umkehrung.regel', 'Intervalle umkehren', 'Bestimme Größe und Qualität der Umkehrung.'),
  q('int.enharmonisch', 'Gleich klingende Intervalle', 'Beantworte die Fragen zu übermäßigen und verminderten Intervallen.'),
  q('int.zusammengesetzt', 'Intervalle über der Oktave', 'Beantworte die Fragen zu None, Dezime, Undezime und Tredezime.'),
  q('int.konsonanz.klassifikation', 'Konsonanz und Dissonanz', 'Ordne die Intervalle ein.'),

  // M08 Tonleitern
  q('skl.moll.natuerlich', 'Natürliches Moll', 'Beantworte die Fragen zum Bauplan und zur Ableitung aus Dur.'),
  q('skl.moll.harmonisch', 'Harmonisches Moll', 'Beantworte die Fragen zum Leitton und zur übermäßigen Sekunde.'),
  q('skl.moll.melodisch', 'Melodisches Moll', 'Beantworte die Fragen zu den beiden Formen.'),
  q('skl.penta.dur.moll', 'Pentatonik', 'Beantworte die Fragen zu Dur- und Moll-Pentatonik.'),
  q('skl.blues.bau', 'Bluestonleiter', 'Beantworte die Fragen zum Aufbau der Bluestonleiter.'),
  self('skl.penta.spielen', 'rub.penta', 'Moll-Pentatonik in fünf Positionen', 'Spiele die a-Moll-Pentatonik in allen fünf Positionen nacheinander, auf- und abwärts, Achtel bei ♩ = 72. Sage dabei, wo der Grundton A liegt.'),
  gen('skl.moll.vergleich.hoeren', 'ear_identify', 'ear_minor_form', {}, 'Drei Mollformen hören', 'Höre die Tonleiter und bestimme die Mollform.'),

  // M09 Tonarten
  q('ton.zentrum.begriff', 'Tonart und tonales Zentrum', 'Beantworte die Fragen zum Unterschied zwischen Tonart und Tonleiter.'),
  q('ton.quintenzirkel.aufbau', 'Aufbau des Quintenzirkels', 'Beantworte die Fragen zum Quintenzirkel.'),
  q('ton.quintenzirkel.nutzen', 'Den Quintenzirkel nutzen', 'Erkläre Akkordfolgen mit dem Quintenzirkel.'),
  gen('ton.moll.parallel', 'choice', 'relative_key', { maxFifths: 4 }, 'Paralleltonarten', 'Nenne die Paralleltonart: gleiche Vorzeichen, Moll eine kleine Terz tiefer.', { time_target_ms: 5000 }),
  q('ton.variante', 'Variante', 'Beantworte die Fragen zur Variante und zur Begriffsfalle parallel key.'),

  // M10 Akkorde
  q('akk.umkehrung.drei', 'Dreiklangsumkehrungen', 'Beantworte die Fragen zu Umkehrungen und Bezifferung.'),
  gen('akk.umkehrung.bestimmen', 'choice', 'inversion_identify', { chordTypes: ['maj', 'min', 'dim'] }, 'Umkehrung aus den Noten', 'Bestimme, ob der Akkord in Grundstellung oder in welcher Umkehrung er steht.', { time_target_ms: 8000 }),
  q('akk.sept.bauen', 'Septakkorde bauen', 'Ordne die Septakkordtypen ihren Bauplänen zu.'),
  q('akk.sept.umkehrung', 'Septakkordumkehrungen', 'Beantworte die Fragen zur Bezifferung der Umkehrungen.'),
  q('akk.sus.add', 'sus-, add- und Sextakkorde', 'Ordne die Akkorde ihren Bauplänen zu.'),
  q('akk.slash', 'Slash-Akkorde', 'Unterscheide Umkehrung und Akkord über fremdem Bass.'),

  // M11 Harmonik
  q('har.dur.stufen', 'Leitereigene Dreiklänge in Dur', 'Beantworte die Fragen zu Stufen und Qualitäten.'),
  q('har.dur.sept', 'Leitereigene Septakkorde in Dur', 'Beantworte die Fragen zu den Vierklängen der Dur-Tonleiter.'),
  q('har.moll.stufen', 'Leitereigene Akkorde in Moll', 'Beantworte die Fragen zu den Stufen in Moll.'),
  q('har.funktion.tsd', 'Tonika, Subdominante, Dominante', 'Ordne die Stufen den Funktionsgruppen zu.'),
  q('har.funktion.symbole', 'Funktionssymbole', 'Ordne die Funktionssymbole den Stufen zu.'),
  self('lab.progression.bauen', 'rub.progression', 'Eine Progression bauen', 'Baue im Labor eine viertaktige Progression aus leitereigenen Akkorden einer Dur-Tonart, höre sie an und schreibe Stufen und Funktionen dazu.', 'workshop'),

  // M13/M14 Gehörbildung
  gen('gh.int.auf.grund', 'ear_identify', 'ear_interval', { intervals: ['M2', 'M3', 'P4', 'P5', 'M6', 'P8'] }, 'Intervalle aufwärts', 'Bestimme das Intervall (nacheinander, aufwärts).'),
  gen('gh.int.ab.alle', 'ear_identify', 'ear_interval', { intervals: ALL_IV, direction: 'down' }, 'Alle Intervalle abwärts', 'Bestimme das Intervall (nacheinander, abwärts).'),
  self('gh.int.gitarre', 'rub.int.gitarre', 'Gehörtes Intervall nachspielen', 'Lass dir von jemandem oder aus der Übung „Intervalle aufwärts" ein melodisches Intervall vorspielen und spiele es vom selben Startton auf der Gitarre nach. Zehn Intervalle, dann vergleichen.'),
  self('gh.int.singen', 'rub.int.singen', 'Intervalle singen', 'Spiele einen Ton, nenne ein Intervall (z. B. große Terz aufwärts) und singe den Zielton. Prüfe mit der Gitarre. Zehn Durchgänge.'),
  gen('gh.akk.sus', 'ear_identify', 'ear_chord_quality', { chordTypes: ['maj', 'min', 'sus2', 'sus4'] }, 'sus-Akkorde hören', 'Unterscheide Dur, Moll, sus2 und sus4.'),
  gen('gh.akk.vier.drei', 'ear_identify', 'ear_chord_quality', { chordTypes: ['maj', 'min', 'dim', 'aug'] }, 'Alle vier Dreiklänge', 'Bestimme Dur, Moll, vermindert oder übermäßig.'),
  gen('gh.stufen.moll', 'ear_identify', 'ear_scale_degree', { mode: 'minor' }, 'Stufen in Moll', 'Nach einer Mollkadenz erklingt ein Ton. Bestimme seine Stufe (♭7 natürlich, 7 harmonisch).'),
  self('gh.gedaechtnis.referenz', 'rub.referenz', 'Referenzton merken', 'Spiele die leere A-Saite, singe den Ton mit und lenke dich dann zehn Sekunden ab (z. B. laut rückwärts zählen). Singe das A und prüfe mit der Saite. Fünf Durchgänge.'),

  // M16 Fingerstyle
  self('fs.wechselbass', 'rub.wechselbass', 'Wechselbass', 'Spiele C-Dur mit Wechselbass (Grundton auf der A-Saite, dann G auf der tiefen E-Saite) in Vierteln, dann G-Dur und Am, und wechsle alle zwei Takte. ♩ = 60.'),
  self('fs.daumen.konstant', 'rub.daumen', 'Daumen läuft durch', 'Der Daumen spielt durchgehend Viertel auf den Basssaiten, die Finger spielen Achtel und dann synkopierte Muster darüber. Beginne bei ♩ = 60.'),

  // M24 Komposition, M29 Musikgeschichte
  q('kmp.kontur', 'Melodische Kontur', 'Bestimme Konturtyp und Höhepunkt.'),
  q('kmp.motiv', 'Das Motiv', 'Beantworte die Fragen zum Motiv.'),
  self('kmp.variation.techniken', 'rub.variation', 'Ein Motiv variieren', 'Schreibe ein zweitaktiges Motiv und dazu mindestens vier Varianten: Transposition, Sequenz, Umkehrung und eine rhythmische Veränderung. Halte alles in der Werkstatt fest.', 'workshop'),
  q('ge.methode', 'Musikgeschichte lesen', 'Beantworte die Fragen zu Epochenbegriffen, Quellen und Kanon.'),
];

export const STAGE2_RUBRICS: { id: string; title_de: string; criteria: string[] }[] = [
  { id: 'rub.leadsheet', title_de: 'Leadsheet', criteria: ['Die Akkordwechsel kommen pünktlich auf der richtigen Zählzeit.', 'Die Melodie stimmt in Tönen und Rhythmus.', 'Ich halte das Tempo, auch an schwierigen Stellen.'] },
  { id: 'rub.blattspiel.acht', title_de: 'Achttaktig vom Blatt', criteria: ['Mindestens neun von zehn Tönen richtig.', 'Durchgehender Puls ohne Anhalten.', 'Den 30-Sekunden-Überblick habe ich vorher gemacht.'] },
  { id: 'rub.akzent', title_de: 'Verschobene Akzente', criteria: ['Die Akzente auf 1, 4 und 7 sind deutlich hörbar.', 'Die Achtel bleiben gleichmäßig; die Akzente ziehen das Tempo nicht.', 'Ich höre den Viertelpuls des Metronoms weiter.'] },
  { id: 'rub.haltung.stehen', title_de: 'Haltung im Stehen', criteria: ['Hals- und Handgelenkswinkel sind wie im Sitzen.', 'Die Gitarre bleibt ohne Halten der linken Hand an ihrem Platz.', 'Die Tonleiter klingt stehend so sauber wie sitzend.'] },
  { id: 'rub.lh.spinne', title_de: 'Spinnenübung', criteria: ['Die Finger lösen sich sauber, ohne dass Töne ineinanderklingen.', 'Gleichmäßige Achtel bei ♩ = 60.', 'Die Hand bleibt locker; der Daumen drückt nicht.'] },
  { id: 'rub.lh.permutation', title_de: 'Chromatische Permutationen', criteria: ['Jeder Ton klingt klar, ohne Schnarren.', 'Die Finger bleiben nah am Griffbrett.', 'Gleichmäßige Achtel; schwierige Folgen langsamer statt mit Stocken.'] },
  { id: 'rub.sync', title_de: 'Synchronisation', criteria: ['Jeder Ton ist gegriffen, bevor er angeschlagen wird.', 'Keine Lücken oder Doppelanschläge beim Saitenwechsel.', 'Nach den Pausen setze ich im Puls wieder ein.'] },
  { id: 'rub.ton', title_de: 'Tonbildung', criteria: ['Der Ton ist voll und gleichmäßig laut.', 'Den Unterschied der beiden Anschlagsorte höre ich in der Aufnahme.', 'Keine Nebengeräusche durch Nagel oder Plektrum.'] },
  { id: 'rub.daempfen', title_de: 'Dämpfen', criteria: ['Nicht gespielte Saiten klingen nicht mit.', 'Palm Mute klingt gedämpft, aber mit Tonhöhe.', 'Beim Akkordwechsel klingen keine Basstöne nach.'] },
  { id: 'rub.horizontal', title_de: 'Tonleiter auf einer Saite', criteria: ['Alle Töne richtig, Halbtonschritte zwischen 3–4 und 7–1.', 'Ich nenne jede Stufe ohne Zögern.', 'Auch auf einer zweiten Saite und in G-Dur gelungen.'] },
  { id: 'rub.caged', title_de: 'CAGED verbinden', criteria: ['Alle fünf Formen in der richtigen Reihenfolge gefunden.', 'In jeder Form zeige ich den Grundton.', 'Die Wechsel gehen ohne langes Suchen.'] },
  { id: 'rub.barre.form', title_de: 'Barré-Formen', criteria: ['Alle gegriffenen Saiten klingen, keine schnarrt.', 'Der Zeigefinger liegt gerade, mit der Außenkante, nah am Bund.', 'Die Hand ist nach dem Griff nicht verkrampft.'] },
  { id: 'rub.penta', title_de: 'Pentatonik-Positionen', criteria: ['Alle fünf Positionen ohne falschen Ton.', 'Ich zeige in jeder Position den Grundton.', 'Gleichmäßige Achtel, auch beim Lagenwechsel.'] },
  { id: 'rub.progression', title_de: 'Progression', criteria: ['Vier Takte aus leitereigenen Akkorden.', 'Zu jedem Akkord stehen Stufe und Funktion (T, S, D).', 'Die Folge endet auf der Tonika oder bewusst auf der Dominante.'] },
  { id: 'rub.int.gitarre', title_de: 'Intervalle nachspielen', criteria: ['Mindestens acht von zehn Intervallen richtig nachgespielt.', 'Ich finde den Zielton ohne langes Suchen.', 'Bei Fehlern höre ich selbst, dass es nicht stimmt.'] },
  { id: 'rub.int.singen', title_de: 'Intervalle singen', criteria: ['Mindestens sieben von zehn Zieltönen getroffen.', 'Ich korrigiere hörbar, wenn ich daneben liege.', 'Die Stimme bleibt locker.'] },
  { id: 'rub.referenz', title_de: 'Referenzton', criteria: ['Mindestens drei von fünf Malen das A getroffen (höchstens leicht daneben).', 'Ich merke, wenn ich danebenliege.', 'Die Ablenkung hat wirklich zehn Sekunden gedauert.'] },
  { id: 'rub.wechselbass', title_de: 'Wechselbass', criteria: ['Grundton und Wechselton stimmen bei jedem Akkord.', 'Der Bass läuft gleichmäßig in Vierteln, auch beim Wechsel.', 'Die Basstöne klingen nicht ineinander.'] },
  { id: 'rub.variation', title_de: 'Motivvariation', criteria: ['Das Motiv ist in jeder Variante erkennbar.', 'Mindestens vier verschiedene Techniken, jeweils benannt.', 'Notiert (Noten, Tab oder Tonnamen mit Rhythmus).'] },
];

export const STAGE2_QUESTIONS: Record<string, Q[]> = {
  'ex.not.bass.violin.vergleich': [
    ['Welcher Ton liegt im Bassschlüssel auf der ersten Hilfslinie über dem System und im Violinschlüssel auf der ersten Hilfslinie darunter?', ['c¹ (C4)', 'c (C3)', 'h (B3)'], 0, 'Das eingestrichene c liegt genau zwischen beiden Systemen; deshalb ist es in beiden Schlüsseln eine Hilfslinie.'],
    ['Welcher Ton liegt auf der vierten Linie des Bassschlüssels, die der Schlüssel umschließt?', ['f (F3)', 'g (G3)', 'd (D3)'], 0, 'Der Bassschlüssel heißt auch F-Schlüssel: Seine zwei Punkte umschließen die Linie des kleinen f.'],
    ['Gitarrennoten stehen im oktavierenden Violinschlüssel. Wie klingt die notierte Note c² tatsächlich?', ['Als c¹, eine Oktave tiefer', 'Als c², wie notiert', 'Als c³, eine Oktave höher'], 0, 'Gitarrenmusik wird eine Oktave höher notiert als sie klingt; im Bassschlüssel steht dagegen die klingende Höhe.'],
  ],
  'ex.not.form.wiederholung': [
    ['Was bedeutet „D.C. al Fine"?', ['Vom Anfang wiederholen bis zum Wort Fine', 'Vom Zeichen 𝄋 wiederholen bis Fine', 'Bis zur Coda springen'], 0, 'Da Capo = vom Kopf (Anfang); al Fine = bis zum Ende-Zeichen.'],
    ['Was bedeutet „D.S. al Coda"?', ['Zurück zum Zeichen 𝄋, dann beim Coda-Hinweis zur Coda springen', 'Zurück zum Anfang, dann bis Fine', 'Den letzten Takt wiederholen'], 0, 'Dal Segno = vom Zeichen; beim Zeichen 𝄌 („To Coda") wird in die Coda gesprungen.'],
    ['Wie werden Volta-Klammern gespielt?', ['Beim ersten Durchgang die 1. Klammer, bei der Wiederholung statt ihrer die 2. Klammer', 'Beide Klammern nacheinander bei jedem Durchgang', 'Nur die 2. Klammer, die 1. ist optional'], 0, 'Die 1. Klammer führt zum Wiederholungszeichen zurück; bei der Wiederholung wird sie übersprungen.'],
    ['Wohin springt ein Wiederholungszeichen am Ende, wenn es kein öffnendes Zeichen gibt?', ['Zum Anfang des Stücks', 'Zum vorigen Takt', 'Zur Coda'], 0, 'Ohne öffnendes Wiederholungszeichen gilt der Anfang als Startpunkt.'],
  ],
  'ex.not.form.ablauf': [
    ['Takte 1–4, Wiederholungszeichen um Takt 1–4. Welche Taktfolge erklingt?', ['1 2 3 4 1 2 3 4', '1 2 3 4', '1 2 3 4 4'], 0, 'Der gesamte eingeklammerte Abschnitt wird einmal wiederholt.'],
    ['Takte 1–4 mit Wiederholung; Takt 4 steht unter der 1. Klammer, Takt 5 unter der 2. Klammer. Welche Folge?', ['1 2 3 4 1 2 3 5', '1 2 3 4 5 1 2 3', '1 2 3 4 1 2 3 4 5'], 0, 'Erster Durchgang mit der 1. Klammer, Wiederholung, dann statt Takt 4 die 2. Klammer.'],
    ['Sechs Takte; „Fine" am Ende von Takt 2, „D.C. al Fine" am Ende von Takt 6. Welche Folge?', ['1 2 3 4 5 6 1 2', '1 2 3 4 5 6 1 2 3 4 5 6', '1 2 1 2 3 4 5 6'], 0, 'Nach Takt 6 zurück zum Anfang und bis Fine (Ende Takt 2).'],
  ],
  'ex.les.spezial.zeichen': [
    ['Was bedeutet „P.M." in Gitarrennoten?', ['Palm Mute: mit dem Handballen am Steg dämpfen', 'Pull-off mit Mittelfinger', 'Pianissimo'], 0, 'P.M. mit gestrichelter Linie gilt für den ganzen markierten Abschnitt.'],
    ['Ein Bogen verbindet zwei verschiedene Tonhöhen auf derselben Saite, darüber „H". Was ist gemeint?', ['Hammer-on: Der zweite Ton wird nur durch Aufschlagen des Fingers erzeugt', 'Überbindung: Der zweite Ton wird nicht gespielt', 'Flageolett'], 0, 'Bei gleicher Tonhöhe wäre der Bogen eine Überbindung; bei verschiedener ein Bindebogen (aufwärts H, abwärts P).'],
    ['Wofür steht eine rautenförmige Note, oft mit „harm."?', ['Flageolett (Harmonic)', 'Totes, gedämpftes Anschlagen', 'Tremolo'], 0, 'Rautenköpfe kennzeichnen Flageoletts.'],
    ['In der Tabulatur steht ein Pfeil nach oben mit „full". Was bedeutet das?', ['Die Saite um einen Ganzton ziehen (Bending)', 'Ganzes Barré', 'Mit voller Lautstärke anschlagen'], 0, '„½" bedeutet einen Halbton, „full" einen Ganzton.'],
    ['Was zeigt eine senkrechte Schlangenlinie vor einem Akkord?', ['Den Akkord arpeggieren (Töne schnell nacheinander)', 'Vibrato', 'Glissando'], 0, 'Vibrato wird als waagerechte Schlangenlinie über der Note notiert.'],
  ],
  'ex.bls.strategie': [
    ['Was gehört in den 30-Sekunden-Überblick vor dem Spielen?', ['Tonart, Takt, Rhythmusmuster, höchster und tiefster Ton, Lage, schwierige Stellen', 'Das ganze Stück einmal langsam durchspielen', 'Fingersätze für jede Note eintragen'], 0, 'Der Überblick findet ohne Instrument statt und sucht nach dem, was Fehler verursacht.'],
    ['Was tust du, wenn du beim Blattspiel einen Fehler machst?', ['Weiterspielen und den Puls halten', 'Anhalten und den Takt wiederholen', 'Von vorn beginnen'], 0, 'Beim Blattspiel zählt der durchgehende Fluss; korrigiert wird beim Üben danach.'],
    ['Was ist wichtiger, wenn nicht alles gelingt: Rhythmus oder Tonhöhe?', ['Rhythmus', 'Tonhöhe', 'Beides gleich, deshalb lieber anhalten'], 0, 'Ein richtiger Rhythmus mit einem falschen Ton stört weniger als ein Bruch im Puls.'],
    ['Wohin schauen die Augen beim Spielen?', ['Etwas voraus, auf die nächsten Noten', 'Auf die Note, die gerade erklingt', 'Auf die Hände'], 0, 'Vorauslesen gibt Zeit, das Nächste vorzubereiten.'],
  ],
  'ex.rhy.synkope.begriff': [
    ['Was ist eine Synkope?', ['Eine Betonung auf einer leichten Zählzeit oder Zählzeithälfte, oft übergebunden über eine schwere', 'Eine Pause auf der Eins', 'Drei Noten in der Zeit von zwei'], 0, 'Die gewohnte Betonung der schweren Zählzeit wird verschoben.'],
    ['Ein 4/4-Takt beginnt mit Achtel – Viertel – Achtel (Zählzeiten 1 und 2). Wo liegt die Synkope?', ['Die Viertel beginnt auf „und" von 1 und klingt über Zählzeit 2', 'Auf der Eins', 'Es gibt keine'], 0, 'Die Viertel setzt auf dem leichten „und" ein; die schwere 2 wird nicht neu angeschlagen.'],
    ['Wie wird eine Synkope oft notiert, wenn sie über die Taktmitte geht?', ['Mit zwei übergebundenen Noten, damit die Taktmitte sichtbar bleibt', 'Mit einer Fermate', 'Mit einem Punkt über der Note'], 0, 'Im 4/4-Takt soll die Mitte (Zählzeit 3) im Notenbild erkennbar bleiben.'],
  ],
  'ex.rhy.triole.begriff': [
    ['Was ist eine Achteltriole?', ['Drei Achtel in der Zeit von zwei Achteln (einer Viertel)', 'Drei Achtel in der Zeit von vier', 'Eine punktierte Viertel'], 0, 'Die Ziffer 3 über der Gruppe zeigt die Teilung.'],
    ['Eine Vierteltriole füllt welche Dauer?', ['Eine Halbe', 'Eine Viertel', 'Einen ganzen Takt im 4/4'], 0, 'Drei Viertel in der Zeit von zwei Vierteln.'],
    ['Was ist eine Duole?', ['Zwei Noten in der Zeit von dreien, z. B. im 6/8-Takt', 'Zwei gleichzeitig klingende Noten', 'Eine verdoppelte Note'], 0, 'Die Duole ist das Gegenstück zur Triole in zusammengesetzten Takten.'],
    ['Eine Quintole aus Sechzehnteln steht über einer Viertel. Wie viele Töne erklingen?', ['Fünf in der Zeit von vier Sechzehnteln', 'Fünf in der Zeit von drei', 'Vier'], 0, 'Die Ziffer 5 bedeutet fünf gleich lange Töne anstelle der normalen Teilung.'],
  ],
  'ex.rhy.zusammengesetzt.begriff': [
    ['Wie viele Hauptschläge hat ein 6/8-Takt?', ['Zwei punktierte Viertel', 'Sechs Achtel als Schläge', 'Drei Viertel'], 0, 'Zusammengesetzte Takte teilen jeden Schlag in drei Achtel.'],
    ['Was ist der Unterschied zwischen 6/8 und 3/4?', ['6/8: zwei Schläge zu je drei Achteln; 3/4: drei Schläge zu je zwei Achteln', 'Kein Unterschied, beide haben sechs Achtel', '3/4 ist immer langsamer'], 0, 'Gleiche Gesamtdauer, aber andere Gruppierung und Betonung.'],
    ['Wie viele punktierte Viertel hat ein 12/8-Takt?', ['Vier', 'Drei', 'Zwölf'], 0, '6/8 = zwei, 9/8 = drei, 12/8 = vier punktierte Viertel.'],
  ],
  'ex.ins.einstellung.grund': [
    ['Was ist die Saitenlage?', ['Der Abstand der Saiten über den Bünden, meist am 12. Bund gemessen', 'Die Reihenfolge der Saiten', 'Die Lage der linken Hand'], 0, 'Zu hohe Saitenlage macht das Greifen schwer; zu niedrige führt zu Schnarren.'],
    ['Warum ist eine leichte Halskrümmung gewollt?', ['Die Saite schwingt in der Mitte am weitesten aus; ein ganz gerader Hals schnarrt leicht', 'Damit die Gitarre lauter klingt', 'Damit die Saiten länger halten'], 0, 'Eine leichte Wölbung nach vorn gibt der schwingenden Saite Platz.'],
    ['Der gegriffene Ton im 12. Bund ist höher als das Flageolett am 12. Bund. Was folgt daraus?', ['Die schwingende Länge ist zu kurz (Oktavreinheit)', 'Die Saite ist zu tief gestimmt', 'Die Halskrümmung ist zu stark'], 0, 'Stimmen Flageolett und gegriffener Ton nicht überein, ist die Oktavreinheit nicht in Ordnung.'],
  ],
  'ex.gtr.lage.begriff': [
    ['Was bezeichnet die Lage?', ['Den Bund, an dem der 1. Finger liegt', 'Die Saite, auf der man spielt', 'Den höchsten Bund eines Stücks'], 0, 'V. Lage = 1. Finger am 5. Bund.'],
    ['In der V. Lage: Welcher Finger greift den 7. Bund?', ['Der 3. Finger', 'Der 2. Finger', 'Der 4. Finger'], 0, 'Ein Finger pro Bund: 1 → 5, 2 → 6, 3 → 7, 4 → 8.'],
    ['Was ist eine Streckung?', ['Ein Finger greift einen Bund außerhalb der vier Bünde der Lage, ohne dass die Hand die Lage wechselt', 'Ein Lagenwechsel um mehrere Bünde', 'Ein Barré'], 0, 'Die Hand bleibt, ein Finger reicht einen Bund weiter.'],
  ],
  'ex.gtr.oktave.muster': [
    ['Ton auf der tiefen E-Saite, 3. Bund (G). Wo liegt die Oktave auf der D-Saite?', ['5. Bund', '3. Bund', '6. Bund'], 0, 'Zwei Saiten höher und zwei Bünde weiter (ohne G–H-Grenze).'],
    ['Ton auf der D-Saite, 5. Bund (G). Wo liegt die Oktave auf der H-Saite?', ['8. Bund', '7. Bund', '5. Bund'], 0, 'Über die G–H-Grenze hinweg: zwei Saiten höher und drei Bünde weiter.'],
    ['Ton auf der tiefen E-Saite, 8. Bund (C). Wo liegt die Oktave auf der G-Saite?', ['5. Bund', '8. Bund', '6. Bund'], 0, 'Drei Saiten höher und drei Bünde zurück.'],
    ['Ton auf der A-Saite, 7. Bund (E). Wo liegt die Oktave auf der H-Saite?', ['5. Bund', '4. Bund', '7. Bund'], 0, 'Drei Saiten höher über die G–H-Grenze: zwei Bünde zurück.'],
  ],
  'ex.gtr.intervall.formen': [
    ['Auf zwei benachbarten Saiten (nicht G–H) im selben Bund: Welches Intervall?', ['Reine Quarte', 'Große Terz', 'Reine Quinte'], 0, 'Die Saiten sind in Quarten gestimmt, außer zwischen G und H.'],
    ['Auf der G- und der H-Saite im selben Bund: Welches Intervall?', ['Große Terz', 'Reine Quarte', 'Kleine Terz'], 0, 'G und H sind eine große Terz voneinander gestimmt.'],
    ['Reine Quinte auf benachbarten Saiten (nicht über G–H). Wo liegt der höhere Ton?', ['Eine Saite höher, zwei Bünde weiter', 'Eine Saite höher, im selben Bund', 'Eine Saite höher, ein Bund weiter'], 0, 'Quarte (selber Bund) plus ein Ganzton.'],
    ['Wie verändert sich eine Intervallform, wenn sie die G–H-Grenze überquert?', ['Der obere Ton rückt einen Bund höher', 'Der obere Ton rückt einen Bund tiefer', 'Nichts'], 0, 'Die große Terz zwischen G und H ist einen Halbton kleiner als die Quarte der anderen Saitenpaare.'],
  ],
  'ex.gtr.caged.formen': [
    ['Wofür stehen die Buchstaben CAGED?', ['Fünf offene Dur-Griffe, die als verschiebbare Formen dienen', 'Fünf Tonarten', 'Fünf Saiten'], 0, 'C-, A-, G-, E- und D-Form.'],
    ['In welcher Reihenfolge folgen die Formen den Hals hinauf?', ['C – A – G – E – D, dann wieder C', 'A – C – D – E – G', 'E – A – D – G – C'], 0, 'Daher der Name: Nach der D-Form beginnt die Reihe mit der C-Form eine Oktave höher.'],
    ['Wo liegt der tiefste Grundton in der E-Form?', ['Auf der tiefen E-Saite', 'Auf der A-Saite', 'Auf der D-Saite'], 0, 'Die E-Form ist das Barré mit dem Grundton auf der 6. Saite; die A-Form hat ihn auf der 5.'],
  ],
  'ex.gtr.caged.intervalle': [
    ['Offener C-Griff (x32010): Welche Funktion hat der Ton auf der D-Saite, 2. Bund (E)?', ['Terz', 'Grundton', 'Quinte'], 0, 'C – E – G: E ist die große Terz.'],
    ['E-Form-Barré: Welche Funktion hat der Ton auf der G-Saite (ein Bund über dem Barré)?', ['Terz', 'Quinte', 'Grundton'], 0, 'Im offenen E-Griff ist Gis auf der G-Saite die Terz.'],
    ['A-Form: Welche Funktion hat der Ton auf der hohen E-Saite (im Barré-Bund)?', ['Quinte', 'Grundton', 'Terz'], 0, 'Offener A-Griff: hohe E-Saite leer = E, die Quinte von A.'],
  ],
  'ex.gtr.caged.moll': [
    ['Wie wird aus der E-Form (Dur) die Em-Form?', ['Die Terz auf der G-Saite einen Bund tiefer greifen', 'Die Quinte tiefer greifen', 'Den Grundton weglassen'], 0, 'Moll unterscheidet sich von Dur nur durch die kleine Terz.'],
    ['Welche Moll-Formen werden meist als volle Griffe genutzt?', ['Am-, Em- und Dm-Form', 'Cm- und Gm-Form', 'Alle fünf gleich häufig'], 0, 'Cm- und Gm-Form sind als ganze Griffe unbequem und werden meist als Teilgriffe gespielt.'],
    ['Am-Form im 5. Bund (Grundton auf der A-Saite, 5. Bund): Welcher Akkord?', ['d-Moll (Dm)', 'a-Moll (Am)', 'e-Moll (Em)'], 0, 'A-Saite, 5. Bund = D.'],
  ],
  'ex.int.umkehrung.regel': [
    ['Welches Intervall ergibt die Umkehrung einer großen Terz?', ['Kleine Sexte', 'Große Sexte', 'Kleine Terz'], 0, 'Größen ergänzen sich zu 9 (3 + 6), groß wird klein.'],
    ['Welches Intervall ergibt die Umkehrung einer reinen Quarte?', ['Reine Quinte', 'Übermäßige Quinte', 'Reine Quarte'], 0, '4 + 5 = 9; rein bleibt rein.'],
    ['Welches Intervall ergibt die Umkehrung einer kleinen Septime?', ['Große Sekunde', 'Kleine Sekunde', 'Große Septime'], 0, '7 + 2 = 9; klein wird groß.'],
    ['Welches Intervall ergibt die Umkehrung einer übermäßigen Quarte?', ['Verminderte Quinte', 'Übermäßige Quinte', 'Reine Quinte'], 0, 'Übermäßig wird vermindert; beide haben sechs Halbtöne.'],
  ],
  'ex.int.enharmonisch': [
    ['C–Fis und C–Ges: Was haben sie gemeinsam, was unterscheidet sie?', ['Beide sechs Halbtöne; C–Fis ist eine übermäßige Quarte, C–Ges eine verminderte Quinte', 'Beide sind reine Quinten', 'Sie klingen verschieden'], 0, 'Die Schreibweise bestimmt die Größe (4 Buchstaben bzw. 5 Buchstaben).'],
    ['In harmonischem a-Moll liegt zwischen F und Gis welches Intervall?', ['Übermäßige Sekunde', 'Kleine Terz', 'Große Sekunde'], 0, 'Drei Halbtöne, aber F–G sind benachbarte Buchstaben: eine Sekunde.'],
    ['Warum ist die Unterscheidung wichtig?', ['Die Schreibweise zeigt, wohin sich die Töne auflösen und welche Funktion sie haben', 'Nur aus historischen Gründen', 'Weil sie auf der Gitarre verschieden gegriffen werden'], 0, 'Gleich klingende Intervalle können im Zusammenhang verschiedene Wege nehmen.'],
  ],
  'ex.int.zusammengesetzt': [
    ['Wie heißt das Intervall einer Oktave plus einer Sekunde?', ['None', 'Dezime', 'Undezime'], 0, '8 + 2 − 1 = 9: None.'],
    ['Die 11 in einem Akkordsymbol entspricht welchem einfachen Intervall?', ['Quarte', 'Terz', 'Sexte'], 0, '11 − 7 = 4.'],
    ['Wie heißt eine Oktave plus eine Terz?', ['Dezime', 'None', 'Duodezime'], 0, '8 + 3 − 1 = 10.'],
    ['Die 13 in einem Akkordsymbol entspricht welchem einfachen Intervall?', ['Sexte', 'Quinte', 'Septime'], 0, '13 − 7 = 6.'],
  ],
  'ex.int.konsonanz.klassifikation': [
    ['Welche Intervalle sind vollkommene Konsonanzen?', ['Prime, Oktave, Quinte', 'Terzen und Sexten', 'Sekunden und Septimen'], 0, 'Terzen und Sexten sind unvollkommene Konsonanzen.'],
    ['Welche Stellung hat die Quarte im zweistimmigen Satz über dem Bass?', ['Sie gilt als Dissonanz', 'Sie ist eine vollkommene Konsonanz', 'Sie ist eine unvollkommene Konsonanz'], 0, 'Zwischen Oberstimmen gilt sie als konsonant; über dem Bass verlangt sie Auflösung.'],
    ['Welche Intervalle sind Dissonanzen?', ['Sekunden, Septimen und Tritonus', 'Terzen und Sexten', 'Quinten und Oktaven'], 0, 'Dissonanzen erzeugen Spannung, die sich meist auflöst.'],
    ['Wie wurden Terzen und Sexten in der frühen Mehrstimmigkeit des Mittelalters eingestuft?', ['Noch nicht als Konsonanzen', 'Als vollkommene Konsonanzen', 'Genau wie heute'], 0, 'Damals galten Prime, Oktave, Quinte und Quarte als Konsonanzen; Terzen und Sexten kamen später hinzu.'],
  ],
  'ex.skl.moll.natuerlich': [
    ['Welcher Bauplan gehört zum natürlichen Moll (G = Ganzton, H = Halbton)?', ['G–H–G–G–H–G–G', 'G–G–H–G–G–G–H', 'G–H–G–G–G–H–G'], 0, 'G–G–H–G–G–G–H ist Dur.'],
    ['Welche Stufen unterscheiden natürliches Moll von Dur mit gleichem Grundton?', ['♭3, ♭6, ♭7', '♭2, ♭3, ♭6', '♭3, ♭5, ♭7'], 0, 'c-Moll: C D Es F G As B gegenüber C-Dur.'],
    ['Welche Töne hat a-Moll natürlich?', ['A H C D E F G', 'A H C D E F Gis', 'A H Cis D E Fis Gis'], 0, 'Dieselben Töne wie C-Dur, nur ab A.'],
  ],
  'ex.skl.moll.harmonisch': [
    ['Was ist im harmonischen Moll gegenüber dem natürlichen verändert?', ['Die 7. Stufe ist erhöht (Leitton)', 'Die 6. Stufe ist erhöht', 'Die 3. Stufe ist erhöht'], 0, 'a-Moll harmonisch: A H C D E F Gis.'],
    ['Welches Intervall entsteht zwischen der 6. und 7. Stufe?', ['Übermäßige Sekunde', 'Große Sekunde', 'Kleine Terz'], 0, 'F–Gis: drei Halbtöne, aber eine Sekunde (benachbarte Buchstaben).'],
    ['Warum wird die 7. Stufe erhöht?', ['Damit die Dominante eine große Terz hat und zur Tonika führt', 'Damit die Tonleiter einfacher zu spielen ist', 'Damit Moll wie Dur klingt'], 0, 'E-Dur (E Gis H) statt e-Moll: Gis ist der Leitton zu A.'],
  ],
  'ex.skl.moll.melodisch': [
    ['Wie lautet klassisch melodisches a-Moll aufwärts?', ['A H C D E Fis Gis A', 'A H C D E F Gis A', 'A H C D E F G A'], 0, 'Aufwärts sind 6 und 7 erhöht.'],
    ['Wie lautet klassisch melodisches a-Moll abwärts?', ['Natürliches Moll: A G F E D C H A', 'Wie aufwärts: A Gis Fis E D C H A', 'Harmonisches Moll'], 0, 'Abwärts fällt die Leittonwirkung weg; die natürlichen Stufen kehren zurück.'],
    ['Was ist „Jazz-Moll"?', ['Melodisches Moll mit erhöhter 6 und 7 in beide Richtungen', 'Natürliches Moll mit ♭5', 'Die Moll-Pentatonik'], 0, 'Im Jazz wird die aufsteigende Form als eigene Tonleiter verwendet.'],
  ],
  'ex.skl.penta.dur.moll': [
    ['Welche Stufen hat die Dur-Pentatonik?', ['1 2 3 5 6', '1 ♭3 4 5 ♭7', '1 2 3 4 5'], 0, 'Dur ohne 4 und 7: keine Halbtonschritte.'],
    ['Welche Stufen hat die Moll-Pentatonik?', ['1 ♭3 4 5 ♭7', '1 2 ♭3 5 ♭6', '1 2 3 5 6'], 0, 'Natürliches Moll ohne 2 und ♭6.'],
    ['C-Dur-Pentatonik hat dieselben Töne wie …', ['a-Moll-Pentatonik', 'c-Moll-Pentatonik', 'e-Moll-Pentatonik'], 0, 'C D E G A = A C D E G: dieselbe Beziehung wie bei den Paralleltonarten.'],
  ],
  'ex.skl.blues.bau': [
    ['Wie entsteht die (Moll-)Bluestonleiter?', ['Moll-Pentatonik plus ♭5: 1 ♭3 4 ♭5 5 ♭7', 'Dur-Tonleiter plus ♭3', 'Moll-Pentatonik plus 6'], 0, 'a-Blues: A C D Es E G.'],
    ['Welche Stufen hat die Dur-Blues-Variante?', ['1 2 ♭3 3 5 6', '1 ♭3 4 ♭5 5 ♭7', '1 2 3 4 5 6'], 0, 'Dur-Pentatonik plus ♭3.'],
    ['Wie sind Blue Notes am besten beschrieben?', ['Als Intonationsbereiche, die oft zwischen festen Tönen liegen', 'Als genau drei feste Töne', 'Als falsch gespielte Töne'], 0, 'Gesungen oder gezogen (Bending) liegen sie oft zwischen kleiner und großer Terz.'],
  ],
  'ex.ton.zentrum.begriff': [
    ['Was unterscheidet eine Tonart von einer Tonleiter?', ['Die Tonart ist eine Hierarchie um ein tonales Zentrum; die Tonleiter ist nur der Tonvorrat in Reihenfolge', 'Es gibt keinen Unterschied', 'Die Tonleiter hat mehr Töne'], 0, 'Eine Tonart bestimmt, welcher Ton Ruhepunkt ist und welche Töne Spannung tragen.'],
    ['C-Dur und a-Moll haben dieselben Töne. Was unterscheidet sie?', ['Das tonale Zentrum (C bzw. A)', 'Die Vorzeichen', 'Nichts'], 0, 'Welcher Ton als Tonika wirkt, entscheidet über die Tonart.'],
    ['Woran erkennt man das tonale Zentrum oft?', ['Am Schluss und an Kadenzen, die zur Tonika führen', 'Am ersten Ton einer Melodie', 'Nur an den Vorzeichen'], 0, 'Vorzeichen allein sagen noch nicht, ob Dur oder Paralleltonart gemeint ist.'],
  ],
  'ex.ton.quintenzirkel.aufbau': [
    ['Im Uhrzeigersinn folgen die Tonarten im Abstand von …', ['einer reinen Quinte aufwärts, mit je einem ♯ mehr', 'einer Quarte aufwärts, mit je einem ♯ mehr', 'einem Ganzton'], 0, 'C – G – D – A – E – H – Fis …'],
    ['Wo liegt die enharmonische Grenze des Zirkels?', ['Bei Fis-Dur / Ges-Dur (6 ♯ bzw. 6 ♭)', 'Bei C-Dur', 'Bei E-Dur / Fes-Dur'], 0, 'Fis-Dur und Ges-Dur klingen gleich; dort treffen sich Kreuz- und B-Seite.'],
    ['Welche Tonarten sind die nächsten Nachbarn von G-Dur?', ['C-Dur und D-Dur (sowie die Parallele e-Moll)', 'A-Dur und F-Dur', 'g-Moll und G-Dur'], 0, 'Nachbartonarten unterscheiden sich um ein Vorzeichen.'],
  ],
  'ex.ton.quintenzirkel.nutzen': [
    ['V – I bedeutet auf dem Quintenzirkel …', ['einen Schritt gegen den Uhrzeigersinn (Quintfall)', 'einen Schritt im Uhrzeigersinn', 'einen Sprung über drei Positionen'], 0, 'G → C: der Grundton fällt eine Quinte.'],
    ['Die Folge A7 – D7 – G7 – C ist …', ['eine Quintfallsequenz', 'eine plagale Kadenz', 'eine Folge von Paralleltonarten'], 0, 'Jeder Akkord ist die Dominante des nächsten.'],
    ['Welche Dominante führt zu F-Dur?', ['C (C7)', 'B (B7)', 'G (G7)'], 0, 'Die Dominante liegt eine Quinte über der Tonika, im Zirkel einen Schritt im Uhrzeigersinn.'],
  ],
  'ex.ton.variante': [
    ['Was ist die Variante von C-Dur?', ['c-Moll', 'a-Moll', 'G-Dur'], 0, 'Variante = gleicher Grundton, anderes Geschlecht.'],
    ['Was bedeutet das englische „parallel key"?', ['Die Variante (C-Dur ↔ c-Moll)', 'Die Paralleltonart (C-Dur ↔ a-Moll)', 'Die Dominanttonart'], 0, 'Die deutsche Paralleltonart heißt englisch „relative key"; Verwechslungsgefahr.'],
    ['Wie viele Vorzeichen trennen A-Dur (3 ♯) von a-Moll (keine)?', ['Drei', 'Eins', 'Keine'], 0, 'Varianten unterscheiden sich immer um drei Vorzeichen.'],
  ],
  'ex.akk.umkehrung.drei': [
    ['Was liegt bei der 1. Umkehrung im Bass?', ['Die Terz', 'Die Quinte', 'Der Grundton'], 0, 'C/E: E im Bass.'],
    ['Wie heißt die 2. Umkehrung, und wie wird sie beziffert?', ['Quartsextakkord, 6/4', 'Sextakkord, 6', 'Terzquartakkord, 4/3'], 0, 'Über dem Bass (Quinte) liegen Quarte und Sexte.'],
    ['Warum heißt die 1. Umkehrung „Sextakkord"?', ['Über dem Basston liegen eine Terz und eine Sexte; beziffert wird die Sexte', 'Weil sie sechs Töne hat', 'Weil sie auf der 6. Stufe steht'], 0, 'E–G (Terz) und E–C (Sexte).'],
  ],
  'ex.akk.sept.bauen': [
    ['Welcher Bauplan gehört zum Dominantseptakkord (7)?', ['1 3 5 ♭7', '1 3 5 7', '1 ♭3 5 ♭7'], 0, 'G7 = G H D F.'],
    ['Welcher Bauplan gehört zu maj7?', ['1 3 5 7', '1 3 5 ♭7', '1 ♭3 5 7'], 0, 'Cmaj7 = C E G H.'],
    ['Was ist m7♭5 (halbvermindert)?', ['1 ♭3 ♭5 ♭7', '1 ♭3 ♭5 𝄫7', '1 ♭3 5 ♭7'], 0, 'Verminderter Dreiklang mit kleiner Septime; 𝄫7 wäre der verminderte Septakkord.'],
    ['Welcher Akkord ist C E G B (C, E, G, B♭)?', ['C7', 'Cmaj7', 'Cm7'], 0, 'Großer Dur-Dreiklang mit kleiner Septime.'],
    ['Was ist m(maj7)?', ['Moll-Dreiklang mit großer Septime: 1 ♭3 5 7', 'Dur-Dreiklang mit kleiner Septime', 'Moll-Dreiklang mit kleiner Septime'], 0, 'Er entsteht etwa auf der I. Stufe im harmonischen Moll.'],
  ],
  'ex.akk.sept.umkehrung': [
    ['Septime im Bass: Welche Umkehrung, welche Bezifferung?', ['3. Umkehrung, Sekundakkord (4/2 oder 2)', '2. Umkehrung, 4/3', '1. Umkehrung, 6/5'], 0, 'Über dem Basston (Septime) liegt der Grundton eine Sekunde höher.'],
    ['Wie heißt die 1. Umkehrung eines Septakkords?', ['Quintsextakkord (6/5)', 'Terzquartakkord (4/3)', 'Sextakkord (6)'], 0, 'Terz im Bass; Quinte und Sexte über dem Bass sind die kennzeichnenden Intervalle.'],
    ['Quinte im Bass: Welche Bezifferung?', ['4/3 (Terzquartakkord)', '6/5', '6/4'], 0, '6/4 ist die 2. Umkehrung eines Dreiklangs.'],
  ],
  'ex.akk.sus.add': [
    ['Welcher Bauplan gehört zu sus4?', ['1 4 5', '1 2 5', '1 3 4 5'], 0, 'Die Quarte ersetzt die Terz.'],
    ['Was unterscheidet add9 von sus2?', ['add9 behält die Terz (1 3 5 9), sus2 ersetzt sie (1 2 5)', 'Nichts', 'add9 hat eine Septime'], 0, 'add = hinzugefügt; sus = anstelle der Terz.'],
    ['Welche Töne hat C6?', ['C E G A', 'C E G B', 'C E G D'], 0, 'Dur-Dreiklang plus große Sexte.'],
    ['Welche Töne hat Am6?', ['A C E Fis', 'A C E F', 'A C E G'], 0, 'Moll-Dreiklang plus große Sexte (1 ♭3 5 6).'],
  ],
  'ex.akk.slash': [
    ['Was bedeutet C/E?', ['C-Dur mit E im Bass: 1. Umkehrung', 'C-Dur und E-Dur nacheinander', 'C-Dur mit hinzugefügtem E'], 0, 'Der Basston gehört zum Akkord.'],
    ['D/C: Was entsteht?', ['D7 mit der Septime im Bass (3. Umkehrung)', 'D-Dur in Grundstellung', 'C-Dur mit D'], 0, 'C ist die kleine Septime von D.'],
    ['F/G: Was für ein Klang?', ['Ein Dominant-sus-Klang (G9sus4), ohne Terz H', 'F-Dur in der 2. Umkehrung', 'G-Dur'], 0, 'Von G aus: F = ♭7, A = 9, C = 4.'],
  ],
  'ex.har.dur.stufen': [
    ['Welche Qualität hat die ii. Stufe in Dur?', ['Moll', 'Dur', 'Vermindert'], 0, 'Muster: Dur – Moll – Moll – Dur – Dur – Moll – vermindert.'],
    ['Welche Stufe ist in Dur vermindert?', ['vii°', 'iii', 'vi'], 0, 'In C-Dur: H – D – F.'],
    ['Welche Dreiklänge sind in G-Dur Dur?', ['G, C, D', 'G, Am, D', 'C, D, Em'], 0, 'I, IV und V sind Dur.'],
  ],
  'ex.har.dur.sept': [
    ['Welcher Septakkord steht auf der V. Stufe in Dur?', ['V7 (Dominantseptakkord)', 'Vmaj7', 'Vm7'], 0, 'In C-Dur: G7 = G H D F.'],
    ['Welche Stufen haben in Dur einen maj7-Akkord?', ['I und IV', 'I und V', 'ii und vi'], 0, 'Cmaj7 und Fmaj7 in C-Dur.'],
    ['Welcher Akkord steht in C-Dur auf der vii. Stufe?', ['Hø7 (halbvermindert, H D F A)', 'H°7 (H D F As)', 'Hm7'], 0, 'Leitereigen ist A, also kleine Septime: halbvermindert.'],
  ],
  'ex.har.moll.stufen': [
    ['Welche Qualität hat die v. Stufe im natürlichen Moll?', ['Moll', 'Dur', 'Vermindert'], 0, 'In a-Moll: E G H.'],
    ['Warum ist die Dominante in Moll meist Dur?', ['Die erhöhte 7. Stufe (harmonisches Moll) gibt ihr eine große Terz als Leitton', 'Weil Moll keine Dominante hat', 'Aus Gewohnheit, ohne Grund'], 0, 'E-Dur (E Gis H) führt mit Gis stärker nach A.'],
    ['Welche Stufen sind im natürlichen Moll Dur?', ['III, VI, VII', 'i, iv, v', 'I, IV, V'], 0, 'a-Moll: C, F und G sind Dur.'],
    ['Welche Qualität hat ii° in Moll?', ['Vermindert', 'Moll', 'Dur'], 0, 'a-Moll: H D F.'],
  ],
  'ex.har.funktion.tsd': [
    ['Welche Stufen gehören zur Tonikagruppe?', ['I, vi, iii', 'IV, ii', 'V, vii°'], 0, 'Sie teilen Töne mit dem Tonikadreiklang.'],
    ['Welche Funktion hat die ii. Stufe meist?', ['Subdominante (Prädominante)', 'Tonika', 'Dominante'], 0, 'ii führt wie IV zur Dominante.'],
    ['Was ist der Kern der Dominantwirkung?', ['Leitton und Tritonus im Dominantseptakkord', 'Die Quinte im Bass', 'Die Mollterz'], 0, 'In G7 löst sich der Tritonus H–F nach C–E auf.'],
  ],
  'ex.har.funktion.symbole': [
    ['Für welche Stufe steht Tp in Dur?', ['vi', 'ii', 'iii'], 0, 'Die Tonikaparallele liegt eine kleine Terz unter der Tonika: in C-Dur a-Moll.'],
    ['Für welche Stufe steht Sp?', ['ii', 'vi', 'IV'], 0, 'Subdominantparallele: in C-Dur d-Moll.'],
    ['Als was kann die iii. Stufe gedeutet werden?', ['Als Dp oder als Tg (Tonikagegenklang)', 'Nur als Subdominante', 'Als Doppeldominante'], 0, 'Gegenklang = große Terz über dem Hauptakkord.'],
    ['Wie deutet die Funktionstheorie vii°?', ['Als verkürzte Dominante (D7 ohne Grundton)', 'Als Tonikaparallele', 'Als Subdominante'], 0, 'H D F sind die oberen Töne von G7.'],
  ],
  'ex.kmp.kontur': [
    ['Eine Melodie steigt zu einem Höhepunkt und fällt dann zurück. Welcher Konturtyp?', ['Bogen', 'Welle', 'Fallend'], 0, 'Der Bogen ist eine der häufigsten Melodieformen.'],
    ['Eine Melodie pendelt mehrmals auf und ab. Welcher Konturtyp?', ['Welle', 'Bogen', 'Steigend'], 0, 'Mehrere kleinere Hoch- und Tiefpunkte.'],
    ['Was ist der Höhepunkt einer Phrase?', ['Der höchste Ton der Phrase, oft die Stelle größter Spannung', 'Der erste Ton', 'Der lauteste Akkord der Begleitung'], 0, 'Er wirkt am stärksten, wenn er nur einmal erreicht wird und nicht ganz am Anfang liegt, oft im zweiten Drittel oder kurz vor dem Ende.'],
  ],
  'ex.kmp.motiv': [
    ['Was ist ein Motiv?', ['Die kleinste wiedererkennbare Einheit aus Rhythmus und Intervallen', 'Eine ganze achttaktige Phrase', 'Die Begleitung eines Lieds'], 0, 'Eine ganze Phrase ist kein Motiv mehr.'],
    ['Woran erkennt man ein Motiv wieder, wenn es transponiert ist?', ['An gleichem Rhythmus und gleicher Intervallfolge', 'An gleichen Tonnamen', 'An der Tonart'], 0, 'Das Motiv bleibt erkennbar, auch auf anderer Tonhöhe.'],
    ['Wie lang ist ein Motiv typischerweise?', ['Wenige Töne, deutlich kürzer als eine Phrase', 'Acht Takte', 'Das ganze Stück'], 0, 'Aus Motiven wachsen Phrasen und Themen; eine ganze Phrase ist kein Motiv.'],
  ],
  'ex.ge.methode': [
    ['Was sind Epochenbegriffe wie „Barock"?', ['Nachträgliche Ordnungen, nicht Selbstbezeichnungen der Zeit', 'Namen, die die Komponisten selbst verwendeten', 'Genaue Jahreszahlen'], 0, 'Niemand komponierte im 17. Jahrhundert „Barockmusik".'],
    ['Was ist der Kanon in der Musikgeschichte?', ['Die Auswahl der Werke, die als bedeutend gelten; sie hat Grenzen und verändert sich', 'Ein festes, unveränderliches Verzeichnis', 'Nur die Form „Kanon"'], 0, 'Wer auswählt, prägt den Kanon; Gitarrenmusik, Volksmusik und Jazz standen lange am Rand.'],
    ['Welche Quellenarten gibt es?', ['Handschriften, Drucke, Aufnahmen', 'Nur Drucke', 'Nur Aufnahmen'], 0, 'Jede Quellenart erzählt anderes über die Musik und ihre Zeit.'],
  ],
};
