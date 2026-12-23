// Builds data/dict.txt, forms.txt, infl.txt and top.txt.
// usage: node tools/build-dict.mjs <kaikki jsonl.gz> <FrequencyWords full.txt> <treebank.conllu>...
import fs from 'node:fs'; import zlib from 'node:zlib'; import readline from 'node:readline';
import * as L from '../js/lang.js'; import { Lexicon } from '../js/nlp.js';
const [kaikki, freqFile, ...banks] = process.argv.slice(2), ru = L.code === 'ru';
const cut = (s, n) => s.length <= n ? s : s.slice(0, s.lastIndexOf(' ', n)) + '…', clean = s => s.replace(/[\t\n\r]+/g, ' ').trim();
const plain = s => s.replace(/[\u0300\u0301]/g, ''), VOW = /[аеёиоуыэюя]/gi;
const stressed = s => !ru ? s : (s.match(VOW) || []).length < 2 || /ё/i.test(s) ? plain(s) : s.replace(/\u0300/g, ''); // one-syllable words and ё need no mark
const OKWORD = ru ? /^[а-яё\u0301\u0300\- ]+$/i : /^[a-zà-ÿœßẞäöüčšž'\- ]+$/i;
const SKIP = new Set(['character', 'symbol', 'suffix', 'prefix', 'interfix', 'infix', 'punct', 'circumfix', 'combining_form', 'circumpos']);
const POSMAP = { article: 'det', prep_phrase: 'phrase', particle: 'adv', proverb: 'phrase', contraction: 'contr', postp: 'prep' };
const KEEPTAG = new Set(['transitive', 'intransitive', 'reflexive', 'informal', 'colloquial', 'slang', 'vulgar', 'formal', 'literary', 'dated', 'obsolete', 'archaic', 'figuratively', 'impersonal', 'Austria', 'Switzerland', 'regional', 'rare', 'derogatory', 'in-plural', 'usually', 'broadly', 'historical', 'humorous', 'offensive', 'auxiliary', 'poetic']);
const PERS = { 'first-person': 1, 'second-person': 2, 'third-person': 3 }, CASE = { nominative: 'n', genitive: 'g', dative: 'd', accusative: 'a', instrumental: 'i', prepositional: 'l' }, GN = { masculine: 'm', feminine: 'f', neuter: 'n' };
const dict = new Map(), forms = new Map(), infl = new Map();
const addForm = (f, lemma, p, feat) => { f = L.key(f); if (!f) return; let m = forms.get(f); if (!m) forms.set(f, m = new Map()); const k = lemma + '|' + p; if (!m.has(k)) m.set(k, new Set()); if (feat) m.get(k).add(feat); };
const caseSlots = t => { const c = Object.keys(CASE).filter(x => t.has(x)).map(x => CASE[x]), g = t.has('plural') ? ['p'] : Object.keys(GN).filter(x => t.has(x)).map(x => GN[x]); return c.flatMap(x => (g.length ? g : ['s']).map(y => x + y)); };
function verbSlot(t) {
  const n = Object.keys(PERS).find(x => t.has(x)), i = n ? PERS[n] + (t.has('plural') ? 3 : 0) : 0;
  if (t.has('multiword-construction')) return null;
  if (!ru) { if (t.has('infinitive-zu')) return 'Z'; if (t.has('participle')) return t.has('present') ? 'G' : t.has('past') ? 'K' : null; if (!i) return null; if (t.has('imperative')) return 'M' + i;
    return (t.has('subjunctive-i') ? 'J' : t.has('subjunctive-ii') ? 'V' : t.has('preterite') ? 'T' : t.has('present') ? 'P' : '?') + i; }
  if (t.has('adverbial')) return t.has('present') ? 'G1' : 'G2';
  if (t.has('participle')) { if (t.has('short-form')) return null; return t.has('active') ? (t.has('present') ? 'QA' : 'QB') : t.has('passive') ? (t.has('present') ? 'QC' : 'QD') : null; }
  if (t.has('imperative')) return t.has('plural') ? 'M5' : 'M2'; if (t.has('past')) return 'T' + (t.has('plural') ? 'p' : GN[Object.keys(GN).find(g => t.has(g))] || 'm'); return i ? 'P' + i : null;
}
const putInfl = (k, meta, t) => { if (!infl.has(k)) infl.set(k, { meta, t }); };
const push = (t, s, f) => { (t[s] ||= []); if (!t[s].includes(f) && t[s].length < 2) t[s].push(f); };
// words made from another word are words of their own, not forms of it: Lehrer from lehren, учиться from учить
const DERIVED = /^(endearing |rare |colloquial |female )?(gerund|diminutive|agent noun|verbal noun|causative|passive|reflexive|mediopassive|augmentative|iterative|feminine|endearing form|singulative|possessive|relative adjectival|(im)?perfective( form)?|form) of /i;
const short = g => g.replace(/\s*\([^)]*\)/g, '').split(/[;:]/)[0].split(',').slice(0, 2).join(',').trim();
const pending = []; // entries that only say "form of ...": pronouns and determiners join their base word later

