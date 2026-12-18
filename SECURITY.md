<div align="center">

<img src="./public/icon.svg" alt="AMALDA Legal" width="76" height="76" />

# 🛡️ Security & Disclosure Policy

### AMALDA Legal — Frontend (`amalda-frontend`)
*Adaptive Multi-Agent Legal Document Analysis Workspace*

<p align="center">
  <a href="https://amaldalegal.pages.dev"><img src="https://img.shields.io/badge/Frontend_Workspace-amaldalegal.pages.dev-000000?style=for-the-badge&logo=cloudflare&logoColor=white" alt="Frontend Workspace" /></a>
  <a href="https://github.com/OsmanAhmedKhan/amalda-backend/blob/main/SECURITY.md"><img src="https://img.shields.io/badge/Backend_Security_Policy-amalda--backend-CC0000?style=for-the-badge&logo=github&logoColor=white" alt="Backend Security Policy" /></a>
  <a href="mailto:osmanahkhan@gmail.com"><img src="https://img.shields.io/badge/Private_Security_Contact-osmanahkhan%40gmail.com-111111?style=for-the-badge&logo=gmail&logoColor=white" alt="Private Security Contact" /></a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Document-SECURITY.md-111111?style=flat-square" alt="Document: SECURITY.md" />
  <img src="https://img.shields.io/badge/Supported_Branch-0.1.x_(main)-008800?style=flat-square" alt="Supported: 0.1.x (main)" />
  <img src="https://img.shields.io/badge/Acknowledgment_SLA-%E2%89%A4_48_Hours-2563EB?style=flat-square" alt="Acknowledgment SLA: 48 Hours" />
  <img src="https://img.shields.io/badge/Disclosure_Model-Coordinated_Private_Disclosure-000000?style=flat-square" alt="Coordinated Private Disclosure" />
  <img src="https://img.shields.io/badge/Runtime-Next.js_16_%2B_Cloudflare_OpenNext-F38020?style=flat-square" alt="Next.js 16 + Cloudflare OpenNext" />
</p>

<p align="center">
  <a href="#2-supported-versions--maintenance-lifecycle">Supported Versions</a> &nbsp;·&nbsp;
  <a href="#3-security-scope--threat-surface-taxonomy">Security Scope</a> &nbsp;·&nbsp;
  <a href="#5-cryptographic-secret-isolation--route-protection-controls">Zero-Trust Controls</a> &nbsp;·&nbsp;
  <a href="#6-bff-proxy--edge-runtime-hardening-matrix">BFF Hardening</a> &nbsp;·&nbsp;
  <a href="#8-reporting-a-vulnerability">Report Privately</a> &nbsp;·&nbsp;
  <a href="#10-response-triage--coordinated-disclosure-process">Response SLA</a> &nbsp;·&nbsp;
  <a href="#11-incident-containment--credential-rotation-runbook">Incident Runbook</a>
</p>

</div>

---

