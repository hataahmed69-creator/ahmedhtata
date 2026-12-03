import React from 'react';
import Plot from '../Plot.jsx';
const show = v => typeof v === 'number' ? String(+v.toPrecision(7)) : v;
export const Notices = ({ items, kind }) => items.map((w, k) => <div key={k} className={`notice ${kind} rise rise-1`} data-reveal="rise-1" role={kind === 'error' ? 'alert' : 'note'}><b>{kind === 'error' ? 'Check your input' : 'Note'}</b> {w}</div>);
export const ResultSummary = ({ rows }) => (<div className="panel results rise rise-1" data-reveal="rise-1"><h3>Result</h3><dl>{rows.map((r, index) => { const rise = `rise-${(index % 5) + 1}`; return <div className={`rise ${rise}`} data-reveal={rise} key={r.label}><dt>{r.label}</dt><dd>{show(r.value)}</dd></div>; })}</dl></div>);
export const AnovaTable = ({ table }) => (<div className="scroll rise rise-2" data-reveal="rise-2"><table><thead><tr>{table.head.map(h => <th key={h} scope="col">{h}</th>)}</tr></thead><tbody>{table.rows.map((r, k) => <tr key={k}>{r.map((c, j) => j === 0 ? <th key={j} scope="row">{c}</th> : <td key={j}>{c}</td>)}</tr>)}</tbody></table></div>);
export const Formulas = ({ items }) => (<div className="panel rise rise-4" data-reveal="rise-4"><h3>Formulas used</h3>{items.map((f, k) => <div className="formula" key={k}><code>{f.expr}</code><small>{f.where}</small></div>)}</div>);
export const Steps = ({ items }) => (<div className="panel rise rise-3" data-reveal="rise-3"><h3>Step-by-step solution</h3><ol className="steps">{items.map((s, k) => <li key={k}>{s}</li>)}</ol></div>);
export const Assumptions = ({ items }) => (<div className="panel rise rise-5" data-reveal="rise-5"><h3>Assumptions</h3><p className="muted small">The app cannot check these; verify them for your data.</p><ul>{items.map((a, k) => <li key={k}>{a}</li>)}</ul></div>);
export const Chart = ({ plot }) => (<div className="panel rise rise-2" data-reveal="rise-2"><h3>Graph</h3><div className="chart-scroll" role="region" aria-label="Scrollable graph" tabIndex="0"><Plot plot={plot} /></div></div>);
export default function Solution({ sol }) {
  return (<div className="solution" aria-live="polite"><Notices kind="warn" items={sol.warnings} /><ResultSummary rows={sol.result} />{sol.table && <AnovaTable table={sol.table} />}
    <Chart plot={sol.plot} /><Steps items={sol.steps} /><div className="two"><Formulas items={sol.formulas} /><Assumptions items={sol.assumptions} /></div></div>);
}