for await (const line of readline.createInterface({ input: fs.createReadStream(kaikki).pipe(zlib.createGunzip()) })) {
  const e = JSON.parse(line); if (SKIP.has(e.pos) || !OKWORD.test(e.word) || e.word.length > 45) continue; let w = plain(e.word).replace(/’/g, "'"), p = POSMAP[e.pos] || e.pos; if (!ru && p === 'contr') p = 'contr';
  const senses = []; let formOf = 0;
  for (const s of e.senses || []) {
    const g = s.glosses || s.raw_glosses; if (!g?.length || (s.tags || []).includes('misspelling')) continue; const fo = s.form_of && !DERIVED.test(g[0]) && !(p === 'noun' && /equivalent of/.test(g[0])) || /^(inflection|nominative|genitive|dative|accusative|instrumental|prepositional|plural|singular|strong|weak|comparative|superlative|(first|second|third)[-/]|(masculine|feminine|neuter)[/ ].*(singular|plural)|short|past|present|alternative (form|spelling|letter)|obsolete (form|spelling))\b.* of /.test(g[0]);
    if (fo) { formOf++; if (['noun', 'adj', 'verb', 'name'].includes(p)) continue; const t = new Set(s.tags); for (const b of s.form_of || []) pending.push([w, plain(b.word), p, caseSlots(t), e]); if (['pron', 'det', 'num'].includes(p) && s.form_of) continue; }
    let gl = clean(g.length > 1 && /^\[|:$/.test(g[0]) ? g[g.length - 1] : g[g.length - 1]).replace(/^\[(with [^\]]+)\]\s*/, '($1) '); if (/^\(with [^)]*\)\s*$/.test(gl)) continue; if (DERIVED.test(gl)) { const m = gl.match(/^.*? of ([^\s(:;,]+)(?:\s*\([^)]*\))*\)*\s*(?:[:;,]\s*(.+))?$/); if (m) gl = m[2] && /[a-z]{2}/i.test(m[2]) ? m[2] : gl.match(/^.*? of /)[0] + plain(m[1]); } gl = cut(gl, 170); if (senses.some(x => x[0] === gl)) continue;
    const low = (s.tags || []).some(t => ['obsolete', 'archaic', 'dated', 'rare', 'historical', 'vulgar', 'poetic'].includes(t)), ex = (s.examples || []).filter(x => x.type !== 'quotation' && !x.ref && x.text && (x.english || x.translation) && x.text.length < 110)[0];
    senses.push([gl, (s.tags || []).filter(t => KEEPTAG.has(t)).slice(0, 4).join(', '), ex ? clean(ex.text) : '', ex ? clean(ex.english || ex.translation) : '', low]);
  }
  const F = (e.forms || []).filter(f => f.tags && f.form && f.form !== '-' && OKWORD.test(f.form.replace(/[²³¹]/g, '').trim()) && !f.tags.some(t => ['dated', 'archaic', 'obsolete', 'romanization', 'table-tags', 'inflection-template', 'class', 'alternative'].includes(t))).map(f => ({ ...f, form: stressed(f.form.replace(/[²³¹]/g, '').replace(/’/g, "'").trim()), T: new Set(f.tags) })), D = F.filter(f => /declension|conjugation|inflection/.test(f.source || ''));
  if (!senses.length) continue; if (/ /.test(w) && p !== 'phrase') p = p === 'verb' || p === 'name' || p === 'noun' ? p : p;
  const o = { p, s: senses.sort((a, b) => a[4] - b[4]) }, can = F.find(f => f.T.has('canonical'));
  if (ru) { const h = stressed((can?.form || '').trim()); if (h && plain(h) === w && h !== w) o.h = h; else if (h && L.key(h) === L.key(w) && h !== w) o.h = h; }
  const ipa = (e.sounds || []).find(s => s.ipa && !(s.tags || []).some(t => /Austria|Swi|Bavar|dated|archaic|colloq/.test(t)) && !s.note)?.ipa; if (ipa) o.i = ipa;
  if (p === 'noun' || p === 'name') {
    const h = (e.head_templates || []).map(x => x.expansion).join(' '), after = h.slice(ru ? 0 : w.length), m = ru ? h.match(/\)\s*(m|f|n)\b(?: or (m|f|n)\b)?|\)\s*(?:anim |inan )?(pl)\b/) : after.match(/^\s*(m|f|n)\b(?: or (m|f|n)\b)?|^\s*(pl)\b/);
    if (m) o.g = m[3] ? 'p' : m[1] + (m[2] || ''); else if (can) o.g = Object.keys(GN).filter(x => can.T.has(x)).map(x => GN[x]).join(''); else { const s = new Set((e.senses || []).flatMap(s => s.tags || [])); o.g = Object.keys(GN).filter(x => s.has(x)).map(x => GN[x]).join(''); } if (!o.g) delete o.g; if (ru && /\banim\b/.test(h) && !/\binan\b/.test(h)) o.an = 1;
    const t = {}; for (const f of D) for (const s of caseSlots(f.T)) if (/^.[sp]$/.test(s)) { if (/ /.test(f.form) && !/ /.test(w)) continue; push(t, s, f.form); }
    if (!Object.keys(t).length) { for (const c of 'nda') push(t, c + 's', stressed(o.h || w)); if (!/^pl/.test(o.g || '') && p === 'name' && !ru) push(t, 'gs', w + 's'); if (ru) { for (const c of 'gil') push(t, c + 's', o.h || w); if (p === 'noun') for (const c of 'ngdail') push(t, c + 'p', o.h || w); } }
    if (!/ /.test(w)) { putInfl(w + '|' + p, '', t); for (const s in t) for (const f of t[s]) addForm(f, w, p, s); }
    const x = F.find(f => !f.source && (f.T.has('feminine') || f.T.has('masculine')) && !f.T.has('canonical') && !f.T.has('diminutive') && !f.T.has('plural')); if (x) o.f = { [x.T.has('feminine') ? 'fs' : 'ms']: x.form };
  }
  if (p === 'verb' && !/ /.test(w)) {
    const t = {}, meta = []; if (ru) { const c = (e.head_templates || []).map(x => x.expansion).join(' '); o.a = /\bimpf\b.*\bor pf\b|\bpf or impf\b|\bimpf or pf\b/.test(c) ? 'ip' : /\)\s*pf\b/.test(c) ? 'p' : /\)\s*impf\b/.test(c) ? 'i' : ''; if (!o.a) delete o.a;
      const pr = [...new Set(F.filter(f => !f.source && !f.T.has('canonical') && (f.T.has('perfective') || f.T.has('imperfective'))).map(f => f.form))].slice(0, 4); if (pr.length) o.pr = pr; }
    for (const f of D) { const s = verbSlot(f.T); if (!s || /\?/.test(s)) continue; if (f.T.has('infinitive') && s !== 'Z') continue; const sub = f.T.has('subordinate-clause'); if (sub) { if (!/ /.test(f.form)) addForm(f.form, w, p, s); continue; } if (ru && / /.test(f.form)) continue; push(t, s, f.form); if (!/ /.test(f.form)) addForm(f.form, w, p, s); }
    if (!ru) { const a = [...new Set(F.filter(f => f.T.has('auxiliary')).map(f => f.form))]; meta.push(a.includes('sein') ? (a.includes('haben') ? 'hs' : 's') : 'h'); } else { meta.push(o.a || ''); 
      if (t.QD) { const z = t.QD[0], y = plain(z); if (/(нный|тый)$/.test(y)) { const st = y.endsWith('нный') ? z.replace(/ный$/, '') : z.replace(/ый$/, ''); const fin = F.filter(f => f.T.has('short-form') && f.T.has('participle')); if (!fin.length) { for (const [s, x] of [['Sm', ''], ['Sf', 'а'], ['Sn', 'о'], ['Sp', 'ы']]) { t[s] = [st + x]; addForm(st + x, w, p, s); } } } } }
    if (Object.keys(t).length > 4) putInfl(w + '|verb', meta.join(''), t);
  }
  if (p === 'adj' && !/ /.test(w)) {
    const t = {}; if (!ru) { const c = F.find(f => f.T.has('comparative') && !f.source)?.form, s = F.find(f => f.T.has('superlative') && !f.source)?.form?.replace(/^am /, '').replace(/en$/, ''), b = D.find(f => f.T.has('strong') && f.T.has('feminine') && f.T.has('nominative') && !f.T.has('comparative') && !f.T.has('superlative'))?.form?.replace(/e$/, '');
        if (b && b !== w) { t.b = [b]; addForm(b, w, p, 'b'); } if (c && !/ /.test(c)) { t.c = [c]; addForm(c, w, p, 'c'); } if (s && !/ /.test(s)) { t.s = [s]; addForm(s, w, p, 's'); } }
    else { for (const f of D) if (f.T.has('short-form')) { const s = 's' + (f.T.has('plural') ? 'p' : GN[Object.keys(GN).find(g => f.T.has(g))] || 'm'); push(t, s, f.form); addForm(f.form, w, p, s); } else for (const s of caseSlots(f.T)) if (!/s$/.test(s)) (e.odd ||= []).push([f.form, s === 'am' && f.T.has('inanimate') ? 'am' : s]);
      for (const f of F) if (f.T.has('comparative') && !f.source && /(ее|е|ей|ше)$/.test(plain(f.form)) && !/ /.test(f.form)) { push(t, 'c', f.form); addForm(f.form, w, p, 'c'); } }
    if (Object.keys(t).length) putInfl(w + '|adj', '', t); if (e.odd) o.odd = e.odd;
  }
  if (['det', 'pron', 'num'].includes(p) && !/ /.test(w) || ru && p === 'adv' && D.length > 10 && /^(весь|такой|какой)$/.test(w)) { if (ru) { const real = p; if (p === 'adv') p = 'det'; const t = {}, own = plain(D.find(f => f.T.has('nominative'))?.form || w); if (own === w || p !== 'pron') for (const f of D) { if (/personal/.test([...f.T].join())) continue; for (const s of caseSlots(f.T)) { push(t, s, f.form); addForm(f.form, w, p, s); } } if (Object.keys(t).length > 6) putInfl(w + '|' + p, '', t); p = real; } }
  if (e.etymology_text) { const t = clean(e.etymology_text.split('\n').filter(x => !/^Etymology tree/.test(x)).pop() || ''); if (t) o.e = cut(t, 160); }
  const syn = [...new Set([...(e.synonyms || []), ...(e.senses || []).flatMap(s => s.synonyms || [])].map(x => plain(x.word || '')).filter(x => x && OKWORD.test(x) && x !== w))].slice(0, 5); if (syn.length) o.y = syn;
  if (!dict.has(w)) dict.set(w, []); const list = dict.get(w), same = list.find(x => x.p === p && x.g === o.g);
  if (same) { for (const s of o.s) if (same.s.length < 9 && !same.s.some(x => x[0] === s[0])) same.s.push(s); same.odd ||= o.odd; } else list.push(o);
}
for (const l of dict.values()) for (const e of l) for (const x of e.s) { const m = DERIVED.test(x[0]) && x[0].match(/^(.*? of )(\S+)$/), b = m && dict.get(m[2])?.find(y => !DERIVED.test(y.s[0][0])); if (b) x[0] = `${x[0]}: ${short(b.s[0][0])}`; }
// е typed for ё: the entry under ё has everything, so the pointer entry goes
if (ru) for (const [w, l] of dict) { for (const e of l) { const n = e.s.filter(x => !/^alternative spelling of [^ ]*ё/.test(x[0])); if (n.length !== e.s.length) e.s = n; } const k = l.filter(e => e.s.length); if (!k.length) dict.delete(w); else dict.set(w, k); }
for (const [w, b, p, slots, e] of pending) { if (!dict.has(b)) { if (!dict.has(w)) { const g = e.senses.map(s => s.glosses?.[0]).filter(Boolean); dict.set(w, [{ p, s: [[cut(clean(g[0]), 170), '', '', '']] }]); } continue; } for (const s of slots.length ? slots : ['']) addForm(w, b, dict.get(b).some(x => x.p === p) ? p : dict.get(b)[0].p, s); }
if (!ru) for (const w of Object.keys(L.DETS)) if (!forms.has(w) && !dict.has(w)) { const m = w.match(/^(.{3,}?)(e|em|en|er|es)$/), l = m && [m[1], m[1] + 'e'].find(x => dict.has(x)); if (l) addForm(w, l, dict.get(l)[0].p, ''); }
if (ru) infl.set('быть|verb', { meta: 'i', t: Object.fromEntries('P1 бу́ду P2 бу́дешь P3 бу́дет P4 бу́дем P5 бу́дете P6 бу́дут Tm был Tf была́ Tn бы́ло Tp бы́ли M2 будь M5 бу́дьте QB бы́вший G1 бу́дучи'.match(/\S+ \S+/g).map(x => x.split(' ')).map(([k, v]) => [k, [v]])) });
if (ru) for (const [w, s] of Object.entries({ меня: 'я:gs,as', мне: 'я:ds,ls', мной: 'я:is', мною: 'я:is', тебя: 'ты:gs,as', тебе: 'ты:ds,ls', тобой: 'ты:is', его: 'он:gm,am,gn,an', него: 'он:gm,am,gn,an', ему: 'он:dm,dn', нему: 'он:dm,dn', им: 'он:im,in;они:dp', ним: 'он:im,in;они:dp', нем: 'он:lm,ln', ее: 'она:gf,af', нее: 'она:gf,af', ей: 'она:df,if', ней: 'она:df,if,lf', ею: 'она:if', нею: 'она:if', нас: 'мы:gp,ap,lp', нам: 'мы:dp', нами: 'мы:ip', вас: 'вы:gp,ap,lp', вам: 'вы:dp', вами: 'вы:ip', их: 'они:gp,ap', них: 'они:gp,ap,lp', ими: 'они:ip', ними: 'они:ip', себя: 'себя:gs,as', себе: 'себя:ds,ls', собой: 'себя:is', собою: 'себя:is', кого: 'кто:gs,as', кому: 'кто:ds', кем: 'кто:is', ком: 'кто:ls', чего: 'что:gs', чему: 'что:ds', чем: 'что:is', чем_: '', я: 'я:ns', ты: 'ты:ns', он: 'он:nm', она: 'она:nf', оно: 'оно:nn', мы: 'мы:np', вы: 'вы:np', они: 'они:np', кто: 'кто:ns', что: 'что:ns,as' })) if (s) { const m = forms.get(w); if (m) for (const k of [...m.keys()]) if (k.endsWith('|pron') || k.endsWith('|det') && !/^(его|ее|их)\|/.test(k)) m.delete(k); for (const x of s.split(';')) { const [b, f] = x.split(':'); for (const y of f.split(',')) addForm(w, b, 'pron', y); } }

