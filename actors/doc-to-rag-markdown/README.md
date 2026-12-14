# PDF, DOCX, XLSX & PPTX to AI Markdown, Tables & RAG Chunks (`doc-to-rag-markdown`)

> **Apify Store:** [Run `multicoloured_molasses/doc-to-rag-markdown` on Apify](https://apify.com/multicoloured_molasses/doc-to-rag-markdown)  
> **Actor ID:** `multicoloured_molasses/doc-to-rag-markdown` (`multicoloured_molasses~doc-to-rag-markdown` in Apify v2 REST URLs)

Extract **PDF, DOCX, XLSX, PPTX, CSV, and HTML** documents from public URLs (`urls`) or inline Base64 attachments (`inlineFiles`) into clean **LLM-ready Markdown**, **GFM + structured JSON tables (`tables[]`)**, and **provenance-aware RAG chunks (`chunks[]`)**—with **Zero-PII redaction enabled by default (`redactPii: true`)**, **SSRF & single-lookup DNS-pinning**, **Zip-Bomb / XXE protections**, and **`robots.txt` compliance**.

---

## Key Capabilities

| Capability | Details |
| --- | --- |
| **6 Document Formats** | **PDF** (page-by-page extraction & grid tables), **DOCX** (reading-order headings, lists, inline tables), **XLSX** (multi-sheet extraction), **PPTX** (slides, speaker notes & tables), **CSV** (dialect & encoding detection), **HTML** (main content & table conversion) |
| **URLs + Inline Base64 Input** | Fetch remote public document URLs via `urls[]`, pass attached files directly from webhooks/n8n/Make via `inlineFiles: [{"filename": "...", "contentBase64": "..."}]`, or combine both |
| **GFM + Structured JSON Tables** | When `extractTables: true`, embeds GFM tables inline in `markdown` AND emits structured `tables[]` objects (`headers`, `rows`, `row_count`, `column_count`, `section_label`) |
| **Provenance-Aware RAG Chunks** | Emits deterministic chunks with `chunk_index`, `section_label` (`Page 1`, `Sheet: Sales`, `Slide 2`), `heading`, `text`, `token_estimate`, and `chunk_sha256` |
| **Zero-PII Redaction by Default** | `redactPii: true` scrubs emails (`[REDACTED_EMAIL]`), phone numbers (`[REDACTED_PHONE]`), and `mailto:`/`tel:` URIs across `title`, `source_uri`, `filename`, `markdown`, `tables[]`, `chunks[]`, and `error_message` while omitting author metadata |
| **Hardened Fetch & Parse Guards** | Single-lookup DNS-pinned SSRF protection, `robots.txt` check (including cross-origin redirects & fail-closed `5xx`), `maxDownloadMb` streaming byte caps, and Zip-Bomb rejection |

---

## Pay-Per-Event Pricing

| Event Key | Price | Billing Rule |
| --- | --- | --- |
| **Actor Start Fee** | **`$0.00`** | No upfront start fee |
| **`document-extracted`** | **`$0.004` / document** (`$4.00 / 1,000` documents) | Charged **strictly on `status="ok"`**. **Never** charged on failed downloads, corrupt/encrypted files, Zip-Bomb rejections, `robots.txt` blocks, or SSRF blocks |

---

## Input Parameters

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| `urls` | `string[]` | `[]` | Public `http://` or `https://` URLs pointing to PDF, DOCX, XLSX, PPTX, CSV, or HTML documents |
| `inlineFiles` | `object[]` | `[]` | Inline Base64 payloads: `[{"filename": "report.docx", "contentBase64": "<BASE64>"}]` |
| `redactPii` | `boolean` | `true` | Redact email addresses, phone numbers, and `mailto:`/`tel:` URIs across all emitted fields |
| `extractTables` | `boolean` | `true` | Emit both inline GFM tables and structured `tables[]` JSON arrays |
| `chunkMaxTokens` | `integer` | `500` | Maximum estimated tokens per RAG chunk (`0–4096`; `0` disables chunking) |
| `chunkOverlapTokens` | `integer` | `50` | Token overlap carried between adjacent chunks within a section (`0–512`) |
| `maxPages` | `integer` | `100` | Maximum PDF pages or PPTX slides extracted per document (`1–500`) |
| `maxSheets` | `integer` | `20` | Maximum worksheets extracted per XLSX workbook (`1–100`) |
| `maxRowsPerSheet` | `integer` | `2000` | Maximum rows extracted per XLSX sheet or CSV (`1–10000`) |
| `maxDownloadMb` | `integer` | `20` | Maximum download or decoded Base64 payload size in MB (`1–50`) |
| `checkRobotsTxt` | `boolean` | `true` | Verify origin `/robots.txt` before downloading remote `urls` |
| `concurrency` | `integer` | `4` | Maximum concurrent extractions (`1–10`) |
| `timeoutSeconds` | `integer` | `20` | Per-document HTTP timeout in seconds (`5–60`) |
| `includeSummary` | `boolean` | `true` | Write run-level `ExtractionSummary` to the Key-Value Store `SUMMARY` record |

### Input JSON Example (Remote URL + Inline Base64)

```json
{
  "urls": [
    "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf"
  ],
  "inlineFiles": [
    {
      "filename": "architecture-spec.html",
      "contentBase64": "PGgxPkFyY2hpdGVjdHVyZSBTcGVjPC9oMT48cD5Db250YWN0IHN1cHBvcnRAZXhhbXBsZS5jb20uPC9wPg=="
    }
  ],
  "redactPii": true,
  "extractTables": true,
  "chunkMaxTokens": 500,
  "chunkOverlapTokens": 50,
  "maxPages": 100,
  "maxSheets": 20,
  "maxRowsPerSheet": 2000,
  "maxDownloadMb": 20,
  "checkRobotsTxt": true,
  "concurrency": 4,
  "timeoutSeconds": 20,
  "includeSummary": true
}
```

---

## Output Schema & Sample Dataset Record

Every processed document outputs a normalized record containing all provenance, Markdown, table, chunk, and PII-redaction telemetry fields:

```json
{
  "source_type": "inline_base64",
  "source_uri": null,
  "filename": "architecture-spec.docx",
  "detected_format": "docx",
  "status": "ok",
  "error_code": null,
  "error_message": null,
  "http_status": null,
  "robots_allowed": null,
  "byte_size": 37073,
  "pages_or_sections": 2,
  "truncated": false,
  "title": "Product Architecture Spec",
  "markdown": "<!-- section: Architecture Overview -->\n\n# Architecture Overview\n\nZero-PII document parsing and deterministic chunking.\n\nContact [REDACTED_EMAIL]. Call [REDACTED_PHONE].\n\n<!-- section: Supported Formats -->\n\n## Supported Formats\n\n| Format | Tables | Chunks |\n| --- | --- | --- |\n| DOCX | Yes | Yes |\n| XLSX | Yes | Yes |",
  "word_count": 46,
  "token_estimate": 82,
  "tables_count": 1,
  "tables": [
    {
      "table_index": 0,
      "section_label": "Supported Formats",
      "title": "Supported Formats",
      "headers": ["Format", "Tables", "Chunks"],
      "rows": [
        ["DOCX", "Yes", "Yes"],
        ["XLSX", "Yes", "Yes"]
      ],
      "row_count": 2,
      "column_count": 3
    }
  ],
  "chunks_count": 2,
  "chunks": [
    {
      "chunk_index": 0,
      "section_label": "Architecture Overview",
      "heading": "Architecture Overview",
      "text": "# Architecture Overview\n\nZero-PII document parsing and deterministic chunking.\n\nContact [REDACTED_EMAIL]. Call [REDACTED_PHONE].",
      "token_estimate": 31,
      "chunk_sha256": "3fd0b068f56450099f36640324f1dfbdfe1e770750dfe83d79baafe9585ea43f"
    },
    {
      "chunk_index": 1,
      "section_label": "Supported Formats",
      "heading": "Supported Formats",
      "text": "## Supported Formats\n\n| Format | Tables | Chunks |\n| --- | --- | --- |\n| DOCX | Yes | Yes |\n| XLSX | Yes | Yes |",
      "token_estimate": 42,
      "chunk_sha256": "656c82368e424761d26071fbb28a2b8945238f84c0241c4cf4299d8e408106e1"
    }
  ],
  "pii_redactions_count": 2,
  "extracted_at": "2026-12-14T05:22:07.114537+00:00"
}
```

### Key Dataset Fields Reference

| Field | Description |
| --- | --- |
| `source_type` | `"url"` or `"inline_base64"` |
| `source_uri` | Redacted source URL (or `null` for `inlineFiles`) |
| `filename` | Sanitized filename |
| `detected_format` | `"pdf"`, `"docx"`, `"xlsx"`, `"pptx"`, `"csv"`, `"html"`, or `"unknown"` |
| `status` | `"ok"`, `"blocked_ssrf"`, `"blocked_robots"`, or `"error"` |
| `error_code` / `http_status` | Machine-readable failure reason (e.g. encrypted PDF, zip-bomb) and HTTP status |
| `robots_allowed` | `true`, `false`, or `null` (for inline Base64 uploads) |
| `byte_size` | Document payload size in bytes |
| `pages_or_sections` | Number of extracted pages (PDF), slides (PPTX), sheets (XLSX), or sections |
| `title` / `markdown` | Extracted document title and LLM-ready Markdown |
| `word_count` / `token_estimate` | Word count and deterministic token estimate |
| `tables_count` / `tables` | Count and structured JSON representation of extracted tables |
| `chunks_count` / `chunks` | Count and provenance-aware RAG chunks (`chunk_index`, `section_label`, `heading`, `text`, `token_estimate`, `chunk_sha256`) |
| `pii_redactions_count` | Total email/phone redactions performed when `redactPii: true` |

---

## Ideal Workflows & Ready-to-Use Templates

- **Webhook Document Ingestion Pipeline:** Receive PDF/Office URLs or Base64 attachments via webhook, sanitize PII, and return structured Markdown + JSON tables — see [`../../examples/n8n/doc-to-rag-markdown-webhook.json`](../../examples/n8n/doc-to-rag-markdown-webhook.json).
- **No-Code Email/Drive Attachment Processing (Make.com):** Convert Gmail/Drive/Slack attachments using `base64()` into `inlineFiles` — see [`../../examples/make/README.md`](../../examples/make/README.md).
- **AI Agent Tooling (MCP):** Allow Claude Desktop or Cursor to extract remote PDFs and spreadsheets safely — see [`../../examples/mcp/claude-desktop-http.json`](../../examples/mcp/claude-desktop-http.json) and [`../../examples/mcp/cursor-stdio.json`](../../examples/mcp/cursor-stdio.json).
- **CLI / SDK Scripts:** [`../../examples/python/run_actors.py`](../../examples/python/run_actors.py) · [`../../examples/node/run_actors.mjs`](../../examples/node/run_actors.mjs) · [`../../examples/curl/quickstart.sh`](../../examples/curl/quickstart.sh).
