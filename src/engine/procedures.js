// Course procedures. Every function takes raw form strings and returns
// { title, result:[{label,value}], steps[], formulas[{expr,where}], assumptions[], warnings[], plot }.
import { D, quantile, gammaPQ, lgamma, InputError } from './stats.js';
export { InputError };
const f = x => x === Infinity ? '∞' : x === -Infinity ? '−∞' : String(+x.toPrecision(7));
const need = (v, name, o = {}) => {
  const x = typeof v === 'string' && v.trim() === '' ? NaN : Number(v);
  if (!Number.isFinite(x)) throw new InputError(`${name} must be a number.`);
  if (o.pos && x <= 0) throw new InputError(`${name} must be greater than 0.`);
  if (o.int && !Number.isInteger(x)) throw new InputError(`${name} must be a whole number.`);
  if (x < (o.min ?? -Infinity) || x > (o.max ?? Infinity)) throw new InputError(`${name} must be between ${o.min ?? '−∞'} and ${o.max ?? '∞'}.`);
  return x;
};
const unused = (v, name, w) => { if (v !== undefined && String(v).trim() !== '') w.push(`${name} was entered but is not used for this question type.`); };

export function curvePlot(d, { shade = [], markers = [], title, xlabel }) {
  let [lo, hi] = d.range();
  const pts = markers.map(m => m.x).concat(shade.flatMap(s => [s.from, s.to])).filter(Number.isFinite);
  if (pts.length) { const pad = (hi - lo) * 0.05; lo = Math.min(lo, Math.min(...pts) - pad); hi = Math.max(hi, Math.max(...pts) + pad); }
  if (d.sLo === 0) lo = Math.max(lo, 0);
  const N = 1200, xs = [], ys = [], a = d.sLo === 0 ? lo + (hi - lo) * 1e-4 : lo;
  for (let i = 0; i <= N; i++) { const x = a + (hi - a) * i / N; xs.push(x); ys.push(d.pdf(x)); }
  return { kind: 'curve', title, xlabel, ylabel: 'density f(x)', xs, ys, markers,
    shade: shade.map(s => ({ from: Math.max(s.from, xs[0]), to: Math.min(s.to, hi) })) };
}
const make = (type, a, b) => type === 'normal' ? D.normal() : type === 'chi2' ? D.chi2(a) : type === 't' ? D.t(a) : D.F(a, b);

function distributionParams(i, type) {
  if (type === 'normal') return { a1: 0, a2: 0, n: null };
  if (type === 'F') return {
    a1: need(i.df1, 'numerator degrees of freedom', { pos: true }),
    a2: need(i.df2, 'denominator degrees of freedom', { pos: true }),
    n: null,
  };
  const n = need(i.n, 'sample size n', { int: true, min: 2 });
  return { a1: n - 1, a2: 0, n };
}

