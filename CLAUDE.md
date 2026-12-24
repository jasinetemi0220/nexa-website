# nexamk.cloud

The website of Nexa, in English, Albanian and Macedonian. Static files on GitHub Pages: no server, no database, no tests.

## Rules

1. **`main` is the live site.** Nothing checks a change before it goes live. Work on a branch, show the owner the preview, and
   push or merge to `main` only with the owner's yes.
2. **Everything here is public**, this file too: the repository is public, and Pages serves every file in it. No keys, no
   customer names, phones or chats, no private notes. Screenshots go in `shots/`, which git ignores.
3. **Never invent a fact.** Prices, client shops, numbers and promises come from the owner. The Nexa bot answers visitors with
   what this site says, from its own copy: tell the owner when a service or a promise changes here, so the bot learns it too.
4. **All three languages change together.** No page goes live with a sentence that is missing its Albanian or Macedonian.

## Changing a page

Never edit `sq.html` or `mk.html`: the build writes them again and the edit is lost.

1. Change `index.html`, the English page.
2. `node i18n/extract.mjs` lists its texts in `i18n/strings.json`.
3. Add or change the same texts in `i18n/sq.json` and `i18n/mk.json`. The key is the exact English text. A text with a link or
   bold words inside goes under `html`, as a pair of English and translated markup.
4. `node i18n/build.mjs` writes `sq.html` and `mk.html`, and copies the front page's bar and footer into `privacy.html` and
   `credits.html`. Never edit the bar or footer there.
5. Commit the pages and the `i18n` files together.

The build stops when an `html` pair matches nothing. It names every text that stayed English: a few sample chat messages and
names are meant to, anything else is a missing translation.

## Looking at it before it goes live

    python3 -m http.server 8123 --bind 127.0.0.1     # then http://127.0.0.1:8123/, /sq.html, /mk.html

Look at all three languages, at 390 and 1280 pixels wide: Albanian and Macedonian lines are longer than English ones. There
should be no error in the browser's console, no missing file and no sideways scroll. A cloud session has Playwright and Chromium
ready. After it went live, look at <https://nexamk.cloud/>: Pages needs a few minutes.
