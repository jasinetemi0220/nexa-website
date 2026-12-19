# Nexa website

The Nexa site: AI automations for teams in North Macedonia, in English, Albanian and Macedonian.

- `index.html` is the English page. `sq.html` and `mk.html` are generated from it:

  ```bash
  node i18n/extract.mjs   # lists every string on the English page
  node i18n/build.mjs     # writes sq.html and mk.html from i18n/sq.json and i18n/mk.json
  ```

  Change the English page first, then add or edit the matching lines in `i18n/sq.json` and `i18n/mk.json`.
  The build names any English string left without a translation.
- `privacy.html`, `terms.html` and `data-deletion.html` are the legal pages (English, Albanian and Macedonian sections on each page),
  linked in the footer and used for Meta's App Review. They are drafts: the owner must review the legal text. `credits.html` is the photo credits.
  The build copies the front page's bar and footer into all four.
- The Connect with Facebook buttons (hero and `#connect`) go to the bot app's sign-up, `https://suppai.duckdns.org/admin/signup`.
  If the bot app moves, change that address in `index.html` (every link marked `data-app-link`), then rebuild.
- Static files only: served as they are by GitHub Pages.

Still to set: the domain (canonical link and absolute share URLs) and the address the time-audit form sends to.
