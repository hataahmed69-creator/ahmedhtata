// UI configuration only: which engine function each screen calls and which inputs it shows.
import * as P from './engine/procedures.js';
const F = (k, label, def, opts, hint) => ({ k, label, def, opts, hint });
const SP = [['sd', 'Standard deviation σ'], ['var', 'Variance σ²']];
const KIND = [['left', 'P(X ≤ a): left tail'], ['right', 'P(X ≥ a): right tail'], ['between', 'P(a ≤ X ≤ b): interval']];
const DIST = [['normal', 'Standard normal Z'], ['t', 'Student t'], ['chi2', 'Chi-square χ²'], ['F', 'F']];
const MEAN = [F('design', 'Design', 'one', [['one', 'One sample'], ['two', 'Two independent samples (Welch)']]), F('known', 'One sample: is σ known?', 'no', [['no', 'No: use s (t)'], ['yes', 'Yes: use σ (z)']]),
  F('n1', 'Sample size n₁', '25'), F('x1', 'Sample mean x̄₁', '52'), F('s1', 'Spread s₁ (or σ if known)', '10'), F('n2', 'Sample size n₂', '30', null, 'Two-sample only'), F('x2', 'Sample mean x̄₂', '48', null, 'Two-sample only'), F('s2', 'Standard deviation s₂', '9', null, 'Two-sample only')];
export const CHAPTERS = [
  { id: 1, title: 'Normal Distribution', blurb: 'Probabilities, z-scores and quantiles for N(μ, σ²).' },
  { id: 2, title: 'Derived Distributions & CLT', blurb: 'χ², Student t and F, plus the Central Limit Theorem.' },
  { id: 3, title: 'Statistical Estimation', blurb: 'Point estimates and confidence intervals.' },
  { id: 4, title: 'Hypothesis Tests & Straight Lines', blurb: 'Tests of hypotheses and least-squares regression.' },
  { id: 5, title: 'ANOVA, Stochastic Models, Poisson', blurb: 'Variance analysis and Poisson processes.' },
];
export const TOPICS = [
  { ch: 1, id: 'np', title: 'Normal probabilities', about: 'Left-tail, right-tail and interval probabilities with z-score standardization.', run: P.normalProb, fields: [F('mu', 'Mean μ', '16'), F('spreadType', 'Spread is given as', 'var', SP), F('spread', 'Spread value', '0.81'), F('kind', 'Question', 'left', KIND), F('a', 'Value a', '14'), F('b', 'Value b', '', null, 'Interval only'), F('N', 'Population size N', '', null, 'Optional: gives an expected count')] },
  { ch: 1, id: 'ni', title: 'Inverse normal (quantile)', about: 'Find the value x that cuts off a given tail probability.', run: P.normalInverse, fields: [F('mu', 'Mean μ', '12'), F('spreadType', 'Spread is given as', 'var', SP), F('spread', 'Spread value', '9'), F('p', 'Tail probability p', '0.9875'), F('tail', 'p is the area to the…', 'left', [['left', 'left of x'], ['right', 'right of x']])] },
  { ch: 2, id: 'tp', title: 'Tail probabilities', about: 'P(X ≤ x) and P(X ≥ x) for Z, t, χ² or F.', run: P.tailProb, fields: [F('dist', 'Distribution', 't', DIST), F('df1', 'Degrees of freedom', '10', null, 'Numerator df for F'), F('df2', 'Denominator df', '8', null, 'F only'), F('x', 'Value x', '2.2')] },
  { ch: 2, id: 'cv', title: 'Critical values', about: 'Upper, lower and two-tailed critical values.', run: P.critical, fields: [F('dist', 'Distribution', 'chi2', DIST), F('df1', 'Degrees of freedom', '10', null, 'Numerator df for F'), F('df2', 'Denominator df', '8', null, 'F only'), F('alpha', 'Significance level α', '0.05'), F('tail', 'Tail', 'upper', [['upper', 'Upper (right)'], ['lower', 'Lower (left)'], ['two', 'Two-tailed (α/2 each)']])] },
  { ch: 2, id: 'clt', title: 'Central Limit Theorem', about: 'Sampling distribution of the sample mean and probabilities about X̄.', run: P.clt, fields: [F('mu', 'Population mean μ', '50'), F('sigma', 'Population SD σ', '10'), F('n', 'Sample size n', '25'), F('kind', 'Question', 'right', KIND), F('a', 'Value a', '52'), F('b', 'Value b', '', null, 'Interval only')] },
  { ch: 3, id: 'ci', title: 'Confidence interval for a mean', about: 'One-sample (z or t) and two-sample (Welch) intervals, with the point estimate.', run: P.ciMean, fields: [...MEAN, F('conf', 'Confidence level (%)', '95')] },
  { ch: 4, id: 'ht', title: 'Hypothesis test for a mean', about: 'One- and two-sample tests; left, right or two-tailed.', run: P.testMean, fields: [...MEAN, F('mu0', 'H₀ value', '50', null, 'μ₀, or 0 for a difference'), F('alt', 'Alternative H₁', 'two', [['two', 'Two-tailed (≠)'], ['left', 'Left-tailed (<)'], ['right', 'Right-tailed (>)']]), F('alpha', 'Significance level α', '0.05')] },
  { ch: 4, id: 'lr', title: 'Fitting a straight line', about: 'Least-squares slope, intercept, R² and a test on the slope.', run: P.regression, fields: [F('data', 'Data', '1 2\n2 4\n3 5\n4 4\n5 5', null, 'One “x y” pair per line')] },
  { ch: 5, id: 'an', title: 'One-way ANOVA', about: 'ANOVA table, F test and group plot.', run: P.anova, fields: [F('data', 'Groups', 'A: 1 2 3\nB: 2 3 4\nC: 3 4 5', null, 'One group per line; optional “name:” prefix'), F('alpha', 'Significance level α', '0.05')] },
  { ch: 5, id: 'po', title: 'Poisson process', about: 'Event-count probabilities for rate λ over an interval t.', run: P.poisson, fields: [F('rate', 'Rate λ', '3', null, 'Events per unit time'), F('t', 'Interval length t', '1', null, 'Same time unit as λ'), F('k', 'Count k', '2'), F('kind', 'Event', 'eq', [['eq', 'N(t) = k'], ['le', 'N(t) ≤ k'], ['ge', 'N(t) ≥ k']])] },
  { ch: 5, id: 'sm', title: 'Other stochastic models', planned: true, about: 'Models beyond the Poisson process (for example Markov chains).', note: 'The lecture slides list “Stochastic Models” without defining which models, so no calculation is implemented for them yet. Only the Poisson process is available. Ask your instructor which models are examined.' },
];
export const defaultsOf = t => Object.fromEntries((t.fields || []).map(x => [x.k, x.def]));
