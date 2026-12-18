# Security & Zero-PII Policy

## Repository Scope

This repository (`addd123/agentkit-apify-actors`) contains **public documentation, MCP configurations, and automation integration templates** only. The live Actors run on the Apify platform under the [`multicoloured_molasses`](https://apify.com/multicoloured_molasses) publisher profile.

---

## Zero-PII & Security Design Commitments

All AgentKit Apify Actors follow strict privacy-by-default and defensive crawling principles:

1. **Zero-PII by Default:**
   - **Site Signal Auditor (`site-signal-auditor`):** Never extracts or emits personal names, personal email addresses, phone numbers, individual social profiles, or raw cookie values. DNS `MX` records map strictly to provider categories, and DMARC `rua`/`ruf` contact addresses are discarded.
   - **Feed Delta Monitor (`feed-delta-monitor`):** Omits feed `<author>`, `<dc:creator>`, `<managingEditor>`, `<contributor>`, and JSON Feed `author`/`authors` metadata, and redacts incidental email addresses and phone numbers across extracted fields.
   - **Doc to RAG Markdown (`doc-to-rag-markdown`):** Enables `redactPii: true` by default to replace email addresses (`[REDACTED_EMAIL]`), phone numbers (`[REDACTED_PHONE]`), and `mailto:`/`tel:` URIs across `title`, `source_uri`, `filename`, `markdown`, `tables[]`, `chunks[]`, and `error_message`, while never emitting document author/modifier metadata.
   - **Broken Link, Redirect Chain, Sitemap & Schema Auditor (`link-redirect-auditor`):** Enables `redactPii: true` by default to scrub emails, phone numbers, JWTs, Bearer tokens, API keys, and national IDs across extracted metadata and error strings, while skipping and counting `mailto:`, `tel:`, `javascript:`, and `#` links without storing raw addresses or phone numbers.
   - **ATS Jobs Scraper (`ats-jobs-scraper`):** Enables `redactPii: true` by default to redact personal email addresses (`[REDACTED_EMAIL]`), phone numbers (`[REDACTED_PHONE]`), and SSNs/national IDs (`[REDACTED_ID]`) in unstructured job descriptions while preserving trailing punctuation and keeping public `job_url`, `apply_url`, and `company_name` intact.
2. **SSRF & DNS-Rebinding Protection:**
   - Only `http` and `https` URL schemes are permitted.
   - Loopback, RFC 1918 private networks, link-local / cloud metadata endpoints (`169.254.169.254`), CGNAT, multicast, reserved, IPv4-mapped IPv6, NAT64, and obfuscated (hex/octal/integer) IP ranges are strictly blocked across direct targets, every redirect hop, and `ats-jobs-scraper` `companyDomains` auto-discovered career links using single-lookup DNS resolution with pinned-IP TCP connections and preserved `server_hostname` TLS SNI verification & pool isolation.
3. **Ethical `robots.txt` Compliance:**
   - Origin `/robots.txt` is evaluated prior to requesting target content (including across cross-origin redirects and `ats-jobs-scraper` `companyDomains` auto-discovery), failing closed on `5xx` responses (and on `401`/`403` or network errors during `ats-jobs-scraper` auto-discovery).
4. **Parser & Payload Hardening:**
   - XML feeds, sitemaps (`defusedxml` XXE / Billion-Laughs DTD protections), and Office Open XML containers enforce XML External Entity (XXE) protections, Zip-Bomb ratio/size limits, and streaming download/decompression caps (`maxDownloadMb`; `10 MB` JSON and `2 MB` HTML caps on `ats-jobs-scraper`).

---

## Reporting a Vulnerability

If you discover a security vulnerability, SSRF bypass, PII leakage edge case, or parser issue affecting any AgentKit Apify Actor or an example template in this repository:

- **Preferred (Private Disclosure):** Submit a confidential report via GitHub Private Vulnerability Reporting:  
  [https://github.com/addd123/agentkit-apify-actors/security/advisories/new](https://github.com/addd123/agentkit-apify-actors/security/advisories/new)
- **Please Do NOT** post exploitable payloads, private tokens, or unredacted sensitive data in public GitHub issues.
- For non-security documentation fixes, broken template references, or feature requests, open a standard issue in this repository.
