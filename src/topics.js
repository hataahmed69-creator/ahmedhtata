// UI configuration only: which engine function each screen calls and which inputs it shows.
import * as P from './engine/procedures.js';
const F = (k, label, def, opts, hint, showWhen) => ({ k, label, def, opts, hint, showWhen });
const SP = [['sd', 'Standard deviation σ'], ['var', 'Variance σ²']];
const KIND = [['left', 'P(X ≤ a): left tail'], ['right', 'P(X ≥ a): right tail'], ['between', 'P(a ≤ X ≤ b): interval']];
const DIST = [['normal', 'Standard normal Z'], ['t', 'Student’s t-distribution (T)'], ['chi2', 'Chi-square distribution (χ²)'], ['F', 'F-distribution']];
const NORMAL_FIELDS = [F('mu', 'Mean μ', '16'), F('spreadType', 'Spread is given as', 'var', SP), F('spread', 'Spread value', '0.81'), F('kind', 'Question', 'left', KIND), F('a', 'Value a', '14'), F('b', 'Value b', '', null, 'Interval only')];
const EXPECTED_COUNT_FIELDS = [F('mu', 'Mean μ', '68'), F('spreadType', 'Spread is given as', 'sd', SP), F('spread', 'Standard deviation σ', '3'), F('kind', 'Question', 'left', KIND), F('a', 'Value a', '64'), F('b', 'Value b', '', null, 'Interval only'), F('N', 'Population size N', '1000', null, 'Use this only to convert the probability to an expected count (Lecture 1, slide 18).')];
const SAMPLE_DF = [
  F('n', 'Sample size n', '11', null, 'For Student t and χ², degrees of freedom are n − 1.', { field: 'dist', values: ['t', 'chi2'] }),
  F('df1', 'Numerator degrees of freedom', '5', null, 'F distribution only.', { field: 'dist', values: ['F'] }),
  F('df2', 'Denominator degrees of freedom', '10', null, 'F distribution only.', { field: 'dist', values: ['F'] }),
];
const MEAN = [
  F('design', 'Sample design', 'one', [['one', 'One sample'], ['two', 'Two independent samples (Welch)']]),
  F('known', 'Is population SD σ known?', 'no', [['no', 'No: use sample SD s'], ['yes', 'Yes: use σ']], 'One-sample tests only.', { field: 'design', values: ['one'] }),
  F('n1', 'Sample size n₁', '25'), F('x1', 'Sample mean x̄₁', '52'), F('s1', 'Standard deviation (s₁ or σ)', '10'),
  F('n2', 'Sample size n₂', '30', null, 'Second independent sample.', { field: 'design', values: ['two'] }),
  F('x2', 'Sample mean x̄₂', '48', null, 'Second independent sample.', { field: 'design', values: ['two'] }),
  F('s2', 'Sample standard deviation s₂', '9', null, 'Second independent sample.', { field: 'design', values: ['two'] }),
];
const CI_MEAN = [
  F('known', 'Is population SD σ known?', 'no', [['no', 'No: use sample SD s'], ['yes', 'Yes: use σ']]),
  F('n1', 'Sample size n', '12'), F('x1', 'Sample mean x̄', '7.38'),
  F('s1', 'Standard deviation (σ or s)', '1.24', null, 'Enter σ when known; otherwise enter sample standard deviation s.'),
  F('conf', 'Confidence level (%)', '95'),
];
export const CHAPTERS = [
  { id: 1, title: 'Normal Distribution', blurb: 'Probabilities, z-scores and quantiles for N(μ, σ²).' },
  { id: 2, title: 'Distributions Derived From Normal Distributions', blurb: 'Chi-squared, Student-t and F distributions; Central Limit Theorem.' },
  { id: 3, title: 'Statistical Estimation, Point Estimation, Confidence Interval', blurb: 'Point estimates, confidence intervals and sample-size planning.' },
  { id: 4, title: 'Test of Hypothesis, Fitting Straight Lines', blurb: 'One- and two-sample mean tests, plus least-squares regression.' },
  { id: 5, title: 'Analysis of Variance, Stochastic Models, Poisson Processes', blurb: 'One-way ANOVA, Poisson processes and other models when specified.' },
];
export const TOPICS = [
  { ch: 1, id: 'np', title: 'Normal probabilities', about: 'Left-tail, right-tail and interval probabilities with z-score standardization.', run: P.normalProb, fields: NORMAL_FIELDS },
  { ch: 1, id: 'ni', title: 'Inverse normal (find x from probability)', about: 'Find x for a specified left- or right-tail probability; included in Lecture 1, slide 20.', run: P.normalInverse, fields: [F('mu', 'Mean μ', '12'), F('spreadType', 'Spread is given as', 'var', SP), F('spread', 'Spread value', '9'), F('p', 'Tail probability p', '0.9875'), F('tail', 'p is the area to the…', 'left', [['left', 'left of x'], ['right', 'right of x']])] },
  { ch: 1, id: 'ne', title: 'Expected count from a normal model', about: 'Convert a normal probability to an expected number using population size N, as in Lecture 1, slide 18.', run: P.normalProb, fields: EXPECTED_COUNT_FIELDS },
  { ch: 2, id: 'tp', title: 'Tail probabilities (Z, t, χ², F)', about: 'Student’s t, chi-square and F distributions are available. For t and χ², enter n to get df = n − 1; for F, enter df₁ and df₂.', run: P.tailProb, fields: [F('dist', 'Distribution', 't', DIST), ...SAMPLE_DF, F('x', 'Value x', '2.2')] },
  { ch: 2, id: 'cv', title: 'Critical values (Z, t, χ², F)', about: 'Choose Student’s t, chi-square or F; t and χ² use df = n − 1, while F uses df₁ and df₂.', run: P.critical, fields: [F('dist', 'Distribution', 'chi2', DIST), ...SAMPLE_DF, F('alpha', 'Significance level α', '0.05'), F('tail', 'Tail', 'upper', [['upper', 'Upper (right)'], ['lower', 'Lower (left)'], ['two', 'Two-tailed (α/2 each)']])] },
  { ch: 2, id: 'clt', title: 'Central Limit Theorem', about: 'Sampling distribution of the sample mean and probabilities about X̄.', run: P.clt, fields: [F('mu', 'Population mean μ', '50'), F('sigma', 'Population SD σ', '10'), F('n', 'Sample size n', '25'), F('kind', 'Question', 'right', KIND), F('a', 'Value a', '52'), F('b', 'Value b', '', null, 'Interval only')] },
  { ch: 3, id: 'ci', title: 'Confidence interval for a mean', about: 'One-sample confidence interval using z or t according to the course rules.', run: P.ciMean, fields: CI_MEAN },
  { ch: 3, id: 'ss', title: 'Sample size for a mean', about: 'Find the minimum whole-number sample size for a target confidence and precision.', run: P.sampleSizeMean, fields: [F('sdSource', 'Standard deviation source', 'pilot', [['known', 'Known population SD σ'], ['pilot', 'Pilot sample SD s']]), F('spread', 'Standard deviation value', '0.3'), F('error', 'Maximum allowed half-width E', '0.05'), F('conf', 'Confidence level (%)', '95')] },
  { ch: 4, id: 'ht', title: 'Hypothesis test for a mean', about: 'One- and two-sample tests with left-, right- or two-tailed alternatives.', run: P.testMean, fields: [...MEAN, F('mu0', 'Null-hypothesis value μ₀', '50', null, 'For two samples, the default null difference is μ₁ − μ₂ = 0.'), F('alt', 'Alternative hypothesis H₁', 'two', [['two', 'H₁: parameter ≠ μ₀ (two-tailed)'], ['left', 'H₁: parameter < μ₀ (left-tailed)'], ['right', 'H₁: parameter > μ₀ (right-tailed)']]), F('alpha', 'Significance level α', '0.05')] },
  { ch: 4, id: 'lr', title: 'Fitting a straight line', about: 'Least-squares slope, intercept, R² and a test on the slope.', run: P.regression, fields: [F('data', 'Data', '1 2\n2 4\n3 5\n4 4\n5 5', null, 'One “x y” pair per line')] },
  { ch: 5, id: 'an', title: 'One-way ANOVA', about: 'ANOVA table, F test and group plot.', run: P.anova, fields: [F('data', 'Groups', 'A: 1 2 3\nB: 2 3 4\nC: 3 4 5', null, 'One group per line; optional “name:” prefix'), F('alpha', 'Significance level α', '0.05')] },
  { ch: 5, id: 'po', title: 'Poisson process', about: 'Event-count probabilities for rate λ over an interval t.', run: P.poisson, fields: [F('rate', 'Rate λ', '3', null, 'Events per unit time'), F('t', 'Interval length t', '1', null, 'Same time unit as λ'), F('k', 'Count k', '2'), F('kind', 'Event', 'eq', [['eq', 'N(t) = k'], ['le', 'N(t) ≤ k'], ['ge', 'N(t) ≥ k']])] },
  { ch: 5, id: 'sm', title: 'Other stochastic models', planned: true, about: 'Models beyond the Poisson process (for example Markov chains).', note: 'The lecture slides list “Stochastic Models” without defining which models, so no calculation is implemented for them yet. Only the Poisson process is available. Ask your instructor which models are examined.' },
];
export const defaultsOf = t => Object.fromEntries((t.fields || []).map(x => [x.k, x.def]));

