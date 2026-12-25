import { gift } from './config';

export default function MemoryCard() {
  const { title, artist, note, url } = gift.memory;

  return (
    <details className="memory-card">
      <summary>
        <span className="memory-record" aria-hidden="true">
          ♪
        </span>
        <span className="memory-title">
          <span className="handwritten">Mi-ai trimis-o tu</span>
          <strong>{title}</strong>
          <span>{artist}</span>
        </span>
        <span className="memory-chevron" aria-hidden="true" />
      </summary>
      <div className="memory-message">
        <p>{note}</p>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Deschide pe Spotify (fila noua)"
        >
          Deschide pe Spotify <span aria-hidden="true">↗</span>
        </a>
      </div>
    </details>
  );
}
