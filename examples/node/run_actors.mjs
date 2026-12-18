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
  "ats-jobs-scraper": "multicoloured_molasses~ats-jobs-scraper",
};

const DEFAULT_URLS = {
  "site-signal": ["https://example.com"],
  "feed-delta": ["https://www.jsonfeed.org/feed.json"],
  "doc-to-rag": [
    "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf",
  ],
  "link-audit": ["https://example.com"],
};

const DEFAULT_ATS_BOARDS = [
  "greenhouse:stripe",
  "ashby:linear",
  "lever:palantir",
];

const CRAWL_MODES = new Set(["url_list", "sitemap", "same_domain_bfs"]);

function printUsage() {
  console.log(`Usage: node examples/node/run_actors.mjs --actor <name> [options]

Actors:
  site-signal       Website Tech Stack, SSL, Security & AI-Readiness Auditor
  feed-delta        RSS, Atom, JSON Feed & Sitemap Delta Monitor
  doc-to-rag        PDF, DOCX, XLSX & PPTX to AI Markdown, Tables & RAG Chunks
  link-audit        Broken Link, Redirect Chain, Sitemap & Schema Auditor
  ats-jobs-scraper  ATS Jobs Scraper — Greenhouse, Ashby, Lever, SmartRecruiters & Workday

Options:
  --actor <name>                Required Actor preset
  --url <url>                   Target public HTTP/HTTPS URL (repeatable; not for ats-jobs-scraper)
  --board <spec>                ATS board shorthand or URL for ats-jobs-scraper (repeatable)
  --company-domain <domain>     Company domain/career URL for ats-jobs-scraper auto-discovery (repeatable)
  --use-catalog                 Search built-in 59-board verified catalog in ats-jobs-scraper
  --keyword <word>              Include keyword filter for ats-jobs-scraper (repeatable)
  --location <loc>              Location substring filter for ats-jobs-scraper (repeatable)
  --remote-only                 Filter to remote jobs only in ats-jobs-scraper
  --min-salary-usd <usd>        Minimum annual USD salary estimate for ats-jobs-scraper (default: 0)
  --only-new-jobs               Enable incremental delta mode via Named KVS in ats-jobs-scraper
  --state-store-name <name>     Named KVS store for ats-jobs-scraper (default: ats-jobs-delta-state)
  --max-jobs <n>                Max matched jobs to output for ats-jobs-scraper (default: 25)
  --max-boards <n>              Max ATS boards to query for ats-jobs-scraper (default: 10)
  --inline-file <path>          Local document path to Base64-encode for doc-to-rag (repeatable)
  --monitor-id <id>             Monitor state ID for feed-delta (default: agentkit-cli)
  --extract-full-content        Fetch full article Markdown in feed-delta
  --chunk-max-tokens <n>        Override chunkMaxTokens for feed-delta or doc-to-rag
  --crawl-mode <mode>           Crawl mode for link-audit: url_list|sitemap|same_domain_bfs (default: url_list)
  --max-pages <n>               Max pages to audit for link-audit (default: 25)
  --max-links-per-page <n>      Max outbound links checked per page for link-audit (default: 50)
  --max-total-charge-usd <usd>  Optional USD budget cap for link-audit or ats-jobs-scraper
  --timeout <seconds>           HTTP request timeout in seconds (default: 120)
  -h, --help                    Show this help message

Environment:
  APIFY_TOKEN                   Required Apify API token
`);
}

function buildPayload(actor, values) {
  if (actor === "ats-jobs-scraper") {
    const minSalaryUsd = Number.parseInt(values["min-salary-usd"], 10);
    if (Number.isNaN(minSalaryUsd) || minSalaryUsd < 0) {
      throw new Error("--min-salary-usd must be a non-negative integer.");
    }

    const maxJobs = Number.parseInt(values["max-jobs"], 10);
    if (Number.isNaN(maxJobs) || maxJobs < 1 || maxJobs > 10000) {
      throw new Error("--max-jobs must be an integer between 1 and 10000.");
    }

    const maxBoards = Number.parseInt(values["max-boards"], 10);
    if (Number.isNaN(maxBoards) || maxBoards < 1 || maxBoards > 200) {
      throw new Error("--max-boards must be an integer between 1 and 200.");
    }

    let maxTotalChargeUsd = 0;
    if (values["max-total-charge-usd"] !== undefined) {
      const budget = Number.parseFloat(values["max-total-charge-usd"]);
      if (Number.isNaN(budget) || budget < 0) {
        throw new Error("--max-total-charge-usd must be a non-negative number.");
      }
      maxTotalChargeUsd = budget;
    }

    const boards =
      values.board && values.board.length > 0
        ? values.board
        : (values["company-domain"] && values["company-domain"].length > 0) ||
            values["use-catalog"]
          ? []
          : [...DEFAULT_ATS_BOARDS];

    return {
      boards,
      companyDomains: values["company-domain"] || [],
      useCatalog: Boolean(values["use-catalog"]),
      atsPlatforms: [
        "greenhouse",
        "ashby",
        "lever",
        "smartrecruiters",
        "workday",
      ],
      keywords: values.keyword || [],
      excludeKeywords: [],
      locations: values.location || [],
      remoteOnly: Boolean(values["remote-only"]),
      minSalaryUsd,
      postedWithinDays: 0,
      includeDescription: true,
      redactPii: true,
      onlyNewJobs: Boolean(values["only-new-jobs"]),
      stateStoreName: values["state-store-name"] || "ats-jobs-delta-state",
      maxJobs,
      maxBoards,
      concurrency: 5,
      requestTimeoutSec: 20,
      maxTotalChargeUsd,
    };
  }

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
      board: { type: "string", multiple: true },
      "company-domain": { type: "string", multiple: true },
      "use-catalog": { type: "boolean", default: false },
      keyword: { type: "string", multiple: true },
      location: { type: "string", multiple: true },
      "remote-only": { type: "boolean", default: false },
      "min-salary-usd": { type: "string", default: "0" },
      "only-new-jobs": { type: "boolean", default: false },
      "state-store-name": { type: "string", default: "ats-jobs-delta-state" },
      "max-jobs": { type: "string", default: "25" },
      "max-boards": { type: "string", default: "10" },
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
      "Error: --actor must be one of: site-signal, feed-delta, doc-to-rag, link-audit, or ats-jobs-scraper."
    );
    return 1;
  }

  if (values["inline-file"] && values["inline-file"].length > 0 && actor !== "doc-to-rag") {
    console.error("Error: --inline-file is supported only with --actor doc-to-rag.");
    return 1;
  }

  if (values.url && values.url.length > 0 && actor === "ats-jobs-scraper") {
    console.error(
      "Error: --url is not used with --actor ats-jobs-scraper; use --board or --company-domain."
    );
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
