// Baut content.sqlite vollständig neu aus:
//   - den Musik-Modulen (Schicht 1, berechnet),
//   - COMPLETE_CURRICULUM.md und RESEARCH_REPORT.md (Schicht 2, redaktionell),
//   - data/*.json|ts (Glossar, Übungen, Rubriken, Beziehungen, Einstellungen).
// Aufruf: node src/seed/build-content-db.ts [ausgabepfad]
import { DatabaseSync } from 'node:sqlite';
import { readFileSync, existsSync, rmSync, mkdirSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { allSpelledNotes, noteId, nameDe, nameIntl, pc, letterIndex, allIntervals, intervalId, intervalSemitones,
  intervalShortDe, intervalNameDe, intervalNameEn, consonanceOf, invertInterval } from '../music/core.ts';
import { SCALES, CHORDS } from '../music/catalog.ts';
import { allKeys, diatonicChords } from '../music/keys.ts';
import { TUNINGS, VOICINGS, stringMidis, parseFrets, checkVoicing } from '../music/guitar.ts';
import { FUNCTIONS, PROGRESSIONS } from '../music/harmony.ts';
import { NOTE_VALUES, TIME_SIGNATURES, FORMS } from '../music/rhythm.ts';
import { loadLessons, findLessonFiles } from './lessons.ts';
import { EXERCISES as BASE_EXERCISES, RUBRICS as BASE_RUBRICS, OBJECTIVE_RELATIONS, DEFAULT_SETTINGS } from '../../data/exercises.ts';
import { STAGE1_EXERCISES, STAGE1_RUBRICS, STAGE1_QUESTIONS } from '../../data/stage1.ts';
import { STAGE2_EXERCISES, STAGE2_RUBRICS, STAGE2_QUESTIONS } from '../../data/stage2.ts';
import { WAVE2_EXERCISES, WAVE2_RUBRICS, WAVE2_QUESTIONS } from '../../data/welle2.ts';
import { WAVE3_EXERCISES, WAVE3_RUBRICS, WAVE3_QUESTIONS } from '../../data/welle3.ts';

const EXERCISES = [...BASE_EXERCISES, ...STAGE1_EXERCISES, ...STAGE2_EXERCISES, ...WAVE2_EXERCISES, ...WAVE3_EXERCISES];
const RUBRICS = [...BASE_RUBRICS, ...STAGE1_RUBRICS, ...STAGE2_RUBRICS, ...WAVE2_RUBRICS, ...WAVE3_RUBRICS];

const HERE = dirname(fileURLToPath(import.meta.url));
const DB_ROOT = resolve(HERE, '../..');
const DOCS_ROOT = resolve(DB_ROOT, '../docs');
export const LESSONS_ROOT = resolve(DB_ROOT, '../content/lessons');
export const CONTENT_VERSION = '0.2.0';

const ROMAN: Record<string, number> = { I: 1, II: 2, III: 3, IV: 4, V: 5, VI: 6, VII: 7, VIII: 8, IX: 9 };

export interface BuildReport { counts: Record<string, number>; warnings: string[] }

export function buildContentDb(outPath: string, lessonsRoot = LESSONS_ROOT): BuildReport {
  if (existsSync(outPath)) rmSync(outPath);
  mkdirSync(dirname(outPath), { recursive: true });
  const db = new DatabaseSync(outPath);
  const migDir = join(DB_ROOT, 'migrations/content');
  for (const f of readdirSync(migDir).filter((f) => /^\d{4}_.+\.sql$/.test(f)).sort()) db.exec(readFileSync(join(migDir, f), 'utf8'));
  const warnings: string[] = [];
  db.exec('BEGIN');
  try {
    seedMusic(db);
    seedCurriculum(db, warnings);
    seedReferences(db);
    seedGlossary(db);
    seedExercises(db);
    seedLessons(db, lessonsRoot);
    seedSearch(db);
    seedMeta(db, lessonsRoot);
    db.exec('COMMIT');
  } catch (e) {
    db.exec('ROLLBACK');
    throw e;
  }
  const fk = db.prepare('PRAGMA foreign_key_check').all();
  if (fk.length) throw new Error('Fremdschlüsselverletzungen: ' + JSON.stringify(fk.slice(0, 5)));
  const counts: Record<string, number> = {};
  for (const r of db.prepare("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name").all() as { name: string }[]) {
    counts[r.name] = (db.prepare(`SELECT COUNT(*) c FROM "${r.name}"`).get() as { c: number }).c;
  }
  db.close();
  return { counts, warnings };
}

// ---------------------------------------------------------------------------
// Schicht 1
// ---------------------------------------------------------------------------
function seedMusic(db: DatabaseSync) {
  const ins = (sql: string) => db.prepare(sql);
  const pcs = ins('INSERT INTO pitch_classes(pc) VALUES (?)');
  for (let i = 0; i < 12; i++) pcs.run(i);

  const n = ins('INSERT INTO notes(id,letter,letter_index,accidental,pc,name_de,name_intl) VALUES (?,?,?,?,?,?,?)');
  for (const note of allSpelledNotes()) n.run(noteId(note), note.letter, letterIndex(note.letter), note.accidental, pc(note), nameDe(note), nameIntl(note));

  const iv = ins('INSERT INTO intervals(id,generic,quality,semitones,short_de,name_de,name_en,consonance,inversion_id,is_compound) VALUES (?,?,?,?,?,?,?,?,?,?)');
  const ivs = allIntervals();
  const ids = new Set(ivs.map(intervalId));
  for (const i of ivs) {
    let inv: string | null = null;
    if (i.generic <= 8) { const x = intervalId(invertInterval(i)); inv = ids.has(x) ? x : null; }
    iv.run(intervalId(i), i.generic, i.quality, intervalSemitones(i), intervalShortDe(i), intervalNameDe(i), intervalNameEn(i), consonanceOf(i), inv, i.generic > 8 ? 1 : 0);
  }

  const st = ins('INSERT INTO scale_types(id,name_de,name_en,family,parent_scale_id,mode_number,note_count,description_de,sort_order) VALUES (?,?,?,?,?,?,?,?,?)');
  const sd = ins('INSERT INTO scale_type_degrees(scale_type_id,degree,interval_id) VALUES (?,?,?)');
  // Elternskalen zuerst, damit der Selbstverweis gültig ist
  const ordered = [...SCALES].sort((a, b) => Number(!!a.parent && a.parent !== a.id) - Number(!!b.parent && b.parent !== b.id));
  for (const s of ordered) st.run(s.id, s.name_de, s.name_en, s.family, s.parent ?? null, s.mode_number ?? null, s.formula.length, s.description_de, SCALES.indexOf(s));
  for (const s of SCALES) s.formula.forEach((f, i) => sd.run(s.id, i + 1, f));

  const ct = ins('INSERT INTO chord_types(id,symbol,alt_symbols,name_de,name_en,category,description_de,sort_order) VALUES (?,?,?,?,?,?,?,?)');
  const ctt = ins('INSERT INTO chord_type_tones(chord_type_id,position,interval_id,role,omissible) VALUES (?,?,?,?,?)');
  CHORDS.forEach((c, i) => {
    ct.run(c.id, c.symbol, c.alt, c.name_de, c.name_en, c.category, c.description_de, i);
    c.tones.forEach((t, p) => ctt.run(c.id, p, t.iv, t.role, t.omissible ? 1 : 0));
  });

  const hf = ins('INSERT INTO harmonic_functions(id,group_id,name_de,name_en,description_de) VALUES (?,?,?,?,?)');
  for (const f of FUNCTIONS) hf.run(f.id, f.group, f.name_de, f.name_en, f.description_de);

  const keys = allKeys();
  const k = ins('INSERT INTO keys(id,tonic_note_id,mode,name_de,name_intl,fifths,relative_key_id,variant_key_id) VALUES (?,?,?,?,?,?,?,?)');
  const ks = ins('INSERT INTO key_signature_accidentals(key_id,position,note_id) VALUES (?,?,?)');
  const dc = ins('INSERT INTO diatonic_chords(key_id,scale_type_id,degree,size,root_note_id,chord_type_id,roman,function_id) VALUES (?,?,?,?,?,?,?,?)');
  db.exec('PRAGMA defer_foreign_keys = ON');
  for (const key of keys) {
    k.run(key.id, noteId(key.tonic), key.mode, key.name_de, key.name_intl, key.fifths, key.relative, key.variant);
    key.signature.forEach((s, i) => ks.run(key.id, i + 1, s));
  }
  for (const key of keys) for (const c of diatonicChords(key)) dc.run(c.key, c.scale, c.degree, c.size, noteId(c.root), c.chordType, c.roman, c.fn);

  const tu = ins('INSERT INTO tunings(id,name_de,name_en,description_de,sort_order) VALUES (?,?,?,?,?)');
  const ts = ins('INSERT INTO tuning_strings(tuning_id,string_no,note_id,octave,midi) VALUES (?,?,?,?,?)');
  const fp = ins('INSERT INTO fretboard_positions(tuning_id,string_no,fret,midi,pc) VALUES (?,?,?,?,?)');
  TUNINGS.forEach((t, i) => {
    tu.run(t.id, t.name_de, t.name_en, t.description_de, i);
    const midis = stringMidis(t);
    t.strings.forEach((s, idx) => {
      const stringNo = 6 - idx;
      ts.run(t.id, stringNo, s.note, s.octave, midis[idx]);
      for (let f = 0; f <= 22; f++) fp.run(t.id, stringNo, f, midis[idx] + f, (midis[idx] + f) % 12);
    });
  });

  const vo = ins(`INSERT INTO chord_voicings(id,tuning_id,chord_type_id,root_note_id,movable,root_string_no,frets,fingers,barre_fret,family,inversion,name_de,notes_de)
                  VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`);
  for (const v of VOICINGS) {
    const err = checkVoicing(v);
    if (err) throw new Error(err);
    const frets = parseFrets(v).map((f) => (f === null ? 'x' : String(f))).join(',');
    vo.run(v.id, 'standard', v.chord, v.root ?? null, v.rootString ? 1 : 0, v.rootString ?? null, frets, v.fingers ?? null,
      v.id === 'open_F' ? 1 : null, v.family, v.inversion ?? 0, v.name_de, v.notes_de ?? '');
  }

  const nv = ins('INSERT INTO note_values(id,name_de,name_en,num,den,dots,tuplet,takadimi,sort_order) VALUES (?,?,?,?,?,?,?,?,?)');
  NOTE_VALUES.forEach((v, i) => nv.run(v.id, v.name_de, v.name_en, v.num, v.den, v.dots, v.tuplet, v.takadimi, i));
  const tsig = ins('INSERT INTO time_signatures(id,numerator,denominator,meter_type,beats,beat_unit_id,grouping,description_de) VALUES (?,?,?,?,?,?,?,?)');
  for (const t of TIME_SIGNATURES) tsig.run(t.id, t.n, t.d, t.type, t.beats, t.unit, t.grouping, t.description_de);

  const cp = ins('INSERT INTO chord_progressions(id,name_de,name_en,mode,category,description_de,sort_order) VALUES (?,?,?,?,?,?,?)');
  const cps = ins('INSERT INTO chord_progression_steps(progression_id,position,roman,degree,alteration,chord_type_id,inversion,bars,function_id) VALUES (?,?,?,?,?,?,?,?,?)');
  PROGRESSIONS.forEach((p, i) => {
    cp.run(p.id, p.name_de, p.name_en, p.mode, p.category, p.description_de, i);
    p.steps.forEach((s, j) => cps.run(p.id, j + 1, s.roman, s.degree, s.alt ?? 0, s.type, s.inv ?? 0, s.bars ?? 1, s.fn ?? null));
  });

  const mf = ins('INSERT INTO musical_forms(id,name_de,name_en,scheme,typical_bars,era_context,description_de,sort_order) VALUES (?,?,?,?,?,?,?,?)');
  FORMS.forEach((f, i) => mf.run(f.id, f.name_de, f.name_en, f.scheme, f.bars, f.era, f.description_de, i));
}

// ---------------------------------------------------------------------------
// Schicht 2: Curriculum aus COMPLETE_CURRICULUM.md
// ---------------------------------------------------------------------------
const STAGES: [number, string, string, string][] = [
  [1, 'I', 'Fundament', 'Notenschrift, Rhythmus, Saiten und Griffbrett, Grundintervalle, einfache Akkorde wieder aufbauen.'],
  [2, 'II', 'Strukturen verstehen', 'Tonleitern, Tonarten, Drei- und Septakkorde, Akkordaufbau und Grundlagen der Harmonik.'],
  [3, 'III', 'Wahrnehmung entwickeln', 'Gehörbildung, Intervall- und Akkorderkennung, rhythmische Präzision, erste Transkription.'],
  [4, 'IV', 'Gitarrist werden', 'Technik, Fingerstyle, Blattspiel, Repertoire und musikalischer Ausdruck.'],
  [5, 'V', 'Fortgeschrittene Musikalität', 'Funktionsharmonik, Stimmführung, erweiterte Akkorde, Improvisation und Analyse.'],
  [6, 'VI', 'Eigenständiges Schaffen', 'Komposition, Arrangement, Kontrapunkt, fortgeschrittenes Fingerstyle und Interpretation.'],
  [7, 'VII', 'Fortgeschrittene Theorie', 'Erweiterte Harmonik, Musikwissenschaft, historische Analyse und anspruchsvolle Komposition.'],
];
const STRANDS: [string, string, string][] = [
  ['TH', 'Theorie', 'theory'], ['GL', 'Griffbrett und Lesen', 'fretboard and reading'], ['GH', 'Gehör', 'ear training'],
  ['TE', 'Technik', 'technique'], ['FS', 'Fingerstyle', 'fingerstyle'], ['KR', 'Kreativ', 'creative'], ['GE', 'Geschichte', 'history'],
];
const OBJ_TYPES: [string, string, string, number][] = [
  ['K', 'Konzept', 'Abfrage, Konstruktion, Erklären', 1], ['F', 'Flüssigkeit', 'Genauigkeit und Reaktionszeit', 1],
  ['H', 'Hören', 'Höraufgaben, Diktat', 1], ['S', 'Spielen', 'Tempo-Leiter, Rubrik, optional Mikrofon', 0],
  ['A', 'Analyse', 'Analyseaufgabe mit Musterlösung', 1], ['G', 'Gestalten', 'Werkstattaufgabe mit Rubrik', 0],
];
const TOOL_DESCRIPTIONS: Record<string, string> = {
  'Interaktives Griffbrett': 'Griffbrett mit Tonnamen (deutsch/international), Enharmonik, Hervorhebung von Tönen, Intervallen, Skalen und Akkorden sowie Testmodus mit verdeckten Namen.',
  'Akkordrechner': 'Berechnet Töne, Intervallstruktur und Funktion eines Akkordsymbols in beliebiger Tonart.',
  'Akkorddiagramm-Generator': 'Zeigt Griffbilder (offen, Barré, Shell, Drop-2/3) zu jedem Akkordtyp und Grundton.',
  'Skalen-Explorer': 'Zeigt Aufbau, Töne, Klang und Griffbrettpositionen jeder Tonleiter und jedes Modus.',
  'Quintenzirkel': 'Interaktiver Quintenzirkel mit Vorzeichen, Parallel- und Varianttonarten sowie leitereigenen Akkorden.',
  'Intervalltrainer': 'Hör- und Theorietraining für Intervalle (melodisch auf/ab, harmonisch) mit Verwechslungsanalyse.',
  'Gehörlabor': 'Hörübungen zu Tonhöhe, Akkordqualitäten, Skalenstufen, Kadenzen und Progressionen.',
  'Rhythmustrainer': 'Rhythmen lesen und tippen mit Millisekunden-Auswertung; Rhythmusdiktat.',
  'Metronom': 'Metronom mit Betonungen, Unterteilungen, Aussetzern und Tempo-Leitern.',
  'Progressionslabor': 'Akkordfolgen bauen, hören, analysieren (Stufen, Funktionen), Voicings vergleichen, Substitutionen testen.',
  'Notenleser': 'Notation und Tabulatur synchron mit Griffbrettanzeige und Wiedergabe.',
  'Blattspiel-Trainer': 'Erzeugt unbegrenzt neues Lesematerial nach Lage, Tonart, Rhythmus und Schwierigkeit.',
  'Kompositionsnotizbuch': 'Arbeitsbereich für Ideen, Melodien, Akkordfolgen und Arrangements mit Versionen und Wiedergabe.',
  'Harmonische Analyse': 'Unterstützt Stufen-, Funktions-, Nicht-Akkordton- und Formanalyse an Notentexten und Leadsheets.',
  'Fingerstyle-Übungsbibliothek': 'Systematische Sammlung von Fingerstyle-Mustern und Etüden mit PIMA-Angaben und Tempo-Leitern.',
  'Glossar': 'Zweisprachiges Fachwörterbuch mit Querverweisen und Einführungslektion.',
  'Repertoire-Archiv': 'Verwaltung eigener Stücke mit Status, Tempo, Aufnahmen und Notizen.',
  'Übungsjournal': 'Tägliche Reflexion zu Ziel, Ergebnis, Schwierigkeiten, nächstem Schritt und Befinden.',
};

const DISC_TITLES: Record<string, string> = {
  D1: 'Musikalische Grundlagen', D2: 'Die Gitarre und das Griffbrett', D3: 'Musiktheorie', D4: 'Harmonik und musikalische Zusammenhänge',
  D5: 'Gehörbildung', D6: 'Gitarrentechnik', D7: 'Notenlesen und Blattspiel', D8: 'Komposition und Arrangement', D9: 'Musikgeschichte und Musikwissenschaft',
};

function slug(s: string): string {
  return s.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
}

interface ParsedObjective { id: string; lesson: string; type: string; strand: string; stage: number; text: string; hard: string[]; soft: string[]; related: string[]; optional: string | null; order: number }

function seedCurriculum(db: DatabaseSync, warnings: string[]) {
  const md = readFileSync(join(DOCS_ROOT, 'COMPLETE_CURRICULUM.md'), 'utf8');
  const lines = md.split('\n');

  for (const s of STAGES) db.prepare('INSERT INTO stages(id,roman,name_de,description_de) VALUES (?,?,?,?)').run(...s);
  for (const s of STRANDS) db.prepare('INSERT INTO strands(id,name_de,name_en) VALUES (?,?,?)').run(...s);
  for (const t of OBJ_TYPES) db.prepare('INSERT INTO objective_types(id,name_de,measured_by_de,uses_fsrs) VALUES (?,?,?,?)').run(...t);

  const insD = db.prepare('INSERT INTO disciplines(id,roman,title_de,goal_de,sort_order) VALUES (?,?,?,?,?)');
  const insM = db.prepare('INSERT INTO modules(id,discipline_id,number,title_de,title_en,meta_de,references_de,intro_de,sort_order) VALUES (?,?,?,?,?,?,?,?,?)');
  const insL = db.prepare('INSERT INTO lessons(id,module_id,number,title_de,stage_id,stage_max_id,strands,tools_de,sort_order) VALUES (?,?,?,?,?,?,?,?,?)');

  let disc: string | null = null; let discGoalPending = false;
  let mod: { id: string; meta: string; refs: string; intro: string[]; title: string; en: string | null; num: number; disc: string } | null = null;
  let lesson: { id: string; stage: number; strand: string; optional: string | null } | null = null;
  const objectives: ParsedObjective[] = [];
  let lessonOrder = 0; let objOrder = 0; let modOrder = 0;
  const flushModule = () => {
    if (!mod) return;
    insM.run(mod.id, mod.disc, mod.num, mod.title, mod.en, mod.meta, mod.refs, mod.intro.join('\n').trim(), modOrder++);
    mod = null;
  };
  const pendingLessons: unknown[][] = [];

  for (const line of lines) {
    if (line.startsWith('# ÜBERGREIFENDE')) { flushModule(); break; }
    let m = /^# DISZIPLIN ([IVX]+) — (.+?) \((D\d)\)\s*$/.exec(line);
    if (m) {
      flushModule();
      disc = m[3];
      insD.run(disc, m[1], DISC_TITLES[disc] ?? m[2], '', ROMAN[m[1]]);
      discGoalPending = true; lesson = null; continue;
    }
    if (discGoalPending && line.startsWith('Ziel:')) {
      db.prepare('UPDATE disciplines SET goal_de=? WHERE id=?').run(line.replace(/^Ziel:\s*/, ''), disc);
      discGoalPending = false; continue;
    }
    m = /^## Modul (\d+) — (.+?)(?: \(([^()]+)\))?\s*$/.exec(line);
    if (m) {
      flushModule();
      discGoalPending = false;
      const num = Number(m[1]);
      mod = { id: `M${String(num).padStart(2, '0')}`, num, title: m[2], en: m[3] ?? null, meta: '', refs: '', intro: [], disc: disc! };
      lesson = null; continue;
    }
    m = /^\*\*(M\d\d)\.L(\d\d) · (.+?)\*\*(.*?) — ([IVX]+)(?:–([IVX]+))? · ([A-Z/]+)(.*)$/.exec(line);
    if (m) {
      if (mod) { insM.run(mod.id, mod.disc, mod.num, mod.title, mod.en, mod.meta, mod.refs, mod.intro.join('\n').trim(), modOrder++); const keep = mod.id; mod = null; void keep; }
      const id = `${m[1]}.L${m[2]}`;
      const optional = /optional E/.test(m[4]) || /optional E/.test(m[3]) ? 'electric' : null;
      const stage = ROMAN[m[5]]; const stageMax = m[6] ? ROMAN[m[6]] : null;
      const strands = m[7];
      pendingLessons.push([id, m[1], Number(m[2]), m[3].trim(), stage, stageMax, strands, m[8].replace(/^\s*·\s*/, '').replace(/^\(wiederkehrend\)$/, '').trim(), lessonOrder++]);
      lesson = { id, stage, strand: strands.split('/')[0], optional };
      continue;
    }
    if (mod && !lesson) {
      if (line.startsWith('Strang')) mod.meta = line.trim();
      else if (line.startsWith('Referenzen')) mod.refs = line.replace(/^Referenzen[^:]*:\s*/, '').trim();
      else if (line.trim() && !line.startsWith('#') && !line.startsWith('---')) mod.intro.push(line.trim());
      continue;
    }
    m = /^- `([a-z0-9.äöü]+)` \*\*\[([KFHSAG])\]\*\* (.+)$/.exec(line);
    if (m && lesson) {
      let text = m[3]; const hard: string[] = []; const soft: string[] = []; const related: string[] = [];
      const tail = /\s*\*\((.*)\)\*\s*$/.exec(text);
      if (tail) {
        const inner = tail[1];
        const refs = [...inner.matchAll(/`([a-z0-9.äöü]+)`/g)].map((x) => x[1]);
        if (inner.includes('←')) {
          (inner.trim().startsWith('weich') ? soft : hard).push(...refs);
          text = text.slice(0, tail.index).trim();
        } else {
          related.push(...refs);
        }
      }
      const optional = lesson.optional ?? (/optional E/.test(text) ? 'electric' : null);
      objectives.push({ id: m[1], lesson: lesson.id, type: m[2], strand: lesson.strand, stage: lesson.stage, text, hard, soft, related, optional, order: objOrder++ });
    }
  }
  flushModule();
  for (const l of pendingLessons) insL.run(...(l as [string, string, number, string, number, number | null, string, string, number]));

  const insO = db.prepare('INSERT INTO learning_objectives(id,lesson_id,type_id,strand_id,stage_id,text_de,optional_track,sort_order) VALUES (?,?,?,?,?,?,?,?)');
  for (const o of objectives) insO.run(o.id, o.lesson, o.type, o.strand, o.stage, o.text, o.optional, o.order);
  const ids = new Set(objectives.map((o) => o.id));
  const insP = db.prepare('INSERT INTO objective_prerequisites(objective_id,requires_id,strength,min_mastery) VALUES (?,?,?,?)');
  const insR = db.prepare('INSERT OR IGNORE INTO objective_relations(from_id,to_id,relation) VALUES (?,?,?)');
  // Implizite Reihenfolge innerhalb einer Lektion: jedes Lernziel setzt das vorherige derselben Lektion voraus
  // (Curriculum 0.6), sofern es nicht bereits explizit genannt ist.
  for (let i = 0; i < objectives.length; i++) {
    const o = objectives[i];
    for (const r of [...o.hard, ...o.soft, ...o.related]) if (!ids.has(r)) throw new Error(`Undefinierter Verweis ${r} in ${o.id}`);
    const seen = new Set<string>();
    for (const r of o.hard) { insP.run(o.id, r, 'hard', 0.8); seen.add(r); }
    for (const r of o.soft) { if (!seen.has(r)) insP.run(o.id, r, 'soft', 0.8); seen.add(r); }
    const prev = objectives[i - 1];
    if (prev && prev.lesson === o.lesson && !seen.has(prev.id)) insP.run(o.id, prev.id, 'hard', 0.8);
    for (const r of o.related) insR.run(o.id, r, 'related');
  }
  for (const [a, b, rel] of OBJECTIVE_RELATIONS) {
    if (!ids.has(a) || !ids.has(b)) throw new Error(`Beziehung mit unbekanntem Lernziel: ${a} → ${b}`);
    insR.run(a, b, rel);
  }

  // Werkzeuge (Anhang E)
  const insT = db.prepare('INSERT INTO tools(id,number,name_de,description_de) VALUES (?,?,?,?)');
  const insTM = db.prepare('INSERT OR IGNORE INTO tool_modules(tool_id,module_id,primary_use) VALUES (?,?,?)');
  const sectionE = md.slice(md.indexOf('## E. Werkzeuge'), md.indexOf('## F.'));
  for (const row of sectionE.split('\n')) {
    const r = /^\| (\d+) \| (.+?) \| (.+?) \| (.+?) \|$/.exec(row);
    if (!r) continue;
    const name = r[2].trim();
    const id = 'tool.' + slug(name);
    insT.run(id, Number(r[1]), name, TOOL_DESCRIPTIONS[name] ?? (() => { throw new Error('Werkzeugbeschreibung fehlt: ' + name); })());
    const mods = (s: string) => s.split(',').map((x) => x.trim()).filter((x) => /^\d+$/.test(x)).map((x) => `M${x.padStart(2, '0')}`);
    for (const mm of mods(r[3])) insTM.run(id, mm, 1);
    if (r[4].trim() === 'alle') {
      for (const row2 of db.prepare('SELECT id FROM modules').all() as { id: string }[]) insTM.run(id, row2.id, 0);
    } else for (const mm of mods(r[4])) insTM.run(id, mm, 0);
  }
  const derived: [string, string, string[]][] = [
    ['Diktat-Werkzeug', 'Notationseingabe für Melodie-, Rhythmus- und Harmoniediktat mit automatischem Abgleich.', ['M18']],
    ['Abspieler mit Verlangsamung', 'Spielt Aufnahmen langsamer ohne Tonhöhenänderung und in Schleifen ab (Transkription).', ['M18']],
    ['Kontrapunkt-Regelprüfung', 'Prüft Gattungsübungen auf Stimmführungsregeln und erklärt Verstöße.', ['M25']],
    ['Stimmführungs-Regelprüfung', 'Prüft vierstimmige Sätze und Gitarren-Voicings auf Parallelen, Verdopplungen und Auflösungen.', ['M12', 'M27']],
  ];
  for (const [name, desc, ms] of derived) {
    const id = 'tool.' + slug(name);
    insT.run(id, null, name, desc);
    ms.forEach((x) => insTM.run(id, x, 1));
  }

  // Meilensteine (Anhang B) und Diagnostik (Anhang C)
  const insA = db.prepare('INSERT INTO assessments(id,kind,title_de,stage_id,lesson_id,duration_min,format_de,description_de,sort_order) VALUES (?,?,?,?,?,?,?,?,?)');
  const insAO = db.prepare('INSERT INTO assessment_objectives(assessment_id,position,objective_id) VALUES (?,?,?)');
  const secB = md.slice(md.indexOf('## B. Meilensteine'), md.indexOf('## C. Einstufungstest'));
  let order = 0;
  for (const row of secB.split('\n')) {
    const r = /^\| ([IVX]+) ([^|]+?) \| (.+?) \|$/.exec(row);
    if (!r) continue;
    insA.run(`milestone.${r[1]}`, 'milestone', `Meilenstein ${r[1]}: ${r[2].trim()}`, ROMAN[r[1]], null, null, 'Projekt mit Rubrik', r[3].trim(), order++);
  }
  const secC = md.slice(md.indexOf('## C. Einstufungstest'), md.indexOf('## D. '));
  for (const row of secC.split('\n')) {
    const r = /^\| (\d) ([^|]+?) \| (\d+) min \| (.+?) \| (.+?) \|$/.exec(row);
    if (!r) continue;
    const id = `diag.${r[1]}`;
    insA.run(id, 'diagnostic_block', r[2].trim(), null, null, Number(r[3]), r[5].trim(), 'Adaptiver Diagnoseblock; Ankerleiter aufsteigend (Rahmenwerk 9).', order++);
    [...r[4].matchAll(/`([a-z0-9.äöü]+)`/g)].forEach((x, i) => {
      if (!ids.has(x[1])) throw new Error('Diagnose-Anker unbekannt: ' + x[1]);
      insAO.run(id, i + 1, x[1]);
    });
  }
  if (!order) warnings.push('Keine Meilensteine/Diagnoseblöcke gefunden');
}

// ---------------------------------------------------------------------------
// Literatur aus RESEARCH_REPORT.md Abschnitt 8 (+ Ergänzungen)
// ---------------------------------------------------------------------------
const EXTRA_REFS: [string, string, string][] = [
  ['Lernwissenschaft', '○', 'Pashler, H., McDaniel, M., Rohrer, D., & Bjork, R. (2008). Learning styles: Concepts and evidence. *Psychological Science in the Public Interest*, 9(3), 105–119.'],
  ['Musikgeschichte', '○', 'Burkholder, J. P., Grout, D. J., & Palisca, C. V. *A History of Western Music*. W. W. Norton (mehrere Auflagen).'],
  ['Musikgeschichte', '○', 'Taruskin, R. (2005). *The Oxford History of Western Music*. Oxford University Press.'],
  ['Musikgeschichte', '○', 'Tyler, J., & Sparks, P. (2002). *The Guitar and Its Music: From the Renaissance to the Classical Era*. Oxford University Press.'],
  ['Musikgeschichte', '○', 'Turnbull, H. (1974). *The Guitar from the Renaissance to the Present Day*. Batsford.'],
  ['Musikgeschichte', '○', 'Gioia, T. *The History of Jazz*. Oxford University Press (2. Aufl. 2011).'],
  ['Musikgeschichte', '○', 'Hanslick, E. (1854). *Vom Musikalisch-Schönen*. Leipzig: Weigel.'],
];

function seedReferences(db: DatabaseSync) {
  const md = readFileSync(join(DOCS_ROOT, 'RESEARCH_REPORT.md'), 'utf8');
  const sec = md.slice(md.indexOf('## 8. Referenzen'), md.indexOf('## 9. '));
  const ins = db.prepare('INSERT INTO references_bib(id,category,citation,year,verified,url,sort_key) VALUES (?,?,?,?,?,?,?)');
  const used = new Set<string>();
  let category = '';
  const add = (cat: string, mark: string, citation: string) => {
    const surname = slug(citation.split(/[,(]/)[0]).split('_')[0] || 'quelle';
    const year = /\((\d{4})\)/.exec(citation)?.[1] ?? /(\d{4})/.exec(citation)?.[1] ?? null;
    let id = surname + (year ?? '');
    let suffix = 'a'.charCodeAt(0);
    while (used.has(id)) id = surname + (year ?? '') + String.fromCharCode(suffix++);
    used.add(id);
    const url = /(https?:\/\/\S+?)[).\s]*$/.exec(citation)?.[1] ?? null;
    ins.run(id, cat, citation, year ? Number(year) : null, mark === '✔' ? 1 : 0, url, slug(citation).slice(0, 60));
  };
  for (const line of sec.split('\n')) {
    const h = /^### 8\.\d+ (.+)$/.exec(line);
    if (h) { category = h[1].trim(); continue; }
    const r = /^- (✔|○) (.+)$/.exec(line);
    if (r) add(category, r[1], r[2].trim());
  }
  for (const [c, m, t] of EXTRA_REFS) add(c, m, t);
}

function seedGlossary(db: DatabaseSync) {
  const terms = JSON.parse(readFileSync(join(DB_ROOT, 'data/glossary.json'), 'utf8')) as
    { id: string; term_de: string; term_en?: string; definition_de: string; discipline?: string; lesson?: string; rel?: [string, string][] }[];
  const ins = db.prepare('INSERT INTO glossary_terms(id,term_de,term_en,definition_de,discipline_id,lesson_id,sort_key) VALUES (?,?,?,?,?,?,?)');
  for (const t of terms) ins.run(t.id, t.term_de, t.term_en ?? null, t.definition_de, t.discipline ?? null, t.lesson ?? null, slug(t.term_de));
  const rel = db.prepare('INSERT INTO concept_relations(from_term_id,to_term_id,relation) VALUES (?,?,?)');
  for (const t of terms) for (const [to, r] of t.rel ?? []) rel.run(t.id, to, r);
}

function seedExercises(db: DatabaseSync) {
  const ins = db.prepare(`INSERT INTO exercises(id,objective_id,format,generator,params_json,title_de,instructions_de,difficulty,time_target_ms,is_review_item)
                          VALUES (?,?,?,?,?,?,?,?,?,?)`);
  for (const r of RUBRICS) {
    db.prepare('INSERT INTO rubrics(id,title_de) VALUES (?,?)').run(r.id, r.title_de);
    r.criteria.forEach((c, i) => db.prepare('INSERT INTO rubric_criteria(rubric_id,position,text_de) VALUES (?,?,?)').run(r.id, i + 1, c));
  }
  for (const e of EXERCISES) {
    ins.run(e.id, e.objective, e.format, e.generator, JSON.stringify(e.params), e.title_de, e.instructions_de, e.difficulty ?? 1, e.time_target_ms ?? null, e.review === false ? 0 : 1);
    if (e.rubric) db.prepare('INSERT INTO exercise_rubrics(exercise_id,rubric_id) VALUES (?,?)').run(e.id, e.rubric);
  }
  // Wissensfragen ohne Generator: feste Fragen (hier: Gesund üben).
  const q = db.prepare('INSERT INTO exercise_questions(id,exercise_id,position,prompt_de,payload_json,answer_json,explanation_de) VALUES (?,?,?,?,?,?,?)');
  const health: [string, string[], number, string][] = [
    ['Was tust du, wenn beim Üben ein stechender Schmerz in Hand oder Unterarm auftritt?', ['Weiterspielen, bis die Übung sitzt', 'Langsamer weiterspielen', 'Sofort aufhören und pausieren; bei anhaltenden Beschwerden ärztlich abklären lassen'], 2,
      'Schmerz ist ein Warnsignal. Spielbedingte Beschwerden sind bei Musikern häufig; früh pausieren verhindert, dass aus einer Überlastung eine länger andauernde Verletzung wird.'],
    ['Nach mehreren Jahren Pause: Wie steigerst du die tägliche Spielzeit?', ['Von Anfang an so lange wie früher', 'Langsam, über Wochen, mit kurzen Einheiten und Pausen', 'Nur am Wochenende, dafür lange'], 1,
      'Sehnen und Muskulatur brauchen Zeit, sich wieder an die Belastung zu gewöhnen. Plötzliche Steigerungen der Übungsintensität gelten als Risikofaktor.'],
    ['Wie oft solltest du bei längeren Sitzungen eine kurze Pause einlegen?', ['Etwa alle 25–30 Minuten', 'Nie, Konzentration geht vor', 'Nur wenn die Finger taub werden'], 0,
      'Kurze Pausen entlasten Hände und Konzentration. Die genaue Zahl ist eine Faustregel, kein fester Grenzwert.'],
    ['Wofür ist Aufwärmen gedacht?', ['Um schneller zu werden', 'Um mit langsamen, entspannten Bewegungen in die Sitzung zu starten', 'Es ist überflüssig'], 1,
      'Aufwärmen bedeutet hier: ruhige, leichte Bewegungen und bewusstes Lösen von Spannung, bevor anspruchsvolle Technik geübt wird.'],
  ];
  health.forEach(([prompt, opts, ans, expl], i) => q.run(`q.tech.gesund.${i + 1}`, 'ex.tech.gesund', i + 1, prompt, JSON.stringify({ options: opts }), JSON.stringify({ index: ans }), expl));
  const FIXED_QUESTIONS = { ...STAGE1_QUESTIONS, ...STAGE2_QUESTIONS, ...WAVE2_QUESTIONS, ...WAVE3_QUESTIONS };
  for (const [exId, qs] of Object.entries(FIXED_QUESTIONS)) {
    if (!EXERCISES.some((e) => e.id === exId && e.generator === null)) throw new Error('Feste Fragen ohne passende Übung: ' + exId);
    qs.forEach(([prompt, opts, ans, expl], i) => {
      if (ans < 0 || ans >= opts.length || new Set(opts).size !== opts.length) throw new Error(`Frage ${exId} ${i + 1}: Antwort oder Optionen fehlerhaft`);
      q.run(`q.${exId.slice(3)}.${i + 1}`, exId, i + 1, prompt, JSON.stringify({ options: opts }), JSON.stringify({ index: ans }), expl);
    });
  }
  for (const e of EXERCISES) if (e.format === 'choice' && e.generator === null && e.id !== 'ex.tech.gesund' && !FIXED_QUESTIONS[e.id]) throw new Error('Übung ohne Fragen: ' + e.id);

  const s = db.prepare('INSERT INTO default_settings(key,value_json,description_de) VALUES (?,?,?)');
  for (const [k, v, d] of DEFAULT_SETTINGS) s.run(k, JSON.stringify(v), d);
}

// ---------------------------------------------------------------------------
// Lektionstexte (content/lessons) und Volltextsuche

function seedLessons(db: DatabaseSync, root: string) {
  const ids = (sql: string) => new Set((db.prepare(sql).all() as { id: string }[]).map((r) => r.id));
  const files = loadLessons(root, {
    lessons: ids('SELECT id FROM lessons'),
    references: ids('SELECT id FROM references_bib'),
    exercises: ids('SELECT id FROM exercises'),
    glossary: ids('SELECT id FROM glossary_terms'),
    objectives: ids('SELECT id FROM learning_objectives'),
  });
  const block = db.prepare('INSERT INTO content_blocks(lesson_id,position,kind,body_md,payload_json) VALUES (?,?,?,?,?)');
  const ref = db.prepare('INSERT INTO lesson_references(lesson_id,reference_id,locator) VALUES (?,?,?)');
  for (const f of files) {
    f.blocks.forEach((b, i) => block.run(f.lessonId, i + 1, b.kind, b.body,
      b.directives.length ? JSON.stringify(b.directives.map(({ name, attrs }) => ({ name, attrs }))) : null));
    for (const s of f.sources) ref.run(f.lessonId, s.id, s.locator);
  }
}

/** Entfernt Markdown-Zeichen und Direktiven, damit die Suche nur Text sieht. */
export function plainText(md: string): string {
  return md
    .replace(/^:::[a-zäöü]+(\{[^}]*\})?\s*$[\s\S]*?^:::\s*$/gm, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[*_`#>|]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function seedSearch(db: DatabaseSync) {
  const ins = db.prepare('INSERT INTO search_index(kind,ref,title,body) VALUES (?,?,?,?)');
  for (const r of db.prepare(`SELECT l.id, l.title_de, m.title_de AS module FROM lessons l JOIN modules m ON m.id=l.module_id`).all() as { id: string; title_de: string; module: string }[])
    ins.run('lesson', r.id, r.title_de, r.module);
  for (const r of db.prepare('SELECT id, text_de FROM learning_objectives').all() as { id: string; text_de: string }[])
    ins.run('objective', r.id, r.text_de, '');
  for (const r of db.prepare('SELECT id, term_de, term_en, definition_de FROM glossary_terms').all() as { id: string; term_de: string; term_en: string | null; definition_de: string }[])
    ins.run('glossary', r.id, r.term_de + (r.term_en ? ` (${r.term_en})` : ''), r.definition_de);
  for (const r of db.prepare(`SELECT b.lesson_id, l.title_de, group_concat(b.body_md, char(10)) AS body FROM content_blocks b JOIN lessons l ON l.id=b.lesson_id GROUP BY b.lesson_id`).all() as { lesson_id: string; title_de: string; body: string }[])
    ins.run('text', r.lesson_id, r.title_de, plainText(r.body));
  db.exec("INSERT INTO search_index(search_index) VALUES ('optimize')");
}

function seedMeta(db: DatabaseSync, lessonsRoot: string) {
  const hash = createHash('sha256');
  for (const f of ['COMPLETE_CURRICULUM.md', 'RESEARCH_REPORT.md']) hash.update(readFileSync(join(DOCS_ROOT, f)));
  hash.update(readFileSync(join(DB_ROOT, 'data/glossary.json')));
  for (const f of findLessonFiles(lessonsRoot)) hash.update(readFileSync(f));
  const m = db.prepare('INSERT INTO content_meta(key,value) VALUES (?,?)');
  m.run('content_version', CONTENT_VERSION);
  m.run('schema_version', '1');
  m.run('built_at', new Date().toISOString());
  m.run('source_sha256', hash.digest('hex'));
}

// CLI
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const out = resolve(process.argv[2] ?? join(DB_ROOT, 'out/content.sqlite'));
  const report = buildContentDb(out);
  console.log(`content.sqlite gebaut: ${out}`);
  for (const [t, c] of Object.entries(report.counts)) console.log(`  ${t.padEnd(28)} ${c}`);
  for (const w of report.warnings) console.warn('WARNUNG: ' + w);
}
