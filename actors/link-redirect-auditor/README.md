# Broken Link, Redirect Chain, Sitemap & Schema Auditor (`link-redirect-auditor`)

> **Apify Store:** [Run `multicoloured_molasses/link-redirect-auditor` on Apify](https://apify.com/multicoloured_molasses/link-redirect-auditor)  
> **Actor ID:** `multicoloured_molasses/link-redirect-auditor` (`multicoloured_molasses~link-redirect-auditor` in Apify v2 REST URLs)

A **100% white-hat, Zero-PII** Apify Actor for **bulk broken link checking**, **step-by-step HTTP redirect chain & loop tracing**, **XXE-safe XML Sitemap & same-domain BFS crawling**, **canonical / `hreflang` / `robots` auditing**, and **JSON-LD, OpenGraph & Twitter Card validation**—engineered for **CI/CD release gates**, **SEO agencies**, and **automated `n8n` / `Make.com` / MCP monitoring workflows**.

---

## Key Capabilities

| Audit Pillar | Details |
| --- | --- |
| **Bulk Broken Link Checking** | Audits `<a href>` links per page (bounded by `maxLinksPerPage` and optional `includeExternalLinks`), sending HTTP `HEAD` with automatic `GET` fallback on `405`/`501`, while skipping & counting `mailto:`, `tel:`, `javascript:`, and `#` fragments without storing raw emails or phone numbers |
| **Redirect Chain, Loop & Downgrade Tracing** | Captures every hop across `301`, `302`, `303`, `307`, and `308` redirects (`step`, `url`, `status_code`, `location`, `resolved_ip`, `latency_ms`, `is_permanent`, `is_temporary`, `is_https_downgrade`), detects cycles (`redirect_loop`), enforces `maxRedirects`, and flags `HTTPS -> HTTP` security downgrades (`https_downgrade`) |
| **XML Sitemap & Same-Domain BFS Crawling** | Supports `crawlMode`: `url_list` (direct batch), `sitemap` (`defusedxml` XXE / Billion-Laughs DTD-safe `<urlset>` & `<sitemapindex>` traversal), and `same_domain_bfs` (bounded same-domain discovery) |
| **Canonical, `hreflang` & Robots Directives** | Evaluates `canonical_url`, `canonical_matches_final_url`, `canonical_is_cross_domain`, `hreflang` annotations, `meta_robots`, `x_robots_tag`, and `is_noindex` |
| **Structured Data & Social Cards** | Validates JSON-LD syntax and `@type` entries (`json_ld_count`, `json_ld_valid_count`, `json_ld_invalid_count`, `json_ld_types`, `json_ld_errors`) alongside OpenGraph (`open_graph`) and Twitter Card (`twitter_card`) metadata |
| **Deterministic Health Scoring & Fleet Summary** | Computes a deterministic `health_score` (`0–100`) and machine-readable `issues[]` list per page, plus an aggregated Key-Value Store `SUMMARY` (`includeSummary: true`) |
| **Zero-PII, SSRF Pinning & `robots.txt`** | Enables `redactPii: true` by default across extracted metadata and errors, enforces single-lookup DNS-pinning + TLS/SNI pool isolation against private/loopback/metadata IPs, and checks origin `/robots.txt` (`404` allows, `5xx` fails closed) |

---

## Pay-Per-Event Pricing & Billing Fairness

Simple flat Pay-Per-Event pricing with a **`$0.00` start fee** (`$2.00 / 1,000` audited pages):

| Outcome / Condition | Charged Event | Cost | Policy |
| --- | --- | --- | --- |
| **Completed public target audit** (`status` in `["ok", "broken", "redirect_loop"]`) | `page-audited` | **`$0.002` / page** | Charged strictly once per completed public target URL audit |
| **SSRF block** (`blocked_ssrf`) | *(none)* | **`$0.00`** | Never charged when target or redirect resolves to private/blocked IP space |
| **`robots.txt` disallow / fail-closed `5xx`** (`blocked_robots`) | *(none)* | **`$0.00`** | Never charged when origin `/robots.txt` forbids access |
| **Invalid URL, DNS, timeout, or TLS fetch error** (`error`) | *(none)* | **`$0.00`** | Never charged on transport or invalid-target failures |
| **Budget-limit skip** (`maxTotalChargeUsd` reached) | *(none)* | **`$0.00`** | Stops cleanly before exceeding your configured USD budget cap |

---

## Input Parameters

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| `urls` | `string[]` | `["https://example.com"]` | Target page URLs (`url_list`), XML sitemap URLs (`sitemap`), or seed URLs (`same_domain_bfs`) |
| `crawlMode` | `string` | `"url_list"` | Crawl strategy: `"url_list"`, `"sitemap"`, or `"same_domain_bfs"` |
| `maxPages` | `integer` | `25` | Maximum pages to audit per run (`1–500`) |
| `maxRedirects` | `integer` | `10` | Maximum redirect hops followed per URL (`1–20`) |
| `checkOutboundLinks` | `boolean` | `true` | Audit `<a href>` links extracted from each HTML page |
| `maxLinksPerPage` | `integer` | `50` | Maximum unique outbound links checked per page (`0–200`) |
| `includeExternalLinks` | `boolean` | `true` | Include cross-domain outbound links when `checkOutboundLinks` is `true` |
| `extractStructuredData` | `boolean` | `true` | Parse JSON-LD, OpenGraph, and Twitter Card metadata |
| `redactPii` | `boolean` | `true` | Redact emails, phone numbers, JWTs, Bearer tokens, API keys, and national IDs across extracted fields and errors |
| `checkRobotsTxt` | `boolean` | `true` | Evaluate origin `/robots.txt` prior to auditing (`404` allows, `5xx` fails closed) |
| `timeoutSeconds` | `integer` | `15` | Per-request timeout in seconds (`3–60`) |
| `maxDownloadMb` | `integer` | `5` | Streaming download cap per target in MB (`1–20`) |
| `concurrency` | `integer` | `5` | Maximum concurrent page audits (`1–10`) |
| `includeSummary` | `boolean` | `true` | Write fleet-level `AuditRunSummary` JSON to Key-Value Store `SUMMARY` |
| `maxTotalChargeUsd` | `number \| null` | `null` | Optional USD budget cap (`$0.002` per audited page) |

### Input JSON Examples

#### 1. `url_list` (Batch URL & Outbound Link Audit)

```json
{
  "urls": [
    "https://example.com",
    "https://example.com/pricing"
  ],
  "crawlMode": "url_list",
  "maxPages": 25,
  "maxRedirects": 10,
  "checkOutboundLinks": true,
  "maxLinksPerPage": 50,
  "includeExternalLinks": true,
  "extractStructuredData": true,
  "redactPii": true,
  "checkRobotsTxt": true,
  "timeoutSeconds": 15,
  "maxDownloadMb": 5,
  "concurrency": 5,
  "includeSummary": true
}
```

#### 2. `sitemap` (XML Sitemap / `<sitemapindex>` Audit with Budget Cap)

```json
{
  "urls": [
    "https://example.com/sitemap.xml"
  ],
  "crawlMode": "sitemap",
  "maxPages": 100,
  "maxRedirects": 10,
  "checkOutboundLinks": true,
  "maxLinksPerPage": 25,
  "includeExternalLinks": false,
  "extractStructuredData": true,
  "redactPii": true,
  "checkRobotsTxt": true,
  "timeoutSeconds": 15,
  "maxDownloadMb": 5,
  "concurrency": 5,
  "includeSummary": true,
  "maxTotalChargeUsd": 0.2
}
```

#### 3. `same_domain_bfs` (Same-Domain Crawl from Seed URL)

```json
{
  "urls": [
    "https://example.com/"
  ],
  "crawlMode": "same_domain_bfs",
  "maxPages": 50,
  "maxRedirects": 10,
  "checkOutboundLinks": true,
  "maxLinksPerPage": 50,
  "includeExternalLinks": true,
  "extractStructuredData": true,
  "redactPii": true,
  "checkRobotsTxt": true,
  "timeoutSeconds": 15,
  "maxDownloadMb": 5,
  "concurrency": 5,
  "includeSummary": true
}
```

---

## Output Schema & Sample Records

### Dataset Item (`PageAuditRecord`)

Each audited target emits a normalized record to the default Dataset:

```json
{
  "url": "https://example.com",
  "final_url": "https://example.com/",
  "status": "ok",
  "status_code": 200,
  "content_type": "text/html",
  "health_score": 95,
  "robots_allowed": true,
  "redirect_count": 0,
  "has_redirect_loop": false,
  "too_many_redirects": false,
  "https_downgrade": false,
  "redirect_chain": [
    {
      "step": 1,
      "url": "https://example.com",
      "status_code": 200,
      "location": null,
      "resolved_ip": "172.66.147.243",
      "latency_ms": 141.23,
      "is_permanent": false,
      "is_temporary": false,
      "is_https_downgrade": false
    }
  ],
  "title": "Example Domain",
  "meta_description": null,
  "lang": "en",
  "meta_robots": null,
  "x_robots_tag": null,
  "is_noindex": false,
  "canonical_url": null,
  "canonical_matches_final_url": null,
  "canonical_is_cross_domain": false,
  "hreflang": [],
  "structured_data": {
    "json_ld_count": 0,
    "json_ld_valid_count": 0,
    "json_ld_invalid_count": 0,
    "json_ld_types": [],
    "json_ld_errors": [],
    "open_graph": {},
    "twitter_card": {}
  },
  "links_checked_count": 0,
  "broken_links_count": 0,
  "ssrf_blocked_links_count": 0,
  "skipped_non_http_links_count": 0,
  "outbound_links": [],
  "issues": [
    "missing_canonical"
  ],
  "pii_redactions": 0,
  "error": null,
  "audited_at": "2026-12-14T06:20:35Z"
}
```

### Key-Value Store `SUMMARY` (`AuditRunSummary`)

When `includeSummary: true`, the default Key-Value Store stores a run-wide `SUMMARY` JSON object:

```json
{
  "actor_version": "1.0.0",
  "crawl_mode": "url_list",
  "total_submitted": 3,
  "processed_count": 3,
  "ok_count": 1,
  "broken_count": 0,
  "redirect_loop_count": 0,
  "blocked_ssrf_count": 1,
  "blocked_robots_count": 0,
  "error_count": 1,
  "pii_redactions_count": 0,
  "total_outbound_links_checked": 0,
  "total_broken_links_found": 0,
  "pay_per_event_active": false,
  "charged_page_events": 1,
  "stopped_on_budget_limit": false,
  "average_health_score": 31.67,
  "issue_counts": {
    "fetch_error": 1,
    "missing_canonical": 1,
    "ssrf_blocked": 1
  },
  "sitemap_errors": [],
  "generated_at": "2026-12-14T06:20:35Z"
}
```

### Key Dataset Fields Reference

| Field | Description |
| --- | --- |
| `status` | Audit outcome: `"ok"`, `"broken"`, `"redirect_loop"`, `"blocked_ssrf"`, `"blocked_robots"`, or `"error"` |
| `health_score` | Deterministic `0–100` score penalized by broken status, redirect loops/excess hops, `https_downgrade`, broken outbound links, canonical/robots issues, and invalid JSON-LD |
| `redirect_chain` | Ordered list of hops (`step`, `url`, `status_code`, `location`, `resolved_ip`, `latency_ms`, `is_permanent`, `is_temporary`, `is_https_downgrade`) |
| `https_downgrade` | `true` if any redirect transitions from `https://` to `http://` |
| `canonical_*` & `is_noindex` | Canonical presence, final-URL match, cross-domain flag, and `meta_robots` / `X-Robots-Tag` `noindex` detection |
| `structured_data` | Validated JSON-LD counts/types/errors plus OpenGraph and Twitter Card maps |
| `links_checked_count` / `broken_links_count` | Counts of audited outbound HTTP/HTTPS links and failed targets (`skipped_non_http_links_count` tracks `mailto:`/`tel:`/`javascript:`/`#` without storing PII) |
| `issues` | Machine-readable diagnostic codes (e.g., `missing_canonical`, `broken_outbound_links`, `redirect_loop`, `https_downgrade`) |

---

## CI/CD, SEO Agency Use Cases & Ready-to-Use Templates

- **CI/CD Pre/Post-Deploy Link & Redirect Gate:** Trigger against staging/production sitemaps after deployment and fail builds when `broken_count > 0`, `redirect_loop_count > 0`, or `https_downgrade === true`.
- **SEO Agency Weekly Site Health Audit:** Schedule recurring `sitemap` audits to monitor `health_score`, `canonical_matches_final_url`, `is_noindex`, `hreflang`, and JSON-LD validation errors — see [`../../examples/n8n/link-redirect-weekly-health-audit.json`](../../examples/n8n/link-redirect-weekly-health-audit.json).
- **Domain & URL Migration Verification:** Batch-audit legacy URLs in `url_list` mode to confirm clean `301`/`308` permanent redirects, zero `302` leaks, zero loops, and zero `HTTPS -> HTTP` downgrades.
- **No-Code Automation (Make.com):** Connect Google Sheets, Airtable, Slack, or Jira directly to `run-sync-get-dataset-items` — see [`../../examples/make/README.md`](../../examples/make/README.md).
- **AI Agent Tooling (MCP):** Call `multicoloured_molasses/link-redirect-auditor` from Claude Desktop or Cursor — see [`../../examples/mcp/claude-desktop-http.json`](../../examples/mcp/claude-desktop-http.json) and [`../../examples/mcp/cursor-stdio.json`](../../examples/mcp/cursor-stdio.json).
- **CLI / SDK Scripts:** [`../../examples/python/run_actors.py`](../../examples/python/run_actors.py) · [`../../examples/node/run_actors.mjs`](../../examples/node/run_actors.mjs) · [`../../examples/curl/quickstart.sh`](../../examples/curl/quickstart.sh).
- **Direct Apify Store Launch:** [**Run on Apify Store**](https://apify.com/multicoloured_molasses/link-redirect-auditor)
