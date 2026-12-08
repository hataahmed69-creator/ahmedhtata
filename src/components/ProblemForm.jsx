import React from 'react';
export default function ProblemForm({ topic, values, onChange, onSolve, onReset }) {
  const fields = topic.fields.filter(f => !f.showWhen || f.showWhen.values.includes(values[f.showWhen.field]));
  return (
    <form className="panel form rise rise-2" data-reveal="rise-2" onSubmit={e => { e.preventDefault(); onSolve(); }} noValidate>
      {fields.map((f, index) => { const id = `f-${topic.id}-${f.k}`; const rise = `rise-${(index % 5) + 1}`; return (
        <div className={`field rise ${rise}${f.k === 'data' ? ' wide' : ''}`} data-reveal={rise} key={f.k}>
          <label htmlFor={id}>{f.label}</label>
          {f.opts ? <select id={id} value={values[f.k]} onChange={e => onChange(f.k, e.target.value)}>{f.opts.map(([a, b]) => <option key={a} value={a}>{b}</option>)}</select>
            : f.k === 'data' ? <textarea id={id} rows="6" spellCheck="false" value={values[f.k]} onChange={e => onChange(f.k, e.target.value)} aria-describedby={f.hint ? id + '-h' : undefined} />
            : <input id={id} inputMode="decimal" autoComplete="off" value={values[f.k]} onChange={e => onChange(f.k, e.target.value)} aria-describedby={f.hint ? id + '-h' : undefined} />}
          {f.hint && <small id={id + '-h'}>{f.hint}</small>}
        </div>); })}
      <div className="actions rise rise-5" data-reveal="rise-5"><button className="btn primary" type="submit">Solve →</button><button className="btn ghost" type="button" onClick={onReset}>Reset</button></div>
    </form>
  );
}

