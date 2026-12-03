import { Link } from 'react-router';
import { BookLayout } from '../layout/BookLayout.tsx';
import { ChapterHead } from '../ui/index.tsx';

export function NichtGefunden() {
  return (
    <BookLayout running="Seite nicht gefunden">
      <ChapterHead title="Diese Seite gibt es nicht" />
      <p>Vielleicht folgt sie in einer späteren Ausbaustufe. Zurück zum <Link to="/">Arbeitstisch</Link> oder zum <Link to="/inhalt">Inhaltsverzeichnis</Link>.</p>
    </BookLayout>
  );
}
