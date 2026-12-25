import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
} from 'react';
import { CHORDS, STRINGS, chordNotes, type Chord } from './chords';
import { playNotes, stopAudio, type Stroke } from './audio';
import { gift } from './config';

const fretNumbers = [1, 2, 3];
const groupSize = 3;

function stringDescription(chord: Chord, index: number) {
  const name =
    index === 0 ? 'E grav' : index === 5 ? 'Mi acut (e)' : STRINGS[index];
  const fret = chord.frets[index];
  if (fret < 0) return `Coarda ${name}, muta`;
  if (fret === 0) return `Coarda ${name}, libera`;
  return `Coarda ${name}, tasta ${fret}, degetul ${chord.fingers[index]}`;
}

function Diagram({ chord }: { chord: Chord }) {
  return (
    <div
      className="diagram"
      role="img"
      aria-label={`${chord.label}. ${STRINGS.map((_, index) => stringDescription(chord, index)).join('. ')}.`}
    >
      <div className="fret-labels" aria-hidden="true">
        {fretNumbers.map((fret) => (
          <span key={fret}>{fret}</span>
        ))}
      </div>
      <div className="diagram-board" aria-hidden="true">
        {chord.frets.map((fret, index) => (
          <div
            className="diagram-string"
            key={index}
            style={{ left: `${index * 20}%` }}
          >
            <span className="diagram-mark">
              {fret < 0 ? '×' : fret === 0 ? '○' : ''}
            </span>
            {fret > 0 && (
              <b
                className="diagram-dot"
                style={{ top: `${((fret - 0.5) / fretNumbers.length) * 100}%` }}
              >
                {chord.fingers[index]}
              </b>
            )}
            <span className="diagram-note">{STRINGS[index]}</span>
          </div>
        ))}
        {fretNumbers.map((fret) => (
          <div
            className="fret"
            key={fret}
            style={{ top: `${(fret / fretNumbers.length) * 100}%` }}
          />
        ))}
      </div>
    </div>
  );
}

