# THE GUITAR COMPENDIUM — Forschungsbericht (Phase 1)

*Stand: 30. November 2026 · Dokument 1 von 7 der vorbereitenden Planungsdokumente*

---

## 0. Zweck und Lesehinweise

Dieser Bericht bildet das Fundament für alle weiteren Phasen (Curriculum, Datenbank, Software, Design). Er beantwortet drei Fragen:

1. **Was weiß die Forschung** darüber, wie Erwachsene musikalisches Wissen, Hörfähigkeiten und motorische Fertigkeiten am besten erwerben und behalten?
2. **Was empfiehlt die etablierte Pädagogik** (Konservatorien, Universitäten, Lehrwerke) für Gitarre, Musiktheorie, Gehörbildung und Komposition?
3. **Welche Designentscheidungen** leiten wir daraus für das Compendium ab?

### Kennzeichnung der Aussagen

Jede inhaltliche Aussage ist mit einer der folgenden Markierungen versehen. Diese Trennung ist verbindlich für alle Folgedokumente.

| Marke | Bedeutung | Beispiel |
|---|---|---|
| **[F]** | **Etablierte Forschung** (empirische Befunde, Metaanalysen, peer-reviewte Studien) | Verteiltes Lernen verbessert das Behalten gegenüber massiertem Lernen. |
| **[F~]** | **Forschung mit Einschränkung**: Befund existiert, ist aber klein, uneinheitlich oder nicht direkt für Musik/Gitarre repliziert | Interleaving bei Musikern: wenige, kleine Studien. |
| **[P]** | **Pädagogische Empfehlung** aus anerkannten Lehrwerken und Lehrtraditionen, nicht notwendig empirisch geprüft | PIMA-Arpeggien vor Tremolo üben. |
| **[D]** | **Eigene Designentscheidung** für das Compendium, begründet, aber nicht durch Studien belegt | Beherrschungskriterium „95 % richtig unter 2 Sekunden". |

Quellen werden im Text als *(Autor Jahr)* zitiert und in Abschnitt 8 vollständig aufgeführt. Ich habe keine Quellen erfunden. In Abschnitt 8 ist vermerkt, welche Angaben in dieser Recherche online gegenprüft wurden und welche aus bibliografischem Standardwissen stammen und vor einer Zitation in Lektionstexten noch einmal gegengeprüft werden sollten.

### Sprache und Terminologie

Deutsch ist Hauptsprache; englische Fachbegriffe stehen in Klammern, wenn sie international gebräuchlich sind. **Eine Besonderheit, die das gesamte System betrifft:** Im deutschen Sprachraum heißt der Ton *B* (engl. B natural) **H**, und *B* bezeichnet den Ton *B♭*. Die Standardstimmung lautet deutsch **E – A – D – G – H – E**. Das Compendium muss beide Konventionen konsistent darstellen (siehe Abschnitt 2.9, [D]).

---

## 1. Forschungsbefunde

### 1.1 Lernwissenschaft (Learning Science)

Für jedes Prinzip: Befund, Übertragbarkeit auf Musik, konkrete Umsetzung im Compendium.

#### 1.1.1 Verteiltes Lernen (Spaced Repetition, Spacing Effect)