// ---- how common is each word: subtitles (spoken) and the treebank (written), shared out between possible base words
const mk = m => [...m].map(([f, x]) => f + '\t' + [...x].map(([k, s]) => k + '|' + [...s].join(',')).join(';')).join('\n') + '\n', cmp = (a, b) => a < b ? -1 : a > b ? 1 : 0, sorted = m => [...m].sort((a, b) => cmp(a[0], b[0]));
const dictText = strip => sorted(dict).map(([w, l]) => w + '\t' + JSON.stringify(strip ? l.map(e => ({ p: e.p, g: e.g })) : l)).join('\n') + '\n';
let lex = new Lexicon(dictText(1), mk(sorted(forms)), '');
if (ru) { for (const [w, l] of dict) if (L.key(w) !== w && l.some(e => e.p === 'adj')) addForm(w, w, 'adj', 'nm'); lex = new Lexicon(dictText(1), mk(sorted(forms)), '');
  let n = 0; const odd = []; for (const [w, l] of dict) for (const e of l) { if (e.odd) for (const [f, s] of e.odd) if (!lex.strip && !L.strip(plain(f), lex).some(r => r.lemma === w && r.feats.includes(s)) && !(plain(f) === w)) { addForm(f, w, 'adj', s); if (n++ % 400 === 0) odd.push(w + ':' + f + ':' + s); } delete e.odd; } console.log('irregular adjective forms', n, odd.slice(0, 40).join(' ')); }
