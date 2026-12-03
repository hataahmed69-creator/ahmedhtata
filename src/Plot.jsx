// Pure renderer: draws exactly the data in `plot` (produced by the engine). No annotations are hard-coded here.
import React from 'react';
const W = 640, H = 330, M = { l: 56, r: 16, t: 34, b: 44 };
const ticks = (a, b, n = 6) => { const st = (b - a) / n, p = 10 ** Math.floor(Math.log10(st)), m = [1, 2, 5, 10].find(v => v * p >= st) * p; const o = []; for (let v = Math.ceil(a / m) * m; v <= b + 1e-9; v += m) o.push(+v.toPrecision(10)); return o; };
const g = v => String(+v.toPrecision(4));
export default function Plot({ plot }) {
  const pts = plot.kind === 'curve' ? plot.xs.map((x, k) => ({ x, y: plot.ys[k] })) : plot.kind === 'bars' ? plot.bars.flatMap(b => [{ x: b.x - 0.5, y: 0 }, { x: b.x + 0.5, y: b.y }]) : [...plot.points, ...plot.lines.flatMap(l => [{ x: l.x1, y: l.y1 }, { x: l.x2, y: l.y2 }])];
  let x0 = Math.min(...pts.map(p => p.x)), x1 = Math.max(...pts.map(p => p.x)), y0 = plot.kind === 'scatter' ? Math.min(...pts.map(p => p.y)) : 0, y1 = Math.max(...pts.map(p => p.y));
  if (plot.kind === 'scatter') { const px = (x1 - x0) * .08 || 1, py = (y1 - y0) * .08 || 1; x0 -= px; x1 += px; y0 -= py; y1 += py; } else y1 *= 1.12;
  const X = x => M.l + (x - x0) / (x1 - x0) * (W - M.l - M.r), Y = y => H - M.b - (y - y0) / (y1 - y0) * (H - M.t - M.b), base = Y(Math.max(y0, 0));
  const path = (a, b) => { const s = plot.xs.map((x, k) => [x, plot.ys[k]]).filter(([x]) => x >= a && x <= b); return s.length ? `M${X(a)},${base} ` + s.map(([x, y]) => `L${X(x)},${Y(y)}`).join(' ') + ` L${X(b)},${base}Z` : ''; };
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={plot.title} className="plot">
      <text x={W / 2} y={18} textAnchor="middle" className="ptitle">{plot.title}</text>
      {ticks(x0, x1).map(t => <g key={'x' + t}><line x1={X(t)} x2={X(t)} y1={H - M.b} y2={H - M.b + 4} style={{ stroke: 'var(--muted)' }} /><text x={X(t)} y={H - M.b + 17} textAnchor="middle" className="tick">{g(t)}</text></g>)}
      {ticks(y0, y1, 4).map(t => <g key={'y' + t}><line x1={M.l - 4} x2={M.l} y1={Y(t)} y2={Y(t)} style={{ stroke: 'var(--muted)' }} /><text x={M.l - 7} y={Y(t) + 4} textAnchor="end" className="tick">{g(t)}</text></g>)}
      <line x1={M.l} x2={W - M.r} y1={H - M.b} y2={H - M.b} style={{ stroke: 'var(--muted)' }} /><line x1={M.l} x2={M.l} y1={M.t} y2={H - M.b} style={{ stroke: 'var(--muted)' }} />
      {plot.kind === 'curve' && <>
        {plot.shade.map((s, k) => <path key={k} d={path(s.from, s.to)} style={{ fill: 'var(--shade)' }} opacity=".45" />)}
        <polyline fill="none" style={{ stroke: 'var(--curve)' }} strokeWidth="2.2" points={plot.xs.map((x, k) => `${X(x)},${Y(plot.ys[k])}`).join(' ')} />
        {plot.markers.map((m, k) => <g key={k}><line x1={X(m.x)} x2={X(m.x)} y1={M.t} y2={H - M.b} style={{ stroke: 'var(--fg)' }} strokeDasharray="4 3" /><text x={X(m.x)} y={M.t + 11 + (k % 2) * 12} textAnchor="middle" className="mlabel">{m.label}</text></g>)}
      </>}
      {plot.kind === 'bars' && plot.bars.map(b => <rect key={b.x} x={X(b.x - .4)} width={X(b.x + .4) - X(b.x - .4)} y={Y(b.y)} height={base - Y(b.y)} style={{ fill: b.hi ? 'var(--shade)' : 'var(--curve-soft)' }} />)}
      {plot.kind === 'scatter' && <>{plot.lines.map((l, k) => <line key={k} x1={X(l.x1)} y1={Y(l.y1)} x2={X(l.x2)} y2={Y(l.y2)} style={{ stroke: 'var(--shade)' }} strokeWidth="2.5" />)}{plot.points.map((p, k) => <circle key={k} cx={X(p.x)} cy={Y(p.y)} r="4" style={{ fill: 'var(--curve)' }} />)}</>}
      <text x={(M.l + W - M.r) / 2} y={H - 6} textAnchor="middle" className="axis">{plot.xlabel}</text>
      <text transform={`translate(14 ${H / 2}) rotate(-90)`} textAnchor="middle" className="axis">{plot.ylabel}</text>
    </svg>
  );
}
