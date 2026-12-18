<div align="center">

<img src="./public/icon.svg" alt="AMALDA Legal" width="76" height="76" />

# 🏛️ Project Governance & Maintainers

### AMALDA Legal — Frontend (`amalda-frontend`)
*Adaptive Multi-Agent Legal Document Analysis Workspace*

<p align="center">
  <a href="https://amaldalegal.pages.dev"><img src="https://img.shields.io/badge/Frontend_Workspace-amaldalegal.pages.dev-000000?style=for-the-badge&logo=cloudflare&logoColor=white" alt="Frontend Workspace" /></a>
  <a href="https://github.com/OsmanAhmedKhan/amalda-backend/blob/main/MAINTAINERS.md"><img src="https://img.shields.io/badge/Backend_Governance-amalda--backend-24292F?style=for-the-badge&logo=github&logoColor=white" alt="Backend Governance" /></a>
  <a href="https://amalda-backend.onrender.com/docs"><img src="https://img.shields.io/badge/Upstream_API-OpenAPI_Swagger-008800?style=for-the-badge&logo=fastapi&logoColor=white" alt="Backend API Docs" /></a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Document-MAINTAINERS.md-111111?style=flat-square" alt="Document: MAINTAINERS.md" />
  <img src="https://img.shields.io/badge/Governance_Model-Subsystem_Delegated_Core-000000?style=flat-square" alt="Subsystem Delegated Core" />
  <img src="https://img.shields.io/badge/Core_Maintainers-3_Active-008800?style=flat-square" alt="3 Active Core Maintainers" />
  <img src="https://img.shields.io/badge/Runtime-Next.js_16_%2B_OpenNext_Cloudflare-F38020?style=flat-square" alt="Next.js 16 + Cloudflare OpenNext" />
  <img src="https://img.shields.io/badge/License-MIT-333333?style=flat-square" alt="License: MIT" />
</p>

<p align="center">
  <a href="#1-governance-charter--architectural-mandate">Charter</a> &nbsp;·&nbsp;
  <a href="#2-core-maintainers">Core Maintainers</a> &nbsp;·&nbsp;
  <a href="#3-subsystem-ownership--raci-matrix">RACI Matrix</a> &nbsp;·&nbsp;
  <a href="#4-cross-repository-alignment--contract-synchronization">Cross-Repo Sync</a> &nbsp;·&nbsp;
  <a href="#5-decision-making-framework--change-control">Change Control</a> &nbsp;·&nbsp;
  <a href="#6-production-releases-environment-parity--secret-stewardship">Releases & Secrets</a> &nbsp;·&nbsp;
  <a href="#8-security-escalation--incident-governance">Security Governance</a>
</p>

</div>

---

> [!NOTE]
> **Scope of Governance:** The **AMALDA Legal** frontend workspace (`https://amaldalegal.pages.dev`) is governed and maintained by the core engineering group documented below. Architectural decisions, repository commit access, pull request approvals, secret custody, and production edge deployment lifecycles are delegated across defined subsystem boundaries to guarantee operational resilience, zero-trust security, and strict cross-repository alignment with the companion backend engine.

