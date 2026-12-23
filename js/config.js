// Everything the shared app code needs to know about this language.
const LAT = [['shch', 'щ'], ['sch', 'щ'], ['zh', 'ж'], ['kh', 'х'], ['ts', 'ц'], ['ch', 'ч'], ['sh', 'ш'], ['yo', 'ё'], ['yu', 'ю'], ['ya', 'я'], ['ye', 'е'], ['ju', 'ю'], ['ja', 'я'], ['jo', 'ё'], ['iy', 'ий'], ['yy', 'ый'], ['ay', 'ай'], ['oy', 'ой'], ['ey', 'ей'], ['uy', 'уй'], ["'", 'ь'], ...Object.entries({ a: 'а', b: 'б', v: 'в', w: 'в', g: 'г', d: 'д', e: 'е', z: 'з', i: 'и', j: 'й', k: 'к', l: 'л', m: 'м', n: 'н', o: 'о', p: 'п', r: 'р', s: 'с', t: 'т', u: 'у', f: 'ф', h: 'х', c: 'ц', y: 'ы', x: 'кс', q: 'к' })];
const cyr = s => { let o = ''; while (s) { const p = LAT.find(([l]) => s.startsWith(l)); o += p ? p[1] : s[0]; s = s.slice(p ? p[0].length : 1); } return o; };
export const APP = {
  id: 'slovo-za-slovom', name: 'Слово за словом', code: 'ru', bcp: 'ru-RU', lang: 'Russian', mb: 10, keys: '', sample: 'Прави́тельство объяви́ло о рефо́рме.',
  stress: 'The mark over a vowel shows which syllable to say loudest. Russians don’t write it, so switch it off once you feel ready. A word has no mark when the app can’t be sure.',
  board: ['йцукенгшщзхъ', 'фывапролджэ', 'ячсмитьбюё'],
  dictTip: 'Type a Russian word in any form (<i lang="ru">шёл</i>, <i lang="ru">людей</i>) or an English word. No Russian keyboard? Latin letters work too: <i>kniga</i>, <i>khorosho</i>.',
  sites: [['Медуза', 'https://meduza.io'], ['BBC News Русская служба', 'https://www.bbc.com/russian'], ['Deutsche Welle', 'https://www.dw.com/ru/'], ['Радио Свобода', 'https://www.svoboda.org'], ['РБК', 'https://www.rbc.ru'], ['Коммерсантъ', 'https://www.kommersant.ru']],
  loose: s => [s.replace(/ё/g, 'е')],
  guess: s => { if (!/^[a-z' -]+$/.test(s)) return []; const c = cyr(s), soft = c.replace(/([лнтсдзрмпбвф])(?=$|к)/g, '$1ь'), h = cyr(s.replace(/e/g, 'ye')).replace(/^е/, 'э'); return [...new Set([c, c.replace(/ы$/, 'й'), c.replace(/и(?=[аеоюя])/g, 'ь'), soft, h, c.replace(/е/, 'ё')])]; },
  // words a course or exam expects at each level; true = our estimate
  levels: [['A1', 780], ['A2', 1300], ['B1', 2300], ['B2', 5000], ['C1', 10000, true]],
  levelNote: 'The A1 to B2 figures are the vocabulary sizes set for the official Russian exam, TORFL (ТРКИ), rounded for B2; see this <a href="https://journals.rudn.ru/russian-test/article/view/36501/ru_RU" target="_blank" rel="noopener">article in a Russian testing journal</a>. For C1, sources give anything from about 9,000 to 11,000 words, so 10,000 is an estimate. C2 is left out because no usable figure exists.',
  formsTip: '<i lang="ru">иду</i>, <i lang="ru">шёл</i> and <i lang="ru">шли</i> are all <i lang="ru">идти</i>. The two aspects of a verb, such as <i lang="ru">читать</i> and <i lang="ru">прочитать</i>, count as two words',
  find: w => [w, w.toLowerCase()],
  sources: 'Dictionary: <a href="https://en.wiktionary.org">Wiktionary</a> through <a href="https://kaikki.org/dictionary/Russian/">kaikki.org</a> (CC BY-SA 4.0). Word frequency: <a href="https://github.com/hermitdave/FrequencyWords">FrequencyWords</a>, from OpenSubtitles (CC BY-SA 4.0). Sentence analyser trained on <a href="https://universaldependencies.org/treebanks/ru_gsd/">UD Russian-GSD</a> and <a href="https://universaldependencies.org/treebanks/ru_taiga/">Taiga</a> (CC BY-SA 4.0). News: Global Voices (CC BY 3.0).'
};
