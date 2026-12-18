#!/usr/bin/env bash
# Copy-paste cURL quickstart for AgentKit Apify Actors.
# Requires: export APIFY_TOKEN="<YOUR_APIFY_TOKEN>"

set -euo pipefail

: "${APIFY_TOKEN:?Set APIFY_TOKEN before running this script}"

TARGET="${1:-site-signal}"

case "${TARGET}" in
  site-signal)
    curl --fail --silent --show-error \
      -X POST "https://api.apify.com/v2/acts/multicoloured_molasses~site-signal-auditor/run-sync-get-dataset-items" \
      -H "Authorization: Bearer ${APIFY_TOKEN}" \
      -H "Content-Type: application/json" \
      -d '{
        "urls": ["https://example.com", "https://apify.com"],
        "concurrency": 5,
        "timeoutSeconds": 15,
        "checkRobotsTxt": true,
        "checkSsl": true,
        "checkDnsEmailAuth": true,
        "checkBrokenLinks": false,
        "includeSummary": true
      }'
    ;;

  feed-delta)
    curl --fail --silent --show-error \
      -X POST "https://api.apify.com/v2/acts/multicoloured_molasses~feed-delta-monitor/run-sync-get-dataset-items" \
      -H "Authorization: Bearer ${APIFY_TOKEN}" \
      -H "Content-Type: application/json" \
      -d '{
        "urls": ["https://www.jsonfeed.org/feed.json"],
        "monitorId": "curl-quickstart",
        "autoDiscover": true,
        "stateful": true,
        "onlyChanges": true,
        "extractFullContent": true,
        "chunkMaxTokens": 400,
        "chunkOverlapTokens": 50,
        "checkRobotsTxt": true,
        "includeSummary": true
      }'
    ;;

  doc-to-rag)
    curl --fail --silent --show-error \
      -X POST "https://api.apify.com/v2/acts/multicoloured_molasses~doc-to-rag-markdown/run-sync-get-dataset-items" \
      -H "Authorization: Bearer ${APIFY_TOKEN}" \
      -H "Content-Type: application/json" \
      -d '{
        "urls": ["https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf"],
        "redactPii": true,
        "extractTables": true,
        "chunkMaxTokens": 500,
        "chunkOverlapTokens": 50,
        "checkRobotsTxt": true,
        "includeSummary": true
      }'
    ;;

  doc-inline)
    curl --fail --silent --show-error \
      -X POST "https://api.apify.com/v2/acts/multicoloured_molasses~doc-to-rag-markdown/run-sync-get-dataset-items" \
      -H "Authorization: Bearer ${APIFY_TOKEN}" \
      -H "Content-Type: application/json" \
      -d '{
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
        "includeSummary": true
      }'
    ;;

  link-audit)
    curl --fail --silent --show-error \
      -X POST "https://api.apify.com/v2/acts/multicoloured_molasses~link-redirect-auditor/run-sync-get-dataset-items" \
      -H "Authorization: Bearer ${APIFY_TOKEN}" \
      -H "Content-Type: application/json" \
      -d '{
        "urls": ["https://example.com"],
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
      }'
    ;;

  ats-jobs-scraper)
    curl --fail --silent --show-error \
      -X POST "https://api.apify.com/v2/acts/multicoloured_molasses~ats-jobs-scraper/run-sync-get-dataset-items" \
      -H "Authorization: Bearer ${APIFY_TOKEN}" \
      -H "Content-Type: application/json" \
      -d '{
        "boards": ["greenhouse:stripe", "ashby:linear", "lever:palantir"],
        "useCatalog": false,
        "remoteOnly": false,
        "includeDescription": true,
        "redactPii": true,
        "onlyNewJobs": false,
        "stateStoreName": "ats-jobs-delta-state",
        "maxJobs": 25,
        "maxBoards": 10,
        "concurrency": 5,
        "requestTimeoutSec": 20
      }'
    ;;

  *)
    echo "Usage: $0 {site-signal|feed-delta|doc-to-rag|doc-inline|link-audit|ats-jobs-scraper}" >&2
    exit 1
    ;;
esac
echo ""