> [!IMPORTANT]
> **Companion Backend Engine Governance:**  
> For subsystem ownership covering the Python/FastAPI API, Supabase PostgreSQL (`pgvector`), Private Object Storage, 9-format document ingestion, and the 5-node LangGraph multi-agent reasoning engine, refer to the **[AMALDA Backend Maintainers & Governance Guide](https://github.com/OsmanAhmedKhan/amalda-backend/blob/main/MAINTAINERS.md)**.

---

## Document Control & Governance Metadata

| Attribute | Specification |
| :--- | :--- |
| **Document Identifier** | `AMALDA-FE-GOVERNANCE-MAINTAINERS` |
| **Covered Repository** | **AMALDA Legal — Frontend** (`amalda-frontend`) |
| **Production Edge Domain** | [`https://amaldalegal.pages.dev`](https://amaldalegal.pages.dev) |
| **Companion Backend Repository** | [`OsmanAhmedKhan/amalda-backend`](https://github.com/OsmanAhmedKhan/amalda-backend#readme) |
| **Companion Backend Governance** | [`amalda-backend/MAINTAINERS.md`](https://github.com/OsmanAhmedKhan/amalda-backend/blob/main/MAINTAINERS.md) |
| **Governance Architecture** | Subsystem-Delegated Core Maintainer Model with Principal Architect Final Sign-Off |
| **Active Core Maintainers** | **3** (`Osman Ahmed Khan`, `Mohammed Khaja Pasha`, `Narla Gopikrishna`) |
| **Mandatory Verification Gate** | `npm run lint` · `npm run build` · `npm run preview:cf` (Zero TypeScript / ESLint / Worker Errors) |
| **Associated Standards** | [`CONTRIBUTING.md`](./CONTRIBUTING.md) · [`DISCLAIMER.md`](./DISCLAIMER.md) · [`LICENSE`](./LICENSE) |

---

## Table of Contents

<details open>
<summary><b>Expand / Collapse Complete Governance & Maintainers Specification (10 Sections)</b></summary>

<br />

1. [Governance Charter & Architectural Mandate](#1-governance-charter--architectural-mandate)
2. [Core Maintainers](#2-core-maintainers)
   - [2.1 Executive Maintainer Directory](#21-executive-maintainer-directory)
   - [2.2 Osman Ahmed Khan — Principal Systems Architect & Engineering Lead](#22-osman-ahmed-khan--principal-systems-architect--engineering-lead)
   - [2.3 Mohammed Khaja Pasha — Backend Infrastructure Engineer](#23-mohammed-khaja-pasha--backend-infrastructure-engineer)
   - [2.4 Narla Gopikrishna — Client Systems Architect](#24-narla-gopikrishna--client-systems-architect)
3. [Subsystem Ownership & RACI Matrix](#3-subsystem-ownership--raci-matrix)
   - [3.1 Directory-Level Code Ownership Map](#31-directory-level-code-ownership-map)
   - [3.2 Subsystem RACI Accountability Matrix](#32-subsystem-raci-accountability-matrix)
4. [Cross-Repository Alignment & Contract Synchronization](#4-cross-repository-alignment--contract-synchronization)
5. [Decision-Making Framework & Change Control](#5-decision-making-framework--change-control)
   - [5.1 Three-Tier Governance Approval Matrix](#51-three-tier-governance-approval-matrix)
   - [5.2 Mandatory Pull Request Verification Pipeline](#52-mandatory-pull-request-verification-pipeline)
6. [Production Releases, Environment Parity & Secret Stewardship](#6-production-releases-environment-parity--secret-stewardship)
7. [Communication, Issue Triage & Review SLAs](#7-communication-issue-triage--review-slas)
8. [Security Escalation & Incident Governance](#8-security-escalation--incident-governance)
9. [Maintainer Lifecycle, Onboarding & Continuity Policy](#9-maintainer-lifecycle-onboarding--continuity-policy)
10. [Companion Governance Documents & Repository Index](#10-companion-governance-documents--repository-index)

</details>

---

<a id="1-governance-charter--architectural-mandate"></a>

## 1. Governance Charter & Architectural Mandate

AMALDA Legal operates at the intersection of sensitive commercial contract review, distributed three-cloud infrastructure (Cloudflare Workers, Render Docker, Supabase Cloud), and multi-agent AI orchestration. Informal or uncoordinated repository administration in such an environment creates unacceptable risks—ranging from client-side secret leaks and broken authentication redirects to mismatched SSE payloads and failed edge SSR deployments.

Accordingly, repository governance for `amalda-frontend` is structured around **five non-negotiable operational principles**:

1. **Explicit Subsystem Accountability:** Every architectural boundary—from `proxy.ts` authentication guards and `src/lib/seo.ts` metadata engines to `engine-actions.ts` BFF proxies and `@opennextjs/cloudflare` worker builds—has a clearly named primary owner responsible for review integrity.
2. **Zero-Trust Secret Stewardship:** Access to production secrets (`AMALDA_BACKEND_API_KEY`, `AMALDA_SLUG_SECRET`), Supabase OAuth configurations, and Cloudflare production deployments is restricted strictly on a least-privilege basis to the Principal Systems Architect and designated infrastructure maintainers.
3. **Cross-Repository Contract Discipline:** No breaking change affecting REST routes, `X-API-Key` authentication headers, tenant `user_id` scoping, or Server-Sent Events (`text/event-stream`) schemas may merge into `amalda-frontend` without synchronized review against `amalda-backend`.
4. **Build-Verified Quality Gates:** Commit access never bypasses automated verification. Every change targeting `main` must pass strict TypeScript compilation, ESLint (`npm run lint`), production Next.js compilation (`npm run build`), and local Cloudflare `workerd` preview verification (`npm run preview:cf`).
5. **Transparent Legal & Research Integrity:** Maintainers preserve all mandatory disclaimers (`DISCLAIMER.md`, `/disclaimer`), crawl-budget protections (`noindex, nofollow` on private routes), and accurate empirical reporting aligned with the backend's CUAD v1 ($N = 50$) evaluation dossier.

---

<a id="2-core-maintainers"></a>

## 2. Core Maintainers

<a id="21-executive-maintainer-directory"></a>

### 2.1 Executive Maintainer Directory

| Maintainer | Engineering Title | Primary Governance Domain | GitHub | LinkedIn |
| :--- | :--- | :--- | :---: | :---: |
| **Osman Ahmed Khan** | Principal Systems Architect & Engineering Lead | End-to-End Architecture, Auth & Route Isolation, Technical SEO/PWA, Governance & Release Approvals | [@OsmanAhmedKhan](https://github.com/OsmanAhmedKhan) | [LinkedIn](https://www.linkedin.com/in/osman-ahmedkhan) |
| **Mohammed Khaja Pasha** | Backend Infrastructure Engineer | Frontend BFF Proxy Alignment, Supabase Auth & Tenant Scoping, Multi-Cloud Environment Parity | [@khajubhai2005](https://github.com/khajubhai2005) | [LinkedIn](https://www.linkedin.com/in/mohammed-khaja-pasha-78762528b/) |
| **Narla Gopikrishna** | Client Systems Architect | Next.js 16 / React 19 Workspace, TypeScript & Tailwind v4 UI, TanStack Query, SSE, PDF Viewer & OpenNext Bundling | [@Gopi-13-svg](https://github.com/Gopi-13-svg) | [LinkedIn](https://www.linkedin.com/in/narla-gopikrishna-5b760738a/) |

---

<a id="22-osman-ahmed-khan--principal-systems-architect--engineering-lead"></a>

### 2.2 Osman Ahmed Khan — Principal Systems Architect & Engineering Lead

- **Engineering Title:** Principal Systems Architect & Engineering Lead
- **Governance Authority:** Repository Owner · Final Architectural & Security Sign-Off · Production Release & Secret Custodian
- **Subsystem Ownership:**
  - Directs the end-to-end full-stack architecture connecting `amalda-frontend` (`https://amaldalegal.pages.dev`) with the stateless `amalda-backend` engine (`https://amalda-backend.onrender.com`).
  - Oversees **Supabase SSR authentication boundaries** and zero-trust route isolation, including middleware enforcement (`proxy.ts`), strict `noindex, nofollow` metadata policies across private routes, and dual-verified `/admin` access (`hasValidAdminSession()` + `ROOT_ADMIN_EMAIL`).
  - Owns the **enterprise technical SEO and Knowledge Graph structured data subsystem** (`src/lib/seo.ts`, `src/app/robots.ts`, `src/app/sitemap.ts`, `src/components/seo/JsonLd.tsx`).
  - Maintains **multi-device brand identity, favicon, social card, and PWA manifest assets** (`public/icon.svg`, `src/app/icon.tsx`, `src/app/apple-icon.tsx`, `src/app/manifest.ts`, `src/app/opengraph-image.tsx`, `src/app/twitter-image.tsx`).
  - Directs repository governance (`MAINTAINERS.md`, `CONTRIBUTING.md`, `DISCLAIMER.md`, `LICENSE`), cross-repository architectural reviews, and production Cloudflare release approvals.
- **Professional Profiles:** [GitHub (`@OsmanAhmedKhan`)](https://github.com/OsmanAhmedKhan) | [LinkedIn](https://www.linkedin.com/in/osman-ahmedkhan)

---

<a id="23-mohammed-khaja-pasha--backend-infrastructure-engineer"></a>

### 2.3 Mohammed Khaja Pasha — Backend Infrastructure Engineer

- **Engineering Title:** Backend Infrastructure Engineer
- **Governance Authority:** BFF Contract & Integration Reviewer · Infrastructure & Environment Parity Custodian
- **Subsystem Ownership:**
  - Maintains strict request/response contract alignment between the frontend **Backend-for-Frontend (BFF) proxy layer** (`src/app/actions/engine-actions.ts`, `/api/documents/file`, `/api/admin/documents/file`, `/api/proxy/[...path]`) and the companion `amalda-backend` FastAPI service.
  - Coordinates **Supabase Auth redirect/session configuration** (`/auth/callback`, OAuth PKCE redirect allowlists) and verifies strict **multi-tenant `user_id` scoping boundaries** across every proxied document query, binary file stream, and synchronized cascade delete.
  - Oversees **environment variable parity and configuration hygiene** across local development (`.env.local`), stateless Render Docker deployments (`amalda-backend`), and Cloudflare Workers environment bindings (`NEXT_PUBLIC_SITE_URL`, `BACKEND_API_URL`, `AMALDA_BACKEND_URL`, `AMALDA_BACKEND_API_KEY`, `AMALDA_SLUG_SECRET`).
  - Co-reviews cross-repository changes impacting HTTP authentication headers (`X-API-Key`), rate limits, binary download streaming, and administrative file inspection endpoints.
- **Professional Profiles:** [GitHub (`@khajubhai2005`)](https://github.com/khajubhai2005) | [LinkedIn](https://www.linkedin.com/in/mohammed-khaja-pasha-78762528b/)

---

<a id="24-narla-gopikrishna--client-systems-architect"></a>

### 2.4 Narla Gopikrishna — Client Systems Architect

- **Engineering Title:** Client Systems Architect
- **Governance Authority:** Frontend Architecture & UI Systems Reviewer · Edge Bundling & Runtime Quality Lead
- **Subsystem Ownership:**
  - Architects and optimizes the **Next.js 16 (App Router, Turbopack)** and **React 19** authenticated client workspace (`/dashboard`, `/documents`, `/upload`, `/analyze`, `/analyze/[slug]`, `/settings`).
  - Implements and enforces **strictly typed TypeScript UI modules** and the high-contrast **Tailwind CSS v4 Swiss monochrome design token system** (`0px` border radius, `Plus Jakarta Sans`, `.skeleton-shimmer` boundaries, responsive drawers).
  - Maintains client-side async state synchronization via **TanStack Query v5** (`src/providers/query-provider.tsx`) and real-time **Server-Sent Events (SSE) stream consumption** (`/api/analyze/stream`) for live 5-node LangGraph reasoning feedback.
  - Owns **browser-side PDF and multi-format document rendering** (`react-pdf`, `pdfjs-dist`) and interactive workspace inspection components.
  - Oversees **`@opennextjs/cloudflare` edge bundling and preview workflows** (`open-next.config.ts`, `wrangler.jsonc`, `npm run build:cf`, `npm run preview:cf`) to guarantee zero-404 SSR execution on Cloudflare's `workerd` runtime.
- **Professional Profiles:** [GitHub (`@Gopi-13-svg`)](https://github.com/Gopi-13-svg) | [LinkedIn](https://www.linkedin.com/in/narla-gopikrishna-5b760738a/)

---

<a id="3-subsystem-ownership--raci-matrix"></a>

## 3. Subsystem Ownership & RACI Matrix

To eliminate ambiguity during Pull Request routing and production triage, every directory and operational subsystem inside `amalda-frontend` maps explicitly to a primary maintainer and escalation chain.

<a id="31-directory-level-code-ownership-map"></a>

### 3.1 Directory-Level Code Ownership Map

| Repository Path / Module | Primary Owner | Secondary / Co-Reviewer | Governance Focus |
| :--- | :--- | :--- | :--- |
| `src/proxy.ts` & `src/app/(workspace)/layout.tsx` | **Osman Ahmed Khan** | Mohammed Khaja Pasha | Session guard, `307` redirects, `noindex` isolation |
| `src/app/admin/**` & `src/lib/admin-session.ts` | **Osman Ahmed Khan** | Mohammed Khaja Pasha | Dual-verified root admin access (`ROOT_ADMIN_EMAIL`) |
| `src/lib/seo.ts`, `src/components/seo/JsonLd.tsx`, `robots.ts`, `sitemap.ts` | **Osman Ahmed Khan** | Narla Gopikrishna | Canonical URLs, Schema.org `@graph`, crawler rules |
| `public/icon.svg`, `icon.tsx`, `apple-icon.tsx`, `manifest.ts`, `opengraph-image.tsx`, `twitter-image.tsx` | **Osman Ahmed Khan** | Narla Gopikrishna | Brand mark consistency, multi-device favicons & PWA |
| `src/app/actions/engine-actions.ts` & `src/app/admin/actions.ts` | **Mohammed Khaja Pasha** | Osman Ahmed Khan | Server Action contracts, `X-API-Key` injection, `user_id` scope |
| `src/app/api/documents/file/**`, `src/app/api/admin/documents/file/**`, `src/app/api/proxy/**` | **Mohammed Khaja Pasha** | Osman Ahmed Khan | Authenticated binary streaming & BFF API relay |
| `src/app/auth/callback/**` & `src/lib/supabase/**` | **Mohammed Khaja Pasha** | Osman Ahmed Khan | Supabase SSR cookies, OAuth PKCE redirect parity |
| `src/app/api/analyze/stream/**` | **Narla Gopikrishna** | Mohammed Khaja Pasha | Unbuffered SSE proxy & live LangGraph event parsing |
| `src/app/(workspace)/dashboard/**`, `documents/**`, `upload/**`, `analyze/**`, `settings/**` | **Narla Gopikrishna** | Osman Ahmed Khan | Workspace UX, Suspense skeletons, strict TypeScript UI |
| `src/components/**`, `src/providers/query-provider.tsx`, `src/app/globals.css` | **Narla Gopikrishna** | Osman Ahmed Khan | Tailwind v4 monochrome tokens, TanStack Query v5, `react-pdf` |
| `open-next.config.ts`, `wrangler.jsonc`, `next.config.ts`, `package.json` | **Narla Gopikrishna** | Osman Ahmed Khan | Turbopack config & `@opennextjs/cloudflare` bundling |
| `README.md`, `CONTRIBUTING.md`, `DISCLAIMER.md`, `LICENSE`, `MAINTAINERS.md` | **Osman Ahmed Khan** | All Core Maintainers | Governance policies, legal notices & documentation accuracy |

<a id="32-subsystem-raci-accountability-matrix"></a>

### 3.2 Subsystem RACI Accountability Matrix

> **Legend:** **R** = Responsible (Executes & Reviews) · **A** = Accountable (Final Approver) · **C** = Consulted (Mandatory Technical Input) · **I** = Informed (Notified Upon Merge/Release)

| Operational Domain | Osman Ahmed Khan | Mohammed Khaja Pasha | Narla Gopikrishna |
| :--- | :---: | :---: | :---: |
| **End-to-End Frontend ↔ Backend Architecture** | **A / R** | **C** | **C** |
| **Supabase Auth, Route Isolation & `/admin` Security** | **A / R** | **R** | **I** |
| **BFF Server Actions & File/API Proxy Contracts** | **A** | **R** | **C** |
| **Multi-Cloud Env Parity (Local / Render / Cloudflare)** | **A** | **R** | **C** |
| **Next.js 16 / React 19 Workspace & Monochrome UI** | **A** | **I** | **R** |
| **SSE Streaming Consumption & `react-pdf` Viewer** | **C** | **C** | **R / A** |
| **Technical SEO, Knowledge Graph & PWA Assets** | **A / R** | **I** | **C** |
| **`@opennextjs/cloudflare` Bundling & Preview QA** | **A** | **C** | **R** |
| **Production Secret Rotation & Cloudflare Deployment** | **A / R** | **R** | **I** |
| **Repository Governance, Releases & Legal Disclaimers** | **A / R** | **C** | **C** |

---

<a id="4-cross-repository-alignment--contract-synchronization"></a>

## 4. Cross-Repository Alignment & Contract Synchronization

Because `amalda-frontend` and [`amalda-backend`](https://github.com/OsmanAhmedKhan/amalda-backend#readme) are maintained as decoupled repositories deployed across separate cloud runtimes (Cloudflare Workers and Render Docker), **uncoordinated schema or header modifications can silently break production contract reviews**.

### Cross-Repository Contract Synchronization Flow

```mermaid
flowchart TB
    A["Proposed Contract Change<br/>(API Schema · X-API-Key · SSE Event · Env Var)"] --> B{"Impacts Both Repositories?"}
    B -->|"Frontend-Only UI / SEO / Styling"| C["Standard Frontend PR Flow<br/>Subsystem Owner Review + Build Gates"]
    B -->|"Yes — Cross-Repo Interface Change"| D["Coordinated Dual-Repo Review<br/>Osman Ahmed Khan + Mohammed Khaja Pasha + Narla Gopikrishna"]
    D --> E["1. Verify Upstream Contract<br/>amalda-backend OpenAPI (/docs) & Pydantic v2 Schemas"]
    E --> F["2. Sync Frontend BFF & Types<br/>engine-actions.ts · /api/analyze/stream · TypeScript Interfaces"]
    F --> G["3. Verify Env Parity<br/>.env.local · Render Env · Cloudflare Dashboard"]
    G --> H["4. Local End-to-End Verification<br/>npm run lint -> npm run build -> npm run preview:cf"]
    H --> I["5. Synchronized Release Sign-Off<br/>Deploy Backend First (Backward-Compatible) -> Deploy Frontend"]
```

### Mandatory Cross-Repository Synchronization Checklist

Any Pull Request touching the following boundaries requires explicit co-review against [`amalda-backend`](https://github.com/OsmanAhmedKhan/amalda-backend#readme):

| Shared Interface Boundary | Frontend Touchpoints | Backend Touchpoints (`amalda-backend`) | Required Reviewers |
| :--- | :--- | :--- | :--- |
| **Service-to-Service Auth** | `AMALDA_BACKEND_API_KEY`, `X-API-Key` header injection | `backend/app/core/security.py` (`secrets.compare_digest`) | Osman Ahmed Khan + Mohammed Khaja Pasha |
| **Multi-Tenant Scoping** | Supabase Auth JWT `user.id`, `/analyze/[slug]` AAD | `WHERE user_id = %s` across PostgreSQL, `pgvector` & Private Storage | Osman Ahmed Khan + Mohammed Khaja Pasha |
| **Document CRUD & Cascade Purge** | `engine-actions.ts`, `/api/documents/file` | `backend/app/api/v1/endpoints/documents.py` | Mohammed Khaja Pasha + Narla Gopikrishna |
| **SSE Analysis Stream & 14-Field Schema** | `/api/analyze/stream`, `AnalysisWorkspace` TypeScript types | `backend/app/api/v1/endpoints/analysis.py`, `JudgeDecision` | Narla Gopikrishna + Osman Ahmed Khan |
| **Root Admin File & Chunk Audit** | `/admin`, `src/app/admin/actions.ts`, `/api/admin/documents/file` | Admin endpoints in `amalda-backend` | Osman Ahmed Khan + Mohammed Khaja Pasha |

---

<a id="5-decision-making-framework--change-control"></a>

## 5. Decision-Making Framework & Change Control

All modifications to `main` follow a structured, risk-tiered approval process anchored in [`CONTRIBUTING.md`](./CONTRIBUTING.md). Direct unreviewed pushes to `main` are discouraged in favor of traceable feature branches (`feat/`, `fix/`, `perf/`, `seo/`, `chore/`) and documented Pull Requests.

<a id="51-three-tier-governance-approval-matrix"></a>

### 5.1 Three-Tier Governance Approval Matrix

| Change Tier | Scope of Changes | Required Approvals | Tie-Breaking / Final Authority |
| :--- | :--- | :--- | :--- |
| **Tier 1 — Routine & Scoped** | Visual styling refinements, Tailwind v4 monochrome polish, copy updates, documentation fixes, non-breaking component refactors | **1 Core Maintainer** (Primary Subsystem Owner) | Primary Subsystem Owner |
| **Tier 2 — Architectural & Functional** | New workspace routes, TanStack Query cache updates, `react-pdf` rendering changes, SEO/JSON-LD structure, `open-next.config.ts` / `wrangler.jsonc` updates | **2 Core Maintainers** (Subsystem Owner + Principal Systems Architect) | **Osman Ahmed Khan** (Principal Systems Architect) |
| **Tier 3 — Security, Auth & Cross-Repo Breaking** | Changes to `proxy.ts`, Supabase SSR session logic, `/admin` dual verification, BFF proxy headers (`X-API-Key`), SSE contract changes, production environment variables, or license/disclaimer edits | **Full Core Maintainer Consensus** (or Principal Architect + Infrastructure Maintainer emergency sign-off) | **Osman Ahmed Khan** (Principal Systems Architect) |

<a id="52-mandatory-pull-request-verification-pipeline"></a>

### 5.2 Mandatory Pull Request Verification Pipeline

Consistent with [`CONTRIBUTING.md`](./CONTRIBUTING.md), no Pull Request may be approved or merged into `main` until all four engineering checks pass cleanly with **zero errors and zero warnings**:

```bash
# 1. Static code analysis & Next.js App Router lint verification
npm run lint

# 2. Strict TypeScript type-checking & production Next.js 16 Turbopack build
npm run build

# 3. Full Cloudflare OpenNext Worker bundle compilation & local workerd SSR preview
npm run preview:cf
```

In addition to automated command verification, reviewers explicitly inspect every PR for:
- **Zero Secret Leakage:** Confirming `AMALDA_BACKEND_API_KEY`, `AMALDA_SLUG_SECRET`, `BACKEND_API_URL`, and `AMALDA_BACKEND_URL` never enter client components or `NEXT_PUBLIC_*` bindings.
- **Route & Crawler Hygiene:** Confirming private routes retain server-side auth guards and `noindex, nofollow, nocache` directives.
- **Edge Runtime Compatibility:** Confirming no unsupported Node.js native addons break `wrangler.jsonc` (`compatibility_flags: ["nodejs_compat"]`).

---

<a id="6-production-releases-environment-parity--secret-stewardship"></a>

## 6. Production Releases, Environment Parity & Secret Stewardship

Production releases to [`https://amaldalegal.pages.dev`](https://amaldalegal.pages.dev) via `npm run deploy:cf` (`opennextjs-cloudflare build && opennextjs-cloudflare deploy`) are controlled strictly by the **Principal Systems Architect (Osman Ahmed Khan)** and designated **Backend Infrastructure Engineer (Mohammed Khaja Pasha)**.

### Secret & Environment Custody Matrix

| Variable / Secret | Scope | Authorized Custodians | Parity Requirement |
| :--- | :---: | :--- | :--- |
| `NEXT_PUBLIC_SITE_URL` | Client & Server | Osman Ahmed Khan · Mohammed Khaja Pasha | `http://localhost:3000` locally; `https://amaldalegal.pages.dev` on Cloudflare |
| `AMALDA_BACKEND_API_KEY` | **Server-Only Secret** | Osman Ahmed Khan · Mohammed Khaja Pasha | Must match `API_KEY` in `amalda-backend` (Render) byte-for-byte |
| `AMALDA_SLUG_SECRET` | **Server-Only Secret** | Osman Ahmed Khan · Mohammed Khaja Pasha | High-entropy 64-character hex secret; rotation invalidates old encrypted URLs |
| `BACKEND_API_URL` / `AMALDA_BACKEND_URL` | **Server-Only** | Osman Ahmed Khan · Mohammed Khaja Pasha | Must track active production Render endpoint (`https://amalda-backend.onrender.com`) |
| `NEXT_PUBLIC_SUPABASE_URL` & `ANON_KEY` | Client & Server | Osman Ahmed Khan · Mohammed Khaja Pasha | Must match active Supabase project with verified `/auth/callback` redirect URLs |

### Release Verification Checklist

Before executing `npm run deploy:cf` to production, the releasing maintainer confirms:

1. Upstream `amalda-backend` health probe (`https://amalda-backend.onrender.com/health`) returns `200 OK` and matches expected OpenAPI contracts.
2. Local `npm run lint`, `npm run build`, and `npm run preview:cf` succeed with zero TypeScript or Worker bundling errors.
3. Cloudflare Dashboard environment variables and Supabase Auth URL redirect allowlists (`https://amaldalegal.pages.dev/auth/callback`, `https://*.amaldalegal.pages.dev/auth/callback`) are synchronized.
4. Post-deploy smoke verification checks `/`, `/robots.txt`, `/sitemap.xml`, `/manifest.webmanifest`, unauthenticated redirect protection on `/analyze`, and authenticated workspace streaming.

---

<a id="7-communication-issue-triage--review-slas"></a>

## 7. Communication, Issue Triage & Review SLAs

To provide predictable turnaround for community contributors and cross-repository engineering tasks, maintainers target the following triage guidelines (best-effort open-source governance):

| Event / Submission Type | Primary Triage Owner | Target Initial Response | Resolution Workflow |
| :--- | :--- | :---: | :--- |
| **Security Vulnerability / Credential Exposure** | Osman Ahmed Khan + Mohammed Khaja Pasha | **Immediate / < 24 hours** | Private triage, secret rotation, emergency hotfix (see [Section 8](#8-security-escalation--incident-governance)) |
| **Production Outage / SSR `404` / Auth Failure** | Osman Ahmed Khan + Narla Gopikrishna | **< 24 hours** | Verify upstream Render/Supabase health, inspect Cloudflare Worker logs, rollback or patch |
| **Cross-Repository API / SSE Mismatch** | Mohammed Khaja Pasha + Narla Gopikrishna | **2–3 business days** | Coordinate schema alignment across `amalda-backend` and `amalda-frontend` |
| **Standard Feature / UI / SEO Pull Request** | Designated Subsystem Owner | **3–5 business days** | Review against `CONTRIBUTING.md` standards and verify build gates |
| **Bug Reports & Enhancement Proposals** | Core Maintainers (Shared Triage) | **3–7 business days** | Label by subsystem (`ui`, `bff`, `auth`, `seo`, `cloudflare`) and assign owner |

---

<a id="8-security-escalation--incident-governance"></a>

## 8. Security Escalation & Incident Governance

> [!CAUTION]
> **Do NOT disclose suspected security vulnerabilities, authentication bypasses, cross-tenant slug flaws, or exposed API keys in public GitHub Issues or Pull Requests.**

### Private Security Reporting & Escalation Path

1. **Direct Escalation:** Report security findings privately to the Principal Systems Architect (**Osman Ahmed Khan** — `osmanahkhan@gmail.com`) or via GitHub Private Vulnerability Reporting if enabled on the repository.
2. **Immediate Containment Protocol:**
   - **Exposed `AMALDA_BACKEND_API_KEY`:** Immediately rotate both `API_KEY` on Render (`amalda-backend`) and `AMALDA_BACKEND_API_KEY` on Cloudflare Workers in lockstep.
   - **Exposed `AMALDA_SLUG_SECRET`:** Rotate immediately in Cloudflare Environment Variables to invalidate compromised `/analyze/[slug]` tokens.
   - **Compromised Admin or OAuth Flow:** Revoke active Supabase sessions, audit `ROOT_ADMIN_EMAIL` and `hasValidAdminSession()` guards in `src/app/admin/page.tsx`, and verify `proxy.ts` redirect enforcement.
   - **Broken Edge Deployment:** Roll back immediately to the last verified Cloudflare Worker deployment via Wrangler or the Cloudflare Dashboard while diagnosing locally with `npm run preview:cf`.

---

<a id="9-maintainer-lifecycle-onboarding--continuity-policy"></a>

## 9. Maintainer Lifecycle, Onboarding & Continuity Policy

To sustain long-term architectural continuity and open-source resilience as AMALDA evolves:

- **Nomination & Addition of New Maintainers:** Contributors who demonstrate sustained, high-quality engineering across multiple accepted Pull Requests—consistently upholding strict TypeScript typing, zero-trust secret boundaries, and Cloudflare OpenNext build reliability—may be nominated by any existing Core Maintainer and approved by unanimous core consensus and Principal Systems Architect sign-off.
- **Scoped Access Provisioning:** Newly onboarded maintainers initially receive subsystem-scoped review responsibilities before gaining production release or Cloudflare environment variable custody.
- **Emeritus Transition:** Core Maintainers who step back from active day-to-day review retain permanent attribution in project history and transition to **Maintainer Emeritus** status, with production secret access revoked per least-privilege hygiene while preserving contributor recognition.
- **Cross-Maintainer Continuity:** Subsystem pairing in [Section 3.1](#31-directory-level-code-ownership-map) guarantees that every critical path (Auth, BFF Proxies, SSE Streaming, Cloudflare Workers) has both a primary owner and an active secondary co-reviewer.

---

<a id="10-companion-governance-documents--repository-index"></a>

## 10. Companion Governance Documents & Repository Index

| Governance Document | Location / Link | Scope |
| :--- | :--- | :--- |
| **Backend Maintainers & Governance** | **[AMALDA Backend `MAINTAINERS.md`](https://github.com/OsmanAhmedKhan/amalda-backend/blob/main/MAINTAINERS.md)** | Python/FastAPI, Supabase PostgreSQL (`pgvector`), Private Storage & LangGraph governance |
| **Frontend Architecture README** | [`./README.md`](./README.md) | Complete frontend architecture, route map, tech stack, SEO & Cloudflare deployment guide |
| **Frontend Contributing Guide** | [`./CONTRIBUTING.md`](./CONTRIBUTING.md) | Branching, TypeScript strictness, ESLint, secret isolation & Cloudflare preview gates |
| **Frontend Legal Disclaimer** | [`./DISCLAIMER.md`](./DISCLAIMER.md) | Not-legal-advice notice, empirical error envelope & zero-liability terms |
| **Frontend Open-Source License** | [`./LICENSE`](./LICENSE) | MIT License (`Copyright (c) 2026 Osman Ahmed Khan`) & third-party attribution matrix |
| **Backend Repository & Technical Proofs** | [`OsmanAhmedKhan/amalda-backend`](https://github.com/OsmanAhmedKhan/amalda-backend#readme) | Backend source code, CUAD v1 ($N = 50$) benchmarks & architectural proof dossier |
| **Live Production Frontend** | [`https://amaldalegal.pages.dev`](https://amaldalegal.pages.dev) | Edge-deployed Next.js 16 authenticated legal review workspace |
| **Live Backend OpenAPI Docs** | [`https://amalda-backend.onrender.com/docs`](https://amalda-backend.onrender.com/docs) | Upstream FastAPI Swagger/OpenAPI contract reference |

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
  <img src="https://img.shields.io/badge/GOVERNANCE-AMALDA_CORE_TEAM-0D1117?style=flat-square&labelColor=161B22" alt="AMALDA Core Team" />
</p>

</div>