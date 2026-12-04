// Presentation-only motion helpers. None of them read or change calculation data.
import { useEffect } from 'react';
const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const onFrame = fn => { let args, queued = false; return (...a) => { args = a; if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; fn(...args); }); }; };
const noop = () => {};

/** Pointer spotlight on every card, plus a small 3D tilt on chapter cards. */
export function initCardSpotlight() {
  if (!finePointer()) return noop;
  let last = null;
  const clearTilt = el => { el?.style.removeProperty('--tx'); el?.style.removeProperty('--ty'); };
  const move = onFrame(e => {
    const card = e.target.closest?.('.chapter, .panel');
    if (last && last !== card) clearTilt(last);
    last = card; if (!card) return;
    const r = card.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    card.style.setProperty('--mx', `${x}px`); card.style.setProperty('--my', `${y}px`);
    if (card.classList.contains('chapter') && !calm()) {
      card.style.setProperty('--tx', `${((x / r.width - 0.5) * 8).toFixed(2)}deg`);
      card.style.setProperty('--ty', `${((y / r.height - 0.5) * -8).toFixed(2)}deg`);
    }
  });
  const leave = () => { clearTilt(last); last = null; };
  document.addEventListener('pointermove', move, { passive: true });
  document.documentElement.addEventListener('pointerleave', leave);
  return () => { document.removeEventListener('pointermove', move); document.documentElement.removeEventListener('pointerleave', leave); };
}

/** Scroll progress bar under the header, and a scroll offset used by the hero orbits. */
export function initScrollProgress() {
  const root = document.documentElement;
  const update = onFrame(() => {
    const max = root.scrollHeight - window.innerHeight;
    root.style.setProperty('--progress', max > 0 ? (window.scrollY / max).toFixed(4) : '0');
    if (!calm()) root.style.setProperty('--sy', String(Math.min(window.scrollY, 900)));
  });
  update(); window.addEventListener('scroll', update, { passive: true }); window.addEventListener('resize', update);
  return () => { window.removeEventListener('scroll', update); window.removeEventListener('resize', update); };
}

/** Marks the section being read: highlights its nav link and brightens its heading number. */
export function initScrollSpy() {
  if (!('IntersectionObserver' in window)) return noop;
  const secs = ['home', 'chapters', 'solver'].map(id => document.getElementById(id)).filter(Boolean);
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    secs.forEach(s => s.toggleAttribute('data-inview', s === e.target));
    document.querySelectorAll('nav a[href^="#"]:not(.nav-cta)').forEach(a => {
      if (a.getAttribute('href') === `#${e.target.id}`) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
    });
  }), { rootMargin: '-45% 0px -50% 0px' });
  secs.forEach(s => io.observe(s));
  return () => io.disconnect();
}

/** Hero orbits drift gently with the pointer. */
export function initHeroMotion() {
  const hero = document.querySelector('.hero'), art = hero?.querySelector('.hero-art');
  if (!art || calm() || !finePointer()) return noop;
  const move = onFrame(e => {
    const r = hero.getBoundingClientRect();
    art.style.setProperty('--px', (((e.clientX - r.left) / r.width - 0.5) * 2).toFixed(3));
    art.style.setProperty('--py', (((e.clientY - r.top) / r.height - 0.5) * 2).toFixed(3));
  });
  const leave = () => { art.style.setProperty('--px', '0'); art.style.setProperty('--py', '0'); };
  hero.addEventListener('pointermove', move, { passive: true }); hero.addEventListener('pointerleave', leave);
  return () => { hero.removeEventListener('pointermove', move); hero.removeEventListener('pointerleave', leave); };
}

/** Counts static labels (like the chapter count) up to their exact final value. Never used for results. */
export function initCountUp() {
  const els = [...document.querySelectorAll('[data-count]')];
  const show = (el, v) => { el.textContent = String(Math.round(v)).padStart(Number(el.dataset.pad) || 0, '0'); };
  if (!els.length || calm() || !('IntersectionObserver' in window)) return noop;
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return; io.unobserve(e.target);
    const el = e.target, to = Number(el.dataset.count), t0 = performance.now();
    const step = t => { const k = Math.min(1, (t - t0) / 900); show(el, to * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }), { threshold: 0.6 });
  els.forEach(el => { show(el, 0); io.observe(el); });
  return () => { io.disconnect(); els.forEach(el => show(el, Number(el.dataset.count))); };
}

export default function useMotion() {
  useEffect(() => {
    const stops = [initCardSpotlight(), initScrollProgress(), initScrollSpy(), initHeroMotion(), initCountUp()];
    return () => stops.forEach(stop => stop());
  }, []);
}
