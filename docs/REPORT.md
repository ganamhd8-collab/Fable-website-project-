# 1. Cover Page

<div align="center">

# **FABLE**
### Egypt's Full-Stack Event-Planning Marketplace

**Capstone & University Project Submission Report**

---

| Field | Details |
|---|---|
| **Project Title** | FABLE — Egypt's Event-Planning Marketplace |
| **Live Production URL** | https://fable-website-iota.vercel.app/ |
| **Health Endpoint** | https://fable-website-iota.vercel.app/api/v1/health |
| **Course / Program** | Full-Stack Web Engineering Capstone Project |
| **Team Number** | Team 52 |
| **Academic Year / Semester** | 2026–2027 |
| **Supervisor / Instructor** | Dr. Asmaa Haikl |

---

### Team Members

| # | Student Full Name | University ID | Role / Focus Area |
|---|---|---|---|
| 1 | Ganna Mohammed Rajab | `692400791` | Frontend Architecture, Cinematic Landing Page, UI/UX & Brand System |
| 2 | Maryam Mohamed | `692400002` | Backend Architecture, MongoDB Atlas, RBAC & Security |
| 3 | Mai Mohamed | `434` | Dashboards, Automated Testing, CI/CD, Deployment & Documentation |

</div>

---

# 2. Table of Contents

