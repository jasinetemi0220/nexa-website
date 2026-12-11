// Lists every visible text node and translatable attribute of index.html, once each, in page order.
import fs from 'node:fs';
const src = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const ATTRS = ['aria-label', 'title', 'alt', 'placeholder', 'data-open', 'data-work', 'data-done', 'data-reading', 'data-kind', 'data-msg', 'data-where', 'data-sent'];
const out = new Set();
const body = src.replace(/<style[\s\S]*?<\/style>/g, '').replace(/<script[\s\S]*?<\/script>/g, '').replace(/<!--[\s\S]*?-->/g, '');
for (const m of body.matchAll(/>([^<]+)</g)) { const t = m[1].replace(/\s+/g, ' ').trim(); if (t && /\p{L}/u.test(t)) out.add(t); }
for (const m of body.matchAll(/\s([a-z-]+)="([^"]*)"/g)) if (ATTRS.includes(m[1]) && /\p{L}/u.test(m[2])) out.add(m[2]);
for (const m of src.matchAll(/<meta (?:name|property)="(?:description|og:title|og:description)" content="([^"]*)"/g)) out.add(m[1]);
for (const m of src.matchAll(/<title>([^<]*)<\/title>/g)) out.add(m[1]);
fs.writeFileSync(new URL('./strings.json', import.meta.url), JSON.stringify([...out], null, 1));
console.log(out.size, 'strings');
