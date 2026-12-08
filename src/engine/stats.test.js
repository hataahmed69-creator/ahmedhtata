// Run: npm test  (Node built-in test runner). Reference sources are noted per block.
import test from 'node:test';
import assert from 'node:assert/strict';
import { D, quantile } from './stats.js';
import * as P from './procedures.js';
import { CHAPTERS, TOPICS } from '../topics.js';
const near = (a, b, tol, m) => assert.ok(Math.abs(a - b) <= tol, `${m ?? ''} got ${a}, expected ${b} ±${tol}`);
const val = (r, label) => r.result.find(x => x.label.startsWith(label)).value;
// area of plotted curve over [from,to] with linear interpolation at the clipped ends
function area(pl, from, to) {
  let s = 0; const { xs, ys } = pl, at = (k, x) => ys[k] + (ys[k + 1] - ys[k]) * (x - xs[k]) / (xs[k + 1] - xs[k]);
  for (let k = 0; k < xs.length - 1; k++) { const a = Math.max(xs[k], from), b = Math.min(xs[k + 1], to); if (b > a) s += (at(k, a) + at(k, b)) / 2 * (b - a); }
  return s;
}
test('Normal reference values (standard published constants)', () => {
  near(D.normal().cdf(1.96), 0.9750021048517795, 1e-12); near(D.normal().cdf(2), 0.9772498680518208, 1e-12);
  near(quantile(D.normal(), 0.975), 1.959963984540054, 1e-9); near(D.normal().pdf(0), 0.3989422804014327, 1e-14);
});
test('chi-square / t / F quantiles vs 4-decimal textbook tables', () => {
  near(quantile(D.chi2(1), 0.95), 3.841458820694124, 1e-9); near(quantile(D.chi2(10), 0.95), 18.3070, 5e-5);
  near(quantile(D.t(10), 0.975), 2.2281, 5e-5); near(quantile(D.t(5), 0.975), 2.5706, 5e-5);
  near(quantile(D.F(5, 10), 0.95), 3.3258, 5e-5); near(quantile(D.F(1, 10), 0.95), quantile(D.t(10), 0.975) ** 2, 1e-9, 'F(1,v)=t²');
  near(quantile(D.F(5, 10), 0.05, { upper: true }), quantile(D.F(5, 10), 0.95), 1e-9, 'upper-tail vs lower-tail agree');
});
test('cdf(quantile(p)) = p and cdf + sf = 1', () => {
  for (const d of [D.normal(2, 3), D.chi2(7), D.t(4.5), D.F(3, 12)]) for (const p of [0.001, 0.05, 0.5, 0.9, 0.999]) { near(d.cdf(quantile(d, p)), p, 1e-10, d.name); const x = quantile(d, p); near(d.cdf(x) + d.sf(x), 1, 1e-12); }
});
test('Lecture examples (slides 14-20; slide tables round z, so tolerance 5e-4)', () => {
  const n = o => P.normalProb({ spreadType: 'sd', b: '', N: '', ...o });
  near(val(P.normalProb({ mu: '16', spreadType: 'var', spread: '0.81', kind: 'left', a: '14', b: '', N: '' }), 'Prob'), 0.0132, 5e-4);
  near(val(n({ mu: '40', spread: '5', kind: 'between', a: '30', b: '55' }), 'Prob'), 0.9759, 5e-4);
  near(val(n({ mu: '40', spread: '5', kind: 'right', a: '45' }), 'Prob'), 0.1587, 5e-4);
  // Slide 17(c) prints 0.4013 − 0.1587 = 0.2426, but Φ(0.5) = 0.6915 (not 0.4013); correct value is 0.6915 − 0.1587 = 0.5328.
  near(val(n({ mu: '12', spread: '4', kind: 'between', a: '8', b: '14' }), 'Prob'), 0.5328, 5e-4);
  near(val(n({ mu: '68', spread: '3', kind: 'left', a: '64', N: '1000' }), 'Expected'), 91.8, 1); // slide rounds z to -1.33; exact z=-1.3333 gives 91.2
  near(P.normalInverse({ mu: '12', spreadType: 'var', spread: '9', p: '0.9875', tail: 'left' }).result[1].value, 18.72, 0.01);
  near(P.normalInverse({ mu: '12', spreadType: 'var', spread: '9', p: '0.25', tail: 'right' }).result[1].value, 14.0235, 0.01); // slide 20(b) prints k=10.025, an arithmetic slip: k-12=2.025 gives 14.025
});
test('left, right, interval and two-sided cases are consistent', () => {
  const b = { mu: '0', spreadType: 'sd', spread: '1', N: '' };
  const L = val(P.normalProb({ ...b, kind: 'left', a: '1', b: '' }), 'Prob'), R = val(P.normalProb({ ...b, kind: 'right', a: '1', b: '' }), 'Prob');
  near(L + R, 1, 1e-14); near(val(P.normalProb({ ...b, kind: 'between', a: '-1', b: '1' }), 'Prob'), 0.6826894921370859, 1e-12);
  const c = P.critical({ dist: 'normal', alpha: '0.05', tail: 'two' }); near(c.result[1].value, 1.959963984540054, 1e-9); near(c.result[0].value, -1.959963984540054, 1e-9);
  const ch = P.critical({ dist: 'chi2', n: '11', alpha: '0.05', tail: 'two' }); assert.ok(ch.result[0].value > 0 && Math.abs(ch.result[0].value) !== ch.result[1].value); assert.ok(ch.warnings.length); assert.ok(ch.steps.some(s => s.includes('df = n − 1 = 10')));
  const tp = P.tailProb({ dist: 't', n: '11', x: '2.2281388519' }); near(val(tp, 'P(X ≤'), 0.975, 1e-7); assert.ok(tp.steps.some(s => s.includes('df = n − 1 = 10')));
});
test('CLT: X̄ ~ N(50, 10²/25); P(X̄>52)=P(Z>1)', () => {
  const r = P.clt({ mu: '50', sigma: '10', n: '25', kind: 'right', a: '52', b: '' });
  near(val(r, 'Prob'), 0.15865525393145707, 1e-12); assert.match(r.steps[1], /SE = σ\/√n = 10\/√25 = 2/);
  assert.ok(P.clt({ mu: '0', sigma: '1', n: '10', kind: 'left', a: '0', b: '' }).warnings.length, 'small-n warning');
});
test('One-sample confidence intervals follow the lecture z/t rules and report width, not margin of error', () => {
  const z = P.ciMean({ known: 'yes', n1: '25', x1: '50', s1: '10', conf: '95' });
  assert.match(val(z, 'Confidence interval'), /^\(46\.08\d*, 53\.91\d*\)$/); near(val(z, 'Critical'), 1.959963984540054, 1e-9);
  near(val(z, 'Interval width'), 2 * 1.959963984540054 * 2, 1e-9); assert.ok(!z.result.some(r => /margin of error/i.test(r.label)));
  assert.ok(z.steps.some(s => s.includes('α/2 = 0.025'))); assert.ok(z.steps.some(s => s.includes('z(upper tail α/2)')));
  const t = P.ciMean({ known: 'no', n1: '12', x1: '7.38', s1: '1.24', conf: '95' });
  near(val(t, 'Critical'), quantile(D.t(11), 0.025, { upper: true }), 1e-10); assert.ok(t.steps.some(s => s.includes('df = n − 1 = 11')));
  const largeUnknown = P.ciMean({ known: 'no', n1: '36', x1: '2.6', s1: '4', conf: '95' });
  near(val(largeUnknown, 'Interval width'), 2 * 1.959963984540054 * 4 / 6, 1e-9);
  assert.match(val(largeUnknown, 'Confidence interval'), /^\(1\.293\d*, 3\.906\d*\)$/); assert.ok(largeUnknown.steps.some(s => s.includes('large-sample z procedure')));
  assert.throws(() => P.ciMean({ design: 'two', n1: '30', x1: '10', s1: '2', n2: '30', x2: '8', s2: '2', conf: '95' }), P.InputError);
  assert.equal(t.plot.shade.length, 1);
});
test('Sample size rounds up and satisfies the requested precision', () => {
  const r = P.sampleSizeMean({ sdSource: 'pilot', spread: '0.3', error: '0.05', conf: '95' });
  assert.equal(val(r, 'Required sample size'), 139); near(val(r, 'Unrounded'), 138.2925, 0.001);
  assert.ok(val(r, 'Achieved half-width') <= 0.05); assert.ok(r.warnings.length);
  assert.ok(1.959963984540054 * 0.3 / Math.sqrt(138) > 0.05, 'n=138 is insufficient, so n must round up to 139');
});
test('Chapter labels and confidence-interval fields match the lecture outline', () => {
  assert.match(CHAPTERS[1].title, /Distributions Derived From Normal Distributions/);
  assert.match(CHAPTERS[2].title, /Point Estimation, Confidence Interval/);
  const ciFields = TOPICS.find(t => t.id === 'ci').fields.map(f => f.k);
  assert.ok(ciFields.includes('n1') && ciFields.includes('x1') && ciFields.includes('s1'));
  assert.ok(!ciFields.includes('design') && !ciFields.includes('n2'));
  assert.ok(TOPICS.some(t => t.id === 'ss'), 'sample-size topic exists');
  const normalFields = TOPICS.find(t => t.id === 'np').fields.map(f => f.k);
  assert.ok(!normalFields.includes('N'), 'population size is not on the standard probability form');
  assert.ok(TOPICS.find(t => t.id === 'ne').fields.some(f => f.k === 'N'), 'population size is available for expected counts');
  assert.ok(TOPICS.find(t => t.id === 'ni'), 'inverse normal is included in chapter 1');
  const distributions = TOPICS.find(t => t.id === 'tp').fields.find(f => f.k === 'dist').opts.map(o => o[0]);
  assert.ok(['t', 'chi2', 'F'].every(d => distributions.includes(d)), 'chapter 2 offers Student t, chi-square, and F');
});
test('Hypothesis tests', () => {
  const z = P.testMean({ design: 'one', known: 'yes', n1: '25', x1: '52', s1: '10', mu0: '50', alt: 'two', alpha: '0.05' });
  near(val(z, 'Test'), 1, 1e-12); near(val(z, 'p-value'), 0.31731050786291415, 1e-12); assert.equal(val(z, 'Decision'), 'Fail to reject H₀');
  const r = P.testMean({ design: 'one', known: 'yes', n1: '100', x1: '53', s1: '10', mu0: '50', alt: 'right', alpha: '0.05' });
  near(val(r, 'p-value'), 0.0013498980316301, 1e-12); assert.equal(val(r, 'Decision'), 'Reject H₀');
  const t = P.testMean({ design: 'one', known: 'no', n1: '10', x1: '12.2281388', s1: '1', mu0: '10', alt: 'two', alpha: '0.05' });
  near(val(t, 'Test'), 2.2281388 * Math.sqrt(10), 1e-6); // t statistic arithmetic
  const tt = P.testMean({ design: 'one', known: 'no', n1: '11', x1: String(10 + 2.2281388519 / Math.sqrt(11)), s1: '1', mu0: '10', alt: 'two', alpha: '0.05' }); near(val(tt, 'p-value'), 0.05, 1e-6, 't(10) critical ⇒ p=.05');
  for (const [alt, symbol] of [['right', '>'], ['left', '<'], ['two', '≠']]) {
    const h = P.testMean({ design: 'one', known: 'yes', n1: '25', x1: '52', s1: '10', mu0: '50', alt, alpha: '0.05' });
    assert.ok(h.steps[0].includes(`H₁: μ ${symbol} 50`));
  }
  const large = P.testMean({ design: 'one', known: 'no', n1: '36', x1: '2.8', s1: '4', mu0: '2.6', alt: 'right', alpha: '0.05' });
  assert.ok(large.steps.some(s => s.includes('large-sample z procedure'))); assert.ok(large.steps.some(s => s.includes('P(Z ≥ z)')));
  const two = P.testMean({ design: 'two', n1: '12', x1: '7.38', s1: '1.24', n2: '10', x2: '6.8', s2: '1.1', mu0: '0', alt: 'right', alpha: '0.05' });
  assert.ok(two.steps[0].includes('H₀: μ₁ − μ₂ = 0')); assert.ok(two.steps[0].includes('H₁: μ₁ − μ₂ > 0'));
  assert.ok(two.steps.some(s => s.includes("Welch's t procedure")));
});
test('Linear regression with known coefficients', () => {
  const r = P.regression({ data: '1 2\n2 4\n3 5\n4 4\n5 5' });
  near(val(r, 'Slope'), 0.6, 1e-12); near(val(r, 'Intercept'), 2.2, 1e-12); near(val(r, 'R²'), 0.6, 1e-12);
  near(val(r, 't for'), 0.6 / Math.sqrt((2.4 / 3) / 10), 1e-12); assert.ok(r.warnings.some(w => /causation/.test(w)));
});
test('One-way ANOVA with exact answer', () => {
  const r = P.anova({ data: '1 2 3\n2 3 4\n3 4 5', alpha: '0.05' });
  near(val(r, 'F'), 3, 1e-12); near(val(r, 'p-value'), 0.125, 1e-12, 'F(2,6) sf = (1+x)^-3 at x=3'); assert.deepEqual(r.table.rows[0].slice(0, 4), ['Between', '6', 2, '3']);
});
test('Poisson process', () => {
  const e = P.poisson({ rate: '3', t: '1', k: '2', kind: 'eq' }), le = P.poisson({ rate: '3', t: '1', k: '2', kind: 'le' }), ge = P.poisson({ rate: '1.5', t: '2', k: '2', kind: 'ge' });
  near(val(e, 'P(N'), Math.exp(-3) * 4.5, 1e-14); near(val(le, 'P(N'), Math.exp(-3) * 8.5, 1e-14); near(val(ge, 'P(N'), 1 - Math.exp(-3) * 4, 1e-14);
  near(val(P.poisson({ rate: '2', t: '0.5', k: '0', kind: 'eq' }), 'P(no'), Math.exp(-1), 1e-14);
});
test('Invalid inputs raise InputError; assumptions flagged', () => {
  const bad = [() => P.normalProb({ mu: '0', spreadType: 'sd', spread: '-1', kind: 'left', a: '0' }), () => P.normalProb({ mu: 'abc', spreadType: 'sd', spread: '1', kind: 'left', a: '0' }),
    () => P.normalProb({ mu: '0', spreadType: 'sd', spread: '1', kind: 'between', a: '2', b: '1' }), () => P.critical({ dist: 't', n: '1', alpha: '0.05', tail: 'two' }), () => P.critical({ dist: 'normal', alpha: '1.5', tail: 'two' }),
    () => P.regression({ data: '1 2\n1 3\n1 4' }), () => P.regression({ data: '1 2\n2 3' }), () => P.anova({ data: '1 2 3', alpha: '0.05' }), () => P.anova({ data: '1 1\n2 2', alpha: '0.05' }),
    () => P.poisson({ rate: '0', t: '1', k: '1', kind: 'eq' }), () => P.poisson({ rate: '1', t: '1', k: '1.5', kind: 'eq' }), () => P.tailProb({ dist: 'chi2', n: '4', x: '-1' }), () => P.tailProb({ dist: 't', n: '2.5', x: '1' })];
  for (const f of bad) assert.throws(f, P.InputError);
  assert.ok(P.normalProb({ mu: '0', spreadType: 'sd', spread: '1', kind: 'left', a: '0', b: '5', N: '' }).warnings.some(w => /not used/.test(w)), 'unused input is reported, not silently dropped');
});
test('Plot shading/markers agree with computed numbers', () => {
  const n = P.normalProb({ mu: '40', spreadType: 'sd', spread: '5', kind: 'between', a: '30', b: '55', N: '' }), s = n.plot.shade[0];
  near(s.from, 30, 1e-12); near(s.to, 55, 1e-12); near(area(n.plot, s.from, s.to), val(n, 'Prob'), 1e-4); assert.deepEqual(n.plot.markers.map(m => m.x), [30, 55]);
  for (const [d, a1, a2] of [['chi2', '5', ''], ['t', '8', ''], ['F', '4', '9']]) {
    const params = d === 'F' ? { df1: a1, df2: a2 } : { n: String(+a1 + 1) };
    const c = P.critical({ dist: d, ...params, alpha: '0.05', tail: 'two' }), dd = d === 'chi2' ? D.chi2(+a1) : d === 't' ? D.t(+a1) : D.F(+a1, +a2); let tot = 0;
    for (const sh of c.plot.shade) near(area(c.plot, sh.from, sh.to), dd.cdf(sh.to) - dd.cdf(sh.from), 2e-4, `${d} plotted area equals true mass of clipped region`);
    near(dd.sf(c.result[1].value) + dd.cdf(c.result[0].value), 0.05, 1e-12, `${d} two tails total alpha`);
    assert.deepEqual(c.plot.markers.map(m => m.x).sort((x, y) => x - y), c.result.map(r => r.value).sort((x, y) => x - y));
  }
  const t = P.testMean({ design: 'one', known: 'no', n1: '15', x1: '5.4', s1: '1', mu0: '5', alt: 'right', alpha: '0.05' }); near(t.plot.markers[0].x, val(t, 'Test'), 1e-12); near(t.plot.shade[0].from, quantile(D.t(14), 0.05, { upper: true }), 1e-9);
  const ci = P.ciMean({ known: 'no', n1: '15', x1: '5', s1: '2', conf: '90' }); near(area(ci.plot, ci.plot.shade[0].from, ci.plot.shade[0].to), 0.9, 2e-3, 'CI region mass');
  const po = P.poisson({ rate: '2', t: '2', k: '3', kind: 'le' }); near(po.plot.bars.filter(b => b.hi).reduce((a, b) => a + b.y, 0), val(po, 'P(N'), 1e-12);
});

