# Epilego

Preview of the Epilego site. It's plain HTML, CSS and JavaScript with no build step.

To see it, open `index.html` in a browser.

| To change | Edit |
| --- | --- |
| Product names, prices, sizes, descriptions | `js/products.js` (the set's price is also in `index.html`) |
| Page words | `index.html` |
| Colors and fonts | the `:root` block at the top of `css/site.css` |
| Pictures | `assets/img/` |

## Not connected yet

- Checkout and the email sign-up. Shopify will handle both.
- Geoform, the brand font. The site shows Outfit until a licensed Geoform web font file is added to `assets/fonts` with an `@font-face` rule.
- Search engines are told to skip the site (`noindex` in `index.html`). Remove that line at launch.