- **Befund [F]:** Über Hunderte Studien hinweg führt die Verteilung von Lerneinheiten über die Zeit zu besserem Langzeitbehalten als massiertes Lernen (Cepeda et al. 2006, Metaanalyse). Der optimale Abstand wächst mit dem gewünschten Behaltenszeitraum; für Behalten über Monate sind Abstände von Tagen bis Wochen günstiger als Stunden (Cepeda et al. 2008, „temporal ridgeline"). Dunlosky et al. (2013) bewerten verteiltes Üben als eine von nur zwei Lerntechniken mit „hohem Nutzen".
- **Übertragbarkeit [F~]:** Am stärksten belegt für deklaratives Wissen (Fakten, Begriffe, Zuordnungen). Für motorische Fertigkeiten gibt es ebenfalls Spacing-Effekte, die Datenlage für komplexe Instrumentalfertigkeiten ist aber dünner.
- **Algorithmen [F]:** Moderne Planer modellieren die Vergessenskurve pro Lernobjekt. Der offene Algorithmus **FSRS** (Free Spaced Repetition Scheduler) beruht auf einem Gedächtnismodell mit den Variablen Schwierigkeit, Stabilität und Abrufwahrscheinlichkeit und wurde in Ye, Su & Cao (2022, KDD) publiziert; er ist seit 2023 in Anki integriert und als TypeScript-Bibliothek (`ts-fsrs`, MIT-Lizenz) verfügbar. Ältere Alternative: SM-2 (Woźniak, 1990er). Half-Life Regression (Settles & Meeder 2016) ist ein weiteres publiziertes Modell.
- **Umsetzung [D]:**
  - Jedes überprüfbare Wissenselement wird zu einem **Review-Item** (z. B. „Ton auf 5. Saite, 7. Bund", „Intervall große Sexte aufwärts hören", „Akkordformel m7♭5").
  - Planung mit **FSRS** (lokal, quelloffen, keine externen Dienste). Ziel-Abrufwahrscheinlichkeit standardmäßig 90 %, einstellbar.
  - **Keine Streaks.** Fällige Reviews werden priorisiert, verpasste Tage werden nicht bestraft, sondern der Plan wird neu berechnet.
  - Antwortzeit wird mit erfasst, weil Musik **Flüssigkeit** verlangt, nicht nur Korrektheit (siehe 1.1.10).

#### 1.1.2 Abrufübung und aktives Erinnern (Retrieval Practice, Active Recall)

- **Befund [F]:** Sich selbst abzufragen verbessert das Langzeitbehalten stärker als wiederholtes Lesen („Testing Effect"; Roediger & Karpicke 2006; Karpicke & Roediger 2008). Dunlosky et al. (2013) stufen Übungstests als „hoher Nutzen" ein. Wiederholtes Lesen und Markieren haben dagegen geringen Nutzen.
- **Übertragbarkeit [F~]:** Gut übertragbar auf Theorie, Notenlesen, Griffbrettkenntnis. Für Gehörbildung ist jede Höraufgabe per Definition eine Abrufübung.
- **Umsetzung [D]:**
  - Jede Lektion endet mit einer **Abrufaufgabe ohne sichtbare Hilfe** (Text ausgeblendet).
  - Lektionen enthalten **eingestreute Fragen** („Bevor du weiterliest: Welche Töne bilden einen D-Dur-Dreiklang?").
  - Das interaktive Griffbrett hat einen **Testmodus** mit ausgeblendeten Tonnamen (in der Aufgabenstellung bereits gefordert).
  - Erklärungen erscheinen **nach** dem Abrufversuch, nicht davor („erst versuchen, dann nachsehen").

#### 1.1.3 Verschachteltes Üben (Interleaved Practice) und Kontextinterferenz

- **Befund [F]:** Gemischte Übungsreihenfolgen (ABCABC statt AAABBBCCC) verschlechtern oft die Leistung *während* des Übens, verbessern aber Behalten und Transfer: Kontextinterferenz im motorischen Lernen (Shea & Morgan 1979), Unterscheidungslernen bei Kategorien (Kornell & Bjork 2008), Mathematik (Rohrer & Taylor 2007). Bjork (1994) fasst dies als „wünschenswerte Erschwernisse" (Desirable Difficulties) zusammen; Soderstrom & Bjork (2015) betonen den Unterschied zwischen Übungsleistung und Lernen.
- **Musik [F~]:** Stambaugh (2011) fand bei Klarinettenschülern Vorteile randomisierter Übungspläne für das Behalten; Carter & Grahn (2016) fanden bei fortgeschrittenen Klarinettisten, dass verschachteltes Üben von Expertenjuroren besser bewertet wurde. Beide Studien sind klein.
- **Umsetzung [D]:**
  - **Gehörbildung:** Sobald zwei Kategorien einzeln unterscheidbar sind (z. B. Dur/Moll), werden sie gemischt. Isoliertes Üben nur in der Einführungsphase.
  - **Technik:** Tägliche Übungssitzung rotiert zwischen 3–4 technischen Inhalten statt eines langen Blocks.
  - **Transparenz:** Die Oberfläche erklärt, dass gemischtes Üben sich schwerer anfühlt, aber nachhaltiger ist, damit sinkende Übungsquoten nicht als Rückschritt missverstanden werden.

#### 1.1.4 Bewusstes Üben (Deliberate Practice)

- **Befund [F]:** Ericsson, Krampe & Tesch-Römer (1993) beschrieben bewusstes Üben als zielgerichtet, an der Leistungsgrenze, mit Rückmeldung und Konzentration, und fanden bei Violinisten einen Zusammenhang zwischen akkumulierter Übungszeit und Leistungsniveau.
- **Einschränkung [F]:** Die Metaanalyse von Macnamara, Hambrick & Oswald (2014) fand, dass bewusstes Üben im Bereich Musik etwa ein Fünftel der Leistungsvarianz erklärt. Es ist also wichtig, aber nicht alles. Duke, Simmons & Cash (2009) zeigten bei Klavierstudierenden, dass die *Qualität* des Übens (wie Fehler behandelt werden, ob präzise korrigiert wird) besser vorhersagte als die *Menge*.
- **Umsetzung [D]:**
  - Jede Übungssitzung hat ein **explizites, messbares Ziel** („Takt 5–8 bei ♩ = 72 dreimal fehlerfrei").
  - Das Übungsjournal fragt nicht nur „wie lange", sondern „was war das Ziel, was hat funktioniert, was war der Fehler".
  - Gezielte Fehlerbearbeitung: Wird ein Fehler wiederholt, schlägt das System eine isolierte Mikro-Übung vor (z. B. nur den Lagenwechsel).

#### 1.1.5 Progressive Schwierigkeit und Beherrschungslernen (Mastery Learning)

- **Befund [F]:** Bloom (1968) formulierte das Beherrschungslernen: Fortschritt erst nach nachgewiesener Beherrschung, mit korrektiven Schleifen. Spätere Übersichtsarbeiten fanden positive Effekte (u. a. Kulik, Kulik & Bangert-Drowns 1990). Computergestützte Systeme modellieren Beherrschung oft mit Knowledge Tracing (Corbett & Anderson 1994).
- **Umsetzung [D]:** Freischaltung von Modulen über **Beherrschungsnachweise**, nicht über Zeit oder Klickfortschritt. Allerdings mit **weichen Schranken**: Inhalte bleiben sichtbar und lesbar (Neugier ist erwünscht), Empfehlungen und Prüfungen folgen aber den Voraussetzungen.

#### 1.1.6 Kognitive Belastung (Cognitive Load Theory)

- **Befund [F]:** Das Arbeitsgedächtnis ist begrenzt; Instruktionsdesign sollte unnötige (extrinsische) Belastung reduzieren (Sweller 1988; Sweller, van Merriënboer & Paas 1998, 2019). Relevante Effekte: Lösungsbeispiel-Effekt (Worked Example), Split-Attention-Effekt, Redundanz-Effekt, und der **Expertise-Umkehr-Effekt** (Kalyuga et al. 2003): Was Anfängern hilft (ausführliche Anleitung), kann Fortgeschrittene behindern.
- **Umsetzung [D]:**
  - **Integrierte Darstellung:** Notation, Tabulatur und Griffbrett zeigen dasselbe Beispiel synchron nebeneinander (gegen Split Attention).
  - **Ausblendende Hilfen (Fading):** Erst vollständig gelöstes Beispiel, dann teilweise gelöst, dann eigenständig.
  - **Expertise-Umkehr:** Die Diagnostik bestimmt, ob ausführliche Erklärungen standardmäßig auf- oder zugeklappt sind. Für den Lernenden als Wiedereinsteiger wichtig: bekannte Inhalte kompakt, neue ausführlich.
  - **Eine neue Variable zur Zeit** bei motorischen Aufgaben: neuer Griff bei bekanntem Rhythmus, oder neuer Rhythmus bei bekanntem Griff.

#### 1.1.7 Motorisches Lernen (Motor Learning)

- **Phasenmodell [F]:** Fitts & Posner (1967): kognitive Phase → assoziative Phase → autonome Phase. Standardwerk: Schmidt, Lee et al., *Motor Control and Learning*.
- **Aufmerksamkeitsfokus [F]:** Ein externer Fokus (auf die Wirkung der Bewegung, z. B. den Klang) führt in vielen Studien zu besserem Lernen als ein interner Fokus (auf Körperteile) (Wulf 2013, Übersicht über 15 Jahre). Für Musik bedeutet das: In der autonomen Phase auf Klang und Phrase achten, nicht auf Fingerbewegungen. In der kognitiven Phase ist eine kurze interne Instruktion zur Haltung trotzdem nötig [P].
- **Rückmeldung [F]:** Die „Guidance-Hypothese" (Salmoni, Schmidt & Walter 1984): Zu häufige, sofortige Rückmeldung kann Abhängigkeit erzeugen; ausgedünnte oder zusammenfassende Rückmeldung fördert Behalten.
- **Schlaf und Konsolidierung [F]:** Motorische Sequenzen verbessern sich nach Schlaf ohne weiteres Üben (Walker et al. 2002); bei Klaviermelodien beobachteten Simmons & Duke (2006) Ähnliches.
- **Umsetzung [D]:**
  - **Tempo-Leiter:** Neue Passagen zuerst langsam fehlerfrei, dann stufenweise Tempo erhöhen, Kriterium „x-mal fehlerfrei in Folge" pro Stufe.
  - **Rückmeldung zum Zeitgefühl:** Rhythmustrainer zeigt Abweichungen in Millisekunden, aber im Lernmodus erst nach der Phrase, nicht pro Schlag (Guidance-Hypothese).
  - **Sitzungsabschluss:** Empfehlung, neue motorische Inhalte nicht unmittelbar vor dem Schlafengehen mit Störung durch ganz andere Bewegungsmuster zu überlagern, ist **nicht** belegt genug, um sie als Regel zu formulieren; stattdessen nur der Hinweis, dass Fortschritt oft am Folgetag sichtbar wird.

#### 1.1.8 Prozedurales versus deklaratives Wissen

- **Befund [F]:** Anderson (1982, ACT-Theorie): Fertigkeiten beginnen oft als deklaratives Wissen („der Ton auf der A-Saite im 3. Bund ist C") und werden durch Übung in prozedurales Wissen umgewandelt (Kompilation), das schnell und mühelos abläuft.
- **Konsequenz [D]:** Das Compendium trennt in der Datenstruktur **Konzepte** (deklarativ: Was ist eine Sexte?) von **Fertigkeiten** (prozedural/perzeptiv/motorisch: Sexte hören, Sexte greifen). Ein Konzept kann „verstanden" sein, während die zugehörige Fertigkeit noch schwach ist. Genau diese Unterscheidung macht die im Brief gewünschte Aussage möglich: *„Du verstehst Dur- und Molldreiklänge, aber das Hören von Umkehrungen ist noch schwach."*

#### 1.1.9 Rückmeldung (Feedback)

- **Befund [F]:** Rückmeldung hat im Mittel starke, aber sehr variable Effekte; ein bedeutender Anteil ist sogar negativ (Kluger & DeNisi 1996). Am wirksamsten ist Rückmeldung zu Aufgabe und Prozess, nicht zur Person (Hattie & Timperley 2007: „Wohin gehe ich? Wie komme ich voran? Was ist der nächste Schritt?").
- **Umsetzung [D]:** Rückmeldungen nennen **die konkrete Verwechslung** („Du hast eine kleine Sexte als Quinte gehört; beide klingen offen, aber die Sexte hat mehr Spannung"), nie bloß „falsch". Kein Lob für Klicks, keine Punktesysteme.

#### 1.1.10 Flüssigkeit (Fluency, Automatizität)

- **Befund [F~]:** In der Fertigkeitsforschung gilt Automatizität als Kennzeichen fortgeschrittener Phasen (Fitts & Posner 1967; Anderson 1982). Die Forderung des Briefs, Töne „ohne mentale Berechnung" zu erkennen, ist ein Flüssigkeitsziel.
- **Umsetzung [D]:** Beherrschung = **Genauigkeit UND Reaktionszeit**. Konkrete Zeitgrenzen sind Designentscheidungen (Abschnitt 6.3) und werden nach eigener Erfahrung kalibriert.

#### 1.1.11 Mentales Üben (Mental Practice)

- **Befund [F]:** Die Metaanalyse von Driskell, Copper & Moran (1994) fand positive Effekte mentalen Übens, kleiner als reales Üben, am größten bei kognitiven Aufgabenanteilen. Bei Pianisten verbesserte mentales Üben die Leistung, vor allem kombiniert mit realem Üben (Highben & Palmer 2004; Bernardi et al. 2013).
- **Umsetzung [D]:** Eigene Übungsform „**Stilles Üben**": Notentext lesen und die Griffe, Fingersätze und den Klang innerlich vorstellen, bevor gespielt wird. Sinnvoll für Fingersatzplanung, Lagenwechsel und Auswendiglernen. Gleichzeitig verknüpft mit dem Ziel „Ideen im Kopf auf die Gitarre bringen" (Audiation, siehe 1.6).

#### 1.1.12 Theorie und Praxis

- **Befund [F~]:** Es gibt keine robuste Evidenz, dass Theoriewissen allein spielerische oder hörende Fähigkeiten verbessert. Implizites Wissen über tonale Strukturen ist auch bei Nichtmusikern vorhanden (Bigand & Poulin-Charronnat 2006). Das legt nahe, dass Theorie dann wirkt, wenn sie mit **Klang und Bewegung verknüpft** wird.
- **Pädagogische Tradition [P]:** Gordons Music Learning Theory (Audiation vor Notation: „Sound before Sign"), Kodály (Singen und relative Solmisation vor Theorie), Dalcroze (Bewegung) und die moderne US-Universitätsausbildung (Theorie und Gehörbildung als gekoppelte Kurse, Karpinski 2000) verlangen alle eine Verbindung von Hören, Singen, Spielen und Benennen.
- **Umsetzung [D]:** **Vierfachkodierung**: Jedes Konzept erscheint als *Klang* (hören), *Zeichen* (Notation/Symbol), *Griff* (Griffbrett) und *Begriff* (Erklärung). Jede Lektion hat mindestens eine Hör- und eine Spielaufgabe, nicht nur Textfragen.

### 1.2 Musikspezifische Übungsforschung

- **Qualität vor Quantität [F]:** Duke, Simmons & Cash (2009): Die besten Übenden identifizierten Fehler präzise, wiederholten korrigierte Stellen, bis sie stabil waren, und variierten Tempo gezielt.
- **Übungsstrategien [F~]:** Lehmann, Sloboda & Woody (2007) fassen den Forschungsstand für Musiker zusammen (Übungsorganisation, Motivation, Auswendiglernen, Lampenfieber).
- **Blattspiel [F]:** Die Metaanalyse von Mishra (2014) zu Interventionen zur Verbesserung des Blattspiels und die Modelle von Kopiez & Lee (2006, 2008) zeigen: Blattspielfähigkeit hängt mit akkumulierter Blattspielerfahrung, Mustererkennung, Geschwindigkeit der Informationsverarbeitung und innerer Klangvorstellung zusammen. Sie ist eine eigenständige Fertigkeit, die durch spezifisches, viel Material umfassendes Üben wächst.
- **Gesundheit [F]:** Spielbedingte Beschwerden des Bewegungsapparats sind bei Musikern häufig (Zaza 1998). Fokale Dystonie ist selten, tritt aber bei Gitarristen auf; Risikofaktoren sind u. a. sehr hohe Übungsintensität und plötzliche Steigerungen (Altenmüller & Jabusch 2010).
- **Umsetzung [D]:** Übungsplanung mit eingebauten Pausen, **langsamer Steigerung der Übungsdauer** nach längerer Spielpause (der Lernende ist Wiedereinsteiger), Hinweis bei Schmerz die Übung abzubrechen. Kein medizinischer Rat, aber klare Grenzen.

### 1.3 Instrumentalpädagogik

#### 1.3.1 Klassische Gitarre [P]

Die etablierten Schulen teilen eine Progression: Haltung → Anschlag (Apoyando/Tirando, „rest stroke/free stroke") → PIMA-Arpeggien → Tonleitern in Lagen → zweistimmiges Spiel → Barré → Lagenwechsel → Bindungen (Legato) → Flageoletts → Tremolo → polyphone Literatur.

- **Aaron Shearer**, *Learning the Classic Guitar* (3 Bände): sehr systematisch, motorisch begründet, trennt Technik, Notenlesen und Musizieren.
- **Scott Tennant**, *Pumping Nylon*: technisches Kompendium (Anschlag, Arpeggien, Tremolo, Legato, Lagenwechsel), weit verbreitet.
- **Abel Carlevaro**, *School of Guitar* und die *Serie Didáctica*: Biomechanik, Einsatz der gesamten Arm- und Handkette, Fixierung und Präsentation der linken Hand.
- **Mauro Giuliani**, *120 Arpeggi* op. 1: Grundlage für die rechte Hand.
- **Etüdenliteratur** in aufsteigender Schwierigkeit: Carcassi op. 60, Sor (u. a. op. 31, op. 35, op. 60), Giuliani op. 50, Aguado, Brouwer (*Estudios sencillos*), Villa-Lobos (*12 Études*).
- **Prüfungsrahmen:** ABRSM, Trinity College London und andere Institutionen haben gestufte Gitarrenlehrpläne (Grade 1–8) mit Stücken, Tonleitern, Blattspiel und Gehörtests. Sie sind als Niveauskala nützlich, aber nicht als Curriculum.

#### 1.3.2 Akustische und E-Gitarre (Plektrum) [P]

- **William Leavitt**, *A Modern Method for Guitar* (Berklee, 3 Bände): integriert Notenlesen von Anfang an, Lagenspiel, Akkorde, Tonleitern. Ergänzend *Reading Studies for Guitar* und *Melodic Rhythms for Guitar*.
- **Plektrumtechnik:** Wechselschlag (Alternate Picking), Economy/Sweep Picking und Hybrid Picking. Systematische Analysen der Plektrumbewegung (z. B. Troy Grady, *Cracking the Code*, Online-Material) sind einflussreich, aber nicht peer-reviewt; als **[P]** behandeln.
- **E-Gitarre spezifisch:** Bendings, Vibrato, Dämpfen (Palm Mute, Muting mit beiden Händen), Klanggestaltung über Verstärker.

#### 1.3.3 Fingerstyle (Steelstring) [P]

Progression: Daumen-Wechselbass (Alternating Bass, Travis Picking) → Melodie über konstantem Bass → Arrangieren mit offenen Saiten → Chord-Melody → perkussive Techniken. Diese Linie ist vor allem in Lehrpraxis und Lehrbuchliteratur dokumentiert, kaum in empirischer Forschung. Die **klassische rechte Hand** (PIMA, Unabhängigkeit, Stimmführung) ist die technisch präziseste Grundlage und wird im Compendium als gemeinsamer Kern für klassisches und Steelstring-Fingerstyle genutzt [D].

#### 1.3.4 Jazzgitarre und Improvisation [P]

- **Mark Levine**, *The Jazz Theory Book*: Akkord-Skalen-Theorie, ii–V–I, Reharmonisierung, Standardformen.
- **Mick Goodrick**, *The Advancing Guitarist*: Griffbrett „einsaitig" und in Lagen denken, Mechanismen der Kreativität statt Patterns.
- **Ted Greene**, *Chord Chemistry*: Akkordvoicings, Drop-Voicings, Stimmführung auf der Gitarre.
- **Frank Sikora**, *Neue Jazz-Harmonielehre* (Schott): deutschsprachiges Standardwerk.
- **Methodische Linie:** Improvisation entwickelt sich in der Praxis typischerweise über (1) Imitation und Transkription, (2) Vokabular (Licks, Motive) in vielen Tonarten, (3) Akkordtöne treffen (Guide Tones: Terz und Septime), (4) Motivische Entwicklung, (5) freiere Formen. Empirisch ist die Reihenfolge wenig untersucht [P].

#### 1.3.5 Notenlesen und Blattspiel [P] + [F]

- Gitarrennoten werden im Violinschlüssel notiert und **klingen eine Oktave tiefer** als notiert (oktavierender Violinschlüssel, oft mit kleiner 8 unter dem Schlüssel). Ein Ton kann an bis zu fünf (bei 24 Bünden sogar sechs) Stellen gegriffen werden; die **Lagenwahl** ist daher eine eigene Lesekompetenz.
- Bewährtes Vorgehen (Leavitt, Shearer) [P]: Lesen **lagenweise** lernen (zuerst I. Lage, dann II., V., VII. usw.), Rhythmuslesen getrennt trainieren, viel leichtes Material statt wenig schweres.
- Forschung [F]: Menge an Blattspielerfahrung und Mustererkennung sind zentrale Prädiktoren (Kopiez & Lee 2008; Mishra 2014). Daraus folgt für das Compendium: **Generator für unbegrenzt viel neues, leichtes Lesematerial** statt weniger fixer Stücke [D].

#### 1.3.6 Interpretation [P]

Phrasierung, Agogik, Dynamik und Klangfarbe (Anschlagsort: sul ponticello / sul tasto) werden in den klassischen Schulen meist anhand der Literatur vermittelt. Das Compendium kann hier vor allem **analysierendes Hören** (Vergleich von Aufnahmen) und **reflektierte Selbstaufnahme** unterstützen.

### 1.4 Musiktheorie-Curricula

#### 1.4.1 Angloamerikanisches Universitätscurriculum [P]

Typische viersemestrige Sequenz (vgl. Kostka/Payne/Almén, *Tonal Harmony*; Aldwell/Schachter/Cadwallader, *Harmony and Voice Leading*; Laitz, *The Complete Musician*; Clendinning/Marvin, *The Musician's Guide*; das freie Lehrbuch *Open Music Theory*):

1. **Grundlagen (Fundamentals):** Notation, Rhythmus/Metrum, Tonleitern, Tonarten, Intervalle, Dreiklänge, Septakkorde.
2. **Diatonische Harmonik:** Stufenanalyse mit römischen Ziffern, Stimmführung im vierstimmigen Satz, Kadenzen, Phrasenmodell, Umkehrungen, Sequenzen.
3. **Chromatik:** Zwischendominanten (Secondary Dominants), Modulation, Modalmischung, Neapolitaner, übermäßige Sextakkorde.
4. **Form und Erweiterung:** Satz und Periode, Binär- und Ternärform, Sonatenform, Rondo (Caplin 1998); spätromantische Harmonik; Einführung in posttonale Musik.

Parallel dazu laufen **Gehörbildung und Blattsingen** (Aural Skills) als gekoppelte Kurse, sowie oft **Kontrapunkt** nach Fux (*Gradus ad Parnassum*, 1725; Gattungskontrapunkt / Species Counterpoint) oder Jeppesen.

Klassische Einzelautoren: **Piston** (*Harmony*, revidiert von DeVoto), **Schoenberg** (*Harmonielehre* 1911; *Structural Functions of Harmony*; *Fundamentals of Musical Composition*).

#### 1.4.2 Deutschsprachige Tradition [P]

Für den Lernenden relevant, weil deutschsprachige Literatur und Hochschulen anders analysieren:

- **Funktionstheorie** (nach Hugo Riemann, systematisiert von Wilhelm Maler): Akkorde werden als **T, S, D** und deren Varianten bezeichnet (z. B. Tp = Tonikaparallele, Dv = verkürzte Dominante). Standardlehrwerk: **Diether de la Motte**, *Harmonielehre* (Bärenreiter/dtv).
- **Stufentheorie** (römische Ziffern) ist international und im Jazz/Pop dominant.
- **Weitere Werke:** de la Motte, *Kontrapunkt*; Hindemith, *Unterweisung im Tonsatz*; Ziegenrücker, *ABC Musik* (Allgemeine Musiklehre).

**Designentscheidung [D]:** Das Compendium lehrt **primär die Stufentheorie** (römische Ziffern), weil sie im Brief ausdrücklich gefordert wird, international anschlussfähig ist und nahtlos in Jazz- und Pop-Harmonik übergeht. **Funktionssymbole werden parallel angezeigt** (T/S/D mit Erklärung der Parallelen), sodass deutschsprachige Literatur lesbar bleibt. Beide Systeme beschreiben dieselben Phänomene mit unterschiedlicher Logik; das wird explizit thematisiert.

#### 1.4.3 Jazz- und Populärharmonik [P]

Berklee-Tradition und Levine: Akkordsymbole (Cmaj7, C7♯11, C7alt), Akkord-Skalen-Beziehungen, Tensions, Substitutionen (Tritonussubstitution), Modal Interchange, Reharmonisierung. Für Pop/Rock zusätzlich modale und bluesbasierte Harmonik, die mit klassischer Funktionsharmonik nur teilweise beschreibbar ist.

#### 1.4.4 Prüfungsinstitutionen und Online-Ressourcen

- **ABRSM** und **Trinity College London**: gestufte Theorieprüfungen (Grade 1–8) als externe Niveauorientierung [P].
- **musictheory.net** (Ricci Adams): kostenlose, präzise Übungen zu Grundlagen; gutes Vorbild für Übungsformate.
- **Open Music Theory** (Gotham et al., Version 2): freies, peer-geprüftes Lehrbuch mit CC-Lizenz. **Wichtig für Phase 9:** Inhalte können unter Beachtung der Lizenz als Referenz und ggf. Grundlage genutzt werden.

### 1.5 Komposition, Kontrapunkt, Arrangement [P]

- **Komposition:** Schoenberg, *Fundamentals of Musical Composition* (Motiv, Phrase, Satz, Periode, Entwicklung). Caplin, *Classical Form* (formale Funktionen).
- **Kontrapunkt:** Fux / Mann (*The Study of Counterpoint*), Jeppesen, de la Motte. Die fünf Gattungen sind seit fast 300 Jahren die Standardprogression.
- **Arrangement für Gitarre:** Wenig systematische Fachliteratur; Praxiswissen aus Chord-Melody-Methoden, Greene, und klassischer Bearbeitungspraxis (Tárrega, Segovia, Barrios). **Lücke** (siehe Abschnitt 9).
- **Musikpsychologische Hintergründe** für Spannung/Auflösung und Erwartung: Huron, *Sweet Anticipation* (2006); Krumhansl, *Cognitive Foundations of Musical Pitch* (1990, Tonhierarchien) [F].

### 1.6 Gehörbildung (Ear Training, Aural Skills)

#### 1.6.1 Forschungsstand

- **Relatives vs. absolutes Gehör [F]:** Relatives Gehör ist das realistische und musikalisch relevantere Ziel. Absolutes Gehör ist bei Erwachsenen schwer erlernbar; Van Hedger et al. (2019) zeigten, dass *einige* Erwachsene es mit intensivem Training in begrenztem Umfang erwerben. **[D]:** Kein Ziel des Compendiums; optionales „Tonhöhengedächtnis" (z. B. die Leersaiten innerlich kennen) bleibt erlaubt.
- **Intervalllernen ist langsam [F]:** Little, Cheng & Wright (2019) zeigten, dass Erwachsene Intervallunterscheidung lernen, dass dies aber viel Übung erfordert und dass Übungsphasen kombiniert mit reiner Hörexposition wirksam waren. Konsequenz: Realistische Erwartungen und viele kurze Sitzungen.
- **Tonalität [F]:** Hörer verarbeiten Töne relativ zu einem tonalen Zentrum (Krumhansl 1990). Implizite tonale Kompetenz ist verbreitet (Bigand & Poulin-Charronnat 2006).
- **Kontur [F]:** Melodien werden zunächst über ihre Kontur (auf/ab) erinnert, bevor genaue Intervalle gespeichert werden (Dowling 1978).

#### 1.6.2 Pädagogische Ansätze [P]

- **Karpinski** (*Aural Skills Acquisition*, 2000; *Manual for Ear Training and Sight Singing*, 2007): Unterscheidung von Hören, Gedächtnis, Verstehen und Notieren; Diktat als mehrstufiger Prozess (Extraktion → Kurzzeitgedächtnis → Verstehen → Notation); Betonung des **Hörens von Skalenstufen im tonalen Kontext** statt isolierter Intervallketten.
- **Relative Solmisation** (bewegliches Do, Kodály-Tradition) oder Skalenstufenzahlen (1–7): fördert funktionales Hören.
- **Rhythmussilben:** Takadimi (Hoffman, Pelto & White 1996), ein schlagbasiertes System, das einfache und zusammengesetzte Taktarten konsistent abbildet.
- **Gordon:** Audiation als Fähigkeit, Musik innerlich zu hören und zu verstehen; Lernsequenz von Hören/Singen hin zu Symbolen.
- **Universitärer Standard:** Intervalle → Akkordqualitäten → Skalenstufen in Melodien → Bassverlauf und Kadenzen → harmonisches Diktat → Transkription.

#### 1.6.3 Abgeleitete Methodik [D]

Zwei parallel laufende Stränge, die sich gegenseitig stützen:

1. **Kontextfreier Strang** (Intervalle, Akkordqualitäten): schnell messbar, gut für Spaced Repetition, aber allein nicht ausreichend.
2. **Funktionaler Strang** (Skalenstufen nach einer Kadenz): Eine Kadenz etabliert die Tonart, dann wird ein Ton gespielt, der als Stufe erkannt werden muss. Wird zu Melodiediktat, Bassdiktat und Akkordfolgen ausgebaut.

Zusätzlich **Singen**: Jede Hörübung hat eine optionale „Nachsingen"-Variante; mit Mikrofon und Tonhöhenerkennung (z. B. YIN-Algorithmus, de Cheveigné & Kawahara 2002) prüfbar, ohne externe Dienste.

Progression im Detail: siehe Abschnitt 3 und 5.4.

### 1.7 Gitarrenspezifisches Wissen

#### 1.7.1 Stimmungen [P/Fakten]

- **Standardstimmung:** E2 – A2 – D3 – G3 – H3 (B3) – E4 (wissenschaftliche Tonhöhennotation; klingende Höhe). Abstände: Quarte, Quarte, Quarte, **große Terz** (G–H), Quarte. Diese Unregelmäßigkeit zwischen 3. und 2. Saite verschiebt jedes Griffmuster, das diese Saitengrenze überquert, um einen Bund. Das ist der wichtigste Einzelfakt für Griffbrettlogik.
- **Alternative Stimmungen:** Drop D (D–A–D–G–H–E), DADGAD, Open G (D–G–D–G–H–D), Open D (D–A–D–F♯–A–D), Halbton tiefer (E♭-Stimmung). Das Datenmodell muss Stimmungen als Daten führen, damit Griffbrett, Akkorde und Skalen für jede Stimmung berechnet werden [D].

#### 1.7.2 Griffbrettkenntnis [P]

Bewährte, sich ergänzende Methoden:

- **Natürliche Töne auf 6. und 5. Saite** zuerst (Grundtöne für Barré-Akkorde).
- **Oktavmuster** (zwei Saiten höher, zwei Bünde weiter; drei Saiten höher bzw. bei Überquerung der G-H-Grenze ein Bund mehr).
- **Ein-Saiten-Denken** (Goodrick): Tonleitern horizontal auf einer Saite.
- **Positionsdenken:** CAGED, Drei-Töne-pro-Saite (3NPS).
- **Ein-Ton-alle-Orte-Übung:** einen Ton (z. B. alle Cs) auf allen Saiten finden, im Metronomtempo.

**CAGED [P]:** Die fünf offenen Akkordformen C, A, G, E, D werden verschoben und verbinden sich zu fünf überlappenden Positionen, die das ganze Griffbrett abdecken. Popularisiert u. a. durch Bill Edwards' *Fretboard Logic*. Stärken: Verknüpfung von Akkord, Arpeggio und Tonleiter um einen Grundton. Schwächen: Bei manchen Lehrenden umstritten, weil es Formdenken statt Tondenken fördern kann. **[D]:** CAGED wird gelehrt, aber immer mit **Intervallbeschriftung** (1, 3, 5) statt nur Formen.

**3NPS [P]:** Sieben Positionen, gleichmäßige Fingersätze, günstig für Legato und schnelles Wechselschlagspiel; größere Spreizungen.

#### 1.7.3 Akkordvoicings [P/Fakten]

- **Offene Akkorde**, **Barré-Akkorde** (E- und A-Form), **Triaden auf Saitengruppen** (z. B. 1-2-3, 2-3-4, 3-4-5, 4-5-6), **Drop-2** und **Drop-3** Voicings für Septakkorde (Drop-2: die zweithöchste Stimme einer Engführung eine Oktave tiefer; Drop-3: die dritthöchste), **Shell Voicings** (1-3-7 / 1-7-3), Quartvoicings.
- Ted Greene und Levine sind Referenzen.

#### 1.7.4 Technik der rechten Hand

- **Klassisch [P]:** PIMA (pulgar, índice, medio, anular), Apoyando vs. Tirando, Nagelform, Anschlagsort, Arpeggien (Giuliani), Tremolo (p-a-m-i), Rasgueado.
- **Plektrum [P]:** Wechselschlag, Economy Picking, Sweep Picking, Hybrid Picking (Plektrum + m, a), Saitenwechsel (inside/outside picking).
- **Fingerstyle Steelstring [P]:** Daumen als unabhängiger Taktgeber, Travis Picking, perkussive Schläge.

#### 1.7.5 Technik der linken Hand [P]

Fingersetzen direkt hinter dem Bundstäbchen, minimaler Druck, Fingerunabhängigkeit (Spinnenübungen, „Permutationsübungen"), Barré, Lagenwechsel (Leitfinger, Gleitfinger), Bindungen (Hammer-on, Pull-off), Slides, Bendings, Vibrato (klassisch axial vs. E-Gitarre radial), natürliche und künstliche Flageoletts.

#### 1.7.6 Ergonomie [F] + [P]

Belege für hohe Prävalenz spielbedingter Beschwerden (Zaza 1998), Risiko fokaler Dystonie (Altenmüller & Jabusch 2010). Pädagogisch [P]: entspannte Haltung, Fußbank oder Gitarrenstütze (klassisch), neutrale Handgelenksstellung, Pausen, langsame Steigerung. Das Compendium kann Haltung nicht prüfen (siehe Lücken).

---

## 2. Empfohlener pädagogischer Ansatz

Die folgenden Prinzipien sind die Leitlinien für alle Folgephasen. Die Markierung zeigt, worauf sie beruhen.

1. **Diagnose vor Unterricht** [F für Expertise-Umkehr, D für Umsetzung]: Bekanntes wird geprüft und übersprungen, nicht wiederholt.
2. **Beherrschung statt Fortschrittsbalken** [F, Bloom]: Freischaltung durch Nachweis. Gelesene Lektionen gelten nicht als gelernt.
3. **Klang vor Symbol, Symbol mit Griff** [P, Gordon/Kodály; F~ zu Theorie/Praxis]: Vierfachkodierung (Klang, Zeichen, Griff, Begriff).
4. **Abrufen statt Wiederlesen** [F]: Jede Einheit endet mit Abruf ohne Hilfe.
5. **Verteilen und Mischen** [F]: FSRS für alle prüfbaren Items; verschachtelte Übungssätze nach der Einführung.
6. **Genauigkeit und Flüssigkeit** [D auf Basis F~]: Reaktionszeit ist Teil der Beherrschung.
7. **Konzept und Fertigkeit getrennt modellieren** [F, Anderson]: Verstehen ≠ Können.
8. **Präzise, verzögerte Rückmeldung bei Motorik, sofortige bei Wissen** [F, Guidance-Hypothese; Hattie & Timperley].
9. **Qualitätsorientiertes Üben** [F, Duke et al.]: Ziele pro Sitzung, Fehleranalyse, Tempo-Leitern.
10. **Spiralcurriculum** [P, Bruner]: Themen kehren auf höherer Stufe wieder (z. B. Dreiklänge: Bau → Umkehrungen → Stimmführung → Voicings → Reharmonisierung).
11. **Musik als Ziel jeder Übung** [P]: Jede technische Übung wird mit einem musikalischen Kontext (Stück, Etüde, Progression) verknüpft.
12. **Gesundheit und Nachhaltigkeit** [F]: Langsame Laststeigerung, Pausen, keine Streaks.
13. **Zweisprachige Terminologie und Notenbenennung** [D]: H/B-Konvention umschaltbar, aber Standard ist **deutsch (H)** mit internationalem Namen bei Bedarf in Klammern, z. B. „H (B)". Akkordsymbole folgen der internationalen Konvention (Bm, B♭maj7), weil sie in Leadsheets so erscheinen; die Oberfläche zeigt bei „B" immer, ob B♭ oder H gemeint ist. Diese Entscheidung sollte der Lernende bestätigen (siehe Abschnitt 10.7).

---

## 3. Vorgeschlagene Lernsequenz

Der Brief nennt sieben Stufen. Ich behalte sie bei, präzisiere sie aber als **parallele Stränge mit Beherrschungsschwellen** statt einer linearen Folge [D]. Grund: Gehörbildung, Technik und Theorie sollten von Anfang an gleichzeitig wachsen (Abschnitt 1.1.12), sonst entsteht genau die Lücke zwischen Wissen und Können, die vermieden werden soll.

### 3.1 Sieben Stufen × sechs Stränge

| Stufe | Theorie | Griffbrett & Lesen | Gehör | Technik | Fingerstyle | Kreativ |
|---|---|---|---|---|---|---|
| **I Fundament** | Notation, Rhythmus, Intervalle (Namen, Größe), Dur-Tonleiter, Dreiklänge | Töne 6./5. Saite, dann alle; I. Lage lesen; Tab und Akkorddiagramme | Hoch/tief, Kontur, Dur/Moll-Dreiklang, Puls und Unterteilung | Haltung, Anschlag, Wechselschlag, offene Akkorde, erste Barrés | PIMA-Grundmuster, Daumen-Grundschlag | Kurze Melodien über zwei Akkorde |
| **II Strukturen** | Tonarten, Quintenzirkel, Moll-Formen, Septakkorde, Stufenakkorde, Kadenzen | Oktavmuster, CAGED, V. Lage lesen | Alle Intervalle melodisch, Skalenstufen 1–5 im Kontext | Barré sicher, Bindungen, Lagenwechsel | Wechselbass, Travis Picking | Akkordfolgen bauen (I–IV–V–vi) |
| **III Wahrnehmung** | Umkehrungen, Generalbass-Grundlagen | 3NPS, Triaden auf Saitengruppen | Harmonische Intervalle, Septakkordqualitäten, Bassläufe, Melodiediktat | Rhythmuspräzision, Synkopen, Muting | Melodie über Bass | Motiv und Variation |
| **IV Gitarrist** | Stimmführung (vierstimmiger Satz), Phrasenmodell | Blattspiel in II., VII. Lage; ganzes Griffbrett | Kadenzen, Akkordfolgen I–IV–V–vi, Rhythmusdiktat | Tonleitertechnik, Arpeggien, Vibrato, Flageolett | Zweistimmiges Spiel, leichte Literatur | Einfache Arrangements |
| **V Fortgeschrittene Musikalität** | Zwischendominanten, Modalmischung, Modulation, Jazz-Harmonik | Drop-2/3, Shell-Voicings | Zwischendominanten hören, Umkehrungen hören, Transkription | Economy/Hybrid Picking, Legato, Tempo-Ausbau | Chord-Melody, polyphone Literatur | Improvisation (Guide Tones, Motive) |
| **VI Eigenständiges Schaffen** | Kontrapunkt (Gattungen 1–5), Formenlehre | Lesen polyphoner Sätze | Harmonisches Diktat, mehrstimmige Transkription | Tremolo, Sweep, fortgeschrittene Literatur | Fortgeschrittenes Arrangement | Komposition kleiner Formen, Arrangements |
| **VII Fortgeschrittene Theorie** | Neapolitaner, übermäßige Sextakkorde, chromatische Mediantik, Spätromantik, Posttonales | Freies Lesen | Komplexe Transkription | Repertoirepflege | Konzertrepertoire | Größere Formen, Analyseprojekte |

Musikgeschichte (Disziplin IX) läuft **als Kontextstrang** durch alle Stufen: Wenn eine Technik oder Harmonik eingeführt wird, wird ihre historische Herkunft erzählt (z. B. Kontrapunkt → Renaissance/Barock; Zwischendominanten → Klassik/Romantik; Tritonussubstitution → Bebop) [D].

### 3.2 Was der Lernende wahrscheinlich überspringen kann

Ohne Diagnose ist dies eine Vermutung [D]: Der Lernende hat früher gespielt, hat Grundrhythmusgefühl und vermutlich motorische Grundlagen (offene Akkorde, Anschlag). Wahrscheinlich ist ein **schneller Durchgang durch Stufe I** mit Fokus auf Notenlesen, Akkordsymbole und Griffbrettnoten, während Technikgrundlagen nur geprüft werden. Die Diagnostik (6.2) entscheidet.

---

## 4. Abhängigkeiten zwischen den Themen

### 4.1 Kernabhängigkeiten (harte Voraussetzungen)

```
Notenzeichen & Rhythmus ──► Notenlesen ──► Blattspiel
        │
Halbton/Ganzton ──► Intervalle ──► Tonleitern ──► Tonarten/Quintenzirkel
                        │              │                │
                        ▼              ▼                ▼
                   Dreiklänge ──► Stufenakkorde ──► Funktionsharmonik ──► Chromatische Harmonik
                        │              │                │                        │
                        ▼              ▼                ▼                        ▼
                  Septakkorde ──► Voicings ──► Stimmführung ──► Kontrapunkt ──► Komposition/Arrangement

Griffbrett-Töne ──► Oktavmuster ──► CAGED/3NPS ──► Voicings auf dem Griffbrett ──► Chord-Melody
Leersaiten & Stimmung ──┘

Hören: Kontur ──► Intervalle (mel.) ──► Intervalle (harm.) ──► Akkordqualitäten ──► Umkehrungen
          └──► Skalenstufen im Kontext ──► Melodiediktat ──► Bass ──► Kadenzen ──► Harmonisches Diktat ──► Transkription

Technik: Haltung ──► Anschlag ──► Fingerunabhängigkeit ──► Barré ──► Lagenwechsel ──► Fortgeschrittene Technik
Fingerstyle: PIMA ──► Daumenunabhängigkeit ──► Wechselbass ──► Melodie + Bass ──► Polyphonie ──► Arrangement
```

### 4.2 Weiche Abhängigkeiten (empfohlen, nicht zwingend)

- Gehörbildung „Akkordqualitäten" profitiert davon, dass der Akkordbau theoretisch verstanden ist.
- Improvisation profitiert von Griffbrettkenntnis und Guide-Tone-Hören.
- Arrangement setzt Chord-Melody-Technik und Stimmführung voraus.

### 4.3 Modellierung [D]

Abhängigkeiten werden als **gerichteter azyklischer Graph** auf der Ebene von *Lernzielen* (nicht nur Modulen) gespeichert, mit Typ `hart` oder `weich` und einer Mindestbeherrschung. Das erlaubt präzise Empfehlungen („Für Drop-2-Voicings fehlt dir noch: Septakkorde in Engführung benennen").

---

## 5. Empfohlene Übungen

Alle Übungsarten sind so gewählt, dass sie **in einer lokalen Webanwendung ohne kostenpflichtige Dienste** umsetzbar sind. „Automatisch prüfbar" bedeutet: die Anwendung kann richtig/falsch und Zeit messen; „selbstbewertet" bedeutet: der Lernende bewertet nach Kriterien, ggf. mit Aufnahme.

### 5.1 Theorie

| Übung | Beschreibung | Prüfung |
|---|---|---|
| Intervall bestimmen | Zwei Noten im System → Intervall benennen (Größe + Qualität) | automatisch |
| Intervall konstruieren | Ausgangston + Intervall → Zielton notieren | automatisch |
| Akkord buchstabieren | Akkordsymbol → Töne nennen (z. B. F♯m7♭5 = F♯ A C E) | automatisch |
| Akkord bestimmen | Töne/Notation → Symbol und Umkehrung | automatisch |
| Tonart & Vorzeichen | Vorzeichen ↔ Tonart, Paralleltonart | automatisch |
| Stufenanalyse | Progression → römische Ziffern und Funktion | automatisch |
| Stimmführung | Vierstimmiger Satz mit Regelprüfung (Parallelen, Stimmumfang, Leittonauflösung) | automatisch (regelbasiert) + Erklärung |
| Kontrapunkt | Gattungsübungen über Cantus firmus, Regelprüfung | automatisch (regelbasiert) |
| Formanalyse | Formteile in einem Stück markieren | selbstbewertet mit Musterlösung |

### 5.2 Griffbrett

| Übung | Beschreibung | Prüfung |
|---|---|---|
| Ton → Ort | „Zeige alle G auf der 4. Saite / im ganzen Griffbrett" (Klick) | automatisch + Zeit |
| Ort → Ton | Markierte Position → Tonname | automatisch + Zeit |
| Intervall auf dem Griffbrett | Ausgangston + Intervall → Zielposition | automatisch |
| Akkordtöne finden | Alle Terzen eines Akkords markieren | automatisch |
| Instrument-Übung „Ton-Rundgang" | Am Instrument: z. B. alle Cs im Metronomtakt spielen | Mikrofon (Tonhöhe) oder selbstbewertet |

### 5.3 Lesen

| Übung | Beschreibung | Prüfung |
|---|---|---|
| Notennamen | Note im System → Name (später mit Zeitlimit) | automatisch |
| Note → Griffbrett | Note im System → Position in vorgegebener Lage | automatisch |
| Rhythmus lesen | Rhythmus mitklopfen (Tastatur/Touch) zum Metronom | automatisch (Timing in ms) |
| Blattspiel-Generator | Unendlich viele kurze Phrasen nach Lage, Tonart, Rhythmusniveau | Mikrofon oder selbstbewertet |
| Tab ↔ Notation | Tab in Notation übertragen und umgekehrt | automatisch |

### 5.4 Gehörbildung (Progression)

1. Hoch/tief, Kontur (auf/ab/gleich) einer Dreitonfolge.
2. Puls finden, Unterteilung (2, 3, 4), Rhythmusmuster nachklopfen.
3. Dur/Moll-Dreiklang (harmonisch und arpeggiert).
4. Skalenstufen 1, 3, 5 nach Kadenz → dann 1–5 → dann alle diatonischen → dann chromatische.
5. Intervalle melodisch aufwärts, Paare mit maximalem Kontrast zuerst (z. B. Prime/Oktave, Quinte/Terz), schrittweise alle 13 (inkl. Prime und Oktave), dann abwärts, dann harmonisch.
6. Akkordqualitäten: Dur, Moll, vermindert, übermäßig, sus2/sus4; dann maj7, 7, m7, m7♭5, °7; dann Erweiterungen.
7. Umkehrungen (Basston bestimmen).
8. Kadenzen (authentisch, plagal, Halbschluss, Trugschluss).
9. Bassverlauf, dann Akkordfolgen (zuerst I, IV, V, dann vi, ii, iii, dann Zwischendominanten).
10. Melodiediktat (2 Takte → 8 Takte), Rhythmusdiktat.
11. Transkription echter Musik (mit Verlangsamung ohne Tonhöhenänderung).

Jede Stufe hat eine Beherrschungsschwelle (siehe 6.3) [D]. Klangquelle: synthetisierter Gitarren- bzw. Klavierklang per Web Audio; **Variation** von Register, Klangfarbe und Grundton ist wichtig, damit nicht ein einzelnes Klangmerkmal auswendig gelernt wird [P].

### 5.5 Technik

| Bereich | Kernübungen (Quelle) |
|---|---|
| Linke Hand | Chromatische Fingerübungen in Permutationen (Tennant, Carlevaro), Ligados, Barré-Aufbau, Lagenwechsel mit Leitfinger |
| Rechte Hand klassisch | Giuliani op. 1 Auswahl, Apoyando/Tirando-Wechsel, Tremolo-Aufbau (Tennant) |
| Plektrum | Wechselschlag auf einer Saite → Saitenwechsel → Tonleitern; Economy und Hybrid Picking später (Leavitt) |
| Rhythmus | Metronom auf 2 und 4, Metronom nur auf Takt 1, Lückentraining (Metronom setzt aus), Polyrhythmen 3:2, 4:3 |
| Ausdruck | Dynamikstufen auf einem Ton, Vibrato-Breite und -Geschwindigkeit, Klangfarbe durch Anschlagsort |

Jede technische Übung hat: Zweck, Ausführungsbeschreibung, häufige Fehler, Starttempo, Zieltempo, Kriterium [D].

### 5.6 Fingerstyle (eigenes Curriculum)

1. PIMA-Arpeggien auf Leersaiten → mit Akkorden.
2. Daumen allein: Grundton-Bass auf Viertel, dann Wechselbass (Grundton–Quinte).
3. Travis Picking: Wechselbass + Finger auf den Zählzeiten „und".
4. Melodie auf Zählzeiten über Wechselbass (ein Melodieton pro Schlag) → synkopierte Melodie.
5. Zweistimmige Etüden (klassisch: Carcassi, Sor; Steelstring: Folk-Arrangements).
6. Chord-Melody: Melodie oben, Akkord darunter, Voicings anpassen.
7. Polyphonie: zwei unabhängige Linien (Bach-Bearbeitungen in leichter Fassung).
8. Perkussive Elemente, Arrangements eigener Stücke.

### 5.7 Komposition und Arrangement

Motiv erfinden → variieren (Umkehrung, Krebs, Augmentation, Sequenz) → Satz/Periode bauen → harmonisieren → für Gitarre setzen. Arrangement-Übung: Volkslied-Melodie → (a) Melodie + Grundton-Bass, (b) + Akkordtöne, (c) Chord-Melody, (d) mit Wechselbass.

---

## 6. Assessment-Methoden

### 6.1 Arten der Leistungsfeststellung [D auf Basis F]

| Art | Zweck | Zeitpunkt |
|---|---|---|
| **Diagnostik** (Einstufung) | Vorwissen ermitteln, Startpunkt pro Strang | Einmalig zu Beginn, dann vierteljährlich |
| **Formativ** (in Lektionen) | Verständnis prüfen, Abrufübung | Während jeder Lektion |
| **Beherrschungsprüfung** | Lernziel als beherrscht markieren | Am Ende einer Lektion/eines Moduls |
| **Review** (Spaced Repetition) | Behalten sichern | Nach FSRS-Plan |
| **Praxisnachweis** | Motorische/musikalische Fertigkeit | Selbstbewertung nach Rubrik + optional Aufnahme, Mikrofon |
| **Meilenstein** | Stufenübergreifende Integration (z. B. Stück spielen + analysieren + Teile transkribieren) | Ende jeder Stufe |

### 6.2 Diagnostik-Design [D]

- **Adaptiv:** Pro Strang beginnt der Test mittelschwer; bei richtigen Antworten steigt die Schwierigkeit, bei Fehlern sinkt sie (vereinfachtes adaptives Testen). Abbruch, sobald die Grenze pro Bereich stabil ist. Ziel: Gesamtdauer 45–60 Minuten, aufteilbar auf mehrere Sitzungen.
- **Bereiche:** Notenlesen (Violinschlüssel, Rhythmus), Akkordsymbole und -diagramme, Griffbrett-Töne, Intervalle (Theorie), Tonleitern/Tonarten, Akkordbau, Harmonik, Gehör (Intervalle, Akkordqualitäten, Skalenstufen), Rhythmus (Nachklopfen), Technik (Selbsteinschätzung mit konkreten Aufgaben: „Kannst du einen F-Dur-Barré so greifen, dass alle sechs Saiten klar klingen?").
- **Unterscheidung „vergessen" vs. „nie gelernt":** Bei Fehlern zeigt das System die Lösung und fragt: „Erkennst du das wieder?" Wiedererkennung ist ein Hinweis auf schnell reaktivierbares Wissen; solche Items bekommen kurze Wiederholung statt voller Lektion. Diese Heuristik ist plausibel, aber nicht validiert.
- **Ergebnis:** Profil pro Lernziel mit Zustand `unbekannt`, `vergessen/reaktivierbar`, `unsicher`, `beherrscht`, und daraus ein individueller Startplan.

### 6.3 Beherrschungskriterien [D]

Vorläufige Schwellen, nach Erfahrung zu kalibrieren:

| Fertigkeitstyp | Kriterium „beherrscht" |
|---|---|
| Deklarativ (Begriffe, Formeln) | ≥ 90 % richtig in gemischter Abfrage, an zwei verschiedenen Tagen |
| Flüssigkeit (Griffbrett, Notennamen) | ≥ 95 % richtig, Median-Reaktionszeit ≤ 2 s (später ≤ 1 s) |
| Gehör (Kategorien) | ≥ 85–90 % richtig über ≥ 30 gemischte Aufgaben mit wechselndem Grundton und Register |
| Rhythmus | Mittlere Abweichung ≤ 30 ms und kein Fehler im Muster (Werte sind Startannahme) |
| Motorik | Vorgegebenes Tempo, x-mal fehlerfrei in Folge, an zwei Tagen (Selbstbewertung nach Rubrik) |
| Analyse/Komposition | Rubrik mit Musterlösung, Selbstbewertung |

### 6.4 Beherrschungsmodell [D]

Pro Lernziel wird ein Beherrschungswert (0–1) gepflegt, der aus Prüfungsergebnissen, Review-Ergebnissen (FSRS-Abrufwahrscheinlichkeit) und Zeit seit letzter Prüfung berechnet wird. Erste Version: transparente gewichtete Regel statt eines undurchsichtigen Modells, damit Empfehlungen erklärbar bleiben („weil du die letzten 3 von 5 Umkehrungen falsch gehört hast").

### 6.5 Fehleranalyse [D]

Fehler werden als **Verwechslungspaare** gespeichert (z. B. „gehört: Quarte, richtig: Quinte"). Eine Verwechslungsmatrix pro Bereich zeigt systematische Schwächen und steuert gezielte Unterscheidungsübungen (nur die zwei verwechselten Kategorien im Wechsel).

---

## 7. Empfohlene Lernfrequenz

**Was die Forschung sagt [F]:** Verteiltes Üben schlägt massiertes Üben; Konsolidierung über Schlaf; Qualität wichtiger als reine Menge. **Was sie nicht sagt:** Es gibt keine belastbare Studie, die eine optimale tägliche Übungsdauer für erwachsene Wiedereinsteiger an der Gitarre festlegt. Die folgenden Werte sind daher [P/D].

### 7.1 Wochenstruktur (Empfehlung) [D]

- **5–6 Tage pro Woche**, ein Ruhetag. Lieber kurz und häufig als selten und lang.
- **Startphase (erste 4–6 Wochen):** 30–45 Minuten täglich, um Hände und Sehnen wieder an die Belastung zu gewöhnen (Abschnitt 1.2). Danach je nach Zeit 45–90 Minuten, verteilt auf 1–2 Sitzungen.

### 7.2 Aufbau einer Tagessitzung (Beispiel 60 Minuten) [D]

| Block | Dauer | Inhalt |
|---|---|---|
| Einspielen | 5 min | Lockerung, langsame Technik |
| Reviews | 10 min | Fällige FSRS-Items (gemischt: Griffbrett, Theorie, Gehör) |
| Neues Lernen | 15 min | Aktuelle Lektion (Theorie oder Gehör) mit Abruf am Ende |
| Technik | 10 min | 2–3 rotierende Übungen mit Tempo-Leiter |
| Lesen | 5–10 min | Blattspiel-Generator, neues Material |
| Musik | 10–15 min | Repertoire, Fingerstyle-Stück, Improvisation oder Komposition |
| Journal | 2 min | Ziel erreicht? Was war der Fehler? Was morgen? |

### 7.3 Gehörbildung [P/D]

Täglich **10–15 Minuten** (kurze Einheiten sind bei Hörtraining verbreitete Praxis; die Studie von Little et al. 2019 legt nahe, dass auch passives Hören zwischen aktiven Phasen nützt). Bei Ermüdung (sinkende Trefferquote) bricht das System die Einheit vorzeitig ab und empfiehlt eine Pause.

### 7.4 Langfristige Zyklen [D]

- **Wöchentlich:** Wochenrückblick mit Schwächen und nächsten Zielen.
- **Vierteljährlich:** Erneute Diagnostik in Kurzform, Anpassung des Plans.
- **Pro Stufe:** Meilenstein-Projekt.

Grobe Zeitschätzung [D, sehr unsicher]: Bei etwa einer Stunde täglich dürften die Stufen I–III ein bis zwei Jahre, die Stufen IV–VII mehrere weitere Jahre beanspruchen. Das passt zum Ziel eines mehrjährigen Studiums.

---

## 8. Referenzen

**Status:** ✔ = in dieser Recherche online gegengeprüft (Titel, Autoren, Publikationsort). ○ = aus bibliografischem Standardwissen; Werk existiert und ist etabliert, Detailangaben (Auflage, Jahrgang, Seiten) vor Zitation in Lektionstexten noch prüfen.

### 8.1 Lern- und Kognitionswissenschaft

- ○ Anderson, J. R. (1982). Acquisition of cognitive skill. *Psychological Review*, 89(4), 369–406.
- ○ Bjork, R. A. (1994). Memory and metamemory considerations in the training of human beings. In J. Metcalfe & A. Shimamura (Hrsg.), *Metacognition: Knowing about knowing*. MIT Press.
- ○ Bloom, B. S. (1968). Learning for mastery. *Evaluation Comment*, 1(2).
- ✔ Cepeda, N. J., Pashler, H., Vul, E., Wixted, J. T., & Rohrer, D. (2006). Distributed practice in verbal recall tasks: A review and quantitative synthesis. *Psychological Bulletin*, 132(3), 354–380.
- ✔ Cepeda, N. J., Vul, E., Rohrer, D., Wixted, J. T., & Pashler, H. (2008). Spacing effects in learning: A temporal ridgeline of optimal retention. *Psychological Science*, 19(11), 1095–1102.
- ○ Corbett, A. T., & Anderson, J. R. (1994). Knowledge tracing: Modeling the acquisition of procedural knowledge. *User Modeling and User-Adapted Interaction*, 4, 253–278.
- ✔ Driskell, J. E., Copper, C., & Moran, A. (1994). Does mental practice enhance performance? *Journal of Applied Psychology*, 79(4), 481–492.
- ○ Dunlosky, J., Rawson, K. A., Marsh, E. J., Nathan, M. J., & Willingham, D. T. (2013). Improving students' learning with effective learning techniques. *Psychological Science in the Public Interest*, 14(1), 4–58.
- ○ Ericsson, K. A., Krampe, R. T., & Tesch-Römer, C. (1993). The role of deliberate practice in the acquisition of expert performance. *Psychological Review*, 100(3), 363–406.
- ○ Fitts, P. M., & Posner, M. I. (1967). *Human Performance*. Brooks/Cole.
- ○ Hattie, J., & Timperley, H. (2007). The power of feedback. *Review of Educational Research*, 77(1), 81–112.
- ○ Kalyuga, S., Ayres, P., Chandler, P., & Sweller, J. (2003). The expertise reversal effect. *Educational Psychologist*, 38(1), 23–31.
- ○ Karpicke, J. D., & Roediger, H. L. (2008). The critical importance of retrieval for learning. *Science*, 319, 966–968.
- ○ Kluger, A. N., & DeNisi, A. (1996). The effects of feedback interventions on performance. *Psychological Bulletin*, 119(2), 254–284.
- ○ Kornell, N., & Bjork, R. A. (2008). Learning concepts and categories: Is spacing the "enemy of induction"? *Psychological Science*, 19(6), 585–592.
- ○ Kulik, C.-L. C., Kulik, J. A., & Bangert-Drowns, R. L. (1990). Effectiveness of mastery learning programs: A meta-analysis. *Review of Educational Research*, 60(2), 265–299.
- ✔ Macnamara, B. N., Hambrick, D. Z., & Oswald, F. L. (2014). Deliberate practice and performance in music, games, sports, education, and professions: A meta-analysis. *Psychological Science*, 25(8), 1608–1618.
- ○ Roediger, H. L., & Karpicke, J. D. (2006). Test-enhanced learning. *Psychological Science*, 17(3), 249–255.
- ○ Rohrer, D., & Taylor, K. (2007). The shuffling of mathematics problems improves learning. *Instructional Science*, 35, 481–498.
- ○ Salmoni, A. W., Schmidt, R. A., & Walter, C. B. (1984). Knowledge of results and motor learning: A review and critical reappraisal. *Psychological Bulletin*, 95(3), 355–386.
- ○ Schmidt, R. A., Lee, T. D., Winstein, C. J., Wulf, G., & Zelaznik, H. N. (2019). *Motor Control and Learning: A Behavioral Emphasis* (6. Aufl.). Human Kinetics.
- ○ Shea, J. B., & Morgan, R. L. (1979). Contextual interference effects on the acquisition, retention, and transfer of a motor skill. *Journal of Experimental Psychology: Human Learning and Memory*, 5(2), 179–187.
- ○ Soderstrom, N. C., & Bjork, R. A. (2015). Learning versus performance: An integrative review. *Perspectives on Psychological Science*, 10(2), 176–199.
- ○ Sweller, J. (1988). Cognitive load during problem solving. *Cognitive Science*, 12(2), 257–285.
- ○ Sweller, J., van Merriënboer, J. J. G., & Paas, F. (2019). Cognitive architecture and instructional design: 20 years later. *Educational Psychology Review*, 31, 261–292.
- ○ Walker, M. P., Brakefield, T., Morgan, A., Hobson, J. A., & Stickgold, R. (2002). Practice with sleep makes perfect. *Neuron*, 35(1), 205–211.
- ✔ Wulf, G. (2013). Attentional focus and motor learning: A review of 15 years. *International Review of Sport and Exercise Psychology*, 6(1), 77–104.

### 8.2 Spaced-Repetition-Algorithmen

- ✔ Ye, J., Su, J., & Cao, Y. (2022). A stochastic shortest path algorithm for optimizing spaced repetition scheduling. *Proceedings of the 28th ACM SIGKDD Conference on Knowledge Discovery and Data Mining*. DOI 10.1145/3534678.3539081.
- ○ Settles, B., & Meeder, B. (2016). A trainable spaced repetition model for language learning. *Proceedings of ACL 2016*.
- ○ Woźniak, P. — SuperMemo SM-2 (Algorithmusbeschreibung, supermemo.com).
- ○ open-spaced-repetition: FSRS-Implementierungen, u. a. `ts-fsrs` (GitHub, MIT).

### 8.3 Musikpsychologie und Musikpädagogische Forschung

- ✔ Altenmüller, E., & Jabusch, H.-C. (2010). Focal dystonia in musicians: Phenomenology, pathophysiology and triggering factors. *European Journal of Neurology*, 17(Suppl. 1), 31–36 (PubMed 20590806; Jahrgang/Seiten vor Zitation prüfen).
- ✔ Bernardi, N. F., De Buglio, M., Trimarchi, P. D., Chielli, A., & Bricolo, E. (2013). Mental practice promotes motor anticipation: Evidence from skilled music performance. *Frontiers in Human Neuroscience*, 7, 451.
- ✔ Bigand, E., & Poulin-Charronnat, B. (2006). Are we "experienced listeners"? A review of the musical capacities that do not depend on formal musical training. *Cognition*, 100(1), 100–130.
- ✔ Carter, C. E., & Grahn, J. A. (2016). Optimizing music learning: Exploring how blocked and interleaved practice schedules affect advanced performance. *Frontiers in Psychology*, 7, 1251.
- ○ de Cheveigné, A., & Kawahara, H. (2002). YIN, a fundamental frequency estimator for speech and music. *Journal of the Acoustical Society of America*, 111(4), 1917–1930.
- ○ Dowling, W. J. (1978). Scale and contour: Two components of a theory of memory for melodies. *Psychological Review*, 85(4), 341–354.
- ✔ Duke, R. A., Simmons, A. L., & Cash, C. D. (2009). It's not how much; it's how: Characteristics of practice behavior and retention of performance skills. *Journal of Research in Music Education*, 56(4), 310–321.
- ○ Highben, Z., & Palmer, C. (2004). Effects of auditory and motor mental practice in memorized piano performance. *Bulletin of the Council for Research in Music Education*, 159, 58–65.
- ✔ Hoffman, R., Pelto, W., & White, J. W. (1996). Takadimi: A beat-oriented system of rhythm pedagogy. *Journal of Music Theory Pedagogy*, 10.
- ○ Huron, D. (2006). *Sweet Anticipation: Music and the Psychology of Expectation*. MIT Press.
- ✔ Karpinski, G. S. (2000). *Aural Skills Acquisition: The Development of Listening, Reading, and Performing Skills in College-Level Musicians*. Oxford University Press.
- ✔ Kopiez, R., & Lee, J. I. (2006). Towards a dynamic model of skills involved in sight reading music. *Music Education Research*, 8(1), 97–120.
- ✔ Kopiez, R., & Lee, J. I. (2008). Towards a general model of skills involved in sight reading music. *Music Education Research*, 10(1), 41–62.
- ○ Krumhansl, C. L. (1990). *Cognitive Foundations of Musical Pitch*. Oxford University Press.
- ○ Lehmann, A. C., Sloboda, J. A., & Woody, R. H. (2007). *Psychology for Musicians: Understanding and Acquiring the Skills*. Oxford University Press.
- ✔ Little, D. F., Cheng, H. H., & Wright, B. A. (2019). Inducing musical-interval learning by combining task practice with periods of stimulus exposure alone. *Attention, Perception, & Psychophysics*, 81, 344–357.
- ✔ Mishra, J. (2014). Improving sightreading accuracy: A meta-analysis. *Psychology of Music*, 42(2), 131–156.
- ○ Simmons, A. L., & Duke, R. A. (2006). Effects of sleep on performance of a keyboard melody. *Journal of Research in Music Education*, 54(3), 257–269.
- ✔ Stambaugh, L. A. (2011). When repetition isn't the best practice strategy: Effects of blocked and random practice schedules. *Journal of Research in Music Education* (Titel und Zeitschrift geprüft; Jahrgang/Heft vor Zitation prüfen).
- ✔ Van Hedger, S. C., Heald, S. L. M., & Nusbaum, H. C. (2019). Absolute pitch can be learned by some adults. *PLOS ONE*, 14(9), e0223047.
- ○ Zaza, C. (1998). Playing-related musculoskeletal disorders in musicians: A systematic review of incidence and prevalence. *Canadian Medical Association Journal*, 158(8), 1019–1025.

### 8.4 Musiktheorie, Harmonik, Kontrapunkt, Form

- ○ Aldwell, E., Schachter, C., & Cadwallader, A. *Harmony and Voice Leading* (4. Aufl. 2011). Schirmer/Cengage.
- ○ Caplin, W. E. (1998). *Classical Form*. Oxford University Press.
- ○ Clendinning, J. P., & Marvin, E. W. *The Musician's Guide to Theory and Analysis*. W. W. Norton.
- ○ de la Motte, D. *Harmonielehre* (1976 ff.). Bärenreiter / dtv.
- ○ de la Motte, D. *Kontrapunkt* (1981). Bärenreiter / dtv.
- ○ Fux, J. J. (1725). *Gradus ad Parnassum*. Engl. Teilübers.: A. Mann, *The Study of Counterpoint* (Norton, 1965).
- ✔ Gotham, M., Gullings, K., Hamm, C., Hughes, B., Jarvis, B., Lavengood, M., & Peterson, J. *Open Music Theory*, Version 2. VIVA Pressbooks. https://viva.pressbooks.pub/openmusictheory/ (offene Lizenz).
- ○ Hindemith, P. (1937). *Unterweisung im Tonsatz*. Schott.
- ○ Jeppesen, K. *Counterpoint: The Polyphonic Vocal Style of the Sixteenth Century*. Prentice-Hall/Dover.
- ✔ Kostka, S., Payne, D., & Almén, B. (2018). *Tonal Harmony* (8. Aufl.). McGraw-Hill.
- ○ Laitz, S. G. *The Complete Musician*. Oxford University Press.
- ○ Levine, M. (1995). *The Jazz Theory Book*. Sher Music.
- ○ Piston, W., revidiert von DeVoto, M. (1987). *Harmony* (5. Aufl.). W. W. Norton.
- ○ Schoenberg, A. (1911). *Harmonielehre*. Universal Edition.
- ○ Schoenberg, A. (1954). *Structural Functions of Harmony*. Norton.
- ○ Schoenberg, A. (1967). *Fundamentals of Musical Composition*. Faber.
- ○ Sikora, F. (2003). *Neue Jazz-Harmonielehre*. Schott.
- ○ Ziegenrücker, W. *ABC Musik: Allgemeine Musiklehre*. Breitkopf & Härtel.
- ○ musictheory.net (Ricci Adams) — Online-Lektionen und Übungen.
- ○ ABRSM, Music Theory Grades 1–8 (Syllabus); Trinity College London, Theory of Music.

### 8.5 Gehörbildung (Lehrwerke)

- ○ Karpinski, G. S. (2007). *Manual for Ear Training and Sight Singing*. W. W. Norton.
- ○ Ottman, R. W., & Rogers, N. *Music for Sight Singing*. Pearson.
- ○ Gordon, E. E. *Learning Sequences in Music: A Contemporary Music Learning Theory*. GIA Publications.
- ○ Edlund, L. *Modus Novus*. (atonale Lese- und Hörstudien)

### 8.6 Gitarre

- ○ Carlevaro, A. *School of Guitar: Exposition of Instrumental Theory* (1978) und *Serie Didáctica para Guitarra*. Boosey & Hawkes / Barry.
- ✔ Edwards, B. *Fretboard Logic*. Bill Edwards Publishing (CAGED-Popularisierung).
- ○ Giuliani, M. *120 Arpeggi*, op. 1, Teil 1.
- ○ Goodrick, M. (1987). *The Advancing Guitarist*. Hal Leonard.
- ○ Greene, T. (1971). *Chord Chemistry*. Dale Zdenek Publications / Alfred.
- ○ Leavitt, W. G. *A Modern Method for Guitar*, Bände 1–3; *Reading Studies for Guitar*; *Melodic Rhythms for Guitar*. Berklee Press.
- ○ Noad, F. *Solo Guitar Playing*. Schirmer.
- ○ Shearer, A. *Learning the Classic Guitar*, Teile 1–3. Mel Bay.
- ○ Tennant, S. (1995). *Pumping Nylon*. Alfred.
- ✔ ABRSM Guitar Syllabus (Grade 1–8); Trinity College London, Guitar; vergleichbar LCME, RGT (gestufte Prüfungsrahmen).
- ○ Grady, T. *Cracking the Code* (Online-Videoreihe; **nicht peer-reviewt**, Praxisquelle zur Plektrumtechnik).

---

## 9. Lücken und Unsicherheiten

Ehrlich benannt, damit spätere Phasen nicht mehr versprechen, als belegbar oder machbar ist.

### 9.1 Forschungslücken

1. **Optimale Übungsdosis für erwachsene Wiedereinsteiger** ist nicht empirisch bestimmt. Die Werte in Abschnitt 7 sind Empfehlungen.
2. **Spaced Repetition für motorische Instrumentalfertigkeiten**: Gut belegt für Wissen, schwächer für komplexe Motorik. FSRS wird daher primär für deklarative und perzeptive Items genutzt; für Technik ein einfacheres Rotationsmodell.
3. **Interleaving in der Musik**: Nur wenige, kleine Studien. Wir setzen es ein, beobachten aber die eigenen Daten.
4. **Transfer von Theoriewissen auf Spiel und Gehör**: Nicht direkt nachgewiesen. Deshalb Vierfachkodierung als Gestaltungsprinzip, nicht als bewiesener Mechanismus.
5. **Reihenfolge der Intervalle/Akkorde im Gehörtraining**: Die Progression folgt pädagogischer Praxis, nicht einer etablierten empirischen Rangfolge.
6. **Gitarrenspezifische Pädagogik** ist kaum empirisch erforscht; CAGED vs. 3NPS ist eine Frage der Lehrtradition, nicht der Evidenz.
7. **Arrangieren für Gitarre** hat wenig systematische Fachliteratur. Das Modul wird stärker auf eigene Ausarbeitung angewiesen sein.

### 9.2 Technische Grenzen (relevant für Phase 4)

1. **Motorik kann die Anwendung nicht direkt beobachten.** Haltung, Handstellung, Anschlagsqualität bleiben Selbstbewertung, ggf. mit Video-Selbstaufnahme.
2. **Mikrofonbasierte Prüfung** (einstimmige Tonhöhe) ist mit offenen Algorithmen (YIN, Autokorrelation) machbar; **polyphone Akkorderkennung** über Mikrofon ist deutlich unzuverlässiger und wird als optionales späteres Feature behandelt.
3. **Rhythmusmessung** über Tastatur/Touch ist präzise genug; über Mikrofon (Onset-Erkennung) machbar, aber mit Latenz der Audiohardware, die kalibriert werden muss.
4. **Klangqualität**: Synthetisierte Gitarrenklänge (z. B. Karplus-Strong-Synthese oder kostenlose Samples) klingen weniger natürlich als echte Aufnahmen. Für Gehörbildung ausreichend, für Klangfarbenlehre begrenzt.
5. **Notensatz**: Offene Engines (z. B. VexFlow, Verovio, alphaTab für Notation + Tab) sind verfügbar; welche am besten passt, wird in Phase 4 entschieden.
6. **Urheberrecht**: Repertoire nach 1950 ist meist geschützt. Das Compendium nutzt gemeinfreie Literatur, eigene Beispiele und Verweise; eigene Transkriptionen bleiben privat.

### 9.3 Inhaltliche Unsicherheiten

1. **Diagnostik-Heuristik „vergessen vs. nie gelernt"** ist nicht validiert.
2. **Beherrschungsschwellen** (Abschnitt 6.3) sind Startwerte und müssen kalibriert werden.
3. **Content-Umfang**: Ein vollständiges Curriculum mit hochwertigen Lektionen für alle 28 Module ist ein großer Inhaltsumfang. Phase 9 muss priorisieren (Stufe I–II zuerst vollständig, danach weiter).
4. **Qualitätssicherung musikalischer Fakten**: Akkordformeln, Skalen und Intervalle werden **berechnet und automatisiert getestet**, nicht nur von Hand eingetragen. Texte, die Musikgeschichte oder Interpretation betreffen, brauchen Quellenangaben und sollten bei Zweifel geprüft werden.

---

## 10. Vorgeschlagene Curriculum-Architektur

Dies ist der Vorschlag für Phase 2 (COMPLETE_CURRICULUM.md) und die Grundlage für das Datenmodell in Phase 3. Alle Punkte sind **[D]**, gestützt auf die Befunde oben.

### 10.1 Hierarchie

```
Disziplin (9)                 z. B. III Musiktheorie
 └─ Modul (28)                z. B. 10 Akkordaufbau
     └─ Lektion               z. B. 10.3 Septakkorde: Die fünf Grundtypen
         ├─ Lernziel(e)       z. B. LZ-10.3.2 „Kann die fünf Septakkordtypen aus Intervallen bauen"
         │    ├─ Typ: Konzept | Fertigkeit (perzeptiv / motorisch / lesend / kreativ)
         │    ├─ Voraussetzungen (hart/weich, mit Mindestbeherrschung)
         │    └─ Beherrschungskriterium
         ├─ Inhaltsblöcke     Definition, Erklärung, Theorie, Notation, Gitarrenbeispiel,
         │                    Anwendung, typische Fehler, Literatur
         ├─ Übungen           parametrisiert (Generatoren) oder fest
         └─ Assessment        Kurztest am Ende
```

Die Lektionsstruktur übernimmt die zehn Pflichtbestandteile aus Abschnitt 11 des Briefs eins zu eins als **Inhaltsblocktypen**.

### 10.2 Drei Schichten (laut Brief Abschnitt 8)

1. **Musikwissen** (universell, berechnet und getestet): Töne, Intervalle, Skalen, Akkordtypen, Stimmungen, Griffbrettpositionen. Viel davon wird **generiert** (z. B. alle Voicings eines Akkordtyps), nicht von Hand eingetragen.
2. **Lehrinhalt** (redaktionell, versioniert): Disziplinen, Module, Lektionen, Lernziele, Erklärtexte, Übungsdefinitionen, Glossar, Bibliografie. Inhalte als **Markdown/MDX-Dateien mit Frontmatter** im Repository, die beim Build in die Datenbank geladen werden. So bleiben Texte bearbeitbar und versionierbar, und das Curriculum ist nicht im UI-Code hart kodiert.
3. **Persönlicher Fortschritt** (lokal, gesichert): Versuche, Reviews, Beherrschungswerte, Journal, Notizen, Kompositionen. Referenziert Lehrinhalte über **stabile IDs**, damit Inhaltsupdates den Fortschritt nicht zerstören.

### 10.3 Stabile Kennungen

Beispiel: `D3.M10.L03` (Lektion), `LZ.akkord.septakkord.bauen` (Lernziel, semantischer Schlüssel). Lernziele haben semantische IDs, damit Lektionen umgeordnet werden können, ohne Fortschritt zu verlieren.

### 10.4 Stränge und Stufen

Jedes Lernziel trägt **Strang** (Theorie, Griffbrett/Lesen, Gehör, Technik, Fingerstyle, Kreativ, Geschichte) und **Stufe** (I–VII). Die Stufe ist eine Orientierung; die tatsächliche Reihenfolge ergibt sich aus dem Abhängigkeitsgraphen und der Diagnose.

### 10.5 Empfehlungslogik (erste Version)

Tagesplan = (1) fällige Reviews nach FSRS → (2) Schwächen mit hoher Fehlerquote (Verwechslungspaare) → (3) nächstes freigeschaltetes Lernziel pro aktivem Strang, Rotation über Stränge → (4) Musikblock (Repertoire/Kreativ). Jede Empfehlung hat eine **sichtbare Begründung**.

### 10.6 Interaktive Werkzeuge im Curriculum

Jedes der 18 Werkzeuge aus dem Brief wird als **Übungs-Engine** einem oder mehreren Modulen zugeordnet (z. B. Griffbrett → Module 5, 6, 10, 21; Intervalltrainer → 7, 15). Werkzeuge sind auch frei nutzbar, aber Lektionen öffnen sie mit vorkonfigurierten Aufgaben.

### 10.7 Offene Entscheidungen für den Lernenden

Bevor Phase 2 beginnt, wäre deine Rückmeldung zu diesen Punkten hilfreich:

1. **Tonnamen:** Standard deutsch (H, B = B♭) mit Umschaltung auf international? (Mein Vorschlag: deutsch als Standard, international in Klammern.)
2. **Harmonielehre:** Stufentheorie primär mit Funktionssymbolen parallel? (Mein Vorschlag: ja.)
3. **Gitarrentyp und Stilschwerpunkt:** Welche Gitarre(n) spielst du (Konzertgitarre, Westerngitarre, E-Gitarre)? Das bestimmt, welche Technikstränge zuerst kommen.
4. **Übungszeit:** Wie viele Minuten pro Tag sind realistisch? Davon hängt der Tagesplan ab.
5. **Mikrofonnutzung:** Darf die Anwendung optional das Mikrofon nutzen (nur lokal, keine Übertragung), um gespielte Töne und Rhythmen zu prüfen?
