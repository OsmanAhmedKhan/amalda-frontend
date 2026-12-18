<div align="center">

<img src="./public/icon.svg" alt="AMALDA Legal" width="64" height="64" />

# Contributing to AMALDA Legal — Frontend

### Enterprise Engineering Standards, Security Protocols & Edge Verification Workflow

*Governance and contribution guidelines for the Next.js 16, React 19, and Cloudflare OpenNext legal document analysis workspace (`https://amaldalegal.pages.dev`).*

<p align="center">
  <a href="https://amaldalegal.pages.dev"><img src="https://img.shields.io/badge/Live_Workspace-amaldalegal.pages.dev-000000?style=for-the-badge&logo=cloudflarepages&logoColor=white" alt="Live Workspace" /></a>
  <a href="https://github.com/OsmanAhmedKhan/amalda-backend/blob/main/CONTRIBUTING.md"><img src="https://img.shields.io/badge/Backend_Guide-amalda--backend-24292F?style=for-the-badge&logo=github&logoColor=white" alt="Backend Contributing Guide" /></a>
  <img src="https://img.shields.io/badge/TypeScript-Strict_Mode-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript Strict" />
  <img src="https://img.shields.io/badge/Edge_Runtime-OpenNext_Cloudflare-F38020?style=for-the-badge&logo=cloudflare&logoColor=white" alt="Cloudflare OpenNext" />
</p>

</div>

---

We appreciate your interest in contributing to the **AMALDA Legal** frontend workspace (`https://amaldalegal.pages.dev`). Because this platform serves legal professionals reviewing confidential commercial agreements, we enforce a strict engineering workflow to preserve **security, performance, visual precision, and edge runtime reliability**.

