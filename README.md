# Epilego

- **[The new site](https://athanbriggs-ui.github.io/Epilego/)**, for after pre-orders: the files in this folder. Checkout and email sign-up aren't connected.
- **[The pre-order preview](https://athanbriggs-ui.github.io/Epilego/preorder/)**: in [`preorder/`](preorder).
- **The Shopify store**: in [`shopify/`](shopify/README.md). Its product import copies pictures from `assets/img/` here, so keep that folder.

# The pre-order preview

Plain HTML, CSS and JavaScript. Everything below is about the files in `preorder/`.

The `.html` files in this folder are generated, so don't edit them directly. Change the files below, then run `node build.js` (it only needs [Node](https://nodejs.org)).

| To change | Edit |
| --- | --- |
| Product names, prices, sizes, descriptions | `js/products.js` |
| Home page words | `src/home.html` |
| Product page, privacy, thank-you, "page not found" and footer words | `build.js` |
| Colors, spacing and fonts | the `:root` block at the top of `css/site.css` |
| Pictures | `assets/img/` |
| Page-change animation | `js/transition.js` for timing, `#cover` in `css/site.css` for the look |
| Motion effects | one file each in `js/motion/`, their looks in `css/motion.css`. Delete a name from `MOTION` in `build.js` to turn one off |

Colors aim for 60% white and light grey, 30% matte black (the clothes count), 10% navy. Each page gets one navy band.

## Before launch

- Post the real ship date, measurements, shipping cost, and exchange and return terms in the questions on `src/home.html`.
- Update the pre-order numbers once they're recalculated: `SET` in `js/products.js`, and $140, $150, 75 and $5,100 in `src/home.html` and `build.js`. Add the founder discount amount, the two-piece price, and how the lifetime code works.
- Get new pictures: a hoodie with its drawstring, and sweats with side pockets and EPILEGO spelled right on the back.
- The opening pop-up gives out `FOUNDER_CODE` from `js/products.js`. Create the same code in Shopify, and connect `SIGNUP_URL` so emails and phone numbers are saved. The code is visible in the site's files, so set its limits in Shopify. Get proper wording for texting consent before sending texts.
- Add a contact email.
- In `build.js`, set `SITE_URL` (link previews need it for their picture) and `LAUNCHED = true` (lets search engines in).
- Replace the mockups with photos of the samples.
- Replace the privacy page once orders or emails are collected.
- Checkout and the email sign-up aren't connected. Shopify will handle both.
- Geoform, the brand font, needs a licensed web font file in `assets/fonts` and an `@font-face` rule. Until then the site shows Outfit.

`node preview.js` packs the site into one file for the private preview link. The real site does not use it.
