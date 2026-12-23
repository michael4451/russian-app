// Turns the analyser's tags, tree and cases into plain-English explanations. Language facts live in notes.js.
import * as L from './lang.js'; import * as N from './notes.js';
export const POS = { NOUN: 'Noun', PROPN: 'Proper name', ADJ: 'Adjective', ADJ_S: 'Short adjective', DET: 'Determiner', ADP: 'Preposition', ADPDET: 'Contraction: preposition + article', PRON: 'Pronoun', ADV: 'Adverb', PART: 'Particle', CCONJ: 'Conjunction (joins equals)', SCONJ: 'Conjunction (opens a clause)', NUM: 'Number', INTJ: 'Interjection', PUNCT: 'Punctuation', SYM: 'Symbol', X: 'Foreign or other word', VERB: 'Verb', AUX: 'Verb' };
export const POSNAME = { noun: 'noun', verb: 'verb', adj: 'adjective', adv: 'adverb', prep: 'preposition', conj: 'conjunction', pron: 'pronoun', det: 'determiner', num: 'number', intj: 'interjection', name: 'proper name', contr: 'contraction', phrase: 'phrase' };
const TAG2POS = { NOUN: ['noun', 'name', 'adj', 'verb'], PROPN: ['name', 'noun'], ADJ: ['adj', 'verb', 'num', 'det', 'pron'], ADJ_S: ['adj', 'adv', 'verb'], DET: ['det', 'pron', 'adj', 'num'], ADP: ['prep', 'adv', 'conj'], ADPDET: ['contr', 'prep'], PRON: ['pron', 'det', 'num', 'conj'], ADV: ['adv', 'adj', 'conj', 'pron', 'prep'], PART: ['adv', 'conj', 'prep', 'intj'], CCONJ: ['conj', 'adv'], SCONJ: ['conj', 'adv', 'pron', 'prep'], NUM: ['num', 'det', 'noun', 'adj'], INTJ: ['intj', 'adv'], VERB: ['verb', 'adj'], AUX: ['verb', 'adv'], X: ['noun', 'name'] };
export const q = s => `“${s}”`;
export const kids = (T, i) => T.map((t, k) => k).filter(k => T[k].head === i);
export const isV = t => t && /^(VERB|AUX)/.test(t.tag);
export function subjectOf(T, i, depth = 0) {
  const s = kids(T, i).find(k => /^(nsubj|csubj)/.test(T[k].rel)); if (s !== undefined) return s;
  if (depth < 2 && /^(aux|cop)/.test(T[i].rel) && T[i].head >= 0) return subjectOf(T, T[i].head, depth + 1); return -1;
}
function personOf(T, i) {
  const s = subjectOf(T, i); if (s < 0) return 0; const t = T[s], p = N.PRONOUN_PERSON(t, T, s); if (p) return p;
  return (t.m || '')[1] === 'p' || kids(T, s).some(k => T[k].rel === 'conj') ? 6 : 3;
}
const lookupEntries = (r, lex) => lex.entries(r.base || r.lemma).filter(e => e.p === r.pos);
// an entry for a compound that is not in the dictionary, explained through its parts
function guessEntry(r, lex) { const e = lookupEntries(r, lex)[0]; if (!e) return; const g = w => { const x = lex.entries(w)[0]; return x ? x.s[0][0].replace(/\s*\([^)]*\)/g, '').split(/[;,]/)[0].trim() : ''; }; const [a, b] = r.parts, ga = g(a), gb = g(b) || g(r.base);
  return { ...e, b: 6, r: 0, h: undefined, i: '', e: '', y: 0, s: [[`${ga || a} + ${gb || b}`, 'worked out from its parts']], parts: [[a, ga], [r.base, gb]] }; }

