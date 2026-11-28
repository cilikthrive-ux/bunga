# Nuha Orders (order app for Precious Nuha)

PWA for Nadia's orders: dashboard, orders, calendar, report, customers, products, supplies,
expenses, WhatsApp messages, DuitNow receipts, J&T tracking, backup/restore, sync 2 phones.
Moved out of the Claude artifact so it runs on its own link.

## Hosting: Cloudflare Pages project `nuhaorders` (https://nuhaorders.pages.dev)
- Git: repo `bunga`, production branch `main`, root directory `nuha-app`, no build command
- D1 binding `DB` = database `mikaskitchen-sync` (shared: the account is at the 10-database limit;
  rows are keyed by a hash of the sync code with a Nuha-only prefix and stay encrypted)
- Check sync: `https://nuhaorders.pages.dev/api/sync/` + 64 zeros → `{"rev":0,"data":null}`

## Data
- On each phone: localStorage `kedai-manis-v1`; receipt pictures in IndexedDB `nuha-receipts`
- Sync: `kedai-manis-v1.sync` holds the 16-letter code; the whole order book and each receipt are
  AES-GCM encrypted on the phone before upload. The server never sees the code or readable data.
- Backup (Settings → Export) includes receipt pictures; Import restores it on any phone.
- Not available outside Claude: reading website orders from the private orders Sheet, reading
  receipts/tracking numbers from pictures with AI, AI reading of free-text WhatsApp chats.
  Barcode scanning, website-order WhatsApp messages and the public products Sheet still work.
