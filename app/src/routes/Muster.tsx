// Musterseite des Design-Systems (nur im Entwicklungsmodus, DESIGN_SYSTEM 5).
import { useState } from 'react';
import { BookLayout } from '../layout/BookLayout.tsx';
import { Button, ChapterHead, Definition, Label, MarginNote, MasteryMark, Maxim, Notice, Table, Tabs, TextArea, TextField, TypicalMistake, numCell } from '../ui/index.tsx';

export function Muster() {
  const [tab, setTab] = useState<'a' | 'b'>('a');
  return (
    <BookLayout running="Musterseite" aside={<><Label as="div" bare>Randspalte</Label><MarginNote>Randnotizen stehen in kleinerer Schrift und gedämpfter Tinte.</MarginNote></>}>
      <ChapterHead number="§ 10.8" title="Septakkorde" subtitle="Die fünf Grundtypen" />
      <Label>Definition</Label>
      <Definition term="Ein Septakkord (seventh chord)">ist ein Dreiklang, dem eine Septime über dem Grundton hinzugefügt wird.</Definition>
      <Label>Erklärung</Label>
      <p>Fließtext in EB Garamond, 19 Pixel auf 30 Pixel Zeilenabstand, höchstens 66 Zeichen pro Zeile. Ziffern im Text erscheinen als Mediävalziffern: 1234567890. Die Tonnamen folgen der deutschen Schreibweise: H (B), B (B♭), Fis (F♯).</p>
      <Maxim>Merksatz: Die Septime entscheidet über den Charakter des Akkords.</Maxim>
      <TypicalMistake>Gmaj7 und G7 verwechseln: Gmaj7 enthält Fis, G7 enthält F.</TypicalMistake>
      <Label>Tabelle</Label>
      <Table caption="Septakkorde">
        <thead><tr><th>Typ</th><th>Symbol</th><th>Formel</th><th className={numCell}>Halbtöne</th></tr></thead>
        <tbody>
          <tr><td>Großer Septakkord</td><td>Cmaj7</td><td>1 3 5 7</td><td className={numCell}>4 3 4</td></tr>
          <tr><td>Dominantseptakkord</td><td>C7</td><td>1 3 5 ♭7</td><td className={numCell}>4 3 3</td></tr>
          <tr><td>Kleiner Septakkord</td><td>Cm7</td><td>1 ♭3 5 ♭7</td><td className={numCell}>3 4 3</td></tr>
        </tbody>
      </Table>
      <Label>Bedienelemente</Label>
      <p><Button variant="primary">Sitzung beginnen</Button> <Button>Sekundär</Button> <Button variant="text">Textschaltfläche</Button> <Button disabled>Deaktiviert</Button></p>
      <TextField label="Tonname" hint="deutsch oder international" />
      <TextArea label="Notiz" error="Die Notiz ist leer." />
      <Tabs label="Beispiel" value={tab} onChange={setTab} options={[{ value: 'a', label: 'Noten' }, { value: 'b', label: 'Tabulatur' }]} />
      <Notice title="Sicherung">Die letzte Sicherung als Datei ist 9 Tage alt.</Notice>
      <Notice title="Richtig" tone="ok">G7: großer Dreiklang mit kleiner Septime.</Notice>
      <Notice title="Nicht ganz" tone="warn">Gefragt war die kleine Sexte (8 Halbtöne).</Notice>
      <Label>Beherrschung</Label>
      <p><MasteryMark state="unknown" /> · <MasteryMark state="reactivatable" /> · <MasteryMark state="in_progress" /> · <MasteryMark state="mastered" /> · <MasteryMark state="endangered" /></p>
    </BookLayout>
  );
}
