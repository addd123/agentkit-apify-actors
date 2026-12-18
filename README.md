# AgentKit Apify Actors — Zero-PII Web Auditing, Feed Monitoring, Document-to-RAG, Link Health & ATS Jobs

[![Apify Profile](https://img.shields.io/badge/Apify-multicoloured__molasses-00B67A?style=flat-square&logo=apify)](https://apify.com/multicoloured_molasses)
[![Zero-PII](https://img.shields.io/badge/Privacy-Zero--PII%20by%20Default-1E293B?style=flat-square)](./SECURITY.md)
[![MCP Ready](https://img.shields.io/badge/MCP-Streamable%20HTTP%20%26%20Stdio-6366F1?style=flat-square)](#mcp-quickstart-claude-desktop-cursor--ai-agents)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg?style=flat-square)](./LICENSE)

**AgentKit** (`multicoloured_molasses`) builds privacy-first, white-hat [Apify Actors](https://apify.com/multicoloured_molasses) engineered for **AI/RAG pipelines**, **DevOps & Security monitoring**, and **no-code automation** (`n8n`, `Make.com`, and **Model Context Protocol** clients).

Every Actor runs with **Zero-PII defaults**, **SSRF & single-lookup DNS-pinning guards**, strict **`robots.txt` compliance**, and **Pay-Per-Event pricing with a $0 start fee**—so you only pay for successful extractions and audits.

> **Repository Scope:** This repository contains public documentation, MCP configurations, importable `n8n` workflows, `Make.com` setup guides, and copy-paste Python / Node.js / cURL examples. All Actors execute on the Apify Cloud platform.

---

## Live Actor Catalog & Pricing

| Actor | Title & Primary Use Cases | Supported Inputs / Formats | Pay-Per-Event Pricing (`$0` Start Fee) | Docs & Store |
| --- | --- | --- | --- | --- |
| <img src="assets/icons/site-signal-auditor.png" width="24" alt=""> **`site-signal-auditor`** | **Website Tech Stack, SSL, Security & AI-Readiness Auditor**<br>SSL/TLS expiry, HTTP security headers (`0–100`, `A+..F`), 34-signature HTTP-only tech stack, SEO, `robots.txt` AI bot rules, `llms.txt`, DNS `SPF`/`DMARC`/`MX` posture, optional broken links | Public `http://` & `https://` URLs (256 MB lightweight footprint) | `domain-audited`: **`$0.004` / domain**<br>(`$4.00 / 1,000` domains) | [Docs](./actors/site-signal-auditor/README.md) · [**Run on Apify**](https://apify.com/multicoloured_molasses/site-signal-auditor) |
| <img src="assets/icons/feed-delta-monitor.png" width="24" alt=""> **`feed-delta-monitor`** | **RSS, Atom, JSON Feed & Sitemap Delta Monitor — AI Markdown**<br>Stateful cross-run delta detection (`new`/`updated`/`unchanged`), conditional HTTP `304 Not Modified`, HTML feed auto-discovery, full-article AI Markdown & RAG `chunks[]` | RSS 2.0/1.0, Atom 1.0, JSON Feed 1.0/1.1, XML Sitemaps / Sitemap Indexes, HTML `<link rel="alternate">` | `feed-checked`: **`$0.0015` / source**<br>`article-extracted`: **`$0.002` / new article**<br>*(Never charged on unchanged, filtered, blocked, or error items)* | [Docs](./actors/feed-delta-monitor/README.md) · [**Run on Apify**](https://apify.com/multicoloured_molasses/feed-delta-monitor) |
| <img src="assets/icons/doc-to-rag-markdown.png" width="24" alt=""> **`doc-to-rag-markdown`** | **PDF, DOCX, XLSX & PPTX to AI Markdown, Tables & RAG Chunks**<br>Multi-format document ingestion from URLs or inline Base64 attachments into clean AI Markdown, GFM + structured JSON `tables[]`, and provenance-aware RAG `chunks[]` | PDF, DOCX, XLSX, PPTX, CSV, HTML (`urls` or `inlineFiles` Base64) | `document-extracted`: **`$0.004` / document**<br>(`$4.00 / 1,000` documents; charged strictly on `status=ok`) | [Docs](./actors/doc-to-rag-markdown/README.md) · [**Run on Apify**](https://apify.com/multicoloured_molasses/doc-to-rag-markdown) |
| <img src="assets/icons/link-redirect-auditor.png" width="24" alt=""> **`link-redirect-auditor`** | **Broken Link, Redirect Chain, Sitemap & Schema Auditor**<br>Bulk broken-link checking (`HEAD` with `GET` fallback on `405`/`501`), step-by-step HTTP redirect chain/loop & `HTTPS -> HTTP` downgrade tracing, XXE-safe XML Sitemap/`<sitemapindex>` & same-domain BFS crawling, canonical/`hreflang`/`noindex`, JSON-LD, OpenGraph & Twitter Card validation | Public `http://` & `https://` URL lists (`url_list`), XML Sitemaps / `<sitemapindex>` (`sitemap`), or same-domain BFS (`same_domain_bfs`) | `page-audited`: **`$0.002` / audited page**<br>(`$2.00 / 1,000` pages; charged strictly on `ok` / `broken` / `redirect_loop`, never on blocks, errors, or budget skips) | [Docs](./actors/link-redirect-auditor/README.md) · [**Run on Apify**](https://apify.com/multicoloured_molasses/link-redirect-auditor) |
| <img src="assets/icons/ats-jobs-scraper.png" width="24" alt=""> **`ats-jobs-scraper`** | **ATS Jobs Scraper — Greenhouse, Lever, Ashby & Workday API**<br>59 live-verified company career boards across Greenhouse, Ashby, Lever (global & EU), SmartRecruiters & Workday; normalized salary ranges & annual USD estimates, workplace/seniority/employment/skills tags, Named KVS incremental delta mode, Zero-PII default redaction & 3-tool FastMCP stdio support | ATS shorthand (`greenhouse:stripe`, `ashby:linear`, `lever:palantir`, `smartrecruiters:BoschGroup`, `workday:salesforce.wd12/External_Career_Site`), full ATS board URLs, `companyDomains` auto-discovery, or built-in 59-board catalog | `job-extracted`: **`$0.0015` / job**<br>(`$1.50 / 1,000` jobs; strict post-push billing — `$0` for filtered, delta-skipped, duplicate, blocked, or budget-stopped jobs) | [Docs](./actors/ats-jobs-scraper/README.md) · [**Run on Apify**](https://apify.com/multicoloured_molasses/ats-jobs-scraper) |

---

## MCP Quickstart (Claude Desktop, Cursor & AI Agents)

Connect any Model Context Protocol (MCP) host directly to all five live AgentKit Actors via Apify's official MCP endpoints.

### Option 1: Streamable HTTP (`https://mcp.apify.com`)

Ideal for Claude Desktop remote connectors, web agents, and zero-install MCP hosts. Ready-to-use config: [`examples/mcp/claude-desktop-http.json`](./examples/mcp/claude-desktop-http.json).

```json
{
  "mcpServers": {
    "agentkit-apify-actors": {
      "type": "http",
      "url": "https://mcp.apify.com?tools=multicoloured_molasses/site-signal-auditor,multicoloured_molasses/feed-delta-monitor,multicoloured_molasses/doc-to-rag-markdown,multicoloured_molasses/link-redirect-auditor,multicoloured_molasses/ats-jobs-scraper",
      "headers": {
        "Authorization": "Bearer <YOUR_APIFY_TOKEN>"
      }
    }
  }
}
```

### Option 2: Local Stdio (`@apify/actors-mcp-server`)

Ideal for Cursor, Windsurf, VS Code, or Claude Desktop running local stdio servers. Ready-to-use config: [`examples/mcp/cursor-stdio.json`](./examples/mcp/cursor-stdio.json).

```json
{
  "mcpServers": {
    "agentkit-apify-actors": {
      "command": "npx",
      "args": [
        "-y",
        "@apify/actors-mcp-server",
        "--tools",
        "multicoloured_molasses/site-signal-auditor,multicoloured_molasses/feed-delta-monitor,multicoloured_molasses/doc-to-rag-markdown,multicoloured_molasses/link-redirect-auditor,multicoloured_molasses/ats-jobs-scraper"
      ],
      "env": {
        "APIFY_API_KEY": "<YOUR_APIFY_TOKEN>"
      }
    }
  }
}
```

---

## Architecture & Trust

AgentKit Actors are designed for security-conscious engineering teams and automated production pipelines:

1. **Zero-PII by Default:**
   - `site-signal-auditor` maps `MX` hosts strictly to provider categories (e.g., `Google Workspace`, `Microsoft 365`), discards DMARC `rua`/`ruf` contact emails, and extracts only Schema.org `@type` classifications—never personal emails, names, phone numbers, or cookie values.
   - `feed-delta-monitor` excludes feed `<author>`, `<dc:creator>`, `<managingEditor>`, and JSON Feed `author`/`authors` fields while redacting incidental emails and phone numbers across extracted text.
   - `doc-to-rag-markdown` ships with `redactPii: true` by default, scrubbing emails (`[REDACTED_EMAIL]`), phone numbers (`[REDACTED_PHONE]`), and `mailto:`/`tel:` URIs across `title`, `markdown`, `tables[]`, `chunks[]`, and metadata without emitting document author/modifier properties.
   - `link-redirect-auditor` enables `redactPii: true` by default to redact emails, phone numbers, JWTs, Bearer tokens, API keys, and national IDs across extracted metadata and errors while skipping and counting `mailto:`, `tel:`, `javascript:`, and `#` links without storing raw addresses or phone numbers.
   - `ats-jobs-scraper` enables `redactPii: true` by default, redacting personal email addresses (`[REDACTED_EMAIL]`), phone numbers (`[REDACTED_PHONE]`), and SSNs/national IDs (`[REDACTED_ID]`) in unstructured job descriptions while preserving trailing punctuation and keeping public `job_url`, `apply_url`, and `company_name` intact.
2. **SSRF & Single-Lookup DNS-Pinning:**
   - Restricts schemes strictly to `http` and `https`.
   - Resolves DNS once per hop, blocks loopback, RFC 1918 private, link-local, cloud metadata (`169.254.169.254`), CGNAT, multicast, reserved, IPv4-mapped IPv6, NAT64, and obfuscated (hex/octal/integer) IP ranges, and pins outbound TCP/TLS connections with preserved `server_hostname` TLS/SNI verification and pool isolation to the validated public IP—preventing DNS-rebinding TOCTOU across redirects, outbound link checks, and discovered company career links.
3. **`robots.txt` Compliance (Fail-Closed):**
   - Inspects origin `/robots.txt` prior to requesting target content or running `companyDomains` auto-discovery (including destination origins across cross-origin redirects), stopping cleanly when disallowed or failing closed on `5xx` (plus `401`/`403` and network errors during `ats-jobs-scraper` auto-discovery).
4. **Parser & Payload Hardening (XXE, Zip-Bomb & Size Caps):**
   - XML feeds, sitemaps (`defusedxml` XXE / Billion-Laughs DTD protection), and Office Open XML containers enforce strict entity-expansion protections and compressed-to-uncompressed Zip-Bomb / byte-size caps (`maxDownloadMb`; `10 MB` JSON and `2 MB` HTML caps on `ats-jobs-scraper`).
5. **Transparent Pay-Per-Event Economics (`$0` Start Fee):**
   - No monthly subscription or actor start charge.
   - Failed downloads, corrupt/encrypted files, Zip-Bomb rejections, `robots.txt` blocks, SSRF blocks, filtered-out or delta-skipped jobs, and unchanged feed items are **never** charged an extraction event.

---

## Automation Integrations & Code Examples

### 1. Importable n8n Workflows
Import any template directly into **n8n** (*Workflows -> Import from File*) and insert your Apify token or credential:
- **Weekly Security & SSL Digest:** [`examples/n8n/site-security-weekly-audit.json`](./examples/n8n/site-security-weekly-audit.json)
- **Scheduled Feed-to-Vector-DB RAG Pipeline:** [`examples/n8n/feed-delta-to-rag-pipeline.json`](./examples/n8n/feed-delta-to-rag-pipeline.json)
- **Webhook Document-to-Markdown & Table Extractor:** [`examples/n8n/doc-to-rag-markdown-webhook.json`](./examples/n8n/doc-to-rag-markdown-webhook.json)
- **Weekly Broken Link, Redirect & Sitemap Health Audit:** [`examples/n8n/link-redirect-weekly-health-audit.json`](./examples/n8n/link-redirect-weekly-health-audit.json)
- **Daily ATS Jobs Incremental Delta Monitor:** [`examples/n8n/ats-jobs-daily-delta-monitor.json`](./examples/n8n/ats-jobs-daily-delta-monitor.json)

### 2. Make.com Integration Guide
- Step-by-step setup for **Apify** modules and **HTTP — Make a request** (`run-sync-get-dataset-items`) across all five Actors, including Base64 attachment mapping: [`examples/make/README.md`](./examples/make/README.md).

### 3. Developer Quickstart (Python, Node.js & cURL)
Export your token (`export APIFY_TOKEN="<YOUR_APIFY_TOKEN>"`) and run any Actor synchronously against the Apify v2 REST API:

- **Python 3.10+ (stdlib only, zero dependencies):** [`examples/python/run_actors.py`](./examples/python/run_actors.py)
  ```bash
  python examples/python/run_actors.py --actor site-signal --url https://example.com
  python examples/python/run_actors.py --actor feed-delta --url https://www.jsonfeed.org/feed.json --extract-full-content --chunk-max-tokens 400
  python examples/python/run_actors.py --actor doc-to-rag --url https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf
  python examples/python/run_actors.py --actor link-audit --url https://example.com
  python examples/python/run_actors.py --actor ats-jobs-scraper --board greenhouse:stripe --board ashby:linear --max-jobs 25
  ```
- **Node.js 18+ (ESM `fetch`):** [`examples/node/run_actors.mjs`](./examples/node/run_actors.mjs)
  ```bash
  node examples/node/run_actors.mjs --actor site-signal --url https://example.com
  node examples/node/run_actors.mjs --actor feed-delta --url https://www.jsonfeed.org/feed.json --extract-full-content --chunk-max-tokens 400
  node examples/node/run_actors.mjs --actor doc-to-rag --url https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf
  node examples/node/run_actors.mjs --actor link-audit --url https://example.com
  node examples/node/run_actors.mjs --actor ats-jobs-scraper --board greenhouse:stripe --board ashby:linear --max-jobs 25
  ```
- **cURL Shell Quickstart:** [`examples/curl/quickstart.sh`](./examples/curl/quickstart.sh)
  ```bash
  bash examples/curl/quickstart.sh site-signal
  bash examples/curl/quickstart.sh link-audit
  bash examples/curl/quickstart.sh ats-jobs-scraper
  ```

---

## Repository Map

```text
.
├── README.md                                       # Overview, pricing table, MCP quickstart & trust architecture
├── LICENSE                                         # MIT License (AgentKit)
├── SECURITY.md                                     # Zero-PII policy & private vulnerability disclosure
├── actors/
│   ├── site-signal-auditor/README.md               # Website Tech Stack, SSL, Security & AI-Readiness Auditor docs
│   ├── feed-delta-monitor/README.md                # RSS, Atom, JSON Feed & Sitemap Delta Monitor docs
│   ├── doc-to-rag-markdown/README.md               # PDF, DOCX, XLSX & PPTX to AI Markdown, Tables & RAG Chunks docs
│   ├── link-redirect-auditor/README.md             # Broken Link, Redirect Chain, Sitemap & Schema Auditor docs
│   └── ats-jobs-scraper/README.md                  # Greenhouse, Ashby, Lever, SmartRecruiters & Workday jobs scraper docs
├── assets/
│   └── icons/                                      # 512x512 Store icons for all 5 Apify Actors
│       ├── site-signal-auditor.png
│       ├── feed-delta-monitor.png
│       ├── doc-to-rag-markdown.png
│       ├── link-redirect-auditor.png
│       └── ats-jobs-scraper.png
└── examples/
    ├── mcp/
    │   ├── claude-desktop-http.json                # Streamable HTTP MCP config (https://mcp.apify.com)
    │   └── cursor-stdio.json                       # Local stdio MCP config (@apify/actors-mcp-server)
    ├── n8n/
    │   ├── site-security-weekly-audit.json         # Importable n8n weekly domain & SSL audit workflow
    │   ├── feed-delta-to-rag-pipeline.json         # Importable n8n delta feed -> RAG chunk pipeline
    │   ├── doc-to-rag-markdown-webhook.json        # Importable n8n webhook -> Document Markdown/Table extractor
    │   ├── link-redirect-weekly-health-audit.json  # Importable n8n weekly broken link, redirect & sitemap audit workflow
    │   └── ats-jobs-daily-delta-monitor.json       # Importable n8n daily incremental ATS job delta monitor workflow
    ├── make/
    │   └── README.md                               # Make.com module & HTTP request setup guide
    ├── python/
    │   └── run_actors.py                           # Stdlib-only Python 3.10+ CLI for all 5 Actors
    ├── node/
    │   └── run_actors.mjs                          # Node.js 18+ ESM CLI for all 5 Actors
    └── curl/
        └── quickstart.sh                           # Copy-paste cURL commands using $APIFY_TOKEN
```

---

## Related Documentation & Governance

- [Site Signal Auditor Documentation](./actors/site-signal-auditor/README.md)
- [Feed Delta Monitor Documentation](./actors/feed-delta-monitor/README.md)
- [Doc to RAG Markdown Documentation](./actors/doc-to-rag-markdown/README.md)
- [Broken Link, Redirect Chain, Sitemap & Schema Auditor Documentation](./actors/link-redirect-auditor/README.md)
- [ATS Jobs Scraper Documentation](./actors/ats-jobs-scraper/README.md)
- [Security & Zero-PII Policy](./SECURITY.md)
- [MIT License](./LICENSE)
