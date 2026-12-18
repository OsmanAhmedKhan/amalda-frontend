<div align="center">

<img src="./public/icon.svg" alt="AMALDA Legal" width="76" height="76" />

# ⚠️ Legal Disclaimer & Limitation of Liability

### AMALDA Legal — Frontend (`amalda-frontend`)
*Adaptive Multi-Agent Legal Document Analysis Workspace*

<p align="center">
  <a href="https://amaldalegal.pages.dev"><img src="https://img.shields.io/badge/Frontend_Workspace-amaldalegal.pages.dev-000000?style=for-the-badge&logo=cloudflare&logoColor=white" alt="Frontend Workspace" /></a>
  <a href="https://github.com/OsmanAhmedKhan/amalda-backend/blob/main/DISCLAIMER.md"><img src="https://img.shields.io/badge/Backend_Disclaimer-amalda--backend-CC0000?style=for-the-badge&logo=github&logoColor=white" alt="Backend Disclaimer" /></a>
  <a href="https://github.com/OsmanAhmedKhan/amalda-backend#readme"><img src="https://img.shields.io/badge/Engine_Repo-amalda--backend-24292F?style=for-the-badge&logo=github&logoColor=white" alt="Backend Repository" /></a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Document-DISCLAIMER.md-111111?style=flat-square" alt="Document: DISCLAIMER.md" />
  <img src="https://img.shields.io/badge/Classification-Legal_%26_Governance_Notice-CC0000?style=flat-square" alt="Legal and Governance Notice" />
  <img src="https://img.shields.io/badge/Status-Not_Legal_Advice-000000?style=flat-square" alt="Not Legal Advice" />
  <img src="https://img.shields.io/badge/Attorney--Client_Relationship-None_Established-000000?style=flat-square" alt="No Attorney-Client Relationship" />
  <img src="https://img.shields.io/badge/License-MIT_(As--Is_Basis)-333333?style=flat-square" alt="MIT License" />
</p>

<p align="center">
  <a href="#1-not-legal-advice">Not Legal Advice</a> &nbsp;·&nbsp;
  <a href="#2-no-attorney-client-relationship--no-fiduciary-duty">No Representation</a> &nbsp;·&nbsp;
  <a href="#4-probabilistic-ai-verification-indicators--empirical-error-envelope">AI Limitations</a> &nbsp;·&nbsp;
  <a href="#6-document-authorization-confidentiality--user-responsibility">User Responsibility</a> &nbsp;·&nbsp;
  <a href="#9-complete-assumption-of-risk--zero-liability">Zero Liability</a> &nbsp;·&nbsp;
  <a href="#13-pre-reliance-verification-checklist">Counsel Checklist</a>
</p>

</div>

---

> [!CAUTION]
> **MANDATORY NOTICE — READ BEFORE ACCESSING, UPLOADING, DEPLOYING, OR RELYING UPON THIS WORKSPACE.**  
> **AMALDA Legal — Frontend** (`https://amaldalegal.pages.dev`) is the web workspace and document review interface for **AMALDA (Adaptive Multi-Agent Legal Document Analysis)**—an advanced technical information extraction platform designed exclusively to assist with document navigation, structural synthesis, clause redlining, and risk highlighting. **It is NOT a law firm, does NOT practice law, and does NOT generate binding legal advice.** By accessing, deploying, or using this software in any capacity, you unconditionally acknowledge the complete assumption of risk and zero-liability terms set forth in this document.

