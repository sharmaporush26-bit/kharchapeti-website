# kharchapeti.com

Static site: landing page (`index.html`), privacy policy (`privacy.html`) and terms of use (`terms.html`).
`assets/site.js` runs the current-tab underline, the app screen carousel and the contents list on the legal pages.
When `site.css` or `site.js` changes, raise the `?v=` number in the HTML so browsers fetch the new file.
No build step, no cookies, no third-party requests (fonts are self-hosted from the app's subsets).

Preview locally: `python3 -m http.server 8000`, then open http://localhost:8000 (pages live at /, /privacy and /terms; assets use absolute /assets paths, so serve from the site root).

Keep `privacy.html` true to what the app does. Update it (and the "Last updated" date) whenever the app starts
handling data differently, for example when cloud backup or sign-in ships.

Source of truth: this repo is what GitHub Pages serves at kharchapeti.com. The app repo keeps a copy under website/.