if (ru) for (const [w, l] of dict) if (L.key(w) !== w) for (const e of l) if (!['noun', 'name', 'adj'].includes(e.p)) addForm(w, w, e.p, e.p === 'verb' ? 'N' : '');
lex = new Lexicon(dictText(1), mk(sorted(forms)), '');
const UP = { noun: 'NOUN', name: 'PROPN', verb: 'VERB', adj: 'ADJ', adv: 'ADV', det: 'DET', pron: 'PRON', prep: 'ADP', num: 'NUM', intj: 'INTJ', conj: 'CONJ', contr: 'CONTR' }, tb = new Map(), tbf = new Map(); let tbN = 0;
for (const b of banks) for (const l of fs.readFileSync(b, 'utf8').split('\n')) { const c = l.split('\t'); if (c.length < 8 || !/^\d+$/.test(c[0]) || c[3] === 'PUNCT') continue; const f = L.key(c[1].toLowerCase()), u = c[3].replace('AUX', 'VERB').replace(/^[CS]CONJ/, 'CONJ').replace('PART', 'ADV'); tb.set(f + '|' + u, (tb.get(f + '|' + u) || 0) + 1); if (b === banks[0]) { tbf.set(f, (tbf.get(f) || 0) + 1); tbN++; } } // word counts use the first treebank only: the others lean towards one subject
const seenAs = (f, p) => (['det', 'pron'].includes(p) ? ['DET', 'PRON'] : [UP[p]]).reduce((s, u) => s + (tb.get(f + '|' + u) || 0), 0);
const sub = new Map(); let subN = 0; for (const l of fs.readFileSync(freqFile, 'utf8').split('\n')) { const i = l.lastIndexOf(' '), n = +l.slice(i + 1); if (!n) continue; const f = L.key(l.slice(0, i).toLowerCase()); sub.set(f, (sub.get(f) || 0) + n); subN += n; }
const pm = new Map(); for (const [f, n] of sub) if (n > 2) pm.set(f, .75e6 * n / subN); for (const [f, n] of tbf) pm.set(f, (pm.get(f) || 0) + .25e6 * n / tbN);
const total = new Map(), amb = [];
for (const [f, x] of pm) { const seen = new Set(), rs = [...lex.readings(f), ...(ru ? [] : lex.readings(f[0].toUpperCase() + f.slice(1)))].filter(r => r.pos !== 'phrase' && !seen.has(r.lemma + '|' + r.pos) && seen.add(r.lemma + '|' + r.pos)); if (!rs.length) continue; if (rs.length === 1) total.set(rs[0].lemma + '|' + rs[0].pos, (total.get(rs[0].lemma + '|' + rs[0].pos) || 0) + x); else amb.push([f, x, rs]); }
const base = new Map(total); for (const [f, x, rs] of amb) { const pos = new Set(rs.map(r => r.pos)), ws = rs.map(r => { const n = rs.filter(y => y.pos === r.pos).length, t = [...pos].reduce((s, p) => s + seenAs(f, p), 0); return ((seenAs(f, r.pos) + .05) / (t + .2)) * (Math.sqrt((base.get(r.lemma + '|' + r.pos) || 0) + .2) + (r.lemma.toLowerCase() === f ? 1 : 0)) / Math.sqrt(n); }), s = ws.reduce((a, b) => a + b); rs.forEach((r, i) => { const k = r.lemma + '|' + r.pos; total.set(k, (total.get(k) || 0) + x * ws[i] / s); }); }
const ranks = new Map([...total].filter(([k]) => !k.endsWith('|name')).sort((a, b) => b[1] - a[1]).map(([k], i) => [k, i + 1]));
for (const [w, l] of dict) for (const e of l) { const r = ranks.get(w + '|' + e.p); if (r) e.r = r; e.b = !r ? 6 : r <= 1000 ? 1 : r <= 2500 ? 2 : r <= 5000 ? 3 : r <= 10000 ? 4 : r <= 40000 ? 5 : 6; const rich = e.b <= 4; e.s = e.s.slice(0, e.b <= 2 ? 7 : rich ? 5 : 3).map(s => { const x = s.slice(0, rich ? 4 : 2); while (x.length > 1 && !x[x.length - 1]) x.pop(); return x; }); if (!rich) { delete e.e; delete e.y; } if (e.b > 5) delete e.i; }
// forms that point to nothing we can show, and forms of very rare words nobody uses, are dropped
for (const [f, m] of forms) { for (const k of [...m.keys()]) if (!dict.has(k.slice(0, k.lastIndexOf('|')))) m.delete(k); if (!m.size) forms.delete(f); }
const write = (n, s) => { fs.writeFileSync('data/' + n, s); console.log(n, s.split('\n').length - 1, (Buffer.byteLength(s) / 1e6).toFixed(1) + 'M', 'gz', (zlib.gzipSync(s).length / 1e6).toFixed(2) + 'M'); };
for (const l of dict.values()) l.sort((a, b) => a.b - b.b || (a.r || 1e9) - (b.r || 1e9)); write('dict.txt', dictText()); write('forms.txt', mk(sorted(forms)));
write('infl.txt', sorted(infl).filter(([k]) => dict.has(k.slice(0, k.lastIndexOf('|')))).map(([k, { meta, t }]) => { const S = L.SLOTS[k.slice(k.lastIndexOf('|') + 1)] || L.SLOTS.det, all = S.map(s => t[s] || []), nz = all.flat(); if (!nz.length) return null; let st = nz[0]; for (const x of nz) while (!x.startsWith(st)) st = st.slice(0, -1); return `${k}\t${meta}\t${st}\t${all.map(a => a.length ? a.map(x => x.slice(st.length)).join('/') : '*').join(',')}`; }).filter(Boolean).join('\n') + '\n');
// the 5,000 most common base words, most common first. A line is the word, then forms the app may file separately that count as the same word.
const SAME = Object.fromEntries((ru ? 'он его него ему нему им ним|она её неё ей ней|они их них|я меня мне мной|ты тебя тебе|мы нас нам|вы вас вам|весь вся всё все|этот эта это эти|тот та то те|один одна одно одни|мой моя моё мои' : 'der die das den dem des|ein eine einen einem einer eines|kein keine keinen|ich mich mir|du dich dir|er ihn ihm|sie ihnen|wir uns|mein meine|dein deine|sein seine|ihr ihre|unser unsere|dieser diese dieses|jeder jede jedes|welcher welche welches|alle alles all|viele viel').split('|').flatMap(g => { const [b, ...x] = g.split(' '); return x.map(y => [y, b]); }));
const tot = new Map(); for (const [k, f] of total) { const [w, p] = k.split('|'); if (p === 'name' || p === 'phrase' || !dict.has(w)) continue; if (dict.get(w).every(e => e.p === 'name')) continue; let l = SAME[w] || w; const lo = w.toLowerCase(); if (!ru && lo !== w && w !== 'Sie' && dict.has(lo) && 2 * seenAs(lo, 'noun') < Object.values(UP).reduce((s, u) => s + (tb.get(lo + '|' + u) || 0), 1)) l = SAME[lo] || lo; tot.set(l, (tot.get(l) || 0) + f); }
write('top.txt', [...tot].filter(([w]) => dict.has(w) && (w.length > 1 || ru && /[ияваоуксж]/.test(w))).sort((a, b) => b[1] - a[1]).slice(0, 5000).map(([w]) => [w, ...Object.keys(SAME).filter(x => SAME[x] === w)].join('\t')).join('\n') + '\n');
