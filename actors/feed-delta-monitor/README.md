# RSS, Atom, JSON Feed & Sitemap Delta Monitor — AI Markdown (`feed-delta-monitor`)

> **Apify Store:** [Run `multicoloured_molasses/feed-delta-monitor` on Apify](https://apify.com/multicoloured_molasses/feed-delta-monitor)  
> **Actor ID:** `multicoloured_molasses/feed-delta-monitor` (`multicoloured_molasses~feed-delta-monitor` in Apify v2 REST URLs)

A **100% white-hat, Zero-PII** Apify Actor that monitors **RSS 2.0/1.0, Atom 1.0, JSON Feed 1.0/1.1, and XML Sitemaps / Sitemap Indexes** (with HTML `<link rel="alternate">` auto-discovery), tracks persistent cross-run state with **conditional HTTP `304 Not Modified`** checks, and emits clean **LLM/RAG Markdown + deterministic token chunks (`chunks[]`)** exclusively for new or updated entries.

---

## Key Capabilities

| Capability | Details |
| --- | --- |
| **Multi-Format Feed & Sitemap Parsing** | Supports **RSS 2.0 & 1.0 (RDF)**, **Atom 1.0**, **JSON Feed 1.0 & 1.1**, and **XML Sitemap (`<urlset>`) / Sitemap Index (`<sitemapindex>`)** |
| **HTML Auto-Discovery** | When `autoDiscover: true` and a URL returns HTML, scans `<head>` `<link rel="alternate">` tags (`application/rss+xml`, `application/atom+xml`, `application/feed+json`, `application/json`) and falls back to `/sitemap.xml` |
| **Stateful Deduplication & HTTP `304`** | Persists `etag`, `last_modified`, `resolved_feed_url`, and item content hashes in Named Key-Value Store `feed-delta-state-{monitorId}`; sends `If-None-Match` / `If-Modified-Since` to skip unchanged sources with HTTP `304` |
| **Delta Classification (`new` / `updated` / `unchanged`)** | Suppresses unchanged entries when `onlyChanges: true` so downstream RAG pipelines receive only fresh or modified items |
| **AI Markdown & RAG Chunking** | Optional full-article extraction (`extractFullContent: true`) converts article HTML into clean Markdown and token-bounded `chunks[]` with `heading`, `token_estimate`, and `chunk_sha256` |
| **Zero-PII, `robots.txt`, SSRF & XXE Defense** | Omits author/creator/editor fields, scrubs incidental emails and phone numbers (`[REDACTED_EMAIL]`, `[REDACTED_PHONE]`), enforces XML XXE protections, respects `robots.txt`, and pins DNS lookups to validated public IPs |

---

## Pay-Per-Event Pricing

| Event Key | Price | Billing Rule |
| --- | --- | --- |
| **Actor Start Fee** | **`$0.00`** | No upfront start fee |
| **`feed-checked`** | **`$0.0015` / source** | Charged once per feed, sitemap, or website source checked (including conditional HTTP `304` checks and auto-discovery) |
| **`article-extracted`** | **`$0.002` / extracted new article** | Charged once per emitted new/updated item when `extractFullContent: true` and article extraction succeeds (`article_status=ok`). **Never** charged on unchanged items, filtered items, `robots.txt`/SSRF blocks, or fetch errors |

---

## Input Parameters

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| `urls` | `string[]` | *(required)* | Feed, XML sitemap, or website homepage URLs (minimum 1) |
| `monitorId` | `string` | `"default"` | Namespace suffix for the persistent Named KV Store (`feed-delta-state-{monitorId}`) |
| `autoDiscover` | `boolean` | `true` | Auto-discover feeds from HTML `<link rel="alternate">` tags or `/sitemap.xml` |
| `stateful` | `boolean` | `true` | Persist `ETag`, `Last-Modified`, and item hashes across runs |
| `onlyChanges` | `boolean` | `true` | Emit only `new` and `updated` items (suppress `unchanged` items) |
| `resetState` | `boolean` | `false` | Clear stored state for the submitted URLs before checking |
| `extractFullContent` | `boolean` | `false` | Fetch each emitted item's linked URL and convert full article HTML into clean AI Markdown |
| `chunkMaxTokens` | `integer` | `0` | Split emitted Markdown into token-bounded RAG chunks when `> 0` (`0–4096`) |
| `chunkOverlapTokens` | `integer` | `50` | Token overlap between adjacent chunks (`0–512`) |
| `sinceHours` | `integer` | `0` | Filter to items published within the last N hours (`0` disables age filter) |
| `keywords` | `string[]` | `[]` | Optional case-insensitive keyword filter across title, summary, and content |
| `maxItemsPerFeed` | `integer` | `25` | Maximum items inspected per feed source |
| `maxChildSitemaps` | `integer` | `5` | Maximum child sitemaps traversed for a `<sitemapindex>` |
| `checkRobotsTxt` | `boolean` | `true` | Enforce `/robots.txt` prior to full-article fetching |
| `concurrency` | `integer` | `5` | Maximum concurrent source/article requests |
| `timeoutSeconds` | `integer` | `15` | Per-request timeout in seconds |
| `includeSummary` | `boolean` | `true` | Write run telemetry to the Key-Value Store `SUMMARY` record |

### Input JSON Example

```json
{
  "urls": [
    "https://github.com/apify/apify-sdk-python/releases.atom",
    "https://www.jsonfeed.org/feed.json"
  ],
  "monitorId": "engineering-radar",
  "autoDiscover": true,
  "stateful": true,
  "onlyChanges": true,
  "resetState": false,
  "extractFullContent": true,
  "chunkMaxTokens": 400,
  "chunkOverlapTokens": 50,
  "sinceHours": 0,
  "keywords": [],
  "maxItemsPerFeed": 25,
  "maxChildSitemaps": 5,
  "checkRobotsTxt": true,
  "concurrency": 5,
  "timeoutSeconds": 15,
  "includeSummary": true
}
```

---

## Output Schema & Sample Dataset Record

When `onlyChanges: true` and nothing has changed since the prior run, the Dataset returns `[]` cleanly. Each newly discovered or updated entry returns a structured record ready for vector database ingestion:

```json
{
  "source_url": "https://www.jsonfeed.org/feed.json",
  "discovered_feed_url": null,
  "feed_format": "json_feed",
  "item_key": "http://jsonfeed.micro.blog/2020/08/07/json-feed-version.html",
  "content_sha256": "5ac0a656d4a51e0ffc8e312ca9da7411fc02a7fca94fcfb5f001b6a64f3dadab",
  "change_type": "new",
  "title": "JSON Feed version 1.1",
  "url": "https://www.jsonfeed.org/2020/08/07/json-feed-version.html",
  "published_at": "2020-08-07T16:44:36Z",
  "summary": "We've updated the spec to [version 1.1](https://jsonfeed.org/version/1.1). Clients that parse HTML to discover feeds should prefer application/feed+json.",
  "markdown": "We've updated the spec to [version 1.1](https://jsonfeed.org/version/1.1). It's a minor update to JSON Feed, clarifying a few things in the spec.\n\nFor version 1.1, clients should prefer `application/feed+json` while still falling back to `application/json`.",
  "word_count": 37,
  "token_estimate": 58,
  "chunks": [
    {
      "chunk_index": 0,
      "heading": null,
      "text": "We've updated the spec to [version 1.1](https://jsonfeed.org/version/1.1). It's a minor update to JSON Feed, clarifying a few things in the spec.\n\nFor version 1.1, clients should prefer `application/feed+json` while still falling back to `application/json`.",
      "token_estimate": 58,
      "chunk_sha256": "67553b2e462ba46f1396dfd7683df822879025eedd8756fdccb1f3cdb7a1210d"
    }
  ],
  "tags": [],
  "checked_at": "2026-12-14T03:55:48.749938Z",
  "http_status": 200,
  "not_modified": false,
  "article_status": "ok",
  "article_robots_allowed": true,
  "error_message": null
}
```

---

## Ideal Workflows & Ready-to-Use Templates

- **Incremental Vector DB / RAG Sync:** Run every 15–60 minutes with a fixed `monitorId` and `chunkMaxTokens: 400`, then upsert `chunks[]` using `${item_key}:${chunk.chunk_index}` and `chunk.chunk_sha256` as deterministic idempotency keys — see [`../../examples/n8n/feed-delta-to-rag-pipeline.json`](../../examples/n8n/feed-delta-to-rag-pipeline.json).
- **Release & Changelog Watchers:** Track GitHub `.atom` release feeds, engineering blogs, or XML sitemaps filtered by `keywords` and `sinceHours`.
- **No-Code Digests (Make.com):** Trigger notifications or Slack summaries only on `change_type` = `new` or `updated` — see [`../../examples/make/README.md`](../../examples/make/README.md).
- **AI Agent Tooling (MCP):** Query live feed updates inside Claude Desktop or Cursor — see [`../../examples/mcp/claude-desktop-http.json`](../../examples/mcp/claude-desktop-http.json) and [`../../examples/mcp/cursor-stdio.json`](../../examples/mcp/cursor-stdio.json).
- **CLI / SDK Scripts:** [`../../examples/python/run_actors.py`](../../examples/python/run_actors.py) · [`../../examples/node/run_actors.mjs`](../../examples/node/run_actors.mjs) · [`../../examples/curl/quickstart.sh`](../../examples/curl/quickstart.sh).
