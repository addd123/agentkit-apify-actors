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
2. **SSRF & DNS-Rebinding Protection:**
   - Only `http` and `https` URL schemes are permitted.
   - Loopback, RFC 1918 private networks, link-local / cloud metadata endpoints (`169.254.169.254`), CGNAT, multicast, and reserved ranges are strictly blocked using single-lookup DNS resolution with pinned IP connections and TLS/SNI pool isolation.
3. **Ethical `robots.txt` Compliance:**
   - Origin `/robots.txt` is evaluated prior to requesting target content (including across cross-origin redirects), failing closed on `5xx` responses.
4. **Parser & Payload Hardening:**
   - XML feeds, sitemaps (`defusedxml` XXE / Billion-Laughs DTD protections), and Office Open XML containers enforce XML External Entity (XXE) protections, Zip-Bomb ratio/size limits, and streaming download caps (`maxDownloadMb`).

---

## Reporting a Vulnerability

If you discover a security vulnerability, SSRF bypass, PII leakage edge case, or parser issue affecting any AgentKit Apify Actor or an example template in this repository:

- **Preferred (Private Disclosure):** Submit a confidential report via GitHub Private Vulnerability Reporting:  
  [https://github.com/addd123/agentkit-apify-actors/security/advisories/new](https://github.com/addd123/agentkit-apify-actors/security/advisories/new)
- **Please Do NOT** post exploitable payloads, private tokens, or unredacted sensitive data in public GitHub issues.
- For non-security documentation fixes, broken template references, or feature requests, open a standard issue in this repository.
