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
## Smart features (Settings → Smart features → app key)
- `functions/api/web-orders.js`: website orders from the private orders Sheet, through the Apps Script
  `doGet` in `orders-sheet/Code.gs` (script property `READ_KEY`). Secrets: `ORDERS_URL`, `ORDERS_KEY`.
- `functions/api/ai.js`: Claude API reads DuitNow receipts, J&T airway bills and WhatsApp chats
  (structured JSON output, effort low, server-side refusal fallback). Secret: `ANTHROPIC_API_KEY`
  (added by the owner in the Cloudflare dashboard); optional `AI_MODEL` (default `claude-opus-5-5`).
- Both check the `x-app-key` header against the secret `APP_KEY`. The key is saved in the app
  settings, so it syncs (encrypted) to the second phone.
