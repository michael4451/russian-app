// News sources. Add a feed only if its licence allows republishing.
export const FEEDS = [
  { url: 'https://ru.globalvoices.org/feed/', src: 'Global Voices по-русски', lic: 'CC BY 3.0', licUrl: 'https://creativecommons.org/licenses/by/3.0/deed.ru', skipCat: /Объявлени|Подкаст/ } ];
export const isLang = t => { const w = t.match(/\p{L}+/gu) || []; return w.filter(x => /^[а-яё]+$/i.test(x)).length / (w.length || 1) > .7; };
export const LEVEL = [24, 33]; // below the first: B1, below the second: B2, above: C1