// picks the best dictionary reading for token i in its sentence
export function resolve(T, i, lex) {
  const t = T[i]; if (t.res) return t.res; const [u, mood] = t.tag === 'ADJ_S' ? ['ADJ_S'] : t.tag.split('_'), n = t.n, all = lex.lookup(n), want = TAG2POS[u] || [];
  const rank = r => Math.min(1e6, ...lookupEntries(r, lex).map(x => x.r || x.b * 1e5)), low = n.toLowerCase();
  const scored = all.map(r => { let s = want.indexOf(r.pos); s = s < 0 ? 70 : s * 10; let feats = r.feats;
    if (r.pos === 'verb' && mood) { const f = feats.filter(x => N.MOOD[mood].test(x)); if (f.length) feats = f; else s += 30; }
    if (t.m && t.m !== '-' && r.pos !== 'verb') { const f = feats.filter(x => x === t.m || x === t.m[0] + (t.m[1] === 'p' ? 'p' : 's')); if (f.length) feats = f; else if (feats.some(x => L.CASES.includes(x[0]) && x.length === 2)) s += 6; }
    if (u === 'AUX' && N.AUXV.test(r.lemma)) s -= 5; if (u !== 'NOUN' && u !== 'PROPN' && r.lemma.toLowerCase() === low && r.pos !== 'verb') s -= 2; if (/^\p{Lu}/u.test(r.lemma) !== /^\p{Lu}/u.test(n) && i) s += 4; return { ...r, feats, s, rk: rank(r) }; }).filter(r => r.guess || lookupEntries(r, lex).length).sort((a, b) => a.s - b.s || a.rk - b.rk);
  let r = scored[0]; if (!r || u === 'PROPN' && (r.s >= 70 || r.guess && lex.entries(r.parts[0])[0]?.p === 'name')) return t.res = { n, u, mood, none: true, other: [] };
  let feat = r.feats[0] || ''; if (r.pos === 'verb') { const p = personOf(T, i), fin = r.feats.filter(f => N.FINITE.test(f)); if (fin.length > 1) feat = fin.find(f => +f[1] === p) || fin.find(f => f[1] === '3') || fin[0]; }
  const sep = r.pos === 'verb' && N.particle ? N.particle(T, i, r, lex) : null; if (sep) r = { ...r, lemma: sep.lemma, sep: sep.part };
  let entries = r.guess ? [guessEntry(r, lex)].filter(Boolean) : lookupEntries(r, lex); if (r.pos === 'noun' && entries.length > 1 && /[mfn]/.test((t.m || '')[1] || '')) entries = [...entries.filter(e => (e.g || '').includes(t.m[1])), ...entries.filter(e => !(e.g || '').includes(t.m[1]))];
  return t.res = { n, u, mood, lemma: r.lemma, pos: r.pos, feat, feats: r.feats, sep: r.sep, guess: r.guess, parts: r.parts, base: r.base, entry: entries[0], entries, other: scored.slice(1).filter((x, k, a) => (x.lemma !== r.lemma || x.pos !== r.pos) && x.s < 200 && a.findIndex(y => y.lemma === x.lemma && y.pos === x.pos) === k), g: entries[0]?.g };
}
export function resolveAll(T, lex) { T.forEach((t, i) => t.w && resolve(T, i, lex)); }

function nounPhrase(T, i) { const d = kids(T, i).filter(k => k < i && /^(det|amod|nummod)/.test(T[k].rel)), k = d.length ? Math.min(...d) : i; return i - k < 4 ? T.slice(k, i + 1).map(t => t.t).join(' ') : T[i].t; }
function verbPhrase(T, i) { return [...kids(T, i).filter(k => /^(aux|cop|compound:prt)/.test(T[k].rel) && T[k].w), i].sort((a, b) => a - b).map(k => T[k].t).join(' … ').replace(/ … (?=\S+$)/, m => m); }
export const name = (T, i) => isV(T[i]) || kids(T, i).some(k => /^(cop|aux)/.test(T[k].rel)) ? verbPhrase(T, i) : nounPhrase(T, i);
const GEN = { m: 'masculine', f: 'feminine', n: 'neuter' }, both = g => [...g].map(x => GEN[x]).filter(Boolean).join(' or ');

