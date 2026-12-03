// Presentation only: fades result panels in as they scroll into view. Skipped entirely under prefers-reduced-motion.
const SEL = '.section-head, .chapter, .results, .solution .panel, .solution .notice, .scroll';
export function initReveal() {
  if (typeof window === 'undefined' || !('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  const scan = root => root.querySelectorAll?.(SEL).forEach(el => { if (!el.dataset.rv) { el.dataset.rv = '1'; el.classList.add('rv'); io.observe(el); } });
  scan(document); new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => n.nodeType === 1 && (n.matches?.(SEL) || true) && scan(n.matches?.(SEL) ? n.parentNode : n)))).observe(document.getElementById('root'), { childList: true, subtree: true });
}