function normalCore({ mu, sd, kind, a, b, sym, title, preSteps = [], assumptions, warnings = [], N }) {
  const Z = D.normal(), d = D.normal(mu, sd), z = v => (v - mu) / sd, steps = [...preSteps];
  steps.push(`Standardize with z = (x − μ)/σ, μ = ${f(mu)}, σ = ${f(sd)}.`);
  let p, shade, markers;
  if (kind === 'left') { const za = z(a); p = Z.cdf(za); steps.push(`P(${sym} ≤ ${f(a)}) = P(Z ≤ ${f(za)}) = Φ(${f(za)}) = ${f(p)}`); shade = [{ from: -Infinity, to: a }]; markers = [{ x: a, label: `a=${f(a)}` }]; }
  else if (kind === 'right') { const za = z(a); p = Z.sf(za); steps.push(`P(${sym} ≥ ${f(a)}) = P(Z ≥ ${f(za)}) = 1 − Φ(${f(za)}) = ${f(p)}`); shade = [{ from: a, to: Infinity }]; markers = [{ x: a, label: `a=${f(a)}` }]; }
  else {
    if (!(a < b)) throw new InputError('For an interval, a must be smaller than b.');
    const za = z(a), zb = z(b); p = za > 0 ? Z.sf(za) - Z.sf(zb) : Z.cdf(zb) - Z.cdf(za);
    steps.push(`P(${f(a)} ≤ ${sym} ≤ ${f(b)}) = P(${f(za)} ≤ Z ≤ ${f(zb)}) = Φ(${f(zb)}) − Φ(${f(za)}) = ${f(p)}`);
    shade = [{ from: a, to: b }]; markers = [{ x: a, label: `a=${f(a)}` }, { x: b, label: `b=${f(b)}` }];
  }
  if (kind !== 'between') unused(b, 'b', warnings);
  const result = [{ label: 'Probability', value: p }, { label: 'Percentage', value: `${f(p * 100)} %` }];
  if (N !== undefined && String(N).trim() !== '') { const n = need(N, 'N', { pos: true }); result.push({ label: `Expected count out of ${f(n)}`, value: p * n }); steps.push(`Expected count = p × N = ${f(p)} × ${f(n)} = ${f(p * n)} (unrounded).`); }
  return { title, result, steps, assumptions, warnings,
    formulas: [{ expr: 'Z = (X − μ)/σ ~ N(0,1)', where: 'μ mean, σ standard deviation (not variance), Φ standard normal cdf' }],
    plot: curvePlot(d, { shade, markers, title: `${d.name}: shaded region = ${f(p)}`, xlabel: sym }) };
}
const sdOf = (i, w) => { const v = i.spreadType === 'var'; const s = need(i.spread, v ? 'σ²' : 'σ', { pos: true }); return v ? Math.sqrt(s) : s; };
const normalAssump = ['X is normally distributed (student must verify; the app cannot check this).'];

