# 1. Cover Page

<div align="center">

# **FABLE**
### Egypt's Full-Stack Event-Planning Marketplace

**Capstone & University Project Submission Report — Version 2.0**

---

| Field | Details |
|---|---|
| **Project Title** | FABLE — Egypt's Full-Stack Event-Planning Marketplace |
| **University** | Egyptian Chinese University |
| **Course** | CSC3101 — Web and Network Programming |
| **Supervisors / Instructors** | Dr. Asmaa Hekal & Dr. Sherif Aboul |
| **Team Number** | Team 52 |
| **Academic Year / Semester** | 2026–2027 |
| **Live Production URL** | https://fable-website-iota.vercel.app/ |
| **Health Endpoint** | https://fable-website-iota.vercel.app/api/v1/health |
| **Report Version** | v2.0 (December 2026) |

---

### Team Members

| # | Student Full Name | University ID | Role / Focus Area |
|---|---|---|---|
| 1 | Ganna Mohammed Rajab | `692400791` | Frontend Architecture, Landing Page, Centered Auth UI & Brand System |
| 2 | Maryam Mohamed | `692400002` | Backend API, Open-Data Provenance Pipeline, MongoDB Atlas, RBAC & Security |
| 3 | Mai Mohamed | `434` | Sequential Booking UX, Provider/Admin Dashboards, Automated Testing, CI/CD & Docs |

</div>

---

# 2. Table of Contents

