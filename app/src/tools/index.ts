// Werkzeuge der ersten Stunde (Roadmap 2.3). Jedes Werkzeug wird nachgeladen (Architektur 9.3);
// zu jedem gehören Übungen mit Auswertung, damit es kein isoliertes Spielzeug bleibt (Brief Abschnitt 7).
import { lazy, type ComponentType, type LazyExoticComponent } from 'react';

export interface ToolDef {
  slug: string;
  /** tools.id im Inhalt; null für Hilfen außerhalb der 18 Werkzeuge */
  toolId: string | null;
  title: string;
  summary: string;
  Explore: LazyExoticComponent<ComponentType>;
  exercises: string[];
}

export const TOOLS: ToolDef[] = [
  { slug: 'griffbrett', toolId: 'tool.interaktives_griffbrett', title: 'Griffbrett', summary: 'Stellen antippen, Töne hören und benennen, einen Ton überall finden.',
    Explore: lazy(() => import('./Griffbrett.tsx')),
    exercises: ['ex.gtr.saite6.natuerlich', 'ex.gtr.saite5.natuerlich', 'ex.gtr.saiten.alle.natuerlich', 'ex.gtr.ton.alleorte', 'ex.gtr.alteriert.finden', 'ex.gtr.griffbrett.flussig'] },
  { slug: 'notenleser', toolId: 'tool.notenleser', title: 'Notenleser', summary: 'Noten im oktavierenden Violinschlüssel lesen, mit Griffstellen und Klang.',
    Explore: lazy(() => import('./Notenleser.tsx')),
    exercises: ['ex.not.violin.stammtoene', 'ex.not.hilfslinien.unten', 'ex.not.hilfslinien.oben', 'ex.not.vorzeichen.lesen', 'ex.gtr.notation.ilage', 'ex.les.tab.lesen'] },
  { slug: 'intervalltrainer', toolId: 'tool.intervalltrainer', title: 'Intervalltrainer', summary: 'Intervalle bilden, sehen und hören; Hör- und Theorieübungen mit Verwechslungsanalyse.',
    Explore: lazy(() => import('./Intervalltrainer.tsx')),
    exercises: ['ex.int.groesse.zaehlen', 'ex.int.bestimmen', 'ex.int.konstruieren', 'ex.gh.int.kontrast', 'ex.gh.int.auf.alle', 'ex.gh.int.harm.alle', 'ex.gh.int.zusammengesetzt'] },
  { slug: 'rhythmustrainer', toolId: 'tool.rhythmustrainer', title: 'Rhythmustrainer', summary: 'Latenz des Geräts messen, dann Rhythmen lesen und mittippen.',
    Explore: lazy(() => import('./Rhythmustrainer.tsx')),
    exercises: ['ex.rhy.puls.halten', 'ex.rhy.einfach.lesen', 'ex.rhy.punktiert.lesen', 'ex.rhy.synkope.spielen', 'ex.rhy.zusammengesetzt.lesen', 'ex.rhy.triole.spielen'] },
  { slug: 'metronom', toolId: 'tool.metronom', title: 'Metronom', summary: 'Tempo, Taktart, Unterteilung, Betonung und Aussetzer für den inneren Puls.',
    Explore: lazy(() => import('./Metronom.tsx')),
    exercises: ['ex.rhy.unterteilung.innere', 'ex.rhy.metronom.luecke'] },
  { slug: 'stimmtoene', toolId: null, title: 'Stimmtöne', summary: 'Referenztöne der sechs Leersaiten zum Stimmen nach Gehör; mit eingeschaltetem Mikrofon auch ein Stimmgerät.',
    Explore: lazy(() => import('./Stimmtoene.tsx')),
    exercises: ['ex.ins.stimmen.gehoer', 'ex.ins.stimmen.stimmgeraet'] },
];

/** Werkzeuge, die ein anderes mit abdeckt (Akkorddiagramm-Generator steckt im Akkordlabor) */
export const ALSO_COVERS: Record<string, string> = { 'tool.akkorddiagramm_generator': 'akkordlabor', 'tool.diktat_werkzeug': 'gehoerlabor' };

export const toolBySlug = (slug: string) => TOOLS.find((t) => t.slug === slug);

