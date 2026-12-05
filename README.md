# FABLE — Egypt's Event-Planning Marketplace

> **Live Production URL (HTTPS):** https://fable-website-iota.vercel.app/  
> **Health Check Endpoint:** https://fable-website-iota.vercel.app/api/v1/health

**FABLE** is a full-stack bilingual (English / Arabic) event-planning marketplace built for Egypt. Users choose an event type, explore every service it requires across all 27 Egyptian governorates, compare providers and packages side by side, assemble their event plan, and reserve all selected providers in a single atomic checkout with a 25% deposit payment. An integrated Role-Based Access Control (RBAC) system separates the **User Marketplace**, **Provider Orders Portal**, and **Admin Analytics Dashboard**.

---

## Brand Identity & Palette

| Token | Hex | Usage |
|---|---|---|
| **White** | `#FFFFFF` | Primary light-theme surface |
| **Mist** | `#F4F1FB` | Secondary soft surface & subtle containers |
| **Lavender** | `#C9BDF2` | Accents, badges, secondary highlights |
| **Indigo** | `#3B3486` | Primary brand color, headings, primary CTAs |
| **Coral** | `#F2705F` | Accent CTAs, alerts, chart highlights |
| **Gold** | `#E8B14A` | Ratings, stars, premium highlights |
| **Ink** | `#1E1B3A` | Primary body typography |

---

## Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend** | HTML5, CSS3, Vanilla JavaScript SPA (`public/index.html`, `public/dashboard.js`), Bilingual EN/AR (`RTL`/`LTR`), Inline SVG Charts |
| **Backend** | Node.js 18+ (LTS), Express 4 (`server.js`), REST API (`/api/v1/...` + `/api/...` aliases) |
| **Database** | MongoDB + Mongoose 8 (`models.js`) with automatic zero-config In-Memory Fallback (`mem-store.js`) |
| **Security** | PBKDF2-SHA512 salted password hashing (100,000 iterations), Bearer Token Auth, 3-Role RBAC (`admin`, `provider`, `user`), OWASP Security Headers, Configurable CORS, In-Memory IP Rate Limiter (200 req/min on `/api`) |
| **Testing & CI** | Node.js built-in test runner (`node --test tests/test_capstone.js`), GitHub Actions (`.github/workflows/ci.yml`) |
| **API Specification** | OpenAPI 3.0.3 (`docs/OPENAPI.yaml`) |

---

## Key Features

- **Nationwide Catalog:** 6 event types (Wedding, Engagement, Birthday, Graduation, Baby Shower, Corporate Event), 12 service categories, **972 providers** (3 per service across all 27 Egyptian governorates), and **2,916 reviews**, backed by 54 curated real photos in `public/img/`.
- **Regional Pricing & Maps:** Governorate-aware pricing factors (Cairo/Giza baseline down to 0.65× in remote governorates), real district names, and direct Google Maps links.
- **Server-Side Pagination & Filtering:** Filter providers by service, governorate, search query, and sort order (`rec`, `lo`, `hi`) with paginated results via `GET /api/v1/providers`.
- **Atomic One-Checkout Booking:** Server-side validation of event, future date, guest count (10–5,000), phone number, venue capacity, and server-recomputed pricing. Atomic date reservation prevents double-booking (HTTP `409 Conflict` on collision).
- **25% Deposit Payments:** Simulated Egyptian payment rails — Fawry code, InstaPay, and Card — persisted via `POST /api/v1/bookings/:ref/pay`.
- **Role-Based Access Control (RBAC):** Three roles (`admin`, `provider`, `user`) enforced via `requireAuth` and `requireRole(...roles)` middleware, plus frontend route guards.
- **Admin & Provider Analytics Dashboard:** Protected `#dashboard` view (`public/dashboard.js`) featuring KPI cards, SVG charts (Bookings by Event Type & Booking Status Breakdown), booking status management (`pending` / `confirmed` / `cancelled`), feedback inbox, and admin-only user directory.
- **Bilingual Experience & Collaboration:** Full English/Arabic switcher, favorites, share-and-vote links for friends, post-event reviews, and WhatsApp confirmation/reminder links.

---

## System Architecture

```mermaid
flowchart LR
    subgraph Client["Client (Browser SPA)"]
        UI["public/index.html<br/>Catalog, Planner, Checkout, Auth"]
        DASH["public/dashboard.js<br/>Protected Admin/Provider Dashboard"]
    end

    subgraph Express["Express API Server (server.js)"]
        SEC["Security Middleware<br/>OWASP Headers · CORS · Rate Limiter (200/min)"]
        AUTH["Auth & RBAC Middleware<br/>PBKDF2 · Bearer Token · requireAuth · requireRole"]
        API["Versioned REST API<br/>/api/v1/* (and /api/* aliases)"]
    end

    subgraph Persistence["Data Layer"]
        MONGO[("MongoDB (Mongoose)<br/>7 Collections: Event, Service,<br/>Provider, Review, Booking, User, Feedback")]
        MEM[("In-Memory Store<br/>mem-store.js Fallback<br/>(NO_DB=1 or DB Offline)")]
    end

    UI -->|HTTPS / JSON| SEC
    DASH -->|HTTPS / Bearer Token| SEC
    SEC --> AUTH --> API
    API -->|Primary| MONGO
    API -.->|Automatic Fallback| MEM
```

