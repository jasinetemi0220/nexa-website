# Nexa website

The Nexa site: AI automations for teams in North Macedonia, in English, Albanian and Macedonian.

- `index.html` is the English page. `sq.html` and `mk.html` are generated from it:

  ```bash
  node i18n/extract.mjs   # lists every string on the English page
  node i18n/build.mjs     # writes sq.html and mk.html from i18n/sq.json and i18n/mk.json
  ```

  Change the English page first, then add or edit the matching lines in `i18n/sq.json` and `i18n/mk.json`.
  The build names any English string left without a translation.
- `privacy.html` and `credits.html` are the privacy note and the photo credits.
- Static files only: served as they are by GitHub Pages.

Still to set: the domain (canonical link and absolute share URLs) and the address the time-audit form sends to.
