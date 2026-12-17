# AS Construction – web

Redesign of [asconstruction.cz](https://www.asconstruction.cz/): a one-page site for AS Construction s.r.o., which builds photovoltaic power plants.

**Live:** https://jan-hrusa.github.io/asconstruction-web/

- Plain HTML, CSS and JS with no build step and no frameworks. Fonts are bundled.
- The hero background and the feature video are the YouTube videos the original site already uses (`mkqLwFX8P0c`, `ilNeOHEQYt0`), embedded through `youtube-nocookie.com`.
- The reference photos and logo come from the original site and were converted to WebP.
- The enquiry form opens the visitor's e-mail client with a prefilled message (GitHub Pages has no backend).

## Editing

- Text: `index.html`.
- Look: `css/style.css` (colours and sizes are in `:root` at the top).
- Behaviour: `js/app.js` (nav, video, filters, gallery, form).
- A new reference: add a `<li class="ref">` to the reference grid with `data-tags` (`cz`, `nl`, `hu`, `bg`, `roof`) and `data-photos` (slugs of `img/ref/<slug>-sm.webp` and `-lg.webp`).

## Credits

- Fonts: [Manrope](https://github.com/sharanda/manrope) and [Space Grotesk](https://github.com/floriankarsten/space-grotesk), SIL Open Font License 1.1.
- Videos: YouTube channel Petr Ondřej, embedded rather than re-hosted.
