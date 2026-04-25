# PokeSnipr

Static MVP for a Pokemon card marketplace aggregator with safe quick-buy links.

## What this includes

- Unified listing feed across mock marketplaces
- Optional live eBay ingestion through a Vercel serverless function
- Search, filter, sort, and watchlist behavior
- Deal-score style ranking
- Outbound `Quick Buy` and `Quick Bid` links
- Telegram bot/webhook scaffolding with preview payloads and command deck UI
- Product guidance for evolving the mock into a real ingestion platform

## Why this version is safe

This starter does **not** automate checkout, log into user marketplace accounts, or scrape credentials. It models the safer pattern:

- ingest listings through approved APIs or feeds
- normalize and rank them
- send users to the original marketplace to complete purchase

## Run it

Open [`index.html`](/Users/hectorruiz/Documents/New%20project/pokemon-market-hub/index.html) in a browser.

If you want a local server:

```bash
cd "/Users/hectorruiz/Documents/New project/pokemon-market-hub"
python3 -m http.server 8080
```

Then visit `http://localhost:8080`.

## Live ingestion

`PokeSnipr` now includes [`api/listings.js`](/Users/hectorruiz/Documents/New%20project/pokemon-market-hub/api/listings.js), which can fetch live eBay listing data through the official Browse API when these Vercel environment variables are configured:

- `EBAY_CLIENT_ID`
- `EBAY_CLIENT_SECRET`

Without those credentials, the app automatically falls back to the seeded listing set so the UI still works.

## Telegram expansion

`PokeSnipr` now includes a bigger Telegram-ready scaffold:

- `api/telegram-preview.js`
  Returns a preview payload for bot alerts and Mini App style messages.
- `api/telegram-webhook.js`
  Accepts Telegram webhook posts and replies to basic commands.
- `api/telegram-set-webhook.js`
  Calls Telegram's `setWebhook` API once your bot token is configured.

To finish the real connection in Vercel, add:

- `TELEGRAM_BOT_TOKEN`
- `PUBLIC_SITE_URL`

Recommended value for `PUBLIC_SITE_URL`:

- `https://pokesnipr.com`

Once those environment variables exist, you can POST to `/api/telegram-set-webhook` to attach the bot to your live deployment.

## Domain

The Vercel project is attached to `pokesnipr.com` and `www.pokesnipr.com`, but DNS still needs to be pointed at Vercel. See [`DOMAIN_SETUP.md`](/Users/hectorruiz/Documents/New%20project/pokemon-market-hub/DOMAIN_SETUP.md).

## Next upgrades

1. Replace the mock `listings` array in [`script.js`](/Users/hectorruiz/Documents/New%20project/pokemon-market-hub/script.js) with real marketplace ingestors.
2. Add a backend with caching, deduping, and auth.
3. Add alerts and saved searches before attempting deeper marketplace integrations.