export default function Guitar() {
  const [chord, setChord] = useState(CHORDS[0]);
  const [muted, setMuted] = useState(false);
  const [played, setPlayed] = useState<string[]>([]);
  const [surprise, setSurprise] = useState(false);
  const [status, setStatus] = useState('');
  const [hits, setHits] = useState<
    Record<number, { id: number; delay: number }>
  >({});
  const sequence = useRef(0);
  const gesture = useRef<{
    pointer: number;
    index: number;
    visited: Set<number>;
  } | null>(null);
  const bonusHeading = useRef<HTMLElement>(null);

  useEffect(() => stopAudio, []);
  useEffect(() => {
    if (surprise) bonusHeading.current?.focus();
  }, [surprise]);

  function sound(strokes: Stroke[], message: string) {
    const id = ++sequence.current;
    setHits((previous) => ({
      ...previous,
      ...Object.fromEntries(
        strokes.map(({ string, delay }) => [string, { id, delay }]),
      ),
    }));
    setStatus(message);
    if (!muted) {
      void playNotes(strokes).catch(() => {
        if (sequence.current === id)
          setStatus('Sunetul nu a pornit. Incearca sa canti din nou.');
      });
    }
  }

  const notes = chordNotes(chord);
  function pluck(index: number) {
    const note = notes.find((note) => note.string === index);
    if (note) sound([{ ...note, delay: 0 }], stringDescription(chord, index));
    else setStatus(stringDescription(chord, index));
  }

  function recordChord() {
    setPlayed((previous) =>
      previous.length >= groupSize || previous.includes(chord.name)
        ? previous
        : [...previous, chord.name],
    );
  }

  function strum(up: boolean) {
    const ordered = up ? [...notes].reverse() : notes;
    sound(
      ordered.map((note, index) => ({ ...note, delay: index * 0.027 })),
      `Ai cantat ${chord.label}.`,
    );
    recordChord();
  }

  function stringAt(element: HTMLElement | null) {
    const row = element?.closest<HTMLButtonElement>('[data-string]');
    return row ? Number(row.dataset.string) : undefined;
  }

  function startGesture(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0) return;
    const index = stringAt(event.target as HTMLElement);
    if (index === undefined) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    gesture.current = {
      pointer: event.pointerId,
      index,
      visited: new Set([index]),
    };
    pluck(index);
  }

  function moveGesture(event: PointerEvent<HTMLDivElement>) {
    const current = gesture.current;
    if (current?.pointer !== event.pointerId) return;
    const row = Array.from(
      event.currentTarget.querySelectorAll<HTMLButtonElement>('[data-string]'),
    ).find((button) => {
      const bounds = button.getBoundingClientRect();
      return event.clientY >= bounds.top && event.clientY < bounds.bottom;
    });
    const index = stringAt(row ?? null);
    if (index === undefined || index === current.index) return;
    const step = index > current.index ? 1 : -1;
    const strokes: Stroke[] = [];
    for (
      let crossed = current.index + step;
      crossed !== index + step;
      crossed += step
    ) {
      current.visited.add(crossed);
      const note = notes.find((note) => note.string === crossed);
      if (note) strokes.push({ ...note, delay: strokes.length * 0.014 });
    }
    current.index = index;
    if (strokes.length)
      sound(
        strokes,
        stringDescription(chord, strokes[strokes.length - 1].string),
      );
    if (notes.every((note) => current.visited.has(note.string))) recordChord();
  }

  function endGesture(event: PointerEvent<HTMLDivElement>) {
    if (gesture.current?.pointer === event.pointerId) gesture.current = null;
  }

  const unlocked = played.length === groupSize;

  return (
    <section
      className="studio"
      aria-labelledby="studio-title"
      onKeyDown={(event) => {
        if (
          event.ctrlKey ||
          event.altKey ||
          event.metaKey ||
          event.repeat ||
          !/^[1-6]$/.test(event.key)
        )
          return;
        event.preventDefault();
        pluck(Number(event.key) - 1);
      }}
    >
      <div className="studio-top">
        <div>
          <h2 id="studio-title">Chitara de buzunar</h2>
          <p>{gift.extra}</p>
        </div>
        <button
          type="button"
          className="sound-toggle"
          aria-pressed={!muted}
          aria-label="Sunet"
          onClick={() => {
            ++sequence.current;
            if (!muted) stopAudio();
            setMuted(!muted);
            setStatus(muted ? 'Sunet pornit.' : 'Sunet oprit.');
          }}
        >
          <span aria-hidden="true">{muted ? '○' : '♪'}</span> Sunet{' '}
          {muted ? 'oprit' : 'pornit'}
        </button>
      </div>
      <div className="chord-selector" role="group" aria-label="Alege un acord">
        {CHORDS.map((option) => (
          <button
            type="button"
            className={`chord-chip${chord === option ? ' selected' : ''}`}
            key={option.name}
            aria-pressed={chord === option}
            onClick={() => {
              ++sequence.current;
              gesture.current = null;
              stopAudio();
              setChord(option);
              setHits({});
              setStatus(`${option.label} selectat.`);
            }}
          >
            <strong>{option.name}</strong>
            <span>{option.label}</span>
          </button>
        ))}
      </div>
      <div className="instrument">
        <div className="chord-detail">
          <p className="chord-name">{chord.name}</p>
          <p className="chord-label">{chord.label}</p>
          <Diagram chord={chord} />
          <p className="diagram-key">× coarda muta · ○ coarda libera</p>
        </div>
        <div className="play-area">
          <div className="play-instructions" id="string-help">
            <span>Atinge o coarda sau treci peste mai multe</span>
            <span className="keyboard-hint">Tastele 1–6</span>
          </div>
          <div
            className="strings"
            role="group"
            aria-label="Cele sase corzi"
            aria-describedby="string-help"
            onPointerDown={startGesture}
            onPointerMove={moveGesture}
            onPointerUp={endGesture}
            onPointerCancel={endGesture}
            onLostPointerCapture={endGesture}
          >
            {STRINGS.map((name, index) => {
              const hit = hits[index];
              return (
                <button
                  type="button"
                  aria-label={stringDescription(chord, index)}
                  aria-keyshortcuts={String(index + 1)}
                  onClick={(event) => {
                    if (event.detail === 0) pluck(index);
                  }}
                  key={name}
                  className={`string-button${chord.frets[index] < 0 ? ' inactive' : ''}`}
                  data-string={index}
                  style={
                    {
                      '--thickness': `${3.2 - index * 0.43}px`,
                    } as CSSProperties
                  }
                >
                  <span className="string-name">{name}</span>
                  <span className="wire">
                    <i
                      key={hit?.id}
                      className={hit ? 'vibrating' : undefined}
                      style={{ animationDelay: `${hit?.delay ?? 0}s` }}
                    />
                  </span>
                  <span className="string-fret">
                    {chord.frets[index] < 0 ? '×' : chord.frets[index]}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="strum-actions">
            <button
              type="button"
              className="primary smaller"
              onClick={() => strum(false)}
            >
              Canta acordul <span aria-hidden="true">↓</span>
            </button>
            <button
              type="button"
              className="secondary"
              aria-label="Canta acordul in sus"
              onClick={() => strum(true)}
            >
              In sus <span aria-hidden="true">↑</span>
            </button>
          </div>
          <p className="status" role="status">
            {status}
          </p>
        </div>
      </div>
      <div className={surprise ? 'bonus bonus-revealed' : 'bonus'}>
        <div className="bonus-icon" aria-hidden="true">
          ✦
        </div>
        <div className="bonus-text">
          <strong tabIndex={surprise ? -1 : undefined} ref={bonusHeading}>
            {surprise
              ? 'Din caietul cu acorduri'
              : unlocked
                ? 'Surpriza ta e gata'
                : 'Mai e o mica surpriza...'}
          </strong>
          <p>
            {surprise
              ? gift.surprise
              : unlocked
                ? 'Ai cantat trei acorduri diferite!'
                : 'Canta trei acorduri diferite ca sa o descoperi.'}
          </p>
          <div className="progress" role="status" hidden={surprise}>
            {played.length} / {groupSize} acorduri
            <span className="progress-track" aria-hidden="true">
              <i style={{ width: `${(played.length / groupSize) * 100}%` }} />
            </span>
          </div>
        </div>
        {unlocked && !surprise && (
          <button
            type="button"
            className="bonus-action"
            onClick={() => setSurprise(true)}
          >
            Descopera
          </button>
        )}
      </div>
    </section>
  );
}
