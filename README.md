<div align="center">

<img src="./public/icon.svg" alt="AMALDA Legal" width="72" height="72" />

# AMALDA Legal

### Adaptive Multi-Agent Legal Document Analysis Workspace

*Next.js 16 web application, edge BFF proxy layer, and authenticated legal review workspace for the AMALDA multi-agent contract analysis platform.*

<p align="center">
  <a href="https://amaldalegal.pages.dev"><img src="https://img.shields.io/badge/Domain-amaldalegal.pages.dev-000000?style=for-the-badge&logo=cloudflare&logoColor=white" alt="Target Domain" /></a>
  <a href="https://github.com/OsmanAhmedKhan/amalda-backend#readme"><img src="https://img.shields.io/badge/Backend_Repo-amalda--backend-24292F?style=for-the-badge&logo=github&logoColor=white" alt="Backend Repository" /></a>
  <a href="https://amalda-backend.onrender.com/docs"><img src="https://img.shields.io/badge/Backend_API-OpenAPI_Swagger-008800?style=for-the-badge&logo=fastapi&logoColor=white" alt="Backend API Docs" /></a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16.5.0_(Turbopack)-000000?style=flat-square&logo=nextdotjs&logoColor=white" alt="Next.js 16.5.0" />
  <img src="https://img.shields.io/badge/React-19.3.0-149ECA?style=flat-square&logo=react&logoColor=white" alt="React 19.3.0" />
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript 5" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS v4" />
  <img src="https://img.shields.io/badge/TanStack_Query-v5-FF4154?style=flat-square&logo=reactquery&logoColor=white" alt="TanStack Query v5" />
  <img src="https://img.shields.io/badge/Supabase-SSR_Auth-3FCF8E?style=flat-square&logo=supabase&logoColor=black" alt="Supabase SSR" />
  <img src="https://img.shields.io/badge/Cloudflare-OpenNext_Worker-F38020?style=flat-square&logo=cloudflare&logoColor=white" alt="Cloudflare OpenNext" />
  <img src="https://img.shields.io/badge/License-MIT-111111?style=flat-square" alt="License: MIT" />
</p>

<p align="center">
  <a href="#1-project-overview">Overview</a> &nbsp;·&nbsp;
  <a href="#4-system-architecture--responsibility-boundaries">Architecture</a> &nbsp;·&nbsp;
  <a href="#6-application-route-inventory">Routes</a> &nbsp;·&nbsp;
  <a href="#7-authentication-authorization--administrative-architecture">Auth & Admin</a> &nbsp;·&nbsp;
  <a href="#9-backend-integration--api-proxy-architecture">BFF Proxy</a> &nbsp;·&nbsp;
  <a href="#15-environment-variables">Config</a> &nbsp;·&nbsp;
  <a href="#17-production-build--cloudflare-deployment">Deployment</a> &nbsp;·&nbsp;
  <a href="#20-known-limitations--verification-boundaries">Boundaries</a>
</p>

</div>

---