/** Werkstatt der Theorie (Etappe 3) */
TOOLS.push(
  { slug: 'akkordlabor', toolId: 'tool.akkordrechner', title: 'Akkordlabor', summary: 'Akkordrechner und Griffbilder: Intervalle, Töne, Aufbau, Klang, Funktion, Griffe und Verwandtschaften jedes Akkords.',
    Explore: lazy(() => import('./Akkordlabor.tsx')),
    exercises: ['ex.akk.drei.bau', 'ex.akk.drei.buchstabieren', 'ex.akk.sept.buchstabieren', 'ex.akk.symbol.lesen', 'ex.akk.diagramm.lesen', 'ex.akk.drei.bestimmen'] },
  { slug: 'skalen', toolId: 'tool.skalen_explorer', title: 'Skalen-Explorer', summary: 'Tonleitern und Modi: Aufbau, Töne, Klang und Lage auf dem Griffbrett, Modi mit ihrer Elternskala.',
    Explore: lazy(() => import('./SkalenExplorer.tsx')),
    exercises: ['ex.skl.dur.bau', 'ex.skl.dur.schreiben', 'ex.skl.modi.parallel', 'ex.skl.chromatisch'] },
  { slug: 'quintenzirkel', toolId: 'tool.quintenzirkel', title: 'Quintenzirkel', summary: 'Tonarten, Vorzeichen, Parallel- und Varianttonarten, leitereigene Akkorde mit Stufen und Funktionen.',
    Explore: lazy(() => import('./Quintenzirkel.tsx')),
    exercises: ['ex.ton.dur.vorzeichen', 'ex.har.dur.stufen.f'] },
  { slug: 'progressionslabor', toolId: 'tool.progressionslabor', title: 'Progressionslabor', summary: 'Akkordfolgen bauen, umstellen und hören; Stufen, Funktionen, Griffe, Ersetzungen und Stimmführung.',
    Explore: lazy(() => import('./Progressionslabor.tsx')),
    exercises: ['ex.har.dur.stufen.f', 'ex.gh.prog.ivv'] },
  { slug: 'analyse', toolId: 'tool.harmonische_analyse', title: 'Harmonische Analyse', summary: 'Akkordfolge eingeben: Stufen, Funktionen, Zwischendominanten, Entlehnungen und Schlüsse.',
    Explore: lazy(() => import('./HarmonischeAnalyse.tsx')),
    exercises: ['ex.har.analyse.ziffern'] },
  { slug: 'blattlesen', toolId: 'tool.blattspiel_trainer', title: 'Blattlese-Trainer', summary: 'Immer neue Lesephrasen nach Tonart, Lage, Rhythmus und Sprüngen, mit Tabulatur und Kontrollwiedergabe.',
    Explore: lazy(() => import('./BlattleseTrainer.tsx')),
    exercises: ['ex.les.ilage.melodie', 'ex.gtr.notation.ilage', 'ex.gtr.lage.v.vii'] },
);

/** Spielen, Hören, Komponieren (Etappe 5) */
TOOLS.push(
  { slug: 'fingerstyle', toolId: 'tool.fingerstyle_uebungsbibliothek', title: 'Fingerstyle-Bibliothek', summary: 'Anschlagsmuster (PIMA, Wechselbass, Travis) als Noten und Tabulatur auf offenen Griffen, mit Tempo-Leiter und Wiedergabe.',
    Explore: lazy(() => import('./Fingerstyle.tsx')),
    exercises: ['ex.fs.pima.notation', 'ex.fs.arpeggio.grund', 'ex.fs.travis'] },
  { slug: 'gehoerlabor', toolId: 'tool.gehoerlabor', title: 'Gehörlabor', summary: 'Schlüsse vergleichen, Stufenfolgen und Basslinien bauen und hören; Diktate für Melodie und Rhythmus.',
    Explore: lazy(() => import('./Gehoerlabor.tsx')),
    exercises: ['ex.gh.stufen.diatonisch', 'ex.gh.prog.ivv', 'ex.gh.prog.diatonisch', 'ex.gh.kadenz.typ', 'ex.gh.bass.stufen', 'ex.gh.diktat.melodie.kurz', 'ex.gh.diktat.rhythmus.einfach', 'ex.gh.akk.sept.alle'] },
);

/** Werkzeuge, die eine eigene Seite außerhalb von /werkzeug haben (Daten des Nutzers). */
export const PAGE_TOOLS: { toolId: string; title: string; summary: string; path: string }[] = [
  { toolId: 'tool.repertoire_archiv', title: 'Repertoire-Archiv', summary: 'Eigene Stücke mit Status, Tempo, Lernzielen und Aufnahmen.', path: '/repertoire' },
  { toolId: 'tool.kompositionsnotizbuch', title: 'Kompositionsnotizbuch', summary: 'Ideen, Akkordfolgen und Melodien mit Versionen, Analyse und Wiedergabe.', path: '/komposition' },
  { toolId: 'tool.uebungsjournal', title: 'Übungsjournal', summary: 'Ziel, Ergebnis, Schwierigkeit, nächster Schritt und Befinden je Sitzung.', path: '/journal' },
  { toolId: 'tool.glossar', title: 'Glossar', summary: 'Zweisprachiges Fachwörterbuch mit Querverweisen.', path: '/glossar' },
];

/** Stimmführungs-Regelprüfung (Inhaltswelle 2, Modul 12) */
TOOLS.push(
  { slug: 'satzpruefung', toolId: 'tool.stimmfuehrungs_regelpruefung', title: 'Stimmführungs-Regelprüfung', summary: 'Einen Bass mit Stufen vierstimmig aussetzen und nach den Regeln des Satzes prüfen lassen, mit Musterlösung.',
    Explore: lazy(() => import('./Satzpruefung.tsx')),
    exercises: ['ex.stf.satz.regeln', 'ex.stf.satz.schreiben'] },
);
