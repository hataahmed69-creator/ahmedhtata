import React, { useRef, useState } from 'react';
import { InputError } from './engine/procedures.js';
import { CHAPTERS, TOPICS, defaultsOf } from './topics.js';
import { SiteHeader, Hero, SectionHead, Footer } from './components/Layout.jsx';
import { ChapterTabs, TopicList } from './components/Nav.jsx';
import ProblemForm from './components/ProblemForm.jsx';
import Solution, { Notices } from './components/Solution.jsx';
import useScrollReveal from './hooks/useScrollReveal.js';
import useMotion from './hooks/useMotion.js';

export default function App() {
  const [ch, setCh] = useState(1), [id, setId] = useState('np'), [vals, setVals] = useState({}), [out, setOut] = useState(null), resRef = useRef(null);
  const topics = TOPICS.filter(t => t.ch === ch), topic = TOPICS.find(t => t.id === id), saved = vals[id] || {};
  const v = { ...(topic.fields ? defaultsOf(topic) : {}), ...saved };
  useScrollReveal([ch, id, out]);
  useMotion();
  const pick = t => { setId(t); setOut(null); };
  const pickChapter = c => { setCh(c); pick(TOPICS.find(t => t.ch === c).id); };
  const solve = () => {
    let r; try { r = { sol: topic.run(v) }; } catch (e) { r = { err: e instanceof InputError ? e.message : 'Unexpected error: ' + e.message }; }
    setOut({ id, ...r }); setTimeout(() => resRef.current?.focus(), 0);
  };
  return (
    <>
      <SiteHeader /><main className="site-main"><Hero />
        <section className="wrap section" id="chapters" aria-labelledby="chapters-heading"><SectionHead id="chapters-heading" no="01" label="Course" title="Choose a chapter.">Five chapters from the course outline. Pick one, then a topic.</SectionHead>
          <ChapterTabs chapters={CHAPTERS} value={ch} onChange={pickChapter} /></section>
        <section className="wrap section solver-section" id="solver" aria-labelledby="solver-heading"><SectionHead id="solver-heading" no="02" label="Solver" title={topic.title}>{topic.about}</SectionHead>
          <TopicList topics={topics} value={id} onChange={pick} />
          {topic.planned ? <div className="panel planned rise rise-2" data-reveal="rise-2"><h3>Not implemented yet</h3><p>{topic.note}</p></div> :
            <ProblemForm topic={topic} values={v} onChange={(k, x) => { const next = { ...v, [k]: x }; if (id === 'ht' && k === 'design' && ((v.design === 'one' && v.mu0 === '50') || (v.design === 'two' && v.mu0 === '0'))) next.mu0 = x === 'two' ? '0' : '50'; setVals({ ...vals, [id]: next }); }} onSolve={solve} onReset={() => { setVals({ ...vals, [id]: undefined }); setOut(null); }} />}
          <div className="result-anchor" tabIndex={-1} ref={resRef} aria-live="polite">
            {!topic.planned && !(out && out.id === id) && <div className="empty panel rise rise-3" data-reveal="rise-3"><p>Enter your values and press <b>Solve →</b>. The result, steps, formulas, assumptions and graph appear here.</p></div>}
            {out && out.id === id && out.err && <Notices kind="error" items={[out.err]} />}
            {out && out.id === id && out.sol && <Solution sol={out.sol} />}
          </div></section>
      </main><Footer />
    </>
  );
}