> [!NOTE]
> **Companion Backend Engine Disclaimer:**  
> This notice governs the **AMALDA Legal Frontend** (`amalda-frontend`), its client-side rendering interface, edge BFF proxies, exported reports, and user-facing workflows. For the disclaimer governing the underlying Python/FastAPI API, document parsing/OCR stack, hybrid retrieval pipeline, `EnterpriseLLMGateway`, and 5-node LangGraph multi-agent reasoning engine, please refer to the **[AMALDA Backend Legal Disclaimer](https://github.com/OsmanAhmedKhan/amalda-backend/blob/main/DISCLAIMER.md)**.

---

## Document Control & Governance Metadata

| Attribute | Specification |
| :--- | :--- |
| **Document Identifier** | `AMALDA-FE-LEGAL-DISCLAIMER` |
| **Covered System** | **AMALDA Legal — Frontend** (`amalda-frontend`, Next.js 16 / React 19 / `@opennextjs/cloudflare`) |
| **Production Domain** | [`https://amaldalegal.pages.dev`](https://amaldalegal.pages.dev) |
| **Companion Backend Service** | [`OsmanAhmedKhan/amalda-backend`](https://github.com/OsmanAhmedKhan/amalda-backend) · [`https://amalda-backend.onrender.com/docs`](https://amalda-backend.onrender.com/docs) |
| **Companion Backend Notice** | [`amalda-backend/DISCLAIMER.md`](https://github.com/OsmanAhmedKhan/amalda-backend/blob/main/DISCLAIMER.md) |
| **Repository Owner / Maintainer** | **Osman Ahmed Khan** (with repository contributors and affiliated team members) |
| **Notice Scope** | Interactive web workspace, uploaded/processed contracts, rendered citations, tracked redlines, confidence indicators, exported memoranda, self-hosted forks, and administrative views |
| **Binding Effect** | Immediate upon visiting, authenticating with, deploying, forking, integrating, or executing outputs from this repository or its hosted interface |

---

## Table of Contents

<details open>
<summary><b>Expand / Collapse Full Legal Disclaimer & Liability Framework (15 Sections)</b></summary>

<br />

1. [Not Legal Advice](#1-not-legal-advice)
2. [No Attorney-Client Relationship & No Fiduciary Duty](#2-no-attorney-client-relationship--no-fiduciary-duty)
3. [Scope, Purpose & Key Definitions](#3-scope-purpose--key-definitions)
4. [Probabilistic AI, Verification Indicators & Empirical Error Envelope](#4-probabilistic-ai-verification-indicators--empirical-error-envelope)
5. [Frontend Rendering, Caching, Redline & Export Discrepancies](#5-frontend-rendering-caching-redline--export-discrepancies)
6. [Document Authorization, Confidentiality & User Responsibility](#6-document-authorization-confidentiality--user-responsibility)
7. [Third-Party Cloud Infrastructure & External Data Processing Notice](#7-third-party-cloud-infrastructure--external-data-processing-notice)
8. [Disclaimer of All Warranties ("As Is" & "As Available")](#8-disclaimer-of-all-warranties-as-is--as-available)
9. [Complete Assumption of Risk & Zero Liability](#9-complete-assumption-of-risk--zero-liability)
10. [Indemnification & Hold Harmless](#10-indemnification--hold-harmless)
11. [Jurisdictional Limitations & Mandatory Licensed Counsel Gate](#11-jurisdictional-limitations--mandatory-licensed-counsel-gate)
12. [Open-Source Forks, Self-Hosting & Operator Responsibilities](#12-open-source-forks-self-hosting--operator-responsibilities)
13. [Pre-Reliance Verification Checklist](#13-pre-reliance-verification-checklist)
14. [Severability, Precedence, Compliance Notice & Modifications](#14-severability-precedence-compliance-notice--modifications)
15. [Related Governance Documents & Official Contact](#15-related-governance-documents--official-contact)

</details>

---

<a id="1-not-legal-advice"></a>

## 1. Not Legal Advice

This web application (`amalda-frontend`) and its underlying multi-agent engine (`amalda-backend`) **do not** provide legal advice, legal counsel, statutory interpretation, regulatory certification, or formal legal representation of any kind. Nothing displayed, streamed, rendered, suggested, highlighted, or exported through this workspace constitutes the practice of law or an opinion on the legal validity, enforceability, compliance, or commercial adequacy of any document, clause, transaction, or dispute.

All automated risk evaluations, verbatim citations, word-level tracked redlines, replacement clause suggestions, explainable diagnostics, and exported legal memoranda displayed in this interface are generated by statistical and probabilistic software systems. They are provided **strictly for informational, analytical, and workflow-navigation purposes**, and are designed solely to **augment—never substitute for—independent professional review** by a qualified, licensed attorney.

### Output-by-Output Legal Characterization

| Workspace Feature / Rendered Output | Interface / Schema Origin | What It Technically Represents | What It Explicitly Is **NOT** |
| :--- | :--- | :--- | :--- |
| **Risk Evaluations & Severity Scores** | `final_verdict`, `risk_level`, `risk_percentage`, `exposure_type`, `impact`, `likelihood` | Algorithmic heuristics synthesized from retrieved contract excerpts and language model prompts | A formal legal risk opinion, actuarial loss valuation, or underwriting determination |
| **Verbatim Citations & Page Links** | `original_text` linked to `CustomDocumentViewer` | Best-effort substring extraction paired with document/page metadata indices | A certified transcript or guarantee that all operative, cross-referenced, or modifying clauses were surfaced |
| **Word-Level Tracked Redlines** | `RedlineClauseBox` (`<del>` / `<ins>` diff over `safe_alternative`) | Automated text-comparison tokens comparing an extracted clause against a model-drafted alternative | Attorney-drafted contract amendments, jurisdiction-validated boilerplate, or negotiation-ready legal terms |
| **Explainable AI Diagnostics & Plans** | `xai_analysis`, `strategic_action_plan` | Structured natural-language commentary generated by a downstream LLM adjudication node | Actionable legal strategy, litigation advice, or binding negotiation directives |
| **Verification & Trust Gate Badges** | `confidence_score` (`0–100`), `ACCEPTED_WITH_WARNINGS_BY_TRUST_GATE` | Internal Natural Language Inference (NLI) prompt-check states between two model passes | Independent peer review, factual certification, regulatory sign-off, or legal malpractice protection |
| **Metadata & Governing Law Chips** | `metadata_parties`, `metadata_jurisdiction`, `metadata_governing_law` | Pattern-extracted metadata fields paired with user-configured `/settings` defaults | A formal conflict-of-laws, venue, entity-verification, or jurisdictional compliance opinion |
| **Exported Legal Memoranda** | `exportAnalysisReport` (PDF / HTML export) | Formatted snapshots of workspace session outputs bundled for convenient reading and review | Formal counsel memoranda, audit-certified compliance records, or legally authoritative exhibits |
| **Sample NDA Demonstration Files** | `Load Sample NDA` action on `/dashboard` | Synthetic/illustrative demonstration input enabling interface and workflow inspection | Standard-form legal templates suitable for commercial execution without counsel review |

---

<a id="2-no-attorney-client-relationship--no-fiduciary-duty"></a>

## 2. No Attorney-Client Relationship & No Fiduciary Duty

Accessing, browsing, configuring, deploying, forking, or using this frontend workspace—including but not limited to:

- Creating an account or authenticating via Supabase Auth (Google OAuth, GitHub OAuth, Email/Password, or OTP);
- Uploading, storing, parsing, inspecting, or deleting contracts or legal documents;
- Submitting analytical queries or conversational follow-ups via `/analyze` or `/analyze/[slug]`;
- Viewing AI-generated risk classifications, tracked redlines, source citations, or Trust Gate indicators;
- Exporting PDF or HTML legal memoranda from the workspace;
- Operating or inspecting the administrative console (`/admin`);
- Opening GitHub issues, Pull Requests, or sending correspondence to the maintainers or contributors;

**does NOT establish an attorney-client relationship, co-counsel arrangement, legal agency, partnership, joint venture, or fiduciary duty** between you (or your organization) and the repository owner (**Osman Ahmed Khan**), repository contributors, maintainers, or affiliated team members.

Furthermore, submissions made to this software or to external cloud APIs integrated with this software are **not automatically protected by attorney-client privilege or legal work-product doctrine**. In many jurisdictions, transmitting confidential or privileged legal materials to third-party automated cloud tools or unvetted hosting environments may weaken, jeopardize, or waive privilege claims. You must consult qualified counsel before submitting privileged documents into any cloud-connected system.

---

<a id="3-scope-purpose--key-definitions"></a>

## 3. Scope, Purpose & Key Definitions

For clarity and precision across this notice, the following definitions apply:

- **"Frontend Workspace"** refers to the `amalda-frontend` codebase, its static public pages, authenticated `(workspace)` routes, administrative `/admin` console, Next.js 16 Server Actions, Edge API proxies (`/api/*`), cryptographic URL slug handlers, client-side viewers, export utilities, and any hosted deployment thereof, including [`https://amaldalegal.pages.dev`](https://amaldalegal.pages.dev).
- **"Backend Engine"** refers to the separate stateless Python/FastAPI service (`amalda-backend`) hosted independently at [`https://amalda-backend.onrender.com`](https://amalda-backend.onrender.com), including its ingestion parsers, OCR fallback, `pgvector` hybrid retrieval, 5-node LangGraph graph, `EnterpriseLLMGateway`, and Supabase Cloud data stores.
- **"Outputs"** refers collectively to all text, verdicts, risk percentages, severity badges, verbatim excerpts, citation coordinates, word-level redline diffs, proposed safe alternatives, strategic action plans, confidence scores, Trust Gate tags, and exported PDF/HTML memoranda displayed in or generated through the Frontend Workspace.
- **"User"** refers to any individual, legal reviewer, operator, employee, contractor, developer, researcher, organization, or automated system accessing, submitting data to, deploying, forking, or relying on the Frontend Workspace or its Outputs.
- **"Operators & Contributors"** refers to the repository owner (**Osman Ahmed Khan**), all named and unnamed code contributors, maintainers, documentation authors, and affiliated project team members.

### Strict Architectural Scope of the Frontend

This Frontend Workspace functions exclusively as a **presentation, authentication, BFF proxying, and human-inspection interface**. It does **not** perform legal adjudication internally, does **not** independently verify legal accuracy against statutory databases or case law reporters, and does **not** inspect the legal correctness of responses returned by upstream inference providers.

---

<a id="4-probabilistic-ai-verification-indicators--empirical-error-envelope"></a>

## 4. Probabilistic AI, Verification Indicators & Empirical Error Envelope

> [!WARNING]
> **NO UI BADGE, PERCENTAGE, OR "VERIFIED" STATUS GUARANTEES LEGAL ACCURACY.**  
> AMALDA Legal incorporates an upstream adversarial Natural Language Inference (NLI) check (`verifier_agent`, bounded to a maximum of 2 passes) and a deterministic `trust_gate_node` calibration step inside `amalda-backend`. **These mechanisms are engineering safeguards—not legal certifications.** A finding that passes the internal Verifier **can still omit a critical exception, misread cross-referenced definitions, overlook an addendum, or hallucinate legal nuance.**

To uphold research-level transparency, the table below summarizes the **actual documented error envelope** measured by the companion backend engine on its **$N = 50$ CUAD v1** commercial contract benchmark (`amalda-backend/benchmarks/results/`). These figures demonstrate quantitatively why **human legal review remains mandatory**:

| Upstream System Stage | Verified Benchmark Metric ($N = 50$ CUAD v1) | Observed Error / Limitation Gap | Practical Implication for Frontend Users |
| :--- | :--- | :--- | :--- |
| **Hybrid Retrieval (`80/20` Weighted Clean RRF, $K = 6$)** | `96.0%` Hit@6 (`48 / 50`) | **`4.0%` (`2 / 50`) Retrieval Miss Rate** | An operative clause can fail to enter the Top-6 reasoning window altogether and never appear in the UI analysis. |
| **Rank-1 Retrieval Precision** | `62.0%` Hit@1 (`0.7663` MRR@6) | **`38.0%` Not Ranked First** | Secondary chunks may outweigh primary clauses; always inspect the full contract rather than relying on the top excerpt. |
| **Verbatim Quote Groundedness (Full Mode)** | `94.0%` (`47 / 50`) | **`6.0%` (`3 / 50`) Non-Verbatim Gap** | Quoted text displayed in the citation drawer may contain minor wording drift or imperfect substring matching. |
| **Strict CUAD Ground-Truth Recall (Full Mode)** | `82.0%` (vs. `88.0%` without Verifier) | **`18.0%` Strict Substring Miss Rate** | Verification-driven rewrites can conservatively paraphrase literal contract language, altering exact clause terminology. |
| **Bounded 2-Pass NLI Verifier Loop** | `28.0%` active self-correction (`14 / 50`) | **Bounded at `attempts < 2`** | The Verifier audits against truncated evidence (`context[:3000]`), meaning clauses outside that window are not cross-checked. |
| **Trust Gate Calibration** | `98.0%` pass · `2.0%` warning (`1 / 50`) | **Deterministic `confidence_score = 50` Cap** | Unresolved 2-pass claims surface `ACCEPTED_WITH_WARNINGS_BY_TRUST_GATE`; however, a passing badge does **not** certify legal validity. |
| **Multi-Format OCR Fallback** | `4 / 4` controlled test cases | **Real-world scans vary drastically** | Poor scan contrast, skew, handwritten markups, stamps, redactions, or multi-column tables can cause silent OCR character errors. |
| **Benchmark Generalization Scope** | 14 CUAD v1 commercial categories | **Narrow Empirical Scope** | Measured benchmarks do **not** establish accuracy across non-U.S. jurisdictions, non-English texts, statutory filings, court pleadings, or specialized regulatory contracts. |

### Specific Notice on Confidence Scores & Calibration Flags

- Numeric `confidence_score` values (`0–100`) and `risk_percentage` gauges represent **model-emitted and rule-calibrated telemetry**, *not* statistically calibrated legal probabilities or actuarial predictions of litigation outcome.
- When `ACCEPTED_WITH_WARNINGS_BY_TRUST_GATE` (`confidence_score = 50`) appears in the interface, it signals that upstream claim verification remained unresolved after 2 passes and requires heightened scrutiny. Conversely, the **absence** of a warning banner does **not** warrant relying on an automated finding without reading the source document.

---

<a id="5-frontend-rendering-caching-redline--export-discrepancies"></a>

## 5. Frontend Rendering, Caching, Redline & Export Discrepancies

Because `amalda-frontend` operates as a client-server web application optimizing for responsiveness across desktop, mobile, and constrained networks, users must account for **interface-layer failure modes** independent of the upstream AI models:

| Frontend Subsystem | Potential Discrepancy / Technical Limitation | Recommended User Mitigation |
| :--- | :--- | :--- |
| **Document Viewer (`CustomDocumentViewer` / `react-pdf` / `pdfjs-dist`)** | Font substitutions, embedded vector layers, complex multi-column layouts, annotations, PDF form fields, digital signatures, or high-resolution scanned TIFF/image files may render imperfectly or omit visual overlays (e.g., handwritten strikethroughs, stamps, margin notes). | Always open the original native document in its authoritative editor (e.g., Adobe Acrobat, Microsoft Word) prior to execution. |
| **Citation Navigation & Page Offsets** | Clicking a source citation badge relies on 1-indexed page metadata and text extraction mapping. Scanned exhibits, blank separator pages, or cover sheets can produce off-by-one page jumps or inaccurate highlight positions. | Verify quoted terms visually across adjacent pages and confirm defined terms located in Schedules, Annexes, or Definitions sections. |
| **Word-Level Tracked Redlines (`RedlineClauseBox`)** | Visual `<del>` and `<ins>` diffs are computed algorithmically from extracted `original_text` and suggested `safe_alternative` text. Whitespace normalization, punctuation differences, defined-term capitalization, or section numbering changes can produce misleading diff artifacts or drop cross-references. | Never paste suggested redline text blindly into an operative agreement; manually inspect clean-view text, numbering, and cross-references with counsel. |
| **Client Caching & Offline State (`TanStack Query` / `useNetworkProfile`)** | On constrained (`2G`/`3G`, `Save-Data`) or offline connections, cached document lists, ingestion statuses, or prior audit threads may temporarily reflect stale snapshots (`offlineFirst` caching) rather than live backend state. | Refresh the workspace (`Ctrl + Shift + R`) after confirming network restoration to verify the latest status before taking action. |
| **Server-Sent Events Streaming (`/api/analyze/stream`)** | Network interruptions, proxy timeouts, browser tab suspension, or Cloudflare Worker execution limits can truncate or stall an active SSE stream before `trust_gate_node` delivers the sealed final verdict. | Treat incomplete or interrupted analysis streams as invalid; re-run the query and wait for final completion state. |
| **Exported Legal Memoranda (`exportAnalysisReport`)** | Generated PDF or HTML exports capture a static point-in-time snapshot of the rendered session. Print CSS breaks, page sizing, character encoding, or truncated tables can alter visual emphasis relative to the live workspace. | Treat exported memoranda strictly as draft working notes; reconcile every figure, quote, and redline against the executed contract draft. |
| **Build-Transition Action Errors (`409`)** | Browser tabs kept open across consecutive production deployments can experience transient Server Action ID mismatches until reloaded. | Hard-refresh the browser (`Ctrl + Shift + R`) after deployments to align client and server action manifests. |

---

<a id="6-document-authorization-confidentiality--user-responsibility"></a>

## 6. Document Authorization, Confidentiality & User Responsibility

Users bear **sole, exclusive, and non-delegable legal responsibility** for every document uploaded, linked, queried, viewed, stored, or deleted through the AMALDA Legal workspace. By submitting any document through `/upload` or any programmatic endpoint bridged by this frontend, you represent, warrant, and acknowledge that:

1. **Lawful Right & Authorization:** You possess the complete legal right, ownership, license, or express written authorization from all relevant stakeholders and data subjects to upload, transmit, copy, parse, index, and process the submitted document through cloud infrastructure.
2. **Confidentiality & Contractual Restrictions:** Uploading the document does not breach any Non-Disclosure Agreement (NDA), confidentiality covenant, protective order, export control law, court sealing order, client engagement letter, or intellectual property restriction prohibiting third-party cloud or AI processing.
3. **Data Protection & Privacy Compliance:** You are solely responsible for complying with all applicable data protection, privacy, breach-notification, localization, sector-specific, and corporate governance obligations governing personal data, sensitive personal information, trade secrets, regulated financial records, or protected health information contained in submitted documents.
4. **Redaction & Minimization Duty:** Before uploading sensitive materials, you are encouraged to redact unnecessary identifiers (e.g., government identification numbers, bank account details, personal addresses, proprietary pricing schedules, or non-relevant personal data) whenever full unredacted processing is not strictly necessary.
5. **Account & Session Stewardship:** You are responsible for safeguarding your authentication credentials (Supabase OAuth / Email OTP sessions), preventing unauthorized access to your browser or device, and maintaining proper administrative controls over shared URLs or exported PDF/HTML memoranda.
6. **Deletion & Lifecycle Management:** Although the workspace provides deletion controls intended to cascade removals through `amalda-backend` (database records, `pgvector` chunks, and private storage), users are solely responsible for confirming permanent erasure and managing any local downloads, cached browser copies, or exported memoranda stored on user devices.

> [!IMPORTANT]
> **Mandatory Ownership Gate Notice:** Checking the authorization confirmation gate on `/upload` reflects your affirmative legal attestation and does not transfer any verification duty, audit obligation, or liability onto the Operators & Contributors.

---

<a id="7-third-party-cloud-infrastructure--external-data-processing-notice"></a>

## 7. Third-Party Cloud Infrastructure & External Data Processing Notice

AMALDA operates as a distributed, stateless three-cloud software architecture. While the Frontend Workspace enforces server-side secret isolation (`AMALDA_BACKEND_API_KEY`, `AMALDA_SLUG_SECRET`), Supabase session checks (`proxy.ts`), and `AES-256-GCM` URL slug protections, **document text and user queries traverse third-party infrastructure governed by their own respective terms of service, privacy policies, uptime SLAs, and regional jurisdictions**:

| Infrastructure Layer | External Provider / Service | Technical Role in Pipeline | Independent Control Boundary |
| :--- | :--- | :--- | :--- |
| **Edge Web Hosting & Proxy** | Cloudflare Workers (`@opennextjs/cloudflare`) | Serves Next.js 16 UI, SSR routes, Server Actions, and `/api/*` BFF proxies | Subject to Cloudflare network availability, Worker limits, and platform terms |
| **Backend Compute Tier** | Render (Stateless Docker) | Hosts `amalda-backend` FastAPI service, ingestion parsers, OCR, and LangGraph runtime | Subject to Render container scheduling, cold-start latency, and service outages |
| **Identity, DB, Vectors & Storage** | Supabase Cloud | Manages Auth sessions, PostgreSQL relational records, `pgvector` chunks, and Private Object Storage | Subject to Supabase availability, regional storage settings, and database pool capacity |
| **Dense Cloud Embeddings** | Google (`gemini-embedding-001` HTTP API) | Vectorizes extracted contract chunks (`768-dim`) over HTTPS | Chunk text is transmitted externally to Google API endpoints under Google's terms |
| **Multi-Provider LLM Failover** | `EnterpriseLLMGateway` (Groq, Google Gemini, OpenRouter, Cloudflare Workers AI) | Generates clause analysis, risk scores, judge verdicts, and NLI verification checks | Prompts and retrieved contract excerpts are routed across active external API tiers |

**Operators & Contributors explicitly make NO representation or guarantee** regarding:
- Continuous uptime, zero latency, or uninterrupted availability of any third-party cloud provider;
- Independent third-party security certifications, residency guarantees, or regulatory compliance regimes (this repository does **not** claim formal SOC 2, ISO 27001, HIPAA, FedRAMP, or equivalent third-party compliance certification);
- Absence of third-party API rate limiting (`HTTP 429`), silent model updates, provider-side output drift, regional routing changes, or upstream service deprecation.

*Enterprise organizations requiring strict data residency, zero external API transmission, custom Business Associate Agreements (BAAs), or Data Processing Agreements (DPAs) must independently negotiate direct agreements with each infrastructure/model provider or deploy private self-hosted alternatives.*

---

<a id="8-disclaimer-of-all-warranties-as-is--as-available"></a>

## 8. Disclaimer of All Warranties ("As Is" & "As Available")

TO THE MAXIMUM EXTENT PERMITTED BY APPLICABLE LAW, **AMALDA LEGAL — FRONTEND** (`amalda-frontend`), ALL SOURCE CODE, USER INTERFACES, BFF PROXIES, DOCUMENTATION, SAMPLE ARTIFACTS, AND GENERATED OUTPUTS ARE PROVIDED **"AS IS"**, **"WITH ALL FAULTS"**, AND **"AS AVAILABLE"**, WITHOUT WARRANTY, REPRESENTATION, OR CONDITION OF ANY KIND—WHETHER EXPRESS, IMPLIED, STATUTORY, OR ARISING FROM COURSE OF DEALING OR USAGE OF TRADE.

THE REPOSITORY OWNER (**OSMAN AHMED KHAN**), CONTRIBUTORS, AND AFFILIATED TEAM MEMBERS **EXPRESSLY DISCLAIM ALL IMPLIED WARRANTIES**, INCLUDING WITHOUT LIMITATION:

- **Merchantability** and commercial suitability;
- **Fitness for a particular purpose**, including legal drafting, contract execution, compliance certification, M&A due diligence, or litigation readiness;
- **Accuracy, completeness, currency, reliability, or legal enforceability** of any extracted clause, citation, risk score, redline suggestion, or exported report;
- **Non-infringement** of third-party intellectual property or contractual rights;
- **Uninterrupted, timely, error-free, secure, or vulnerability-free operation** across browsers, networks, devices, or edge worker deployments.

No oral or written statement, documentation entry, README metric, UI badge, GitHub comment, or benchmark chart created by any maintainer or contributor shall create any warranty not expressly stated herein.

---

<a id="9-complete-assumption-of-risk--zero-liability"></a>

## 9. Complete Assumption of Risk & Zero Liability

> [!CAUTION]
> **TO THE FULLEST EXTENT PERMITTED BY APPLICABLE LAW, YOU EXPRESSLY ASSUME ALL RISK** associated with accessing, deploying, integrating, modifying, or relying upon **AMALDA Legal — Frontend** and any Output rendered within or exported from this workspace.

By utilizing this software, you explicitly acknowledge and agree that **the repository owner (Osman Ahmed Khan), contributors, and affiliated team members assume ZERO liability**—whether in contract, tort (including negligence), strict liability, breach of statutory duty, misrepresentation, or any other legal or equitable theory—for:

1. **Decisions, Transactions & Legal Actions:** Any legal interpretations, negotiation strategies, contract executions, amendments, renewals, terminations, regulatory filings, dispute settlements, compliance assertions, or business decisions taken—or refrained from being taken—based in whole or in part on Outputs rendered in this workspace or exported from it.
2. **Analytical, Rendering & AI Failure Modes:** Any missed clauses, omitted carve-outs, overlooked schedules/annexes, misinterpretations, visual rendering discrepancies, PDF/OCR character errors, citation page offsets, tracked-redline diff anomalies, stale cached views, or AI-generated hallucinations, **regardless of any upstream verification mechanisms (`verifier_agent`, `trust_gate_node`), empirical benchmark results, or UI confidence indicators (`confidence_score`, severity badges)**.
3. **Operational Interruptions & Damages of Any Kind:** Any service interruptions, cold-start delays, upstream API latency, provider rate-limiting/failover timeouts (`HTTP 429`), SSE stream truncation, unauthorized third-party access caused by user or deployment misconfiguration, loss of data, corruption of files, or any **direct, indirect, incidental, special, exemplary, punitive, or consequential damages**—including without limitation loss of profits, revenue, business opportunities, goodwill, legal claims, regulatory fines, penalties, settlement payments, or attorneys' fees—arising out of or related to the use of, or inability to use, this tool in a legal, corporate, academic, or compliance context.

*Jurisdictional Savings Provision:* In jurisdictions that do not allow the complete exclusion of certain warranties or liabilities (such as liability for fraud, willful misconduct, or damages that cannot be waived under mandatory law), the exclusions and limitations in this document apply to the **maximum extent permitted by applicable law**, and aggregate liability of the Operators & Contributors shall in no event exceed the amount actually paid by you directly to the repository owner for access to this open-source software (specifically **$0.00** for free/open-source usage).

---

<a id="10-indemnification--hold-harmless"></a>

## 10. Indemnification & Hold Harmless

To the maximum extent permitted by applicable law, you agree to defend, indemnify, and hold harmless the repository owner (**Osman Ahmed Khan**), repository contributors, maintainers, and affiliated team members from and against any and all claims, demands, regulatory inquiries, legal actions, losses, damages, fines, penalties, liabilities, and reasonable expenses (including reasonable attorneys' fees and court costs) arising out of or relating to:

- Any document, contract, or data you upload, process, store, share, or export through this workspace without proper legal right, consent, or authorization;
- Any breach of confidentiality, NDA, protective order, privilege obligation, privacy statute, or corporate governance policy attributable to your use of the software;
- Any reliance on, distribution of, or representation regarding Outputs as formal legal advice or attorney-reviewed work product;
- Any modified, forked, commercialized, or self-hosted deployment of `amalda-frontend` operated under your control.

---

<a id="11-jurisdictional-limitations--mandatory-licensed-counsel-gate"></a>

## 11. Jurisdictional Limitations & Mandatory Licensed Counsel Gate

Contract interpretation, enforceability thresholds, limitation-of-liability caps, liquidated damages penalties, non-compete covenants, automatic renewals, IP assignment clauses, indemnification standards, and statutory consumer/employment protections **diverge dramatically across countries, states, provinces, courts, and industry verticals**.

Even though the workspace surfaces extracted `metadata_jurisdiction` / `metadata_governing_law` fields and allows users to configure default governing law and risk sensitivity in `/settings`, **automated prompts and heuristics do NOT incorporate real-time statutory amendments, unpublished appellate decisions, local court rules, mandatory public-policy overrides, or sector-specific regulations**.

### Mandatory Human-in-the-Loop Decision Gate

```mermaid
flowchart TB
    A["1. Document Submission (/upload)<br/>User Confirms Lawful Right & Authorization"] --> B["2. Automated Frontend & Backend Pipeline<br/>Extraction · OCR · Hybrid RRF · 5-Node LangGraph"]
    B --> C["3. Rendered Workspace Output (/analyze/[slug])<br/>Risk Score · Citations · Redlines · Memo Export"]
    C --> D{"4. Mandatory Human-in-the-Loop Gate<br/>Independent Licensed Counsel Review"}
    D -->|"Verified Against Source & Local Law"| E["5. Authorized Execution or Reliance<br/>Solely at User's Discretion & Responsibility"]
    D -->|"Gaps, Discrepancies or Ambiguity"| F["Reject / Redraft / Consult Native File<br/>& Applicable Statutory Authority"]
    F --> D
```

**No agreement should ever progress directly from Step 3 (Rendered Workspace Output) to Step 5 (Execution or Reliance) without completing Step 4 (Independent Licensed Counsel Review).**

---

<a id="12-open-source-forks-self-hosting--operator-responsibilities"></a>

## 12. Open-Source Forks, Self-Hosting & Operator Responsibilities

Because `amalda-frontend` is distributed as open-source software under the MIT License, individuals and organizations who **clone, fork, customize, rebrand, embed, or self-host** this repository assume independent legal and operational responsibility for their deployment. Such operators must:

1. **Preserve Disclaimer Notices:** Retain this `DISCLAIMER.md`, the `/disclaimer` public route, the `/upload` ownership confirmation gate, and MIT License attribution notices—never presenting the tool to end users as licensed legal advice or an attorney-reviewed platform.
2. **Maintain Secret Isolation:** Secure `AMALDA_BACKEND_API_KEY`, `AMALDA_SLUG_SECRET`, and Supabase configuration strictly inside server-side environment configurations (`wrangler.jsonc` / Cloudflare Dashboard), never exposing private credentials via `NEXT_PUBLIC_*` prefixes.
3. **Protect Tenant Isolation & Privacy Controls:** Preserve Supabase Auth session enforcement (`proxy.ts`), root administrative verification (`hasValidAdminSession()` + `ROOT_ADMIN_EMAIL`), and `noindex, nofollow, nocache` directives on all private routes.
4. **Provide Operator-Specific Policies:** Establish deployment-appropriate Terms of Service, Privacy Policies, Data Processing Agreements, retention schedules, and user disclosures tailored to your jurisdiction, customer base, and configured LLM providers.

---

<a id="13-pre-reliance-verification-checklist"></a>

## 13. Pre-Reliance Verification Checklist

Before sharing, quoting, acting upon, executing, or incorporating **any** finding, redline, or exported memorandum derived from AMALDA Legal, reviewers should complete every step below:

- [ ] **Authorization Verified:** Confirmed legal right and organizational approval to upload and process the underlying document in external cloud environments.
- [ ] **Original Document Inspected:** Opened the native contract (PDF/DOCX/etc.) directly outside `CustomDocumentViewer` to confirm exhibits, schedules, addenda, handwritten markups, and signatures were not missed.
- [ ] **Verbatim Quotes Cross-Checked:** Manually verified every cited clause, defined term, dollar cap, date, notice period, and cross-reference against the authoritative original text (accounting for potential `4.0%` Top-6 retrieval misses and `6.0%` non-verbatim gaps).
- [ ] **Trust Gate & Confidence Reviewed:** Inspected whether `ACCEPTED_WITH_WARNINGS_BY_TRUST_GATE` (`confidence_score = 50`) or any warning indicator fired—and still independently audited passing outputs.
- [ ] **Redline Integrity Audited:** Verified that `<del>` / `<ins>` diff artifacts in `RedlineClauseBox` did not drop cross-references, defined capitalization, or carve-out conditions before adopting alternative language.
- [ ] **Fresh Session State Confirmed:** Reloaded the workspace on an active connection to ensure results were not served from stale `offlineFirst` cache or interrupted SSE streams.
- [ ] **Jurisdiction & Governing Law Vetted:** Engaged licensed legal counsel qualified in the applicable governing jurisdiction to validate statutory enforceability and current case law.
- [ ] **Formal Counsel Sign-Off Obtained:** Secured independent attorney review and internal business/compliance approval prior to contract execution, amendment, waiver, or regulatory filing.

---

<a id="14-severability-precedence-compliance-notice--modifications"></a>

## 14. Severability, Precedence, Compliance Notice & Modifications

- **Precedence of Notices:** This `DISCLAIMER.md` complements—and does not diminish—the **[AMALDA Backend Legal Disclaimer](https://github.com/OsmanAhmedKhan/amalda-backend/blob/main/DISCLAIMER.md)**, the MIT `LICENSE` warranty/liability disclaimers, and the public `/terms`, `/privacy`, and `/disclaimer` routes served inside the application. Where disclaimers conflict regarding liability protection, the broader limitation of liability and disclaimer of warranties shall govern to the fullest extent permitted by law.
- **No Automated Compliance Audit Claim:** Public product pages and workspace routes do not constitute a certification that the platform satisfies specific regulatory frameworks (e.g., bar association unauthorized-practice-of-law rules, GDPR, CCPA, HIPAA, or financial audit mandates). Furthermore, as disclosed in the frontend `README.md`, no formal WCAG 2.1 AA audit or automated end-to-end test suite is claimed as completed.
- **Severability:** If any provision or portion of this document is determined by a court of competent jurisdiction to be invalid, illegal, or unenforceable, that provision shall be enforced to the maximum extent permissible and all remaining provisions shall remain in full force and effect.
- **Modifications Without Prior Notice:** Because the frontend workspace, upstream multi-agent engine, and third-party model APIs evolve continuously, this disclaimer may be updated at any time without prior individual notification. Continued use or deployment following updates constitutes acceptance of the revised terms.

---

<a id="15-related-governance-documents--official-contact"></a>

## 15. Related Governance Documents & Official Contact

| Document / Resource | Link | Scope |
| :--- | :--- | :--- |
| **Frontend Repository Overview (`README.md`)** | `./README.md` | Architecture, routes, tech stack, SEO, deployment & known boundaries |
| **Frontend Contributing Guide (`CONTRIBUTING.md`)** | `./CONTRIBUTING.md` | Branching, TypeScript strictness, security isolation & Cloudflare verification |
| **Backend Legal Disclaimer (`DISCLAIMER.md`)** | [`amalda-backend/DISCLAIMER.md`](https://github.com/OsmanAhmedKhan/amalda-backend/blob/main/DISCLAIMER.md) | FastAPI API, OCR, `pgvector` retrieval, LLM gateway & LangGraph disclaimer |
| **Backend Contributing Guide (`CONTRIBUTING.md`)** | [`amalda-backend/CONTRIBUTING.md`](https://github.com/OsmanAhmedKhan/amalda-backend/blob/main/CONTRIBUTING.md) | Backend development standards and workflow |
| **Backend Repository & Technical Proofs** | [`OsmanAhmedKhan/amalda-backend`](https://github.com/OsmanAhmedKhan/amalda-backend#readme) | Source code, CUAD v1 ($N = 50$) evaluation benchmarks & architectural proofs |
| **Backend OpenAPI Specification** | [`amalda-backend.onrender.com/docs`](https://amalda-backend.onrender.com/docs) | Live upstream REST and SSE endpoint contracts |
| **Live Production Frontend** | [`amaldalegal.pages.dev`](https://amaldalegal.pages.dev) | Edge-deployed Next.js 16 workspace |

---

> [!IMPORTANT]
> **Final compliance, legal validity, and risk assessment remain the sole responsibility of the user. Always consult a qualified, licensed attorney in the appropriate jurisdiction before executing, amending, or relying upon any contract or legal decision.**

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