---

## Setup & Running Locally

### Prerequisites
- **Node.js 18+** (Node 20 LTS recommended) — verify with `node -v`
- **MongoDB** (optional — FABLE automatically falls back to the in-memory store if MongoDB is not running)

### 1. Local MongoDB Setup

```bash
npm install
cp .env.example .env      # Default: MONGODB_URI=mongodb://127.0.0.1:27017/planora
npm run seed              # Seeds 6 events, 12 services, 972 providers, 2,916 reviews & 3 demo accounts
npm start                 # Starts FABLE at http://localhost:3000
```

On Windows (`cmd`), you can also run `run.bat` for automated `.env` setup, dependency installation, seeding, and startup.

### 2. MongoDB Atlas Setup

1. Create a free **M0 Cluster** on [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Create a database user and add your IP address (or `0.0.0.0/0` for cloud deployments) under **Network Access**.
3. Copy your SRV connection string into `.env`:
   ```env
   MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/fable?retryWrites=true&w=majority
   PORT=3000
   ```
4. Seed and start:
   ```bash
   npm run seed
   npm start
   ```

### 3. No-DB Fallback Mode (Zero Database Required)

To run FABLE completely in memory with the full catalog, reviews, and demo accounts preloaded:

```bash
# macOS / Linux
NO_DB=1 npm start

# Windows PowerShell
$env:NO_DB="1"; npm start

# Windows cmd
set NO_DB=1 && npm start
```

> If `NO_DB` is not set and MongoDB is unreachable within 2 seconds, `server.js` automatically falls back to `mem-store.js`.

### 4. Database Export (`database/fable-db.json`)

Generate a portable JSON snapshot containing the full catalog, demo accounts, and realistic sample bookings:

```bash
npm run export-db
```

This writes `database/fable-db.json`.

### 5. Running Automated Tests

FABLE uses Node's built-in test runner (`node:test`) with zero external test dependencies:

```bash
npm test
```

This executes `node --test tests/test_capstone.js` against an ephemeral in-memory server instance and verifies health checks, catalog, pagination, auth, RBAC, atomic booking conflicts, deposit payments, security headers, and static assets.

---

## Cloud Deployment Guide (Render / Railway + MongoDB Atlas)

### Deploying on Render
1. Push your repository to GitHub.
2. In [Render](https://render.com), click **New → Web Service** and connect the repository.
3. Configure the service:
   - **Runtime:** Node
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Health Check Path:** `/api/health`
4. Add Environment Variables:
   - `MONGODB_URI` — Your MongoDB Atlas SRV connection string (or set `NO_DB=1` for stateless demo mode)
   - `CORS_ORIGIN` — Your deployed HTTPS origin (e.g., `https://fable-eg.onrender.com`)
5. Render automatically provisions **HTTPS (TLS/SSL)** for your service URL. Once deployed, verify health at:
   ```bash
   curl https://<your-app>.onrender.com/api/health
   ```
6. Seed the Atlas database once from your local machine (pointing `MONGODB_URI` to Atlas) or via Render Shell:
   ```bash
   npm run seed
   ```

### Deploying on Railway
1. In [Railway](https://railway.app), click **New Project → Deploy from GitHub Repo**.
2. Set `MONGODB_URI` and `CORS_ORIGIN` in the **Variables** tab (`PORT` is injected automatically by Railway).
3. Configure the **Healthcheck Path** to `/api/health` under **Settings → Deploy**.
4. Railway automatically exposes your app over **HTTPS**.

---

## Test Credentials (RBAC Demo Accounts)

All three roles are pre-seeded in both MongoDB (`npm run seed`) and the in-memory store (`mem-store.js`), and are available via one-click fill buttons in the Login modal:

| Role | Name | Email | Password | Permissions |
|---|---|---|---|---|
| **Admin** | FABLE Admin | `admin@fable.eg` | `Admin123!` | Full access: booking, feedback, analytics dashboard, booking status updates, and user directory (`GET /api/v1/admin/users`) |
| **Provider** | FABLE Provider | `provider@fable.eg` | `Provider123!` | Analytics dashboard, booking management (`GET/PATCH` bookings), feedback list; blocked (`403`) from user directory |
| **User** | Demo User | `user@fable.eg` | `User123!` | Browse catalog, create bookings, pay 25% deposits, submit feedback; blocked (`403`) from all `/api/v1/admin/*` endpoints |

---

## API Reference (`/api/v1/...`)

All endpoints are served under `/api/v1/...` with backward-compatible `/api/...` aliases. Full OpenAPI 3.0.3 documentation is available in [`docs/OPENAPI.yaml`](docs/OPENAPI.yaml).

### Public & Health Endpoints

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/v1/health` | Public | Service health check (`{ status, service, mode, uptime, timestamp }`). Also at `/api/health`. |
| `GET` | `/api/v1/catalog` | Public | Full marketplace payload: 27 governorates, 6 events, 12 services, 972 providers, and reviews. |
| `GET` | `/api/v1/providers` | Public | Server-side paginated & filtered providers. Query params: `service`, `gov`, `q`, `sort` (`rec`\|`lo`\|`hi`), `page` (default `1`), `limit` (default `12`). Returns `{ items, total, page, pages, limit }`. |
| `GET` | `/api/v1/providers/:id` | Public | Single provider profile by numeric `pid` including its reviews (`404` if not found). |

### Bookings & Deposit Payments

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/api/v1/bookings` | Public | Create a booking with atomic date locking and server-side price/capacity verification. Returns `201` `{ ref, total, deposit, status }` or `409` if a provider is already booked on that date. |
| `GET` | `/api/v1/bookings/:ref` | Public | Look up a booking by reference code (e.g., `FBL-123456`). |
| `POST` | `/api/v1/bookings/:ref/pay` | Public | Record 25% deposit payment (`{ method: "fawry" \| "insta" \| "card" }`). Returns `{ ref, depositPaid, paymentMethod, paymentRef }`. |

### Authentication & Feedback

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/api/v1/auth/signup` | Public | Register a new `user` account (`{ name, email, password }`). Returns `201` `{ name, email, role, token }` (`409` on duplicate email). |
| `POST` | `/api/v1/auth/login` | Public | Authenticate with `{ email, password }`. Returns `200` `{ name, email, role, token }` (`401` on invalid credentials). |
| `GET` | `/api/v1/auth/me` | Bearer | Return the currently authenticated user profile (`{ name, email, role }`). |
| `POST` | `/api/v1/feedback` | Optional Bearer | Submit platform feedback (`{ type: "bug"\|"idea"\|"other", rate: 1-5, msg }`). Links to account if Bearer token is sent. |

### Admin & Provider Analytics (RBAC Protected)

| Method | Endpoint | Allowed Roles | Description |
|---|---|---|---|
| `GET` | `/api/v1/admin/stats` | `admin`, `provider` | Platform KPIs: `{ counts, revenue: { total, depositsPaid }, bookingsByEvent, bookingsByStatus, topProviders }`. |
| `GET` | `/api/v1/admin/bookings` | `admin`, `provider` | List all bookings sorted newest first. |
| `PATCH` | `/api/v1/admin/bookings/:ref/status` | `admin`, `provider` | Update booking status (`{ status: "pending" \| "confirmed" \| "cancelled" }`). |
| `GET` | `/api/v1/admin/feedback` | `admin`, `provider` | List all user feedback submissions (newest first). |
| `GET` | `/api/v1/admin/users` | `admin` only | List registered users (`name`, `email`, `role`, `createdAt` — excludes `salt`, `hash`, `tokens`). |

---

## Project Structure

```text
├── server.js                 # Express app, security middleware, RBAC, versioned REST API
├── models.js                 # Mongoose schemas for all 7 collections
├── mem-store.js              # In-memory fallback store with preloaded catalog & demo accounts
├── catalog.js                # Deterministic catalog generator (27 govs × 12 services × 3 providers)
├── govs.js                   # 27 Egyptian governorates, districts, price factors & map templates
├── seed.js                   # MongoDB seeder (catalog + 3 RBAC demo accounts)
├── scripts/
│   └── export-db.js          # Exports database/fable-db.json snapshot
├── database/
│   └── fable-db.json         # Exported JSON database snapshot
├── public/
│   ├── index.html            # Bilingual FABLE SPA (Catalog, Planner, Checkout, Auth)
│   ├── dashboard.js          # Protected Admin/Provider Analytics Dashboard & SVG charts
│   └── img/                  # FABLE logo & 54 real event/service photographs
├── tests/
│   └── test_capstone.js      # Automated integration & RBAC test suite (node:test)
├── docs/
│   ├── REPORT.md             # Complete 12-section Capstone & University Submission Report
│   └── OPENAPI.yaml          # OpenAPI 3.0.3 API specification
└── .github/workflows/
    └── ci.yml                # GitHub Actions CI pipeline (Node 20, npm ci, npm test)
```

---

## Documentation

- **Full Capstone Report:** [`docs/REPORT.md`](docs/REPORT.md)
- **OpenAPI 3.0.3 Specification:** [`docs/OPENAPI.yaml`](docs/OPENAPI.yaml)
- **CI Pipeline:** [`.github/workflows/ci.yml`](.github/workflows/ci.yml)
"# Fable-website" 