> [!CAUTION]
> **CRITICAL — ZERO PUBLIC VULNERABILITY DISCLOSURE:**  
> **Do NOT report security vulnerabilities through public GitHub Issues, public Pull Requests, Discussions, or commit comments.** Publicly disclosing flaws affecting session handling, tenant isolation, cryptographic URL tokens, administrative gates, or server-side secrets puts active users and confidential legal documents at immediate risk. Use the private reporting channels specified in **[Section 8: Reporting a Vulnerability](#8-reporting-a-vulnerability)**.

> [!NOTE]
> **Companion Backend Engine Security Policy:**  
> This policy governs the **AMALDA Legal Frontend** (`amalda-frontend`, [`https://amaldalegal.pages.dev`](https://amaldalegal.pages.dev)), covering Next.js 16 App Router SSR, Supabase SSR authentication, `proxy.ts` middleware, server-side BFF proxies, cryptographic document slugs, `/admin` dual verification, and client-side rendering. For vulnerabilities affecting the Python/FastAPI ASGI gateway, 9-format document extraction/OCR, Supabase `pgvector` tenant isolation, `EnterpriseLLMGateway`, or LLM prompt injection, please refer to the **[AMALDA Backend Security Policy](https://github.com/OsmanAhmedKhan/amalda-backend/blob/main/SECURITY.md)**.

---

## Document Control & Security Governance Metadata

| Attribute | Specification |
| :--- | :--- |
| **Document Identifier** | `AMALDA-FE-SECURITY-DISCLOSURE-POLICY` |
| **Covered System** | **AMALDA Legal — Frontend** (`amalda-frontend`, Next.js `16.5.0` / React `19.3.0` / `@opennextjs/cloudflare`) |
| **Production Edge** | [`https://amaldalegal.pages.dev`](https://amaldalegal.pages.dev) |
| **Companion Backend Policy** | [`amalda-backend/SECURITY.md`](https://github.com/OsmanAhmedKhan/amalda-backend/blob/main/SECURITY.md) |
| **Active Supported Release** | `0.1.x` (`main` branch) |
| **Primary Security Custodian** | **Osman Ahmed Khan** (Principal Systems Architect & Engineering Lead) |
| **Private Disclosure Channels** | Direct Email: `osmanahkhan@gmail.com` · Private Message: [LinkedIn](https://www.linkedin.com/in/osman-ahmedkhan) |
| **Initial Acknowledgment SLA** | Within **48 hours** of private receipt |
| **Coordinated Disclosure Model** | Private verification → Remediation & Cloudflare/Backend rollout → Coordinated public credit |

---

## Table of Contents

<details open>
<summary><b>Expand / Collapse Complete Security & Disclosure Policy (13 Sections)</b></summary>

<br />

1. [Security Philosophy & Architectural Trust Boundaries](#1-security-philosophy--architectural-trust-boundaries)
2. [Supported Versions & Maintenance Lifecycle](#2-supported-versions--maintenance-lifecycle)
3. [Security Scope & Threat Surface Taxonomy](#3-security-scope--threat-surface-taxonomy)
4. [Out-of-Scope Boundaries & Cross-Repository Routing](#4-out-of-scope-boundaries--cross-repository-routing)
5. [Cryptographic, Secret Isolation & Route Protection Controls](#5-cryptographic-secret-isolation--route-protection-controls)
6. [BFF Proxy & Edge Runtime Hardening Matrix](#6-bff-proxy--edge-runtime-hardening-matrix)
7. [Client-Side Rendering, PDF Viewer & Export Security Controls](#7-client-side-rendering-pdf-viewer--export-security-controls)
8. [Reporting a Vulnerability](#8-reporting-a-vulnerability)
9. [Severity Classification & Impact Triage Matrix](#9-severity-classification--impact-triage-matrix)
10. [Response, Triage & Coordinated Disclosure Process](#10-response-triage--coordinated-disclosure-process)
11. [Incident Containment & Credential Rotation Runbook](#11-incident-containment--credential-rotation-runbook)
12. [Safe Harbor & Good-Faith Research Guidelines](#12-safe-harbor--good-faith-research-guidelines)
13. [Pre-Merge Security Verification Checklist & Companion Policies](#13-pre-merge-security-verification-checklist--companion-policies)

</details>

---

<a id="1-security-philosophy--architectural-trust-boundaries"></a>

## 1. Security Philosophy & Architectural Trust Boundaries

Security, session integrity, and strict tenant isolation are fundamental to the **AMALDA Legal** frontend workspace (`https://amaldalegal.pages.dev`). Because legal teams, corporate counsel, and commercial reviewers process sensitive contracts inside authenticated sessions, `amalda-frontend` is engineered as a **Zero-Trust Backend-for-Frontend (BFF) Edge Boundary**:

- **The Browser Is Untrusted:** No upstream service API keys (`AMALDA_BACKEND_API_KEY`), cryptographic URL secrets (`AMALDA_SLUG_SECRET`), direct database credentials, or raw Supabase Private Storage URLs are ever shipped to or trusted from client-side JavaScript.
- **Defense-in-Depth Across Three Gates:** Protected navigation is verified independently at the edge middleware (`proxy.ts`), inside Server Component layouts (`src/app/(workspace)/layout.tsx`, `src/app/admin/page.tsx`), and inside every Server Action and Edge API route proxy prior to injecting server-side credentials.
- **Strict Cross-Repository Isolation:** Frontend presentation and session boundaries remain strictly decoupled from backend extraction, vector retrieval, and multi-agent AI execution, minimizing blast radius and clarifying security ownership.

### Trust Zone & Security Boundary Architecture

```mermaid
flowchart TB
    subgraph Zone0["Zone 0 — Untrusted Browser Client (React 19 + TanStack Query v5)"]
        PublicPages["Public Static Routes (10 Pages)<br/>Zero Secrets · Read-Only"]
        WorkspaceClient["Authenticated Client Shell<br/>Markdown/Citations · react-pdf / pdfjs-dist · Exports"]
    end

    subgraph Zone1["Zone 1 — Cloudflare OpenNext Edge Boundary (Zero-Trust BFF)"]
        MW["Gate 1: Edge Middleware (proxy.ts)<br/>Cookie Validation · 307 Redirects"]
        ServerGuards["Gate 2: Server Layouts & Dual Admin Guard<br/>supabase.auth.getUser() · hasValidAdminSession() + ROOT_ADMIN_EMAIL"]
        SlugCrypto["Gate 3: Cryptographic URL Routing<br/>AMALDA_SLUG_SECRET · /analyze/[slug] Validation"]
        BFF["Gate 4: Server Actions & Edge API Proxies<br/>engine-actions.ts · /api/analyze/stream<br/>/api/documents/file · /api/admin/documents/file · /api/proxy/[...path]"]
    end

    subgraph Zone2["Zone 2 — Protected External Cloud Backplanes"]
        SupaAuth["Supabase Auth<br/>OAuth PKCE (/auth/callback) · Email OTP · Sessions"]
        Backend["AMALDA Backend (FastAPI on Render)<br/>X-API-Key Enforcement · Tenant user_id Isolation<br/>pgvector · Private Storage · 5-Node LangGraph"]
    end

    PublicPages --> MW
    WorkspaceClient -->|"HTTPS + Session Cookies Only"| MW
    MW --> ServerGuards
    ServerGuards --> SlugCrypto
    SlugCrypto --> BFF
    ServerGuards <-->|"Verified Identity"| SupaAuth
    BFF -->|"Server-Only X-API-Key + Verified user_id"| Backend
```

---

<a id="2-supported-versions--maintenance-lifecycle"></a>

## 2. Supported Versions & Maintenance Lifecycle

Security patches, dependency remediations, and Cloudflare Edge runtime fixes are actively maintained on the current `0.1.x` release line tracking `main`:

| Version | Status | Security Updates | Maintenance Policy |
| :--- | :---: | :---: | :--- |
| **`0.1.x` (`main`)** | **Active** | :white_check_mark: | Receives immediate security hotfixes, dependency upgrades (`next`, `react`, `@supabase/ssr`, `pdfjs-dist`, `@opennextjs/cloudflare`), and BFF hardening |
| **`< 0.1.0`** | **Deprecated** | :x: | Unsupported pre-release snapshots; deployments must upgrade immediately to the latest `0.1.x` (`main`) build |

### Deployment Freshness Requirement

Because `amalda-frontend` compiles into a Cloudflare Worker bundle (`.open-next/worker.js`) via `@opennextjs/cloudflare`, self-hosted operators must re-run `npm run build` and `npm run deploy:cf` promptly after pulling security patches from `main` to ensure updated Server Action manifests, middleware logic, and dependencies are live at the edge.

---

<a id="3-security-scope--threat-surface-taxonomy"></a>

## 3. Security Scope & Threat Surface Taxonomy

We prioritize prompt mitigation of any vulnerabilities affecting the **six primary frontend security boundaries** detailed below:

### 3.1 Authentication & Session Handling

- **Covered Components:** `@supabase/ssr` & `@supabase/supabase-js` cookie-synchronized clients (`src/lib/supabase/`), Google/GitHub OAuth PKCE callback handler (`/auth/callback`), email/password login (`/login`), email signup with 6-digit OTP verification (`/signup`), `proxy.ts` middleware redirects, and `(workspace)/layout.tsx` server guards.
- **High-Priority Threat Vectors:**
  - Authentication bypasses allowing unauthenticated access to `/dashboard`, `/documents`, `/upload`, `/analyze`, `/analyze/[slug]`, or `/settings`.
  - Open redirects, state/code-verifier flaws, or session fixation inside `/auth/callback`.
  - Stale session retention after logout, cookie flag regressions (`HttpOnly`, `Secure`, `SameSite`), or `proxy.ts` matcher bypasses (e.g., crafted path casing, trailing slashes, or RSC header manipulation).
  - Circumvention of 6-digit Email OTP verification during account provisioning.

### 3.2 Server-Side Secret Isolation

- **Covered Components:** Server-only environment variables (`AMALDA_BACKEND_API_KEY`, `AMALDA_SLUG_SECRET`, `BACKEND_API_URL`, `AMALDA_BACKEND_URL`), Next.js `16.5.0` Turbopack client bundles, React Server Component (RSC) serialized payloads, Server Actions, and error stack responses.
- **High-Priority Threat Vectors:**
  - Accidental inclusion of `AMALDA_BACKEND_API_KEY` or `AMALDA_SLUG_SECRET` inside browser JavaScript chunks, hydrated RSC props, HTML source, or `NEXT_PUBLIC_*` exports.
  - Leakage of internal backend credentials, authorization headers, or upstream stack traces in HTTP `4xx`/`5xx` error responses returned to clients.
  - Leakage of `.env*` secrets through build artifacts (`.open-next/assets/`) served statically by Cloudflare's `ASSETS` binding.

### 3.3 Cryptographic URL Routing (`/analyze/[slug]`)

- **Covered Components:** Tokenized document URL slug generation and server-side verification bound to `AMALDA_SLUG_SECRET` and tenant identity (`user.id`).
- **High-Priority Threat Vectors:**
  - **Cross-Tenant Decryption / IDOR:** Decrypting, replaying, or substituting a valid `/analyze/[slug]` token generated for User A inside an authenticated session belonging to User B.
  - **Token Forgery & Padding/Malleability Attacks:** Tampering with ciphertext, IV/nonce reuse, or forging document identifiers to enumerate sequential backend database records.
  - **Information Leakage:** Exposing raw internal UUIDs, storage bucket keys, or sensitive filenames in unauthenticated redirects, referrer headers, or error messages.

### 3.4 BFF & File Proxies (Edge API Routes & Server Actions)

- **Covered Components:** `/api/analyze/stream`, `/api/documents/file`, `/api/admin/documents/file`, `/api/proxy/[...path]`, `src/app/actions/engine-actions.ts`, and `src/app/admin/actions.ts`.
- **High-Priority Threat Vectors:**
  - **Server-Side Request Forgery (SSRF) & Path Traversal:** Manipulating catch-all route segments (`/api/proxy/[...path]`) or query parameters (`../`, encoded `%2e%2e%2f`, scheme injection `@`, arbitrary host overrides) to redirect server-side `fetch()` calls with `X-API-Key` attached to unintended upstream paths or external hosts.
  - **Unauthorized Tenant Access:** Invoking any proxy route or Server Action without verifying the active Supabase user server-side, or trusting a client-supplied `user_id` parameter instead of deriving identity strictly from `supabase.auth.getUser()`.
  - **Header-Forwarding & Smuggling Flaws:** Forwarding attacker-controlled `Host`, `X-Forwarded-*`, `Cookie`, or spoofed `X-API-Key` headers upstream, or exposing raw backend private storage URLs in redirect/response headers.
  - **Cross-Site Request Forgery (CSRF) & Origin Bypass:** Triggering state-mutating Server Actions or file-deletion endpoints from unauthorized third-party origins.

### 3.5 Administrative Controls (`/admin`)

- **Covered Components:** `src/app/admin/page.tsx` (`export const dynamic = "force-dynamic"`), `src/app/admin/login/`, `src/app/admin/actions.ts`, `src/lib/admin-session.ts`, and `/api/admin/documents/file`.
- **High-Priority Threat Vectors:**
  - Bypass of either half of the **dual-verified administrative guard** (`hasValidAdminSession()` **AND** exact lowercase equality `user.email?.toLowerCase() === ROOT_ADMIN_EMAIL`).
  - Privilege escalation from a standard authenticated workspace user to administrative Server Actions (`getAdminOverviewAction()`) or `/api/admin/documents/file`.
  - Static/edge caching of administrative HTML or RSC payloads on Cloudflare Workers (`force-dynamic` regression).
  - Weak admin session token generation, missing expiration/signature validation, or timing discrepancies inside `src/lib/admin-session.ts`.

### 3.6 Client-Side Rendering, PDF Viewers & XSS

- **Covered Components:** Markdown and AI citation rendering in `/analyze/[slug]`, word-level redline displays, browser-side PDF viewers (`react-pdf ^11.0.0`, `pdfjs-dist ^6.4.299`), and exported HTML/PDF legal memoranda.
- **High-Priority Threat Vectors:**
  - **Stored or Reflected Cross-Site Scripting (XSS):** Executing arbitrary JavaScript inside the authenticated origin via malicious contract text, crafted filenames, AI-streamed Markdown/HTML snippets, or SVG/HTML injection inside citation boxes.
  - **PDF Viewer Exploitation:** Malicious PDFs exploiting `pdfjs-dist` script execution (`javascript:` links, unsafe annotation rendering, or worker misconfigurations) to run code in the workspace origin.
  - **Exported Memorandum Injection:** Unescaped HTML/script injection inside generated HTML/PDF legal reports that executes when a reviewer opens an exported report locally.
  - **Client-Side DOM / Prototype Pollution:** Unsafe handling of streamed SSE JSON payloads or URL query parameters.

### Consolidated Scope Reference Table

| Boundary ID | Security Domain | Primary Code Touchpoints | Impact Focus |
| :---: | :--- | :--- | :--- |
| **`FE-SEC-01`** | Auth & Session Integrity | `src/proxy.ts`, `src/app/auth/callback/`, `src/lib/supabase/`, `src/app/(workspace)/layout.tsx` | Account takeover, unauthorized workspace access |
| **`FE-SEC-02`** | Secret Isolation | `next.config.ts`, `.env*`, Server Actions, `.open-next/assets/` | Backend API compromise, slug forgery |
| **`FE-SEC-03`** | Cryptographic Slug Routing | `/analyze/[slug]`, `AMALDA_SLUG_SECRET` utilities | Cross-tenant IDOR, document enumeration |
| **`FE-SEC-04`** | BFF & File Proxies | `/api/analyze/stream`, `/api/documents/file`, `/api/admin/documents/file`, `/api/proxy/[...path]`, `engine-actions.ts` | SSRF, path traversal, cross-tenant file theft |
| **`FE-SEC-05`** | Dual-Verified Admin Guard | `src/app/admin/page.tsx`, `src/lib/admin-session.ts`, `src/app/admin/actions.ts` | Full platform administrative takeover |
| **`FE-SEC-06`** | Client Rendering & XSS | Citation/Markdown renderers, `react-pdf` / `pdfjs-dist`, HTML/PDF export builders | Session hijacking, malicious report execution |

---

<a id="4-out-of-scope-boundaries--cross-repository-routing"></a>

## 4. Out-of-Scope Boundaries & Cross-Repository Routing

To ensure rapid triage by the correct engineering custodian, issues outside the frontend boundary should be routed as follows:

| Finding Category | Routing Destination | Rationale |
| :--- | :--- | :--- |
| **FastAPI ASGI security, `X-API-Key` validation, `SlowAPI` rate limiting, SQL injection, `pgvector` RLS/scoping, 9-format parsing/OCR DoS, LLM prompt injection** | **[AMALDA Backend Security Policy](https://github.com/OsmanAhmedKhan/amalda-backend/blob/main/SECURITY.md)** | Owned and remediated inside `amalda-backend` |
| **Underlying platform vulnerabilities in Cloudflare Workers, Supabase Cloud, Render, or upstream LLM APIs** | Respective Vendor Security Programs | Managed by third-party cloud infrastructure providers |
| **Theoretical findings without reproducible impact** (e.g., missing non-critical headers on static marketing pages, automated scanner noise without exploitability, self-XSS requiring user DevTools execution) | Informational / Low Priority | Evaluated on verified exploitability and realistic threat model |
| **Known architectural limitations documented in `README.md` / `DISCLAIMER.md`** (e.g., AI hallucination variance, free-tier backend cold starts, absence of formal WCAG/SOC 2 audit) | Documented Verification Boundaries | Already disclosed publicly in project documentation |

> [!TIP]
> **Unsure Whether a Bug Is Frontend or Backend?** If a vulnerability spans both repositories (for example, an SSE payload generated by `amalda-backend` that triggers XSS in `amalda-frontend`, or a proxy header mismatch), report it directly to `osmanahkhan@gmail.com`—the Principal Systems Architect coordinates remediation across both repositories simultaneously.

---

<a id="5-cryptographic-secret-isolation--route-protection-controls"></a>

## 5. Cryptographic, Secret Isolation & Route Protection Controls

The frontend enforces strict invariants across configuration, routing, and search-engine indexing:

### 5.1 Environment Variable Isolation Boundary

| Classification | Variables | Required Security Invariant |
| :--- | :--- | :--- |
| **Strictly Server-Only** | `AMALDA_BACKEND_API_KEY`, `AMALDA_SLUG_SECRET`, `BACKEND_API_URL`, `AMALDA_BACKEND_URL`, `ROOT_ADMIN_EMAIL` | Must **never** carry a `NEXT_PUBLIC_` prefix, must **never** be imported in `"use client"` files, and must **never** be serialized into Server Component props passed to client boundaries. |
| **Public Runtime Config** | `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_BACKEND_URL` | Safe for browser initialization only; never trusted as authorization proof without server-side session verification. |
| **Repository Hygiene** | `.env`, `.env.local`, `.env.*.local` | Strictly excluded via `.gitignore`; production values reside exclusively in Cloudflare Workers Environment Variables (encrypted secrets). |

### 5.2 Multi-Layer Route & Crawl Protection

1. **Middleware Guard (`proxy.ts`):** Intercepts unauthenticated navigation before SSR execution (verified returning `307 Temporary Redirect` on unauthenticated `/analyze` access).
2. **Workspace Layout Guard (`src/app/(workspace)/layout.tsx`):** Re-validates the active session via `supabase.auth.getUser()` on every server render before calling `getDocumentsAction()`.
3. **Dual-Layer Root Admin Guard (`src/app/admin/page.tsx`):** Enforces `export const dynamic = "force-dynamic"` plus two independent checks (`hasValidAdminSession()` **and** `user.email?.toLowerCase() === ROOT_ADMIN_EMAIL`), redirecting immediately to `/admin/login` on any failure or thrown exception.
4. **Search Engine & Cache Exclusion:** All authenticated workspace routes, `/login`, `/signup`, `/admin/login`, and `/admin` emit `robots: { index: false, follow: false, nocache: true }` and are disallowed in `/robots.txt` to prevent crawler leakage of private URLs or cached views.

---

<a id="6-bff-proxy--edge-runtime-hardening-matrix"></a>

## 6. BFF Proxy & Edge Runtime Hardening Matrix

Every server-side bridge between the browser and `https://amalda-backend.onrender.com` enforces strict authentication, path safety, and header hygiene:

| Frontend BFF Entry Point | Required Auth Gate | Key Hardening Invariants |
| :--- | :--- | :--- |
| **`src/app/actions/engine-actions.ts`** | Supabase SSR `getUser()` | Injects `AMALDA_BACKEND_API_KEY` server-side; derives tenant `user_id` strictly from verified session; never accepts client-spoofed tenant IDs. |
| **`src/app/admin/actions.ts`** | `hasValidAdminSession()` + `ROOT_ADMIN_EMAIL` | Rejects all standard authenticated users; executes dynamically without edge response caching. |
| **`/api/analyze/stream`** | Supabase SSR `getUser()` | Validates tenant ownership before opening upstream SSE stream; enforces unbuffered streaming without leaking backend credentials or raw error internals. |
| **`/api/documents/file`** | Supabase SSR `getUser()` | Streams private document binaries on behalf of the authenticated owner; enforces safe `Content-Type` / `Content-Disposition` headers; never redirects browsers to raw Supabase Storage bucket URLs. |
| **`/api/admin/documents/file`** | `hasValidAdminSession()` + `ROOT_ADMIN_EMAIL` | Strictly isolated administrative document binary proxy; prevents privilege escalation from standard workspace cookies. |
| **`/api/proxy/[...path]`** | Supabase SSR `getUser()` | Normalizes and allowlists upstream path segments to block `../` traversal, protocol-relative URLs, and SSRF host overrides; strips untrusted client authorization headers before injecting server-side `X-API-Key`. |

---

<a id="7-client-side-rendering-pdf-viewer--export-security-controls"></a>

## 7. Client-Side Rendering, PDF Viewer & Export Security Controls

Because legal contracts uploaded by users—or responses streamed from external AI providers—must be treated as **untrusted data**, the frontend enforces defensive rendering rules:

- **Safe Markdown & Citation Rendering:** Streamed AI findings, verbatim contract excerpts, and tracked redlines must be rendered through React's native escaped text nodes or strictly sanitized markup—avoiding raw `dangerouslySetInnerHTML` with unsanitized backend or contract strings, and disallowing `javascript:` or `data:text/html` URI schemes in rendered links.
- **Browser PDF Viewer Hygiene (`react-pdf` / `pdfjs-dist`):** Document binaries are loaded via `/api/documents/file` rather than untrusted third-party URLs; interactive PDF annotations and external link actions are kept constrained so embedded PDF payloads cannot execute arbitrary JavaScript within the `amaldalegal.pages.dev` origin.
- **Exported Legal Memoranda (HTML / PDF):** All user-controlled strings (document titles, extracted parties, clause text, AI commentary, redline tokens) serialized into downloadable HTML or printable PDF memoranda must be strictly HTML-escaped prior to template interpolation.
- **Dependency Patch Hygiene:** High-surface client parsers (`pdfjs-dist`, `react-pdf`, `next`, `react`) are tracked continuously on `main` (`0.1.x`) for upstream CVE advisories.

---

<a id="8-reporting-a-vulnerability"></a>

## 8. Reporting a Vulnerability

> [!CAUTION]
> **CRITICAL: Do not report security vulnerabilities through public GitHub issues or public Pull Requests.**

If you discover a security vulnerability within the **AMALDA Legal** frontend (`amalda-frontend`), please contact the repository owner (**Osman Ahmed Khan**) directly through one of the private channels below:

| Channel | Contact Destination | Preferred Use |
| :--- | :--- | :--- |
| **Direct Email (Primary)** | **`osmanahkhan@gmail.com`** | Detailed technical advisories, reproduction steps, redacted PoCs, and patch diffs *(Suggested subject: `[SECURITY][amalda-frontend] <Short Summary>`)* |
| **Private Professional Message** | **[LinkedIn — Osman Ahmed Khan](https://www.linkedin.com/in/osman-ahmedkhan)** | Initial private outreach or verification of receipt |

### Required Information in a Vulnerability Report

To help us reproduce, assess impact, and deploy a fix rapidly, please include:

1. **Technical Description:** A clear technical explanation of the vulnerability and the exact affected route, React component, Server Action, middleware file (`proxy.ts`), or Edge API proxy (`/api/*`).
2. **Step-by-Step Reproduction / PoC:** Minimal, deterministic reproduction steps, redacted HTTP request/response pairs, or a safe proof-of-concept demonstrating the issue.
3. **Impact Assessment:** Potential impact on user sessions, Supabase SSR authentication, multi-tenant isolation, `/analyze/[slug]` confidentiality, `/admin` access controls, secret exposure, or Cloudflare Worker/Edge runtime security.
4. **Environment Context:** Browser version, target environment (local `npm run preview:cf` vs. hosted `amaldalegal.pages.dev`), and commit hash if tested locally.
5. **Suggested Remediation (Optional):** Any recommended patch, header policy, or architectural fix, if known.

### Ready-to-Use Private Vulnerability Report Template

```markdown
Subject: [SECURITY][amalda-frontend] <Concise Title Vulnerability>

### 1. Summary & Affected Surface
- **Affected Route / File / Proxy:** (e.g., `/api/proxy/[...path]`, `src/proxy.ts`, `/analyze/[slug]`)
- **Vulnerability Class:** (e.g., Auth Bypass, SSRF, Cross-Tenant IDOR, Secret Exposure, Stored XSS)
- **Estimated Severity:** (Critical / High / Medium / Low)

### 2. Technical Description
Describe the root cause and security boundary bypassed.

### 3. Step-by-Step Reproduction (Minimal PoC)
1. Step one...
2. Step two...
3. Observed unauthorized behavior vs. expected secure behavior...

*(Attach redacted curl commands, HAR excerpts, or minimal test payloads—never include real third-party confidential contracts.)*

### 4. Security Impact
Explain what an attacker could access, modify, impersonate, or disrupt (sessions, tenant files, admin console, edge secrets).

### 5. Suggested Remediation (Optional)
Outline recommended code, validation, or configuration fixes.

### 6. Researcher Attribution Preference
- [ ] Credit me publicly after coordinated remediation (Name / GitHub handle: ___)
- [ ] Keep my report anonymous
```

---

<a id="9-severity-classification--impact-triage-matrix"></a>

## 9. Severity Classification & Impact Triage Matrix

Confirmed reports are triaged using a frontend-specific severity model aligned with CVSS v3.1/v4.0 impact principles:

| Severity | Priority | Representative `amalda-frontend` Scenarios | Target Remediation Cadence |
| :---: | :---: | :--- | :--- |
| **Critical (`P0`)** | Immediate | Exposure of `AMALDA_BACKEND_API_KEY` or `AMALDA_SLUG_SECRET`; bypass of `/admin` dual guard; unauthenticated access to `/api/documents/file`; cross-tenant `/analyze/[slug]` decryption; SSRF exfiltrating server secrets | Immediate containment & emergency hotfix deployment |
| **High (`P1`)** | Urgent | Stored XSS in `/analyze/[slug]` or PDF viewer stealing authenticated sessions; `proxy.ts` or `(workspace)/layout.tsx` auth bypass; OAuth `/auth/callback` account takeover; path traversal in `/api/proxy/[...path]` | Rapid patch prioritized in next immediate release |
| **Medium (`P2`)** | Standard | Reflected XSS or HTML injection in exported memoranda; CSRF on non-destructive preference mutations; improper cache headers leaking metadata; minor Open Redirects | Scheduled fix in upcoming `0.1.x` maintenance release |
| **Low (`P3`)** | Hardening | Defense-in-depth header improvements, verbose non-secret error messages, minor information disclosures without tenant impact | Tracked for routine hardening cycle |

---

<a id="10-response-triage--coordinated-disclosure-process"></a>

## 10. Response, Triage & Coordinated Disclosure Process

We are committed to a transparent, respectful, and disciplined vulnerability handling workflow:

### End-to-End Coordinated Disclosure Workflow

```mermaid
flowchart LR
    A["1. Private Report<br/>Email / LinkedIn"] --> B["2. Acknowledgment<br/>Within <= 48 Hours"]
    B --> C["3. Technical Triage<br/>Reproduce · Classify P0–P3<br/>Check Backend Impact"]
    C --> D["4. Coordinated Fix<br/>Patch amalda-frontend<br/>(+ amalda-backend if needed)"]
    D --> E["5. Verification & Deploy<br/>lint · build · preview:cf<br/>deploy:cf + Secret Rotation"]
    E --> F["6. Coordinated Disclosure<br/>Confirm Fix With Reporter<br/>Publish Advisory & Credit"]
```

### Process Commitments

- **Acknowledgment (Within 48 Hours):** Every valid private report is reviewed strictly, and you will receive an initial acknowledgment within **48 hours** confirming receipt and triage assignment.
- **Triage & Cross-Repository Mitigation:** Confirmed vulnerabilities are prioritized for immediate patching across `amalda-frontend` and, wherever API headers, tenant scoping, SSE streams, or shared secrets are implicated, coordinated directly with the **[AMALDA Backend](https://github.com/OsmanAhmedKhan/amalda-backend/blob/main/SECURITY.md)** maintainers (`Osman Ahmed Khan`, `Mohammed Khaja Pasha`, and `Narla Gopikrishna`).
- **Pre-Release Verification:** All security patches undergo strict local and edge verification (`npm run lint`, `npm run build`, `npm run preview:cf`) before production rollout (`npm run deploy:cf`).
- **Coordinated Disclosure:** We kindly ask researchers to allow reasonable time for a fix to be developed, deployed to production, and verified before disclosing vulnerability details publicly. Once verified, we will coordinate disclosure timing and provide public attribution if desired.

---

<a id="11-incident-containment--credential-rotation-runbook"></a>

## 11. Incident Containment & Credential Rotation Runbook

When a `P0` / `P1` vulnerability is confirmed in production, authorized custodians (**Osman Ahmed Khan** and **Mohammed Khaja Pasha**) execute the following containment actions:

| Incident Type | Immediate Containment Action | Post-Fix Verification |
| :--- | :--- | :--- |
| **Suspected `AMALDA_BACKEND_API_KEY` Leak** | Generate a new high-entropy key and rotate `API_KEY` on Render (`amalda-backend`) and `AMALDA_BACKEND_API_KEY` on Cloudflare Workers in lockstep. | Verify old key returns `401 Unauthorized` at `amalda-backend` and authenticated `/dashboard` loads cleanly. |
| **Suspected `AMALDA_SLUG_SECRET` Leak** | Rotate `AMALDA_SLUG_SECRET` in Cloudflare Environment Variables immediately to invalidate previously forged or leaked `/analyze/[slug]` tokens. | Confirm stale/tampered slugs are rejected and newly generated workspace links resolve properly. |
| **Compromised Admin or User Session Flow** | Revoke active Supabase refresh tokens/sessions, audit `ROOT_ADMIN_EMAIL` and `src/lib/admin-session.ts`, and verify `proxy.ts` enforcement. | Verify unauthenticated `/analyze` returns `307` and non-root authenticated users redirect from `/admin` to `/admin/login`. |
| **Broken or Vulnerable Edge Deployment** | Immediately roll back the Cloudflare Worker deployment via Wrangler / Cloudflare Dashboard while preparing and testing the patched build locally via `npm run preview:cf`. | Confirm patched worker serves updated assets and closes the reproduced PoC. |

---

<a id="12-safe-harbor--good-faith-research-guidelines"></a>

## 12. Safe Harbor & Good-Faith Research Guidelines

We welcome responsible, good-faith security research aimed at strengthening the security and privacy of **AMALDA Legal**. When conducting security testing against the repository or hosted workspace, please adhere to the following ethical boundaries:

- **Test Only Against Your Own Accounts & Synthetic Data:** Create your own test accounts and use non-confidential sample files (such as the workspace's `Load Sample NDA` or synthetic PDFs). **Never** attempt to access, modify, download, or delete documents belonging to other users.
- **Prefer Local Replicas First:** Whenever possible, clone `amalda-frontend` and verify vulnerabilities locally via `npm run dev` or `npm run preview:cf` before touching production infrastructure.
- **Avoid Service Disruption:** Do not run high-volume automated scanners, Denial-of-Service (DoS / DDoS) floods, credential stuffing, or resource-exhaustion attacks against `amaldalegal.pages.dev`, `amalda-backend.onrender.com`, or Supabase Auth endpoints.
- **No Social Engineering or Physical Attacks:** Social engineering, phishing, or targeting maintainers' personal accounts is strictly prohibited.
- **Stop Upon Proof:** If you inadvertently encounter sensitive data or cross-tenant access during testing, stop immediately, capture the minimum evidence needed to demonstrate the flaw, purge any local copies, and report it privately right away.

*Note: AMALDA Legal is an open-source project and does not currently operate a paid monetary bug bounty program; however, valid security reports receive prompt collaboration and optional public recognition upon coordinated remediation.*

---

<a id="13-pre-merge-security-verification-checklist--companion-policies"></a>

## 13. Pre-Merge Security Verification Checklist & Companion Policies

### Contributor & Maintainer Security Gate

Before approving any Pull Request that modifies authentication, routing, proxies, or client rendering, reviewers verify every item below:

- [ ] **No Server Secrets in Client Code:** Confirmed zero references to `AMALDA_BACKEND_API_KEY`, `AMALDA_SLUG_SECRET`, `BACKEND_API_URL`, or `AMALDA_BACKEND_URL` in `"use client"` files or `NEXT_PUBLIC_*` variables.
- [ ] **Server-Side Identity Derivation:** Confirmed every Server Action and `/api/*` route resolves `user.id` directly from `supabase.auth.getUser()` rather than trusting request parameters.
- [ ] **Dual Admin Guard Intact:** Confirmed `/admin`, `src/app/admin/actions.ts`, and `/api/admin/documents/file` preserve `force-dynamic`, `hasValidAdminSession()`, and `ROOT_ADMIN_EMAIL` enforcement.
- [ ] **Proxy Path & SSRF Hygiene:** Confirmed `/api/proxy/[...path]` and file proxy routes reject `../` traversal, arbitrary external URLs, and spoofed headers.
- [ ] **XSS & Viewer Safety:** Confirmed rendered Markdown/citations, `react-pdf` components, and exported HTML/PDF reports sanitize or escape all untrusted strings.
- [ ] **Index & Cache Protection:** Confirmed private routes retain `robots: { index: false, follow: false, nocache: true }` and `/robots.txt` exclusions.
- [ ] **Build & Edge Verification Passed:** Confirmed `npm run lint`, `npm run build`, and `npm run preview:cf` pass with zero errors and zero warnings.

### Companion Governance & Security Documents

| Document | Link / Path | Scope |
| :--- | :--- | :--- |
| **Backend Security Policy** | **[AMALDA Backend `SECURITY.md`](https://github.com/OsmanAhmedKhan/amalda-backend/blob/main/SECURITY.md)** | FastAPI ASGI gateway, OCR/parsing, `pgvector` tenant isolation & LLM prompt injection |
| **Frontend Architecture README** | [`./README.md`](./README.md) | Full system topology, route inventory, environment variables & Cloudflare deployment |
| **Frontend Maintainers & Governance** | [`./MAINTAINERS.md`](./MAINTAINERS.md) | Subsystem ownership, RACI matrix, secret custodians & change control |
| **Frontend Contributing Guide** | [`./CONTRIBUTING.md`](./CONTRIBUTING.md) | Branching, strict TypeScript standards, secret isolation & Cloudflare QA gates |
| **Frontend Legal Disclaimer** | [`./DISCLAIMER.md`](./DISCLAIMER.md) | Not-legal-advice notice, empirical error envelope & zero-liability terms |
| **Frontend Open-Source License** | [`./LICENSE`](./LICENSE) | MIT License (`Copyright (c) 2026 Osman Ahmed Khan`) & third-party attributions |

---

<div align="center">

<b>O S M A N &nbsp; A H M E D &nbsp; K H A N</b><br />
<sub>Software Development &nbsp;·&nbsp; Cloud Systems &nbsp;·&nbsp; AI & ML</sub>

<p align="center">
  <a href="https://osmankhan.pages.dev"><img src="https://img.shields.io/badge/PORTFOLIO-osmankhan.pages.dev-2563EB?style=for-the-badge&labelColor=0D1117&logo=cloudflare&logoColor=white" alt="Portfolio" /></a>
  <a href="https://github.com/OsmanAhmedKhan"><img src="https://img.shields.io/badge/GITHUB-OsmanAhmedKhan-24292F?style=for-the-badge&labelColor=0D1117&logo=github&logoColor=white" alt="GitHub" /></a>
  <a href="https://linkedin.com/in/osman-ahmedkhan"><img src="https://img.shields.io/badge/LINKEDIN-osman--ahmedkhan-0A66C2?style=for-the-badge&labelColor=0D1117&logo=linkedin&logoColor=white" alt="LinkedIn" /></a>
  <a href="https://ko-fi.com/osmanahmedkhan"><img src="https://img.shields.io/badge/KO--FI-SUPPORT_MY_WORK-FF5E5B?style=for-the-badge&labelColor=0D1117&logo=ko-fi&logoColor=white" alt="Ko-Fi" /></a>
</p>

<p align="center">
  <sub><a href="https://osmankhan.pages.dev">🌐 Portfolio</a> &nbsp;•&nbsp; <a href="https://linkedin.com/in/osman-ahmedkhan">💼 Experience</a> &nbsp;•&nbsp; <a href="mailto:osmanahkhan@gmail.com">✉️ Contact</a> &nbsp;•&nbsp; <a href="https://ko-fi.com/osmanahmedkhan">☕ Support</a></sub>
</p>

<p align="center">
  <a href="https://osmankhan.pages.dev"><img src="https://img.shields.io/badge/DESIGNED_%26_ENGINEERED_BY-OSMAN_AHMED_KHAN-0D1117?style=flat-square&labelColor=161B22&logo=github&logoColor=white" alt="Author" /></a>
  <img src="https://img.shields.io/badge/SECURITY-COORDINATED_DISCLOSURE-0D1117?style=flat-square&labelColor=161B22" alt="Coordinated Disclosure" />
</p>

</div>