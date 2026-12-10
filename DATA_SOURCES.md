# FABLE Data Sources & Provenance

This document tracks the origin, licensing, collection method, provenance metadata, and validation rules for all datasets loaded into FABLE (`catalog.js`, `seed.js`, and MongoDB Atlas).

## 1. Active Dataset Mode
- **Real Dataset Files:**
  - `data/providers.real.json` — Service providers across Egypt's 27 governorates and all 12 service categories. Currently contains **20 real OpenStreetMap-sourced providers** (`sourceType: "osm_odbl"`) across `venue`, `decor`, `cakes`, `hair`, and `catering`, plus **23 temporary preliminary benchmark providers** (`sourceType: "preliminary_benchmark"`, `consentOrLicense: "preliminary_demo_fixture_pending_partner_onboarding"`) covering `catering` (Cairo/Alex) and the 7 categories not yet represented in the OSM shortlist (`photo`, `video`, `makeup`, `planner`, `dj`, `entertainment`, `supplies`) so all 12 categories remain browsable pending direct partner onboarding.
  - `data/reviews.real.json` — Customer reviews linked by `pid` with explicit provenance metadata. Currently seeded with 10 **temporary preliminary sample reviews** (`sourceType: "preliminary_sample"`, `consentOrLicense: "preliminary_test_fixture_pending_consented_reviews"`) for UI and `rating`/`reviewCount` testing; these are designed to be replaced later with verified, consented customer reviews.
- **Fallback Behavior:**
  - When `providers` in `data/providers.real.json` is empty (`[]`) **or** `USE_SYNTHETIC_SEED=1` is set in the environment, `catalog.js` and `seed.js` fall back to the deterministic synthetic benchmark generator (`27 governorates × 12 services × 3 tiers = 972 providers`, `2,916 reviews`).
  - Once verified records with complete provenance metadata are added to `data/providers.real.json`, both `seed.js` and in-memory fallback mode validate and load the real dataset automatically.

## 2. Dataset Provenance Log

| Dataset / File | Source / Partner Origin | Collection Method | Verified Date | Record Count | Notes |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `govs.js` (`GOVS`) | CAPMAS / ISO 3166-2:EG / Egyptian administrative divisions | Manual curation of 27 governorates + districts | 2026-12-01 | 27 | Authoritative `governorateKey` & bilingual names |
| `data/candidates-staging.json` | OpenStreetMap (`maps.mail.ru` Overpass API, ODbL 1.0) & geoBoundaries (`EGY ADM1/ADM2`) | Bounded public POI & boundary query (`npm run fetch-candidates`) + ADM2 district enrichment (`npm run shortlist`), PII stripped | 2026-12-10 | 137 | **Unverified staging only** — 134/137 districts resolved (18 OSM `addr:*` + 116 ADM2); missing verified EGP packages & partner consent |
| `data/shortlist-for-approval.json` | Derived from `data/candidates-staging.json` (OSM ODbL 1.0 + geoBoundaries CC BY 3.0 IGO) | Top 20 clearest multi-category/multi-governorate candidates (`npm run shortlist`) | 2026-12-10 | 20 | **Review shortlist** — blank `packages` placeholders ready for manual EGP pricing & partner confirmation |
| `data/providers.real.json` | OpenStreetMap (ODbL 1.0) + geoBoundaries EGY ADM1/ADM2 (20 records) + Preliminary benchmark fixtures (`preliminary_benchmark`, 23 records) | 20 promoted via `scripts/promote-shortlist.js`; 23 preliminary benchmark fixtures added for full 12-service coverage | 2026-12-10 | 43 | 20 real OSM businesses (`venue`, `decor`, `cakes`, `hair`, `catering`) + 23 explicitly labeled `preliminary_benchmark` fixtures (`consentOrLicense: "preliminary_demo_fixture_pending_partner_onboarding"`) covering `catering` (Cairo/Alex), `photo`, `video`, `makeup`, `planner`, `dj`, `entertainment`, and `supplies` pending direct partner onboarding |
| `data/reviews.real.json` | Temporary preliminary test fixtures (`preliminary_sample`) pending consented customer reviews | Initial sample reviews linked to real `pid`s in `data/providers.real.json` for UI & rating aggregation testing | 2026-12-10 | 10 | **Temporary preliminary samples** (`consentOrLicense: "preliminary_test_fixture_pending_consented_reviews"`) — replace with verified, consented post-booking reviews when collected |
| `mem-store.js` / `seed.js` (`Booking`, `Feedback`) | Demo operational test fixtures (`FBL-100001`..`FBL-100004`) | Seeded programmatically by `buildSampleBookings()` & `buildSampleFeedback()` | 2026-12-10 | 4 bookings, 2 feedback | **Demo fixtures only** — linked to the demo provider account (`provider@fable.eg`) across `pending`, `confirmed`, and `completed` statuses so the Provider Orders & Earnings dashboard can be tested end-to-end |
| `public/img/*.jpg` | Unsplash (free-to-use stock photography) | Local asset download | 2026-12-01 | 54 | Category & event showcase photography |
| `public/media/*` | User-provided event media | Uploaded & staged locally | 2026-12-08 | 8 | Hero showcase videos & photos |

## 3. Verifiable Open & Reference Sources vs. Prohibited Scraping