1. [Cover Page](#1-cover-page)
2. [Table of Contents](#2-table-of-contents)
3. [Table of Figures](#3-table-of-figures)
4. [Introduction](#4-introduction)
5. [Objectives](#5-objectives)
6. [Motivation](#6-motivation)
7. [Team Contributions & Latest Milestones](#7-team-contributions--latest-milestones)
8. [Methodology & Open-Data Pipeline](#8-methodology--open-data-pipeline)
9. [System Architecture & Database Design](#9-system-architecture--database-design)
10. [REST API & Role Workflow Diagrams](#10-rest-api--role-workflow-diagrams)
11. [Updated Application Screenshots](#11-updated-application-screenshots)
12. [Conclusion & Future Work](#12-conclusion--future-work)

---

# 3. Table of Figures

| Figure # | Title | Section |
|---|---|---|
| **Figure 1** | FABLE Full-Stack System Architecture & Open-Data Provenance Pipeline | Section 9 — Architecture & Database |
| **Figure 2** | FABLE Entity-Relationship Diagram (7 MongoDB Collections) | Section 9 — Architecture & Database |
| **Figure 3** | REST API Request Lifecycle & Atomic Multi-Vendor Booking Flow | Section 10 — API & Workflows |
| **Figure 4** | End-to-End User, Provider & Admin Use Case / Activity Workflow | Section 10 — API & Workflows |
| **Figure 5** | Public Landing Page — Clean Flat Header & Cinematic Hero Showcase (`/`) | Section 11 — Screenshots |
| **Figure 6** | Landing Page — Dynamic "Our Stats" & "Our Services" Constellation (`/`) | Section 11 — Screenshots |
| **Figure 7** | Centered Single-Card Authentication Screen (`/login`) | Section 11 — Screenshots |
| **Figure 8** | Authenticated User Dashboard & Marketplace Discovery (`/marketplace#discover`) | Section 11 — Screenshots |
| **Figure 9** | Sequential 4-Step Event Booking Roadmap (`/marketplace#step-1`) | Section 11 — Screenshots |
| **Figure 10** | Service Discovery & Verified Provider Profile (`/marketplace#p-1001-wedding`) | Section 11 — Screenshots |
| **Figure 11** | Enriched Provider Dashboard — Orders, Earnings/Balance & Rating Summary (`/marketplace#dashboard`) | Section 11 — Screenshots |
| **Figure 12** | Admin Analytics Dashboard — Live KPIs, SVG Charts & User Directory (`/marketplace#dashboard`) | Section 11 — Screenshots |

---

# 4. Introduction

Planning a major social or corporate event in Egypt—such as a wedding, engagement, birthday, graduation, baby shower, or corporate conference—requires coordinating numerous independent service providers across venues, catering, photography, videography, decoration, cakes, hair and makeup, music, entertainment, and party supplies. Today, this process is fragmented across social media pages, unstandardized chat threads, and opaque pricing quotes that vary widely across Egypt's 27 governorates.

**FABLE** is a full-stack, bilingual (English and Arabic) event-planning marketplace designed specifically for the Egyptian market. Users follow a guided **4-step sequential booking roadmap** (`Event Details` → `Package Tier` → `Package Items & Customization` → `Review & Book`), with **smart governorate fallback** ensuring all 12 service categories remain browsable across Egypt even when a specific governorate has zero local listings yet. Users can inspect verified provider profiles, compare transparent EGP package tiers, share plans with friends to vote, and book multiple services in a single atomic checkout backed by a 25% deposit (Fawry, InstaPay, or Card).

On the data and engineering side, FABLE v2.0 transitions its catalog pipeline to **verified Egyptian Open Data** (`OpenStreetMap` ODbL 1.0 + `geoBoundaries` EGY ADM1/ADM2 CC BY 3.0 IGO) with full provenance tracking (`DATA_SOURCES.md`), staged candidate enrichment (`candidates-staging.json`, `shortlist-for-approval.json`), and automated pre-seed auditing (`scripts/audit-data.js`, `tests/test_audit.js`). Its Node.js/Express REST API (`/api/v1/*`) runs over MongoDB Atlas with an automatic zero-config in-memory fallback (`mem-store.js`), OWASP security hardening, 3-role RBAC (`admin`, `provider`, `user`), and enriched Provider and Admin dashboards.

---

# 5. Objectives

1. **Verified Egyptian Open-Data Catalog & Provenance:** Replace unverified synthetic defaults with a provenance-tracked dataset (`data/providers.real.json`: 43 active providers—20 OSM ODbL 1.0 real businesses + 23 explicitly labeled `preliminary_benchmark` fixtures covering all 12 services, alongside 137 staged OSM/geoBoundaries candidates in `candidates-staging.json` and 10 preliminary sample reviews in `reviews.real.json`), while retaining `USE_SYNTHETIC_SEED=1` (972 providers / 2,916 reviews) for scale benchmarking.
2. **Guided Sequential Event Booking Roadmap:** Walk `user` accounts through a validated 4-step workflow with live EGP summary, smart governorate fallback across all 12 categories, and seamless `View Profile` navigation (`#p-<pid>-<event>`).
3. **Atomic Multi-Vendor Checkout & Deposits:** Enforce server-side validation of event eligibility, future dates, guest limits (10–5,000), venue capacity, and server-recomputed EGP pricing while atomically locking provider dates (`HTTP 409` on double-booking) and recording 25% deposits via Fawry, InstaPay, or Card.
4. **Clean, Security-First Authentication & RBAC:** Present a centered single-card login/sign-up UI (`auth.html` / `auth.js`) free of clutter or exposed demo credentials, backed by salted PBKDF2-SHA512 password hashing, 256-bit Bearer tokens, 3-tier RBAC (`admin`, `provider`, `user`), OWASP security headers, and 200 req/min rate limiting.
5. **Enriched Operational Portals:** Provide `provider` accounts with a comprehensive Orders, Financial/Balance (`Completed Earnings`, `Confirmed Upcoming`, `Pending Requests`, `Deposits Collected`), and Rating Distribution dashboard seeded with realistic operational demo bookings (`FBL-100001`..`FBL-100004`), and `admin` accounts with platform-wide KPIs, SVG charts, feedback moderation, and user directory oversight.
6. **Automated Verification & CI/CD:** Validate APIs, RBAC, real-data provenance, and end-to-end workflows via `node:test` suites (`test_capstone.js`, `test_audit.js`, `test_workflows.js`), OpenAPI 3.0.3 (`docs/OPENAPI.yaml`), and GitHub Actions CI + Vercel deployment.

---

# 6. Motivation

Egypt hosts hundreds of thousands of weddings, family celebrations, and corporate gatherings every year, yet the event-planning ecosystem remains largely informal:

- **Fragmented Vendor Discovery:** Planners spend weeks messaging dozens of separate social pages just to discover availability and baseline pricing.
- **Unverified & Unattributed Listings:** Many prototypes rely on fabricated or scraped directories without licensing provenance or district-level accuracy across Egypt's 27 governorates.
- **Double-Booking & Price Ambiguity:** Manual coordination over chat leads to scheduling conflicts and unexpected surcharges when guest counts change.
- **Lack of Provider & Operator Visibility:** Small vendors lack unified dashboards to monitor incoming orders, deposit collections, completed earnings, and customer rating trends.

FABLE solves these challenges by combining open-data provenance, a sequential multi-vendor booking roadmap, atomic date reservation, localized deposit payments, and role-isolated analytics in one cohesive bilingual platform.

---

# 7. Team Contributions & Latest Milestones

The table below reflects each team member's updated ownership and completed milestones in the current FABLE v2.0 codebase.

| Student Name | University ID | Assigned Modules & Deliverables | Latest Completed Technical Contributions | Share |
|---|---|---|---|---|
| **Ganna Mohammed Rajab** | `692400791` | Frontend Architecture, Landing Page, Auth UI & Brand System (`public/index.html`, `public/styles.css`, `public/landing.js`, `public/auth.html`, `public/auth.js`, `public/img/`, `public/media/`) | Redesigned `auth.html`/`auth.js` into a centered single-card layout without side imagery or exposed demo credentials; refined landing page with clean flat header transition (removed gradient banner), dynamic "Our Stats" synced to live dataset metrics (`43` providers, `12` categories, `10` reviews, `4.6★`), "Our Services" section heading, and removed placeholder WhatsApp footer button; maintained bilingual EN/AR brand system. | 34% |
| **Maryam Mohamed** | `692400002` | Backend API, Open-Data Pipeline, Database & Security (`server.js`, `models.js`, `mem-store.js`, `seed.js`, `catalog.js`, `govs.js`, `DATA_SOURCES.md`, `data/*`, `scripts/*`) | Transitioned dataset pipeline to verified Egyptian Open Data (`OpenStreetMap` ODbL 1.0 + `geoBoundaries` EGY ADM1/ADM2 CC BY 3.0 IGO); built staging & shortlisting (`candidates-staging.json` — 137 POIs/134 districts, `shortlist-for-approval.json` — top 20), provenance tracking (`DATA_SOURCES.md`), pre-seed auditor (`scripts/audit-data.js`), and updated `seed.js` / `test_audit.js`; maintained 7 Mongoose schemas, `/api/v1/*` routes, PBKDF2-SHA512 auth, RBAC, OWASP headers, and atomic `$addToSet` booking locks. | 33% |
| **Mai Mohamed** | `434` | Role Portals, Sequential Booking UX, Automated Testing, CI/CD & Docs (`public/marketplace.html`, `public/dashboard.js`, `tests/test_capstone.js`, `tests/test_audit.js`, `tests/test_workflows.js`, `vercel.json`, `.github/workflows/ci.yml`, `docs/`) | Implemented end-to-end UX upgrades across roles: `user` 4-step sequential booking roadmap, smart governorate fallback across all 12 service categories, fixed `View Profile` navigation (`#p-<pid>-<ev>`), and enriched `provider` dashboard with sample orders (`FBL-100001`..`FBL-100004`), earnings/balance metrics, and rating distribution summaries; maintained Admin Analytics Dashboard, `node:test` suites, OpenAPI 3.0.3 spec, CI/CD, and v2.0 capstone report. | 33% |

---

# 8. Methodology & Open-Data Pipeline

FABLE was engineered using an iterative, API-first, provenance-driven methodology:

| Category | Tool / Technology | Purpose in FABLE v2.0 |
|---|---|---|
| **Runtime & Server** | Node.js 20 LTS, Express 4.19 | Non-blocking HTTP server, static asset serving, versioned REST API (`/api/v1/*`). |
| **Database & ODM** | MongoDB Atlas, Mongoose 8.5 | 7 collections with unique indexes, user/provider ownership links, and atomic `$addToSet` date locks. |
| **Open-Data Pipeline** | OpenStreetMap (Overpass API, ODbL 1.0) & geoBoundaries (`EGY ADM1/ADM2`, CC BY 3.0 IGO) | Automated POI ingestion (`fetch-osm-candidates.js`), ADM2 district enrichment & top-20 shortlisting (`enrich-and-shortlist.js`), promotion (`promote-shortlist.js`), and strict provenance validation (`audit-data.js`). |
| **Resilience Layer** | Custom In-Memory Store (`mem-store.js`) | Seamless zero-config fallback when `NO_DB=1` or MongoDB is unreachable, loading `data/providers.real.json` and sample operational bookings (`FBL-100001`..`FBL-100004`). |
| **Frontend Architecture** | HTML5, CSS3, Vanilla JS SPA, GSAP + Lenis | Fast, zero-build bilingual (`LTR`/`RTL`) interface with centered auth card, 4-step sequential booking roadmap, and inline SVG analytics charts. |
| **Security & RBAC** | Node `crypto` (PBKDF2-SHA512), Custom RBAC, Rate Limiter | Per-user salted hashes, 256-bit Bearer tokens, 3-role RBAC (`admin`, `provider`, `user`), OWASP headers, configurable CORS, and 200 req/min rate limiting. |
| **Testing & CI/CD** | `node:test`, `node:assert/strict`, OpenAPI 3.0.3, GitHub Actions, Vercel | Automated verification across `test_capstone.js` (29 tests), `test_audit.js` (4 provenance tests), and `test_workflows.js` (end-to-end real-data workflow tests). |

---

# 9. System Architecture & Database Design

### Figure 1: Full-Stack System Architecture & Open-Data Provenance Pipeline

```mermaid
flowchart LR
    subgraph DATA["Open-Data Provenance Pipeline"]
        OSM["OpenStreetMap (ODbL 1.0)<br/>Overpass API POIs"] --> STAGE["candidates-staging.json<br/>137 POIs / 134 Districts"]
        GB["geoBoundaries EGY<br/>ADM1/ADM2 (CC BY 3.0)"] --> STAGE
        STAGE --> SHORT["shortlist-for-approval.json<br/>Top 20 Candidates"]
        SHORT --> AUDIT["scripts/audit-data.js<br/>Provenance & Schema Gate"]
        AUDIT --> REAL["data/providers.real.json (43)<br/>data/reviews.real.json (10)"]
    end
    subgraph BACKEND["Node.js / Express REST API (/api/v1)"]
        API["Auth & 3-Role RBAC<br/>OWASP Headers + Rate Limit"]
        BOOK["Atomic Booking Engine<br/>Server EGP Pricing & 409 Lock"]
    end
    subgraph STORE["Persistence Layer"]
        MONGO[("MongoDB Atlas<br/>7 Collections")]
        MEM[("mem-store.js<br/>Auto In-Memory Fallback")]
    end
    REAL -->|"seed.js / catalog.js"| STORE
    CLIENT["Bilingual SPA (EN/AR)<br/>Landing · Auth · Roadmap · Portals"] -->|"HTTPS / JSON + Bearer"| API
    API --> BOOK --> STORE
```

### Figure 2: Entity-Relationship Diagram (7 MongoDB Collections)

```mermaid
erDiagram
    EVENT {
        ObjectId _id PK
        string key UK
        string name
        number order
        string[] services FK
        string image
    }
    SERVICE {
        ObjectId _id PK
        string key UK
        string name
        number order
        string unit
        number base
        string[] labels
        string image
    }
    PROVIDER {
        ObjectId _id PK
        number pid UK
        string service FK
        string name
        string area
        string gov
        string maps
        number rating
        number reviewCount
        number capacity
        object[] packages
        string[] blocked
        string[] photos
    }
    REVIEW {
        ObjectId _id PK
        number pid FK
        string author
        number rating
        string text
        date createdAt
    }
    BOOKING {
        ObjectId _id PK
        string ref UK
        string event FK
        string date
        number guests
        ObjectId userId FK
        string userEmail
        object customer
        object[] items
        boolean depositPaid
        string paymentMethod
        string paymentRef
        number total
        number deposit
        string status
        date createdAt
    }
    USER {
        ObjectId _id PK
        string name
        string email UK
        string role
        number[] providerPids
        string salt
        string hash
        string[] tokens
        date createdAt
    }
    FEEDBACK {
        ObjectId _id PK
        string type
        number rate
        string msg
        string name
        string email
        ObjectId user FK
        date createdAt
    }

    EVENT }o--|{ SERVICE : "requires"
    SERVICE ||--o{ PROVIDER : "categorizes"
    PROVIDER ||--o{ REVIEW : "receives"
    EVENT ||--o{ BOOKING : "scheduled_for"
    PROVIDER }o--o{ BOOKING : "reserved_in_items"
    USER ||--o{ BOOKING : "creates"
    USER ||--o{ FEEDBACK : "submits"
```

### Schema Summary Table

| Collection | Model | Indexes / Keys | Core Fields & Latest v2.0 Updates |
|---|---|---|---|
| `events` | `Event` | `key` (unique) | `name`, `order`, `services[]`, `image` |
| `services` | `Service` | `key` (unique) | `name`, `order`, `unit` (`""` flat or `"/guest"`), `base`, `labels[]`, `image` |
| `providers` | `Provider` | `pid` (unique), `service` (indexed) | `name`, `area`, `gov`, `maps`, `rating`, `reviewCount`, `capacity`, `packages[{label, price}]`, `blocked[]` (`YYYY-MM-DD` atomic locks), `photos[]` |
| `reviews` | `Review` | `pid` (indexed) | `author`, `rating`, `text`, `timestamps` |
| `bookings` | `Booking` | `ref` (unique), `userEmail` (indexed) | `event`, `date`, `guests`, `userId` (`ObjectId` ref `User`), `userEmail`, `customer{name, phone}`, `items[]`, `total`, `deposit` (25%), `depositPaid`, `paymentMethod`, `paymentRef`, `status` (`pending`\|`confirmed`\|`completed`\|`cancelled`) |
| `users` | `User` | `email` (unique, lowercase) | `name`, `role` (`admin`\|`provider`\|`user`), `providerPids[]` (links provider accounts to owned listings), `salt`, `hash` (PBKDF2-SHA512), `tokens[]` |
| `feedbacks` | `Feedback` | `_id` | `type` (`bug`\|`idea`\|`other`), `rate` (1–5), `msg`, `name`, `email`, `user` (`ObjectId` ref `User`) |

---

# 10. REST API & Role Workflow Diagrams

### Figure 3: REST API Request Lifecycle & Atomic Booking Flow

- **Public Catalog & Discovery:** `GET /api/v1/catalog`, `GET /api/v1/providers?service=&gov=&q=&sort=&page=&limit=`, `GET /api/v1/providers/:pid` (with client-side smart governorate fallback across all 12 service categories when a governorate has 0 local matches).
- **Authentication:** `POST /api/v1/auth/signup`, `POST /api/v1/auth/login`, `POST /api/v1/auth/logout`, `GET /api/v1/auth/me`, `POST /api/v1/auth/forgot-password`.
- **Atomic Booking & Payments:** `POST /api/v1/bookings` (validates event, future date, capacity, recomputes EGP total, atomically locks provider dates via `$addToSet`, returns `201` with `FBL-XXXXXX` or `409 Conflict`), `POST /api/v1/bookings/:ref/pay` (records 25% deposit), `GET /api/v1/bookings/mine`, `PATCH /api/v1/bookings/:ref/cancel`.
- **Provider & Admin RBAC Endpoints:** `GET /api/v1/admin/stats` (`admin` + `provider`), `PATCH /api/v1/admin/bookings/:ref/status` (`admin` + `provider`), `PATCH /api/v1/provider/listings/:pid` (`provider` ownership enforced via `providerPids`), `GET /api/v1/admin/users` (`admin` only).

---

# 11. Updated Application Screenshots

### Figure 5: Public Marketing Landing Page (`/`)
![Figure 5 — FABLE Public Landing Page](screenshots_v2/01-landing-page.png)
*Figure 5 — Updated FABLE public landing page featuring the clean flat header transition (without gradient banner), crisp brand navigation, bilingual toggle, and the interactive celebration showcase.*

### Figure 6: Dynamic "Our Stats" & "Our Services" Showcase (`/`)
![Figure 6 — FABLE Our Stats & Our Services](screenshots_v2/01b-landing-stats-services.png)
*Figure 6 — Landing page metrics synced dynamically with the active real/benchmark dataset (`43` Verified Providers, `12` Creative Categories, `10` Customer Reviews, `4.6★` Average Rating) above the "Our Services" 12-icon constellation.*

### Figure 7: Centered Single-Card Authentication Screen (`/login`)
![Figure 7 — Centered Auth Card](screenshots_v2/02-auth-card.png)
*Figure 7 — Redesigned authentication screen (`auth.html` / `auth.js`) presented as a clean, centered single-card layout without side imagery or exposed demo credentials.*

### Figure 8: Authenticated User Dashboard & Discovery (`/marketplace#discover`)
![Figure 8 — Authenticated User Dashboard](screenshots_v2/03-user-dashboard.png)
*Figure 8 — Authenticated `user` marketplace workspace featuring top-level navigation (`Discover`, `All Services`, `Categories`, `Favorites`, `My Bookings`, `Profile`, `My event`), governorate filter, search bar, and event cards.*

### Figure 9: Sequential 4-Step Event Booking Roadmap (`/marketplace#step-1`)
![Figure 9 — Sequential Event Booking Roadmap](screenshots_v2/04-booking-roadmap.png)
*Figure 9 — Guided 4-step sequential booking roadmap (`Event Details` → `Package Tier` → `Package Items & Customization` → `Review & Book`) with step locking, live event summary, and server-verified EGP total preview.*

### Figure 10: Service Discovery & Verified Provider Profile (`/marketplace#p-1001-wedding`)
![Figure 10 — Verified Provider Profile](screenshots_v2/05-provider-profile.png)
*Figure 10 — Verified OpenStreetMap-sourced provider profile reached via fixed `View Profile` navigation (`#p-1001-wedding`), showing district provenance (`Damietta · Dumyat Al-Gadida`), Google Maps link, photo gallery, and transparent EGP package tiers.*

### Figure 11: Enriched Provider Dashboard (`/marketplace#dashboard`)
![Figure 11 — Enriched Provider Dashboard](screenshots_v2/06-provider-dashboard.png)
*Figure 11 — Role-isolated Provider Dashboard displaying live KPI cards, Provider Profile & Account Summary, Financial & Balance Summary (`Completed Earnings`, `Confirmed Upcoming`, `Pending Requests`, `Deposits Collected`), Rating & Reviews distribution bars, and incoming orders (`FBL-100001`..`FBL-100004`).*

### Figure 12: Admin Analytics Dashboard (`/marketplace#dashboard`)
![Figure 12 — Admin Analytics Dashboard](screenshots_v2/07-admin-dashboard.png)
*Figure 12 — Admin Statistics Dashboard displaying 6 real-time KPI cards (`3` Users, `43` Providers, `4` Bookings, `EGP 562,400` Revenue, `EGP 117,725` Deposits, `2` Feedback), interactive SVG charts (`Bookings by Event Type` & `Booking Status Breakdown`), Platform Users Directory, and Recent Customer Feedback.*

---

# 12. Conclusion & Future Work

### Conclusion

**FABLE v2.0** delivers a production-ready, bilingual event-planning marketplace grounded in verifiable Egyptian Open Data (`OpenStreetMap` ODbL 1.0 and `geoBoundaries` ADM1/ADM2) and hardened full-stack engineering. By combining provenance-audited datasets, a centered security-first authentication flow, a guided 4-step sequential booking roadmap with smart governorate fallback, atomic MongoDB date locking, enriched Provider and Admin analytics dashboards, and automated `node:test` verification, FABLE provides a scalable foundation for modernizing event planning across Egypt's 27 governorates.

### Future Work

1. **Direct Partner Onboarding:** Replace the remaining 23 `preliminary_benchmark` fixtures and 10 `preliminary_sample` reviews with signed partner submissions and verified post-booking customer reviews.
2. **Live Payment Gateway Webhooks:** Integrate Paymob and FawryPay Egypt webhooks for automated deposit settlement and instant receipts.
3. **Real-Time Customer–Provider Messaging:** Add WebSocket-based in-app chat and automated WhatsApp Business API / SMS booking reminders.
4. **AI Budget Optimizer:** Recommend optimal multi-vendor packages tailored to a user's target EGP budget, governorate, and guest count.
5. **OAuth2 & Short-Lived JWTs:** Extend Bearer authentication with rotating HTTP-only refresh cookies and Google/Apple social sign-in.