> [!NOTE]
> This repository contains the **AMALDA Legal Frontend** (`amalda-frontend`), maintained independently from the stateless Python/FastAPI backend engine ([`OsmanAhmedKhan/amalda-backend`](https://github.com/OsmanAhmedKhan/amalda-backend#readme)). The frontend owns identity authentication, middleware route protection, the monochrome legal review workspace, server-side Backend-for-Frontend (BFF) proxying, and streaming result presentation. All multi-format document parsing, Tesseract OCR, dense/sparse vector indexing, and 5-node LangGraph multi-agent execution reside strictly inside the backend service.

---

## Table of Contents

<details open>
<summary><b>Expand / Collapse Comprehensive Engineering Documentation Index (21 Sections)</b></summary>

<br />

1. [Project Overview](#1-project-overview)
2. [Vision, Objectives & Problem Statement](#2-vision-objectives--problem-statement)
3. [Key Features](#3-key-features)
4. [System Architecture & Responsibility Boundaries](#4-system-architecture--responsibility-boundaries)
5. [Technology Stack](#5-technology-stack)
6. [Application Route Inventory](#6-application-route-inventory)
7. [Authentication, Authorization & Administrative Architecture](#7-authentication-authorization--administrative-architecture)
8. [Supabase Integration](#8-supabase-integration)
9. [Backend Integration & API Proxy Architecture](#9-backend-integration--api-proxy-architecture)
10. [Document Lifecycle & AI Analysis Workflow](#10-document-lifecycle--ai-analysis-workflow)
11. [PDF & Document Rendering](#11-pdf--document-rendering)
12. [Frontend Code Architecture & State Management](#12-frontend-code-architecture--state-management)
13. [Security & Privacy Considerations](#13-security--privacy-considerations)
14. [Performance, Accessibility & Technical SEO](#14-performance-accessibility--technical-seo)
15. [Environment Variables](#15-environment-variables)
16. [Installation, Local Development & Available Commands](#16-installation-local-development--available-commands)
17. [Production Build & Cloudflare Deployment](#17-production-build--cloudflare-deployment)
18. [Testing, Quality Assurance & Troubleshooting](#18-testing-quality-assurance--troubleshooting)
19. [Verified Project Structure](#19-verified-project-structure)
20. [Known Limitations & Verification Boundaries](#20-known-limitations--verification-boundaries)
21. [Contributing, License & Related Repositories](#21-contributing-license--related-repositories)

</details>

---

## 1. Project Overview

**AMALDA Legal** (*Adaptive Multi-Agent Legal Document Analysis*) is an enterprise web application and authenticated legal review workspace built on **Next.js 16 (App Router, Turbopack)** and **React 19**. It provides a structured, high-contrast environment for corporate legal teams, compliance officers, and commercial operators to upload commercial contracts, manage a tenant-isolated document vault, stream multi-agent risk audits from the AMALDA backend, inspect primary source documents directly in the browser, and administer platform operations through a dual-verified administrative console.

By separating the presentation and edge orchestration tier (`amalda-frontend`) from the compute-intensive parsing, vector retrieval, and multi-agent adjudication tier (`amalda-backend`), AMALDA achieves clean security isolation, zero browser-side secret exposure, independent deployment lifecycles, and edge-accelerated delivery via **Cloudflare Workers (`@opennextjs/cloudflare`)**.

### Canonical Service Endpoints & Repository References

| Reference | Endpoint / URL | Architectural Role |
| :--- | :--- | :--- |
| **Frontend Domain** | [`https://amaldalegal.pages.dev`](https://amaldalegal.pages.dev) | Edge-deployed Next.js 16 workspace, public marketing site, and BFF proxy tier |
| **Backend Repository** | [`https://github.com/OsmanAhmedKhan/amalda-backend`](https://github.com/OsmanAhmedKhan/amalda-backend#readme) | Stateless FastAPI + LangGraph + Supabase `pgvector` engine source and research proofs |
| **Backend Base URL** | [`https://amalda-backend.onrender.com`](https://amalda-backend.onrender.com) | Stateless Render Docker container hosting `/api/v1` endpoints |
| **Backend OpenAPI / Swagger Docs** | [`https://amalda-backend.onrender.com/docs`](https://amalda-backend.onrender.com/docs) | Interactive upstream API contract and Pydantic v2 schema reference |
| **Backend Health Endpoint** | [`https://amalda-backend.onrender.com/health`](https://amalda-backend.onrender.com/health) | Non-blocking readiness probe for upstream service availability monitoring |

---

## 2. Vision, Objectives & Problem Statement

### The Legal Review Challenge

Commercial agreements—including Non-Disclosure Agreements (NDAs), Master Services Agreements (MSAs), employment contracts, vendor procurement agreements, and commercial leases—are structurally dense, span tens to hundreds of pages, and arrive across heterogeneous digital and scanned formats. Manual review is labor-intensive and prone to fatigue-induced oversight, whereas naive, single-prompt AI wrappers introduce severe operational risks:

- **Ungrounded Hallucinations:** Generating plausible-sounding legal interpretations disconnected from the verbatim contract text.
- **Credential & Confidentiality Exposure:** Calling inference APIs or object storage buckets directly from client-side JavaScript.
- **Opaque Processing Latency:** Blocking browser UIs during multi-step extraction, OCR, retrieval, and verification workflows.
- **Routing Fragility:** Breaking deep links and authenticated page refreshes when deploying dynamic applications onto static hosting infrastructure.

### Frontend Engineering Objectives

The AMALDA Legal frontend is architected around four foundational engineering objectives:

1. **Distraction-Free Legal Ergonomics:** Deliver a high-contrast, `0px`-radius Swiss monochrome interface built with `Plus Jakarta Sans` and Tailwind CSS v4, optimized for prolonged contract inspection and clear visual hierarchy.
2. **Zero-Trust Server-Side Isolation:** Shield all authenticated workspace routes, tenant identity resolution, document URL tokens, and upstream backend API keys (`AMALDA_BACKEND_API_KEY`, `AMALDA_SLUG_SECRET`) strictly inside Next.js Server Components, Server Actions, middleware (`proxy.ts`), and Edge API route handlers.
3. **Real-Time Streaming Provenance:** Consume unbuffered Server-Sent Events (`/api/analyze/stream`) and authenticated binary document streams (`/api/documents/file`) so legal reviewers can observe multi-agent progress and inspect source pages side by side.
4. **Full-Stack Edge SSR Reliability:** Compile Next.js 16 App Router dynamic routes (`ƒ`), Server Actions, and middleware onto Cloudflare Workers via `@opennextjs/cloudflare`, guaranteeing zero `404` errors on direct URL navigation or browser refreshes.

---

## 3. Key Features

| Feature Area | Implemented Capabilities & Verification Scope |
| :--- | :--- |
| **Public Product & Legal Pages** | **10 statically prerendered routes** (`/`, `/how-it-works`, `/capabilities`, `/security`, `/about`, `/partners`, `/contact`, `/terms`, `/privacy`, `/disclaimer`) featuring semantic landmarks, responsive navigation, and an accessible mobile drawer. |
| **Multi-Method Authentication** | **Supabase SSR authentication** (`@supabase/ssr`, `@supabase/supabase-js`) supporting Google OAuth PKCE, GitHub OAuth PKCE, email/password authentication, and email signup with 6-digit OTP verification. |
| **Workspace Overview (`/dashboard`)** | Server-authenticated workspace shell displaying tenant document totals, ingestion status distribution (`Ready`, `Processing`, `Failed`), a filterable recent documents table, and quick actions including one-click `Load Sample NDA`. |
| **Document Vault & Multi-Format Upload** | Paginated private document management (`/documents`), multi-format upload interface (`/upload`) supporting `.pdf`, `.docx`, `.xlsx`, `.pptx`, `.txt`, `.png`, `.jpg`, `.webp`, and `.tiff`, and tokenized cryptographic slug routing (`/analyze/[slug]`). |
| **Analysis Workspace (`/analyze/[slug]`)** | Dedicated per-document analysis workspace backed by `/api/analyze/stream` for real-time backend audit streaming and client-side PDF rendering dependencies (`react-pdf`, `pdfjs-dist`). |
| **Dual-Verified Root Admin Console (`/admin`)** | Strictly dynamic (`force-dynamic`) administrative console enforcing two independent server-side verification gates: `hasValidAdminSession()` and exact `ROOT_ADMIN_EMAIL` identity matching. |
| **Enterprise Technical SEO & PWA** | Dynamic `/robots.txt` and `/sitemap.xml`, unified Schema.org Knowledge Graph JSON-LD (`@graph`), statically prerendered `1200×630` OpenGraph and Twitter cards, multi-device favicons (`icon.svg`, `192×192` PNG, `180×180` Apple Touch Icon), and `/manifest.webmanifest`. |

---

## 4. System Architecture & Responsibility Boundaries

### High-Level Three-Cloud Topology

AMALDA operates across three decoupled cloud boundaries: browser clients connect to the **Next.js 16 Edge Runtime on Cloudflare Workers**, which authenticates sessions against **Supabase Auth** and proxies tenant-scoped requests to the **Stateless FastAPI Backend on Render**.

```mermaid
flowchart TB
    subgraph Client["Browser Client — React 19 + TanStack Query v5"]
        PublicUI["Public Marketing & Legal Pages<br/>(10 Static Prerendered Routes)"]
        WorkspaceUI["Authenticated Workspace<br/>(/dashboard · /documents · /upload · /analyze/[slug] · /settings)"]
        AdminUI["Root Admin Console<br/>(/admin · /admin/login)"]
    end

    subgraph Edge["Next.js 16 Edge Runtime — @opennextjs/cloudflare"]
        ProxyMW["Middleware (proxy.ts)<br/>Session Guard & Route Protection"]
        StaticAssets["Prerendered Static Assets<br/>(28 Static Routes, Icons, OG Cards)"]
        SSR["App Router SSR & Server Actions<br/>(engine-actions.ts · admin/actions.ts)"]
        APIProxies["Edge API Route Proxies<br/>(/api/analyze/stream · /api/documents/file<br/>/api/admin/documents/file · /api/proxy/[...path])"]
    end

    subgraph External["External Cloud Services"]
        SupabaseAuth["Supabase Auth<br/>(OAuth PKCE · Email OTP · User Metadata)"]
        Backend["AMALDA Backend — FastAPI on Render<br/>amalda-backend.onrender.com<br/>(Parsing · OCR · pgvector · 5-Node LangGraph)"]
    end

    Client --> ProxyMW
    ProxyMW --> StaticAssets
    ProxyMW --> SSR
    ProxyMW --> APIProxies
    SSR <--> SupabaseAuth
    SSR <--> Backend
    APIProxies <--> Backend
```

### Frontend vs. Backend Responsibility Matrix

A strict architectural contract prevents business-logic duplication and ensures sensitive inference and database operations never leak into browser bundles:

| Responsibility Domain | Frontend (`amalda-frontend`) | Backend (`amalda-backend`) |
| :--- | :--- | :--- |
| **UI, Routing & Layout** | Next.js 16 App Router, responsive monochrome UI, React Suspense skeleton streaming | None (API-only stateless service) |
| **User Authentication** | Supabase SSR session validation, OAuth/OTP UI, cookie management, route redirects | Validates constant-time `X-API-Key` and tenant `user_id` scoping on all `/api/v1` calls |
| **Secret & Proxy Isolation** | Server Actions & `/api/*` proxies inject credentials strictly server-side | Enforces constant-time `X-API-Key` verification (`secrets.compare_digest`) and `SlowAPI` rate limiting |
| **Document Parsing & OCR** | File selection UI, format validation feedback, and upload dispatch | 9-format extraction (`PyMuPDF`, `python-docx`, `openpyxl`, `python-pptx`) + 300 DPI Tesseract OCR |
| **Database & Vector Search** | Consumes backend endpoints via typed Server Actions (`engine-actions.ts`) | Manages Supabase PostgreSQL (SQLAlchemy/Alembic), `pgvector`, and `80/20` Weighted Clean RRF |
| **Object Storage** | Streams document binaries safely via `/api/documents/file` and `/api/admin/documents/file` | Persists and cascades raw binaries in Supabase Private Object Storage |
| **AI & Multi-Agent Execution** | Consumes `/api/analyze/stream` SSE events and renders structured audit outputs | Executes 5-node LangGraph `StateGraph`, bounded 2-pass NLI verification, Trust Gate, and 4-provider LLM failover |

---

## 5. Technology Stack

All dependency versions below are verified directly against `package.json`:

| Category | Package / Technology | Verified Version (`package.json`) | Architectural Purpose |
| :--- | :--- | :--- | :--- |
| **Framework** | `next` (App Router, Turbopack) | `^16.5.0` | Full-stack SSR, static prerendering, Server Actions, and Edge API routes |
| **UI Runtime** | `react`, `react-dom` | `^19.3.0` | Concurrent rendering, React Suspense streaming, and interactive client shells |
| **Language** | `typescript`, `@types/node`, `@types/react`, `@types/react-dom` | `^5`, `^20.19.43`, `^19` | Strict static typing across Server Actions, API proxies, and UI components |
| **Styling** | `tailwindcss`, `@tailwindcss/postcss`, `@tailwindcss/turbopack`, `postcss` | `^4`, `^4.3.3`, `^4`, `^8.5.30` | High-contrast Swiss monochrome `0px`-radius design system and shimmer animations |
| **Class Utilities** | `clsx`, `tailwind-merge` | `^2.1.1`, `^3.7.0` | Deterministic conditional class composition without utility conflicts |
| **Iconography** | `lucide-react` | `^1.58.0` | Crisp geometric vector icons matching the Scale brand emblem |
| **Server State & Caching** | `@tanstack/react-query` | `^5.104.4` | Client-side async state caching, deduplication, and background synchronization |
| **Authentication** | `@supabase/ssr`, `@supabase/supabase-js` | `^0.12.7`, `^2.119.2` | Server/browser cookie-synchronized OAuth PKCE, Email OTP, and session management |
| **PDF Rendering** | `react-pdf`, `pdfjs-dist` | `^11.0.0`, `^6.4.299` | Client-side PDF page rendering for primary contract inspection |
| **Edge Deployment** | `@opennextjs/cloudflare`, `wrangler` | `^1.21.0`, `^4.173.1` | Compiles Next.js 16 SSR and API routes into a Cloudflare Worker bundle |
| **Linting & Quality** | `eslint`, `eslint-config-next` | `^9`, `^16.5.0` | Static code analysis enforcing Next.js App Router and React best practices |

---

## 6. Application Route Inventory

All static (`○`) and dynamic (`ƒ`) routes below are verified directly from the Next.js `16.5.0` production build manifest (`npm run build`):

| Route | Render Mode | Auth Required | Admin Only | SEO Directive | Purpose |
| :--- | :---: | :---: | :---: | :---: | :--- |
| `/` | `○ Static` | No | No | `index, follow` | Landing page with hero section and product overview |
| `/about`, `/capabilities`, `/how-it-works`, `/security`, `/partners`, `/contact` | `○ Static` | No | No | `index, follow` | Public product, workflow, security, partner, and engineering contact pages |
| `/terms`, `/privacy`, `/disclaimer` | `○ Static` | No | No | `index, follow` | Terms of Service, Privacy Policy, and mandatory non-law-firm disclaimer |
| `/robots.txt`, `/sitemap.xml`, `/manifest.webmanifest` | `○ Static` | No | No | System / PWA | Crawler directives, XML sitemap, and standalone PWA manifest |
| `/icon`, `/apple-icon`, `/opengraph-image`, `/twitter-image` | `○ Static` | No | No | Media Assets | Statically prerendered PNG brand icons and `1200×630` social preview cards |
| `/login`, `/signup`, `/admin/login` | `○ Static` | No | No | `noindex, nofollow` | Authentication screens (OAuth, Email/Password, 6-digit OTP, Admin Login) |
| `/auth/callback` | `ƒ Dynamic` | No | No | Disallowed | Supabase OAuth PKCE code-to-session exchange handler |
| `/dashboard` | `ƒ Dynamic` | Yes | No | `noindex, nofollow` | Workspace overview, KPI cards, recent documents table, and Sample NDA action |
| `/documents` | `ƒ Dynamic` | Yes | No | `noindex, nofollow` | Paginated private document vault with status tracking |
| `/upload` | `ƒ Dynamic` | Yes | No | `noindex, nofollow` | Multi-format document upload interface |
| `/analyze`, `/analyze/[slug]` | `ƒ Dynamic` | Yes | No | `noindex, nofollow` | Document analysis workspace and tokenized slug route |
| `/settings` | `ƒ Dynamic` | Yes | No | `noindex, nofollow` | User profile, organization, default governing law, and risk preferences |
| `/admin` | `ƒ Dynamic` | Yes | **Root** | `noindex, nofollow` | Dual-verified root administrative console (`force-dynamic`) |
| `/api/analyze/stream` | `ƒ Dynamic` | Yes | No | Disallowed | Authenticated streaming analysis SSE proxy route |
| `/api/documents/file` | `ƒ Dynamic` | Yes | No | Disallowed | Authenticated tenant document binary proxy route |
| `/api/admin/documents/file` | `ƒ Dynamic` | Yes | **Root** | Disallowed | Dual-verified administrative document binary proxy route |
| `/api/proxy/[...path]` | `ƒ Dynamic` | Yes | No | Disallowed | General server-to-backend authenticated API proxy route |

---

## 7. Authentication, Authorization & Administrative Architecture

AMALDA Legal enforces defense-in-depth identity checks across edge middleware, server layouts, and administrative boundaries so unauthenticated or unauthorized users never trigger backend API calls.

### 7.1 Workspace Authentication (`src/app/(workspace)/layout.tsx`)

- **Edge Middleware Interception (`proxy.ts`):** Evaluates session cookies prior to page rendering and intercepts unauthenticated navigation to protected routes (verified returning `307 Temporary Redirect` on unauthenticated `/analyze` requests).
- **Server-Side Identity Verification:** Every route inside the `(workspace)` route group independently verifies identity via `supabase.auth.getUser()` using `createClient()` from `@/lib/supabase/server`. Unauthenticated requests are immediately redirected to `/login`.
- **Profile & Metadata Resolution:** Workspace identity metadata is resolved server-side in priority order from the `amalda_display_name` cookie, `user.user_metadata` (`full_name`, `name`, `job_title`, `organization`, `default_jurisdiction`, `risk_sensitivity`), and an email-prefix fallback.

### 7.2 Dual-Layer Root Administrative Guard (`src/app/admin/page.tsx`)

The administrative console is explicitly marked `export const dynamic = "force-dynamic"` to prevent static caching and enforces **two independent server-side gates** before invoking `getAdminOverviewAction()`:

1. **Dedicated Admin Session Check:** Validates `hasValidAdminSession()` from `@/lib/admin-session`.
2. **Root Email Identity Match:** Executes `supabase.auth.getUser()` and verifies strict equality: `user.email?.toLowerCase() === ROOT_ADMIN_EMAIL`.

Any missing session, mismatched email, or runtime verification exception immediately redirects the request to `/admin/login`.

```text
Incoming Request ──> proxy.ts Middleware ──┬──(Unauthenticated)──> 307 Redirect to /login
                                           │
                                           ├──(/dashboard, /documents, /upload, /analyze, /settings)
                                           │    └──> (workspace)/layout.tsx ──> supabase.auth.getUser()
                                           │
                                           └──(/admin)
                                                └──> admin/page.tsx (force-dynamic)
                                                      ├── Gate 1: hasValidAdminSession()
                                                      └── Gate 2: user.email === ROOT_ADMIN_EMAIL
                                                                    ├── Pass ──> getAdminOverviewAction()
                                                                    └── Fail ──> Redirect to /admin/login
```

---

## 8. Supabase Integration

AMALDA leverages Supabase Cloud across three distinct infrastructure domains, enforcing a clean boundary between direct frontend identity management and backend-mediated data persistence:

| Supabase Service | Used Directly by Frontend? | Verified Architectural Role |
| :--- | :---: | :--- |
| **Supabase Authentication** | **Yes (Verified)** | Handled directly by `amalda-frontend` via `@supabase/ssr` and `@supabase/supabase-js` for Google/GitHub OAuth PKCE, email/password sign-in, 6-digit OTP verification, HTTP-only session cookies, and `user_metadata`. |
| **Supabase PostgreSQL (`pgvector`)** | **Backend-Mediated** | Owned and migrated exclusively by `amalda-backend` via SQLAlchemy and Alembic. No direct frontend `supabase.from()` database queries exist in inspected workspace layouts; the frontend consumes tenant-scoped data strictly through Server Actions (`engine-actions.ts`). |
| **Supabase Private Storage** | **Backend-Mediated** | Raw legal contract binaries are stored and lifecycle-managed by `amalda-backend`. The frontend never exposes direct storage URLs and retrieves binaries exclusively through authenticated proxy routes (`/api/documents/file`, `/api/admin/documents/file`). |

---

## 9. Backend Integration & API Proxy Architecture

The frontend communicates with `https://amalda-backend.onrender.com` exclusively through Next.js **Server Actions** and **App Router Edge API Routes**. This Backend-for-Frontend (BFF) pattern guarantees that `AMALDA_BACKEND_API_KEY` remains strictly on the server and that every upstream call carries verified tenant scoping.

| Frontend Entry Point | Transport Type | Operational Purpose | Verified Source Path |
| :--- | :---: | :--- | :--- |
| `getDocumentsAction()` | Server Action | Retrieve authenticated user's document list for `WorkspaceShell` | `src/app/actions/engine-actions.ts` |
| `getPaginatedDocumentsAction()` | Server Action | Retrieve paginated and status-filtered documents for `/dashboard` & `/documents` | `src/app/actions/engine-actions.ts` |
| `getAdminOverviewAction()` | Server Action | Retrieve administrative telemetry and platform overview metrics for `/admin` | `src/app/admin/actions.ts` |
| `/api/analyze/stream` | Edge API Route | Proxy unbuffered SSE streaming analysis events from the backend | `src/app/api/analyze/stream/route.ts` |
| `/api/documents/file` | Edge API Route | Proxy authenticated tenant document binary retrieval | `src/app/api/documents/file/route.ts` |
| `/api/admin/documents/file` | Edge API Route | Proxy dual-verified administrative document binary retrieval | `src/app/api/admin/documents/file/route.ts` |
| `/api/proxy/[...path]` | Edge API Route | General server-to-backend authenticated API relay | `src/app/api/proxy/[...path]/route.ts` |

> For exact upstream FastAPI request payloads, HTTP status codes, and Pydantic v2 response schemas, consult the live backend OpenAPI specification at **[`https://amalda-backend.onrender.com/docs`](https://amalda-backend.onrender.com/docs)**.

---

## 10. Document Lifecycle & AI Analysis Workflow

### Conceptual End-to-End Document Lifecycle

```mermaid
flowchart LR
    A["1. Upload (/upload)<br/>User selects contract"] --> B["2. Edge BFF<br/>Server Action / API Proxy<br/>injects X-API-Key + user_id"]
    B --> C["3. amalda-backend<br/>Validation, Private Storage,<br/>Async Queue & pgvector Indexing"]
    C --> D["4. Vault (/dashboard, /documents)<br/>Polled status & tokenized<br/>/analyze/[slug] links"]
    D --> E["5. Analysis (/analyze/[slug])<br/>/api/analyze/stream SSE<br/>+ /api/documents/file"]
```

### Lifecycle Governance Details

- **Tokenized Document Identifiers:** Rendered `/dashboard` React Server Component (RSC) payloads confirm that documents are addressed via URL-safe slugs carrying an encoded token (e.g., `amalda-sample-mutual-nda--<token>`) rather than exposing sequential database IDs or raw file paths.
- **Supported Formats Observed in Workspace:** `.pdf`, `.docx`, `.xlsx`, `.pptx`, `.txt`, `.png`, `.jpg`, `.webp`, and `.tiff`—aligning directly with the 9-format ingestion pipeline in `amalda-backend`.
- **Strict AI Execution Boundary:** Sliding-window chunking, cloud embeddings, `80/20` Weighted Clean RRF hybrid retrieval, 5-node LangGraph multi-agent reasoning, and bounded 2-pass NLI verification execute entirely inside `amalda-backend`. The frontend's sole responsibility is secure transmission, stream consumption, and high-clarity presentation.

---

## 11. PDF & Document Rendering

- **Browser PDF Dependencies:** `react-pdf` (`^11.0.0`) and `pdfjs-dist` (`^6.4.299`) are configured in `package.json` to support native browser-side PDF rendering inside the review workspace.
- **Authenticated Binary Proxying:** Contract binaries are fetched strictly through `/api/documents/file` (for tenant reviewers) and `/api/admin/documents/file` (for root administrators). Direct Supabase Storage bucket URLs are never exposed to client browsers.

---

## 12. Frontend Code Architecture & State Management

The application follows a **Server-First App Router** architecture designed to minimize client-side JavaScript overhead while maintaining responsive workspace interactions:

- **Server Components First:** Core route layouts (`src/app/layout.tsx`, `src/app/(workspace)/layout.tsx`, and `src/app/admin/page.tsx`) perform Supabase authentication, metadata generation, and initial data fetching on the server before hydrating interactive client shells (`WorkspaceShell.tsx`).
- **Client Server-State Caching:** `@tanstack/react-query` (`^5.104.4`) is mounted at the root layout via `ReactQueryProvider` (`src/providers/query-provider.tsx`) to coordinate client-side caching, background status synchronization, and asynchronous UI updates.
- **Streaming SSR & Skeleton Boundaries:** `/dashboard` employs React `Suspense` boundaries paired with `.skeleton-shimmer` monochrome loading placeholders so the shell renders immediately without blank-screen blocking during upstream fetches.
- **Monochrome Typography & Design System:** Built on **Tailwind CSS v4** with `Plus Jakarta Sans` preloaded via `next/font/google` and crisp `0px`-radius architectural framing.

---

## 13. Security & Privacy Considerations

### Verified Security Controls

| Security Control | Implementation Details |
| :--- | :--- |
| **Server-Side Auth Enforcement** | Workspace and admin layouts verify session authenticity via `supabase.auth.getUser()` on the server before rendering content or fetching tenant records. |
| **Middleware Route Guard (`proxy.ts`)** | Intercepts unauthenticated direct navigation to protected routes prior to layout execution (verified returning `307 Temporary Redirect` on unauthenticated `/analyze` requests). |
| **Dual-Layer Admin Verification** | `/admin` enforces both `hasValidAdminSession()` and an exact lowercase match against `ROOT_ADMIN_EMAIL`. |
| **Server-Only Secret Isolation** | `.env*` files are strictly ignored via `.gitignore`; `AMALDA_BACKEND_API_KEY`, `AMALDA_SLUG_SECRET`, `BACKEND_API_URL`, and `AMALDA_BACKEND_URL` omit the `NEXT_PUBLIC_` prefix and are excluded from client bundles. |
| **Crawl-Budget & Index Protection** | Authenticated workspace, login, signup, and admin routes enforce `robots: { index: false, follow: false, nocache: true }` and are explicitly disallowed in `/robots.txt`. |

### Legal & Professional Disclaimer

> [!IMPORTANT]
> **Not Legal Advice:** AMALDA Legal is an automated document analysis tool designed exclusively to assist with contract navigation, risk identification, and structural synthesis. AMALDA Legal is not a law firm and does not provide legal advice, legal opinions, or attorney-client representation. All AI-generated outputs, summaries, and citations must be independently verified by a qualified, licensed attorney prior to reliance or execution.

---

## 14. Performance, Accessibility & Technical SEO

### Performance Architecture

- **Build-Time Prerendering:** **28 public, legal, icon, and metadata routes** are statically prerendered (`○ Static`) during `npm run build`, eliminating server compute on public traffic.
- **Turbopack Bundling & Edge Caching:** Production assets are compiled via Next.js `16.5.0` Turbopack; static chunks return `304 Not Modified` under Cloudflare Worker asset caching (`ASSETS` binding).

### Accessibility Foundations

- Implements semantic HTML5 landmarks (`<header>`, `<main>`, `<nav>`, `<aside>`, `<footer>`), descriptive `aria-label` attributes on icon-only controls, `aria-expanded` state bindings on mobile navigation toggles, `role="status"` on loading skeletons, `Escape`-key mobile drawer dismissal, and `viewport-fit=cover` safe-area support.
- *Boundary Disclosure:* No formal WCAG 2.1 AA third-party compliance audit has been completed (see [Section 20](#20-known-limitations--verification-boundaries)).

### Technical SEO & Knowledge Graph Engine

| SEO Component | Verified File(s) | Function |
| :--- | :--- | :--- |
| **Metadata Builder** | `src/lib/seo.ts` | Generates canonical URLs, OpenGraph tags, Twitter cards, and per-route robots directives |
| **Knowledge Graph JSON-LD** | `src/app/layout.tsx`, `src/components/seo/JsonLd.tsx` | Injects a global Schema.org `@graph` (`Person`, `Organization`, `WebSite`, `SoftwareApplication`) plus optional Google/Bing site verification meta tags |
| **Crawler & Sitemap Automation** | `src/app/robots.ts`, `src/app/sitemap.ts` | Serves dynamic `/robots.txt` and `/sitemap.xml` prioritizing public routes while blocking private paths |
| **Social Cards & Multi-Device Icons** | `src/app/opengraph-image.tsx`, `src/app/twitter-image.tsx`, `src/app/icon.tsx`, `src/app/apple-icon.tsx`, `public/icon.svg`, `src/app/manifest.ts` | Statically prerendered `1200×630` social cards, vector SVG + `192×192` PNG + `180×180` Apple Touch icons, and standalone PWA manifest |

---

## 15. Environment Variables

Create a `.env.local` file for local development (never commit `.env*` files to version control) and configure production values inside your **Cloudflare Dashboard → Settings → Environment Variables**:

| Variable | Visibility | Required | Purpose |
| :--- | :---: | :---: | :--- |
| `NEXT_PUBLIC_SUPABASE_URL` | Public | **Yes** | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public | **Yes** | Supabase publishable / anon key |
| `NEXT_PUBLIC_SITE_URL` | Public | **Yes** | Canonical origin (`http://localhost:3000` locally; `https://amaldalegal.pages.dev` in production) |
| `BACKEND_API_URL` | **Server-only** | **Yes** | AMALDA backend base URL (`https://amalda-backend.onrender.com`) |
| `NEXT_PUBLIC_BACKEND_URL` | Public | **Yes** | Public backend `/api/v1` base URL |
| `AMALDA_BACKEND_URL` | **Server-only** | **Yes** | Server-side backend `/api/v1` base URL |
| `AMALDA_BACKEND_API_KEY` | **Server-only** | **Yes** | `X-API-Key` secret for authenticating requests to `amalda-backend` |
| `AMALDA_SLUG_SECRET` | **Server-only** | **Yes** | Secret key used for cryptographic document URL slugs |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` | Public | Optional | Google Search Console HTML meta verification token |
| `NEXT_PUBLIC_BING_SITE_VERIFICATION` | Public | Optional | Bing Webmaster Tools (`msvalidate.01`) verification token |

### Reference `.env.local` Template

```env
# Supabase Authentication
NEXT_PUBLIC_SUPABASE_URL="https://<your-project>.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="<your-supabase-publishable-key>"

# Canonical Application Origin
NEXT_PUBLIC_SITE_URL="http://localhost:3000"

# AMALDA Backend Service Endpoints
BACKEND_API_URL="[https://amalda-backend.onrender.com](https://amalda-backend.onrender.com)"
NEXT_PUBLIC_BACKEND_URL="[https://amalda-backend.onrender.com/api/v1](https://amalda-backend.onrender.com/api/v1)"
AMALDA_BACKEND_URL="[https://amalda-backend.onrender.com/api/v1](https://amalda-backend.onrender.com/api/v1)"

# Server-Only Secrets (NEVER expose with NEXT_PUBLIC_)
AMALDA_BACKEND_API_KEY="<matching-backend-api-key>"
AMALDA_SLUG_SECRET="<cryptographic-slug-secret>"

# Optional Search Console Verification
NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION=""
NEXT_PUBLIC_BING_SITE_VERIFICATION=""
```

---

## 16. Installation, Local Development & Available Commands

### Prerequisites

- **Node.js `20+`** and **npm**
- A configured **Supabase project** with OAuth redirect URLs registered
- Reachable **`amalda-backend`** instance ([`https://amalda-backend.onrender.com/health`](https://amalda-backend.onrender.com/health))

### Local Setup

```bash
# 1. Install dependencies
npm install

# 2. Approve Cloudflare worker binaries if npm blocks postinstall scripts
npm install-scripts approve esbuild workerd unrs-resolver

# 3. Create .env.local using the variables documented in Section 15

# 4. Launch the Turbopack development server (http://localhost:3000)
npm run dev
```

### Available Scripts (`package.json`)

| Command | Underlying Script | Operational Purpose |
| :--- | :--- | :--- |
| `npm run dev` | `next dev --turbo` | Start local Turbopack development server at `http://localhost:3000` |
| `npm run build` | `next build` | Run TypeScript type-checking and compile the production Next.js bundle |
| `npm run start` | `next start` | Serve the compiled production bundle via Node.js |
| `npm run lint` | `eslint` | Execute ESLint static analysis (`eslint-config-next`) |
| `npm run build:cf` | `opennextjs-cloudflare build` | Compile `.open-next/worker.js` and `.open-next/assets` for Cloudflare |
| `npm run preview:cf` | `opennextjs-cloudflare build && opennextjs-cloudflare preview` | Build and preview locally on Cloudflare `workerd` (`http://127.0.0.1:8787`) |
| `npm run deploy:cf` | `opennextjs-cloudflare build && opennextjs-cloudflare deploy` | Build and deploy directly to Cloudflare Workers |

---

## 17. Production Build & Cloudflare Deployment

### OpenNext Cloudflare Worker Architecture

Because AMALDA Legal relies on Next.js 16 dynamic SSR routes (`ƒ`), Server Actions, authenticated Edge API proxies, and middleware (`proxy.ts`), it is deployed as a **Cloudflare Worker** via `@opennextjs/cloudflare` rather than a static SPA export:

- **`open-next.config.ts`:** Configured with `defineCloudflareConfig()` from `@opennextjs/cloudflare`.
- **`wrangler.jsonc`:**
  - `name`: `"amaldalegal"`
  - `main`: `".open-next/worker.js"`
  - `compatibility_date`: `"2026-12-01"`
  - `compatibility_flags`: `["nodejs_compat"]`
  - `assets`: `{ "directory": ".open-next/assets", "binding": "ASSETS" }`

```bash
# Verify production Next.js compilation
npm run build

# Verify local Cloudflare workerd SSR & asset serving
npm run preview:cf

# Deploy to Cloudflare Workers
npm run deploy:cf
```

### Supabase OAuth URL Configuration

In **Supabase Dashboard → Authentication → URL Configuration**, register:

- **Site URL:** `https://amaldalegal.pages.dev`
- **Redirect URLs:**
  - `https://amaldalegal.pages.dev/auth/callback`
  - `https://*.amaldalegal.pages.dev/auth/callback`
  - `http://localhost:3000/auth/callback` *(local development)*

> [!NOTE]
> Local production builds (`npm run build`) and local Cloudflare Worker previews (`npm run preview:cf`) have been verified. Live production availability and custom-domain routing at `https://amaldalegal.pages.dev` should be verified directly after executing `npm run deploy:cf`.

---

## 18. Testing, Quality Assurance & Troubleshooting

### Quality Assurance Status

- **Automated Test Suite:** No unit, integration, or end-to-end (E2E) test runner is currently configured in `package.json`.
- **Static & Build Verification:** TypeScript compilation (`tsc` via `npm run build`) and Cloudflare OpenNext bundling (`npm run preview:cf`) pass with zero errors and zero warnings. ESLint (`npm run lint`) is configured via `eslint-config-next`.

### Common Troubleshooting

| Issue / Symptom | Root Cause | Resolution |
| :--- | :--- | :--- |
| **Local SEO URLs point to `http://localhost:3000`** | `.env.local` configures `NEXT_PUBLIC_SITE_URL=http://localhost:3000` for local auth testing. | Expected locally. Production deployments automatically read `https://amaldalegal.pages.dev` from Cloudflare Environment Variables. |
| **`npm install` blocks `esbuild` or `workerd`** | Strict npm lifecycle script policies block native binary postinstall hooks. | Run `npm install-scripts approve esbuild workerd unrs-resolver` once. |
| **Previous favicon persists after updates** | Aggressive browser favicon caching across sessions. | Perform a hard refresh (`Ctrl + Shift + R`) or inspect in a private/incognito window. |

---

## 19. Verified Project Structure

```text
frontend/
├── public/
│   └── icon.svg                        # Monochrome vector brand mark
├── src/
│   ├── app/
│   │   ├── (workspace)/                # Authenticated workspace route group (noindex)
│   │   │   ├── layout.tsx              # Auth guard, WorkspaceShell, noindex metadata
│   │   │   ├── dashboard/              # Workspace overview, KPI cards, Sample NDA
│   │   │   ├── documents/              # Paginated private document vault
│   │   │   ├── upload/                 # Multi-format document upload
│   │   │   ├── analyze/                # /analyze & /analyze/[slug] workspace
│   │   │   └── settings/               # User profile & review preferences
│   │   ├── actions/
│   │   │   └── engine-actions.ts       # Authenticated backend Server Actions
│   │   ├── admin/
│   │   │   ├── page.tsx                # Dual-verified root admin console (force-dynamic)
│   │   │   ├── login/                  # Admin authentication screen
│   │   │   └── actions.ts              # Administrative Server Actions
│   │   ├── api/
│   │   │   ├── admin/documents/file/   # Dual-verified admin binary file proxy
│   │   │   ├── analyze/stream/         # Unbuffered SSE streaming analysis proxy
│   │   │   ├── documents/file/         # Authenticated tenant binary file proxy
│   │   │   └── proxy/[...path]/        # General server-to-backend API proxy
│   │   ├── auth/callback/              # Supabase OAuth PKCE callback handler
│   │   ├── about/                      # Public marketing & legal routes
│   │   ├── capabilities/
│   │   ├── contact/
│   │   ├── disclaimer/
│   │   ├── how-it-works/
│   │   ├── partners/
│   │   ├── privacy/
│   │   ├── security/
│   │   ├── terms/
│   │   ├── login/                      # Login page + noindex layout
│   │   ├── signup/                     # Signup + 6-digit OTP + noindex layout
│   │   ├── layout.tsx                  # Root layout, Plus Jakarta Sans, Global JSON-LD
│   │   ├── page.tsx                    # Landing page
│   │   ├── robots.ts                   # Dynamic /robots.txt
│   │   ├── sitemap.ts                  # Dynamic /sitemap.xml
│   │   ├── manifest.ts                 # PWA /manifest.webmanifest
│   │   ├── opengraph-image.tsx         # Static 1200x630 OpenGraph PNG
│   │   ├── twitter-image.tsx           # Static 1200x630 Twitter PNG
│   │   ├── icon.tsx                    # Static 192x192 PNG brand icon
│   │   └── apple-icon.tsx              # Static 180x180 Apple Touch icon
│   ├── components/
│   │   ├── layout/Header.tsx           # Public navigation header & mobile drawer
│   │   ├── seo/JsonLd.tsx              # Schema.org JSON-LD graph injector
│   │   └── WorkspaceShell.tsx          # Authenticated workspace layout shell
│   ├── lib/
│   │   ├── seo.ts                      # Canonical, OG, Twitter & JSON-LD builders
│   │   ├── admin-session.ts            # Root admin session validation helpers
│   │   └── supabase/                   # Supabase SSR & browser client utilities
│   └── providers/
│       └── query-provider.tsx          # TanStack Query v5 root provider
├── .gitignore
├── next.config.ts
├── open-next.config.ts
├── wrangler.jsonc
└── package.json
```

---

## 20. Known Limitations & Verification Boundaries

> [!WARNING]
> To preserve technical transparency and auditability, all current operational boundaries and unverified areas are documented explicitly below:

- **No Automated Test Suite:** Unit, integration, and browser E2E test suites (e.g., Vitest, Playwright) are not yet implemented in `package.json`.
- **Upstream Backend Dependency & Cold Starts:** All document parsing, OCR, vector retrieval, and multi-agent adjudication depend on `amalda-backend` (`https://amalda-backend.onrender.com`). Free-tier backend cold starts and multi-agent verification loops directly impact end-to-end response latency.
- **No Formal Accessibility Audit:** Semantic HTML landmarks and ARIA attributes are implemented across layouts, but no formal WCAG 2.1 AA audit has been conducted.
- **Post-Deployment Live Verification:** Local production builds (`npm run build`) and Cloudflare Worker previews (`npm run preview:cf`) pass cleanly; live domain availability at `https://amaldalegal.pages.dev` requires verification immediately after `npm run deploy:cf`.
- **Human-in-the-Loop Requirement:** Automated contract analysis is an assistive legal research and review workflow and does not replace independent review by qualified legal counsel.

---

## 21. Contributing, License & Related Repositories

- **Contributing:** Review `CONTRIBUTING.md` prior to submitting a Pull Request. All contributions must preserve strict TypeScript typing, keep backend secrets isolated from client bundles, and pass `npm run lint`, `npm run build`, and `npm run preview:cf` with zero errors.
- **License:** Distributed under the **MIT License** (aligned with `amalda-backend`).
- **Related Repositories & Documentation:**
  - **Backend Repository & Technical Proofs:** [`https://github.com/OsmanAhmedKhan/amalda-backend#readme`](https://github.com/OsmanAhmedKhan/amalda-backend#readme)
  - **Backend OpenAPI / Swagger Documentation:** [`https://amalda-backend.onrender.com/docs`](https://amalda-backend.onrender.com/docs)
  - **Backend Readiness Health Probe:** [`https://amalda-backend.onrender.com/health`](https://amalda-backend.onrender.com/health)

### System Governance & Core Maintainers

| Maintainer | Engineering Title | Primary Governance Domain | GitHub | LinkedIn |
| :--- | :--- | :--- | :---: | :---: |
| **Osman Ahmed Khan** | Principal Systems Architect & Engineering Lead | End-to-End Architecture, Auth & Route Isolation, Technical SEO/PWA, Governance & Release Approvals | [@OsmanAhmedKhan](https://github.com/OsmanAhmedKhan) | [LinkedIn](https://www.linkedin.com/in/osman-ahmedkhan) |
| **Mohammed Khaja Pasha** | Backend Infrastructure Engineer | Frontend BFF Proxy Alignment, Supabase Auth & Tenant Scoping, Multi-Cloud Environment Parity | [@khajubhai2005](https://github.com/khajubhai2005) | [LinkedIn](https://www.linkedin.com/in/mohammed-khaja-pasha-78762528b/) |
| **Narla Gopikrishna** | Client Systems Architect | Next.js 16 / React 19 Workspace, TypeScript & Tailwind v4 UI, TanStack Query, SSE, PDF Viewer & OpenNext Bundling | [@Gopi-13-svg](https://github.com/Gopi-13-svg) | [LinkedIn](https://www.linkedin.com/in/narla-gopikrishna-5b760738a/) |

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
  <img src="https://img.shields.io/badge/RIGHTS-ALL_RIGHTS_RESERVED-0D1117?style=flat-square&labelColor=161B22" alt="Rights" />
</p>

</div>