### Legally & Reliably Usable Reference Sources
1. **Egypt Geography & Administrative Divisions:**
   - **CAPMAS & ISO 3166-2:EG:** Official 27 Egyptian governorates (`EG-C`, `EG-GZ`, `EG-ALX`, etc.) and statistical division names.
   - **Humanitarian Data Exchange (HDX — UN OCHA Egypt COD-AB) & geoBoundaries:** Open CAPMAS-derived Admin 0–3 boundaries and standardized P-codes (GeoJSON/Shapefile/CSV).
   - **GeoNames (`EG.zip`):** Populated places and `ADM1`/`ADM2` codes under **CC BY 4.0** (requires attribution to GeoNames).
   - **OpenStreetMap (OSM) Administrative Boundaries:** `boundary=administrative` (`admin_level=2` country, `admin_level=4` governorates, `admin_level=6/7` qism/markaz districts, `admin_level=8` neighborhoods) queried via Overpass API under **ODbL 1.0** (requires OSM attribution and Share-Alike compliance if redistributed).
2. **Event & Creative Categories (OSM Public POI Tags — ODbL 1.0):**
   - `amenity=events_venue`, `amenity=events_centre`, `events_venue=yes` (Venues / halls)
   - `craft=caterer`, `catering=yes` (Catering)
   - `shop=bakery` (Cakes & bakeries)
   - `craft=photographer`, `shop=photo_studio` (Photography & studios)
   - `shop=beauty`, `shop=hairdresser` (Makeup & hair salons)
   - `shop=florist`, `shop=party` (Decor & party supplies)
   - `office=wedding_planner` (Event planners)
   - _Limitation:_ OpenStreetMap provides public names, locations, and public contact/tag metadata under ODbL 1.0, **not** verified EGP package pricing, capacity guarantees, or customer reviews. Pricing and availability must come directly from consenting vendors (`partner_submission`) or verified public price lists (`direct_consent`).
3. **Open Business & Review Data Schemas:**
   - **Schema.org JSON-LD (`LocalBusiness`, `EventVenue`, `Event`, `Offer`, `PostalAddress`, `GeoCoordinates`, `Review`, `AggregateRating`):** Open structured-data vocabulary used as a reference for normalizing business profiles, package offers, locations, and review attributes.

### What Cannot Come From Automated Web Scraping
- **Private social accounts & gated content:** Private Instagram, Facebook, or TikTok pages, DMs, or follower lists.
- **Unverified personal info (PII):** Personal mobile numbers, home addresses, or unconsented customer names.
- **Proprietary directories & review platforms:** Scraping Google Maps listings/reviews, Yelp, or commercial wedding directories whose Terms of Service forbid automated extraction.
- **Unlicensed media:** Scraping vendor portfolio photos or copyrighted images without explicit owner consent or a compatible open license.
- **Unlabeled fabricated records:** Never insert invented business names, placeholder prices, or unattributed fake reviews into `data/providers.real.json` or `data/reviews.real.json`. Any temporary UI/rating test fixtures in `data/reviews.real.json` must be explicitly marked with `sourceType: "preliminary_sample"` and `consentOrLicense: "preliminary_test_fixture_pending_consented_reviews"` until replaced by verified, consented reviews.

## 4. Recording Source Provenance Per Entry

Every entry in `data/providers.real.json` and `data/reviews.real.json` **must** include four provenance fields alongside its catalog fields:

| Field | Required | Description & Examples |
| :--- | :--- | :--- |
| `sourceType` | Yes | Providers: `partner_submission`, `osm_odbl`, `official_registry`, `direct_consent`, or `preliminary_benchmark` (temporary category-coverage fixtures pending partner onboarding).<br>Reviews: `verified_booking_review`, `partner_testimonial_consent`, `direct_consent`, or `preliminary_sample` (temporary UI/rating test fixtures pending consented reviews). |
| `sourceRef` | Yes | Verifiable pointer to the origin record, e.g. `onboarding-form:2026-041`, `https://www.openstreetmap.org/node/123456789`, `preliminary-benchmark:photo-01`, `booking:FBL-100001`, `preliminary-fixture:rev-001`, or registry ID. |
| `collectedAt` | Yes | ISO 8601 date (`YYYY-MM-DD`) when the record was collected and verified. |
| `consentOrLicense` | Yes | Explicit license or consent statement, e.g. `ODbL-1.0 (OpenStreetMap contributors)`, `Signed partner listing consent #2026-041`, `Post-booking review publication consent (FBL-100001)`, `preliminary_demo_fixture_pending_partner_onboarding` for temporary benchmark providers, or `preliminary_test_fixture_pending_consented_reviews` for temporary preliminary reviews. |

Entries missing any required catalog field or provenance field (or containing `REPLACE_WITH_*` placeholders) are flagged by `npm run audit-data` and rejected by `loadRealDataset()` / `seed.js` in `real` mode.

## 5. Staging, Audit & Seeding Workflow
- **Refresh unverified open-data candidates into `data/candidates-staging.json` (OpenStreetMap ODbL 1.0 + geoBoundaries ADM1/ADM2):**
  ```bash
  npm run fetch-candidates
  ```
  Staged candidates are marked `verificationStatus: "unverified_staging"` and `verifiedForLiveSeed: false`, with `packages: []`, `reviews: []`, and `missingForLivePromotion` listing what must be confirmed directly before promoting any record to `data/providers.real.json`.
- **Enrich missing districts using geoBoundaries EGY ADM2 polygons and regenerate the top-20 review shortlist (`data/shortlist-for-approval.json`):**
  ```bash
  npm run shortlist
  ```
- **Audit real dataset files & staged candidates before seeding MongoDB Atlas (reports verified counts & highlights missing fields):**
  ```bash
  npm run audit-data
  ```
- **Require at least 1 verified real provider (useful as a pre-production Atlas check):**
  ```bash
  node scripts/audit-data.js --require-real
  ```
- **Seed MongoDB Atlas with the active dataset (`real` if populated and valid, otherwise `synthetic`):**
  ```bash
  npm run seed
  ```
- **Force synthetic benchmark dataset (e.g., for load/unit testing):**
  ```bash
  USE_SYNTHETIC_SEED=1 npm run seed
  ```
