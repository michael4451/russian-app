// Text analysis that runs entirely on the device: tokeniser, dictionary lookup, part-of-speech tagger,
// dependency parser and case finder (averaged perceptrons). Language rules live in lang.js.
// The same file is used by tools/train.mjs, so training and app always agree.
import * as L from './lang.js';

// ---------- dictionary files: sorted "key<TAB>value" lines, binary searched ----------
export class Table {
  constructor(text) { this.t = text; }
  get(key) {
    const t = this.t; let lo = 0, hi = t.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1, s = mid === 0 ? 0 : t.lastIndexOf('\n', mid - 1) + 1;
      const tab = t.indexOf('\t', s); if (tab < 0) return null;
      const k = t.slice(s, tab);
      if (k === key) return t.slice(tab + 1, t.indexOf('\n', tab));
      if (k < key) lo = t.indexOf('\n', tab) + 1; else hi = s;
    }
    return null;
  }
  prefix(p, max = 20) {
    const t = this.t; let lo = 0, hi = t.length;
    while (lo < hi) { const mid = (lo + hi) >> 1, s = mid === 0 ? 0 : t.lastIndexOf('\n', mid - 1) + 1, tab = t.indexOf('\t', s);
      if (tab < 0) break; if (t.slice(s, tab) < p) lo = t.indexOf('\n', tab) + 1; else hi = s; }
    const out = []; while (out.length < max && lo < t.length) { const tab = t.indexOf('\t', lo), k = t.slice(lo, tab); if (!k.startsWith(p)) break; out.push(k); lo = t.indexOf('\n', tab) + 1; }
    return out;
  }
}
export class Lexicon {
  constructor(dict, forms, infl) { this.d = new Table(dict); this.f = new Table(forms); this.v = new Table(infl); this.cache = new Map(); }
  entries(w) { const r = this.d.get(w); return r ? JSON.parse(r) : []; }
  // -> [{lemma, pos, feats:[...]}]
  forms(w) { const r = this.f.get(L.key(w)); return r ? r.split(';').map(x => { const [lemma, pos, f] = x.split('|'); return { lemma, pos, feats: f ? f.split(',') : [] }; }) : []; }
  // all inflected forms of a word: slot -> form ("a/b" when there are two)
  infl(lemma, pos) { const r = this.v.get(lemma + '|' + pos); if (!r) return null; const [meta, stem, e] = r.split('\t'), o = { meta }, S = L.SLOTS[pos] || L.SLOTS.det; e.split(',').forEach((x, i) => { if (x !== '*' && S[i]) o[S[i]] = x.split('/').map(y => stem + y).join('/'); }); return o; }
  // all readings of a surface form: base words, inflected forms, then what the ending rules can explain
  readings(w) {
    if (this.cache.has(w)) return this.cache.get(w);
    const out = this.entries(w).filter(e => e.p !== 'phrase').map(e => ({ lemma: w, pos: e.p, feats: L.baseFeats(e, w) }));
    const add = f => { const s = out.find(o => o.lemma === f.lemma && o.pos === f.pos); if (s) s.feats = [...new Set([...s.feats, ...f.feats])]; else out.push(f); };
    this.forms(w).forEach(add); L.strip(w, this).forEach(add);
    if (this.cache.size > 30000) this.cache.clear();
    this.cache.set(w, out); return out;
  }
  lookup(w) {
    let r = this.readings(w); const l = w.toLowerCase(); if (l !== w) r = [...r, ...this.readings(l).filter(x => !r.some(y => y.lemma === x.lemma && y.pos === x.pos))];
    if (!r.length && w === w.toUpperCase() && w.length > 1) r = this.readings(l[0].toUpperCase() + l.slice(1));
    return r.length ? r : L.unknown(w, this);
  }
}

