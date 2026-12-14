#!/usr/bin/env node
/**
 * Zero-dependency Node.js 18+ ESM CLI to run AgentKit Apify Actors synchronously.
 */

import { readFileSync } from "node:fs";
import { basename } from "node:path";
import { parseArgs } from "node:util";

const ACTOR_SLUGS = {
  "site-signal": "multicoloured_molasses~site-signal-auditor",
  "feed-delta": "multicoloured_molasses~feed-delta-monitor",
  "doc-to-rag": "multicoloured_molasses~doc-to-rag-markdown",
  "link-audit": "multicoloured_molasses~link-redirect-auditor",
};

const DEFAULT_URLS = {
  "site-signal": ["https://example.com"],
  "feed-delta": ["https://www.jsonfeed.org/feed.json"],
  "doc-to-rag": [
    "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf",
  ],
  "link-audit": ["https://example.com"],
};

const CRAWL_MODES = new Set(["url_list", "sitemap", "same_domain_bfs"]);

function printUsage() {
  console.log(`Usage: node examples/node/run_actors.mjs --actor <name> [options]

Actors:
  site-signal   Website Tech Stack, SSL, Security & AI-Readiness Auditor
  feed-delta    RSS, Atom, JSON Feed & Sitemap Delta Monitor
  doc-to-rag    PDF, DOCX, XLSX & PPTX to AI Markdown, Tables & RAG Chunks
  link-audit    Broken Link, Redirect Chain, Sitemap & Schema Auditor

Options:
  --actor <name>                Required Actor preset
  --url <url>                   Target public HTTP/HTTPS URL (repeatable)
  --inline-file <path>          Local document path to Base64-encode for doc-to-rag (repeatable)
  --monitor-id <id>             Monitor state ID for feed-delta (default: agentkit-cli)
  --extract-full-content        Fetch full article Markdown in feed-delta
  --chunk-max-tokens <n>        Override chunkMaxTokens for feed-delta or doc-to-rag
  --crawl-mode <mode>           Crawl mode for link-audit: url_list|sitemap|same_domain_bfs (default: url_list)
  --max-pages <n>               Max pages to audit for link-audit (default: 25)
  --max-links-per-page <n>      Max outbound links checked per page for link-audit (default: 50)
  --max-total-charge-usd <usd>  Optional USD budget cap for link-audit
  --timeout <seconds>           HTTP request timeout in seconds (default: 120)
  -h, --help                    Show this help message

Environment:
  APIFY_TOKEN                   Required Apify API token
`);
}

