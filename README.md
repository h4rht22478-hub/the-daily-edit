# The Daily Edit — MVP

A responsive React + Vite web app with an Express RSS ingestion service.

## Run locally

Requirements: Node.js 18+.

```bash
npm install
cp .env.example .env
npm run dev
```

Open http://localhost:5173

The frontend runs on Vite; `/api` requests are proxied to the Express service on port 8787.

## Connect your publishers

Edit `server/sources.js`. Add a public RSS or Atom URL to each source's `feedUrl` field, preserving the existing source order. Example:

```js
{ id: "example", name: "Example News", feedUrl: "https://example.com/rss.xml", enabled: true }
```

The API refreshes feeds on demand and caches the combined result for five minutes. It normalizes titles and removes exact-title duplicates. Some publishers may restrict feeds, require licensing, or change feed URLs; use only feeds and APIs you are entitled to access. This MVP does not bypass paywalls.

## What's included

- Premium newspaper-inspired responsive interface
- Your eight selected publishers in the agreed order
- All 13 editorial desks
- Search, publisher filter, saved stories (browser local storage)
- Server-side RSS/Atom ingestion, five-minute cache, exact-title deduplication
- Original-source links and feed connection diagnostics

## Not yet included

- Verified live feed URLs for each publisher
- AI-written summaries, perspective comparison, fact/opinion classification
- Semantic/story-cluster deduplication and developing-story timelines
- User accounts, cross-device sync, production hosting and monitoring

These require publisher feed/API permissions and, for AI features, a configured model API key and backend implementation. The current feed excerpt is publisher-provided text, not an AI summary.

## Production build

```bash
npm run build
npm start
```

Serve the generated `dist` folder from a static host or configure Express/reverse-proxy hosting. For a public deployment, add persistent storage, rate limiting, secure secrets, monitoring, and publisher/API compliance review.


## Feed connection status (November 2026)

The project is preconfigured with feed URLs for the eight selected publishers: RTÉ News, The Race, The New York Times, BBC News, Financial Times, Sky News, The Independent, and Irish Examiner. Reuters, AP News, and CorkBeo have been removed from this build. Publisher feed availability and terms can change.
