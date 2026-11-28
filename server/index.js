import "dotenv/config";
import express from "express";
import cors from "cors";
import Parser from "rss-parser";
import { sources, desks } from "./sources.js";
import path from "node:path";
import { fileURLToPath } from "node:url";
const app = express();
const parser = new Parser({ timeout: 12000, headers: { "User-Agent": "TheDailyEdit/0.1 (personal news reader)" } });
app.use(cors());
app.use(express.json());

const cache = { stories: [], fetchedAt: null, errors: [] };
const clean = (s = "") => String(s).replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
const hashTitle = (s = "") => clean(s).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();

async function refreshFeeds() {
  const active = sources.filter(s => s.enabled && s.feedUrl);
  const errors = [];
  const batches = await Promise.all(active.map(async source => {
    try {
      const feed = await parser.parseURL(source.feedUrl);
      return (feed.items || []).slice(0, 35).map(item => ({
        id: `${source.id}-${Buffer.from(item.guid || item.link || item.title || Math.random().toString()).toString("base64").slice(0, 24)}`,
        title: clean(item.title || "Untitled story"),
        excerpt: clean(item.contentSnippet || item.summary || item.content || "").slice(0, 420),
        url: item.link || "",
        source: source.name,
        sourceId: source.id,
        publishedAt: item.isoDate || item.pubDate || null,
        category: (item.categories || [])[0] || "Latest",
        author: item.creator || item.author || ""
      }));
    } catch (e) {
      errors.push({ source: source.name, message: e.message });
      return [];
    }
  }));
  const all = batches.flat().sort((a,b) => new Date(b.publishedAt || 0) - new Date(a.publishedAt || 0));
  const seen = new Set();
  cache.stories = all.filter(story => {
    const key = hashTitle(story.title);
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  cache.fetchedAt = new Date().toISOString();
  cache.errors = errors;
  return cache;
}

app.get("/api/health", (_req,res) => res.json({ ok: true, service: "The Daily Edit API" }));
app.get("/api/config", (_req,res) => res.json({ sources: sources.map(({id,name,enabled,feedUrl}) => ({id,name,enabled,connected: Boolean(feedUrl)})), desks }));
app.get("/api/stories", async (req,res) => {
  const force = req.query.refresh === "1";
  if (force || !cache.fetchedAt || Date.now() - new Date(cache.fetchedAt).getTime() > 5 * 60 * 1000) {
    await refreshFeeds();
  }
  res.json({ stories: cache.stories, fetchedAt: cache.fetchedAt, errors: cache.errors, configuredSources: sources.filter(s => s.feedUrl).length });
});
app.post("/api/refresh", async (_req,res) => {
  await refreshFeeds();
  res.json({ stories: cache.stories, fetchedAt: cache.fetchedAt, errors: cache.errors, configuredSources: sources.filter(s => s.feedUrl).length });
});


const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(express.static(path.resolve(__dirname, "../dist")));

app.get("*", (req, res, next) => {
  if (req.path.startsWith("/api/")) return next();
  res.sendFile(path.resolve(__dirname, "../dist/index.html"));
});
const port = process.env.PORT || 8787;
app.listen(port, () => console.log(`The Daily Edit API listening on http://localhost:${port}`));
