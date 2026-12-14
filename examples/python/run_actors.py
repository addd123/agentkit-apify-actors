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
}

DEFAULT_URLS: dict[str, list[str]] = {
    "site-signal": ["https://example.com"],
    "feed-delta": ["https://www.jsonfeed.org/feed.json"],
    "doc-to-rag": [
        "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf"
    ],
}


def build_payload(args: argparse.Namespace) -> dict[str, Any]:
    """Build the Actor input JSON payload from CLI arguments."""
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


def parse_args() -> argparse.Namespace:
    """Parse CLI arguments."""
    parser = argparse.ArgumentParser(
        description="Run an AgentKit Apify Actor via the Apify v2 REST API."
    )
    parser.add_argument(
        "--actor",
        required=True,
        choices=sorted(ACTOR_SLUGS.keys()),
        help="Target Actor preset: site-signal, feed-delta, or doc-to-rag.",
    )
    parser.add_argument(
        "--url",
        action="append",
        help="Public HTTP/HTTPS target URL (repeatable).",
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
        "--timeout",
        type=int,
        default=120,
        help="HTTP request timeout in seconds (default: 120).",
    )
    return parser.parse_args()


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
