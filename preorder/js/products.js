// The one place to change names, prices, sizes and product copy.
// Run `node build.js` afterwards to rebuild the pages.
// Each entry maps to a Shopify product: id = handle, sizes = the Size option.
const PRODUCTS = [
  {
    id: 'mt-2819-hoodie', page: 'hoodie.html', name: 'MT 28:19 Hoodie', short: 'Hoodie', fabric: 'Terry cotton', price: 65, sizes: ['S', 'M', 'L'],
    blurb: 'Small crown on the chest. The full crown and verse print across the back.',
    details: ['Crown and EPILEGO small on the left chest', 'Full crown and verse print on the back', 'Drawstring hood, front pocket, ribbed cuffs and hem'],
    show: 'back',
    front: { src: 'assets/img/hoodie-front.webp', w: 776, h: 661, alt: 'Black hoodie, front: small gold crown and EPILEGO on the chest' },
    back: { src: 'assets/img/hoodie-back.webp', w: 730, h: 643, alt: 'Black hoodie, back: gold crown above “Go therefore and make disciples of all the nations”' },
  },
  {
    id: 'mt-2819-tee', page: 'tee.html', name: 'MT 28:19 Tee', short: 'Tee', fabric: 'Cotton', price: 35, sizes: ['S', 'M', 'L'],
    blurb: 'A boxy tee with the full crown and verse print across the back.',
    details: ['Full crown and verse print on the back', 'Small EPILEGO between the shoulders', 'Boxy fit with dropped shoulders'],
    show: 'back',
    front: { src: 'assets/img/tee-front.webp', w: 786, h: 644, alt: 'Black boxy tee, front: plain, with no print' },
    back: { src: 'assets/img/tee-back.webp', w: 739, h: 643, alt: 'Black boxy tee, back: small white EPILEGO between the shoulders, with a gold crown and “Go therefore and make disciples of all the nations” below' },
  },
  {
    id: 'mt-2819-sweats', page: 'sweats.html', name: 'MT 28:19 Sweats', short: 'Sweats', fabric: 'Terry cotton', price: 50, sizes: ['S', 'M', 'L'],
    blurb: 'Wide leg, with the reference, Matthew 28:19, down one side.',
    details: ['The reference, Matthew 28:19, in blackletter down one leg', 'Side pockets, and a back pocket with the brand name', 'Wide leg, elastic waist and drawstring'],
    show: 'front',
    front: { src: 'assets/img/sweats-front.webp', w: 587, h: 1084, alt: 'Black wide-leg sweatpants with a drawstring, front: Matthew 28:19 in white blackletter down one leg' },
    back: { src: 'assets/img/sweats-back.webp', w: 593, h: 1085, alt: 'Black wide-leg sweatpants, back: one pocket with small EPILEGO' },
  },
];
const SET = { id: 'mt-2819-founding-set', page: 'founding-set.html', name: 'Founding set', price: 140, count: 75 };
const FREE_SHIPPING_OVER = 60;
const MIN_PIECES = 2; // pre-orders are sets of two or three pieces; the Founding set counts as three

// The code the opening pop-up gives out. Anyone can read it in this file, so the store must enforce any limits.
const FOUNDER_CODE = 'FOUNDER27';

// Where the email sign-up and the pop-up send addresses and numbers. Empty = not connected.
const SIGNUP_URL = '';

if (typeof module !== 'undefined') module.exports = { PRODUCTS, SET, FREE_SHIPPING_OVER, MIN_PIECES };
