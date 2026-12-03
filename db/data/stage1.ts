// Übungen für alle Lernziele der Stufe I ohne bisherige Übung (IMPLEMENTATION_ROADMAP 2.9).
// Wissensfragen sind feste Fragen mit Begründung; Spiel- und Hörziele ohne verlässliche automatische
// Prüfung werden nach Rubrik selbst eingeschätzt (Rahmenwerk 2, 5.3).
import type { ExerciseSeed } from './exercises.ts';

type Q = [prompt: string, options: string[], answer: number, explanation: string];

const q = (objective: string, title: string, instructions: string): ExerciseSeed =>
  ({ id: 'ex.' + objective, objective, format: 'choice', generator: null, params: {}, title_de: title, instructions_de: instructions });
const gen = (objective: string, format: string, generator: string, params: Record<string, unknown>, title: string, instructions: string, extra: Partial<ExerciseSeed> = {}): ExerciseSeed =>
  ({ id: 'ex.' + objective, objective, format, generator, params, title_de: title, instructions_de: instructions, ...extra });
const self = (objective: string, rubric: string, title: string, instructions: string, format = 'self_rubric'): ExerciseSeed =>
  ({ id: 'ex.' + objective, objective, format, generator: null, params: {}, review: false, rubric, title_de: title, instructions_de: instructions });

