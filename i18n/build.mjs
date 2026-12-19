// Builds sq.html and mk.html from index.html.
//   node i18n/build.mjs
// Each i18n/<lang>.json holds:
//   "html": [[englishHtml, translatedHtml], ...]  raw replacements, applied first (links, markup with inline tags)
//   "text": { "English text": "translation", ... }  whole text nodes and translatable attributes
//   "head": [[englishHtml, translatedHtml], ...]  optional raw replacements in <head> (fonts)
// It also copies the front page's bar and footer into privacy.html, terms.html, data-deletion.html and credits.html.
// The script fails on an html pair that matches nothing, and lists every English string left untranslated
// that is not on the KEEP list (names, numbers and the sample messages that stay in their own language).
import fs from 'node:fs';

const root = new URL('../', import.meta.url);
const src = fs.readFileSync(new URL('index.html', root), 'utf8');
const strings = JSON.parse(fs.readFileSync(new URL('strings.json', import.meta.url), 'utf8'));
const ATTRS = ['aria-label', 'title', 'alt', 'placeholder', 'data-open', 'data-work', 'data-done', 'data-reading', 'data-kind', 'data-msg', 'data-where', 'data-sent', 'data-idea', 'content'];
const KEEP = new Set(['Nexa', 'Montazhi', 'SQ', 'MK', 'Arta K.', '· WhatsApp', 'AK', 'МТ', 'Марко Т.', 'ED', 'Elena D.', 'IT', 'PDF', 'Word',
  'A keni termin të lirë nesër…', 'Колку чини белење на заби?', 'Përshëndetje, a keni termin të lirë nesër për pastrimin e dhëmbëve?',
  'Po, nesër kemi termine të lira në 10:30 dhe në 16:00. Cilin orar dëshironi?', 'Shqip', 'Македонски', 'Nexa · Viber', 'Дали работите во сабота?',
  'Да, во сабота работиме', 'од 9 до 14 часот', '. Да ви закажам термин?', 'Да, во 10.', 'Ctrl K', 'Enter', '&uarr;', '&darr;', 'WhatsApp', 'Viber',
  'Google Sheets', 'Telegram', 'Re:',
  // the client shops' names and addresses
  'STOP 79', 'Capital Mall', 'Casa Decor', 'STOP 79, Capital Mall, Casa Decor', 'stop79.mk', 'capitalmall.shop', 'casadecor.mk', 'Montazhi /', '55 s', '23 s', '4 GB', '&copy; 2026 Nexa &nbsp;', 'Invoice 2041.pdf',
  // app names in the ideas' diagrams
  'Booking.com', 'Airbnb', 'Instagram', 'Facebook', 'HubSpot', 'Google Calendar',
  // pieces of the sign-up note and the footer's legal links, translated whole in the html pairs (they also match CSS comments and links)
  'terms', 'and the', '&middot;']);

// the keys of a diagram's spec that hold words
const WORDS = ['label', 'sub', 'meta', 'alt', 'group'];
const norm = (s) => s.replace(/\u2060/g, '').replace(/\s+/g, ' ').trim();
// a line never ends inside "Calendar-in" or "е-пошта": a word joiner holds the hyphen to the letters after it
const hold = (s) => s.replace(/(?<=\p{L})-(?=(?:in|un|i|it|në|së|ja|ve)(?!\p{L}))|(?<=(?<!\p{L})[eе])-(?=\p{L})/gu, '-\u2060');

function build(lang) {
  const dict = JSON.parse(fs.readFileSync(new URL(`${lang}.json`, import.meta.url), 'utf8'));
  let h = src.replace('<html lang="en"', `<html lang="${lang}"`);
  // the page's own address (the domain itself is set once, in index.html)
  h = h.replace(/(<link rel="canonical" href="|<meta property="og:url" content=")([^"]+)"/g, `$1$2${lang}.html"`);
  for (const [a, b] of [...(dict.head || []), ...(dict.html || [])]) {
    if (!h.includes(a)) throw new Error(`${lang}: html pair matches nothing: ${a.slice(0, 80)}`);
    h = h.split(a).join(b);
  }
  const T = dict.text;
  const used = new Set();
  // text nodes, outside <style>, <script> and comments
  const parts = h.split(/(<style[\s\S]*?<\/style>|<script[\s\S]*?<\/script>|<!--[\s\S]*?-->|<[^>]+>)/);
  for (let i = 0; i < parts.length; i++) {
    const p = parts[i];
    if (p && p.startsWith('<script type="application/json">')) {
      // a diagram: translate the words in its spec
      const spec = JSON.parse(p.slice(p.indexOf('>') + 1, p.lastIndexOf('<')));
      const walk = (o) => { if (Array.isArray(o)) o.forEach(walk); else if (o && typeof o === 'object') for (const k of Object.keys(o)) { if (WORDS.includes(k) && typeof o[k] === 'string') { if (o[k] in T) { used.add(o[k]); o[k] = T[o[k]]; } } else walk(o[k]); } };
      walk(spec); parts[i] = `<script type="application/json">${JSON.stringify(spec)}</script>`; continue;
    }
    if (!p || p.startsWith('<')) {
      // a tag: translate its attributes
      if (p && /^<[a-zA-Z]/.test(p)) parts[i] = p.replace(/(\s)([a-z-]+)="([^"]*)"/g, (m, sp, name, val) => {
        if (!ATTRS.includes(name) || !(val in T)) return m;
        used.add(val); return `${sp}${name}="${T[val].replace(/"/g, '&quot;')}"`;
      });
      continue;
    }
    const key = norm(p);
    if (key && key in T) {
      used.add(key);
      const lead = p.match(/^\s*/)[0], tail = p.match(/\s*$/)[0];
      parts[i] = lead + hold(T[key]) + tail;
    }
  }
  h = parts.join('');
  // the <title> element
  h = h.replace(/<title>([^<]*)<\/title>/, (m, t) => (t in T ? (used.add(t), `<title>${T[t]}</title>`) : m));
  const missing = strings.filter((s) => !KEEP.has(s) && !(s in T) && h.includes(s));
  fs.writeFileSync(new URL(`${lang}.html`, root), h);
  console.log(`${lang}.html: ${used.size} strings translated${missing.length ? `; still English: ${missing.map((s) => JSON.stringify(s)).join(', ')}` : '; nothing left in English'}`);
}

for (const lang of process.argv.slice(2).length ? process.argv.slice(2) : ['sq', 'mk']) build(lang);

// the legal pages and credits.html carry the front page's bar and footer, their links pointing back to it
for (const page of ['privacy.html', 'terms.html', 'data-deletion.html', 'credits.html']) {
  const file = new URL(page, root);
  let h = fs.readFileSync(file, 'utf8');
  for (const [open, close] of [['<header class="nav', '</header>'], ['<footer', '</footer>']]) {
    const cut = (s) => s.slice(s.indexOf(open), s.indexOf(close) + close.length);
    const part = cut(src).replace('class="skip-link" href="#top"', 'class="skip-link" href="#TOP"').replaceAll('href="#top"', 'href="index.html"').replace(/href="#([a-z][^"]*)"/g, 'href="index.html#$1"').replace('href="#TOP"', 'href="#top"');
    h = h.replace(cut(h), () => part);
  }
  fs.writeFileSync(file, h);
}
console.log('privacy.html, terms.html, data-deletion.html, credits.html: bar and footer as on the front page');
