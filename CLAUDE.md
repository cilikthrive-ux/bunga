# Précious Nuha Bloom: project notes

Read this first in a new session. Keep replies to the user brief, in casual Malay, and update
the "Pick up here" section after each finished task.

## What this repo is
- **preciousnuha.com**: shop site for Nadia's handmade fuzzy-wire flower lamps (Klang). Static
  HTML on **GitHub Pages** (`CNAME`), domain at Spaceship. Owner of the GitHub account
  (cilikthrive-ux) maintains it; Nadia owns the shop.
- **template/**: reusable shop template the user sells to other businesses (Basic RM149 / Pro RM299).
  `demo/overrides.js` + `netlify.toml` build a sales demo for Netlify (not connected yet).
- **marketing/**: price-list poster (`harga-website.html` → PNG via Playwright), music preview.

## Pages (all share `assets/site.css` + `assets/garden.css`, sticky header with hamburger, footer socials + Terms link)
| Page | Notes |
|---|---|
| `index.html` | Enchanted Garden home: hero video in an arch + swatches, 4 collections, #story letter + steps, love notes, #custom, closing |
| `catalogue.html` | "The Flower Garden": products grouped into collections (`COLLECTIONS`, optional Sheet `collection` column), pre-order, postage/pickup, add-ons, wish card, order form, DuitNow QR, T&C checkbox, WhatsApp order, order copy to Orders Sheet |
| `faq.html` | Default FAQ (uses settings tab prices/date) or Sheet `faq` tab |
| `terms.html` | Before you buy / Terms & Care (decorative mood lamp disclaimer) |
| `testimoni/` | Reviews: 4 built-in WhatsApp testimonials or Sheet `testimoni` tab |
| `orders/` | Home Screen page that still opens the old order app in Claude (switch it once Nadia has moved) |
| `nuha-app/` | **Nuha Orders** PWA on Cloudflare (`nuhaorders.pages.dev`): order app moved out of Claude, D1 sync, see its README |
| `orders-sheet/` | Apps Script that saves each website order to the "Precious Nuha Orders" Sheet |

## Data (Google Sheet `1-wnqefDebKtjV0jvCL7RW9KRSHVJ_56WMuBDDaMshDk`, shared view-only)
- Tab 1 products: `id,name,category,price,ready_in,stock,show,badge,description,image,video`.
  Grouped by `category`, sorted by price inside a group. `products.csv` is the fallback copy.
- `settings` tab (read via gviz JSON, value is the cell below its name): `preorder_until`,
  `postage_semenanjung` (10), `postage_sabah_sarawak` (45), `box_pickup` (12),
  `addon_paper_bag` (3), `addon_wish_card` (2), `payment_qr`, `payment_name`.
- Optional tabs: `faq` (question/answer), `testimoni` (name/review/photo/product/stars).

## Shop rules (agreed with the user)
- Postage is per lamp. Self pickup at Taman Sentosa, Klang is free; each pickup lamp gets a
  window paper bag (RM3) by default, box is an optional swap (RM12).
- Wish card RM2; its message box appears only when a card is added.
- Full payment required for every order, incl. pickup. DuitNow QR (Nadia Atirah binti Isa).
- WhatsApp: shop 013-447 8918 (60134478918); the user's website business 013-466 8038.
- No emoji in prefilled WhatsApp text (wa.me redirect garbles them).
- Videos: 540px H.264 MP4 in `videos/<id>.mp4` (listed in `VIDEOS` in catalogue.html).

## Workflow
- Work on branch `claude/zealous-cerf-wscpgw`, open a PR to `main`; the user merges on phone.
- Test with a local `python3 -m http.server` + Playwright (390px mobile) before committing.
- When `assets/site.css`, `music.js` or `whatsapp.js` change, bump the `?v=` number on their links in
  every page, or phones keep the old cached file with the new HTML and the layout breaks.

## Brand (Enchanted Garden, Nov 2026, from the owner's brief)
- Grown-up whimsical boutique, storybook botanical; lamps are the main characters, decorations only frame them.
- Colours: cream #F8F3EA, blush #EACFD0, sage #BBC9B2, lilac #D9CDE5, rosewood #A77F76, moss #687C62 (buttons).
- Fonts: Cormorant Garamond (titles), DM Sans (body), Pinyon Script (rare handwritten notes).
- Decorations: tiny flower mark (logo), butterflies `#bf` symbol by titles, `sprig.svg` divider, arch photo frames.
- Collections: Lily Garden, Dreamy Blooms, Rose Atelier, Sunshine (sunflower, catalogue only), Bespoke Garden (custom).
- Nav: Home, The Flower Garden, Custom Orders, Our Story, Love Notes, FAQ. Header markup is built by a
  script, so change it in every page (index, catalogue, faq, terms, testimoni) together.

## Pick up here
- Dec 2026 polish: collection arches now use text-free video stills (`images/arch/*.jpg`, brightened ffmpeg frames)
  because the product photos have handwritten text at the top that the arch cut off; hairline gold inner frames,
  Explore links, trust strip under hero (Handmade / Postage / Free pickup), sheen on moss buttons. garden.css ?v=20261214.
  Postage date fallback in catalogue/faq is 2027-01-15, but the live date comes from the Sheet `settings` tab
  (`preorder_until`, cell A2): the user/Nadia must change it there to 15/1/2027.
- Order app moved to Cloudflare: https://nuhaorders.pages.dev (`nuha-app/`, project `nuhaorders`, root dir
  `nuha-app`, D1 `mikaskitchen-sync` shared because the account hit the 10-database limit). Nadia's data
  (51 orders, 18 products, 7 receipts) exported to a backup file for her to Import; old Claude app unchanged.
  Next: Nadia imports + turns on sync, then point `orders/` Home Screen page to the new app.
- Smart features in the new app (website orders via Apps Script `doGet` + READ_KEY, AI via `api/ai`): Cloudflare
  secrets APP_KEY/ORDERS_KEY/ORDERS_URL are set. Waiting on the user: new Code.gs version + READ_KEY script
  property, ANTHROPIC_API_KEY secret in Cloudflare, app key typed in the app.
- Cloudflare Pages copy: https://preciousnuha.pages.dev (project `preciousnuha`, account cilikthrive, Git-linked to
  `main`, auto-deploys on merge). preciousnuha.com stays on GitHub Pages.
- Done: Enchanted Garden phase 1 (theme in `assets/garden.css`, new home, header + menu, catalogue collections).
- Terms page and order-form agreement are short (decorative lamp, no refund after payment, 24h unboxing-video claim). Still confirm with Nadia.
- Brief's next steps not built: PN monogram logo, product detail pages (Bloom No. 001 style), 15-page PDF
  catalogue, 3 photos per product (full, close-up, glowing).
- Waiting on the user: Netlify signup + new private repo `kedai-websites` for client sites;
  @chanttekmanis (beaded hand bouquets) answers: ready-stock prices, custom pricing A/B,
  deposit rule, colours/ribbons, photos.
- Ideas not built: custom bouquet builder, ribbon options, promo prices, availability calendar,
  international orders, daily Sheet → products.csv backup.