// why is this word in this case?
function caseWhy(T, i, c, lex) {
  const t = T[i], pre = kids(T, i).filter(k => T[k].rel === 'case'), h = t.head >= 0 ? T[t.head] : null; if (pre.length) return N.prepWhy(T[pre[0]].t, L.key(T[pre[0]].n.toLowerCase()), c);
  if (/^(conj|flat|appos)$/.test(t.rel) && h && t.head < i && (h.m || '')[0] === c) return `same case as ${q(h.t)}, which it goes with`;
  if (N.why) { const w = N.why(T, i, c, h, lex, kids(T, i)); if (w) return w; }
  if (c === 'n') return /^nsubj/.test(t.rel) ? 'it’s the subject' : kids(T, i).some(k => T[k].rel === 'cop') ? 'it says what the subject is' : '';
  if (c === 'a' && /^(obj|ccomp|xcomp)$/.test(t.rel)) return 'it’s the direct object'; if (c === 'a' && /^obl/.test(t.rel)) return 'a length of time, a date or a distance';
  if (c === 'g' && t.rel === 'nmod' && h) return `“of”: it belongs to ${q(name(T, t.head))}`; if (c === 'd' && h) return `to or for whom, after ${q(name(T, t.head))}`; return '';
}

export function describe(T, i, lex) {
  const t = T[i], r = resolve(T, i, lex), lines = [], notes = []; let title = POS[r.u] || 'Word'; const lc = L.key(t.n.toLowerCase()), h = t.head >= 0 ? T[t.head] : null, H = h ? q(name(T, t.head)) : '';
  if (h) resolve(T, t.head, lex); const note = N.NOTES[lc + '|' + r.u] || N.NOTES[lc]; if (note) notes.push(note);
  let form = r.pos === 'noun' ? r.feat : null, V = null;
  if (t.rel === 'compound:prt' && h) { title = 'Separable verb prefix'; const lem = h.res?.sep ? h.res.lemma : ''; if (lem) lines.push(['Belongs to', q(lem) + ': ' + (lex.entries(lem).find(e => e.p === 'verb')?.s[0][0] || '')]); notes.unshift('The front part of a separable verb. In a main clause it moves to the end.'); return { title, lines, notes, res: r, form, V, head: t.head, lemma: r.lemma || t.n }; }
  if (r.guess) lines.push(['Made of', r.entry?.parts?.map(([w, g]) => w + (g ? ` (${g})` : '')).join(' + ') || r.parts.join(' + ')]);
  if (r.pos === 'verb') { V = N.verbInfo(T, i, lex, r); form = r.feat; lines.push(...V.lines); notes.unshift(...V.notes); if (V.title) title = V.title; if (r.u === 'ADJ' || r.mood === 'Part' && t.rel === 'amod') title = 'Participle used as an adjective'; }
  const m = t.m && t.m !== '-' ? t.m : '', nominal = /^(NOUN|PROPN|PRON|DET|ADJ|NUM|ADPDET)$/.test(r.u) || r.mood === 'Part' && m;
  if (r.u === 'NOUN' && r.g) lines.push(['Gender', r.g === 'p' ? 'plural only' : both(r.g)]); if (r.entry?.an && r.u === 'NOUN') lines[lines.length - 1]?.push?.(''), lines[lines.length - 1][1] += ', animate (a person or animal)';
  if (m && nominal) { const agree = h && /^(det|amod|nummod)$/.test(t.rel), why = agree ? '' : caseWhy(T, i, m[0], lex); lines.push(['Case', N.CASENAME[m[0]] + (why ? `: ${why}` : '')]);
    if (r.u === 'NOUN') lines.push(['Number', m[1] === 'p' ? 'plural' : 'singular']); else if (agree) lines.push(['Agrees with', q(h.t) + ` (${m[1] === 'p' ? 'plural' : GEN[m[1]] || 'singular'})`]); else if (r.u !== 'PROPN' && m[1] !== 's') lines.push(['Number', m[1] === 'p' ? 'plural' : `singular, ${GEN[m[1]]}`]);
    const cn = r.u === 'NOUN' && N.caseNote?.(m[0], T, i); if (cn) notes.push(cn); }
  if (N.extra) N.extra({ T, i, r, lex, lines, notes, m });
  // ---- role in the sentence
  const pre = kids(T, i).filter(k => k < i && T[k].rel === 'case').map(k => T[k].t).join(' '), subj = subjectOf(T, i), inf = x => /Inf$/.test(x?.tag || '');
  const R = { root: () => isV(t) ? 'The main verb: the sentence is built around it' : 'The core of the sentence: everything else hangs on it', nsubj: () => `Subject of ${H}: who or what does or is it`, 'nsubj:pass': () => `Subject of the passive ${H}: it receives the action`, csubj: () => `A whole clause acting as subject of ${H}`,
    obj: () => `Direct object of ${H}: what the action applies to`, iobj: () => `Indirect object of ${H}: to or for whom`, 'obl:arg': () => pre ? `With ${q(pre)}, completes ${H}` : `Object required by ${H}`, obl: () => pre ? `With ${q(pre)}, completes ${H}: it says where, when, how, with whom…` : `Completes ${H}: it says when, where, how…`, 'obl:agent': () => `The one who does the action in the passive ${H}`,
    nmod: () => pre ? `With ${q(pre)}, gives detail about the noun ${H}` : `Gives detail about ${H}`, amod: () => `Describes the noun ${q(h.t)}`, det: () => `Introduces the noun ${q(h.t)}`, case: () => `Links ${H} to the rest of the sentence`, nummod: () => `Says how many ${q(h.t)}`, 'nummod:gov': () => `Says how many ${q(h.t)}`, advmod: () => `Modifies ${H}: how, when, how much, or negation`,
    conj: () => `Joined in a list with ${H}, with the same role`, cc: () => `Joins ${H} to what comes before`, mark: () => inf(h) ? `Introduces the infinitive ${q(h.t)}` : `Opens the clause around ${H}`, appos: () => `Renames or explains ${H}`, flat: () => `Part of the same name or expression as ${H}`, fixed: () => `Part of a fixed expression with ${q(h.t)}`, compound: () => `Forms one expression with ${H}`,
    acl: () => `Describes the noun ${H}`, 'acl:relcl': () => `${isV(t) ? 'Verb' : 'Core'} of a relative clause (who / which / that) describing ${H}`, xcomp: () => inf(t) ? `Infinitive that completes ${H}` : `Completes ${H}: it describes the subject or object`, ccomp: () => `${isV(t) ? 'Verb' : 'Core'} of the clause that completes ${H} (what is said, thought…)`, advcl: () => `${isV(t) ? 'Verb' : 'Core'} of a side clause giving the time, cause, condition or purpose of ${H}`,
    'expl:pv': () => `Reflexive pronoun that belongs to ${H}`, expl: () => `Goes with ${H}; it often has no direct translation`, parataxis: () => 'A side remark or reported speech inserted in the sentence', vocative: () => 'The person being spoken to', discourse: () => 'A reaction or filler word' }[t.rel];
  const role = R && (h?.w || h?.num || t.rel === 'root') ? R() : ''; if (role && !/^(aux|cop)/.test(t.rel)) lines.push(['Role', role]);
  if (t.rel === 'cop' && h) lines.push(['Role', `Links the subject to ${H}, like “is” in “she is tired”`]);
  if (r.pos === 'verb' && subj >= 0 && subj !== i && !/^aux/.test(t.rel) && t.rel !== 'amod') lines.push(['Subject', name(T, subj)]);
  return { title, lines: lines.map(l => l.slice(0, 2)), notes: [...new Set(notes.filter(Boolean))], res: r, form, V, head: t.head, lemma: r.lemma || t.n };
}
const short = e => { const g = e?.s.map(x => x[0].replace(/\s*\([^)]*\)/g, '').split(/[;:]/)[0].split(',').slice(0, 2).join(',').trim()).filter(Boolean) || []; return g.slice(0, 3).find(x => x.length < 45) || g[0] || ''; };
export const gloss = (r, t) => { const k = t && L.key(t.n.toLowerCase()); return t && t.rel === 'compound:prt' ? '(verb prefix)' : t && (N.SHORT[k + '|' + r?.u] || N.SHORT[k]) || N.SHORT['=' + r?.lemma + '|' + r?.pos] || N.SHORT['=' + r?.lemma] || short(r?.entry); };