export const STAGE1_EXERCISES: ExerciseSeed[] = [
  // M01 Schall, Tonhöhe, Obertöne, Klangfarbe, Dynamik, Tempo, Grundbegriffe
  q('grl.schall.definition', 'Was Schall ist', 'Beantworte die Fragen zu Schwingung, Frequenz und Amplitude.'),
  q('grl.schall.tonhoehe', 'Frequenz und Tonhöhe', 'Beantworte die Fragen zu Frequenz, Tonhöhe und Kammerton.'),
  q('grl.oktave.verhaeltnis', 'Oktave und Oktavlagen', 'Beantworte die Fragen zur Oktave und zu den Namen der Oktavlagen.'),
  gen('grl.oktave.hoeren', 'ear_identify', 'ear_octave_same', {}, 'Oktave hören', 'Entscheide, ob die beiden Töne denselben Namen in verschiedenen Oktaven haben.'),
  q('grl.oberton.reihe', 'Die Obertonreihe', 'Beantworte die Fragen zu den ersten acht Teiltönen.'),
  q('grl.oberton.gitarre', 'Flageoletts als Teiltöne', 'Ordne die natürlichen Flageoletts den Teiltönen zu.'),
  q('grl.oberton.stimmung', 'Reine und gleichstufige Stimmung', 'Beantworte die Fragen zur Stimmung der Gitarre.'),
  q('grl.klangfarbe.definition', 'Klangfarbe', 'Beantworte die Fragen zu Obertönen und Hüllkurve.'),
  self('grl.klangfarbe.gitarre', 'rub.klangfarbe', 'Anschlagsort hören', 'Spiele denselben Ton nacheinander am Steg, über dem Schallloch und am Halsende. Dann mit geschlossenen Augen: Lass dir den Ort von jemandem vorgeben oder nimm dich auf und höre die Aufnahme ohne Blick auf die Hand.'),
  q('grl.dynamik.stufen', 'Dynamikzeichen', 'Ordne die Dynamikbezeichnungen zu.'),
  self('grl.dynamik.spielen', 'rub.dynamik', 'Drei Lautstärken', 'Spiele einen Ton in p, mf und f, jeweils viermal. Nimm dich auf, wenn möglich.'),
  q('grl.tempo.bpm', 'Tempo in Schlägen pro Minute', 'Beantworte die Fragen zu Metronomangaben.'),
  q('grl.tempo.bezeichnungen', 'Italienische Tempobezeichnungen', 'Ordne die Tempobezeichnungen zu.'),
  q('grl.ausdruck.begriffe', 'Grundbegriffe der Musik', 'Ordne die Begriffe ihren Bedeutungen zu.'),
  self('grl.ausdruck.textur.hoeren', 'rub.textur', 'Texturen hören', 'Höre drei kurze Ausschnitte aus Musik, die du kennst (z. B. ein unbegleitetes Lied, ein Lied mit Gitarrenbegleitung, einen Kanon oder eine Fuge) und bestimme jeweils die Textur. Prüfe anschließend mit der Lektion.'),

  // M02 Notation
  q('not.system.aufbau', 'Das Notensystem', 'Beantworte die Fragen zu Linien, Zwischenräumen und Violinschlüssel.'),
  gen('not.hilfslinien.oben', 'staff_name', 'staff_note_name', { range: ['A5', 'B6'] }, 'Hilfslinien oben', 'Benenne Töne über dem System.', { time_target_ms: 4000 }),
  gen('not.namen.stamm', 'input_text', 'note_name_translate', { directions: ['de>intl', 'intl>de'], include: ['C', 'D', 'E', 'F', 'G', 'A', 'H', 'B'] }, 'Stammtöne und B/H', 'Übersetze die Tonnamen; achte auf H und B.'),
  q('not.vorzeichen.wirkung', 'Vorzeichen und ihre Wirkung', 'Beantworte die Fragen zu ♯, ♭, ♮, 𝄪 und 𝄫.'),
  gen('not.enharmonik.paare', 'choice', 'enharmonic_pair', {}, 'Enharmonische Paare', 'Wähle den Ton, der gleich klingt.'),
  q('not.enharmonik.kontext', 'Schreibweise im Zusammenhang', 'Beantworte die Fragen zur richtigen Schreibweise.'),
  gen('not.werte.dauer', 'choice', 'note_value_ratio', { dots: [0] }, 'Notenwerte im Verhältnis', 'Rechne Notenwerte ineinander um.'),
  gen('not.werte.lesen', 'choice', 'note_value_ratio', { dots: [0, 1] }, 'Notenwerte schnell erfassen', 'Rechne Notenwerte zügig ineinander um.', { time_target_ms: 5000 }),
  gen('not.punkt.dauer', 'choice', 'note_value_ratio', { dots: [1, 2] }, 'Punktierte Noten', 'Rechne punktierte und doppelt punktierte Werte um.'),
  q('not.haltebogen.bindebogen', 'Haltebogen und Bindebogen', 'Unterscheide die beiden Bögen.'),
  q('not.artikulation.zeichen', 'Artikulationszeichen', 'Ordne die Zeichen ihren Bedeutungen zu.'),
  self('not.artikulation.spielen', 'rub.artikulation', 'Staccato und Legato', 'Spiele eine kurze Tonfolge (z. B. C-Dur-Tonleiter, eine Oktave) einmal staccato und einmal legato.'),
  q('not.vortrag.lesen', 'Vortragsangaben lesen', 'Beantworte die Fragen zu Dynamik, Gabeln und Vortragsbezeichnungen.'),

  // M03 Rhythmus
  q('rhy.metrum.begriff', 'Metrum und Takt', 'Beantworte die Fragen zu schweren und leichten Zählzeiten.'),
  q('rhy.einfach.takt', 'Einfache Taktarten', 'Beantworte die Fragen zu 2/4, 3/4, 4/4 und alla breve.'),
  q('rhy.silben.takadimi', 'Takadimi-Silben', 'Ordne den Rhythmen ihre Silben zu.'),
  self('rhy.unterteilung.innere', 'rub.puls', 'Innere Unterteilung', 'Metronom auf ♩ = 60, Klick nur auf Zählzeit 1 (oder jeden vierten Klick zählen). Spiele Viertel und zähle innerlich Achtel, dann Sechzehntel.'),
  self('rhy.metronom.luecke', 'rub.puls', 'Metronom mit Lücken', 'Lass das Metronom zwei Takte klicken und zwei Takte schweigen (oder stelle es leise und dreh es zeitweise ab). Spiele weiter Viertel und prüfe beim Wiedereinsetzen, ob du noch im Takt bist.'),

  // M04 Instrument
  q('ins.anatomie.teile', 'Teile der Gitarre', 'Ordne die Bauteile ihren Aufgaben zu.'),
  q('ins.mensur.begriff', 'Mensur', 'Beantworte die Fragen zur schwingenden Saitenlänge.'),
  q('ins.bund.gleichstufig', 'Bundabstände', 'Beantworte die Fragen zur Lage der Bünde.'),
  self('ins.stimmen.stimmgeraet', 'rub.stimmen', 'Stimmen mit Stimmgerät', 'Stimme alle sechs Saiten mit einem Stimmgerät auf E A D G H E. Stimme jede Saite von unten an den Zielton heran.'),
  self('ins.stimmen.gehoer', 'rub.stimmen', 'Stimmen nach Gehör', 'Stimme relativ von der tiefen E-Saite aus: 5. Bund gegen die nächsthöhere Leersaite, zwischen G- und H-Saite der 4. Bund. Prüfe danach mit Flageoletts (5. gegen 7. Bund) oder mit dem Stimmgerät.'),
  q('ins.bauart.vergleich', 'Bauarten im Vergleich', 'Beantworte die Fragen zu Konzertgitarre und Steelstring.'),
  q('ins.e.tonabnehmer', 'Tonabnehmer der E-Gitarre', 'Beantworte die Fragen zu Single Coil, Humbucker und Reglern.'),

  // M05 Griffbrett
  q('gtr.stimmung.standard', 'Standardstimmung', 'Beantworte die Fragen zu Leersaiten und Saitennummern.'),
  q('gtr.stimmung.intervalle', 'Abstände der Leersaiten', 'Beantworte die Fragen zu den Intervallen zwischen den Saiten.'),
  q('gtr.halbton.bund', 'Bund und Halbton', 'Beantworte die Fragen zu Bünden, Halb- und Ganztönen.'),
  gen('gtr.chromatisch.reihe', 'input_text', 'chromatic_step', {}, 'Chromatische Reihe', 'Nenne den nächsten Halbton aufwärts (mit ♯) oder abwärts (mit ♭).', { time_target_ms: 3000 }),
  gen('gtr.ton.alleorte', 'fretboard_click', 'note_all_positions', { frets: [0, 12] }, 'Alle Stellen eines Tons', 'Markiere alle Stellen des Tons zwischen Bund 0 und 12.', { time_target_ms: 10000 }),
  self('gtr.ton.alleorte.spielen', 'rub.alleorte', 'Alle Stellen spielen', 'Wähle einen Ton und spiele alle seine Stellen von Bund 0 bis 12 der Reihe nach, ein Ton pro Schlag bei ♩ = 60, ohne anzuhalten.'),
  gen('gtr.unisono.positionen', 'fretboard_click', 'unison_positions', { frets: [0, 19] }, 'Gleicher Ton an mehreren Stellen', 'Markiere alle Stellen derselben klingenden Tonhöhe.'),
  q('gtr.notation.oktavierend', 'Oktavierende Notation', 'Beantworte die Fragen zur Notation der Gitarre.'),

  // M07, M08, M10 Theorie
  gen('int.groesse.zaehlen', 'choice', 'interval_size', {}, 'Intervallgröße zählen', 'Bestimme die Größe des Intervalls über die Stammtöne.'),
  q('int.qualitaet.regel', 'Intervallqualitäten', 'Beantworte die Fragen zu rein, groß, klein, übermäßig und vermindert.'),
  gen('int.konstruieren', 'input_text', 'interval_construct', {}, 'Intervalle schreiben', 'Schreibe den Ton, der im verlangten Abstand liegt; die Schreibweise zählt.', { time_target_ms: 8000 }),
  gen('skl.chromatisch', 'input_text', 'chromatic_step', {}, 'Chromatische Tonleiter', 'Nenne den nächsten Halbton; aufwärts mit ♯, abwärts mit ♭.'),
  self('skl.dur.spielen', 'rub.tonleiter', 'Dur-Tonleitern spielen', 'Spiele C-, G-, D-, A-, E- und F-Dur in der I. Lage auf- und abwärts, dann eine davon als verschiebbares Muster in einer höheren Lage. Metronom ♩ = 60, Achtel.'),
  gen('akk.drei.bestimmen', 'input_text', 'triad_identify', {}, 'Dreiklänge bestimmen', 'Bestimme Grundton und Typ des Dreiklangs und schreibe das Akkordsymbol.', { time_target_ms: 10000 }),
  gen('gtr.akkord.offen.moll', 'play_tempo_ladder', 'chord_change_drill', { chords: ['Am', 'Em', 'Dm', 'E7', 'A7', 'D7', 'G7', 'C7', 'H7'], pairs: 'all', beatsPerChord: 4, startBpm: 50, targetBpm: 80 },
    'Offene Moll- und Septakkorde wechseln', 'Wechsle zwischen den angegebenen Griffen im Viertelpuls; jeder Akkord klingt klar.', { review: false, rubric: 'rub.akkord.sauber' }),
  q('gtr.akkord.offen.analyse', 'Offene Griffe analysieren', 'Bestimme Grundton, Terz und Quinte in offenen Griffen.'),

  // M14 Gehör
  gen('gh.kontur', 'ear_dictation', 'ear_contour', { notes: [3, 5] }, 'Melodiekontur', 'Gib für jeden Schritt an, ob die Melodie steigt, fällt oder gleich bleibt.'),
  gen('gh.treffen.gitarre', 'ear_identify', 'ear_find_note', { frets: [0, 5] }, 'Gehörten Ton finden', 'Suche den Ton auf der Gitarre und markiere die Stelle.'),
  self('gh.treffen.singen', 'rub.singen', 'Ton nachsingen', 'Spiele einen Ton auf der Gitarre, singe ihn nach (Oktave nach Bedarf) und spiele ihn zur Kontrolle noch einmal. Zehn verschiedene Töne.'),
  gen('gh.oktave.gleich', 'ear_identify', 'ear_octave_same', {}, 'Gleicher Tonname, andere Oktave', 'Entscheide, ob die Töne denselben Namen haben.'),
  gen('gh.stufen.135', 'ear_identify', 'ear_scale_degree', { degrees: [1, 3, 5] }, 'Stufen 1, 3, 5 hören', 'Nach der Kadenz erklingt ein Ton; bestimme die Stufe.'),

  // M19, M21 Technik und Fingerstyle
  self('tech.haltung.sitzen', 'rub.haltung', 'Sitzhaltung', 'Setze dich in klassischer Haltung (Fußbank oder Gitarrenstütze) und in Folk-Haltung hin. Mach ein Foto oder ein kurzes Video und prüfe die Kriterien.'),
  self('tech.lh.grundstellung', 'rub.lh', 'Grundstellung der linken Hand', 'V. Lage, ein Finger pro Bund: Spiele auf jeder Saite die Bünde 5–8 mit den Fingern 1–4.'),
  self('tech.entspannung', 'rub.entspannung', 'Spannung bemerken und lösen', 'Spiele eine einfache Übung zwei Minuten lang und halte jede halbe Minute an: Schulter, Daumen, Handgelenk prüfen und lösen.'),
  gen('tech.plek.haltung', 'play_tempo_ladder', 'picking_drill', { pattern: 'alternate', subdivision: 'eighth', strings: [1, 2, 3], startBpm: 50, targetBpm: 90 },
    'Plektrum: Haltung und Wechselschlag', 'Halte das Plektrum zwischen Daumen und Zeigefinger; Ab- und Aufschlag auf einer Saite, gleich laut.', { review: false, rubric: 'rub.gleichmaessig' }),
  self('tech.finger.grund', 'rub.anschlag', 'Freier Anschlag mit i und m', 'Spiele auf der H-Saite i–m im Wechsel (Tirando), dann den Daumen auf den Basssaiten. Metronom ♩ = 60, Viertel, dann Achtel.'),
  self('tech.strum.muster', 'rub.strumming', 'Schlagmuster', 'Halte die Hand im Achtelpendel (ab auf den Zählzeiten, auf dazwischen) und spiele vier Muster: nur Abschläge auf den Vierteln; alle Achtel; ab – ab auf – auf ab auf; mit einer Synkope (Luftschlag auf 3).'),
  self('fs.hand.haltung', 'rub.rechte.hand', 'Rechte Hand im Fingerstyle', 'Lege p auf die A-Saite, i, m, a auf die Saiten 3, 2, 1. Spiele langsam p–i–m–a und beobachte die Hand.'),
  self('fs.anschlag.arten', 'rub.anschlag', 'Tirando und Apoyando', 'Spiele i–m, m–a und i–a im Wechsel, jeweils frei (Tirando) und angelegt (Apoyando), auf der H-Saite.'),

  // M22 Lesen und Tabulatur
  q('les.gitarre.zeichen', 'Zeichen der Gitarrennotation', 'Ordne die Zeichen ihren Bedeutungen zu.'),
  self('les.ilage.melodie', 'rub.blattspiel', 'Melodie in der I. Lage', 'Spiele eine einstimmige Melodie in C-Dur, G-Dur oder a-Moll (Viertel und Achtel) aus den Lektionsbeispielen oder einer Schule bei ♩ = 72 vom Blatt.'),
  gen('les.tab.lesen', 'input_text', 'tab_read', { frets: [0, 5] }, 'Tabulatur lesen', 'Bestimme den Ton aus Linie und Zahl der Tabulatur.', { time_target_ms: 5000 }),
  gen('les.tab.notation.uebertragen', 'fretboard_click', 'staff_to_fret', { frets: [0, 4] }, 'Noten in Tabulatur', 'Finde für die notierte Note Saite und Bund in der I. Lage.', { time_target_ms: 6000 }),

  // M24 Komposition
  self('kmp.melodie.grund', 'rub.melodie', 'Eine erste Melodie', 'Schreibe eine viertaktige Melodie aus der Dur-Tonleiter oder der Dur-Pentatonik. Halte sie in der Werkstatt oder im Journal fest.', 'workshop'),
];

