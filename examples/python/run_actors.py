#!/usr/bin/env python3
"""Stdlib-only Python 3.10+ CLI to run AgentKit Apify Actors synchronously."""

from __future__ import annotations

import argparse
import base64
import json
import os
import sys
import urllib.error
import urllib.request
from pathlib import Path
from typing import Any

ACTOR_SLUGS: dict[str, str] = {
    "site-signal": "multicoloured_molasses~site-signal-auditor",
    "feed-delta": "multicoloured_molasses~feed-delta-monitor",
    "doc-to-rag": "multicoloured_molasses~doc-to-rag-markdown",
    "link-audit": "multicoloured_molasses~link-redirect-auditor",
    "ats-jobs-scraper": "multicoloured_molasses~ats-jobs-scraper",
}

DEFAULT_URLS: dict[str, list[str]] = {
    "site-signal": ["https://example.com"],
    "feed-delta": ["https://www.jsonfeed.org/feed.json"],
    "doc-to-rag": [
        "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf"
    ],
    "link-audit": ["https://example.com"],
}

DEFAULT_ATS_BOARDS: list[str] = [
    "greenhouse:stripe",
    "ashby:linear",
    "lever:palantir",
]


def build_payload(args: argparse.Namespace) -> dict[str, Any]:
    """Build the Actor input JSON payload from CLI arguments."""
    if args.actor == "ats-jobs-scraper":
        boards = (
            list(args.board)
            if args.board
            else (
                []
                if (args.company_domain or args.use_catalog)
                else list(DEFAULT_ATS_BOARDS)
            )
        )
        return {
            "boards": boards,
            "companyDomains": list(args.company_domain or []),
            "useCatalog": bool(args.use_catalog),
            "atsPlatforms": [
                "greenhouse",
                "ashby",
                "lever",
                "smartrecruiters",
                "workday",
            ],
            "keywords": list(args.keyword or []),
            "excludeKeywords": [],
            "locations": list(args.location or []),
            "remoteOnly": bool(args.remote_only),
            "minSalaryUsd": args.min_salary_usd,
            "postedWithinDays": 0,
            "includeDescription": True,
            "redactPii": True,
            "onlyNewJobs": bool(args.only_new_jobs),
            "stateStoreName": args.state_store_name,
            "maxJobs": args.max_jobs,
            "maxBoards": args.max_boards,
            "concurrency": 5,
            "requestTimeoutSec": 20,
            "maxTotalChargeUsd": (
                args.max_total_charge_usd
                if args.max_total_charge_usd is not None
                else 0
            ),
        }

    urls = args.url if args.url else ([] if args.inline_file else DEFAULT_URLS[args.actor])

    if args.actor == "site-signal":
        return {
            "urls": urls,
            "concurrency": 5,
            "timeoutSeconds": 15,
            "checkRobotsTxt": True,
            "checkSsl": True,
            "checkDnsEmailAuth": True,
            "checkBrokenLinks": False,
            "includeSummary": True,
        }

    if args.actor == "feed-delta":
        return {
            "urls": urls,
            "monitorId": args.monitor_id,
            "autoDiscover": True,
            "stateful": True,
            "onlyChanges": True,
            "extractFullContent": args.extract_full_content,
            "chunkMaxTokens": args.chunk_max_tokens if args.chunk_max_tokens is not None else 0,
            "chunkOverlapTokens": 50,
            "checkRobotsTxt": True,
            "includeSummary": True,
        }

    if args.actor == "link-audit":
        payload: dict[str, Any] = {
            "urls": urls,
            "crawlMode": args.crawl_mode,
            "maxPages": args.max_pages,
            "maxRedirects": 10,
            "checkOutboundLinks": True,
            "maxLinksPerPage": args.max_links_per_page,
            "includeExternalLinks": True,
            "extractStructuredData": True,
            "redactPii": True,
            "checkRobotsTxt": True,
            "timeoutSeconds": 15,
            "maxDownloadMb": 5,
            "concurrency": 5,
            "includeSummary": True,
        }
        if args.max_total_charge_usd is not None:
            payload["maxTotalChargeUsd"] = args.max_total_charge_usd
        return payload

    inline_files: list[dict[str, str]] = []
    for raw_path in args.inline_file or []:
        file_path = Path(raw_path)
        if not file_path.is_file():
            raise FileNotFoundError(f"Inline file not found: {raw_path}")
        encoded = base64.b64encode(file_path.read_bytes()).decode("ascii")
        inline_files.append({"filename": file_path.name, "contentBase64": encoded})

    return {
        "urls": urls,
        "inlineFiles": inline_files,
        "redactPii": True,
        "extractTables": True,
        "chunkMaxTokens": args.chunk_max_tokens if args.chunk_max_tokens is not None else 500,
        "chunkOverlapTokens": 50,
        "checkRobotsTxt": True,
        "includeSummary": True,
    }


def run_actor_sync(
    actor_key: str,
    payload: dict[str, Any],
    token: str,
    timeout: int,
) -> Any:
    """POST input to Apify run-sync-get-dataset-items and parse JSON response."""
    slug = ACTOR_SLUGS[actor_key]
    endpoint = f"https://api.apify.com/v2/acts/{slug}/run-sync-get-dataset-items"
    body = json.dumps(payload).encode("utf-8")
    request = urllib.request.Request(
        endpoint,
        data=body,
        method="POST",
        headers={
            "Authorization": f"Bearer {token}",
            "Content-Type": "application/json",
            "Accept": "application/json",
        },
    )
    with urllib.request.urlopen(request, timeout=timeout) as response:
        return json.loads(response.read().decode("utf-8"))


