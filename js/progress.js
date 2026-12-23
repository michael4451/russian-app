// The Progress page: how the learner's words compare with the vocabulary typical of each level.
import { S, today } from './store.js';
import { APP } from './config.js';

// Words expected at each level, and whether the figure is an estimate. Sources are in config.js.
export const LEVELS = APP.levels, LAST = LEVELS[LEVELS.length - 1], TOP = LAST[1];
const SURE = 7; // a card counts as learned once its next review is at least this many days away

let top = null, pos = null;
export function setTop(t) { const rows = t.trim().split('\n').map(l => l.split('\t')); top = rows.map(r => r[0]); pos = new Map(rows.flatMap((r, i) => r.map(w => [w, i]))); }
const find = w => { for (const x of APP.find(w)) if (pos.has(x)) return pos.get(x); return -1; };
// -> { l: learned, g: learning (both count every dictionary word), bands: five of [learned, learning] within the 5,000, other: phrases and names, st: place in the list -> 1 learning, 2 learned }
export function vocab() {
  if (!top) return null; const st = new Map(), more = new Map(), out = new Set();
  const put = (w, p, v) => { const i = find(w), m = i < 0 ? more : st, k = i < 0 ? w : i; if (i < 0 && (/ /.test(w) && !/^sich \S+$/.test(w) || p === 'phrase' || p === 'name')) out.add(w); else m.set(k, Math.max(v, m.get(k) || 0)); };
  for (const w in S.known) put(w, '', 2); for (const id in S.cards) { const [w, p] = id.split('|'); put(w, p, S.cards[id].ivl >= SURE ? 2 : 1); }
  const bands = [0, 1, 2, 3, 4].map(() => [0, 0]); for (const [i, v] of st) bands[i / 1000 | 0][2 - v]++; const all = [...st.values(), ...more.values()];
  return { l: all.filter(v => v === 2).length, g: all.filter(v => v === 1).length, bands, other: out.size, more: more.size, st };
}
export const snap = () => { const v = vocab(); if (v && (v.l || v.g)) S.hist[today()] = [v.l, v.g]; };
export function nextWords(n, ok) { const { st } = vocab(), a = []; for (let i = 0; i < top.length && a.length < n; i++) if (!st.has(i) && ok(top[i])) a.push(top[i]); return a; }

const N = n => n.toLocaleString('en-GB'), words = n => `${N(n)} word${n === 1 ? '' : 's'}`;
const pct = (a, b) => a >= b ? 100 : Math.floor(100 * a / b);
// the bar shows learned words first, then words still being learned, up to the target
const meter = (l, g, max) => { const a = Math.min(l, max), b = Math.min(g, max - a); return `<div class="mtr" aria-hidden="true">${a ? `<i style="width:${100 * a / max}%"></i>` : ''}${b ? `<i class="g" style="width:${100 * b / max}%"></i>` : ''}</div>`; };
const KEY = '<p class="key"><span>Learned</span><span class="k2">Still learning</span></p>';
// on the path every level is equally wide, so the first ones stay readable
const along = n => { let a = 0; for (let i = 0; i < LEVELS.length; i++) { const b = LEVELS[i][1]; if (n < b) return (i + (n - a) / (b - a)) / LEVELS.length; a = b; } return 1; };
const about = x => (x[2] ? 'about ' : '') + N(x[1]);
const goal = l => LEVELS.find(x => l < x[1]);