export const STAGE1_RUBRICS: { id: string; title_de: string; criteria: string[] }[] = [
  { id: 'rub.klangfarbe', title_de: 'Klangfarbe nach Anschlagsort', criteria: ['Ich höre den Unterschied zwischen Steg und Halsende sicher.', 'Ich ordne auch die mittlere Position (Schallloch) richtig zu.', 'Ich kann den Unterschied in Worten beschreiben (heller/dunkler, härter/weicher).'] },
  { id: 'rub.dynamik', title_de: 'Drei Lautstärken', criteria: ['p, mf und f sind deutlich voneinander zu unterscheiden.', 'Innerhalb einer Stufe bleibt die Lautstärke gleich.', 'Auch im f klingt der Ton nicht scheppernd.'] },
  { id: 'rub.textur', title_de: 'Texturen erkennen', criteria: ['Ich habe für jeden Ausschnitt eine Textur bestimmt.', 'Ich kann begründen, woran ich sie erkannt habe (eine Stimme, Melodie mit Begleitung, mehrere selbstständige Stimmen).', 'Die Bestimmung stimmt mit der Lektion überein.'] },
  { id: 'rub.artikulation', title_de: 'Staccato und Legato', criteria: ['Staccato-Töne sind deutlich kürzer und durch Stille getrennt.', 'Legato-Töne schließen ohne Lücke aneinander an.', 'Das Abdämpfen erzeugt keine Nebengeräusche.'] },
  { id: 'rub.puls', title_de: 'Stabiler Puls', criteria: ['Nach jeder Lücke treffe ich den Klick wieder.', 'Das Tempo bleibt ohne Eilen oder Schleppen.', 'Ich zähle innerlich ohne die Lippen zu bewegen oder mitzuwippen, wenn ich es so will.'] },
  { id: 'rub.stimmen', title_de: 'Stimmen', criteria: ['Alle sechs Saiten stimmen (Stimmgerät zeigt mittig bzw. keine Schwebung).', 'Ich habe jeden Ton von unten angestimmt.', 'Ein Kontrollakkord (z. B. E-Dur) klingt sauber.'] },
  { id: 'rub.tonleiter', title_de: 'Tonleiter', criteria: ['Alle Töne richtig, auf- und abwärts.', 'Gleichmäßige Achtel zum Metronom.', 'Fingersatz nach Lage (ein Finger pro Bund), keine Pausen beim Saitenwechsel.'] },
  { id: 'rub.alleorte', title_de: 'Alle Stellen spielen', criteria: ['Alle Stellen von Bund 0 bis 12 gefunden.', 'Ein Ton pro Schlag, ohne Anhalten.', 'Keine falschen Töne.'] },
  { id: 'rub.singen', title_de: 'Nachsingen', criteria: ['Mindestens acht von zehn Tönen getroffen (Kontrolle mit der Gitarre).', 'Ich korrigiere hörbar, wenn ich daneben liege.', 'Die Stimme bleibt locker.'] },
  { id: 'rub.haltung', title_de: 'Haltung', criteria: ['Rücken aufrecht, Schultern locker und gleich hoch.', 'Gitarre liegt stabil, ohne dass die linke Hand sie halten muss.', 'Hals leicht ansteigend; das Griffbrett ist ohne Vorbeugen sichtbar.'] },
  { id: 'rub.lh', title_de: 'Linke Hand', criteria: ['Daumen hinter dem Hals, etwa gegenüber dem Mittelfinger.', 'Finger gewölbt, Greifen mit der Kuppe.', 'Ein Finger pro Bund, ohne dass die Hand verkrampft.'] },
  { id: 'rub.entspannung', title_de: 'Entspannung', criteria: ['Ich habe Spannung in Schulter, Daumen oder Handgelenk bemerkt.', 'Ich konnte sie lösen und weiterspielen.', 'Die Finger bleiben nah am Griffbrett.'] },
  { id: 'rub.anschlag', title_de: 'Anschlag', criteria: ['Wechselschlag ohne doppelt angeschlagene Finger.', 'Beide Finger gleich laut.', 'Bewegung aus dem Grundgelenk, Hand ruhig.'] },
  { id: 'rub.strumming', title_de: 'Schlagmuster', criteria: ['Die Hand pendelt durchgehend in Achteln, auch bei Luftschlägen.', 'Abschläge auf den Zählzeiten, Aufschläge dazwischen.', 'Alle vier Muster klingen gleichmäßig zum Metronom.'] },
  { id: 'rub.rechte.hand', title_de: 'Rechte Hand', criteria: ['Handgelenk locker, leicht gewölbt.', 'Daumen spielt vor den Fingern (links von i).', 'Die Finger bewegen sich aus dem Grundgelenk, nicht aus dem Arm.'] },
  { id: 'rub.blattspiel', title_de: 'Vom Blatt spielen', criteria: ['Ohne anzuhalten durchgespielt.', 'Höchstens zwei falsche Töne.', 'Rhythmus und Tempo gehalten.'] },
  { id: 'rub.melodie', title_de: 'Melodie', criteria: ['Vier Takte, überwiegend Schritte.', 'Nach größeren Sprüngen geht es in Gegenrichtung weiter.', 'Die Melodie endet auf dem Grundton oder klingt bewusst offen.', 'Notiert (Noten, Tab oder Tonnamen mit Rhythmus).'] },
];

