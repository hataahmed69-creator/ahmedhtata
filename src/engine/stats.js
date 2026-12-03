// Numerical core: special functions (Lanczos lgamma, series/continued-fraction incomplete gamma & beta,
// after Numerical Recipes 3e §6.1-6.4) and the Normal/chi-square/t/F distributions. No UI code here.
export class InputError extends Error {}
const EPS = 1e-15, TINY = 1e-300;
const C = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
export function lgamma(x) {
  if (x < 0.5) return Math.log(Math.PI / Math.abs(Math.sin(Math.PI * x))) - lgamma(1 - x);
  x -= 1; const t = x + 7.5; let a = C[0];
  for (let i = 1; i < 9; i++) a += C[i] / (x + i);
  return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a);
}
/** Regularised incomplete gamma: returns [P(a,x), Q(a,x)], each computed without cancellation. */
export function gammaPQ(a, x) {
  if (x <= 0) return [0, 1];
  const pre = Math.exp(-x + a * Math.log(x) - lgamma(a));
  if (x < a + 1) {
    let ap = a, sum = 1 / a, del = sum;
    for (let n = 0; n < 10000; n++) { ap++; del *= x / ap; sum += del; if (Math.abs(del) < Math.abs(sum) * EPS) break; }
    const P = sum * pre; return [P, 1 - P];
  }
  let b = x + 1 - a, c = 1 / TINY, d = 1 / b, h = d;
  for (let i = 1; i < 10000; i++) {
    const an = -i * (i - a); b += 2; d = an * d + b; if (Math.abs(d) < TINY) d = TINY;
    c = b + an / c; if (Math.abs(c) < TINY) c = TINY; d = 1 / d; const del = d * c; h *= del;
    if (Math.abs(del - 1) < EPS) break;
  }
  const Q = pre * h; return [1 - Q, Q];
}
function betacf(x, a, b) {
  const qab = a + b, qap = a + 1, qam = a - 1; let c = 1, d = 1 - qab * x / qap;
  if (Math.abs(d) < TINY) d = TINY; d = 1 / d; let h = d;
  for (let m = 1; m < 10000; m++) {
    const m2 = 2 * m; let aa = m * (b - m) * x / ((qam + m2) * (a + m2));
    d = 1 + aa * d; if (Math.abs(d) < TINY) d = TINY; c = 1 + aa / c; if (Math.abs(c) < TINY) c = TINY; d = 1 / d; h *= d * c;
    aa = -(a + m) * (qab + m) * x / ((a + m2) * (qap + m2));
    d = 1 + aa * d; if (Math.abs(d) < TINY) d = TINY; c = 1 + aa / c; if (Math.abs(c) < TINY) c = TINY; d = 1 / d;
    const del = d * c; h *= del; if (Math.abs(del - 1) < EPS) break;
  }
  return h;
}
/** Regularised incomplete beta I_x(a,b). */
export function betaI(x, a, b) {
  if (x <= 0) return 0; if (x >= 1) return 1;
  const bt = Math.exp(lgamma(a + b) - lgamma(a) - lgamma(b) + a * Math.log(x) + b * Math.log(1 - x));
  return x < (a + 1) / (a + b + 2) ? bt * betacf(x, a, b) / a : 1 - bt * betacf(1 - x, b, a) / b;
}
const Phi = z => { const q = 0.5 * gammaPQ(0.5, z * z / 2)[1]; return z < 0 ? q : 1 - q; };
const needPos = (v, n) => { if (!(v > 0) || !Number.isFinite(v)) throw new InputError(`${n} must be a positive number.`); return v; };
export const D = {
  normal(mu = 0, sd = 1) {
    needPos(sd, 'σ');
    const d = { type: 'normal', name: mu === 0 && sd === 1 ? 'N(0, 1)' : `N(${mu}, ${sd}²)`, sLo: -Infinity,
      cdf: x => Phi((x - mu) / sd), sf: x => Phi(-(x - mu) / sd),
      pdf: x => Math.exp(-0.5 * ((x - mu) / sd) ** 2) / (sd * Math.sqrt(2 * Math.PI)), range: () => [mu - 4.5 * sd, mu + 4.5 * sd] };
    return d;
  },
  chi2(k) {
    needPos(k, 'degrees of freedom');
    const d = { type: 'chi2', name: `χ²(${k})`, sLo: 0, cdf: x => gammaPQ(k / 2, x / 2)[0], sf: x => gammaPQ(k / 2, x / 2)[1],
      pdf: x => x <= 0 ? 0 : Math.exp((k / 2 - 1) * Math.log(x) - x / 2 - (k / 2) * Math.LN2 - lgamma(k / 2)) };
    d.range = () => [0, quantile(d, 0.999) * 1.05]; return d;
  },
  t(v) {
    needPos(v, 'degrees of freedom');
    const cdf = x => { const ib = betaI(v / (v + x * x), v / 2, 0.5); return x >= 0 ? 1 - ib / 2 : ib / 2; };
    return { type: 't', name: `t(${+v.toPrecision(5)})`, sLo: -Infinity, cdf, sf: x => cdf(-x),
      pdf: x => Math.exp(lgamma((v + 1) / 2) - lgamma(v / 2) - 0.5 * Math.log(v * Math.PI) - ((v + 1) / 2) * Math.log1p(x * x / v)),
      range: () => [-5, 5] };
  },
  F(d1, d2) {
    needPos(d1, 'numerator df'); needPos(d2, 'denominator df');
    const d = { type: 'F', name: `F(${d1}, ${d2})`, sLo: 0, cdf: x => betaI(d1 * x / (d1 * x + d2), d1 / 2, d2 / 2), sf: x => betaI(d2 / (d2 + d1 * x), d2 / 2, d1 / 2),
      pdf: x => x <= 0 ? 0 : Math.exp(0.5 * (d1 * Math.log(d1 * x) + d2 * Math.log(d2) - (d1 + d2) * Math.log(d1 * x + d2)) - Math.log(x) - (lgamma(d1 / 2) + lgamma(d2 / 2) - lgamma((d1 + d2) / 2))) };
    d.range = () => [0, quantile(d, 0.99) * 1.1]; return d;
  },
};
/** Quantile by bracketed bisection on the cdf (or sf, for accuracy in the upper tail).
 *  quantile(d, p)              -> x with P(X <= x) = p
 *  quantile(d, a, {upper:true}) -> x with P(X >  x) = a  */
export function quantile(d, p, { upper = false } = {}) {
  if (!(p > 0 && p < 1)) throw new InputError('Probability must be strictly between 0 and 1.');
  const useSf = upper || p > 0.5, tgt = upper ? p : p > 0.5 ? 1 - p : p, f = useSf ? d.sf : d.cdf;
  const small = x => (useSf ? f(x) > tgt : f(x) < tgt); // true => x is below the answer
  let lo = d.sLo === 0 ? 0 : -1, hi = 1;
  while (small(hi)) hi *= 2;
  if (d.sLo !== 0) while (!small(lo)) lo *= 2;
  for (let i = 0; i < 300; i++) { const m = (lo + hi) / 2; if (small(m)) lo = m; else hi = m; }
  return (lo + hi) / 2;
}