export function levelCard() { // summary on the Learn page
  const v = vocab(); if (!v) return ''; const t = goal(v.l) || LAST;
  return `<a class="lvl" href="#/progress"><span class="row sp"><span><b>${N(v.l)} of ${N(t[1])} words</b> for ${t[0]}</span><span class="go">See progress</span></span>${meter(v.l, v.g, t[1])}${v.g ? `<span class="small muted" style="display:block;margin-top:.5rem">${N(v.g)} more still learning</span>` : ''}</a>`;
}
export function progressPage() {
  const v = vocab(); if (!v) return '<h1>Your progress</h1><p class="muted">Loading the word list…</p>';
  const t = goal(v.l), at = [...LEVELS].reverse().find(x => v.l >= x[1]), max = TOP;
  return `<h1>Your progress</h1><p class="lead">${at ? `You know enough words for <b>${at[0]}</b>. ` : ''}${t ? `You’ve learned <b>${N(v.l)}</b> of the ${about(t)} words needed for <b>${t[0]}</b>, so ${words(t[1] - v.l)} to go.` : `You’ve learned ${words(v.l)}, more than the highest level here asks for.`}</p>
  ${KEY}<div class="path" role="img" aria-label="${N(v.l)} words learned and ${N(v.g)} still learning, on a scale from 0 to ${N(max)} words">${meter(along(v.l), along(v.l + v.g) - along(v.l), 1)}${LEVELS.map(([n], i) => `<b style="left:${100 * (i + 1) / LEVELS.length}%"><span>${n}</span></b>`).join('')}</div>
  <h2>Each level</h2><p class="muted small">Words learned, out of the number needed for that level.${LEVELS.some(x => x[2]) ? ' “About” marks an estimate.' : ''}</p>
  <div class="rows">${LEVELS.map(L => `<span class="k">${L[0]}</span>${meter(v.l, v.g, L[1])}<span class="v">${pct(v.l, L[1])}%<span class="muted"> of ${about(L)}</span></span>`).join('')}</div>
  <h2>Common words first</h2><p class="muted small">The 5,000 most common ${APP.lang} words in groups of 1,000. The first groups help you most, because they appear in almost every sentence.</p>
  <div class="rows">${v.bands.map(([l, g], i) => `<span class="k">${N(i * 1000 + 1)}–${N(i * 1000 + 1000)}</span>${meter(l, g, 1000)}<span class="v">${N(l)}</span>`).join('')}</div>
  <h2>Over time</h2><div id="hist"></div>
  <h2>Most useful words to learn next</h2><p class="muted small">The most common words you haven’t started yet.</p><div id="nextw"><p class="muted">Loading the dictionary…</p></div>
  <details><summary>All the numbers in a table</summary><div class="tw"><table class="num"><tr><th>Level</th><th>Words</th><th>Learned</th><th>To go</th></tr>${LEVELS.map(([n, x, e]) => `<tr><td>${n}</td><td>${about([n, x, e])}</td><td>${N(Math.min(v.l, x))}</td><td>${N(Math.max(0, x - v.l))}</td></tr>`).join('')}</table></div>
  <div class="tw"><table class="num"><tr><th>Most common</th><th>Learned</th><th>Learning</th><th>Not started</th></tr>${v.bands.map(([l, g], i) => `<tr><td>${N(i * 1000 + 1)}–${N(i * 1000 + 1000)}</td><td>${N(l)}</td><td>${N(g)}</td><td>${N(1000 - l - g)}</td></tr>`).join('')}</table></div>
  ${points(v).length > 1 ? `<div class="tw"><table class="num"><tr><th>Day</th><th>Learned</th><th>Learning</th></tr>${points(v).reverse().slice(0, 60).map(p => `<tr><td>${day(p.d)}</td><td>${N(p.v[0])}</td><td>${N(p.v[1])}</td></tr>`).join('')}</table></div>` : ''}</details>
  <details><summary>How words are counted</summary><p><b>Learned</b> means you marked the word as known, or you remember its flashcard well enough that the next review is at least a week away. <b>Still learning</b> means it’s in your flashcards but not there yet. If you forget a word, it moves back.</p><p>All forms of a word count once: ${APP.formsTip}. Every word you learn counts towards the levels, common or not; names and phrases don’t.${v.more ? ` You have ${words(v.more)} from outside the 5,000 most common.` : ''}${v.other ? ` You also have ${N(v.other)} ${v.other === 1 ? 'name or phrase' : 'names or phrases'}.` : ''}</p>
  <p>${APP.levelNote}</p><p>Use the levels as a guide. A level also depends on grammar, listening, speaking and writing, which this page doesn’t measure.</p></details>`;
}

// ---------- words over time ----------
const day = d => new Date(d + 'T12:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
const points = v => Object.entries({ ...S.hist, [today()]: [v.l, v.g] }).sort((a, b) => a[0] < b[0] ? -1 : 1).map(([d, v]) => ({ d, v, x: Date.parse(d) }));
export function drawHistory(el) {
  const v = vocab(); if (!el || !v) return; const P = points(v); if (P.length < 2) { el.innerHTML = '<p>This chart starts once you’ve studied on two different days.</p>'; return; }
  const W = el.clientWidth, H = 210, L = 44, R = 12, T = 10, B = 26, hi = Math.max(4, ...P.flatMap(p => p.v)), raw = hi / 4, mag = 10 ** Math.floor(Math.log10(raw)), step = [1, 2, 5, 10].map(m => m * mag).find(s => s >= raw), max = Math.ceil(hi / step) * step;
  const x0 = P[0].x, x1 = P[P.length - 1].x, X = p => L + (W - L - R) * (p.x - x0) / (x1 - x0), Y = n => T + (H - T - B) * (1 - n / max), line = k => P.map((p, i) => `${i ? 'L' : 'M'}${X(p).toFixed(1)} ${Y(p.v[k]).toFixed(1)}`).join(''), last = P.length - 1;
  const dots = i => [1, 0].map(k => `<circle cx="${X(P[i])}" cy="${Y(P[i].v[k])}" r="4.5" fill="var(--c${k + 1})" stroke="var(--bg)" stroke-width="2"/>`).join('');
  el.innerHTML = `${KEY}<p class="rd small" aria-live="polite"></p><svg viewBox="0 0 ${W} ${H}" height="${H}" tabindex="0" role="img" aria-label="Words learned and still learning, by day. Use the left and right arrow keys to read each day.">
  ${Array.from({ length: Math.round(max / step) + 1 }, (_, i) => i * step).map(n => `<path d="M${L} ${Y(n)}H${W - R}" stroke="var(--line)"/><text x="${L - 8}" y="${Y(n) + 4}" text-anchor="end">${N(n)}</text>`).join('')}
  <text x="${L}" y="${H - 6}">${day(P[0].d)}</text><text x="${W - R}" y="${H - 6}" text-anchor="end">${day(P[last].d)}</text>
  ${[1, 0].map(k => `<path d="${line(k)}" fill="none" stroke="var(--c${k + 1})" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`).join('')}<g></g></svg>`;
  const svg = el.querySelector('svg'), g = el.querySelector('g'), rd = el.querySelector('.rd'); let at = last;
  const show = i => { at = i; g.innerHTML = `<path d="M${X(P[i])} ${T}V${H - B}" stroke="var(--mute)"/>${dots(i)}`; rd.textContent = `${day(P[i].d)}: ${N(P[i].v[0])} learned, ${N(P[i].v[1])} still learning`; };
  const near = e => { const x = e.clientX - svg.getBoundingClientRect().left; show(P.reduce((b, p, i) => Math.abs(X(p) - x) < Math.abs(X(P[b]) - x) ? i : b, 0)); };
  svg.addEventListener('pointermove', near); svg.addEventListener('pointerdown', near); svg.addEventListener('keydown', e => { const n = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (n) { e.preventDefault(); show(Math.max(0, Math.min(last, at + n))); } }); show(last);
}
