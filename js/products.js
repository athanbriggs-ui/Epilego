// The one place to change names, prices, sizes and copy.
// Each entry maps to a Shopify product: id = handle, sizes = the Size option.
const PRODUCTS = [
  {
    id: 'mt-2819-tee', name: 'MT 28:19 Tee', price: 35, sizes: ['S', 'M', 'L'],
    blurb: 'Boxy black tee with the full crown and verse. Small EPILEGO on the back.',
    front: ['assets/img/tee-front.webp', 'Black boxy tee, front: gold crown above “Go therefore and make disciples of all the nations”'],
    back: ['assets/img/tee-back.webp', 'Black boxy tee, back: small white EPILEGO between the shoulders'],
  },
  {
    id: 'mt-2819-hoodie', name: 'MT 28:19 Hoodie', price: 65, sizes: ['S', 'M', 'L'],
    blurb: 'Small crown on the chest. The whole verse across the back.',
    front: ['assets/img/hoodie-front.webp', 'Black hoodie, front: small gold crown and EPILEGO on the chest'],
    back: ['assets/img/hoodie-back.webp', 'Black hoodie, back: gold crown above “Go therefore and make disciples of all the nations”'],
    show: 'back',
  },
  {
    id: 'mt-2819-sweats', name: 'MT 28:19 Sweats', price: 50, sizes: ['S', 'M', 'L'],
    blurb: 'Wide leg, side pockets, one back pocket. Matthew 28:19 runs down the leg.',
    front: ['assets/img/sweats-front.webp', 'Black wide-leg sweatpants, front: Matthew 28:19 in white blackletter down one leg'],
    back: ['assets/img/sweats-back.webp', 'Black wide-leg sweatpants, back: one pocket with small EPILEGO'],
  },
];
const SET = { id: 'mt-2819-founding-set', name: 'Founding set', price: 140 };
const FREE_SHIPPING_OVER = 60;
