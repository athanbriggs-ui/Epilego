# Epilego

Preview of the Epilego site: plain HTML, CSS and JavaScript.

To see it, open `index.html` in a browser.

The `.html` files in this folder are generated, so don't edit them directly. Change the files below, then run `node build.js` (it only needs [Node](https://nodejs.org)).

| To change | Edit |
| --- | --- |
| Product names, prices, sizes, descriptions | `js/products.js` |
| Home page words | `src/home.html` |
| Product page, privacy, thank-you, "page not found" and footer words | `build.js` |
| Colors, spacing and fonts | the `:root` block at the top of `css/site.css` |
| Pictures | `assets/img/` |
| Page-change animation | `js/transition.js` for timing, `#cover` in `css/site.css` for the look |

Colors aim for 60% white and light grey, 30% matte black (the clothes count), 10% navy. Each page gets one navy band.

## Before launch

- Post the real ship date, measurements, shipping cost, and exchange and return terms in the questions on `src/home.html`.
- Add a contact email.
- In `build.js`, set `SITE_URL` (link previews need it for their picture) and `LAUNCHED = true` (lets search engines in).
- Replace the mockups with photos of the samples.
- Replace the privacy page once orders or emails are collected.
- Checkout and the email sign-up aren't connected. Shopify will handle both.
- Geoform, the brand font, needs a licensed web font file in `assets/fonts` and an `@font-face` rule. Until then the site shows Outfit.

`node preview.js` packs the site into one file for the private preview link. The real site does not use it.
