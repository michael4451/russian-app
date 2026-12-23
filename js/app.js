import { Lexicon, tokenize, sentences, analyse, loadModel } from './nlp.js';
import { describe, resolveAll, gloss, POSNAME, POS } from './grammar.js';
import { tables, front, stripArticle, facts, show, hint } from './notes.js';
import { APP } from './config.js';
import { LESSONS, STORIES } from './lessons.js';
import { S, load, save, restore, studied, streak, addCard, gradeCard, nextIvl, due, hook } from './store.js';
import { setTop, vocab, snap, progressPage, levelCard, nextWords, drawHistory } from './progress.js';

const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)], main = $('#main'), panel = $('#panel');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 2600); };
const norm = s => s.toLowerCase().replace(/\u0301/g, '').replace(/[’‘]/g, "'").replace(/[.!?…,;:«»„“”"–—]/g, ' ').replace(/\s+/g, ' ').trim();
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

// ---------- offline data ----------
let lex, model, news = { items: [] };
const swReady = 'serviceWorker' in navigator ? navigator.serviceWorker.register('sw.js').then(() => Promise.race([navigator.serviceWorker.ready, new Promise(r => setTimeout(r, 60000))])).catch(() => {}) : Promise.resolve();
async function getFile(f, type) { for (let k = 0; ; k++) try { const r = await fetch('data/' + f); if (!r.ok) throw Error(f + ' ' + r.status); return await r[type](); } catch (e) { if (k > 1) throw e; await new Promise(r => setTimeout(r, 800 * (k + 1))); } }
const lexReady = swReady.then(() => Promise.all([getFile('dict.txt', 'text'), getFile('forms.txt', 'text'), getFile('infl.txt', 'text'), getFile('model.bin', 'arrayBuffer')])).then(([d, f, v, m]) => { lex = new Lexicon(d, f, v); model = loadModel(m); });
const newsReady = getFile('news.json', 'json').then(n => { news = n; }).catch(() => {});
const topReady = getFile('top.txt', 'text').then(setTop); hook.snap = snap;
lexReady.catch(() => toast('The dictionary couldn’t be downloaded. Connect to the internet and reload.'));

// ---------- refresh ----------
// A new version installs in the background; this page keeps running the old code until it reloads.
const refreshBtn = $('#refresh'), label = t => { $('span', refreshBtn).textContent = t; };
let stale = false, hadSw = !!navigator.serviceWorker?.controller;
navigator.serviceWorker?.addEventListener('controllerchange', () => { if (hadSw) { stale = true; if (!refreshBtn.disabled) { label('Update ready'); refreshBtn.classList.add('ready'); } } hadSw = true; });
const reloadNew = () => { try { sessionStorage.setItem(APP.id + '-updated', '1'); } catch {} location.reload(); };
async function refreshApp() {
  if (stale) return reloadNew();
  refreshBtn.disabled = true; label('Checking…');
  try {
    const reg = await navigator.serviceWorker?.getRegistration(); if (reg) await reg.update(); else if (!navigator.onLine) throw Error('offline');
    const w = reg?.installing || reg?.waiting;
    if (w && hadSw) { label('Updating…'); await new Promise((ok, no) => { const f = () => w.state === 'activated' ? ok() : w.state === 'redundant' && no(Error('install failed')); w.addEventListener('statechange', f); f(); }); return reloadNew(); }
    if (stale) return reloadNew();
    const seen = new Set(news.items.map(a => a.id)); news = { ...await getFile('news.json', 'json'), loaded: 1 };
    const n = news.items.filter(a => !seen.has(a.id)).length; if (route[0] === 'read') go(true);
    toast(n ? `${n} new article${n > 1 ? 's' : ''} in Read` : 'You have the latest version and articles.');
  } catch (e) { console.warn(e); toast(navigator.onLine && e.message === 'install failed' ? 'The update didn’t finish downloading. Try again.' : 'Couldn’t check for updates. Connect to the internet and try again.'); }
  refreshBtn.disabled = false; label(stale ? 'Update ready' : 'Refresh');
}

// ---------- speech ----------
let voice = null; const pick = () => { const v = speechSynthesis.getVoices().filter(v => v.lang.toLowerCase().startsWith(APP.code)); voice = v.find(x => x.localService && x.lang.replace('_', '-').toLowerCase() === APP.bcp.toLowerCase()) || v.find(x => x.lang.replace('_', '-').toLowerCase() === APP.bcp.toLowerCase()) || v[0] || null; };
if ('speechSynthesis' in window) { pick(); speechSynthesis.addEventListener?.('voiceschanged', pick); }
function say(t, slow) { if (!('speechSynthesis' in window)) return toast('This browser has no speech output.'); speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t.replace(/\u0301/g, '')); u.lang = APP.bcp; if (voice) u.voice = voice; else if (speechSynthesis.getVoices().length) toast('No ' + APP.lang + ' voice on this device. Add one in your system’s language settings.'); u.rate = slow ? .6 : S.set.rate; speechSynthesis.speak(u); }
const SPK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.5 4.5 0 0 0 14 8v8a4.5 4.5 0 0 0 2.500-4zM14 3.200v2.100a7 7 0 0 1 0 13.400v2.100a9 9 0 0 0 0-17.600z"/></svg>';
const sayBtn = t => `<button class="say" data-say="${esc(t)}" aria-label="Listen">${SPK}</button>`;

// ---------- tappable text ----------
let TX = [];
const fr = t => { TX.push({ t }); return `<span class="fr" lang="${APP.code}" data-tx="${TX.length - 1}">${esc(t)}</span>`; };
function parseTx(x) { if (!x.s) { x.s = sentences(tokenize(x.t, lex), x.t); for (const T of x.s) { analyse(T, lex, model); resolveAll(T, lex); } } return x.s; }
// the word as shown: with its stress mark where the language needs one
const shown = t => APP.stress ? (S.set.stress && t.w ? show(t, lex) : t.t.replace(/\u0301/g, '')) : t.t;
const accs = new Map(), acc = s => { if (!APP.stress || !lex || !/[а-яё]/i.test(s)) return s; const k = s + S.set.stress; if (accs.has(k)) return accs.get(k); const x = { t: s }; let h = '', p = 0; for (const T of parseTx(x)) for (const t of T) { h += s.slice(p, t.i) + shown(t); p = t.i + t.t.length; } h += s.slice(p); accs.set(k, h); return h; };
const gen = t => t.res?.pos !== 'noun' ? '' : /[mfn]/.test(t.m?.[1] || '') ? t.m[1] : t.res.g?.length === 1 && t.res.g !== 'p' ? t.res.g : t.res.g?.[0] || '';
const cls = t => /^(NOUN|PROPN)/.test(t.tag) ? 'n' : /^(VERB|AUX)/.test(t.tag) ? 'v' : /^(ADJ|ADV)/.test(t.tag) ? 'a' : 'f';
const cardOf = r => S.cards[r.lemma + '|' + r.pos], isKnown = r => S.known[r.lemma];
const status = t => { const r = t.res; if (!r || r.none || t.tag === 'PROPN') return ''; return cardOf(r) ? 'lrn' : isKnown(r) ? '' : 'new'; };
function paint(root = main) { if (!lex) return; for (const el of $$('[data-tx]', root)) { if (el.dataset.ok) continue; const id = +el.dataset.tx, x = TX[id]; let h = '', p = 0;
    parseTx(x).forEach((T, si) => T.forEach((t, k) => { h += esc(x.t.slice(p, t.i)); p = t.i + t.t.length; h += t.w ? `<span class="w c-${cls(t)} ${gen(t) ? 'g-' + gen(t) : ''} ${status(t)}" data-k="${id}:${si}:${k}">${esc(shown(t))}</span>` : esc(t.t); }));
    el.innerHTML = h + esc(x.t.slice(p)); el.dataset.ok = 1; } }
function restatus() { for (const w of $$('.w')) { const [a, b, c] = w.dataset.k.split(':').map(Number), t = TX[a]?.s?.[b]?.[c]; if (t) { w.classList.remove('new', 'lrn'); const s = status(t); if (s) w.classList.add(s); } } }

// ---------- word panel ----------
let cur = null;
const senses = e => `<ol class="sense">${e.s.map(([g, tg, q, en]) => `<li>${esc(g)}${tg ? ` <span class="muted small">(${esc(tg)})</span>` : ''}${q ? `<span class="q" lang="${APP.code}">${esc(q)}</span><span class="en muted">${esc(en)}</span>` : ''}</li>`).join('')}</ol>`;
const BAND = ['', 'among the 1,000 most common words', 'among the 2,500 most common words', 'among the 5,000 most common words', 'fairly rare', 'rare', 'very rare or specialised'];
function entryHtml(e) { const f = facts(e); return senses(e) + (f.length ? `<p class="small">${esc(f.join(' · '))}</p>` : ''); }
// conjugation, declension or ending tables; k picks one when there are several
function tablesHtml(lemma, pos, form, e, k) {
  const c = tables(lemma, pos, lex, form, e); if (!c || !c.list.length) return ''; const x = c.list.find(y => y.k === (k || c.on)) || c.list[0], N = lang => ` lang="${lang}"`;
  return `<div class="tbl" data-l="${esc(lemma)}" data-p="${pos}" data-f="${esc(form || '')}"><h3>${c.title} of <i lang="${APP.code}">${esc(APP.stress && S.set.stress && e?.h || lemma)}</i></h3>
  ${c.list.length > 1 ? `<div class="row"><select aria-label="${pos === 'verb' ? 'Tense' : 'Table'}">${c.list.map(y => `<option value="${y.k}" ${y === x ? 'selected' : ''}>${esc(y.name)}${y.native ? ` (${esc(y.native)})` : ''}</option>`).join('')}</select></div>` : ''}
  ${x.use ? `<p class="small muted">${esc(x.use)}</p>` : ''}${x.rows ? `<table class="conj">${x.rows.map(r => `<tr class="${r.on ? 'on' : ''}"><td>${esc(r.pr)}</td><td${N(APP.code)}>${esc(r.f)}</td></tr>`).join('')}</table>`
    : `<div class="tw"><table class="decl"><tr>${x.head.map(h => `<th>${esc(h)}</th>`).join('')}</tr>${x.grid.map((g, i) => `<tr>${g.map((v, j) => j ? `<td${N(APP.code)} class="${x.on?.[0] === i && x.on?.[1] === j ? 'on' : ''}">${esc(v)}</td>` : `<th>${esc(v)}</th>`).join('')}</tr>`).join('')}</table></div>`}
  ${c.foot ? `<p class="small">${c.foot}</p>` : ''}</div>`;
}
const srcText = T => { const x = TX[cur.x], a = T[0].i, l = T[T.length - 1]; return x.t.slice(a, l.i + l.t.length); };
function openWord(k) {
  const [a, b, c] = k.split(':').map(Number), T = parseTx(TX[a])[b], d = describe(T, c, lex), r = d.res, t = T[c]; cur = { x: a, s: b, k: c, T, r, d }; mark();
  const e = r.entry, surf = shown(t), dw = r.lemma && !r.none ? front(r.lemma, r.pos, e) : '', id = r.lemma + '|' + r.pos, C = cls(t);
  panel.innerHTML = `<div class="row sp" style="flex-wrap:nowrap;align-items:flex-start"><div><div class="pw" lang="${APP.code}">${esc(surf)}</div>
    <div class="ipa">${dw && norm(dw) !== norm(r.n) ? `from <b lang="${APP.code}">${esc(dw)}</b> ` : ''}${esc(e?.i || '')}${hint ? ` <span title="in Latin letters">${esc(hint(r.n))}</span>` : ''}</div></div><div class="row" style="flex-wrap:nowrap">${sayBtn(r.n)}<button class="x" data-act="close" aria-label="Close">×</button></div></div>
  ${r.none ? '' : `<p style="font-size:1.15rem"><b>${esc(gloss(r, t))}</b></p>`}
  <p class="kind c-${C}">${esc(d.title)}</p><dl class="facts">${d.lines.map(([x, y]) => `<dt>${esc(x)}</dt><dd>${esc(y)}</dd>`).join('')}</dl>
  ${d.notes.map(n => `<p class="note">${esc(n)}</p>`).join('')}
  ${r.none ? `<p class="muted">${t.tag === 'PROPN' ? 'This looks like a name, so it has no dictionary entry.' : 'Not in the offline dictionary. It may be a name, a new word or a typo.'} <a href="https://${APP.code}.wiktionary.org/wiki/${encodeURIComponent(r.n)}" target="_blank" rel="noopener">Look it up on Wiktionary</a></p>` : `
  <div class="row" style="margin:1rem 0"><button class="${S.cards[id] ? '' : 'pri'}" data-act="card">${S.cards[id] ? 'Remove from flashcards' : 'Add to flashcards'}</button><button data-act="known">${isKnown(r) ? 'Mark as not known' : 'I know this'}</button></div>
  <h3>Meaning</h3>${(r.entries || []).slice(0, 3).map(entryHtml).join('')}
  ${e ? `${r.guess ? '<p class="small muted">This word isn’t in the dictionary, so its meaning is worked out from its parts.</p>' : `<p class="small muted">${esc(r.lemma)} is ${BAND[e.b]}.</p>`}` : ''}
  ${tablesHtml(r.lemma, r.pos, d.form, e && r.base ? { ...e, base: r.base } : e)}
  ${e?.y ? `<h3>Similar words</h3><p lang="${APP.code}">${e.y.map(y => `<a href="#/dict/${encodeURIComponent(y)}">${esc(y)}</a>`).join(', ')}</p>` : ''}
  ${e?.e ? `<h3>Origin</h3><p class="small">${esc(e.e)}</p>` : ''}
  ${r.other.length ? `<details><summary>Other things “${esc(r.n)}” can be</summary>${r.other.slice(0, 6).map(o => { const oe = lex.entries(o.base || o.lemma).find(z => z.p === o.pos); return `<p><a lang="${APP.code}" href="#/dict/${encodeURIComponent(o.lemma)}">${esc(o.lemma)}</a> <span class="muted">(${POSNAME[o.pos] || o.pos})</span> ${esc(oe?.s[0][0] || '')}</p>`; }).join('')}</details>` : ''}`}
  <h3>The whole sentence</h3><p lang="${APP.code}" style="font-family:var(--read)">${esc(acc(srcText(T)))}</p><div class="row">${sayBtn(srcText(T))}<button data-act="translate">Translate sentence</button></div><p id="tr"></p>
  <details><summary>Word by word</summary><table class="brk">${T.map((y, i) => y.w ? `<tr><td><button data-word="${a}:${b}:${i}" lang="${APP.code}">${esc(shown(y))}</button></td><td>${esc(gloss(y.res, y))}<span class="muted small" style="display:block">${esc((POS[y.tag.split('_')[0]] || '').split(/[:(]/)[0])}</span></td></tr>` : '').join('')}</table></details>
  <p class="small muted">Word roles are worked out automatically on your device. They are usually right, but long sentences can fool the analyser.</p>`;
  panel.hidden = false; panel.scrollTop = 0; document.body.classList.add('open');
  const el = $(`[data-k="${k}"]`); if (el && innerWidth < 900) { const y = el.getBoundingClientRect(); if (y.bottom > innerHeight * .36) scrollBy({ top: y.top - innerHeight * .2, behavior: 'smooth' }); }
}
function mark() { $$('.w.sel,.w.head').forEach(e => e.classList.remove('sel', 'head')); if (!cur) return; $(`[data-k="${cur.x}:${cur.s}:${cur.k}"]`)?.classList.add('sel'); if (cur.d.head >= 0) $(`[data-k="${cur.x}:${cur.s}:${cur.d.head}"]`)?.classList.add('head'); }
function closePanel() { cur = null; panel.hidden = true; panel.innerHTML = ''; document.body.classList.remove('open'); mark(); }
async function translate(text, out) {
  const link = `<a href="https://www.deepl.com/translator#${APP.code}/en/${encodeURIComponent(text)}" target="_blank" rel="noopener">Open in DeepL</a> (needs internet)`;
  if ('Translator' in self) try { out.textContent = 'Translating on your device…'; const o = { sourceLanguage: APP.code, targetLanguage: 'en' }; if (await Translator.availability(o) !== 'unavailable') { const t = await Translator.create(o); out.textContent = await t.translate(text); return; } } catch (e) { console.warn(e); }
  out.innerHTML = `This browser can’t translate on the device. ${link}`;
}

// ---------- pages ----------
const LV = { A1: 'Beginner', A2: 'Elementary', B1: 'Intermediate' };
const pages = {
  learn() {
    const nx = LESSONS.find(l => !S.lessons[l.id]), n = due().length, st = streak(), dn = Object.keys(S.lessons).length;
    return `<h1>Learn ${APP.lang} from zero</h1><p class="muted">${LESSONS.length} lessons take you from the alphabet to newspaper ${APP.lang}. Then pick an article and tap any word you don’t know.</p>
    ${nx ? `<div class="next"><div><h2>${esc(nx.t)}</h2><p>${esc(nx.s)}</p></div><a class="btn" href="#/lesson/${nx.id}">${dn ? 'Continue' : 'Start here'}</a></div>` : `<div class="next"><div><h2>You finished every lesson</h2><p>Now read something new each day.</p></div><a class="btn" href="#/read">Read the news</a></div>`}
    <div class="stats"><span><b>${dn}/${LESSONS.length}</b>lessons done</span><span><b>${st}</b>day streak</span><span><b>${n}</b>flashcards due</span></div>${n ? '<p><a class="btn" href="#/review">Review flashcards</a></p>' : ''}${levelCard()}
    ${['A1', 'A2', 'B1'].map(lv => `<h2>${LV[lv]} (${lv})</h2><ol class="list">${LESSONS.map((l, i) => l.lv !== lv ? '' : `<li class="${S.lessons[l.id] ? 'done' : ''}"><a class="item" href="#/lesson/${l.id}"><span class="n">${S.lessons[l.id] ? '✓' : i + 1}</span><span><span class="t">${esc(l.t)}</span><span class="d">${esc(l.s)}</span></span></a></li>`).join('')}</ol>`).join('')}`;
  },
  lesson(id) {
    const i = LESSONS.findIndex(l => l.id === id), l = LESSONS[i]; if (!l) return missing();
    const ex = a => `<ul class="ex">${a.map(([f, e]) => `<li>${sayBtn(f)}${fr(f)}<span class="en">${esc(e)}</span></li>`).join('')}</ul>`;
    return `<p class="small"><a href="#/learn">All lessons</a></p><h1>${esc(l.t)}</h1><p class="muted">Lesson ${i + 1}, ${LV[l.lv].toLowerCase()} (${l.lv})</p>
    ${l.b.map(([k, a, b]) => k === 'p' ? `<p>${a}</p>` : k === 'tip' ? `<p class="tip">${a}</p>` : k === 'ex' ? ex(a) : `<div class="tw"><table>${a.some(Boolean) ? `<tr>${a.map(h => `<th>${esc(h)}</th>`).join('')}</tr>` : ''}${b.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</table></div>`).join('')}
    <h2>Words to learn</h2>${ex(l.v)}<div class="row"><a class="btn pri" href="#/quiz/${l.id}">Practise this lesson</a>${LESSONS[i + 1] ? `<a class="btn" href="#/lesson/${LESSONS[i + 1].id}">Next lesson</a>` : ''}</div>`;
  },
  read() {
    const f = S.set.tab || (Object.keys(S.lessons).length > 11 ? 'news' : 'start'), seg = (k, t) => `<button data-tab="${k}" aria-pressed="${f === k}">${t}</button>`;
    const art = (h, t, d, m, lv) => `<li><a class="item art" href="${h}"><span class="tag">${lv}</span><span><span class="t" lang="${APP.code}">${esc(t)}</span><span class="d">${esc(m)}</span>${d ? `<span class="d" lang="${APP.code}">${esc(d)}</span>` : ''}</span></a></li>`;
    const mins = n => Math.max(1, Math.round(n / 110)) + ' min', when = d => d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' }) : '';
    return `<h1>Read</h1><p class="muted">Tap any word to see its meaning, its form and its job in the sentence.</p><div class="seg" role="group" aria-label="Texts">${seg('start', 'Easy texts')}${seg('news', 'News')}${seg('mine', 'My articles')}</div>
    ${f === 'start' ? `<ul class="list" style="margin-top:1rem">${STORIES.map(s => art('#/text/' + s.id, s.t, '', `${s.x.length} sentences, with translations`, s.lv)).join('')}</ul>`
    : f === 'news' ? (news.items.length ? `<p class="small muted">New articles arrive several times a day when you’re online. The latest ${news.items.length} stay readable offline.</p><ul class="list">${news.items.map(a => art('#/text/' + a.id, a.t, a.d, `${a.src}, ${when(a.date)}, ${mins(a.n)} read`, a.lv)).join('')}</ul>` : '<p>No articles yet. Connect to the internet once and reload to fetch them.</p>')
    : `<h2>Add an article</h2><p>Bring in an article from ${APP.sites[0][0]}, ${APP.sites[1][0]} or any other site. It’s saved only on this device.</p>
      <form id="add"><label for="at">Title</label><input id="at" lang="${APP.code}" autocomplete="off"><label for="ax">${APP.lang} text</label><textarea id="ax" lang="${APP.code}" required></textarea><p><button class="pri">Save and read</button></p></form>
      <details><summary>One-click button for newspaper sites</summary><p>Drag this link to your browser’s bookmarks bar: <a class="btn" id="bm" href="#">Read in ${APP.name}</a></p><p>Then open an article on any news site and click the bookmark. It sends the text you can see on that page to this app. If the article is for subscribers, sign in on the newspaper’s site first.</p><p>On an Android phone, install this app, select the article’s text, then choose Share and ${APP.name}.</p><p class="row">${APP.sites.map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener">${esc(n)}</a>`).join('')}</p></details>
      ${S.texts.length ? `<h2>Saved</h2><ul class="list">${S.texts.map(a => art('#/text/' + a.id, a.t, '', a.src || 'Added by you', 'Mine')).join('')}</ul>` : ''}`}`;
  },
  text(id) {
    const st = STORIES.find(s => s.id === id), a = st ? null : S.texts.find(x => x.id === id) || news.items.find(x => x.id === id); if (!st && !a) return id && !news.loaded ? '<p class="muted">Loading the article…</p>' : missing();
    const M = [['mine', 'New words'], ['gender', 'Gender'], ['types', 'Word types'], ['off', 'Plain']], md = S.set.mode, own = a && S.texts.includes(a);
    return `<p class="small"><a href="#/read">All texts</a></p><h1 lang="${APP.code}">${st ? fr(st.t) : fr(a.t)}</h1>${a?.by ? `<p class="muted">${esc(a.by)}</p>` : ''}
    <div class="row" style="margin-top:1rem"><div class="seg" role="group" aria-label="Highlight">${M.map(([k, t]) => `<button data-mode="${k}" aria-pressed="${md === k}">${t}</button>`).join('')}</div><button data-act="play">Listen</button></div><p class="legend" id="lg"></p><p id="cov" class="small muted"></p>
    <div class="reader m-${md}">${st ? st.x.map(([f, e]) => `<p class="para">${fr(f)} <button class="small" style="min-height:2rem;padding:.1rem .6rem" data-en="${esc(e)}">English</button></p>`).join('') : (a.d && a.lic && !a.b.slice(0, 3).some(p => p.t.slice(0, 25) === a.d.slice(0, 25)) ? `<p class="para"><b>${fr(a.d)}</b></p>` : '') + a.b.map(p => p.h ? `<h3>${fr(p.t)}</h3>` : `<p class="para">${fr(p.t)}</p>`).join('')}</div>
    <div class="src small">${st ? '<p>Written for this course.</p>' : a.lic ? `<p>${esc(a.by)}, <a href="${esc(a.url)}" target="_blank" rel="noopener">${esc(a.src)}</a>. Text republished without changes under <a href="${esc(a.licUrl)}" target="_blank" rel="noopener">${esc(a.lic)}</a>; images and donation notices are left out.</p>` : a.url ? `<p><a href="${esc(a.url)}" target="_blank" rel="noopener">Original article</a></p>` : ''}
    <div class="row">${own ? '<button data-act="deltext">Delete this article</button>' : a ? '<button data-act="keep">Keep in My articles</button>' : ''}<button data-act="allknown">Mark all remaining words as known</button></div></div>`;
  },
  words() {
    const c = Object.entries(S.cards), n = due().length;
    return `<h1>Your words</h1><div class="stats"><span><b>${n}</b>due now</span><span><b>${c.length}</b>flashcards</span><span><b>${Object.keys(S.known).length}</b>marked as known</span></div><p><a class="btn" href="#/progress">See your progress by level</a></p>
    ${n ? '<p><a class="btn pri" href="#/review">Review now</a></p>' : `<p>${c.length ? 'Nothing is due. Come back later, or add words while you read.' : 'No flashcards yet. Finish a lesson, or tap a word while reading and choose “Add to flashcards”.'}</p>`}
    ${c.length ? `<h2>Flashcards</h2><ul class="list">${c.reverse().slice(0, 400).map(([id, x]) => `<li class="item"><span>${sayBtn(x.fr)}</span><span><a class="t" lang="${APP.code}" href="#/dict/${encodeURIComponent(id.split('|')[0])}">${esc(acc(x.fr))}</a><span class="d">${esc(x.en)}</span></span><button data-rm="${esc(id)}" aria-label="Remove ${esc(x.fr)}">Remove</button></li>`).join('')}</ul>` : ''}`;
  },
  progress: progressPage,
  dict(w) {
    return `<h1>Dictionary</h1><p class="muted">${APP.dictTip}</p><input id="q" type="search" aria-label="Search the dictionary" value="${esc(w || '')}" autocomplete="off" autocapitalize="off" spellcheck="false"><div id="res" style="margin-top:1.2rem">${lex ? dictRes(w || '') : '<p class="muted">Loading the dictionary…</p>'}</div>`;
  },
  more() {
    const s = S.set;
    return `<h1>Settings</h1><label class="check"><input type="checkbox" data-set="train" ${s.train ? 'checked' : ''}> I study on the train</label><p class="small muted">No speaking exercises, and the app never uses your microphone. In lessons, sound plays only when you press a play button.</p>${APP.stress ? `<label class="check"><input type="checkbox" data-set="stress" ${s.stress ? 'checked' : ''}> Show stress marks</label><p class="small muted">${APP.stress}</p>` : ''}<label for="th">Theme</label><select id="th" data-set="theme">${[['auto', 'Same as device'], ['light', 'Light'], ['dark', 'Dark']].map(([k, t]) => `<option value="${k}" ${s.theme === k ? 'selected' : ''}>${t}</option>`).join('')}</select>
    <label for="fs">Reading text size</label><input id="fs" type="range" min="1" max="1.8" step=".1" value="${s.fs}" data-set="fs"><p lang="${APP.code}" style="font:var(--fs)/1.6 var(--read)">${APP.sample}</p>
    <label for="rt">Speaking speed</label><input id="rt" type="range" min=".5" max="1.2" step=".1" value="${s.rate}" data-set="rate">
    <h2>Offline use</h2><p id="off" class="muted">Checking…</p><p>To install: in Chrome or Edge, use the install icon in the address bar or “Add to Home screen” in the menu. On iPhone, tap Share, then “Add to Home Screen”.</p>
    <h2>Your data</h2><p>Progress, flashcards and saved articles stay in this browser. Clearing its data deletes them, so save a backup now and then, or to move to another device.</p><div class="row"><button data-act="export">Save a backup</button><button data-act="import">Restore a backup</button><input type="file" id="file" accept=".json,application/json" hidden></div>
    <h2>Sources</h2><p class="small">${APP.sources}</p>`;
  },
  quiz(id) { const l = LESSONS.find(x => x.id === id); if (!l) return missing(); startQuiz(l); return ''; },
  review() { startReview(); return ''; }
};
const missing = () => '<h1>Not found</h1><p>This page or article is no longer available. <a href="#/read">See all texts</a></p>';
const LEG = { mine: 'Dotted underline: a word you haven’t marked yet. Highlighted: in your flashcards.', gender: '<b class="k-m">Blue: masculine nouns</b>, <b class="k-f">red: feminine nouns</b>, <b class="k-v">green: neuter nouns</b>', types: '<b class="k-m">Nouns</b>, <b class="k-v">verbs</b>, <b class="k-f">adjectives and adverbs</b>; grammar words in grey', off: '' };
function coverage() { const el = $('#cov'); if (!el || !lex) return; const seen = new Map(); for (const w of $$('.reader .w')) { const [a, b, c] = w.dataset.k.split(':').map(Number), t = TX[a].s[b][c]; if (t.res && !t.res.none && t.tag !== 'PROPN') seen.set(t.res.lemma, !!(isKnown(t.res) || cardOf(t.res))); } const k = [...seen.values()].filter(Boolean).length; el.textContent = seen.size ? `${seen.size} different words. You know or are learning ${k} (${Math.round(100 * k / seen.size)}%).` : ''; }

// ---------- dictionary search ----------
function dictRes(q) {
  q = q.trim().replace(/’/g, "'").replace(/\u0301/g, ''); if (!q) return ''; const low = q.toLowerCase(), out = [], seen = new Set(), link = w => `<a lang="${APP.code}" href="#/dict/${encodeURIComponent(w)}">${esc(w)}</a>`;
  const block = (w, via) => { if (seen.has(w)) return; const es = lex.entries(w); if (!es.length) return; seen.add(w);
    out.push(`<section><div class="row"><h2 lang="${APP.code}" style="margin:1rem 0 .2rem;font:700 1.5rem var(--read)">${esc(APP.stress && S.set.stress ? es[0].h || w : w)}</h2>${sayBtn(w)}<span class="ipa">${esc(es[0].i || '')}</span></div>${via ? `<p class="muted">${esc(via)}</p>` : ''}${es.map(e => `<p class="kind">${esc((POSNAME[e.p] || e.p)[0].toUpperCase() + (POSNAME[e.p] || e.p).slice(1))}${e.g ? `, ${e.g === 'p' ? 'plural only' : [...e.g].map(x => ({ m: 'masculine', f: 'feminine', n: 'neuter' }[x])).filter(Boolean).join(' or ')}` : ''}</p>${entryHtml(e)}<p><button data-dcard="${esc(w)}|${e.p}">${S.cards[w + '|' + e.p] ? 'Remove from flashcards' : 'Add to flashcards'}</button></p>`).join('')}${es.filter((e, i) => e.b < 6 && e.p !== 'name' && es.findIndex(x => x.p === e.p) === i).slice(0, 2).map(e => tablesHtml(w, e.p, '', e)).join('')}</section>`); };
  for (const w of [q, low, low[0].toUpperCase() + low.slice(1), ...APP.guess(low)]) block(w);
  for (const w of new Set([q, low[0].toUpperCase() + low.slice(1), ...APP.guess(low)])) for (const r of lex.lookup(w)) if (r.guess) { if (!out.length && !seen.has(r.lemma)) { seen.add(r.lemma); out.push(`<p><b lang="${APP.code}">${esc(r.lemma)}</b> isn’t in the dictionary. It looks like ${r.parts.map(link).join(' + ')}.</p>`); } } else if (r.lemma !== w) block(r.lemma, `“${w}” is a form of ${r.lemma}`);
  const eng = english(low); if (eng.length) out.push(`<h2>English “${esc(q)}”</h2><ul class="list">${eng.map(([w, p, g]) => `<li style="padding:.5rem 0">${link(w)} <span class="muted">(${POSNAME[p] || p})</span> ${esc(g)}</li>`).join('')}</ul>`);
  const more = [low, low[0].toUpperCase() + low.slice(1), ...APP.guess(low).slice(0, 2)].flatMap(w => lex.d.prefix(w, 12)).slice(0, 24).filter(w => !seen.has(w)); if (more.length) out.push(`<h2>Starts with “${esc(low)}”</h2><p>${more.map(link).join(', ')}</p>`);
  return out.join('') || `<p>No entry for “${esc(q)}”. Check the spelling, or try the English word.</p>`;
}
function english(q) { if (q.length < 2 || !/^[a-z' -]+$/.test(q)) return []; const t = lex.d.t, re = new RegExp(`\\["(?:to |a |an |the )?${q}(?=[",;( ])[^"]*"`, 'gi'), hit = new Map(); let m, n = 0;
  while ((m = re.exec(t)) && n++ < 4000) { const s = t.lastIndexOf('\n', m.index) + 1, w = t.slice(s, t.indexOf('\t', s)); if (!hit.has(w)) hit.set(w, 1); }
  const rx = new RegExp(`^(to |a |an |the )?${q}\\b`, 'i'), ex = new RegExp(`^(to |a |an |the )?${q}\\s*([,;(]|$)`, 'i');
  return [...hit.keys()].flatMap(w => lex.entries(w).filter(e => e.p !== 'name').map(e => { const i = e.s.findIndex(s => rx.test(s[0])); return i < 0 ? null : [w, e.p, e.s[i][0], (e.r || 3e4) * (ex.test(e.s[i][0]) ? 1 : 6) * (1 + i * 3)]; }).filter(Boolean)).sort((a, b) => a[3] - b[3]).slice(0, 12); }

// ---------- lesson practice ----------
// S.set.train (on by default): the learner can't speak aloud. Any future speaking exercise must be skipped when it is on.
const autoSay = t => { if (!S.set.train) setTimeout(() => say(t), 50); };
let Q = null;
function startQuiz(l) {
  const v = l.v, wrong = (i, j) => shuffle(v.filter((_, k) => k !== i)).slice(0, 3).map(x => x[j]);
  const auto = shuffle(v.map((_, i) => i)).slice(0, 6).map((i, n) => n % 2 ? ['c', `How do you say “${v[i][1]}”?`, [v[i][0], ...wrong(i, 0)]] : ['c', `What does “${acc(v[i][0])}” mean?`, [v[i][1], ...wrong(i, 1)], v[i][0]]);
  Q = { l, items: [...auto.slice(0, 3), ...l.q, ...auto.slice(3)], i: 0, ok: 0, total: 0 }; Q.total = Q.items.length; setTimeout(showQ);
}
function showQ() {
  const { l, items, i } = Q; TX = []; closePanel();
  if (i >= items.length) { S.lessons[l.id] = Date.now(); let n = 0; for (const [f, e] of l.v) if (addVocab(f, e)) n++; studied(); const nx = LESSONS[LESSONS.indexOf(l) + 1];
    main.innerHTML = `<div class="quiz"><h1>Lesson complete</h1><p>You got ${Q.ok} of ${Q.total} right first time.${n ? ` ${n} new words are now in your flashcards.` : ''}</p><div class="row">${nx ? `<a class="btn pri" href="#/lesson/${nx.id}">Next: ${esc(nx.t)}</a>` : '<a class="btn pri" href="#/read">Read the news</a>'}<a class="btn" href="#/review">Review flashcards</a><a class="btn" href="#/learn">All lessons</a></div></div>`; return; }
  const [k, a, b, c] = items[i], H = { c: 'Choose the answer', f: 'Fill in the missing word', b: 'Put the words in order', l: 'Listen and type what you hear' }[k]; let body;
  if (k === 'c') { Q.o = shuffle(b); body = `<p class="qq">${esc(a)}</p><div class="opts">${Q.o.map((o, j) => `<button data-opt="${j}">${esc(acc(o))}</button>`).join('')}</div>`; if (c) autoSay(c); }
  if (k === 'f') body = `<p class="qq" lang="${APP.code}">${esc(a).replace('___', '<b>____</b>')}</p><p class="muted">${esc(c)}</p>`;
  if (k === 'l') { body = `<p class="row"><button data-say="${esc(a)}">${'Play'}</button><button data-slow="${esc(a)}">Play slowly</button></p>`; autoSay(a); }
  if (k === 'b') { Q.w = shuffle(a.replace(/[.!?]/g, '').trim().split(/\s+/)); Q.p = []; body = `<p class="qq">${esc(b)}</p><div class="chips out" id="out" lang="${APP.code}"></div><div class="chips" id="bank" lang="${APP.code}"></div><button class="pri" data-act="chk">Check</button>`; }
  if (k === 'f' || k === 'l') body += `<form id="ans"><input id="inp" lang="${APP.code}" ${APP.board && S.set.kb ? 'inputmode="none"' : ''} autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Your answer"><p class="row"><button class="pri">Check</button>${APP.board ? `<button type="button" data-act="kb">${S.set.kb ? 'Use my own keyboard' : 'Show letter keys'}</button></p>${S.set.kb ? `<div class="kb" lang="${APP.code}">${APP.board.map(row => `<div>${[...row].map(ch => `<button type="button" data-ch="${ch}">${ch}</button>`).join('')}</div>`).join('')}<div><button type="button" data-ch=" " class="sp1">space</button><button type="button" data-ch="back" aria-label="Delete">⌫</button></div></div>` : ''}` : [...APP.keys].map(ch => `<button type="button" data-ch="${ch}" style="padding:.4rem .7rem">${ch}</button>`).join('') + '</p>'}</form>`;
  main.innerHTML = `<div class="quiz"><div class="prog" role="progressbar" aria-label="Progress" aria-valuemin="0" aria-valuemax="${items.length}" aria-valuenow="${i}"><i style="width:${100 * i / items.length}%"></i></div><p class="muted">${H}</p>${body}<div id="fb" aria-live="polite"></div><p class="small" style="margin-top:2rem"><a href="#/lesson/${l.id}">Back to the lesson</a></p></div>`; if (k === 'b') chips(); $('#inp')?.focus(); scrollTo(0, 0);
}
function chips() { $('#out').innerHTML = Q.p.map((j, n) => `<button data-un="${n}">${esc(Q.w[j])}</button>`).join(''); $('#bank').innerHTML = Q.w.map((w, j) => Q.p.includes(j) ? '' : `<button data-put="${j}">${esc(w)}</button>`).join(''); }
function verdict(ok, right, note = '') {
  if (Q.lock) return; Q.lock = true; const it = Q.items[Q.i]; if (ok) { if (Q.i < Q.total) Q.ok++; } else Q.items.push(it);
  $$('.opts button,[data-act=chk],#ans button,#inp,.chips button').forEach(b => b.disabled = true); const sent = it[0] === 'f' ? it[1].replace('___', it[2]).replace(/\s*\([^)]*\)/, '') : it[0] === 'b' || it[0] === 'l' ? it[1] : '';
  $('#fb').innerHTML = `<div class="fb ${ok ? 'ok' : 'no'}"><b>${ok ? 'Correct.' : 'Not quite.'}</b> ${note}${!ok && right && !sent ? ` The answer is <b>${esc(right)}</b>.` : ''}${sent ? `<div class="row" style="margin-top:.4rem;font:1.2rem var(--read)">${sayBtn(sent)}${fr(sent)}</div>` : ''}</div><button class="pri" data-act="nextq">Continue</button>`; paint($('#fb')); $('[data-act=nextq]').focus();
}
function typed(val, want) { const a = norm(val), w = norm(want); if (a === w) return verdict(true, '', APP.caseNote?.(val.trim(), want) || ''); if (APP.loose(a).some(x => APP.loose(w).includes(x))) return verdict(true, '', `Watch the spelling: <b lang="${APP.code}">${esc(want)}</b>.`); verdict(false, want); }
function addVocab(f, e) { const w = stripArticle(f); let pos = ''; if (lex) { const es = lex.entries(w); pos = (w !== f.replace(/\u0301/g, '') && !/^sich /.test(f) ? es.find(x => x.p === 'noun') : /^to /.test(e) && es.find(x => x.p === 'verb') || es[0])?.p || ''; } return addCard(w + '|' + (pos || 'phrase'), { fr: f, en: e }); }

// ---------- flashcard review ----------
let R = null;
function startReview() { R = { n: 0, show: false }; setTimeout(showR); }
function showR() {
  const d = due(); if (!d.length) { main.innerHTML = `<h1>${R.n ? 'Review finished' : 'Nothing to review'}</h1><p>${R.n ? `You reviewed ${R.n} card${R.n > 1 ? 's' : ''}. Cards you missed come back in a minute.` : 'No cards are due right now.'}</p><p class="row"><a class="btn pri" href="#/read">Read something</a><a class="btn" href="#/words">Your words</a></p>`; return; }
  const [id, c] = d[0]; R.id = id; const rev = c.reps > 2 && c.reps % 2 === 1, iv = g => { const n = nextIvl(c, g); return n ? n + (n > 1 ? ' days' : ' day') : '1 min'; }; TX = [];
  main.innerHTML = `<div class="quiz"><p class="muted">${d.length} card${d.length > 1 ? 's' : ''} left</p><div class="card">${rev ? `<div class="big">${esc(c.en)}</div>` : `<div class="big" lang="${APP.code}">${esc(acc(c.fr))}</div><p>${sayBtn(c.fr)}</p>`}${c.sen && !rev ? `<p>${fr(c.sen)}</p>` : ''}${R.show ? `<hr style="border:0;border-top:1px solid var(--line);margin:1.3rem 0">${rev ? `<div class="big" lang="${APP.code}">${esc(acc(c.fr))}</div><p>${sayBtn(c.fr)}</p>` : `<p style="font-size:1.3rem">${esc(c.en)}</p>`}` : ''}</div>
  ${R.show ? `<p class="muted">How well did you remember it?</p><div class="row">${['Forgot', 'Hard', 'Good', 'Easy'].map((t, g) => `<button data-g="${g}" class="${g === 2 ? 'pri' : ''}">${t} <span class="small">${iv(g)}</span></button>`).join('')}</div>` : '<button class="pri" data-act="show">Show answer</button>'}</div>`; paint(); $(R.show ? '[data-g="2"]' : '[data-act=show]').focus();
}

// ---------- routing ----------
let route = [];
function go(keep) {
  route = location.hash.replace(/^#\/?/, '').split('/').map(x => { try { return decodeURIComponent(x); } catch { return x; } }); const p = pages[route[0]] ? route[0] : 'learn';
  if (p === 'text' && !news.loaded && !STORIES.some(s => s.id === route[1])) newsReady.then(() => { news.loaded = 1; go(); });
  Q = R = null; TX = []; closePanel(); 'speechSynthesis' in window && speechSynthesis.cancel(); main.innerHTML = pages[p](route[1]);
  const nav = { lesson: 'learn', quiz: 'learn', text: 'read', review: 'words', progress: 'words' }[p] || p; $$('[data-nav]').forEach(a => a.dataset.nav === nav ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  after(p); if (!keep) scrollTo(0, 0);
}
function after(p) {
  paint(); if (p === 'text') { const g = $('#lg'); if (g) g.innerHTML = LEG[S.set.mode]; coverage(); }
  const bm = $('#bm'); if (bm) bm.href = bookmarklet(); if (p === 'more') offline(); if (p === 'progress') { drawHistory($('#hist')); showNext(); }
}
const mainEntry = w => { const rk = e => e.p === 'det' ? 0 : (e.r || 1e9) * (e.p === 'adj' ? .5 : 1); return lex.entries(w).sort((a, b) => rk(a) - rk(b))[0]; }; // an adjective often doubles as a noun: prefer the adjective. Determiners come first
function showNext() { const el = $('#nextw'); if (!el || !lex || !vocab()) return; const ws = nextWords(10, w => /^(noun|verb|adj|adv|num|intj|det)$/.test(mainEntry(w)?.p)); el.innerHTML = ws.length ? `<ul class="list">${ws.map(w => { const e = mainEntry(w); return `<li class="item"><span>${sayBtn(w)}</span><span><a class="t" lang="${APP.code}" href="#/dict/${encodeURIComponent(w)}">${esc(acc(front(w, e.p, e)))}</a><span class="d">${esc(e.s[0][0])}</span></span><button data-know="${esc(w)}" aria-label="I know ${esc(w)}">I know it</button></li>`; }).join('')}</ul><p><button class="pri" data-act="addnext">Add ${ws.length > 1 ? `these ${ws.length} words` : 'this word'} to flashcards</button></p>` : '<p>You’ve started every one of the 5,000 most common words.</p>'; }
const newCard = (w, e) => addCard(w + '|' + e.p, { fr: front(w, e.p, e), en: e.s.slice(0, 2).map(x => x[0]).join('; ') });
function bookmarklet() {
  const app = location.origin + location.pathname;
  const f = `(function(){var d=document,bad='aside,nav,footer,header,figure,form,button,[role=dialog],[class*=cookie],[class*=consent],[class*=newsletter]';function lk(e){return Array.prototype.reduce.call(e.querySelectorAll('a'),function(s,a){return s+a.innerText.length},e.closest('a')?1e6:0)}function ps(r){return Array.prototype.filter.call(r.querySelectorAll('p,h2,h3'),function(e){var c=e.closest(bad);return (!c||c==d.body||c==d.documentElement)&&e.offsetParent!==null&&lk(e)<0.6*e.innerText.length&&e.innerText.trim().length>(e.tagName=='P'?30:3)})}var best=[],n=0;Array.prototype.forEach.call(d.querySelectorAll('article,main,[itemprop=articleBody],body'),function(r){var a=ps(r),t=a.reduce(function(s,e){return s+e.innerText.length},0)*(r==d.body?0.6:1);if(t>n){n=t;best=a}});if(!best.length){alert('No article text found on this page.');return}var h=Array.prototype.find.call(d.querySelectorAll('h1'),function(e){return e.innerText.trim().length>8});var o={t:(h?h.innerText:d.title).trim(),url:location.href.split('?')[0],src:location.hostname.replace('www.',''),b:best.map(function(e){return e.tagName=='P'?{t:e.innerText.trim()}:{h:1,t:e.innerText.trim()}})};window.open('${app}#import='+encodeURIComponent(JSON.stringify(o)),'_blank')})()`;
  return 'javascript:' + encodeURIComponent(f);
}
function addText(o) { const b = (o.b || []).filter(p => p && typeof p.t === 'string' && p.t.trim()).slice(0, 600).map(p => ({ ...(p.h ? { h: 1 } : {}), t: p.t.replace(/\s+/g, ' ').trim().slice(0, 8000) })); while (b.length && b[b.length - 1].h) b.pop(); if (!b.length) { toast('No text found to import.'); return; }
  const url = /^https?:\/\//.test(o.url || '') ? o.url : '', old = url && S.texts.find(x => x.url === url), a = { id: old?.id || 'm' + Date.now().toString(36), t: String(o.t || b[0].t.slice(0, 70)).slice(0, 300), url, src: String(o.src || '').slice(0, 80), date: new Date().toISOString(), b }; S.texts = [a, ...S.texts.filter(x => x !== old)]; save(); return a.id; }
const paras = t => t.split(/\n+/).map(x => ({ t: x.trim() })).filter(p => p.t);
function intake() { // article sent by the bookmarklet or by Android's share menu
  if (location.hash.startsWith('#import=')) { let id; try { id = addText(JSON.parse(decodeURIComponent(location.hash.slice(8)))); } catch { toast('That article couldn’t be read.'); } history.replaceState(null, '', location.pathname + (id ? '#/text/' + id : '#/read')); return; }
  const q = new URLSearchParams(location.search); if (q.has('text') || q.has('url') || q.has('title')) { const t = q.get('text') || '', u = q.get('url') || (t.match(/https?:\/\/\S+/) || [])[0] || '', body = t.replace(/https?:\/\/\S+/g, '').trim(); let id;
    if (body.length > 120) id = addText({ t: q.get('title'), url: u, b: paras(body) }); else { S.set.tab = 'mine'; setTimeout(() => toast('Only a link was shared. Select the article’s text and share that instead.'), 400); } history.replaceState(null, '', location.pathname + (id ? '#/text/' + id : '#/read')); }
}
async function offline() { const el = $('#off'); if (!el) return; let ok = false; try { const c = await caches.open(APP.id); ok = !!(await c.keys()).find(r => r.url.includes('model.bin')) && !!navigator.serviceWorker?.controller; } catch {} el.textContent = ok ? `Ready: the whole app works without internet.` : 'Not ready yet. Keep this page open for a moment while the dictionary downloads (about ${APP.mb} MB), then reload.'; }
const theme = () => { const t = S.set.theme; document.documentElement.dataset.theme = t === 'auto' ? (matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light') : t; document.documentElement.style.setProperty('--fs', S.set.fs + 'rem'); };
matchMedia('(prefers-color-scheme:dark)').addEventListener('change', theme);

// ---------- events ----------
let playing = 0;
const acts = {
  close: closePanel, refresh: refreshApp, show() { R.show = true; showR(); }, nextq() { Q.lock = false; Q.i++; showQ(); }, chk() { const a = Q.items[Q.i][1]; verdict(norm(Q.p.map(j => Q.w[j]).join(' ')) === norm(a), a); },
  card() { const { r, T } = cur, id = r.lemma + '|' + r.pos; if (S.cards[id]) { delete S.cards[id]; save(); } else { const s = srcText(T); addCard(id, { fr: front(r.lemma, r.pos, r.entry), en: r.entry.s.slice(0, 2).map(x => x[0]).join('; '), sen: s.length < 220 ? s : '' }); toast(`Added “${front(r.lemma, r.pos, r.entry)}”`); } refresh(); },
  known() { const l = cur.r.lemma; if (S.known[l]) delete S.known[l]; else S.known[l] = 1; save(); refresh(); },
  addnext() { const ws = $$('[data-know]').map(b => b.dataset.know); for (const w of ws) newCard(w, mainEntry(w)); toast(`${ws.length} words added to your flashcards`); go(true); },
  translate() { translate(srcText(cur.T), $('#tr')); },
  play(b) { if (playing) { playing = 0; speechSynthesis.cancel(); b.textContent = 'Listen'; return; } const P = $$('.reader [data-tx]').flatMap(e => { const x = TX[+e.dataset.tx]; return lex ? parseTx(x).map(T => x.t.slice(T[0].i, T[T.length - 1].i + T[T.length - 1].t.length)) : [x.t]; }); const me = playing = Date.now(); b.textContent = 'Stop'; let i = 0; say(P[i++]); const tick = () => { if (playing !== me) return; if (!b.isConnected) { playing = 0; return; } if (!speechSynthesis.speaking && !speechSynthesis.pending) { if (i >= P.length) { playing = 0; b.textContent = 'Listen'; return; } say(P[i++]); } setTimeout(tick, 250); }; setTimeout(tick, 600); },
  keep() { const a = news.items.find(x => x.id === route[1]); S.texts.unshift(a); save(); toast('Kept in My articles'); go(true); },
  deltext() { if (!confirm('Delete this article from this device?')) return; S.texts = S.texts.filter(x => x.id !== route[1]); save(); location.hash = '#/read'; },
  allknown() { if (!lex) return; const add = new Set(); for (const w of $$('.reader .w.new')) { const [a, b, c] = w.dataset.k.split(':').map(Number); add.add(TX[a].s[b][c].res.lemma); } if (!add.size || !confirm(`Mark ${add.size} words as known?`)) return; for (const l of add) S.known[l] = 1; studied(); restatus(); coverage(); toast(`${add.size} words marked as known`); },
  export() { const u = URL.createObjectURL(new Blob([JSON.stringify(S)], { type: 'application/json' })), a = document.createElement('a'); a.href = u; a.download = APP.id + '-backup.json'; a.click(); setTimeout(() => URL.revokeObjectURL(u), 5000); },
  kb() { const v = $('#inp').value; S.set.kb = !S.set.kb; save(); showQ(); $('#inp').value = v; $('#inp').focus(); },
  import() { $('#file').click(); } };
function refresh() { const k = `${cur.x}:${cur.s}:${cur.k}`, y = panel.scrollTop; restatus(); coverage(); openWord(k); panel.scrollTop = y; }
document.addEventListener('click', e => {
  const b = e.target.closest('[data-k],button,a#bm'); if (!b) return; const d = b.dataset;
  if (b.id === 'bm') { e.preventDefault(); return toast('Drag this to your bookmarks bar instead of clicking it.'); }
  if (d.k) return openWord(d.k); if (d.word) return openWord(d.word); if (d.say) return say(d.say); if (d.slow) return say(d.slow, true); if (d.act) return acts[d.act](b);
  if (d.tab) { S.set.tab = d.tab; save(); return go(true); }
  if (d.mode) { S.set.mode = d.mode; save(); $('.reader').className = 'reader m-' + d.mode; $$('[data-mode]').forEach(x => x.setAttribute('aria-pressed', x === b)); $('#lg').innerHTML = LEG[d.mode]; return; }
  if (d.en !== undefined) { b.outerHTML = `<span class="muted small" style="display:block;font-family:var(--ui)">${esc(d.en)}</span>`; return; }
  if (d.opt !== undefined) { const it = Q.items[Q.i], ok = Q.o[d.opt] === it[2][0]; if (Q.lock) return; b.classList.add(ok ? 'ok' : 'no'); $$('.opts button').forEach((x, j) => Q.o[j] === it[2][0] && x.classList.add('ok')); return verdict(ok, it[2][0]); }
  if (d.put !== undefined) { Q.p.push(+d.put); return chips(); } if (d.un !== undefined) { Q.p.splice(+d.un, 1); return chips(); }
  if (d.ch) { const i = $('#inp'); if (d.ch === 'back') { if (i.selectionStart === i.selectionEnd && i.selectionStart) i.setSelectionRange(i.selectionStart - 1, i.selectionEnd); i.setRangeText('', i.selectionStart, i.selectionEnd, 'end'); } else i.setRangeText(d.ch, i.selectionStart, i.selectionEnd, 'end'); return i.focus(); }
  if (d.g !== undefined) { gradeCard(S.cards[R.id], +d.g); R.n++; R.show = false; return showR(); }
  if (d.know) { S.known[d.know] = 1; save(); return go(true); }
  if (d.rm) { delete S.cards[d.rm]; save(); return go(true); }
  if (d.dcard) { const [w, p] = d.dcard.split('|'), en = lex.entries(w).find(x => x.p === p); if (S.cards[d.dcard]) { delete S.cards[d.dcard]; save(); b.textContent = 'Add to flashcards'; } else { newCard(w, en); b.textContent = 'Remove from flashcards'; } }
});
document.addEventListener('submit', e => { e.preventDefault(); if (e.target.id === 'ans') { const [k, a, b] = Q.items[Q.i]; typed($('#inp').value, k === 'f' ? b : a); } if (e.target.id === 'add') { const id = addText({ t: $('#at').value.trim(), b: paras($('#ax').value) }); if (id) location.hash = '#/text/' + id; } });
document.addEventListener('change', async e => { const t = e.target, cj = t.closest('.tbl');
  if (cj) { const { l, p, f } = cj.dataset, r = panel.contains(cj) && cur?.r.lemma === l ? cur.r : null, e = r ? (r.base ? { ...r.entry, base: r.base } : r.entry) : lex.entries(l).find(x => x.p === p), d = document.createElement('div'); d.innerHTML = tablesHtml(l, p, f, e, t.value); const n = d.firstElementChild; cj.replaceWith(n); $('select', n)?.focus(); }
  if (t.type === 'checkbox' && t.dataset.set) { S.set[t.dataset.set] = t.checked; save(); }
  if (t.dataset.set === 'theme') { S.set.theme = t.value; save(); theme(); }
  if (t.id === 'file' && t.files[0]) { try { const d = JSON.parse(await t.files[0].text()); if (confirm('Replace the progress on this device with this backup?')) { restore(d); theme(); go(); toast('Backup restored'); } } catch (x) { toast(x.message.startsWith('Not a') ? x.message : 'That file couldn’t be read.'); } t.value = ''; } });
let dt; document.addEventListener('input', e => { const t = e.target; if (['fs', 'rate'].includes(t.dataset.set)) { S.set[t.dataset.set] = +t.value; save(); theme(); } if (t.id === 'q' && lex) { clearTimeout(dt); dt = setTimeout(() => { const r = $('#res'); if (r) r.innerHTML = dictRes(t.value); }, 180); } });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) closePanel(); });
addEventListener('hashchange', () => { if (location.hash === '#main') return; intake(); go(); });

const stored = await load(); theme(); intake(); go(); if (!stored) toast('This browser is blocking storage, so progress won’t be saved.');
try { if (sessionStorage.getItem(APP.id + '-updated')) { sessionStorage.removeItem(APP.id + '-updated'); toast('Updated to the latest version.'); } } catch {}
navigator.storage?.persist?.();
lexReady.then(() => { if (['words', 'review'].includes(route[0]) && APP.stress) go(true); if (route[0] === 'dict') { const q = $('#q'); $('#res').innerHTML = dictRes(q.value); } after(route[0]); }).catch(() => {});
topReady.then(() => { if (['learn', 'progress', ''].includes(route[0])) go(true); }).catch(() => {});
let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => drawHistory($('#hist')), 150); });
newsReady.then(() => { news.loaded = 1; if (route[0] === 'read' && S.set.tab !== 'mine') go(true); });