export function normalProb(i) {
  const mu = need(i.mu, 'μ'), sd = sdOf(i), a = need(i.a, 'a'), b = i.kind === 'between' ? need(i.b, 'b') : i.b;
  const pre = i.spreadType === 'var' ? [`Variance given: σ² = ${f(sd * sd)}, so σ = √σ² = ${f(sd)}.`] : [];
  return normalCore({ mu, sd, kind: i.kind, a, b, sym: 'X', title: 'Normal probability', preSteps: pre, assumptions: normalAssump, N: i.N });
}
export function normalInverse(i) {
  const mu = need(i.mu, 'μ'), sd = sdOf(i), p = need(i.p, 'p', { min: 0, max: 1 }), right = i.tail === 'right';
  const Z = D.normal(), z = quantile(Z, p, { upper: right }), x = mu + sd * z, d = D.normal(mu, sd);
  return { title: 'Inverse normal (quantile)', result: [{ label: 'z', value: z }, { label: 'x', value: x }],
    steps: [`Find z with ${right ? 'P(Z > z) = ' : 'Φ(z) = '}${f(p)}: z = ${f(z)}.`, `Un-standardize: x = μ + σz = ${f(mu)} + ${f(sd)}×${f(z)} = ${f(x)}.`],
    formulas: [{ expr: 'x = μ + σ z', where: 'z = Φ⁻¹(p) is the standard normal quantile' }], assumptions: normalAssump, warnings: [],
    plot: curvePlot(d, { shade: right ? [{ from: x, to: Infinity }] : [{ from: -Infinity, to: x }], markers: [{ x, label: `x=${f(x)}` }], title: `${d.name}: tail area = ${f(p)}`, xlabel: 'X' }) };
}
export function clt(i) {
  const mu = need(i.mu, 'μ'), sg = need(i.sigma, 'σ (population SD)', { pos: true }), n = need(i.n, 'n', { pos: true, int: true }), se = sg / Math.sqrt(n), w = [];
  if (n < 30) w.push('n < 30: the CLT normal approximation is only reliable here if the population itself is roughly normal.');
  return normalCore({ mu, sd: se, kind: i.kind, a: need(i.a, 'a'), b: i.kind === 'between' ? need(i.b, 'b') : i.b, sym: 'X̄', title: 'Central Limit Theorem: sampling distribution of X̄', warnings: w,
    preSteps: [`CLT: X̄ is approximately N(μ, σ²/n).`, `Standard error SE = σ/√n = ${f(sg)}/√${n} = ${f(se)}; mean of X̄ = μ = ${f(mu)}.`],
    assumptions: ['Independent observations from one population with finite mean μ and variance σ² (verify).', 'n large (rule of thumb n ≥ 30) or population ≈ normal (verify).', 'σ is the population standard deviation.'] });
}
export function critical(i) {
  const type = i.dist, { a1, a2, n } = distributionParams(i, type);
  const al = need(i.alpha, 'α', { min: 1e-9, max: 0.999 }), d = make(type, a1, a2), nm = d.name, w = [];
  let lo = null, hi = null, steps = [], shade = [];
  if (n !== null) steps.push(`Sample size n = ${n}; degrees of freedom df = n − 1 = ${a1}.`);
  if (type === 'F') steps.push(`F degrees of freedom: numerator df₁ = ${a1}, denominator df₂ = ${a2}.`);
  if (i.tail === 'upper' || i.tail === 'two') { hi = quantile(d, i.tail === 'two' ? al / 2 : al, { upper: true }); }
  if (i.tail === 'lower' || i.tail === 'two') { lo = quantile(d, i.tail === 'two' ? al / 2 : al); }
  if (hi !== null) { steps.push(`Upper critical value: P(X > c) = ${f(i.tail === 'two' ? al / 2 : al)} ⇒ c = ${f(hi)}.`); shade.push({ from: hi, to: Infinity }); }
  if (lo !== null) { steps.push(`Lower critical value: P(X < c) = ${f(i.tail === 'two' ? al / 2 : al)} ⇒ c = ${f(lo)}.`); shade.push({ from: -Infinity, to: lo }); }
  if (type === 'chi2' || type === 'F') { if (i.tail === 'lower' || i.tail === 'two') w.push(`${type === 'F' ? 'F' : 'χ²'} is not symmetric: the lower critical value is NOT the negative of the upper one.`); }
  return { title: `Critical value(s): ${nm}`, result: [...(lo !== null ? [{ label: 'Lower critical value', value: lo }] : []), ...(hi !== null ? [{ label: 'Upper critical value', value: hi }] : [])],
    steps, formulas: [{ expr: 'P(X > c_upper) = α (one-tailed) or α/2 (two-tailed)', where: type === 'chi2' ? 'For a one-sample variance setting, df = n − 1; α is the significance level.' : 'α is the significance level; c is the quantile for the selected tail.' }], assumptions: [type === 'chi2' ? `Distribution is ${nm}; using df = n − 1 for variance inference assumes a random sample from a normal population.` : `Distribution is ${nm}.`], warnings: w,
    plot: curvePlot(d, { shade, markers: [...(lo !== null ? [{ x: lo, label: `c=${f(lo)}` }] : []), ...(hi !== null ? [{ x: hi, label: `c=${f(hi)}` }] : [])], title: `${nm}: rejection/tail area(s) total ${f(i.tail === 'two' ? al : al)}`, xlabel: 'x' }) };
}
export function tailProb(i) {
  const type = i.dist, { a1, a2, n } = distributionParams(i, type), d = make(type, a1, a2), x = need(i.x, 'x');
  if (d.sLo === 0 && x < 0) throw new InputError(`${d.name} only takes values ≥ 0.`);
  const L = d.cdf(x), U = d.sf(x);
  const steps = n === null ? [] : [`Sample size n = ${n}; degrees of freedom df = n − 1 = ${a1}.`];
  if (type === 'F') steps.push(`F degrees of freedom: numerator df₁ = ${a1}, denominator df₂ = ${a2}.`);
  steps.push(`Left tail = F(${f(x)}) = ${f(L)}.`, `Right tail = 1 − F(${f(x)}) = ${f(U)} (computed directly, not by subtraction).`);
  return { title: `Tail probabilities: ${d.name}`, result: [{ label: 'P(X ≤ x) (left tail)', value: L }, { label: 'P(X ≥ x) (right tail)', value: U }],
    steps,
    formulas: [{ expr: 'P(X ≥ x) = 1 − F(x)', where: 'F is the cdf of the chosen distribution' }], assumptions: [type === 'chi2' ? `Distribution is ${d.name}; df = n − 1 here assumes a normal-population variance setting.` : `Distribution is ${d.name}.`], warnings: [],
    plot: curvePlot(d, { shade: [{ from: x, to: Infinity }], markers: [{ x, label: `x=${f(x)}` }], title: `${d.name}: shaded right tail = ${f(U)}`, xlabel: 'x' }) };
}
function meanSetup(i) {
  const two = i.design === 'two', n1 = need(i.n1, 'n₁', { int: true, min: 2 }), x1 = need(i.x1, 'x̄₁'), known = !two && i.known === 'yes', s1 = need(i.s1, known ? 'σ' : 's₁', { pos: true });
  if (!two) {
    const se = s1 / Math.sqrt(n1), useZ = known || n1 >= 30, ref = useZ ? D.normal() : D.t(n1 - 1), stat = useZ ? 'z' : 't';
    const refName = useZ ? 'Z ~ N(0,1)' : `T ~ t(${n1 - 1})`;
    const seStep = `SE = ${known ? 'σ' : 's'}/√n = ${f(s1)}/√${n1} = ${f(se)}`;
    const methodStep = known
      ? `Population SD σ is known; use the standard normal reference distribution.`
      : n1 >= 30
        ? `σ is unknown and n = ${n1} ≥ 30; use s to estimate σ and the large-sample z procedure shown in the course slides.`
        : `σ is unknown and n = ${n1} < 30; use t with df = n − 1 = ${n1 - 1}.`;
    return { est: x1, se, ref, refName, stat, par: 'μ', seStep, methodStep, n: n1, est0: 'x̄',
      assumptions: ['Random sample; independent observations (verify).', known ? 'σ is known; population normal or n large (verify).' : n1 >= 30 ? 'σ is estimated by s; the course uses the large-sample z approximation for n ≥ 30.' : 'For the small-sample t procedure, the population should be approximately normal.'],
      warnings: !known && n1 < 30 ? ['Small n with unknown σ: check that the population is approximately normal before relying on the t procedure.'] : [] };
  }
  const n2 = need(i.n2, 'n₂', { int: true, min: 2 }), x2 = need(i.x2, 'x̄₂'), s2 = need(i.s2, 's₂', { pos: true }), v1 = s1 * s1 / n1, v2 = s2 * s2 / n2, se = Math.sqrt(v1 + v2), df = (v1 + v2) ** 2 / (v1 * v1 / (n1 - 1) + v2 * v2 / (n2 - 1));
  return { est: x1 - x2, se, ref: D.t(df), refName: `T ~ t(${f(df)})`, stat: 't', par: 'μ₁ − μ₂', est0: 'x̄₁ − x̄₂', seStep: `SE = √(s₁²/n₁ + s₂²/n₂) = ${f(se)}; Welch df = ${f(df)}`, methodStep: `Two independent samples: use Welch's t procedure with Welch–Satterthwaite df = ${f(df)}.`,
    assumptions: ['Two independent random samples (verify).', 'Each population ≈ normal or n large (verify).', 'Welch procedure: equal variances NOT assumed.'], warnings: Math.min(n1, n2) < 30 ? ['Small sample size: check normality before relying on the t procedure.'] : [] };
}
export function ciMean(i) {
  if (i.design === 'two') throw new InputError('This course screen is for a one-sample confidence interval.');
  const m = meanSetup({ ...i, design: 'one' }), conf = need(i.conf, 'confidence level (%)', { min: 50, max: 99.99 }), al = 1 - conf / 100;
  const c = quantile(m.ref, al / 2, { upper: true }), lo = m.est - c * m.se, hi = m.est + c * m.se, width = hi - lo;
  const sc = { ...m.ref, pdf: x => m.ref.pdf((x - m.est) / m.se) / m.se, range: () => [m.est - 4.5 * m.se, m.est + 4.5 * m.se] };
  const criticalStep = m.stat === 't'
    ? `t critical value t(α/2, n − 1) = t(${f(al / 2)}, ${m.n - 1}) = ${f(c)}.`
    : `z critical value z(upper tail α/2) = z(${f(al / 2)}) = ${f(c)}.`;
  const intervalFormula = m.stat === 't' ? 'x̄ ± t_(α/2,n−1) · s/√n' : `x̄ ± z_(α/2) · ${i.known === 'yes' ? 'σ' : 's'}/√n`;
  return { title: `Confidence interval for ${m.par}`, result: [{ label: 'Point estimate', value: m.est }, { label: 'Sample size n', value: m.n }, { label: 'Standard error', value: m.se }, { label: `Critical value (${m.stat})`, value: c }, { label: 'Confidence interval', value: `(${f(lo)}, ${f(hi)})` }, { label: 'Interval width W = U − L', value: width }],
    steps: [`Point estimate of ${m.par}: ${m.est0} = ${f(m.est)}.`, m.seStep, m.methodStep, `Confidence level = ${f(conf)}%; α = 1 − ${f(conf / 100)} = ${f(al)}; α/2 = ${f(al / 2)}.`, criticalStep, `Interval = ${f(m.est)} ± (${f(c)} × ${f(m.se)}) = (${f(lo)}, ${f(hi)}).`, `W = U − L = ${f(hi)} − (${f(lo)}) = ${f(width)}.`],
    formulas: [{ expr: intervalFormula, where: 'Use z when σ is known or, per the course slides, when σ is unknown and n ≥ 30; use t with df = n − 1 when σ is unknown and n < 30.' }, { expr: 'W = U − L', where: 'Width of the confidence interval' }], assumptions: m.assumptions, warnings: [...m.warnings, 'The confidence level describes the long-run procedure, not the probability this single interval contains the parameter.'],
    plot: curvePlot(sc, { shade: [{ from: lo, to: hi }], markers: [{ x: lo, label: `L=${f(lo)}` }, { x: m.est, label: 'est' }, { x: hi, label: `U=${f(hi)}` }], title: 'Sampling distribution of the estimate; shaded = confidence interval', xlabel: m.par }) };
}

