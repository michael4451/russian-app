// Russian: word-form rules used by the analyser, the dictionary builder and the training script.
export const code = 'ru', CASES = 'ngdail', ORDINAL_DOT = false; // l = prepositional
export const SLOTS = { noun: ['ns', 'gs', 'ds', 'as', 'is', 'ls', 'np', 'gp', 'dp', 'ap', 'ip', 'lp'], verb: ['P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'Tm', 'Tf', 'Tn', 'Tp', 'M2', 'M5', 'QA', 'QB', 'QC', 'QD', 'Sm', 'Sf', 'Sn', 'Sp', 'G1', 'G2'],
  adj: ['sm', 'sf', 'sn', 'sp', 'c'], det: ['nm', 'nn', 'nf', 'np', 'gm', 'gf', 'gp', 'dm', 'df', 'dp', 'af', 'im', 'if', 'ip', 'lm', 'lf', 'lp'] };
export const TAGS = ['NOUN', 'PROPN', 'ADJ', 'ADJ_S', 'DET', 'ADP', 'PRON', 'ADV', 'PART', 'CCONJ', 'SCONJ', 'NUM', 'INTJ', 'PUNCT', 'SYM', 'X',
  'VERB_Ind', 'VERB_Past', 'VERB_Imp', 'VERB_Inf', 'VERB_Part', 'VERB_Short', 'VERB_Conv', 'AUX_Ind', 'AUX_Past', 'AUX_Imp', 'AUX_Inf', 'AUX_Conv'];
export const RELS = ['root', 'det', 'case', 'punct', 'nmod', 'amod', 'nsubj', 'nsubj:pass', 'obl', 'obl:agent', 'conj', 'advmod', 'obj', 'iobj', 'cc', 'flat', 'mark', 'appos', 'cop', 'acl', 'acl:relcl', 'xcomp', 'aux', 'aux:pass', 'compound', 'nummod', 'nummod:gov', 'advcl', 'fixed', 'ccomp', 'expl', 'parataxis', 'csubj', 'discourse', 'vocative', 'dep'];
export const relOf = r => RELS.includes(r) ? r : { 'obl:tmod': 'obl', 'nummod:entity': 'nummod', 'csubj:pass': 'csubj', 'parataxis:discourse': 'discourse' }[r] || (RELS.includes(r.split(':')[0]) ? r.split(':')[0] : 'dep');
export function tagOf(u, f) { const v = (f.match(/VerbForm=(\w+)/) || [])[1], sh = /Variant=Short/.test(f); if (u === 'ADJ') return sh ? 'ADJ_S' : 'ADJ'; if (u !== 'VERB' && u !== 'AUX') return TAGS.includes(u) ? u : 'X';
  const x = v === 'Inf' ? 'Inf' : v === 'Part' ? (sh ? 'Short' : 'Part') : v === 'Conv' ? 'Conv' : /Mood=Imp/.test(f) ? 'Imp' : /Tense=Past/.test(f) ? 'Past' : 'Ind'; return TAGS.includes(u + '_' + x) ? u + '_' + x : u + '_Ind'; }
export const CASE_LETTER = { Nom: 'n', Gen: 'g', Par: 'g', Dat: 'd', Acc: 'a', Ins: 'i', Loc: 'l' };

export const key = w => w.replace(/[\u0300\u0301]/g, '').replace(/ё/g, 'е').replace(/Ё/g, 'Е');
export const ABBR = /^(\p{L}|гг|вв|тыс|млн|млрд|руб|коп|ул|им|св|др|пр|см|ср|стр|рис|род|ок|долл|проф|акад|обл|мин|сек|кв)$/u;
const NOMF = w => /(ой)(ся)?$/.test(w) ? ['nm', 'am'] : ['nm', 'am'];
export const baseFeats = (e, w) => e.p === 'verb' ? ['N'] : e.p === 'adj' ? NOMF(w) : [];
export const verbClass = f => f[0] === 'Q' ? f.slice(0, 2) : f[0] === 'P' ? 'P' + (f[1] === '3' || f[1] === '6' ? f[1] : '') : f[0];
export const adjClass = r => { const f = r.feats; return f.some(x => x[0] === 's' && x.length === 2) ? 's' : f.includes('c') ? 'c' : f.join('').slice(0, 8); };
export const splitAt = () => 0;

// adjective endings, also used by participles: новыми -> нов + ыми -> новый
const END = { ый: 'nm am', ий: 'nm am', ой: 'gf df if lf', ей: 'gf df if lf', ая: 'nf', яя: 'nf', ое: 'nn an', ее: 'nn an', ые: 'np ap', ие: 'np ap', ого: 'gm gn am', его: 'gm gn am', ому: 'dm dn', ему: 'dm dn', ую: 'af', юю: 'af', ым: 'im in dp', им: 'im in dp', ых: 'gp lp ap', их: 'gp lp ap', ыми: 'ip', ими: 'ip', ом: 'lm ln', ем: 'lm ln', ою: 'if', ею: 'if' };
const EL = Object.fromEntries(Object.entries(END).map(([k, v]) => [k, v.split(' ')]));
export function strip(w, lex) {
  const s = key(w); if (!/^\p{Ll}/u.test(s)) return []; const re = s.endsWith('ся') && s.length > 6 ? 'ся' : '', b = re ? s.slice(0, -2) : s, out = [], seen = new Set();
  for (const n of [3, 2]) { const e = b.slice(-n), x = b.slice(0, -n), c = EL[e]; if (!c || x.length < 2) continue;
    for (const z of ['ый', 'ий', 'ой']) { const L = x + z + re, C = z === 'ой' && e === 'ой' ? [...c, 'nm', 'am'] : z !== 'ий' && e === 'ее' ? ['c'] : c; // теплее: the comparative of a hard adjective, not a neuter if (seen.has(L + e)) continue; seen.add(L + e);
      if (!re) { for (const y of lex.entries(L)) if (y.p === 'adj') out.push({ lemma: L, pos: 'adj', feats: C }); for (const f of lex.forms(L)) if (f.pos === 'adj' && f.feats.includes('nm') && f.lemma !== L) out.push({ lemma: f.lemma, pos: 'adj', feats: C }); }
      for (const f of lex.forms(L)) if (f.pos === 'verb') { const q = f.feats.filter(y => /^Q.$/.test(y)); if (q.length) out.push({ lemma: f.lemma, pos: 'verb', feats: q.flatMap(y => C.map(z => y + ':' + z)) }); } } }
  return out;
}
export function unknown(w, lex) { const hy = w.lastIndexOf('-'); if (hy > 0 && w.length - hy > 3) { const r = lex.readings(w.slice(hy + 1).toLowerCase()).filter(r => ['noun', 'adj', 'name'].includes(r.pos)); return r.map(x => ({ ...x, lemma: w.slice(0, hy + 1).toLowerCase() + x.lemma, base: x.lemma, guess: 1, parts: [w.slice(0, hy).toLowerCase(), x.lemma] })); }
  const m = w.toLowerCase().match(/^(не|пере|само|супер|мини|анти|контр|экс|евро|видео|теле|авиа|авто|кибер|гос|спец|пол|микро|мульти|меж|сверх|нео|псевдо)(.{4,})$/); if (m) { const r = lex.readings(m[2]).filter(r => ['noun', 'adj'].includes(r.pos)); return r.map(x => ({ ...x, lemma: m[1] + x.lemma, base: x.lemma, guess: 1, parts: [m[1] + '-', x.lemma] })); } return []; }

const uniq = a => [...new Set(a)], CG = /^[ngdail][mfnps]$/;
export function cands(t, lex) {
  const T = t.tag, out = []; if (!/^(NOUN|PROPN|ADJ|DET|PRON|NUM|VERB_Part)$/.test(T)) return []; const R = lex.lookup(t.n);
  if (/^(NOUN|PROPN)$/.test(T)) { for (const r of R) { if (r.pos !== 'noun' && r.pos !== 'name') continue; const g = uniq(lex.entries(r.base || r.lemma).filter(e => e.p === r.pos).map(e => e.g || '')).join('').replace('c', 'mf').replace('p', ''); for (const f of r.feats) if (CG.test(f)) out.push(...(f[1] === 'p' ? [f] : [...(g || 'mfn')].map(x => f[0] + x))); }
    if (!out.length) for (const r of R) if (r.pos === 'adj') out.push(...r.feats.filter(f => CG.test(f))); return uniq(out); }
  const P = T === 'VERB_Part' ? ['verb'] : T === 'ADJ' ? ['adj', 'num', 'det', 'pron'] : ['det', 'pron', 'num', 'adj'];
  for (const r of R) if (P.includes(r.pos)) out.push(...r.feats.map(f => f.includes(':') ? f.split(':')[1] : f).filter(f => CG.test(f) && !(r.pos === 'adj' && f[0] === 's')));
  return uniq(out);
}
export const bare = t => t.tag === 'NUM' || t.tag === 'PROPN' || t.tag === 'ADJ';
const PC = {}; const pc = (c, s) => s.split(' ').forEach(w => { PC[w] = c; });
pc('al', 'в во на'); pc('la', 'о об обо'); pc('l', 'при'); pc('dal', 'по'); pc('d', 'к ко благодаря вопреки согласно навстречу'); pc('gia', 'с со'); pc('g', 'из изо у от ото до без безо для около после из-за из-под против кроме среди вокруг вместо мимо возле вдоль внутри вне ради помимо насчет относительно ввиду напротив накануне путем посредством'); pc('ai', 'за под подо'); pc('i', 'над надо перед передо между'); pc('a', 'через про сквозь несмотря спустя включая');
export const prepCases = l => PC[l] || '';
export function repair(T) { T.forEach(t => { const h = T[t.head]; if (h && /^aux/.test(h.rel) && h.head >= 0 && T[h.head] !== t && /^(nsubj|obj|iobj|obl|advmod|mark|punct)/.test(t.rel)) t.head = h.head; }); }
