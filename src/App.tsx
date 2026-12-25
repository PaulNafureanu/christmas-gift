import { useState, useEffect, useRef } from 'react';
import Guitar from './Guitar';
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
function Envelope({
  opening,
  onOpen,
}: {
  opening: boolean;
  onOpen: () => void;
}) {
  return (
    <button
      className={'envelope-button ' + (opening ? 'opening' : '')}
      onClick={onOpen}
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
        <span className="letter-preview">
          <span>Craciun</span>
          <em>fericit!</em>
          <span className="mini-line" />
        </span>
        <span className="fold-left" />
        <span className="fold-right" />
        <span className="fold-bottom" />
        <span className="flap" />
        <span className="wax">
          <span>♪</span>
        </span>
      </span>
      <span className="ribbon-tag" aria-hidden="true">
        {gift.recipient} <span>✦</span>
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
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (stage === 'open') {
      heading.current?.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    } else if (stage === 'closed' && replay.current) {
      trigger.current?.focus();
      replay.current = false;
    }
  }, [stage]);
  function open() {
    if (stage !== 'closed') return;
    setStage('opening');
    const reduce = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    if (reduce) setStage('open');
    else timer.current = setTimeout(() => setStage('open'), 1050);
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
            <Envelope opening={stage === 'opening'} onOpen={open} />
          </section>
        ) : (
          <div className="reveal">
            <article className="letter">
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
                <p>{gift.wish}</p>
              </div>
              <div className="signature">
                <span>Cu drag,</span>
                <strong>{gift.sender}</strong>
              </div>
              <div className="letter-corner" aria-hidden="true">
                ♪
              </div>
            </article>
            <Guitar />
            <button className="reset" onClick={close}>
              Deschide cadoul din nou
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
export default App;
