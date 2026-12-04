import React from 'react';
// Splits a sentence into words so CSS can light them up one by one, and underlines key phrases.
const bare = w => w.replace(/[.,;:!?]/g, '').toLowerCase();
export default function WordReveal({ text, emphasis = [], as: Tag = 'p', className = '', ...rest }) {
  const words = text.split(' '), phrases = emphasis.map(p => p.toLowerCase().split(' ')), out = [];
  let i = 0;
  while (i < words.length) {
    const hit = phrases.find(p => p.every((w, k) => bare(words[i + k] || '') === w)), n = hit ? hit.length : 1;
    const chunk = words.slice(i, i + n).map((w, k) => <span className="w" style={{ '--i': i + k }} key={i + k}>{k < n - 1 ? `${w} ` : w}</span>);
    out.push(hit ? <span className="em" key={i}>{chunk}</span> : chunk[0], ' '); i += n;
  }
  return <Tag className={className} {...rest}>{out}</Tag>;
}