def parse_args(argv: list[str] | None = None) -> argparse.Namespace:
    """Parse CLI arguments."""
    parser = argparse.ArgumentParser(
        description="Run an AgentKit Apify Actor via the Apify v2 REST API."
    )
    parser.add_argument(
        "--actor",
        required=True,
        choices=sorted(ACTOR_SLUGS.keys()),
        help="Target Actor preset: site-signal, feed-delta, doc-to-rag, link-audit, or ats-jobs-scraper.",
    )
    parser.add_argument(
        "--url",
        action="append",
        help="Public HTTP/HTTPS target URL (repeatable; not used for ats-jobs-scraper).",
    )
    parser.add_argument(
        "--board",
        action="append",
        help="ATS board shorthand or URL for ats-jobs-scraper (repeatable, e.g. greenhouse:stripe).",
    )
    parser.add_argument(
        "--company-domain",
        action="append",
        help="Company domain or career URL for ats-jobs-scraper auto-discovery (repeatable).",
    )
    parser.add_argument(
        "--use-catalog",
        action="store_true",
        help="Search built-in 59-board verified catalog in ats-jobs-scraper.",
    )
    parser.add_argument(
        "--keyword",
        action="append",
        help="Include keyword filter for ats-jobs-scraper (repeatable).",
    )
    parser.add_argument(
        "--location",
        action="append",
        help="Location substring filter for ats-jobs-scraper (repeatable).",
    )
    parser.add_argument(
        "--remote-only",
        action="store_true",
        help="Filter to remote jobs only in ats-jobs-scraper.",
    )
    parser.add_argument(
        "--min-salary-usd",
        type=int,
        default=0,
        help="Minimum annual USD salary estimate for ats-jobs-scraper (default: 0).",
    )
    parser.add_argument(
        "--only-new-jobs",
        action="store_true",
        help="Enable incremental delta mode via Named KVS in ats-jobs-scraper.",
    )
    parser.add_argument(
        "--state-store-name",
        default="ats-jobs-delta-state",
        help="Named KVS store for ats-jobs-scraper delta state (default: ats-jobs-delta-state).",
    )
    parser.add_argument(
        "--max-jobs",
        type=int,
        default=25,
        help="Max matched jobs to output for ats-jobs-scraper (default: 25).",
    )
    parser.add_argument(
        "--max-boards",
        type=int,
        default=10,
        help="Max ATS boards to query for ats-jobs-scraper (default: 10).",
    )
    parser.add_argument(
        "--inline-file",
        action="append",
        help="Local document path to Base64-encode for doc-to-rag (repeatable).",
    )
    parser.add_argument(
        "--monitor-id",
        default="agentkit-cli",
        help="State namespace for feed-delta-monitor (default: agentkit-cli).",
    )
    parser.add_argument(
        "--extract-full-content",
        action="store_true",
        help="Fetch full article Markdown in feed-delta-monitor.",
    )
    parser.add_argument(
        "--chunk-max-tokens",
        type=int,
        default=None,
        help="Override chunkMaxTokens for feed-delta or doc-to-rag.",
    )
    parser.add_argument(
        "--crawl-mode",
        choices=["url_list", "sitemap", "same_domain_bfs"],
        default="url_list",
        help="Crawl mode for link-audit (default: url_list).",
    )
    parser.add_argument(
        "--max-pages",
        type=int,
        default=25,
        help="Max pages to audit for link-audit (default: 25).",
    )
    parser.add_argument(
        "--max-links-per-page",
        type=int,
        default=50,
        help="Max unique outbound links checked per page for link-audit (default: 50).",
    )
    parser.add_argument(
        "--max-total-charge-usd",
        type=float,
        default=None,
        help="Optional USD budget cap for link-audit or ats-jobs-scraper (e.g. 0.5).",
    )
    parser.add_argument(
        "--timeout",
        type=int,
        default=120,
        help="HTTP request timeout in seconds (default: 120).",
    )
    return parser.parse_args(argv)


def main() -> int:
    """Entrypoint."""
    args = parse_args()

    try:
        token = os.environ["APIFY_TOKEN"].strip()
    except KeyError:
        token = ""

    if not token:
        print(
            "Error: APIFY_TOKEN environment variable is required.",
            file=sys.stderr,
        )
        return 1

    if args.inline_file and args.actor != "doc-to-rag":
        print(
            "Error: --inline-file is supported only with --actor doc-to-rag.",
            file=sys.stderr,
        )
        return 1

    if args.url and args.actor == "ats-jobs-scraper":
        print(
            "Error: --url is not used with --actor ats-jobs-scraper; use --board or --company-domain.",
            file=sys.stderr,
        )
        return 1

    try:
        payload = build_payload(args)
        items = run_actor_sync(args.actor, payload, token, args.timeout)
    except FileNotFoundError as exc:
        print(f"Error: {exc}", file=sys.stderr)
        return 1
    except urllib.error.HTTPError as exc:
        detail = exc.read().decode("utf-8", errors="replace")
        print(f"Apify API HTTP {exc.code}: {detail}", file=sys.stderr)
        return 1
    except urllib.error.URLError as exc:
        print(f"Network error: {exc.reason}", file=sys.stderr)
        return 1

    print(json.dumps(items, indent=2, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
