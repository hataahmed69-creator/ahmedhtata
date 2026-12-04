import React, { useEffect, useRef, useState } from 'react';
import WordReveal from './WordReveal.jsx';

function Brand({ footer = false }) {
  const [spinning, setSpinning] = useState(false);
  const timer = useRef(null);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const handlePointerMove = event => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty('--pointer-x', `${((event.clientX - rect.left) / rect.width - 0.5) * 18}deg`);
    event.currentTarget.style.setProperty('--pointer-y', `${((event.clientY - rect.top) / rect.height - 0.5) * -18}deg`);
  };

  const resetTilt = event => {
    event.currentTarget.style.setProperty('--pointer-x', '0deg');
    event.currentTarget.style.setProperty('--pointer-y', '0deg');
  };

  const handleClick = () => {
    setSpinning(false);
    window.requestAnimationFrame(() => setSpinning(true));
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setSpinning(false), 850);
  };

  return (
    <a className={`brand${footer ? ' brand-footer' : ''}`} href="#home" aria-label="Advanced Probability, Dr. Muhammad Ibrahim Jabr — return to top" onClick={handleClick} data-reveal="rise-1">
      <span className={`brand-mark${spinning ? ' logo-spinning' : ''}`} aria-hidden="true" onPointerMove={handlePointerMove} onPointerLeave={resetTilt}>
        <svg className="sigma-logo" viewBox="0 0 48 48" fill="none">
          <g className="sigma-orbit-group"><circle className="sigma-orbit" cx="24" cy="24" r="20" /><circle className="sigma-dot" cx="39.3" cy="11.1" r="2.2" /></g>
          <path className="sigma-stroke" pathLength="100" d="M31.5 13.5H17l11.3 10.6L16.5 35h15" />
        </svg>
      </span>
      <span className="brand-text">
        <span className="brand-name">ADVANCED<br /><strong>PROBABILITY</strong></span>
        <span className="brand-sep" aria-hidden="true">\</span>
        <span className="brand-instructor">Dr. Muhammad Ibrahim Jabr</span>
      </span>
    </a>
  );
}

const SectionLinks = ({ mobile = false }) => (
  <nav aria-label={mobile ? 'Mobile navigation' : 'Main navigation'}>
    <a href="#chapters" onClick={mobile ? closeMobileMenu : undefined}>Course</a>
    <a href="#solver" onClick={mobile ? closeMobileMenu : undefined}>Solver</a>
    <a className="nav-cta" href="#solver" onClick={mobile ? closeMobileMenu : undefined}>Explore <span aria-hidden="true">↗</span></a>
  </nav>
);

function closeMobileMenu(event) {
  event.currentTarget.closest('details')?.removeAttribute('open');
}

export const SiteHeader = () => (
  <header className="site-header">
    <a className="skip" href="#solver">Skip to solver</a>
    <div className="header-inner wrap">
      <Brand />
      <div className="desktop-nav"><SectionLinks /></div>
      <details className="mobile-nav">
        <summary aria-label="Toggle navigation menu" title="Open navigation"><span /><span /><span /></summary>
        <SectionLinks mobile />
      </details>
    </div>
    <div className="scroll-progress" aria-hidden="true"><span /></div>
  </header>
);

export const Hero = () => (
  <section className="hero" id="home" aria-labelledby="hero-title">
    <div className="hero-grid wrap">
      <div className="hero-copy">
        <p className="eyebrow rise rise-1" data-reveal="rise-1">STATISTICS <span aria-hidden="true">·</span> PROBABILITY <span aria-hidden="true">·</span> INFERENCE</p>
        <h1 className="hero-title rise rise-2" id="hero-title" data-reveal="rise-2">Advanced <span>Probability</span></h1>
        <WordReveal className="lead rise rise-3" data-reveal="rise-3" text="Explore the course through interactive problems, clear calculations, and graphs that show how each result is built." emphasis={['interactive problems', 'clear calculations', 'graphs']} />
        <div className="hero-actions rise rise-4" data-reveal="rise-4">
          <a className="btn primary" href="#solver">Start solving <span aria-hidden="true">→</span></a>
          <a className="btn ghost" href="#chapters">Explore chapters</a>
        </div>
        <div className="hero-meta rise rise-5" data-reveal="rise-5">
          <span><b data-count="5" data-pad="2">05</b> course chapters</span><i aria-hidden="true" /><span><b>Σ</b> statistical methods</span>
        </div>
      </div>
      <div className="hero-art rise rise-3 relative" data-reveal="rise-3" aria-hidden="true">
        <div className="hero-orbit orbit-one" /><div className="hero-orbit orbit-two" /><div className="hero-orbit orbit-three" />
        <div className="hero-glyph">Σ</div>
        <span className="orbit-label label-top">NORMAL · t · χ² · F</span>
        <span className="orbit-label label-bottom">ESTIMATION → INFERENCE</span>
        <span className="orbit-star star-one" /><span className="orbit-star star-two" /><span className="orbit-star star-three" />
      </div>
    </div>
    <a href="#chapters" className="scroll-cue rise rise-5" data-reveal="rise-5" aria-label="Scroll to course chapters"><span />Scroll to explore</a>
  </section>
);

export const SectionHead = ({ id, no, label, title, children }) => (
  <div className="section-head rise rise-1" data-reveal="rise-1">
    <p className="eyebrow"><span>{no}</span>{label}</p>
    <h2 id={id}>{title}</h2>
    {children && <p className="muted">{children}</p>}
  </div>
);

export const Footer = () => (
  <footer className="site-footer">
    <div className="footer-main wrap">
      <div className="footer-about-block rise rise-1" data-reveal="rise-1">
        <Brand footer />
        <p className="footer-about">A companion for Advanced Probability and Statistics. Work through a problem and follow the reasoning from its assumptions to its graph.</p>
      </div>
      <div className="footer-links-block rise rise-2" data-reveal="rise-2">
        <p className="footer-label">Explore</p>
        <nav className="footer-nav" aria-label="Footer navigation">
          <a href="#home">Back to top <span aria-hidden="true">↑</span></a>
          <a href="#chapters">Course chapters</a>
          <a href="#solver">Problem solver</a>
        </nav>
      </div>
    </div>
    <div className="footer-bottom wrap rise rise-3" data-reveal="rise-3">
      <p>Advanced Probability &amp; Statistics course project</p>
      <p>Formulas, steps, and plots follow the selected problem.</p>
    </div>
  </footer>
);