// ---------- tokeniser ----------
const RAW = /\d+(?:[.,\u00a0\u202f ]\d{3})*(?:[.,]\d+)?|[\p{L}\p{M}\d]+(?:['’\-‑][\p{L}\p{M}\d]+)*(?:[:*_]in(?:nen)?(?!\p{L}))?|\s+|./gsu;
export function tokenize(text, lex) {
  const out = [];
  for (const m of text.matchAll(RAW)) {
    const s = m[0]; if (/^\s+$/.test(s)) continue;
    if (!/^\p{L}/u.test(s) && !/^\d+-\p{L}/u.test(s)) { out.push({ t: s, n: s, i: m.index, w: 0, num: /^\d/.test(s) ? 1 : 0 }); continue; }
    const n = s.replace(/[\u0300\u0301]/g, '').replace(/’/g, "'").replace(/‑/g, '-').replace(/[:*_](in(?:nen)?)$/, '$1'), k = s.length === n.length ? L.splitAt(n, lex) : 0;
    if (k) { out.push({ t: s.slice(0, k), n: n.slice(0, k), i: m.index, w: 1 }, { t: s.slice(k), n: n.slice(k), i: m.index + k, w: 1 }); } else out.push({ t: s, n, i: m.index, w: 1 });
  }
  return out;
}
export function sentences(tokens, text) {
  const out = []; let cur = [];
  tokens.forEach((t, k) => {
    cur.push(t); const nx = tokens[k + 1], pv = cur[cur.length - 2]; if (!nx) return;
    const gap = nx.i > t.i + t.t.length;
    if (/^[.!?…]$/.test(t.t) && !/^[.!?…»”“")]$/.test(nx.t) && gap && !(t.t === '.' && pv && (L.ABBR.test(pv.t) || L.ORDINAL_DOT && /^\d{1,2}$/.test(pv.t))) && !/^\p{Ll}/u.test(nx.t)) { out.push(cur); cur = []; }
    else if (/^[»”“")]$/.test(t.t) && pv && /^[.!?…]$/.test(pv.t) && gap && /^[\p{Lu}«„“"–—]/u.test(nx.t)) { out.push(cur); cur = []; }
  });
  if (cur.length) out.push(cur); return out;
}

// ---------- hashed linear model ----------
const { TAGS, RELS } = L; export { TAGS, RELS };
export const CASES = ['-', ...[...L.CASES].flatMap(c => [...'mfnps'].map(g => c + g))];
export const BITS = { tag: 20, move: 20, rel: 20, morph: 19 };
export function hash(s) { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193); h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); return (h ^ h >>> 12) >>> 0; }
export const slotOf = (h, c, mask) => (Math.imul(h + c * 0x9E3779B1 | 0, 0x85ebca6b) >>> 7) & mask;
export function score(W, feats, n, ok) {
  const mask = W.length - 1; let best = -1, bs = -Infinity; const sc = new Float64Array(n);
  for (let c = 0; c < n; c++) { if (ok && !ok[c]) { sc[c] = -Infinity; continue; } let s = 0; for (let i = 0; i < feats.length; i++) s += W[slotOf(feats[i], c, mask)]; sc[c] = s; if (s > bs) { bs = s; best = c; } }
  return { best, sc };
}

// ---------- tagger ----------
const LEXTAG = { noun: 'N', name: 'E', adj: 'J', adv: 'R', prep: 'I', conj: 'C', pron: 'P', det: 'D', num: 'M', intj: 'U', contr: 'K' };
export function lexClass(n, lex) {
  const s = new Set();
  for (const r of lex.lookup(n)) { if (r.guess) { s.add('?' + (LEXTAG[r.pos] || 'x')); continue; } if (r.pos === 'verb') for (const f of r.feats) s.add('v' + L.verbClass(f)); else s.add((LEXTAG[r.pos] || 'x') + (r.pos === 'adj' ? L.adjClass(r) : '')); }
  return [...s].sort().join('');
}
export function prep(tokens, lex) { for (const t of tokens) { if (t.lc !== undefined) continue; t.l = L.key(t.n.toLowerCase()); t.lc = t.w ? lexClass(t.n, lex) : t.num ? '#' : '.'; t.sh = /^\p{Lu}/u.test(t.n) ? (t.n.length > 1 && t.n === t.n.toUpperCase() ? 'XX' : 'Xx') : /\d/.test(t.n) ? '9' : 'x'; } }
const PAD = { l: '<>', lc: '', sh: '' };
export function tagFeats(T, i, p1, p2) {
  const a = T[i - 1] || PAD, b = T[i - 2] || PAD, w = T[i], c = T[i + 1] || PAD, d = T[i + 2] || PAD, l = w.l;
  return [ 'b', 'w' + l, 's3' + l.slice(-3), 's2' + l.slice(-2), 's4' + l.slice(-4), 'p' + l.slice(0, 2), 'c' + w.lc, 'h' + w.sh + (i === 0), 'h1' + w.sh + (i === 0) + w.lc,
    '1' + p1, '2' + p2, '12' + p1 + '|' + p2, '1c' + p1 + '|' + w.lc, '1w' + p1 + '|' + l, '12c' + p1 + '|' + p2 + '|' + w.lc,
    'a' + a.l, 'aw' + a.l + '|' + l, 'b' + b.l, 'n' + c.l, 'nw' + c.l + '|' + l, 'nc' + c.lc, 'cnc' + w.lc + '|' + c.lc, 'n2' + d.l, 'n2c' + d.lc, 'ac' + a.l + '|' + w.lc, 'abc' + b.l + '|' + a.l + '|' + w.lc, '1cn' + p1 + '|' + w.lc + '|' + c.lc, 'ns' + c.l.slice(-3), 'cn2' + w.lc + '|' + c.lc + '|' + d.lc,
    's3h' + l.slice(-3) + w.sh + c.sh, 's5' + l.slice(-5), 'end' + w.lc + (T[T.length - 1] === c || !T[i + 1]) ].map(hash);
}
export function tag(T, W) { let p1 = '^', p2 = '^'; for (let i = 0; i < T.length; i++) { const t = TAGS[score(W, tagFeats(T, i, p1, p2), TAGS.length).best]; T[i].tag = t; p2 = p1; p1 = t; } }

// ---------- arc-hybrid parser; ROOT sits at index n ----------
const NO = { l: '-', tag: '-', lc: '' }, RT = { l: '*R*', tag: 'ROOT', lc: '' };
export function newState(n) { return { n, stack: [], b: 0, head: new Int16Array(n).fill(-1), lk: Array.from({ length: n + 1 }, () => []), rk: Array.from({ length: n + 1 }, () => []) }; }
export const SH = 0, LA = 1, RA = 2;
export function valid(s) { const k = s.stack.length; return [s.b < s.n, k > 0 && !(s.b === s.n && k > 1), k > 1]; }
export function apply(s, m) {
  if (m === SH) { s.stack.push(s.b++); return; }
  const d = s.stack.pop();
  if (m === LA) { s.head[d] = s.b; s.lk[s.b].push(d); } else { const h = s.stack[s.stack.length - 1]; s.head[d] = h; s.rk[h].push(d); }
}
export const done = s => s.b === s.n && !s.stack.length;
export function moveFeats(T, s) {
  const g = i => i === undefined || i < 0 ? NO : i === s.n ? RT : i > s.n ? NO : T[i], st = s.stack, k = st.length;
  const i0 = st[k - 1], i1 = st[k - 2], S0 = g(i0), S1 = g(i1), S2 = g(st[k - 3]), B0 = g(s.b), B1 = g(s.b + 1), B2 = g(s.b + 2);
  const last = a => a && a.length ? T[a[a.length - 1]].tag : '-', L0 = i0 === undefined ? [] : s.lk[i0], R0 = i0 === undefined ? [] : s.rk[i0], R1 = i1 === undefined ? [] : s.rk[i1], LB = s.lk[Math.min(s.b, s.n)];
  const s0 = S0.tag, s1 = S1.tag, b0 = B0.tag, b1 = B1.tag, dist = i0 === undefined ? 0 : Math.min(s.b - i0, 6), ds = i1 === undefined ? 0 : Math.min(i0 - i1, 6);
  const l0 = last(L0), r0 = last(R0), r1 = last(R1), lb = last(LB), c0 = S0.cs || '', cb = B0.cs || '', c1 = S1.cs || '';
  return ['b', '0' + s0, '0w' + S0.l, '1' + s1, '1w' + S1.l, 'n' + b0, 'nw' + B0.l, 'm' + b1, 'mw' + B1.l, 'o' + B2.tag,
    '0n' + s0 + '|' + b0, '0wn' + S0.l + '|' + b0, '0nw' + s0 + '|' + B0.l, '0wnw' + S0.l + '|' + B0.l, '01' + s0 + '|' + s1, '01w' + s0 + '|' + S1.l, '0w1' + S0.l + '|' + s1, '0w1w' + S0.l + '|' + S1.l,
    '01n' + s0 + '|' + s1 + '|' + b0, '0nm' + s0 + '|' + b0 + '|' + b1, 'nmo' + b0 + '|' + b1 + '|' + B2.tag, '210' + S2.tag + '|' + s1 + '|' + s0, '01nm' + s0 + '|' + s1 + '|' + b0 + '|' + b1,
    'l0' + s0 + '|' + l0 + '|' + b0, 'r0' + s0 + '|' + r0 + '|' + b0, 'r1' + s1 + '|' + r1 + '|' + s0, 'lb' + s0 + '|' + b0 + '|' + lb, 'l01' + s1 + '|' + s0 + '|' + l0, 'l01w' + S1.l + '|' + s0 + '|' + (L0.length ? T[L0[L0.length - 1]].l : '-'), 'lr' + s1 + '|' + s0 + '|' + r0 + '|' + b0,
    'd' + dist + s0 + '|' + b0, 'ds' + ds + s1 + '|' + s0, 'v' + s0 + L0.length + R0.length, 'vb' + b0 + LB.length + s0, 'v1' + s1 + R1.length + s0, 'l0w' + s0 + '|' + (L0.length ? T[L0[0]].l : '-') + '|' + b0, '1n' + s1 + '|' + b0, '1wn' + S1.l + '|' + s0 + '|' + b0,
    'cc' + s0 + c0 + '|' + b0 + cb, 'cd' + s1 + c1 + '|' + s0 + c0, 'ce' + c0 + '|' + b0 + '|' + b1].map(hash);
}
export function relFeats(T, head, kids, d) {
  const h = head[d], n = T.length, D = T[d], H = h === n ? RT : T[h], dir = h === n ? 'R' : h > d ? 'L' : 'r', dist = Math.min(Math.abs(h - d), 5);
  const k = kids[d], fk = k.length ? T[k[0]] : NO, sib = kids[h] || [], me = sib.indexOf(d), ps = T[sib[me - 1]] || NO, ns = T[sib[me + 1]] || NO;
  const x = dir + D.tag + '|' + H.tag, sibs = [...new Set(sib.map(i => T[i].tag))].sort().join(''), be = sib.filter(i => /^AUX/.test(T[i].tag)).map(i => T[i].l).join('+'), cs = D.cs || '', ag = h === n ? '' : clause(T, sib, h, d) + D.nn;
  const dt = k.find(i => T[i].tag === 'DET'), dw = dt === undefined ? '' : T[dt].l, pr = k.find(i => T[i].tag.startsWith('ADP')), pw = pr === undefined ? '' : T[pr].l;
  return ['b', x, 'd' + D.l + dir, 'dh' + D.l + '|' + H.tag + dir, 'h' + H.l + '|' + D.tag + dir, 'dw' + D.l + '|' + H.l, 'k' + x + '|' + fk.l, 'kt' + x + '|' + fk.tag, 'x' + dist + x, 'p' + x + '|' + ps.tag, 'n' + x + '|' + ns.tag, 'pl' + x + '|' + ps.l, 's' + x + sibs, 'be' + x + be, 'kl' + D.l + '|' + fk.l + H.tag, 'nx' + D.l + '|' + (T[d + 1] || NO).tag, 'px' + x + (T[d - 1] || NO).l, 'be2' + D.l + dir + '|' + H.tag + '|' + H.l.slice(-3), 'c' + D.lc + H.tag + dir, 'hh' + x + '|' + (h < n ? (head[h] === n ? RT : T[head[h]] || NO).tag : '-'),
    'cs' + x + cs, 'csd' + x + cs + dw, 'csp' + x + cs + '|' + pw, 'ch' + H.l + '|' + cs + pw, 'cf' + x + cs + (sib.findIndex(i => T[i].cs && T[i].cs.includes('n')) === me), 'sfx' + D.l.slice(-2) + x, 'ag' + x + ag + (pw ? 'p' : ''), 'agc' + cs + ag + dir + (pw ? 'p' : ''), 'end' + (d >= n - 2) + D.l + dir].map(hash);
}
export function kidsOf(head) { const k = Array.from({ length: head.length + 1 }, () => []); head.forEach((h, d) => { if (h >= 0) k[h].push(d); }); return k; }
export function parse(T, W) {
  const s = newState(T.length); while (!done(s)) apply(s, score(W.move, moveFeats(T, s), 3, valid(s)).best);
  const head = Array.from(s.head), kids = kidsOf(head);
  T.forEach((t, d) => { t.head = head[d] === T.length ? -1 : head[d]; t.rel = RELS[score(W.rel, relFeats(T, head, kids, d), RELS.length).best]; });
}

// ---------- case, number and gender ----------
// t.cd: what the word's own form allows, as case+gender letters ("dm" = dative masculine; p = plural, s = singular without gender)
const NOMINAL = /^(NOUN|PROPN|PRON|DET|ADJ|NUM)$/;
export function cands(T, lex) { for (const t of T) { t.cd = t.w ? L.cands(t, lex) : []; t.cs = [...new Set(t.cd.map(x => x[0]))].sort().join('');
    // t.nn: can it be a nominative singular (S), plural (P) or both (B); t.vn: is the finite verb singular, plural or both
    const n = t.cd.filter(x => x[0] === 'n'), pl = n.some(x => x[1] === 'p'), sg = n.some(x => x[1] !== 'p'); t.nn = pl && sg ? 'B' : pl ? 'P' : sg ? 'S' : t.cd.length ? '0' : '?';
    if (/^(VERB|AUX)_(Ind|Sub|Past|Short)/.test(t.tag)) { const p = new Set(lex.lookup(t.n).filter(r => r.pos === 'verb').flatMap(r => r.feats).filter(x => /^[PTJVS][1-6mfnp]$/.test(x)).map(x => /[456p]/.test(x[1]) ? 'P' : 'S')); t.vn = p.size === 1 ? [...p][0] : 'B'; } else t.vn = ''; } }
// number of the finite verb in the clause of token h, and whether another dependent is clearly the subject
const clause = (T, sib, h, d) => { const v = T[h]?.vn || sib.map(i => T[i].vn).find(Boolean) || '-'; let c = ''; for (const i of sib) if (i !== d && isNominal(T[i]) && !T[i].cd.pre) { if (T[i].cs === 'n') c = 'N'; else if (!c && T[i].cs && !T[i].cs.includes('n')) c = 'O'; } return v + c; };
const AGREE = /^(det|amod|nummod)$/;
export function groupHead(T, i) { const t = T[i], h = T[t.head]; return AGREE.test(t.rel) && /^(DET|ADJ|NUM|PRON|VERB_Part)$/.test(t.tag) && h && /^(NOUN|PROPN|PRON|ADJ|NUM)$/.test(h.tag) ? t.head : i; }
export const isNominal = t => t.w && (NOMINAL.test(t.tag) || t.tag === 'VERB_Part');
export function morphInfo(T, i, kids) {
  const t = T[i], G = kids[i].filter(k => groupHead(T, k) === i), pre = kids[i].filter(k => T[k].rel === 'case'), narrow = (a, f) => { const b = a.filter(f); return b.length ? b : a; };
  let set = t.cd, free = !set.length; const pw = pre.map(k => T[k].l).join('+');
  for (const k of [...G, ...pre.filter(k => T[k].tag === 'ADPDET')]) { const c = T[k].cd; if (!c.length) continue; if (free) { set = c; free = false; } else set = narrow(set, x => c.includes(x) || x[1] === 's' && c.some(y => y[0] === x[0])); }
  const pc = pre.length ? L.prepCases(T[pre[0]].l) : ''; if (pc) { if (free) { set = CASES.filter(x => pc.includes(x[0])); free = false; } else set = narrow(set, x => pc.includes(x[0])); }
  const h = T[t.head] || RT, H = t.head >= 0 ? T[t.head] : null; if (H && !pc && t.head < i && /^(conj|flat)$/.test(t.rel) && H.m && H.m !== '-') { if (free) { set = CASES.filter(x => x[0] === H.m[0]); free = false; } else set = narrow(set, x => x[0] === H.m[0]); } // joined words share a case
  const prev = H && t.head < i && /^(conj|appos|flat)$/.test(t.rel) ? H.m || '-' : '', st = set.length > 9 ? '*' : set.join(''), css = [...new Set(set.map(x => x[0]))].sort().join('');
  const x = t.tag + t.rel, num = G.filter(k => T[k].rel === 'nummod').map(k => T[k].l).join(''), f = ['b' + t.tag, 'x' + x, 'w' + t.l, 's2' + t.l.slice(-2) + t.tag, 's3' + t.l.slice(-3) + t.tag, 'st' + st, 'stx' + st + x, 'cx' + css + x, 'pw' + pw, 'pwc' + pw + css, 'pwx' + pw + x, 'pws' + pw + t.l.slice(-2), 'h' + h.l + css + pw, 'ht' + h.tag + css + x, 'pr' + prev + css, 'pr2' + prev + x + st, 'k' + G.map(k => T[k].l).join('+'), 'ks' + G.map(k => T[k].l.slice(-2)).join('+') + st, 'n' + num + css, 'pos' + (i < t.head) + css + x, 'phc' + pw + h.l + css, 'nb' + (T[i - 1] || PAD).l + css, 'nn' + x + (T[i - 1]?.tag || '') + css, 'sj' + css + x + (H ? kids[t.head].some(k => k !== i && /^nsubj/.test(T[k].rel)) : ''), 'neg' + css + x + (H ? kids[t.head].some(k => /^(не|нет|nicht)$/.test(T[k].l)) : '')].map(hash);
  if (H) { const ag = clause(T, kids[t.head], t.head, i) + (set.some(x => x[0] === 'n' && x[1] === 'p') ? 'P' : '') + (set.some(x => x[0] === 'n' && x[1] !== 'p') ? 'S' : '') + (i < t.head ? 'L' : 'r'); f.push(hash('ag' + ag + css + (pw ? 'p' : '')), hash('agx' + ag + css + t.rel), hash('agh' + ag + css + h.l)); }
  let ok = null; if (!free) { ok = CASES.map(c => set.includes(c)); if (L.bare(t)) ok[0] = true; }
  return { f, ok, G };
}
export function morph(T, W) {
  const kids = kidsOf(T.map(t => t.head < 0 ? T.length : t.head));
  T.forEach((t, i) => { t.m = ''; });
  T.forEach((t, i) => { if (!isNominal(t) || groupHead(T, i) !== i) return; const { f, ok, G } = morphInfo(T, i, kids), m = CASES[score(W, f, CASES.length, ok).best]; t.m = m;
    for (const k of G) { const g = T[k]; g.m = !g.cd.length || g.cd.includes(m) ? m : g.cd.find(x => x[0] === m[0]) || (g.tag === 'NUM' ? '-' : m); } });
}
export function loadModel(buf) { const o = {}; let p = 0; const a = new Int8Array(buf); for (const k of ['tag', 'move', 'rel', 'morph']) { const n = 1 << BITS[k]; o[k] = a.subarray(p, p + n); p += n; } return o; }
export function analyse(T, lex, model) { prep(T, lex); tag(T, model.tag); cands(T, lex); if (T.length <= 150) { parse(T, model); L.repair(T, lex); } else T.forEach(t => { t.head = -1; t.rel = 'dep'; }); morph(T, model.morph); return T; }
