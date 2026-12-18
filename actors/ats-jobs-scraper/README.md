# ATS Jobs Scraper — Greenhouse, Ashby, Lever, SmartRecruiters & Workday (`ats-jobs-scraper`)

> **Apify Store:** [Run `multicoloured_molasses/ats-jobs-scraper` on Apify](https://apify.com/multicoloured_molasses/ats-jobs-scraper)  
> **Actor ID:** `multicoloured_molasses/ats-jobs-scraper` · `C0SIkG3v756lvqzzU` (`multicoloured_molasses~ats-jobs-scraper` in Apify v2 REST URLs)

A **100% white-hat, Zero-PII** Apify Actor for searching and monitoring live company career sites across **Greenhouse, Ashby, Lever, SmartRecruiters, and Workday**—emitting normalized job postings with annual USD salary estimates, workplace/seniority/employment/skill tags, **Named KVS incremental delta mode**, **Day-1 SSRF/DNS-pinning/TLS-SNI transport**, and **3-tool FastMCP stdio support** with no browser or login overhead.

---

## Key Capabilities

| Capability Pillar | Details |
| --- | --- |
| **5 Major ATS Platforms** | Queries official public ATS career endpoints across **Greenhouse**, **Ashby**, **Lever** (global & EU), **SmartRecruiters**, and **Workday** CXS APIs |
| **59 Live-Verified Built-In Boards** | Built-in `useCatalog` list covers **59 active, verified company boards** (21 Greenhouse, 15 Ashby, 11 SmartRecruiters, 10 Lever, 2 Workday) alongside explicit `boards` and `companyDomains` auto-discovery |
| **Normalized Compensation & USD Estimates** | Extracts structured bands and parses unstructured salary text (`salary_min`, `salary_max`, `salary_currency`, `salary_interval`, `salary_source`, `salary_raw`) and normalizes annual USD estimates (`salary_usd_annual_est`) |
| **Workplace, Seniority, Employment & Skills** | Normalizes `workplace_type` (`remote`, `hybrid`, `onsite`, `unknown`), `is_remote`, `seniority` (`intern` to `executive`), `employment_type`, and extracted technical `skills[]` tags |
| **Named KVS Incremental Delta Mode** | When `onlyNewJobs: true`, persists seen job UIDs in Named Key-Value Store (`stateStoreName`, default `ats-jobs-delta-state`) and skips unchanged jobs at **`$0.00`** |
| **Zero-PII Default Redaction** | With `redactPii: true` (default), redacts personal emails (`[REDACTED_EMAIL]`), phone numbers (`[REDACTED_PHONE]`), and SSNs/national IDs (`[REDACTED_ID]`) in unstructured descriptions while preserving trailing punctuation and keeping public `job_url`, `apply_url`, and `company_name` intact |
| **Day-1 SSRF, DNS-Pinning & TLS-SNI** | Enforces `http`/`https`, blocks loopback, RFC 1918 private, link-local, cloud metadata (`169.254.169.254`), CGNAT, multicast, reserved, IPv4-mapped IPv6, NAT64, and obfuscated (hex/octal/integer) IPs across direct targets, redirects, and discovered links; pins single-lookup public IPs per socket while preserving `server_hostname` TLS SNI verification and caps payloads (`10 MB` JSON, `2 MB` HTML) |
| **Fail-Closed `robots.txt` Discovery** | Evaluates origin `/robots.txt` per origin (including cross-origin redirects) during `companyDomains` auto-discovery and fails closed on `5xx`, `401`/`403`, or network errors |
| **3-Tool FastMCP Stdio Server** | Exposes `search_ats_jobs`, `fetch_company_board`, and `detect_company_ats` over stdio with clean JSON output, silent stderr, and `isError=True` on SSRF blocks or invalid input |

---

## Supported ATS Platforms

| ATS Platform | Input Shorthand Example | Board URL Example | Compensation & Metadata |
| --- | --- | --- | --- |
| **Greenhouse** | `greenhouse:stripe` | `https://boards.greenhouse.io/stripe` | Unescaped Markdown descriptions, departments, offices, text salary parsing |
| **Ashby** | `ashby:linear` | `https://jobs.ashbyhq.com/linear` | Structured compensation bands, `workplaceType`, `isRemote`, secondary locations |
| **Lever** | `lever:palantir` / `lever-eu:slug` | `https://jobs.lever.co/palantir` | Global & EU endpoints (`api.eu.lever.co`), structured `salaryRange`, workplace tags |
| **SmartRecruiters** | `smartrecruiters:BoschGroup` | `https://jobs.smartrecruiters.com/BoschGroup` | Paginated postings, bounded detail fetch, experience level, country & remote flags |
| **Workday** | `workday:salesforce.wd12/External_Career_Site` | `https://salesforce.wd12.myworkdayjobs.com/External_Career_Site` | Public CXS API, `timeType`, `remoteType`, start dates, bounded detail descriptions |

---

## Pay-Per-Event Pricing & Billing Fairness

Simple flat Pay-Per-Event pricing with a **`$0.00` start fee** (`$1.50 / 1,000` extracted jobs):

| Outcome / Condition | Charged Event | Cost | Policy |
| --- | --- | --- | --- |
| **Normalized job pushed to dataset** | `job-extracted` | **`$0.0015` / job** | Strict post-push billing charged only after dataset push succeeds |
| **Filtered-out job** (`keywords`, `excludeKeywords`, `locations`, `remoteOnly`, `minSalaryUsd`, `postedWithinDays`, etc.) | *(none)* | **`$0.00`** | Never charged for postings excluded by your filters |
| **Unchanged job in delta mode** (`onlyNewJobs: true`) | *(none)* | **`$0.00`** | Previously seen job UIDs in `stateStoreName` are skipped free |
| **Cross-board duplicate job** | *(none)* | **`$0.00`** | Deduplicated before pushing and billing |
| **SSRF or `robots.txt` block** | *(none)* | **`$0.00`** | Never charged when target URL or discovery site is blocked |
| **HTTP / board error or budget cap** (`maxTotalChargeUsd`) | *(none)* | **`$0.00`** | Stops cleanly on errors or before exceeding your configured USD budget cap |

---

## Input Parameters

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| `boards` | `string[]` | `[]` *(prefill: 3 boards)* | Target boards as `ats:slug` (e.g., `"greenhouse:stripe"`, `"ashby:linear"`, `"lever:palantir"`, `"smartrecruiters:BoschGroup"`, `"workday:salesforce.wd12/External_Career_Site"`) or full ATS URLs |
| `companyDomains` | `string[]` | `[]` | Company domains or career URLs (e.g., `"stripe.com"`, `"https://linear.app/careers"`) for SSRF-safe, `robots.txt`-compliant ATS auto-discovery |
| `useCatalog` | `boolean` | `true` *(prefill: `false`)* | Include the curated live-verified catalog of 59 active company ATS boards (automatically used if both `boards` and `companyDomains` are empty) |
| `atsPlatforms` | `string[]` | `["greenhouse", "ashby", "lever", "smartrecruiters", "workday"]` | Restrict extraction to specific ATS platforms |
| `keywords` | `string[]` | `[]` | Match jobs containing any of these keywords in title, department, skills, or description (case-insensitive) |
| `excludeKeywords` | `string[]` | `[]` | Exclude jobs containing any of these terms in title or description |
| `locations` | `string[]` | `[]` | Filter by location or country substrings (e.g., `"San Francisco"`, `"Remote"`, `"London"`, `"US"`) |
| `remoteOnly` | `boolean` | `false` | Only return jobs classified as remote |
| `workplaceTypes` | `string[]` | `[]` | Filter by normalized workplace type: `"remote"`, `"hybrid"`, `"onsite"`, `"unknown"` |
| `seniorityLevels` | `string[]` | `[]` | Filter by normalized seniority: `"intern"`, `"entry"`, `"mid"`, `"senior"`, `"staff"`, `"principal"`, `"lead"`, `"manager"`, `"director"`, `"vp"`, `"executive"` |
| `employmentTypes` | `string[]` | `[]` | Filter by employment type: `"full_time"`, `"part_time"`, `"contract"`, `"internship"`, `"temporary"` |
| `minSalaryUsd` | `integer` | `0` | Minimum normalized annual USD salary estimate (`>= 0`; `0` disables filter) |
| `postedWithinDays` | `integer` | `0` | Only include jobs posted or updated within the last N days (`>= 0`; `0` disables filter) |
| `includeDescription` | `boolean` | `true` | Include full HTML-to-Markdown job descriptions and fetch detail endpoints where needed |
| `redactPii` | `boolean` | `true` | Redact personal emails, phone numbers, and SSNs/national IDs from job descriptions while preserving public URLs |
| `onlyNewJobs` | `boolean` | `false` | Persist pushed job UIDs in Named KVS and skip previously seen jobs on future runs (`$0.00` for skipped jobs) |
| `stateStoreName` | `string` | `"ats-jobs-delta-state"` | Named Apify Key-Value Store for incremental delta state (`^[a-zA-Z0-9-]{1,63}$`) |
| `maxJobs` | `integer` | `100` *(prefill: `25`)* | Maximum matched jobs to push and bill per run (`1–10000`) |
| `maxBoards` | `integer` | `25` *(prefill: `10`)* | Maximum ATS boards to query per run (`1–200`) |
| `concurrency` | `integer` | `5` | Maximum concurrent board fetches (`1–15`) |
| `requestTimeoutSec` | `integer` | `20` | Per-request HTTP timeout in seconds (`5–60`) |
| `maxTotalChargeUsd` | `number` | `0` | Optional hard spend cap in USD (`>= 0`; `0` defers to Apify run budget limit) |

### Input JSON Examples

#### 1. Targeted Company Boards (Remote Senior/Staff Roles with Salary Floor)

```json
{
  "boards": [
    "greenhouse:stripe",
    "ashby:linear",
    "lever:palantir"
  ],
  "useCatalog": false,
  "remoteOnly": true,
  "seniorityLevels": [
    "senior",
    "staff"
  ],
  "minSalaryUsd": 150000,
  "includeDescription": true,
  "redactPii": true,
  "maxJobs": 25,
  "maxBoards": 10,
  "concurrency": 5,
  "requestTimeoutSec": 20
}
```

#### 2. Daily Incremental Delta Monitor Across Built-In 59-Board Catalog

```json
{
  "boards": [],
  "useCatalog": true,
  "atsPlatforms": [
    "greenhouse",
    "ashby",
    "lever",
    "smartrecruiters",
    "workday"
  ],
  "keywords": [
    "python",
    "ai",
    "platform"
  ],
  "excludeKeywords": [
    "intern"
  ],
  "postedWithinDays": 7,
  "includeDescription": true,
  "redactPii": true,
  "onlyNewJobs": true,
  "stateStoreName": "ats-jobs-delta-state",
  "maxJobs": 100,
  "maxBoards": 25,
  "concurrency": 5,
  "requestTimeoutSec": 20,
  "maxTotalChargeUsd": 0.25
}
```

#### 3. Company Domain Auto-Discovery (`robots.txt` & SSRF-Safe)

```json
{
  "boards": [],
  "companyDomains": [
    "stripe.com",
    "https://linear.app/careers"
  ],
  "useCatalog": false,
  "locations": [
    "US",
    "Europe",
    "Remote"
  ],
  "workplaceTypes": [
    "remote",
    "hybrid"
  ],
  "employmentTypes": [
    "full_time"
  ],
  "includeDescription": true,
  "redactPii": true,
  "maxJobs": 50,
  "maxBoards": 10,
  "concurrency": 5,
  "requestTimeoutSec": 20
}
```

---

## Output Schema & Sample Records

### Actor Output Links

Every run exposes direct API links to the normalized Dataset and `SUMMARY` Key-Value Store record:

```json
{
  "jobs": "https://api.apify.com/v2/datasets/<DATASET_ID>/items",
  "summary": "https://api.apify.com/v2/key-value-stores/<KVS_ID>/records/SUMMARY"
}
```

### Dataset Item (`JobRecord`)

Each matched job emits one normalized record to the default Dataset:

```json
{
  "job_uid": "ashby:linear:d3bc1ced-3ce4-4086-a050-555055dbb1ff",
  "ats": "ashby",
  "board_id": "linear",
  "external_id": "d3bc1ced-3ce4-4086-a050-555055dbb1ff",
  "company_name": "Linear",
  "title": "Senior / Staff Fullstack Engineer",
  "department": "Product",
  "team": "Engineering",
  "location": "Europe",
  "locations": [
    "Europe"
  ],
  "country": null,
  "workplace_type": "remote",
  "is_remote": true,
  "employment_type": "full_time",
  "seniority": "staff",
  "salary_min": 180000.0,
  "salary_max": 240000.0,
  "salary_currency": "USD",
  "salary_interval": "year",
  "salary_usd_annual_est": 210000,
  "salary_source": "structured",
  "salary_raw": "$180K - $240K",
  "skills": [
    "TypeScript",
    "React",
    "Node.js",
    "PostgreSQL"
  ],
  "job_url": "https://jobs.ashbyhq.com/linear/d3bc1ced-3ce4-4086-a050-555055dbb1ff",
  "apply_url": "https://jobs.ashbyhq.com/linear/d3bc1ced-3ce4-4086-a050-555055dbb1ff/application",
  "posted_at": "2021-04-27T20:13:45.158+00:00",
  "updated_at": "2021-04-27T20:13:45.158+00:00",
  "scraped_at": "2026-12-18T04:50:00+00:00",
  "description_markdown": "### About the Role\n\nBuild high-craft product engineering systems...",
  "pii_redacted": false,
  "pii_redacted_count": 0
}
```

### Key-Value Store `SUMMARY` (`RunSummary`)

Run telemetry, SSRF/`robots.txt` block counts, delta skips, and Pay-Per-Event billing metrics are stored in Key-Value Store key `SUMMARY`:

```json
{
  "actor_version": "1.0.0",
  "started_at": "2026-12-18T04:50:00+00:00",
  "finished_at": "2026-12-18T04:50:04.210000+00:00",
  "duration_sec": 4.21,
  "boards_requested": 3,
  "boards_succeeded": 3,
  "boards_failed": 0,
  "boards_discovered": 0,
  "jobs_fetched": 112,
  "jobs_matched_filters": 25,
  "jobs_pushed": 25,
  "skipped_unchanged_jobs": 0,
  "skipped_duplicate_jobs": 0,
  "skipped_budget_jobs": 0,
  "ssrf_blocked_urls": 0,
  "robots_blocked_urls": 0,
  "only_new_jobs": false,
  "state_store_name": "ats-jobs-delta-state",
  "redact_pii": true,
  "ppe_active": true,
  "charged_job_events": 25,
  "sdk_charged_events": 25,
  "unit_price_usd": 0.0015,
  "estimated_charge_usd": 0.0375,
  "max_total_charge_usd": null,
  "budget_stopped": false,
  "ats_breakdown": {
    "greenhouse": 10,
    "ashby": 8,
    "lever": 7
  },
  "errors": []
}
```

### Key Dataset Fields Reference

| Field | Description |
| --- | --- |
| `job_uid` | Canonical unique identifier formatted as `{ats}:{board_id}:{external_id}` |
| `ats` | Source ATS platform: `"greenhouse"`, `"ashby"`, `"lever"`, `"smartrecruiters"`, or `"workday"` |
| `workplace_type` / `is_remote` | Normalized workplace classification (`"remote"`, `"hybrid"`, `"onsite"`, `"unknown"`) and boolean flag |
| `employment_type` / `seniority` | Normalized role type (`full_time`, `part_time`, `contract`, `internship`, `temporary`, `unknown`) and seniority level |
| `salary_*` | Normalized `salary_min`, `salary_max`, `salary_currency`, `salary_interval`, `salary_usd_annual_est`, `salary_source` (`structured` \| `text`), and `salary_raw` |
| `skills` | Extracted technical and domain skills list (e.g., `Python`, `TypeScript`, `Kubernetes`) |
| `description_markdown` | Clean Markdown job description with optional Zero-PII redaction (`[REDACTED_EMAIL]`, `[REDACTED_PHONE]`, `[REDACTED_ID]`) |
| `pii_redacted` / `pii_redacted_count` | Indicates whether PII redaction occurred and the count of scrubbed items |

---

## MCP Server Surface (FastMCP Stdio & Apify MCP)

`ats-jobs-scraper` includes a 3-tool **FastMCP stdio server** returning clean JSON on stdout with silent stderr and `isError=True` on SSRF blocks or invalid input:

| Tool Name | Key Arguments | Purpose |
| --- | --- | --- |
| `search_ats_jobs` | `boards`, `company_domains`, `use_catalog`, `ats_platforms`, `keywords`, `exclude_keywords`, `locations`, `remote_only`, `seniority_levels`, `min_salary_usd`, `include_description`, `redact_pii`, `max_jobs`, `max_boards` | Search and filter live jobs across explicit boards, discovered domains, and the 59-board verified catalog |
| `fetch_company_board` | `board`, `keywords`, `remote_only`, `min_salary_usd`, `include_description`, `redact_pii`, `max_jobs` | Fetch normalized jobs from a single ATS board shorthand (`greenhouse:stripe`, `ashby:linear`, etc.) or URL |
| `detect_company_ats` | `domain_or_url` | Auto-discover public ATS boards hosted or linked on a company career site with SSRF and fail-closed `robots.txt` enforcement |

For hosted MCP integration in Claude Desktop or Cursor via Apify MCP (`multicoloured_molasses/ats-jobs-scraper`), see [`../../examples/mcp/claude-desktop-http.json`](../../examples/mcp/claude-desktop-http.json) and [`../../examples/mcp/cursor-stdio.json`](../../examples/mcp/cursor-stdio.json).

---

## Ideal Workflows & Ready-to-Use Templates

- **Daily Incremental Job Feed & Slack/CRM Alerts:** Schedule daily runs with `onlyNewJobs: true` and a persistent `stateStoreName` so only newly posted roles trigger downstream notifications — see [`../../examples/n8n/ats-jobs-daily-delta-monitor.json`](../../examples/n8n/ats-jobs-daily-delta-monitor.json).
- **No-Code Recruiting & Market Intelligence (Make.com):** Push normalized roles, compensation estimates, and `skills[]` directly into Airtable, Notion, or Google Sheets — see [`../../examples/make/README.md`](../../examples/make/README.md).
- **AI Agent Tooling (MCP):** Call `multicoloured_molasses/ats-jobs-scraper` directly from Claude Desktop or Cursor — see [`../../examples/mcp/claude-desktop-http.json`](../../examples/mcp/claude-desktop-http.json) and [`../../examples/mcp/cursor-stdio.json`](../../examples/mcp/cursor-stdio.json).
- **CLI / SDK Scripts:** [`../../examples/python/run_actors.py`](../../examples/python/run_actors.py) · [`../../examples/node/run_actors.mjs`](../../examples/node/run_actors.mjs) · [`../../examples/curl/quickstart.sh`](../../examples/curl/quickstart.sh).
- **Direct Apify Store Launch:** [**Run on Apify Store**](https://apify.com/multicoloured_molasses/ats-jobs-scraper)
