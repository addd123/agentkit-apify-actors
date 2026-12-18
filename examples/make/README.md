# Make.com Integration Guide (AgentKit Apify Actors)

Use any AgentKit Apify Actor inside **Make.com** scenarios using either:
- **Option A — Native Apify App Modules:** `Apify -> Run an Actor` (with **Run synchronously** enabled) followed by `Apify -> Get Dataset Items`
- **Option B — Single HTTP Module (`run-sync-get-dataset-items`):** `HTTP -> Make a request` returning the extracted dataset array directly in one step

> **Security Tip:** Store `<YOUR_APIFY_TOKEN>` in a Make Keychain / Connection rather than hardcoding it in shared scenario exports.

---

## Option B Quick Setup (`HTTP -> Make a request`)

For any of the five Actors:

- **Method:** `POST`
- **Headers:**
  - `Authorization`: `Bearer <YOUR_APIFY_TOKEN>`
  - `Content-Type`: `application/json`
- **Body type:** `Raw`
- **Content type:** `JSON (application/json)`
- **Parse response:** `Yes` (so Make maps every returned field cleanly into downstream modules)

---

## 1. Website Tech Stack, SSL, Security & AI-Readiness Auditor

- **Apify Store:** [site-signal-auditor](https://apify.com/multicoloured_molasses/site-signal-auditor)
- **URL:**
  ```text
  https://api.apify.com/v2/acts/multicoloured_molasses~site-signal-auditor/run-sync-get-dataset-items
  ```
- **Request Content (JSON):**
  ```json
  {
    "urls": [
      "{{1.website_url}}"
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
- **Scenario Routing Idea:**
  1. Trigger from **Google Sheets**, **Airtable**, or **Schedule**.
  2. Add a **Filter** after the HTTP/Apify module: `overall_score < 70` OR `ssl_status != "ok"` OR `length(critical_alerts) > 0`.
  3. Send alerts to **Slack** / **Microsoft Teams** or update CRM tech-stack columns using `tech_stack.all_technologies` and `dns_email_auth.mx_providers`.

---

## 2. RSS, Atom, JSON Feed & Sitemap Delta Monitor

- **Apify Store:** [feed-delta-monitor](https://apify.com/multicoloured_molasses/feed-delta-monitor)
- **URL:**
  ```text
  https://api.apify.com/v2/acts/multicoloured_molasses~feed-delta-monitor/run-sync-get-dataset-items
  ```
- **Request Content (JSON):**
  ```json
  {
    "urls": [
      "https://github.com/apify/apify-sdk-python/releases.atom",
      "https://www.jsonfeed.org/feed.json"
    ],
    "monitorId": "make-rag-monitor",
    "autoDiscover": true,
    "stateful": true,
    "onlyChanges": true,
    "extractFullContent": true,
    "chunkMaxTokens": 400,
    "chunkOverlapTokens": 50,
    "checkRobotsTxt": true,
    "includeSummary": true
  }
  ```
- **Scenario Routing Idea:**
  1. Schedule every **15–60 minutes** with a stable `monitorId` so HTTP `304 Not Modified` and deduplication persist across runs.
  2. Use **Flow Control -> Iterator** over the dataset items (empty when nothing changed).
  3. Upsert `chunks[]` into **Pinecone**, **Qdrant**, or **OpenAI** using `item_key` + `chunk_index` and `chunk_sha256` as deduplication metadata.

---

## 3. PDF, DOCX, XLSX & PPTX to AI Markdown, Tables & RAG Chunks

- **Apify Store:** [doc-to-rag-markdown](https://apify.com/multicoloured_molasses/doc-to-rag-markdown)
- **URL:**
  ```text
  https://api.apify.com/v2/acts/multicoloured_molasses~doc-to-rag-markdown/run-sync-get-dataset-items
  ```
- **Request Content (URLs or Inline Base64 Attachments):**
  When ingesting email or Google Drive attachments, pass Make's binary `Data` buffer through `base64()`:
  ```json
  {
    "urls": [],
    "inlineFiles": [
      {
        "filename": "{{1.attachment_filename}}",
        "contentBase64": "{{base64(1.attachment_data)}}"
      }
    ],
    "redactPii": true,
    "extractTables": true,
    "chunkMaxTokens": 500,
    "chunkOverlapTokens": 50,
    "checkRobotsTxt": true,
    "includeSummary": true
  }
  ```
- **Scenario Routing Idea:**
  1. Watch **Gmail**, **Google Drive**, or **Webhook** uploads.
  2. Route on `status = "ok"` to send sanitized `markdown` (`[REDACTED_EMAIL]`, `[REDACTED_PHONE]`) to your LLM prompt or iterate `tables[]` / `chunks[]` into **Notion**, **Airtable**, or a vector store.

---

## 4. Broken Link, Redirect Chain, Sitemap & Schema Auditor

- **Apify Store:** [link-redirect-auditor](https://apify.com/multicoloured_molasses/link-redirect-auditor)
- **URL:**
  ```text
  https://api.apify.com/v2/acts/multicoloured_molasses~link-redirect-auditor/run-sync-get-dataset-items
  ```
- **Request Content (JSON):**
  ```json
  {
    "urls": [
      "{{1.target_url}}"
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
    "concurrency": 5,
    "timeoutSeconds": 15,
    "includeSummary": true,
    "maxTotalChargeUsd": 0.5
  }
  ```
- **Scenario Routing Idea:**
  1. Trigger from a **Schedule** (weekly SEO sweep) or **Webhook** (post-deploy CI/CD gate), optionally switching `crawlMode` to `"sitemap"` for XML sitemaps.
  2. Add a **Filter** after the HTTP/Apify module: `status != "ok"` OR `broken_links_count > 0` OR `has_redirect_loop = true` OR `https_downgrade = true` OR `health_score < 80`.
  3. Send actionable alerts to **Slack** / **Email** or log failing URLs and `issues[]` into **Airtable**, **Google Sheets**, or **Jira**.

---

## 5. ATS Jobs Scraper — Greenhouse, Lever, Ashby & Workday API

- **Apify Store:** [ats-jobs-scraper](https://apify.com/multicoloured_molasses/ats-jobs-scraper)
- **URL:**
  ```text
  https://api.apify.com/v2/acts/multicoloured_molasses~ats-jobs-scraper/run-sync-get-dataset-items
  ```
- **Request Content (JSON):**
  ```json
  {
    "boards": [
      "greenhouse:stripe",
      "ashby:linear",
      "lever:palantir"
    ],
    "useCatalog": false,
    "keywords": [
      "engineer"
    ],
    "remoteOnly": false,
    "minSalaryUsd": 0,
    "includeDescription": true,
    "redactPii": true,
    "onlyNewJobs": true,
    "stateStoreName": "make-ats-jobs-delta",
    "maxJobs": 25,
    "maxBoards": 10,
    "concurrency": 5,
    "requestTimeoutSec": 20,
    "maxTotalChargeUsd": 0.25
  }
  ```
- **Scenario Routing Idea:**
  1. Trigger on a daily or hourly **Schedule** using a stable `stateStoreName` and `onlyNewJobs: true` so previously seen job postings are skipped at `$0.00`.
  2. Add a **Filter** (`salary_usd_annual_est >= 150000` OR `workplace_type = "remote"`) or route directly over returned items (the array is empty when no new jobs matched).
  3. Upsert `job_uid`, `company_name`, `title`, `workplace_type`, `salary_usd_annual_est`, `salary_raw`, `skills[]`, `job_url`, and `apply_url` into **Airtable**, **Notion**, **Google Sheets**, or **Slack**.
