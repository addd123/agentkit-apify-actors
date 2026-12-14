# Website Tech Stack, SSL, Security & AI-Readiness Auditor (`site-signal-auditor`)

> **Apify Store:** [Run `multicoloured_molasses/site-signal-auditor` on Apify](https://apify.com/multicoloured_molasses/site-signal-auditor)  
> **Actor ID:** `multicoloured_molasses/site-signal-auditor` (`multicoloured_molasses~site-signal-auditor` in Apify v2 REST URLs)

A **100% white-hat, Zero-PII** Apify Actor that audits public websites across **SSL/TLS certificates**, **HTTP security headers**, **lightweight HTTP-only technology stack detection**, **technical SEO**, **AI-readiness (`robots.txt` AI crawler directives & `llms.txt`)**, **DNS email authentication posture (`SPF`, `DMARC`, `MX`)**, and optional **homepage broken link sampling**—running comfortably on a 256 MB footprint with no headless browser overhead.

---

## Key Capabilities

| Audit Pillar | Signals & Output |
| --- | --- |
| **SSL/TLS Certificate Posture** | `ssl_status` (`ok`, `expiring_soon` < 30 days, `expired`, `not_https`, `error`, `skipped`), certificate `issuer`, `subject_cn`, `not_after`, `days_until_expiry`, and `protocol_version` |
| **HTTP Security Headers & Grade** | `security_score` (`0–100`) and `security_grade` (`A+` through `F`) auditing HSTS, CSP, `X-Frame-Options` / `frame-ancestors`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, COOP, and `Server`/`X-Powered-By` fingerprint leaks |
| **HTTP-Only Tech Stack (256 MB RAM)** | Fast detection across CMS/frameworks, CDN/hosting, analytics, payments/commerce, and marketing widgets without browser startup latency |
| **Technical SEO & Broken Links** | `seo_score` (`0–100`), `<title>`, meta description, canonical URL, `<h1>` structure, language, Open Graph tags, Schema.org `@type` list, meta robots, and optional homepage link sampling (`checkBrokenLinks: true`) |
| **AI-Readiness Posture** | `ai_readiness_score` (`0–100`), `/robots.txt` presence & AI crawler directives (`GPTBot`, `ClaudeBot`, `Google-Extended`, `OAI-SearchBot`, `CCBot`), `sitemap.xml`, `llms.txt`, and `llms-full.txt` inspection |
| **DNS Email Authentication (Zero-PII)** | `email_auth_score` (`0–100`), `SPF` presence/policy, `DMARC` presence/policy (discarding `rua`/`ruf` emails), and `MX` records mapped strictly to mail provider categories (e.g., `Google Workspace`, `Microsoft 365`) |
| **Ethical & SSRF Protections** | `robots.txt` compliance (including cross-origin redirects and fail-closed `5xx`), single-lookup DNS-pinning anti-SSRF guard blocking private/loopback/link-local/metadata IPs, and strict Zero-PII filtering |

---

## Pay-Per-Event Pricing

| Event Key | Price | Billing Rule |
| --- | --- | --- |
| **Actor Start Fee** | **`$0.00`** | No upfront start fee |
| **`domain-audited`** | **`$0.004` / domain** (`$4.00 / 1,000` domains) | Charged once per audited target URL |

---

## Input Parameters

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| `urls` | `string[]` | *(required)* | List of public `http://` or `https://` URLs to audit (minimum 1) |
| `concurrency` | `integer` | `5` | Maximum concurrent URLs (`1–20`) |
| `timeoutSeconds` | `integer` | `15` | Per-target HTTP/TLS/DNS timeout in seconds (`1–60`) |
| `checkRobotsTxt` | `boolean` | `true` | Fetch `/robots.txt` first; stop cleanly with `robots_allowed: false` if disallowed, while inspecting AI crawler policies |
| `checkSsl` | `boolean` | `true` | Inspect HTTPS SSL/TLS certificate issuer, expiry, and TLS version |
| `checkDnsEmailAuth` | `boolean` | `true` | Inspect public DNS `SPF`, `_dmarc`, and provider-categorized `MX` records |
| `checkBrokenLinks` | `boolean` | `false` | Sample up to 20 public links on the homepage and report status `>= 400` or transport errors |
| `includeSummary` | `boolean` | `true` | Write fleet-level scores and status breakdown to the Key-Value Store `SUMMARY` record |

### Input JSON Example

```json
{
  "urls": [
    "https://example.com",
    "https://apify.com"
  ],
  "concurrency": 5,
  "timeoutSeconds": 15,
  "checkRobotsTxt": true,
  "checkSsl": true,
  "checkDnsEmailAuth": true,
  "checkBrokenLinks": false,
  "includeSummary": true
}
```

---

## Output Schema & Sample Dataset Record

Each audited URL produces a clean JSON item in the default Dataset, plus an optional fleet-wide `SUMMARY` object in the Key-Value Store (`includeSummary: true`).

```json
{
  "input_url": "https://apify.com",
  "final_url": "https://apify.com/",
  "domain": "apify.com",
  "audited_at": "2026-12-11T15:11:45.749048Z",
  "audit_status": "ok",
  "error_message": null,
  "http_status": 200,
  "resolved_ip": "3.170.221.13",
  "response_time_ms": 796.48,
  "redirect_count": 0,
  "redirect_chain": [],
  "robots_allowed": true,
  "overall_score": 89,
  "security_score": 74,
  "security_grade": "B",
  "seo_score": 100,
  "ai_readiness_score": 85,
  "email_auth_score": 100,
  "ssl_status": "ok",
  "has_llms_txt": true,
  "tech_stack_count": 5,
  "broken_links_count": 0,
  "critical_alerts": [],
  "ssl": {
    "ssl_status": "ok",
    "issuer": "Amazon",
    "subject_cn": "*.apify.com",
    "not_after": "2027-06-19T20:43:21Z",
    "days_until_expiry": 190,
    "protocol_version": "TLSv1.3",
    "error": null
  },
  "security": {
    "security_score": 74,
    "security_grade": "B",
    "security_headers": {
      "strict_transport_security": true,
      "content_security_policy": true,
      "x_frame_options": true,
      "csp_frame_ancestors": true,
      "x_content_type_options": true,
      "referrer_policy": false,
      "permissions_policy": false,
      "cross_origin_opener_policy": false
    },
    "security_issues": [
      "Missing Referrer-Policy header.",
      "Missing Permissions-Policy header.",
      "Missing Cross-Origin-Opener-Policy header."
    ],
    "server_leaked": null,
    "x_powered_by_leaked": null
  },
  "tech_stack": {
    "cms_frameworks": ["Next.js"],
    "cdn_hosting": ["AWS CloudFront"],
    "analytics": ["Google Tag Manager"],
    "payments_commerce": [],
    "marketing_widgets": ["HubSpot", "Intercom"],
    "all_technologies": [
      "AWS CloudFront",
      "Google Tag Manager",
      "HubSpot",
      "Intercom",
      "Next.js"
    ]
  },
  "seo": {
    "seo_score": 100,
    "title": "Apify: Marketplace of ready-to-run tools for AI",
    "title_length": 47,
    "meta_description": "Thousands of tools to automate your business. Get real-time web data, track competitors, generate leads, and integrate your apps and AI agents.",
    "meta_description_length": 143,
    "canonical_url": "https://apify.com",
    "h1_count": 1,
    "h1_texts": [
      "Apify is the largest marketplace of trusted tools for AI."
    ],
    "lang": "en",
    "has_og_tags": true,
    "json_ld_types": [
      "ContactPoint",
      "CreativeWork",
      "Organization",
      "SoftwareApplication",
      "WebSite"
    ],
    "meta_robots": "index,follow"
  },
  "ai_readiness": {
    "ai_readiness_score": 85,
    "robots_txt_present": true,
    "robots_txt_status": 200,
    "robots_allowed": true,
    "ai_bot_rules": {
      "GPTBot": "not_specified",
      "ClaudeBot": "not_specified",
      "Google-Extended": "not_specified",
      "OAI-SearchBot": "not_specified",
      "CCBot": "not_specified"
    },
    "has_sitemap_xml": true,
    "sitemap_status": 200,
    "sitemap_urls_found": ["https://apify.com/sitemap.xml"],
    "has_llms_txt": true,
    "llms_txt_status": 200,
    "llms_txt_bytes": 17902,
    "has_llms_full_txt": false,
    "llms_full_txt_bytes": 0
  },
  "dns_email_auth": {
    "enabled": true,
    "email_auth_score": 100,
    "spf_present": true,
    "spf_policy": "strict_fail",
    "spf_record_count": 1,
    "dmarc_present": true,
    "dmarc_policy": "reject",
    "mx_present": true,
    "mx_providers": ["Google Workspace"],
    "error": null
  },
  "broken_links": {
    "enabled": false,
    "checked_links_count": 0,
    "broken_links_count": 0,
    "broken_links_sample": []
  }
}
```

---

## Ideal Workflows & Ready-to-Use Templates

- **Weekly Fleet SSL & Header Monitoring:** Schedule audits and alert Slack/email whenever `ssl_status !== "ok"`, `overall_score < 70`, or `critical_alerts.length > 0` — see [`../../examples/n8n/site-security-weekly-audit.json`](../../examples/n8n/site-security-weekly-audit.json).
- **AI-Readiness & `llms.txt` Benchmarking:** Track `ai_readiness.has_llms_txt` and `ai_bot_rules` across product documentation domains.
- **No-Code CRM Enrichment (Zero-PII):** Enrich company accounts with `tech_stack.all_technologies` and `dns_email_auth.mx_providers` via [`../../examples/make/README.md`](../../examples/make/README.md).
- **AI Agent Tooling (MCP):** Call `site-signal-auditor` directly from Claude Desktop or Cursor — see [`../../examples/mcp/claude-desktop-http.json`](../../examples/mcp/claude-desktop-http.json) and [`../../examples/mcp/cursor-stdio.json`](../../examples/mcp/cursor-stdio.json).
- **CLI / SDK Scripts:** [`../../examples/python/run_actors.py`](../../examples/python/run_actors.py) · [`../../examples/node/run_actors.mjs`](../../examples/node/run_actors.mjs) · [`../../examples/curl/quickstart.sh`](../../examples/curl/quickstart.sh).