function buildPayload(actor, values) {
  const urls =
    values.url && values.url.length > 0
      ? values.url
      : values["inline-file"] && values["inline-file"].length > 0
        ? []
        : DEFAULT_URLS[actor];

  const parsedChunkTokens =
    values["chunk-max-tokens"] !== undefined
      ? Number.parseInt(values["chunk-max-tokens"], 10)
      : undefined;

  if (parsedChunkTokens !== undefined && Number.isNaN(parsedChunkTokens)) {
    throw new Error("--chunk-max-tokens must be an integer.");
  }

  if (actor === "site-signal") {
    return {
      urls,
      concurrency: 5,
      timeoutSeconds: 15,
      checkRobotsTxt: true,
      checkSsl: true,
      checkDnsEmailAuth: true,
      checkBrokenLinks: false,
      includeSummary: true,
    };
  }

  if (actor === "feed-delta") {
    return {
      urls,
      monitorId: values["monitor-id"] || "agentkit-cli",
      autoDiscover: true,
      stateful: true,
      onlyChanges: true,
      extractFullContent: Boolean(values["extract-full-content"]),
      chunkMaxTokens: parsedChunkTokens ?? 0,
      chunkOverlapTokens: 50,
      checkRobotsTxt: true,
      includeSummary: true,
    };
  }

  if (actor === "link-audit") {
    const crawlMode = values["crawl-mode"] || "url_list";
    if (!CRAWL_MODES.has(crawlMode)) {
      throw new Error(
        "--crawl-mode must be one of: url_list, sitemap, same_domain_bfs."
      );
    }

    const maxPages = Number.parseInt(values["max-pages"], 10);
    if (Number.isNaN(maxPages) || maxPages <= 0) {
      throw new Error("--max-pages must be a positive integer.");
    }

    const maxLinksPerPage = Number.parseInt(values["max-links-per-page"], 10);
    if (Number.isNaN(maxLinksPerPage) || maxLinksPerPage < 0) {
      throw new Error("--max-links-per-page must be a non-negative integer.");
    }

    const payload = {
      urls,
      crawlMode,
      maxPages,
      maxRedirects: 10,
      checkOutboundLinks: true,
      maxLinksPerPage,
      includeExternalLinks: true,
      extractStructuredData: true,
      redactPii: true,
      checkRobotsTxt: true,
      timeoutSeconds: 15,
      maxDownloadMb: 5,
      concurrency: 5,
      includeSummary: true,
    };

    if (values["max-total-charge-usd"] !== undefined) {
      const budget = Number.parseFloat(values["max-total-charge-usd"]);
      if (Number.isNaN(budget) || budget < 0) {
        throw new Error("--max-total-charge-usd must be a non-negative number.");
      }
      payload.maxTotalChargeUsd = budget;
    }

    return payload;
  }

  const inlineFiles = (values["inline-file"] || []).map((filePath) => {
    const contentBase64 = readFileSync(filePath).toString("base64");
    return {
      filename: basename(filePath),
      contentBase64,
    };
  });

  return {
    urls,
    inlineFiles,
    redactPii: true,
    extractTables: true,
    chunkMaxTokens: parsedChunkTokens ?? 500,
    chunkOverlapTokens: 50,
    checkRobotsTxt: true,
    includeSummary: true,
  };
}

async function main() {
  const { values } = parseArgs({
    options: {
      actor: { type: "string" },
      url: { type: "string", multiple: true },
      "inline-file": { type: "string", multiple: true },
      "monitor-id": { type: "string", default: "agentkit-cli" },
      "extract-full-content": { type: "boolean", default: false },
      "chunk-max-tokens": { type: "string" },
      "crawl-mode": { type: "string", default: "url_list" },
      "max-pages": { type: "string", default: "25" },
      "max-links-per-page": { type: "string", default: "50" },
      "max-total-charge-usd": { type: "string" },
      timeout: { type: "string", default: "120" },
      help: { type: "boolean", short: "h", default: false },
    },
  });

  if (values.help) {
    printUsage();
    return 0;
  }

  const actor = values.actor;
  if (!actor || !(actor in ACTOR_SLUGS)) {
    console.error(
      "Error: --actor must be one of: site-signal, feed-delta, doc-to-rag, or link-audit."
    );
    return 1;
  }

  if (values["inline-file"] && values["inline-file"].length > 0 && actor !== "doc-to-rag") {
    console.error("Error: --inline-file is supported only with --actor doc-to-rag.");
    return 1;
  }

  const token = (process.env.APIFY_TOKEN || "").trim();
  if (!token) {
    console.error("Error: APIFY_TOKEN environment variable is required.");
    return 1;
  }

  const timeoutSec = Number.parseInt(values.timeout, 10);
  if (Number.isNaN(timeoutSec) || timeoutSec <= 0) {
    console.error("Error: --timeout must be a positive integer.");
    return 1;
  }

  const payload = buildPayload(actor, values);
  const endpoint = `https://api.apify.com/v2/acts/${ACTOR_SLUGS[actor]}/run-sync-get-dataset-items`;

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(timeoutSec * 1000),
  });

  const text = await response.text();
  if (!response.ok) {
    console.error(`Apify API HTTP ${response.status}: ${text}`);
    return 1;
  }

  const data = JSON.parse(text);
  console.log(JSON.stringify(data, null, 2));
  return 0;
}

main()
  .then((code) => {
    process.exitCode = code;
  })
  .catch((err) => {
    console.error(`Error: ${err instanceof Error ? err.message : String(err)}`);
    process.exitCode = 1;
  });
