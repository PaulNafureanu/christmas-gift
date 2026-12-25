import { useState, useLayoutEffect, useRef } from 'react';
import Guitar from './Guitar';
import MemoryCard from './MemoryCard';
import { gift } from './config';

const snow = Array.from({ length: 34 }, (_, i) => ({
  left: (i * 37.19) % 100,
  size: 2 + ((i * 7) % 5),
  top: (i * 29.73) % 100,
  duration: 3 + (i % 6) * 0.35,
  opacity: 0.15 + (i % 5) * 0.11,
}));
const stars = Array.from({ length: 16 }, (_, i) => ({
  angle: (i * 360) / 16,
  distance: 45 + (i % 4) * 19,
  delay: (i % 4) * 35,
}));
function Spark({ className = '' }: { className?: string }) {
  return (
    <span aria-hidden="true" className={'spark ' + className}>
      ✦
    </span>
  );
}
function Snow() {
  return (
    <div className="snow" aria-hidden="true">
      {snow.map((f, i) => (
        <i
          key={i}
          style={{
            left: f.left + '%',
            width: f.size,
            height: f.size,
            top: f.top + '%',
            animationDuration: f.duration + 's',
            opacity: f.opacity,
          }}
        />
      ))}
    </div>
  );
}
function PaperGreeting() {
  return (
    <>
      <span>Craciun</span>
      <em>fericit!</em>
      <span className="mini-line" />
    </>
  );
}

function Envelope({
  opening,
  onOpen,
  onExtracted,
}: {
  opening: boolean;
  onOpen: () => void;
  onExtracted: (origin: DOMRect) => void;
}) {
  return (
    <button
      className={'envelope-button ' + (opening ? 'opening' : '')}
      onClick={onOpen}
      type="button"
      aria-label={gift.recipient + ' · Deschide plicul'}
      disabled={opening}
    >
      <span className="envelope-orbit" aria-hidden="true">
        <span className="circle" />
        <Spark className="spark-one" />
        <Spark className="spark-two" />
        <Spark className="spark-three" />
      </span>
      <span className="envelope-body" aria-hidden="true">
        <span
          className="paper-greeting letter-preview"
          onAnimationEnd={(event) => {
            if (event.animationName === 'extract-letter') {
              onExtracted(event.currentTarget.getBoundingClientRect());
            }
          }}
        >
          <PaperGreeting />
        </span>
        <span className="fold-left" />
        <span className="fold-right" />
        <span className="fold-bottom" />
        <span className="flap" />
        <span className="wax wax-left">
          <span>♪</span>
        </span>
        <span className="wax wax-right">
          <span>♪</span>
        </span>
        <span className="ribbon-tag">
          {gift.recipient} <span>✦</span>
        </span>
      </span>
      <span className="open-hint">Deschide plicul</span>
      <span className="burst" aria-hidden="true">
        {stars.map((s, i) => (
          <span
            key={i}
            style={{
              transform:
                'rotate(' + s.angle + 'deg) translateX(' + s.distance + 'px)',
              animationDelay: s.delay + 'ms',
            }}
          >
            ✦
          </span>
        ))}
      </span>
    </button>
  );
}
function App() {
  const [stage, setStage] = useState<'closed' | 'opening' | 'open'>('closed');
  const trigger = useRef<HTMLButtonElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const replay = useRef(false);
  const letter = useRef<HTMLElement>(null);
  const handoff = useRef<HTMLDivElement>(null);
  const contents = useRef<HTMLDivElement>(null);
  const origin = useRef<DOMRect | null>(null);

  useLayoutEffect(() => {
    if (stage === 'closed' && replay.current) {
      trigger.current?.focus({ preventScroll: true });
      replay.current = false;
    }
    if (stage !== 'open') return;

    window.scrollTo(0, 0);
    heading.current?.focus({ preventScroll: true });
    const from = origin.current;
    const paper = letter.current;
    if (
      !from ||
      !paper ||
      !paper.animate ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    )
      return;

    // Keep the extracted paper in the same viewport position as the full letter mounts.
    const to = paper.getBoundingClientRect();
    const motion = paper.animate(
      [
        {
          transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width}, ${from.height / to.height})`,
        },
        { transform: 'none' },
      ],
      { duration: 620, easing: 'cubic-bezier(.22,.74,.28,1)' },
    );
    const cover = handoff.current?.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: 250,
      fill: 'backwards',
    });
    const message = contents.current?.animate(
      [{ opacity: 0 }, { opacity: 1 }],
      {
        delay: 210,
        duration: 350,
        fill: 'backwards',
      },
    );

    return () => {
      motion.cancel();
      cover?.cancel();
      message?.cancel();
    };
  }, [stage]);

  function open() {
    if (stage !== 'closed') return;
    origin.current = null;
    const reduce = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    setStage(reduce ? 'open' : 'opening');
  }

  function reveal(from: DOMRect) {
    origin.current = from;
    setStage('open');
  }

  function close() {
    replay.current = true;
    setStage('closed');
    window.scrollTo(0, 0);
  }
  return (
    <main className={stage === 'open' ? 'app revealed' : 'app landing'}>
      <div className="background" aria-hidden="true" />
      <Snow />
      <div className="site-content">
        <header className="top">
          <div className="wordmark">
            <Spark /> <span>Un dar mic de Craciun</span>
          </div>
          <span>{gift.date}</span>
        </header>
        {stage !== 'open' ? (
          <section
            className={'hero ' + (stage === 'opening' ? 'hero-opening' : '')}
            aria-label="Un mic cadou de Craciun"
          >
            <div className="hero-copy">
              <h1>
                Un mic cadou
                <br />
                <em>pentru Andreea.</em>
              </h1>
              <p>Un plic de la Paul, cu un strop de muzica.</p>
              <button
                ref={trigger}
                className="primary hero-cta"
                disabled={stage === 'opening'}
                onClick={open}
              >
                {stage === 'opening' ? 'Se deschide...' : 'Deschide cadoul'}{' '}
                <Spark />
              </button>
            </div>
            <Envelope
              opening={stage === 'opening'}
              onOpen={open}
              onExtracted={reveal}
            />
          </section>
        ) : (
          <div className="reveal">
            <article className="letter" ref={letter}>
              <div className="letter-contents" ref={contents}>
                <div className="letter-border" aria-hidden="true" />
                <div className="letter-top">
                  <span className="eyebrow">{gift.recipient}</span>
                  <Spark />
                </div>
                <h1 tabIndex={-1} ref={heading}>
                  {gift.greeting}
                </h1>
                <div className="letter-message">
                  <p>{gift.intro}</p>
                  <p>{gift.thought}</p>
                  <p>{gift.wish}</p>
                </div>
                <div className="signature">
                  <span>Cu drag,</span>
                  <strong>{gift.sender}</strong>
                </div>
                <div className="letter-corner" aria-hidden="true">
                  ♪
                </div>
              </div>
              <div
                className="paper-greeting letter-handoff"
                aria-hidden="true"
                ref={handoff}
              >
                <PaperGreeting />
              </div>
            </article>
            <div className="after-letter">
              <MemoryCard />
              <Guitar />
              <button className="reset" onClick={close}>
                Deschide cadoul din nou
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
export default App;