> [!NOTE]
> **Contributing to the Backend Engine?**  
> For Python/FastAPI, Supabase `pgvector`, hybrid retrieval, and LangGraph multi-agent contributions, please refer to the **[AMALDA Backend Contributing Guide](https://github.com/OsmanAhmedKhan/amalda-backend/blob/main/CONTRIBUTING.md)**.

---

## 📖 Table of Contents

<details open>
<summary><b>Expand / Collapse Contribution Standards Index</b></summary>

<br />

1. [Contribution Philosophy & Scope](#1-contribution-philosophy--scope)
2. [Forking, Branching & Commit Conventions](#2-forking-branching--commit-conventions)
3. [Architectural Boundaries & Code Organization](#3-architectural-boundaries--code-organization)
4. [TypeScript Strictness & Static Code Quality](#4-typescript-strictness--static-code-quality)
5. [Security, Privacy & Secret Isolation Mandate](#5-security-privacy--secret-isolation-mandate)
6. [Performance, Bundle Budget & Design System Integrity](#6-performance-bundle-budget--design-system-integrity)
7. [Mandatory Cloudflare Edge & Build Verification](#7-mandatory-cloudflare-edge--build-verification)
8. [Pull Request Submission & Review Protocol](#8-pull-request-submission--review-protocol)
9. [Governance, Licensing & Responsible Disclosure](#9-governance-licensing--responsible-disclosure)

</details>

---

## 1. Contribution Philosophy & Scope

Every contribution to `amalda-frontend` is evaluated against four non-negotiable engineering pillars:

| Pillar | Operational Expectation |
| :--- | :--- |
| **Zero-Trust Security** | Zero client-side secret leakage, intact server-side session guards, and strict preservation of cryptographic URL routing and crawler isolation. |
| **Strict Type Safety** | End-to-end TypeScript strictness across React 19 components, Server Actions, Edge API proxies, and custom hooks with zero `any` escapes. |
| **Edge-First Performance** | Lean client bundles, code-split heavy modules, and full compatibility with Cloudflare Workers (`@opennextjs/cloudflare` + `nodejs_compat`). |
| **Visual Precision** | Strict adherence to the high-contrast Swiss monochrome (`0px` border radius, `Plus Jakarta Sans`, Tailwind CSS v4) design language. |

---

## 2. Forking, Branching & Commit Conventions

### 2.1 Fork & Branch Workflow

All changes must be developed on a dedicated branch created from an up-to-date `main` branch. Never push directly to `main`.

```bash
# 1. Sync your local main branch
git checkout main
git pull origin main

# 2. Create a scoped feature or fix branch
git checkout -b feat/workspace-update
```

### 2.2 Mandatory Branch Prefixes

Use clear, descriptive branch prefixes that immediately communicate the scope of the change:

| Prefix | Intended Scope | Example Branch Name |
| :--- | :--- | :--- |
| `feat/` | New user-facing workspace capabilities, UI components, or routes | `feat/workspace-update` |
| `fix/` | Bug fixes, SSR hydration fixes, or edge proxy error handling | `fix/sse-stream-reconnect` |
| `perf/` | Bundle-size reductions, lazy-loading improvements, or caching tuning | `perf/pdf-canvas-dpr-scaling` |
| `seo/` | Metadata, Schema.org JSON-LD, `sitemap.ts`, `robots.ts`, or social cards | `seo/canonical-metadata-sync` |
| `chore/` | Dependency updates, linting configuration, documentation, or tooling | `chore/update-opennext-config` |

### 2.3 Commit Message Standards

Follow **Conventional Commits** (`<type>(<scope>): <imperative summary>`) so automated changelogs and audit trails remain clear:

```text
feat(analyze): add keyboard shortcut to toggle clean redline view
fix(proxy): preserve content-type headers on binary document streams
perf(viewer): defer offscreen PDF page canvas hydration via IntersectionObserver
seo(metadata): enforce noindex directives on nested workspace layouts
```

---

## 3. Architectural Boundaries & Code Organization

Maintain a strict separation of concerns across the Next.js 16 App Router directory structure. Mixing server-only logic into client bundles or bypassing the BFF layer is grounds for immediate PR rejection.

| Directory / Layer | Execution Context | Permitted Responsibilities | Prohibited Patterns |
| :--- | :---: | :--- | :--- |
| `src/app/**/page.tsx` & `layout.tsx` | **Server Component** (Default) | Supabase SSR auth verification, initial data fetching, metadata/SEO generation, and `Suspense` boundaries. | Browser-only APIs (`window`, `document`), unguarded client state hooks. |
| `src/app/actions/` | **Server Actions** (`"use server"`) | Authenticated backend orchestration (`engine-actions.ts`), tenant-scoped mutations, and AES-256-GCM slug generation. | Returning raw backend secrets or unvalidated client-supplied `user_id` overrides. |
| `src/app/api/` | **Edge API Proxies** | Unbuffered SSE streaming (`/api/analyze/stream`), binary file relays (`/api/documents/file`), and server-to-backend proxying. | Exposing upstream `X-API-Key` headers or direct Supabase Storage bucket URLs to the browser. |
| `src/components/` | **Client / Shared UI** | Interactive workspace shells, `CustomDocumentViewer`, `RedlineClauseBox`, `CommandPalette`, and monochrome primitives. | Direct calls to `amalda-backend` bypassing Server Actions or `/api/*` proxies. |
| `src/lib/` | **Core Utilities** | Cryptographic routing (`slug.ts`), SEO builders (`seo.ts`), admin session checks (`admin-session.ts`), and Supabase clients. | Coupling UI rendering logic into pure utility modules. |

---

## 4. TypeScript Strictness & Static Code Quality

### 4.1 Strict TypeScript Mandate

- **Zero `any` Policy:** TypeScript strict typing is mandatory for all new React components, Server Actions, API route proxies, and custom hooks. Avoid `any` and `@ts-ignore`; use `unknown` with explicit type guards or strict interfaces instead.
- **Zero Compilation Errors:** Every PR must compile cleanly under `next build` (`tsc`) with zero TypeScript diagnostics.
- **Typed Backend Contracts:** When consuming new fields from `amalda-backend`, define explicit interfaces matching the upstream Pydantic v2 schemas (e.g., the 14-field `JudgeDecision` payload).

### 4.2 ESLint & Formatting Standards

- All modifications must pass ESLint (`npm run lint`) with **zero errors and zero warnings**.
- Keep components modular, accessible (semantic HTML landmarks, `aria-label` on icon controls, `role="status"` on loading skeletons), and free of unused imports or dead code.

---

## 5. Security, Privacy & Secret Isolation Mandate

> [!CAUTION]
> **Zero-Tolerance Security Rule:** Pull Requests that leak server-only secrets, weaken authentication middleware, or expose private workspace routes to search engine crawlers will be closed immediately.

All contributors must strictly uphold the following security invariants:

1. **Zero Client-Side Secret Exposure:**
   - Never reference `AMALDA_BACKEND_API_KEY`, `AMALDA_SLUG_SECRET`, `BACKEND_API_URL`, or `AMALDA_BACKEND_URL` inside `"use client"` components.
   - Never prefix sensitive credentials with `NEXT_PUBLIC_`.
   - Never commit `.env`, `.env.local`, or credential files to Git.
2. **Authentication & Middleware Preservation:**
   - Preserve Supabase SSR session verification (`supabase.auth.getUser()`) in `src/app/(workspace)/layout.tsx`.
   - Preserve edge route interception in `proxy.ts` for all protected workspace and administrative paths.
   - Preserve dual-layer verification (`hasValidAdminSession()` + `ROOT_ADMIN_EMAIL`) on `/admin` and `/api/admin/*`.
3. **Cryptographic URL & Tenant Isolation:**
   - Never revert `/analyze/[slug]` routes to raw sequential database IDs or unencrypted filenames.
   - Always bind tenant identity (`user.id`) server-side from the verified Supabase session—never trust a client-submitted `user_id`.
4. **Crawl-Budget & Index Protection:**
   - Preserve `robots: { index: false, follow: false, nocache: true }` metadata across all `(workspace)`, `/login`, `/signup`, and `/admin` routes.
   - Ensure any newly added private or API route is explicitly disallowed in `src/app/robots.ts`.

---

## 6. Performance, Bundle Budget & Design System Integrity

- **Cloudflare Worker Bundle Discipline:** Heavy client-only features (e.g., report exporters, command palettes, PDF viewers) must remain dynamically imported (`0 KB` initial cost) and must not bloat the server-side `.open-next/worker.js` bundle.
- **Network-Adaptive Resilience:** New data-fetching hooks should respect TanStack Query v5 caching defaults and avoid aggressive polling intervals that degrade performance on constrained (`2G`/`3G`/`Save-Data`) connections.
- **Swiss Monochrome Consistency:** Adhere to the `0px` border-radius aesthetic, high-contrast ink/surface tokens (`#000000`, `#F4F4F6`, `#FFFFFF`, `#D1D1D6`), and `.skeleton-shimmer` loading primitives.

---

## 7. Mandatory Cloudflare Edge & Build Verification

Because the workspace deploys as a full-stack Next.js 16 SSR application on Cloudflare Workers via **`@opennextjs/cloudflare`**, local development (`npm run dev`) alone is **not** sufficient validation.

Before opening a Pull Request, every contributor **must** run and pass the complete three-stage verification pipeline locally:

```bash
# 1. Static Analysis & Linting (must exit with 0 errors and 0 warnings)
npm run lint

# 2. Production Next.js Type-Check & Build (verifies all static & dynamic routes)
npm run build

# 3. Local Cloudflare Worker Build & Runtime Preview (verifies .open-next/worker.js on workerd)
npm run preview:cf
```

> [!TIP]
> If `npm install` blocks postinstall scripts for Cloudflare binaries on first setup, approve them once using:
> ```bash
> npm install-scripts approve esbuild workerd unrs-resolver
> ```

---

## 8. Pull Request Submission & Review Protocol

### 8.1 Required Pull Request Information

When opening a Pull Request against `main`, include the following four items in your PR description:

1. **Clear Summary of Changes:** Concise explanation of the UI, routing, BFF proxy, or architectural modifications and the problem they solve.
2. **Performance & Bundle-Size Impact:** Assessment of any impact on client-side JavaScript bundles, Core Web Vitals, or the Cloudflare Worker (`.open-next/worker.js`) runtime.
3. **Environment Variable Updates:** Explicit list of any new or modified variables required in `.env.local` and the **Cloudflare Dashboard → Settings → Environment Variables** (clearly marked as `Public` vs. `Server-Only`).
4. **Verification Confirmation:** Explicit confirmation that `npm run lint`, `npm run build`, and `npm run preview:cf` all pass locally with zero errors.

### 8.2 Ready-to-Paste Pull Request Template

```markdown
## Summary of Changes
<!-- Describe the UI, routing, proxy, or architectural changes and why they are needed. -->

## Performance & Bundle-Size Impact
<!-- Note any new dependencies, dynamic imports, or impacts on client rendering / Cloudflare Worker size. -->

## Environment Variable Updates
- [ ] No environment variable changes required
- [ ] Requires updates to `.env.local` and Cloudflare Dashboard (list below):
  - `VARIABLE_NAME` (`Public` / `Server-Only`): Purpose

## Security & Architecture Checklist
- [ ] Strict TypeScript typing applied (zero `any`, zero compilation errors)
- [ ] No server-only secrets (`AMALDA_BACKEND_API_KEY`, `AMALDA_SLUG_SECRET`) exposed to client code
- [ ] Supabase SSR guards, `proxy.ts` middleware, and `noindex, nofollow` metadata preserved
- [ ] Clean separation maintained between Server Components, Server Actions, Edge API proxies, and Client UI

## Verification Confirmation
- [ ] `npm run lint` passes with zero errors and zero warnings
- [ ] `npm run build` passes with zero errors
- [ ] `npm run preview:cf` builds and runs cleanly on local Cloudflare `workerd`
```

---

## 9. Governance, Licensing & Responsible Disclosure

- **License Alignment:** By submitting a Pull Request, you agree that your contributions will be licensed under the repository's **MIT License** (aligned with `amalda-backend`).
- **Security Vulnerabilities:** Do **not** open public GitHub Issues for suspected security vulnerabilities, secret exposure, or authentication bypasses. Report security concerns privately to the principal maintainer at [osmanahkhan@gmail.com](mailto:osmanahkhan@gmail.com).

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