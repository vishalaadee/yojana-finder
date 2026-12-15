# Yojana Finder

Check which Indian central government schemes you are eligible for. Enter your profile (age, gender, work, income, category, state...) and get schemes sorted into **Likely eligible / Need more info / Not eligible**, with reasons, documents and how to apply. 66 schemes across green energy, agriculture, education, jobs, business, housing, health, pension, women and social security. English by default, with a Hindi switch.

Static site: open `index.html` directly or host on GitHub Pages. No backend, no build step needed to run, no external services (only optional Google Fonts; falls back to system fonts). Profile is saved in your browser's localStorage only.

- Hindi directly: `index.html#hi`
- Source in `src/`; `python3 build.py` regenerates `index.html` + `js/`
- Tests: `node test/test.js && node test/hindi.js`

Scheme rules checked on 20 Nov 2026. Always confirm on the official portal (myscheme.gov.in) before applying.