export function sampleSizeMean(i) {
  const sd = need(i.spread, 'σ or pilot s', { pos: true }), e = need(i.error, 'maximum allowed half-width E', { pos: true });
  const conf = need(i.conf, 'confidence level (%)', { min: 50, max: 99.99 }), al = 1 - conf / 100, z = quantile(D.normal(), al / 2, { upper: true });
  const unrounded = (z * sd / e) ** 2;
  if (!Number.isFinite(unrounded) || unrounded > Number.MAX_SAFE_INTEGER) throw new InputError('The required sample size is too large to represent safely.');
  const n = Math.max(2, Math.ceil(unrounded)), achieved = z * sd / Math.sqrt(n), w = [], sdSymbol = i.sdSource === 'known' ? 'σ' : 's';
  if (i.sdSource === 'pilot') w.push('A pilot sample SD s is only a planning estimate of σ; update the sample size if a better SD estimate becomes available.');
  return { title: 'Required sample size for a mean', result: [{ label: 'Required sample size n', value: n }, { label: 'Unrounded n*', value: unrounded }, { label: 'z critical value', value: z }, { label: 'Achieved half-width at n', value: achieved }],
    steps: [`Confidence level = ${f(conf)}%; α = ${f(al)}; α/2 = ${f(al / 2)}.`, `Use z(upper tail α/2) = ${f(z)}.`, `n* = (z × ${sdSymbol}/E)² = (${f(z)} × ${f(sd)}/${f(e)})² = ${f(unrounded)}.`, `Round up to the next whole number: n = ceil(${f(unrounded)}) = ${n}.`, `Check: z × ${sdSymbol}/√n = ${f(z)} × ${f(sd)}/√${n} = ${f(achieved)}, which is ≤ E = ${f(e)}.`],
    formulas: [{ expr: 'n = ceil((z_(1−α/2) · σ / E)²)', where: 'Use a pilot sample SD s in place of σ when the population SD is unknown; always round n upward.' }], assumptions: ['The observations are independent.', 'The population SD σ is known or has a reasonable pilot estimate.', 'The z-based formula follows the course slide for confidence-interval precision.'], warnings: w,
    plot: curvePlot(D.normal(), { shade: [{ from: -z, to: z }], markers: [{ x: -z, label: `−z=${f(-z)}` }, { x: z, label: `z=${f(z)}` }], title: `${f(conf)}% central normal area used for planning`, xlabel: 'z' }) };
}
export function testMean(i) {
  const m = meanSetup(i), mu0 = need(i.mu0, 'hypothesized value'), al = need(i.alpha, 'α', { min: 1e-9, max: 0.5 }), statistic = (m.est - mu0) / m.se, alt = i.alt;
  const p = alt === 'two' ? 2 * m.ref.sf(Math.abs(statistic)) : alt === 'left' ? m.ref.cdf(statistic) : m.ref.sf(statistic);
  const cu = alt === 'two' ? quantile(m.ref, al / 2, { upper: true }) : alt === 'right' ? quantile(m.ref, al, { upper: true }) : null, cl = alt === 'two' ? -cu : alt === 'left' ? quantile(m.ref, al) : null;
  const rej = p < al, sym = alt === 'two' ? '≠' : alt === 'left' ? '<' : '>';
  const shade = [...(cu !== null ? [{ from: cu, to: Infinity }] : []), ...(cl !== null ? [{ from: -Infinity, to: cl }] : [])];
  const refSymbol = m.stat === 't' ? 'T' : 'Z';
  return { title: `Hypothesis test for ${m.par}`, result: [{ label: `Test statistic ${m.stat}`, value: statistic }, { label: 'p-value', value: p }, { label: 'Decision', value: rej ? 'Reject H₀' : 'Fail to reject H₀' }],
    steps: [`H₀: ${m.par} = ${f(mu0)}   vs   H₁: ${m.par} ${sym} ${f(mu0)};  α = ${f(al)}.`, m.seStep, m.methodStep, `${m.stat} = (${m.est0} − ${f(mu0)})/SE = (${f(m.est)} − ${f(mu0)})/${f(m.se)} = ${f(statistic)}; reference ${m.refName}.`,
      `Critical value(s): ${[cl, cu].filter(v => v !== null).map(f).join(', ')}.`, `p-value = ${alt === 'two' ? `2·P(${refSymbol} ≥ |${m.stat}|)` : alt === 'left' ? `P(${refSymbol} ≤ ${m.stat})` : `P(${refSymbol} ≥ ${m.stat})`} = ${f(p)}.`,
      `Decision rule: reject H₀ if p < α (equivalently, if the statistic falls in the shaded region). ${f(p)} ${rej ? '<' : '≥'} ${f(al)} ⇒ ${rej ? 'reject' : 'fail to reject'} H₀.`,
      `Conclusion: at the ${f(al * 100)}% level there is ${rej ? '' : 'not '}sufficient evidence that ${m.par} ${sym} ${f(mu0)}.`],
    formulas: [{ expr: `${m.stat} = (estimate − hypothesized value)/SE`, where: 'SE standard error of the estimate' }], assumptions: m.assumptions, warnings: [...m.warnings, 'Failing to reject H₀ is not proof that H₀ is true.'],
    plot: curvePlot(m.ref, { shade, markers: [{ x: statistic, label: `${m.stat}=${f(statistic)}` }], title: `${m.refName}: shaded = rejection region, line = observed statistic`, xlabel: m.stat }) };
}
const nums = (s, name) => s.split(/[\s,;]+/).filter(Boolean).map(v => { const x = Number(v); if (!Number.isFinite(x)) throw new InputError(`${name}: "${v}" is not a number.`); return x; });
export function regression(i) {
  const rows = i.data.split('\n').map(r => r.trim()).filter(Boolean).map((r, k) => { const v = nums(r, `Line ${k + 1}`); if (v.length !== 2) throw new InputError(`Line ${k + 1} must contain exactly two numbers (x, y).`); return v; });
  const n = rows.length; if (n < 3) throw new InputError('Regression needs at least 3 (x, y) pairs.');
  const xs = rows.map(r => r[0]), ys = rows.map(r => r[1]), mx = xs.reduce((a, b) => a + b) / n, my = ys.reduce((a, b) => a + b) / n;
  const Sxx = xs.reduce((a, x) => a + (x - mx) ** 2, 0), Sxy = xs.reduce((a, x, k) => a + (x - mx) * (ys[k] - my), 0), Syy = ys.reduce((a, y) => a + (y - my) ** 2, 0);
  if (Sxx === 0) throw new InputError('All x values are identical: the slope cannot be estimated.');
  const b1 = Sxy / Sxx, b0 = my - b1 * mx, SSR = b1 * Sxy, SSE = Syy - SSR, r2 = Syy === 0 ? 1 : SSR / Syy, s2 = SSE / (n - 2), seb = Math.sqrt(s2 / Sxx), tt = seb === 0 ? Infinity : b1 / seb, T = D.t(n - 2), p = 2 * T.sf(Math.abs(tt));
  const x0 = Math.min(...xs), x1 = Math.max(...xs);
  return { title: 'Simple linear regression', result: [{ label: 'Fitted line', value: `ŷ = ${f(b0)} + ${f(b1)}·x` }, { label: 'Slope b₁', value: b1 }, { label: 'Intercept b₀', value: b0 }, { label: 'R²', value: r2 }, { label: 'r', value: Math.sign(b1) * Math.sqrt(r2) }, { label: 't for H₀: β₁=0', value: tt }, { label: 'p-value (slope)', value: p }],
    steps: [`n = ${n}, x̄ = ${f(mx)}, ȳ = ${f(my)}.`, `Sxx = Σ(x−x̄)² = ${f(Sxx)}, Sxy = Σ(x−x̄)(y−ȳ) = ${f(Sxy)}, Syy = ${f(Syy)}.`, `b₁ = Sxy/Sxx = ${f(b1)};  b₀ = ȳ − b₁x̄ = ${f(b0)}.`, `SSE = Syy − b₁Sxy = ${f(SSE)};  s² = SSE/(n−2) = ${f(s2)};  SE(b₁) = √(s²/Sxx) = ${f(seb)}.`, `R² = 1 − SSE/Syy = ${f(r2)}.`],
    formulas: [{ expr: 'b₁ = Sxy/Sxx,  b₀ = ȳ − b₁x̄', where: 'Least-squares slope and intercept' }], assumptions: ['Linear relationship, independent errors, constant error variance, roughly normal errors (check with residual plots; the app cannot verify these).'],
    warnings: ['Correlation/regression association does not prove causation.', 'Do not extrapolate beyond the observed x range.'],
    plot: { kind: 'scatter', title: `Scatter and least-squares line, ŷ = ${f(b0)} + ${f(b1)}x`, xlabel: 'x', ylabel: 'y', points: rows.map(([x, y]) => ({ x, y })), lines: [{ x1: x0, y1: b0 + b1 * x0, x2: x1, y2: b0 + b1 * x1 }] } };
}
export function anova(i) {
  const gs = i.data.split('\n').map(r => r.trim()).filter(Boolean).map(r => nums(r.replace(/^[^:]*:/, ''), 'Group data'));
  const k = gs.length; if (k < 2) throw new InputError('One-way ANOVA needs at least 2 groups (one per line).');
  gs.forEach((g, j) => { if (g.length < 2) throw new InputError(`Group ${j + 1} needs at least 2 observations.`); });
  const al = need(i.alpha, 'α', { min: 1e-9, max: 0.5 }), N = gs.reduce((a, g) => a + g.length, 0), gm = gs.flat().reduce((a, b) => a + b) / N, ms = gs.map(g => g.reduce((a, b) => a + b) / g.length);
  const SSB = gs.reduce((a, g, j) => a + g.length * (ms[j] - gm) ** 2, 0), SSW = gs.reduce((a, g, j) => a + g.reduce((s, x) => s + (x - ms[j]) ** 2, 0), 0);
  if (SSW === 0) throw new InputError('Within-group variation is zero; the F statistic is undefined.');
  const d1 = k - 1, d2 = N - k, MSB = SSB / d1, MSW = SSW / d2, F = MSB / MSW, Fd = D.F(d1, d2), p = Fd.sf(F), c = quantile(Fd, al, { upper: true });
  return { title: 'One-way ANOVA', result: [{ label: 'F', value: F }, { label: 'p-value', value: p }, { label: `Critical F (α=${f(al)})`, value: c }, { label: 'Decision', value: p < al ? 'Reject H₀ (means not all equal)' : 'Fail to reject H₀' }],
    table: { head: ['Source', 'SS', 'df', 'MS', 'F', 'p'], rows: [['Between', f(SSB), d1, f(MSB), f(F), f(p)], ['Within', f(SSW), d2, f(MSW), '', ''], ['Total', f(SSB + SSW), N - 1, '', '', '']] },
    steps: [`k = ${k} groups, N = ${N}, grand mean = ${f(gm)}; group means = ${ms.map(f).join(', ')}.`, `SSB = Σ nⱼ(x̄ⱼ − x̄)² = ${f(SSB)};  SSW = ΣΣ(x − x̄ⱼ)² = ${f(SSW)}.`, `df: between = k−1 = ${d1}, within = N−k = ${d2}.`, `MSB = ${f(MSB)}, MSW = ${f(MSW)}, F = MSB/MSW = ${f(F)}.`, `H₀: all group means equal.  p = P(F(${d1},${d2}) ≥ ${f(F)}) = ${f(p)} ${p < al ? '<' : '≥'} α = ${f(al)}.`, `Conclusion: ${p < al ? 'evidence that at least one population mean differs' : 'not enough evidence that the means differ'}.`],
    formulas: [{ expr: 'F = MSB/MSW = [SSB/(k−1)] / [SSW/(N−k)]', where: 'SSB between-group SS, SSW within-group SS, k groups, N observations' }], assumptions: ['Independent observations, approximately normal groups, equal group variances (verify; plots do not prove these).'],
    warnings: ['A significant F does not say which means differ (needs a post-hoc test, not implemented).'],
    plot: { kind: 'scatter', title: 'Observations by group (dots) with group means (bars)', xlabel: 'group', ylabel: 'value', points: gs.flatMap((g, j) => g.map(y => ({ x: j + 1, y }))), lines: ms.map((m, j) => ({ x1: j + 0.7, y1: m, x2: j + 1.3, y2: m })) } };
}
export function poisson(i) {
  const lam = need(i.rate, 'rate λ', { pos: true }), t = need(i.t, 'time t', { pos: true }), k = need(i.k, 'k', { int: true, min: 0 }), mu = lam * t;
  const pmf = j => Math.exp(j * Math.log(mu) - mu - lgamma(j + 1)), cdf = j => j < 0 ? 0 : gammaPQ(j + 1, mu)[1], kind = i.kind;
  const p = kind === 'eq' ? pmf(k) : kind === 'le' ? cdf(k) : k === 0 ? 1 : gammaPQ(k, mu)[0];
  const ev = j => kind === 'eq' ? j === k : kind === 'le' ? j <= k : j >= k, top = Math.ceil(Math.max(k + 3, mu + 5 * Math.sqrt(mu) + 3));
  const sym = kind === 'eq' ? '=' : kind === 'le' ? '≤' : '≥';
  return { title: 'Poisson process', result: [{ label: `P(N(t) ${sym} ${k})`, value: p }, { label: 'Mean count μ = λt', value: mu }, { label: 'P(no event in t) = e^(−λt)', value: Math.exp(-mu) }],
    steps: [`Model: events occur as a Poisson process with rate λ = ${f(lam)} per unit time; N(t) ~ Poisson(μ = λt).`, `μ = λt = ${f(lam)} × ${f(t)} = ${f(mu)}.`, `P(N = j) = e^(−μ) μʲ / j!.`, `P(N(t) ${sym} ${k}) = ${f(p)}.`, `Waiting time to first event is Exponential(λ); P(T₁ > t) = e^(−λt) = ${f(Math.exp(-mu))}.`],
    formulas: [{ expr: 'P(N(t)=j) = e^(−λt) (λt)ʲ / j!', where: 'λ rate (events per unit time), t length of interval, j event count' }], assumptions: ['Events occur independently, one at a time, at a constant average rate λ (verify). λ and t must use the same time unit.'], warnings: [],
    plot: { kind: 'bars', title: `Poisson(μ=${f(mu)}) pmf; highlighted bars = event N ${sym} ${k}`, xlabel: 'number of events N(t)', ylabel: 'P(N = j)', bars: Array.from({ length: top + 1 }, (_, j) => ({ x: j, y: pmf(j), hi: ev(j) })) } };
}

