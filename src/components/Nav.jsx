import React from 'react';
export function ChapterTabs({ chapters, value, onChange }) {
  return (<div className="chapters" role="tablist" aria-label="Course chapters">{chapters.map((c, index) => (
    <button key={c.id} role="tab" aria-selected={c.id === value} className={`chapter rise rise-${(index % 5) + 1}${c.id === value ? ' on' : ''}`} data-reveal={`rise-${(index % 5) + 1}`} onClick={() => onChange(c.id)}>
      <span className="num">0{c.id}</span><strong>{c.title}</strong><small>{c.blurb}</small></button>))}</div>);
}
export function TopicList({ topics, value, onChange }) {
  return (<div className="topics" role="radiogroup" aria-label="Topics in this chapter">{topics.map((t, index) => (
    <button key={t.id} role="radio" aria-checked={t.id === value} className={`topic rise rise-${(index % 5) + 1}${t.id === value ? ' on' : ''}`} data-reveal={`rise-${(index % 5) + 1}`} onClick={() => onChange(t.id)}>
      {t.title}{t.planned && <em className="tag">not implemented</em>}</button>))}</div>);
}
