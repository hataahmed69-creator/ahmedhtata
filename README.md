# SIGMA — Advanced Statistics & Probability Solver

React + Vite site covering the five chapters of the course outline (lecture slide 2).
Calculation engine (`src/engine/`) is separate from the React UI (`src/App.jsx`, `src/Plot.jsx`); every plot is built from engine output.

## Interface
The presentation layer uses a warm charcoal, antique gold, and ivory palette, BBH Bartle display type for the hero title, a pointer-reactive Sigma mark, a sticky header, a collapsible mobile menu, responsive topic and input cards, and a structured footer. Sections and solution panels use a staggered IntersectionObserver `rise` reveal inspired by the visual reference. The motion respects reduced-motion settings and falls back to visible content when IntersectionObserver is unavailable. Styles live in `src/styles.css`; reveal behavior lives in `src/hooks/useScrollReveal.js`.

## Run
```bash
npm install
npm test        # engine tests (Node built-in test runner, no extra packages)
npm run dev     # http://localhost:5173
npm run build   # production build into dist/
```

## What is implemented
| Chapter | Topics |
|---|---|
| 1 | Normal probabilities (left/right/interval, σ or σ² input); inverse normal (Lecture 1 slide 20); expected counts as a separate topic (Lecture 1 slide 18) |
| 2 | Distributions derived from normal: tail probabilities and critical values for Z, χ², t, F; CLT for X̄. For t and χ² sample-size inputs, df = n − 1; F takes df₁ and df₂. |
| 3 | Point estimation; one-sample mean CI (course z/t rule); minimum sample size for a target CI half-width |
| 4 | One- and two-sample (Welch) mean tests with H₁: <, >, or ≠; simple linear regression |
| 5 | Analysis of variance (one-way ANOVA); Poisson process |

## Numerical methods and an important design note
No statistics package was available offline when this was built, so `src/engine/stats.js` implements the distribution functions itself
(Lanczos log-gamma; incomplete gamma and beta by series/continued fraction, following Numerical Recipes 3e §6.1–6.4; quantiles by bracketed bisection).
These are documented, stable algorithms, and `npm test` checks them against published constants and exact identities. If you prefer a library,
`jstat` or `@stdlib/stats` can replace `D` in `stats.js`; the tests then act as a cross-check. Plots are plain SVG (no plotting library) and formulas are plain text (no KaTeX).

## Verification (see `src/engine/stats.test.js`)
Reference sources: standard normal/χ²/t/F constants from published tables (4-decimal tables, or well-known exact constants such as z₀.₉₇₅ = 1.959964),
exact identities (F(1,ν) = t²; F(2,ν₂) survival = (1+2x/ν₂)^(−ν₂/2); Poisson formulas), hand-computed regression/ANOVA examples, and lecture slides 14–20.

## Lecture slide errors found
- Slide 17(c): prints Φ(0.5) = 0.4013 and answer 0.2426. Φ(0.5) = 0.6915, so P(8<X<14) = 0.6915 − 0.1587 = **0.5328**.
- Slide 20(b): prints k = 10.025; from k − 12 = 2.025 the answer is **k = 14.025** (exact 14.0235).
- Slides 14 and 18 round z to 2 decimals before using the table, so they differ slightly from the exact values this app reports.
- Lecture 4 slide 9 gives n = 36, x̄ = 2.6, s = 4, but reports (2.5, 2.7). Using the stated s = 4 gives a 95% z interval of about (1.2934, 3.9066); the slide's answer is inconsistent with its inputs. If s was intended to be 0.4, its rounded answer is consistent.
- Lecture 4 slide 14 calls z·s/√n the standard error. The standard error is s/√n; z·s/√n is the confidence-interval half-width.
- Lecture 4 slide 15 computes √n = 11.76 but then reports n = 132.3. Squaring 11.76 gives 138.2976; the exact z-based value is about 138.2925, so the minimum whole-number sample size is **139**.

## Not implemented / assumptions to confirm with your instructor
- Stochastic models other than the Poisson process (e.g. Markov chains) — slides do not define the scope.
- Chi-square variance hypothesis tests and variance confidence intervals are not implemented; the distribution screens derive df = n − 1 from sample size but do not test a population variance.
- Tests/CIs for proportions, paired t, post-hoc ANOVA tests, regression prediction intervals and residual plots.
- Assumptions (normality, independence, equal variance) are listed but cannot be checked by the app.


## Deploy to GitHub Pages
The included workflow at `.github/workflows/deploy.yml` builds the site and publishes `dist/` when commits are pushed to `main`. The site is published at https://hataahmed69-creator.github.io/ahmedhtata/.