const L = 'Lautstärke';
export const STAGE1_QUESTIONS: Record<string, Q[]> = {
  'ex.grl.schall.definition': [
    ['Was ist Schall physikalisch?', ['Eine Druckschwingung: Die Luft wird abwechselnd verdichtet und verdünnt', 'Ein Strom von Luftteilchen von der Quelle bis zum Ohr', 'Eine elektromagnetische Welle wie Licht'], 0, 'Die Luftteilchen schwingen um ihre Ruhelage; weitergegeben wird die Druckänderung, nicht die Luft selbst.'],
    ['Was gibt die Frequenz an?', ['Die Zahl der Schwingungen pro Sekunde (Hertz)', 'Die Stärke der Druckschwankung', 'Wie lange ein Ton klingt'], 0, '1 Hz = eine Schwingung pro Sekunde. Die Stärke der Schwankung ist die Amplitude.'],
    ['Was bestimmt die Amplitude vor allem?', [L, 'Tonhöhe', 'Tonname'], 0, 'Größere Amplitude bedeutet größere Druckschwankung und damit einen lauteren Ton; die Tonhöhe hängt an der Frequenz.'],
  ],
  'ex.grl.schall.tonhoehe': [
    ['Ein Ton schwingt doppelt so schnell wie ein anderer. Wie klingt er?', ['Eine Oktave höher', 'Doppelt so laut', 'Eine Quinte höher'], 0, 'Frequenzverdopplung entspricht der Oktave (2:1). Die Quinte hat das Verhältnis 3:2.'],
    ['Welche Frequenz hat der Kammerton a¹ (A4)?', ['440 Hz', '220 Hz', '261,6 Hz'], 0, 'a¹ = 440 Hz ist der übliche Bezugston (ISO 16). 220 Hz ist a (A3), 261,6 Hz etwa c¹.'],
    ['Wie verändert sich die wahrgenommene Tonhöhe mit steigender Frequenz?', ['Sie steigt', 'Sie sinkt', 'Sie bleibt gleich; nur die Lautstärke ändert sich'], 0, 'Höhere Frequenz wird als höherer Ton gehört.'],
  ],
  'ex.grl.oktave.verhaeltnis': [
    ['A3 schwingt mit 220 Hz. Welche Frequenz hat A4?', ['440 Hz', '330 Hz', '880 Hz'], 0, 'Eine Oktave höher heißt doppelte Frequenz: 2 × 220 = 440 Hz. 880 Hz wäre A5.'],
    ['Wie heißt das eingestrichene c (c¹) in wissenschaftlicher Schreibweise?', ['C4', 'C3', 'C5'], 0, 'Wissenschaftlich beginnt jede Oktave bei C; c¹ (das „mittlere C") ist C4.'],
    ['Welchem Bereich entspricht die kleine Oktave (c bis h)?', ['C3 bis B3 (H3)', 'C2 bis B2 (H2)', 'C4 bis B4 (H4)'], 0, 'Große Oktave C–H = C2–B2, kleine Oktave c–h = C3–B3, eingestrichene c¹–h¹ = C4–B4.'],
  ],
  'ex.grl.oberton.reihe': [
    ['Welcher Teilton liegt eine Oktave und eine Quinte über dem Grundton?', ['Der 3.', 'Der 2.', 'Der 5.'], 0, 'Teiltöne: 1 Grundton, 2 Oktave, 3 Oktave + Quinte, 4 Doppeloktave, 5 große Terz darüber.'],
    ['Grundton C2. Welcher Ton ist der 5. Teilton?', ['E4', 'G3', 'B♭4'], 0, 'C2 – C3 – G3 – C4 – E4 – G4 – (B♭4) – C5: der 5. Teilton ist E4, die große Terz zwei Oktaven höher.'],
    ['Welcher Teilton ist die „natürliche" kleine Septime, die tiefer klingt als die gleichstufige?', ['Der 7.', 'Der 6.', 'Der 8.'], 0, 'Der 7. Teilton liegt rund 31 Cent unter der gleichstufigen kleinen Septime.'],
  ],
  'ex.grl.oberton.gitarre': [
    ['Das Flageolett am 12. Bund teilt die Saite in zwei Hälften. Welcher Teilton erklingt?', ['Der 2. (Oktave)', 'Der 3.', 'Der 4.'], 0, 'Die Saite schwingt in zwei Abschnitten: doppelte Frequenz, eine Oktave über der Leersaite.'],
    ['Welcher Teilton erklingt beim Flageolett am 7. Bund?', ['Der 3. (Oktave + Quinte)', 'Der 2. (Oktave)', 'Der 4. (Doppeloktave)'], 0, 'Am 7. Bund liegt ein Drittel der Saitenlänge; die Saite schwingt in drei Abschnitten.'],
    ['Welcher Teilton erklingt beim Flageolett am 5. Bund?', ['Der 4. (Doppeloktave)', 'Der 3.', 'Der 5.'], 0, 'Am 5. Bund liegt ein Viertel der Saitenlänge: vierfache Frequenz, zwei Oktaven über der Leersaite.'],
  ],
  'ex.grl.oberton.stimmung': [
    ['Was kennzeichnet die gleichstufige Stimmung?', ['Die Oktave ist in zwölf gleich große Halbtöne geteilt', 'Alle Terzen sind rein (5:4)', 'Jede Tonart hat ihre eigenen Abstände'], 0, 'Jeder Halbton hat das Frequenzverhältnis 2^(1/12); dadurch klingen alle Tonarten gleich gut, aber nur die Oktaven sind ganz rein.'],
    ['Warum sind die Bünde der Gitarre gleichstufig gesetzt?', ['Ein Bund gilt für alle Saiten und Tonarten zugleich; reine Stimmung bräuchte je Tonart andere Abstände', 'Weil reine Intervalle auf Saiteninstrumenten nicht klingen', 'Weil gleichstufige Bünde leichter zu greifen sind'], 0, 'Feste Bünde können nicht je nach Tonart verschoben werden; der gleichstufige Kompromiss passt überall.'],
    ['Wie verhält sich die gleichstufige große Terz zur reinen (5:4)?', ['Sie ist etwas höher (rund 14 Cent)', 'Sie ist genau gleich', 'Sie ist etwas tiefer'], 0, 'Gleichstufig 400 Cent, rein etwa 386 Cent.'],
  ],
  'ex.grl.klangfarbe.definition': [
    ['Gitarre und Klavier spielen denselben Ton gleich laut. Was unterscheidet sie?', ['Die Klangfarbe: Obertonspektrum und Hüllkurve', 'Die Frequenz', 'Die Amplitude'], 0, 'Gleiche Tonhöhe und Lautstärke, aber andere Mischung der Teiltöne und anderer zeitlicher Verlauf.'],
    ['Was bezeichnet „Attack"?', ['Den Einschwingvorgang am Tonbeginn', 'Das Ausklingen', 'Die Lautstärke des ganzen Tons'], 0, 'Attack ist der Anstieg zu Beginn; Decay das Abfallen danach.'],
    ['Wie klingt ein Anschlag nahe am Steg im Vergleich zum Anschlag über dem Schallloch?', ['Heller, mit mehr hohen Teiltönen', 'Dunkler und weicher', 'Tiefer'], 0, 'Nahe am Saitenende werden mehr hohe Teiltöne angeregt; die Tonhöhe ändert sich nicht.'],
  ],
  'ex.grl.dynamik.stufen': [
    ['Welche Reihenfolge geht von leise nach laut?', ['pp – p – mp – mf – f – ff', 'p – pp – mf – mp – f – ff', 'pp – mp – p – f – mf – ff'], 0, 'pianissimo, piano, mezzopiano, mezzoforte, forte, fortissimo.'],
    ['Was bedeutet decrescendo (oder diminuendo)?', ['Allmählich leiser werden', 'Allmählich lauter werden', 'Allmählich langsamer werden'], 0, 'Das Gegenteil ist crescendo; langsamer werden heißt ritardando.'],
    ['Was bedeutet fp?', ['Laut ansetzen, sofort leise weiter (forte-piano)', 'Sehr laut (fortissimo)', 'Von leise nach laut'], 0, 'Der Ton beginnt forte und fällt sofort auf piano.'],
    ['Was bedeutet sfz (sforzato)?', ['Ein plötzlich stark betonter Ton', 'Sehr leise', 'Gebunden spielen'], 0, 'Sforzato hebt einen einzelnen Ton oder Akkord kräftig hervor.'],
  ],
  'ex.grl.tempo.bpm': [
    ['♩ = 60: Wie viele Viertel erklingen pro Sekunde?', ['Eine', 'Zwei', 'Eine halbe'], 0, '60 Schläge pro Minute = ein Schlag pro Sekunde.'],
    ['♩ = 120: Wie lange dauert eine Viertel?', ['0,5 Sekunden', '1 Sekunde', '2 Sekunden'], 0, '60 s : 120 = 0,5 s.'],
    ['Was bedeutet die Angabe ♩ = 80?', ['80 Viertel pro Minute', '80 Takte pro Minute', '80 Achtel pro Minute'], 0, 'Die Metronomzahl gibt die Schläge des angegebenen Notenwerts pro Minute an.'],
  ],
  'ex.grl.tempo.bezeichnungen': [
    ['Welche Folge geht von langsam nach schnell?', ['Largo – Adagio – Andante – Moderato – Allegro – Presto', 'Adagio – Largo – Allegro – Andante – Presto – Moderato', 'Andante – Largo – Moderato – Adagio – Presto – Allegro'], 0, 'Largo (breit), Adagio (langsam), Andante (gehend), Moderato (mäßig), Allegro (schnell), Presto (sehr schnell).'],
    ['Was bedeutet ritardando (rit.)?', ['Allmählich langsamer', 'Allmählich schneller', 'Frei im Tempo'], 0, 'Das Gegenteil ist accelerando.'],
    ['Was bedeutet accelerando (accel.)?', ['Allmählich schneller', 'Allmählich langsamer', 'Plötzlich leise'], 0, 'Lat./ital. „beschleunigend".'],
    ['Was bedeutet a tempo?', ['Zurück zum vorherigen Tempo', 'So schnell wie möglich', 'Ohne festes Tempo'], 0, 'Steht meist nach einem ritardando oder accelerando.'],
    ['Was bedeutet rubato?', ['Freie, ausdrucksvolle Gestaltung des Tempos', 'Strikt im Metronomtempo', 'Sehr kurz und abgesetzt'], 0, 'Tempo rubato: Das Tempo wird nachgebend und drängend gestaltet.'],
  ],
  'ex.grl.ausdruck.begriffe': [
    ['Was ist eine monophone Textur?', ['Eine einzelne Melodielinie ohne Begleitung', 'Eine Melodie mit Akkordbegleitung', 'Mehrere selbstständige Stimmen'], 0, 'Beispiel: ein unbegleitetes Lied oder gregorianischer Choral.'],
    ['Was ist eine homophone Textur?', ['Eine führende Melodie mit begleitenden Akkorden', 'Mehrere gleichberechtigte, selbstständige Stimmen', 'Eine einzelne Stimme'], 0, 'Typisch: Lied mit Gitarrenbegleitung.'],
    ['Was ist eine polyphone Textur?', ['Mehrere selbstständige Stimmen zugleich', 'Eine Melodie mit Begleitung', 'Eine Stimme in mehreren Oktaven'], 0, 'Beispiel: Kanon, Fuge.'],
    ['Was bezeichnet das Metrum?', ['Die regelmäßige Ordnung betonter und unbetonter Zählzeiten', 'Den Verlauf der Tonhöhen', 'Die Lautstärke'], 0, 'Der Rhythmus ist die Folge der Dauern; das Metrum ist das Raster darunter.'],
    ['Was ist eine Phrase?', ['Ein musikalischer Sinnabschnitt, vergleichbar einem Satz', 'Ein einzelner Takt', 'Ein Akkord'], 0, 'Phrasen sind oft 2, 4 oder 8 Takte lang und enden mit einem Ruhepunkt.'],
  ],
  'ex.not.system.aufbau': [
    ['Wie ist das Notensystem aufgebaut?', ['Fünf Linien und vier Zwischenräume', 'Vier Linien und fünf Zwischenräume', 'Sechs Linien und fünf Zwischenräume'], 0, 'Sechs Linien hat die Gitarrentabulatur, nicht das Notensystem.'],
    ['In welche Richtung werden Linien und Zwischenräume gezählt?', ['Von unten nach oben', 'Von oben nach unten', 'Von der Mitte aus'], 0, 'Die unterste Linie ist die 1. Linie.'],
    ['Welchen Ton legt der Violinschlüssel fest?', ['g¹ auf der 2. Linie', 'c¹ auf der 3. Linie', 'f auf der 4. Linie'], 0, 'Der Violinschlüssel ist ein G-Schlüssel; seine Spirale umschließt die 2. Linie.'],
  ],
  'ex.not.vorzeichen.wirkung': [
    ['Was bewirkt ein Kreuz (♯)?', ['Es erhöht den Ton um einen Halbton', 'Es erniedrigt um einen Halbton', 'Es erhöht um einen Ganzton'], 0, 'Aus C wird Cis, aus E wird Eis (klingt wie F).'],
    ['Was bewirkt ein Doppel-B (𝄫)?', ['Es erniedrigt um zwei Halbtöne', 'Es erniedrigt um einen Halbton', 'Es hebt alle Vorzeichen auf'], 0, 'Aus H wird Heses, das klingt wie A.'],
    ['Wie lange gilt ein Versetzungszeichen vor einer Note?', ['Bis zum Taktende, für diese Tonhöhe', 'Nur für diese eine Note', 'Bis zum Ende des Stücks'], 0, 'Im nächsten Takt gilt wieder die Vorzeichnung; ein Haltebogen über den Taktstrich führt das Zeichen weiter.'],
    ['Was bewirkt das Auflösungszeichen (♮)?', ['Es hebt ein Vorzeichen auf; der Stammton gilt', 'Es erhöht um einen Halbton', 'Es verlängert die Note'], 0, 'Nach Fis im selben Takt macht ♮ wieder F daraus.'],
  ],
  'ex.not.enharmonik.kontext': [
    ['Welcher Ton ist der Leitton (7. Stufe) in G-Dur?', ['Fis', 'Ges', 'F'], 0, 'G A H C D E Fis G: Jeder Stammton kommt einmal vor, deshalb Fis, nicht Ges.'],
    ['Warum schreibt man in G-Dur Fis und nicht Ges, obwohl beide gleich klingen?', ['In einer Tonleiter kommt jeder Buchstabe genau einmal vor', 'Ges klingt etwas tiefer', 'Aus Gewohnheit; beide wären gleich richtig'], 0, 'Mit Ges stünden G und Ges nebeneinander, F fehlte; die Stufen wären nicht mehr lesbar.'],
    ['Welcher Ton ist die große Terz über D?', ['Fis', 'Ges', 'F'], 0, 'Terz = drei Stammtöne (D E F); große Terz = 4 Halbtöne, also Fis.'],
  ],
  'ex.not.haltebogen.bindebogen': [
    ['Was bewirkt ein Haltebogen?', ['Er verbindet zwei gleiche Töne; die Dauern werden addiert, nicht neu angeschlagen', 'Er verbindet verschiedene Töne zu einer Phrase', 'Er verkürzt die Note'], 0, 'Haltebögen stehen zwischen Noten gleicher Tonhöhe.'],
    ['Was bedeutet ein Bogen über verschiedenen Tonhöhen auf der Gitarre oft?', ['Legato, häufig als Hammer-on oder Pull-off ausgeführt', 'Die Töne werden gleichzeitig gespielt', 'Die Töne werden abgedämpft'], 0, 'Der Bindebogen (Legatobogen) verlangt gebundenes Spiel; nur der erste Ton wird angeschlagen, wenn es Hammer-on/Pull-off ist.'],
    ['Zwei Viertel e¹, durch einen Bogen verbunden: Wie oft schlägst du an?', ['Einmal; der Ton klingt eine Halbe lang', 'Zweimal', 'Gar nicht'], 0, 'Gleiche Tonhöhe → Haltebogen → ein Anschlag.'],
  ],
  'ex.not.artikulation.zeichen': [
    ['Was bedeutet ein Punkt über oder unter der Note?', ['Staccato: kurz, abgesetzt', 'Die Note um die Hälfte verlängern', 'Betonung'], 0, 'Der Punkt neben der Note verlängert; der Punkt über/unter ihr verkürzt (Staccato).'],
    ['Was bedeutet ein waagerechter Strich über der Note (Tenuto)?', ['Den vollen Wert aushalten, leicht gewichtet', 'Sehr kurz', 'Lauter werden'], 0, 'Tenuto = gehalten.'],
    ['Was bedeutet die Fermate (𝄐)?', ['Den Ton oder die Pause länger aushalten, nach Ermessen', 'Wiederholen', 'Ein Oktave höher spielen'], 0, 'Die Dauer der Fermate legt die Spielerin oder der Spieler fest.'],
    ['Was bedeutet das Zeichen > über einer Note?', ['Akzent: betont', 'Leiser werden', 'Staccato'], 0, 'Der Akzent hebt den Ton hervor; ^ (Marcato) noch stärker.'],
  ],
  'ex.not.vortrag.lesen': [
    ['Was bedeutet eine sich öffnende Gabel (<) unter dem System?', ['crescendo: lauter werden', 'decrescendo: leiser werden', 'accelerando'], 0, 'Die sich schließende Gabel (>) bedeutet decrescendo.'],
    ['Wo stehen Dynamikzeichen üblicherweise?', ['Unter dem System', 'Über dem System', 'Im Notenschlüssel'], 0, 'Tempoangaben stehen über dem System, meist am Anfang; Dynamik darunter.'],
    ['Was bedeutet dolce?', ['Sanft, lieblich', 'Schnell', 'Kräftig'], 0, 'Eine Vortragsbezeichnung für den Charakter.'],
  ],
  'ex.rhy.metrum.begriff': [
    ['Welche Zählzeiten sind im 4/4-Takt schwer?', ['1 (schwer) und 3 (halbschwer)', '2 und 4', 'Alle gleich'], 0, '1 ist die Hauptbetonung, 3 die Nebenbetonung; 2 und 4 sind leicht.'],
    ['Welche Zählzeit ist im 3/4-Takt betont?', ['Die 1', 'Die 2', 'Die 3'], 0, 'schwer – leicht – leicht.'],
    ['Was ist ein Takt?', ['Eine Gruppe von Zählzeiten mit wiederkehrendem Betonungsmuster', 'Eine beliebige Anzahl von Noten', 'Ein Abschnitt zwischen zwei Phrasen'], 0, 'Der Taktstrich steht vor der betonten 1.'],
  ],
  'ex.rhy.einfach.takt': [
    ['Was bedeutet die Taktangabe 3/4?', ['Drei Viertel pro Takt', 'Drei Takte zu je vier Schlägen', 'Vier Viertel, davon drei betont'], 0, 'Oberste Zahl: Anzahl der Zählzeiten; untere: Notenwert der Zählzeit.'],
    ['Welche Taktart bezeichnet das Zeichen C?', ['4/4', '2/2', '3/4'], 0, 'C steht für 4/4; ₵ (durchgestrichen) für alla breve 2/2.'],
    ['Was bedeutet alla breve (₵, 2/2)?', ['Zwei Halbe pro Takt; gezählt wird in Halben', 'Zwei Viertel pro Takt', 'Vier Viertel, schneller gespielt'], 0, 'Gleicher Inhalt wie 4/4, aber zwei Schläge pro Takt.'],
    ['Wie viele Achtel passen in einen 2/4-Takt?', ['Vier', 'Zwei', 'Acht'], 0, 'Zwei Viertel = vier Achtel.'],
  ],
  'ex.rhy.silben.takadimi': [
    ['Vier Sechzehntel auf einem Schlag: Welche Silben?', ['ta-ka-di-mi', 'ta-di', 'ta'], 0, 'Takadimi: ta = Schlag, di = Mitte, ka und mi = Sechzehntel dazwischen.'],
    ['Zwei Achtel auf einem Schlag?', ['ta-di', 'ta-ka', 'ta-mi'], 0, 'Die zweite Achtel fällt auf die Mitte des Schlags: di.'],
    ['Eine Achtel und zwei Sechzehntel?', ['ta – di-mi', 'ta-ka-di', 'ta-ka – di'], 0, 'Achtel auf ta, Sechzehntel auf di und mi.'],
    ['Zwei Sechzehntel und eine Achtel?', ['ta-ka-di', 'ta – di-mi', 'ta-di-mi'], 0, 'Sechzehntel auf ta und ka, die Achtel auf di.'],
  ],
  'ex.ins.anatomie.teile': [
    ['Wozu dienen die Mechaniken am Kopf?', ['Zum Stimmen der Saiten', 'Zum Befestigen des Halses', 'Zur Lautstärkeregelung'], 0, 'Sie spannen die Saiten und verändern so die Tonhöhe.'],
    ['Was ist der Sattel?', ['Die Kante zwischen Kopf und Griffbrett, über die die Saiten laufen', 'Die Auflage am Steg', 'Das Holz der Decke'], 0, 'Sattel und Stegeinlage begrenzen die schwingende Saitenlänge.'],
    ['Wozu dient der Halsstab (bei Stahlsaiten- und E-Gitarren)?', ['Zur Einstellung der Halskrümmung', 'Zum Stimmen', 'Als Tonabnehmer'], 0, 'Er wirkt dem Saitenzug entgegen; Konzertgitarren haben oft keinen einstellbaren Stab.'],
    ['Was ist die Stegeinlage?', ['Die Auflage der Saiten am Steg', 'Der Gurtpin', 'Ein Bundstäbchen'], 0, 'Sie überträgt die Schwingung auf die Decke.'],
  ],
  'ex.ins.mensur.begriff': [
    ['Was ist die Mensur?', ['Die schwingende Saitenlänge zwischen Sattel und Stegeinlage', 'Die Länge des Halses', 'Die Breite des Griffbretts'], 0, 'Sie bestimmt Bundabstände und Saitenspannung.'],
    ['Wo liegt der 12. Bund?', ['Bei der halben Mensur', 'Bei einem Drittel', 'Bei zwei Dritteln'], 0, 'Halbe Länge = doppelte Frequenz = Oktave.'],
    ['Welche Mensur ist bei klassischen Gitarren typisch?', ['Etwa 650 mm', 'Etwa 500 mm', 'Etwa 750 mm'], 0, 'Steelstring- und E-Gitarren liegen meist zwischen etwa 628 und 648 mm.'],
  ],
  'ex.ins.bund.gleichstufig': [
    ['Welches Frequenzverhältnis hat ein gleichstufiger Halbton?', ['2^(1/12) ≈ 1,0595', '16/15 genau', '3/2'], 0, '12 Halbtöne ergeben genau die Oktave: (2^(1/12))^12 = 2. 16/15 ist ein reiner Halbton, 3/2 die Quinte.'],
    ['Warum werden die Bundabstände zum Korpus hin kleiner?', ['Jeder Bund verkürzt die verbleibende Saite um denselben Anteil', 'Damit man dort schneller spielen kann', 'Weil die Saiten dort dünner sind'], 0, 'Gleiches Verhältnis je Halbton bedeutet gleichen Anteil der jeweils noch schwingenden Länge, also immer kürzere Abstände.'],
    ['Um welchen Faktor verkürzt jeder Bund die schwingende Länge?', ['Auf etwa 0,944 (1 / 2^(1/12))', 'Um jeweils 1 cm', 'Um 1/12 der Mensur'], 0, 'Daraus folgt: Bund 12 = halbe Länge.'],
  ],
  'ex.ins.bauart.vergleich': [
    ['Welche Saiten erzeugen mehr Zug auf dem Instrument?', ['Stahlsaiten', 'Nylonsaiten', 'Beide gleich viel'], 0, 'Deshalb brauchen Stahlsaitengitarren einen Halsstab und eine stärkere Konstruktion.'],
    ['Welche Bebalkung ist für Konzertgitarren typisch, welche für Steelstrings?', ['Konzertgitarre Fächer, Steelstring X', 'Konzertgitarre X, Steelstring Fächer', 'Beide Fächer'], 0, 'Fächerbebalkung (Torres) für Nylon, X-Bebalkung (C. F. Martin) für Stahl.'],
    ['Wie unterscheidet sich die Halsbreite am Sattel?', ['Konzertgitarre breiter (etwa 52 mm), Steelstring schmaler (etwa 43 mm)', 'Gleich breit', 'Steelstring breiter'], 0, 'Der breitere Hals erleichtert das Fingerpicking und das Greifen in klassischer Haltung.'],
  ],
  'ex.ins.e.tonabnehmer': [
    ['Was ist ein Humbucker?', ['Zwei gegenläufig gewickelte Spulen; Brummen wird unterdrückt', 'Eine einzelne Spule', 'Ein Piezo unter der Stegeinlage'], 0, 'Der Name kommt von „hum bucking", Brummen auslöschen.'],
    ['Wie klingt ein Single Coil typischerweise?', ['Heller, aber anfällig für Brummen', 'Dunkler und brummfrei', 'Genau wie ein Humbucker'], 0, 'Eine Spule nimmt auch Störfelder auf.'],
    ['Was macht der Ton-Regler?', ['Er senkt die Höhen ab', 'Er ändert die Tonhöhe', 'Er schaltet zwischen Tonabnehmern um'], 0, 'Er wirkt als einfacher Tiefpass.'],
  ],
  'ex.gtr.stimmung.standard': [
    ['Wie heißen die Leersaiten von tief nach hoch?', ['E A D G H E', 'E A D G C E', 'D A D G H E'], 0, 'International E A D G B E. D A D G H E ist die Stimmung „Drop D".'],
    ['Welche Saite ist die 6. Saite?', ['Die tiefe E-Saite', 'Die hohe E-Saite', 'Die A-Saite'], 0, 'Gezählt wird von der hohen E-Saite (1) zur tiefen (6).'],
    ['In welcher Höhe klingt die tiefe E-Saite?', ['E2', 'E3', 'E4'], 0, 'Tiefe E-Saite E2 (etwa 82 Hz), hohe E-Saite E4 (etwa 330 Hz).'],
  ],
  'ex.gtr.stimmung.intervalle': [
    ['Welches Intervall liegt zwischen G- und H-Saite?', ['Große Terz', 'Quarte', 'Kleine Terz'], 0, 'Alle anderen Nachbarsaiten liegen eine Quarte auseinander.'],
    ['Welches Intervall liegt zwischen A- und D-Saite?', ['Quarte', 'Quinte', 'Große Terz'], 0, 'A–H–C–D: vier Stammtöne, 5 Halbtöne.'],
    ['Beim Stimmen nach dem 5. Bund gibt es eine Ausnahme. Welche?', ['Die G-Saite wird am 4. Bund gegriffen, um die H-Saite zu stimmen', 'Die A-Saite wird am 7. Bund gegriffen', 'Die hohe E-Saite wird am 4. Bund gegriffen'], 0, 'Wegen der großen Terz zwischen G und H.'],
  ],
  'ex.gtr.halbton.bund': [
    ['Wie groß ist der Abstand von einem Bund zum nächsten?', ['Ein Halbton', 'Ein Ganzton', 'Eine kleine Terz'], 0, 'Zwölf Bünde = zwölf Halbtöne = eine Oktave.'],
    ['Wie viele Bünde entsprechen einem Ganzton?', ['Zwei', 'Einer', 'Drei'], 0, 'Ganzton = zwei Halbtöne.'],
    ['Welcher Ton liegt auf der A-Saite im 2. Bund?', ['H', 'B', 'C'], 0, 'A → B (1. Bund) → H (2. Bund).'],
  ],
  'ex.gtr.notation.oktavierend': [
    ['Wie klingt Gitarrenmusik im Verhältnis zur Notation?', ['Eine Oktave tiefer als notiert', 'Wie notiert', 'Eine Oktave höher'], 0, 'So bleibt der Tonumfang der Gitarre im Violinschlüssel lesbar.'],
    ['Woran erkennt man den oktavierenden Violinschlüssel?', ['An der kleinen 8 unter dem Schlüssel', 'An einer 8 über dem Schlüssel', 'An der Taktangabe'], 0, 'Oft wird die 8 weggelassen; gemeint ist trotzdem die tiefere Oktave.'],
    ['Notiert ist e² (E5). Was erklingt auf der Gitarre?', ['E4, die hohe E-Saite leer', 'E5', 'E3'], 0, 'Eine Oktave tiefer: E4.'],
  ],
  'ex.int.qualitaet.regel': [
    ['Welche Intervalle heißen „rein"?', ['Prime, Quarte, Quinte, Oktave', 'Sekunde, Terz, Sexte, Septime', 'Terz und Sexte'], 0, 'Reine Intervalle gibt es nur als rein, vermindert oder übermäßig; die anderen als groß oder klein.'],
    ['Eine kleine Terz wird um einen Halbton verkleinert. Wie heißt sie?', ['Verminderte Terz', 'Kleine Sekunde', 'Reine Terz'], 0, 'Die Größe (Terz) bleibt, weil die Notennamen gleich bleiben; nur die Art ändert sich.'],
    ['Eine reine Quarte wird um einen Halbton vergrößert. Wie heißt sie?', ['Übermäßige Quarte', 'Große Quarte', 'Reine Quinte'], 0, 'Reine Intervalle werden übermäßig, nicht groß.'],
    ['Eine große Sexte wird um einen Halbton vergrößert. Wie heißt sie?', ['Übermäßige Sexte', 'Kleine Septime', 'Reine Sexte'], 0, 'groß → übermäßig; klein → vermindert.'],
  ],
  'ex.gtr.akkord.offen.analyse': [
    ['Offener C-Dur-Griff (x32010): Welche Töne kommen doppelt vor?', ['C und E', 'G und C', 'E und G'], 0, 'Von unten: C (A-Saite 3) – E (D-Saite 2) – G (leer) – C (H-Saite 1) – E (leer).'],
    ['Offener E-Dur-Griff (022100): Welcher Ton kommt am häufigsten vor?', ['E (dreimal)', 'H', 'Gis'], 0, 'E – H – E – Gis – H – E.'],
    ['Offener a-Moll-Griff (x02210): Auf welcher Saite liegt die Terz C?', ['H-Saite, 1. Bund', 'G-Saite, 2. Bund', 'D-Saite, 2. Bund'], 0, 'A – E – A – C – E: die Terz liegt nur einmal vor, auf der H-Saite.'],
    ['Offener G-Dur-Griff (320003): Welcher Ton ist die Terz?', ['H', 'D', 'Fis'], 0, 'G – H – D – G – H – G: H ist die große Terz über G.'],
    ['Offener D-Dur-Griff (xx0232): Wo liegt der Grundton?', ['D-Saite leer und H-Saite 3. Bund', 'G-Saite 2. Bund', 'Hohe E-Saite 2. Bund'], 0, 'D – A – D – Fis: Grundton auf der D-Saite und der H-Saite, Quinte A auf der G-Saite, Terz Fis oben.'],
  ],
  'ex.les.gitarre.zeichen': [
    ['Was bedeuten die Ziffern 1–4 neben Noten?', ['Finger der linken Hand: 1 Zeige-, 2 Mittel-, 3 Ring-, 4 kleiner Finger', 'Saitennummern', 'Bünde'], 0, '0 bedeutet leere Saite.'],
    ['Wofür stehen p, i, m, a?', ['Finger der rechten Hand: Daumen, Zeige-, Mittel-, Ringfinger', 'Dynamik', 'Lagen'], 0, 'Aus dem Spanischen: pulgar, índice, medio, anular.'],
    ['Was bedeutet eine Ziffer im Kreis?', ['Die Saite, auf der der Ton gespielt wird', 'Der Finger', 'Der Bund'], 0, '② = H-Saite.'],
    ['Was bedeutet „C II" (oder „B II") über den Noten?', ['Barré im 2. Bund', 'Zweite Wiederholung', 'Akkord C in der II. Stufe'], 0, 'Römische Ziffern bezeichnen Lagen bzw. Bünde; ½ C ist ein halbes Barré.'],
  ],
};
