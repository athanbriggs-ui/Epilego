# Epilego on Shopify

- `epilego-theme.zip`: the theme, ready to upload.
- `products.csv`: the hoodie, tee, sweats and Founding set, with sizes, prices and pictures.
- `theme/`: the theme's files. After changing one, rebuild the zip: `cd shopify/theme && zip -r ../epilego-theme.zip .`

The files in `preorder/` are the earlier preview site, and the main folder is the new site for after pre-orders. Changes there don't reach Shopify.

## Set up

1. **Products, Import**: upload `products.csv`. Do this while the preview site is still online, because Shopify copies the pictures from it.
2. **Online Store, Themes, Add theme, Upload zip file**: upload `epilego-theme.zip`, then Customize to look around, then Publish.
3. **Settings, Payments**: turn on payments. **Settings, Shipping and delivery**: Standard is $8, and free from $60. Express is switched off for pre-orders. These rates live under Markets, United States.
4. **Settings, Policies**: fill in refunds, privacy, terms and shipping. Links appear in the footer by themselves.
5. **Discounts**: create the founder code, spelled exactly as in the theme (Customize, Theme settings, Founder code). Under Combinations, choose what it works with.
6. Place a test order.

## On opening day

Customize, Theme settings, Pre-orders: tick **Pre-orders are open**. That turns on the checkout button. Then remove the store password under Online Store, Preferences.

## Founder accounts

- People sign up for the founder code, pre-order with that email, then sign in at `/pages/founders` with the same email. The page checks all three.
- The customer segment "Founders (pre-ordered and made an account)" lists everyone who finished.
- When pre-orders close: tag everyone in that segment `founder-for-life`, give that tag its lasting discount or credit and double points in the rewards app, then turn off **Founder accounts can still be made** in Theme settings, Founder code, and empty the code box to hide the pop-up.
- **Percent off** in the same place only changes the words and prices shown. The real amount is under Discounts.

## Good to know

- Keep the four product web addresses (`mt-2819-hoodie`, `mt-2819-tee`, `mt-2819-sweats`, `mt-2819-founding-set`). The theme finds products by them.
- A picture's alt text decides where it goes: include `front:` or `back:`.
- The two-piece minimum and the opening date are enforced by the theme's bag, not by Shopify's checkout. Keep the store password on until opening day.
- Nothing stops sales at 75 Founding sets by itself, because each size mix is counted separately. Watch the orders, or use a bundles app.
- Words on the home page, the questions, dates, the goal and the code can all be changed in Customize.