1. [Cover Page](#1-cover-page)
2. [Table of Contents](#2-table-of-contents)
3. [Table of Figures](#3-table-of-figures)
4. [Introduction](#4-introduction)
5. [Objectives](#5-objectives)
6. [Motivation](#6-motivation)
7. [Contribution](#7-contribution)
8. [Methodology](#8-methodology)
9. [Database Design](#9-database-design)
10. [Flowchart](#10-flowchart)
11. [Screenshots](#11-screenshots)
12. [Conclusion & Future Work](#12-conclusion--future-work)

---

# 3. Table of Figures

| Figure # | Title | Section |
|---|---|---|
| **Figure 1** | FABLE Entity-Relationship Diagram (7 MongoDB Collections) | Section 9 — Database Design |
| **Figure 2** | End-to-End User, Provider & Admin Workflow Flowchart | Section 10 — Flowchart |
| **Figure 3** | FABLE Public Landing Page — Cinematic Hero & Brand Identity | Section 11 — Screenshots |
| **Figure 4** | Dedicated Authentication Flow — Login, Sign Up & Quick Demo Accounts | Section 11 — Screenshots |
| **Figure 5** | Authenticated User Marketplace — Event Discovery & Governorate Filter | Section 11 — Screenshots |
| **Figure 6** | Provider Portal — Incoming Orders, Status Tabs & KPIs | Section 11 — Screenshots |
| **Figure 7** | Admin Analytics Dashboard — Platform KPIs, Charts & User Directory | Section 11 — Screenshots |

---

# 4. Introduction

Planning a major social or corporate event in Egypt—such as a wedding, engagement, birthday, graduation, baby shower, or corporate conference—requires coordinating numerous independent service providers across venues, catering, photography, videography, decoration, cakes, hair and makeup, music, entertainment, and party supplies. Today, this process is fragmented across social media pages, unstandardized WhatsApp chats, and opaque pricing quotes that vary widely across Egypt's 27 governorates.

**FABLE** is a full-stack, bilingual (English and Arabic) event-planning marketplace designed specifically for the Egyptian market. Users select an event type, specify their governorate, target date, and guest count, and immediately see every required service category populated with verified local providers, transparent package tiers, real availability calendars, and community reviews. Users can compare providers, assemble a complete event plan, share it with friends to vote on selections, and book all chosen services in a single atomic checkout backed by a 25% deposit payment (Fawry, InstaPay, or Card).

On the operational side, FABLE implements a production-grade Node.js/Express REST API (`/api/v1/...`), MongoDB persistence with an automatic zero-config in-memory fallback, OWASP security hardening, Role-Based Access Control (RBAC) across three roles (`admin`, `provider`, and `user`), and an interactive Admin/Provider Analytics Dashboard for monitoring KPIs, managing booking statuses, reviewing user feedback, and auditing accounts.

---

# 5. Objectives

The primary engineering and product objectives of the FABLE platform are:

1. **Centralized Event Discovery:** Provide a structured catalog covering 6 major event types, 12 service categories, and **972 providers** (3 per service across all **27 Egyptian governorates**) with **2,916 reviews** and realistic regional pricing.
2. **Transparent Comparison & Planning:** Enable side-by-side comparison of provider packages (flat-rate and per-guest pricing), venue capacities, photo galleries, ratings, and Google Maps locations, along with share-and-vote collaboration links.
3. **Atomic Multi-Vendor Checkout:** Guarantee server-side validation of event eligibility, future dates, guest limits (10–5,000), venue capacity, and server-recomputed pricing, while atomically locking provider dates to prevent double-booking conflicts (`HTTP 409`).
4. **Localized Deposit Payments:** Support Egypt's most widely used payment channels—Fawry, InstaPay, and Card—for recording 25% booking deposits.
5. **Security & Role-Based Access Control (RBAC):** Protect accounts with salted PBKDF2-SHA512 password hashing, enforce Bearer token authentication and 3-tier RBAC (`admin`, `provider`, `user`), apply OWASP HTTP security headers, configurable CORS, and IP-based API rate limiting.
6. **Operational Analytics Dashboard:** Deliver a role-protected dashboard displaying real-time KPI cards, interactive SVG visualizations, booking lifecycle controls (`pending`, `confirmed`, `cancelled`), feedback moderation, and user directory oversight.
7. **Reliability, Testing & CI/CD:** Maintain high code quality through an automated integration test suite (`node:test`), OpenAPI 3.0.3 API documentation, portable JSON database exports, and a GitHub Actions CI pipeline.

---

# 6. Motivation

Egypt hosts hundreds of thousands of weddings, family celebrations, and corporate gatherings every year, yet the event-planning ecosystem remains largely informal:

- **Fragmented Vendor Discovery:** Planners spend weeks messaging dozens of separate Instagram and Facebook pages just to discover availability and baseline pricing.
- **Cairo-Centric Bias:** Existing directories rarely cover Upper Egypt, the Delta, Sinai, or the Red Sea governorates with localized pricing and district-level accuracy.
- **Double-Booking & Price Ambiguity:** Manual coordination over chat leads to last-minute scheduling conflicts and unexpected surcharges when guest counts change.
- **Lack of Operational Visibility:** Small vendors and marketplace operators lack unified dashboards to track bookings, deposit collections, and customer feedback.

FABLE addresses these pain points by unifying discovery, regional pricing, atomic multi-vendor reservation, Egyptian deposit payment workflows, and role-based analytics into one cohesive, bilingual web application.

---

# 7. Contribution

The table below documents the division of responsibilities across the 3-member project team.

| Student Name | University ID | Assigned Modules & Deliverables | Key Technical Contributions | Contribution % |
|---|---|---|---|---|
| Ganna Mohammed Rajab | `692400791` | Frontend Architecture & Brand System (`public/index.html`, `public/styles.css`, `public/landing.js`, `public/auth.*`, `public/img/`) | Designed FABLE brand identity & palette, 6-scene GSAP cinematic scrolling landing page, dedicated auth flow, and bilingual EN/AR marketplace UX. | 34% |
| Maryam Mohamed | `692400002` | Backend API, Database & Security (`server.js`, `models.js`, `mem-store.js`, `seed.js`, `catalog.js`, `govs.js`, `scripts/export-db.js`) | Designed 7 Mongoose schemas on MongoDB Atlas, versioned `/api/v1/*` routes, 3-role RBAC & PBKDF2 auth, OWASP headers, rate limiter, and atomic booking reservation. | 33% |
| Mai Mohamed | `434` | Role Portals, Testing, Deployment & Docs (`public/marketplace.html`, `public/dashboard.js`, `tests/test_capstone.js`, `vercel.json`, `.github/workflows/ci.yml`, `README.md`, `docs/`) | Built Admin Analytics Dashboard & Provider Orders Portal, 29 automated integration/RBAC tests, Vercel + GitHub Actions CI/CD deployment, OpenAPI spec, and final report. | 33% |

---

# 8. Methodology

FABLE was developed using an iterative, API-first software engineering methodology emphasizing clean separation of concerns, zero unnecessary bloat, and automated verification.

### Tools & Technologies Used

| Category | Tool / Technology | Purpose in FABLE |
|---|---|---|
| **Runtime & Server** | Node.js 20 LTS, Express 4.19 | Non-blocking HTTP server, middleware pipeline, static asset serving, versioned REST API (`/api/v1/*`). |
| **Database & ODM** | MongoDB, Mongoose 8.5 | Document-oriented persistence across 7 collections with schema validation, unique indexes, and atomic updates (`$addToSet`). |
| **Resilience Layer** | Custom In-Memory Store (`mem-store.js`) | Automatic fallback when `NO_DB=1` or MongoDB is unreachable, enabling offline demos and deterministic CI testing. |
| **Frontend Architecture** | HTML5, CSS3, Vanilla JS SPA | Fast, zero-build single-page application supporting English (`LTR`) and Arabic (`RTL`) with inline SVG data visualizations. |
| **Cryptography & Security** | Node `crypto` (PBKDF2-SHA512), Custom RBAC, Rate Limiter | Per-user salted password hashing, 256-bit Bearer tokens, role-gated admin routes, OWASP headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `X-XSS-Protection`), CORS, and 200 req/min IP rate limiting. |
| **API Contract** | OpenAPI 3.0.3 (`docs/OPENAPI.yaml`) | Machine-readable contract documenting all endpoints, query parameters, security schemes, and error responses. |
| **Testing & QA** | Node.js Built-in Test Runner (`node:test`, `node:assert/strict`) | Automated end-to-end integration tests covering catalog, pagination, auth, RBAC, booking conflicts, payments, and security headers. |
| **CI/CD & Hosting** | GitHub Actions, Render / Railway, MongoDB Atlas | Automated test execution on every push/PR to `main` and HTTPS cloud deployment with `/api/health` monitoring. |
| **Version Control & Diagrams** | Git, GitHub, Mermaid.js | Collaborative development and maintainable text-based architecture, ER, and workflow diagrams. |

---

# 9. Database Design

FABLE uses a MongoDB database organized into **7 collections**: `events`, `services`, `providers`, `reviews`, `bookings`, `users`, and `feedbacks`.

### Figure 1: Entity-Relationship Diagram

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
    USER ||--o{ FEEDBACK : "submits"
```

### Schema Summary Table

| Collection | Model | Key / Indexes | Core Fields & Relationships |
|---|---|---|---|
| `events` | `Event` | `key` (unique) | `name`, `order`, `services[]` (references `Service.key`), `image` |
| `services` | `Service` | `key` (unique) | `name`, `order`, `unit` (`""` flat or `"/guest"`), `base`, `labels[]`, `image` |
| `providers` | `Provider` | `pid` (unique), `service` (indexed) | `name`, `area`, `gov`, `maps`, `rating`, `reviewCount`, `capacity`, `packages[{label, price}]`, `blocked[]` (YYYY-MM-DD atomic date locks), `photos[]` |
| `reviews` | `Review` | `pid` (indexed) | `author`, `rating`, `text`, `timestamps` (references `Provider.pid`) |
| `bookings` | `Booking` | `ref` (unique, `FBL-XXXXXX`) | `event`, `date`, `guests`, `customer{name, phone}`, `items[{pid, service, providerName, packageLabel, price}]`, `total`, `deposit` (25%), `depositPaid`, `paymentMethod`, `paymentRef`, `status` (`pending`\|`confirmed`\|`cancelled`), `timestamps` |
| `users` | `User` | `email` (unique, lowercase) | `name`, `role` (`admin`\|`provider`\|`user`, default `user`), `salt`, `hash` (PBKDF2-SHA512), `tokens[]`, `timestamps` |
| `feedbacks` | `Feedback` | `_id` | `type` (`bug`\|`idea`\|`other`), `rate` (1–5), `msg`, `name`, `email`, `user` (`ObjectId` ref `User`, nullable for anonymous feedback), `timestamps` |

---

# 10. Flowchart

### Figure 2: End-to-End User, Provider & Admin Workflow

```mermaid
flowchart TD
    START(["User Visits FABLE"]) --> LANG["Select Language (EN / AR) & Governorate"]
    LANG --> BROWSE["Browse Event Hub (6 Event Types)"]
    BROWSE --> SETUP["Set Event Date & Guest Count (10-5000)"]
    SETUP --> FILTER["Filter & Compare Providers<br/>GET /api/v1/providers"]
    FILTER --> BUILD["Add Provider Packages to Event Plan"]
    BUILD --> CHECKOUT{"Ready to Book?"}
    CHECKOUT -- "Share with Friends" --> VOTE["Generate Share & Vote Link"]
    VOTE --> BUILD
    CHECKOUT -- "Proceed to Checkout" --> SUBMIT["Submit Booking<br/>POST /api/v1/bookings"]
    SUBMIT --> VALIDATE{"Server Validation &<br/>Atomic Date Lock"}
    VALIDATE -- "Date Conflict (409) or Invalid (400)" --> ERR["Display Conflict / Validation Error"]
    ERR --> FILTER
    VALIDATE -- "Success (201, FBL-XXXXXX)" --> PAY["Pay 25% Deposit<br/>Fawry / InstaPay / Card<br/>POST /api/v1/bookings/:ref/pay"]
    PAY --> CONFIRM["Booking & Payment Confirmation + WhatsApp Reminder"]

    START --> AUTH["Sign Up / Log In<br/>POST /api/v1/auth/login"]
    AUTH --> ROLE{"Check User Role<br/>(RBAC)"}
    ROLE -- "user" --> USER_ACT["Browse, Book & Submit Feedback<br/>(Blocked 403 on #dashboard)"]
    ROLE -- "provider" --> DASH_P["Access #dashboard<br/>View Stats, Charts, Bookings & Feedback<br/>PATCH Booking Status"]
    ROLE -- "admin" --> DASH_A["Access Full #dashboard<br/>Stats, Charts, Bookings, Feedback<br/>+ User Directory (GET /api/v1/admin/users)"]
    DASH_P --> STATUS["Confirm or Cancel Booking<br/>PATCH /api/v1/admin/bookings/:ref/status"]
    DASH_A --> STATUS
```

---

# 11. Screenshots

This section documents the live user interfaces of **FABLE**, captured directly from the running application.

### Figure 3: Public Marketing Landing Page (`/`)
![Figure 3 — FABLE Public Landing Page](screenshots/01-homepage.png)
*Figure 3 — FABLE's public marketing landing page featuring the approved logo, clean navigation bar, "Every great story starts with a moment." hero headline, primary CTAs (`Start Your Story`, `Explore How It Works`), and the cinematic celebration stage.*

### Figure 4: Dedicated Authentication Flow (`/login`)
![Figure 4 — FABLE Login Page](screenshots/02-login.png)
*Figure 4 — Dedicated authentication view supporting Log In, Sign Up, and Forgot Password flows with one-click Quick Demo Account buttons for `admin@fable.eg`, `provider@fable.eg`, and `user@fable.eg`.*

### Figure 5: Authenticated User Marketplace (`/marketplace`)
![Figure 5 — FABLE User Marketplace](screenshots/03-marketplace.png)
*Figure 5 — The authenticated `user` marketplace interface with dedicated navigation (`Discover`, `All Services`, `Categories`, `Favorites`, `My Bookings`, `Profile`, `My event`), search and governorate filtering, and event category cards.*

### Figure 6: Provider Portal (`/marketplace#dashboard`)
![Figure 6 — FABLE Provider Portal](screenshots/04-provider-portal.png)
*Figure 6 — Role-isolated Provider Portal displaying provider KPIs, incoming order status tabs (`New / Pending`, `Confirmed`, `Cancelled`, `All`), search, and order management actions.*

### Figure 7: Admin Analytics Dashboard (`/marketplace#dashboard`)
![Figure 7 — FABLE Admin Analytics Dashboard](screenshots/05-admin-dashboard.png)
*Figure 7 — Protected Admin Statistics Dashboard displaying 6 platform KPI cards, analytics panels (`Bookings by Event Type` & `Booking Status Breakdown`), Platform Users Directory, and Recent Customer Feedback.*

---

# 12. Conclusion & Future Work

### Conclusion

**FABLE** successfully delivers a complete, production-ready event-planning marketplace tailored to Egypt's 27 governorates. By combining a fast bilingual SPA with a hardened Node.js/Express REST API, atomic MongoDB date reservations, server-side pagination, 3-tier Role-Based Access Control, an interactive Analytics Dashboard, automated `node:test` verification, and GitHub Actions CI, FABLE demonstrates end-to-end full-stack engineering rigor suitable for real-world deployment.

### Future Work

1. **Live Payment Gateway Integration:** Replace the simulated Fawry/InstaPay/Card confirmation flow with live webhooks from Paymob or FawryPay Egypt.
2. **Provider Self-Service Portal:** Allow verified `provider` accounts to upload portfolio photos, edit package pricing, and manage their own blocked calendar dates directly.
3. **Real-Time Messaging & Notifications:** Integrate WebSockets for in-app customer–provider chat and automated WhatsApp Business API / SMS booking reminders.
4. **AI Budget Optimizer:** Recommend optimal provider combinations tailored to a user's maximum EGP budget, governorate, and guest count.
5. **Refresh Tokens & OAuth2:** Extend Bearer authentication with short-lived JWTs, HTTP-only refresh cookies, and Google/Apple social sign-in.
