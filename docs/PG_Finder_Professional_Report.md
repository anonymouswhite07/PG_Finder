# PG Finder — Paying Guest Accommodation Marketplace
## Final Technical, Build Validation, Security & AI Audit Report

**Project**: PG Finder (Android & iOS Cross-Platform Mobile Application + FastAPI REST Backend)  
**Repository**: `https://github.com/anonymouswhite07/PG_Finder`  
**Bundle / Application ID**: `com.pgfinder.app`  
**EAS Project**: `@white_0807/pg-finder` (`a4cc30dd-379c-4e6b-b2b9-733509e8e60d`)  
**Report Date**: December 4, 2026  

---

## 1. Cover Page

| Field | Details |
|---|---|
| **Application Name** | PG Finder — Paying Guest Accommodation Marketplace |
| **Target Platforms** | Android (Verified Release APK) & iOS (EAS Simulator + Codemagic `iphoneos18.5` Cloud Build, Verified on Physical iPhone) |
| **Mobile Stack** | React Native `0.76.6`, Expo SDK `52.0.25`, TypeScript `5.7.2`, Expo Router `4.0.22` |
| **Backend Stack** | Python `3.14.3`, FastAPI `0.165.0`, SQLAlchemy `2.1.9`, Alembic `1.20.1`, PostgreSQL / SQLite, Redis `8.2.0` |
| **Security Stack** | Argon2id (`argon2-cffi 25.1.0`), PyJWT `2.15.1`, `expo-secure-store 14.0.1`, RBAC, Rate Limiting |
| **Native Extensions** | Kotlin Android Home-Screen Widget (`QuoteWidgetProvider.kt`, `WidgetStorageModule.kt`) |
| **Prepared For** | Client Review, Technical Evaluation, Academic / Project Submission |

---

## 2. Executive Summary

**PG Finder** is a production-oriented, dual-role Paying Guest (PG) hostel discovery and listing marketplace designed for **Android** and **iOS**. A single mobile application serves two strictly isolated user roles — **Normal Users (PG Seekers)** and **PG Owners** — backed by a modular FastAPI REST API and a normalized 12-table relational database.

### Summary of Verified Status
- **Android Build**: Release APK built (`mobile/android/app/build/outputs/apk/release/PG_Finder.apk`, `89,244,884` bytes, SHA256 `FC21E37CACBFEBC2FB8D769D59A5315F158CBD1E82BD8065BADCAC750A92CCC9`), installed and smoke-tested on Android emulator `Pixel_9a`.
- **iOS Build Pipelines**: iOS JavaScript/Hermes bundle export (`npx expo export --platform ios`) passed cleanly (`3,046` modules, `7.07 MB` bytecode). Cloud iOS Simulator build completed on EAS (`1253540d-9f0b-4920-a5f8-d8dfe91cf5e9`), **and** a native `arm64` `iphoneos18.5` physical-device archive (`PGFinder-iphoneos-unsigned.xcarchive.zip`, `44.56 MB`) was built on Codemagic's free `mac_mini_m2` runner (`Build ID: 6b1271762a25a1c71c7d9479`, `Xcode 16.4`).
- **Physical iPhone Verification & Signing Boundary**: Repackaged `PGFinder.ipa` (`7,433,151` bytes, Render backend URL bundled) was signed via **Sideloadly** with a free Apple ID and **confirmed launching & working cleanly on a physical iPhone (`iPhone OS 27.2`)** with Developer Mode enabled (resolving an initial `Xcode 27.2` SDK `UIScene` trap identified via `.ips` crash logs). Generating an App Store / TestFlight / Ad Hoc distribution `.ipa` without Developer Mode or 7-day expiry still requires a paid Apple Developer Program (\$99/year) membership.
- **Automated Verification**: Backend `pytest` passed **6/6** tests (including strict owner-privacy PII leak prevention); Mobile TypeScript check (`tsc --noEmit`) passed with **0 errors**; Mobile Jest (`jest-expo`) passed **7/7** tests across **2/2** suites.

---

## 3. Project Introduction

Finding reliable Paying Guest (PG) accommodation is a recurring challenge for students relocating to universities and working professionals moving to urban IT corridors. Traditional classifieds suffer from incomplete information, inconsistent pricing transparency, and unorganized search filters. Simultaneously, hostel owners need a simple, mobile-first way to publish room options, photos, and amenities without exposing prospective tenants' personal details.

PG Finder addresses both sides of this marketplace in a unified mobile codebase while maintaining role-based separation, strong cryptographic security, and transparent listing completeness scoring.

---

## 4. Problem Statement

Existing PG discovery workflows suffer from five key gaps:
1. **Fragmented Search**: Rent ranges, food inclusion, AC/Non-AC availability, and sharing options (1–4 sharing) are rarely filterable together.
2. **Lack of Transparency**: Listings frequently omit essential details (exact address, GPS pin, contact details, or photos), wasting seekers' time.
3. **Comparison Friction**: Seekers cannot easily compare saved PGs side by side across rent, amenities, and location.
4. **Owner Privacy Risks**: Analytics or favourite-interest views can inadvertently leak seeker phone numbers or emails if not enforced at the API/SQL layer.
5. **Engagement & Retention**: Seekers miss newly listed PGs without real-time push alerts, and owners/seekers benefit from daily engagement hooks such as motivational quotes and home-screen widgets.

---

## 5. Project Objectives

1. Deliver **one cross-platform mobile application** supporting **two roles** (Normal User & PG Owner) with dedicated bottom-tab navigation and role-enforced APIs.
2. Implement **strict backend privacy isolation** so PG owners see only aggregate favourite counts (`SELECT COUNT(*)`), never user names, emails, or phone numbers.
3. Build a **normalized 12-table database** with UUID primary keys, foreign keys, indexes, and Alembic migrations.
4. Implement **mandatory platform features**: post-commit new-PG push notifications, 8:00 AM `Asia/Kolkata` daily motivational quotes (online + offline), a native **Kotlin Android home-screen widget**, and an original **PG Trust Score** feature.
5. Validate Android APK builds, configure a working **EAS iOS Simulator build pipeline** without Apple Developer membership, and audit security, stack versions, and AI usage honestly.

---

## 6. Application Features

### 6.1 Implemented Features (Verified in Source Code)
| Feature | Implementation Status | Source Location |
|---|---|---|
| Animated Splash Screen (Reanimated + Lordicon) | Fully Implemented | `mobile/app/index.tsx` |
| Onboarding & Role Selection | Fully Implemented | `mobile/app/(auth)/onboarding.tsx`, `role-select.tsx` |
| Role-Scoped Login, Signup, Forgot/Reset Password | Fully Implemented (Email delivery partial — see Known Limitations) | `mobile/app/(auth)/*.tsx`, `backend/app/api/v1/auth.py` |
| Conditional Student / Employee Registration | Fully Implemented | `register-user.tsx`, `backend/app/schemas/auth.py` |
| User Home Dashboard (GPS, Quote, Nearby, Recently Viewed) | Fully Implemented | `mobile/app/(user)/home.tsx` |
| Explore / All PG (Search, Filters, Sort, Pagination, Map) | Fully Implemented | `mobile/app/(user)/explore.tsx`, `FilterSheet.tsx` |
| Favourites & Side-by-Side Comparison (2–4 PGs) | Fully Implemented | `favourites.tsx`, `mobile/app/pg/compare.tsx` |
| PG Details Screen (Gallery, Trust Score, Map, Share, Call) | Fully Implemented | `mobile/app/pg/[id].tsx`, `SafeMapCard.tsx` |
| Rent Budget Calculator (35% Rule) | Fully Implemented | `mobile/src/components/pg/RentBudgetCalculatorModal.tsx` |
| Owner Dashboard, Create/Edit PG, Multi-Photo Upload | Fully Implemented | `mobile/app/(owner)/dashboard.tsx`, `edit-pg.tsx` |
| Owner Aggregate Favourites Count (Zero PII) | Fully Implemented & Tested | `backend/app/api/v1/owner.py`, `favourites.tsx` |
| PG Trust Score Engine (0–100 Completeness) | Fully Implemented & Tested | `backend/app/services/trust_score.py`, `TrustScoreCard.tsx` |
| Daily Motivational Quotes (`Asia/Kolkata` + 8 AM Local) | Fully Implemented | `quote_service.py`, `notifications.ts`, `quotes.ts` |
| New-PG Topic Push Notifications (Post-Commit FCM) | Implemented (Simulated log when Firebase creds absent) | `backend/app/services/notification_service.py` |
| Native Kotlin Android Home-Screen Widget | Implemented & Compiled into APK | `mobile/android-widget/*.kt`, `plugins/withAndroidWidget.js` |
| Light (Orange & White) & Dark Mode Themes | Fully Implemented | `mobile/src/constants/theme.ts`, `themeStore.ts` |

### 6.2 Partially Implemented / External-Credential-Dependent Features
- **Live Cloud Push Delivery (FCM)**: Backend integrates `firebase-admin` (`topic="all_users"`), falling back to `notification_logs` (`status="simulated"`) when `FIREBASE_CREDENTIALS_PATH`/`JSON` is unset.
- **Password Reset Email Dispatch**: `POST /api/v1/auth/forgot-password` generates and caches a 15-minute reset token (`pwd_reset:{token}`), but an SMTP/transactional email provider is not wired yet.
- **Interactive Google Map Tiles on Android**: `SafePGMap` safely displays an interactive coordinate/directions fallback card whenever `EXPO_PUBLIC_GOOGLE_MAPS_API_KEY` is still a placeholder.
- **iOS Home-Screen Widget**: Android native Kotlin widget is implemented; iOS WidgetKit extension is **not implemented** (Android-only feature).

---

## 7. User Roles and Workflows

### 7.1 Authentication Workflow
```
[App Launch: index.tsx]
    │ (Hydrate JWT & Role from expo-secure-store)
    ├── No Token ──> Onboarding ──> Role Selection ──┬── Register User (Student/Employee)
    │                                                ├── Register Owner (+ Initial PG)
    │                                                └── Login (Role-Checked)
    ├── role="user"  ──> /(user)/home (4-Tab Navigator)
    └── role="owner" ──> /(owner)/dashboard (3-Tab Navigator)
```

### 7.2 PG Listing & Notification Workflow
```
[Owner: Create/Edit PG] ──> POST /api/v1/pg (Bearer Owner JWT)
    │
    ├── 1. Pydantic Validation (10-digit phone, rent_max >= rent_min)
    ├── 2. Trust Score Engine (0–100 completeness + missing items)
    ├── 3. DB Commit (pg_listings + pg_facilities + pg_images)
    └── 4. Post-Commit FCM Notification (topic: all_users) + notification_logs
              │
              └── User taps notification ──> Deep Link: /pg/{pg_id}
```

---

## 8. System Architecture

```
+-----------------------------------------------------------------------------+
|                        REACT NATIVE / EXPO MOBILE APP                       |
|  Expo Router v4 | TypeScript 5.7 | Zustand 5 + SecureStore | TanStack Q 5  |
|  React Hook Form + Zod | Reanimated 3.16 | Lordicon (Lottie 7.1)           |
|  +----------------------------------+  +----------------------------------+ |
|  | Expo Notifications               |  | Native Android Home-Screen Widget| |
|  | - 8:00 AM IST Daily Quote        |  | - QuoteWidgetProvider.kt         | |
|  | - FCM Tap Deep Link (/pg/[id])   |  | - WidgetStorageModule.kt Bridge  | |
|  +----------------------------------+  +----------------------------------+ |
+--------------------------------------+--------------------------------------+
                                       | HTTPS / REST JSON / JWT Bearer
                                       v
+-----------------------------------------------------------------------------+
|                           FASTAPI BACKEND (PYTHON)                          |
|  FastAPI 0.165 | Pydantic 2.14 | Argon2 | PyJWT | Rate Limiter | RBAC      |
|  - Trust Score Engine   - Haversine Distance   - Daily Quote (Asia/Kolkata) |
+-----------+------------------------------+--------------------------+-------+
            |                              |                          |
            v                              v                          v
+-----------------------+    +-------------------------+    +-----------------+
| PostgreSQL / SQLite   |    | Redis (with In-Memory   |    | Object Storage  |
| SQLAlchemy 2 + Alembic|    | Fallback)               |    | - Supabase Stor.|
| 12 Normalized Tables  |    | - JWT jti Revocation    |    | - Cloudflare R2 |
+-----------------------+    | - Reset Tokens & Limits |    | - /uploads Dev  |
                             +-------------------------+    +-----------------+
                                           |
                                           v
                             +-------------------------+
                             | Firebase Cloud Messaging|
                             | Topic: all_users        |
                             +-------------------------+
```

---

## 9. Frontend Technology Stack (Verified `mobile/package.json`)

| Package | Version | Purpose |
|---|---|---|
| `react` / `react-native` | `18.3.1` / `0.76.6` | Core cross-platform UI runtime |
| `expo` | `~52.0.25` | Managed/Prebuild native workflow & SDK |
| `typescript` | `^5.7.2` | Strict static type checking (`tsc --noEmit`) |
| `expo-router` | `~4.0.16` (`4.0.22` installed) | File-based native stack & tab navigation |
| `zustand` | `^5.0.2` | Auth, theme, location, and comparison state stores |
| `expo-secure-store` | `~14.0.1` | Encrypted Keychain (iOS) / Keystore (Android) JWT persistence |
| `@tanstack/react-query` | `^5.62.7` | Server state caching, refetching, and mutations |
| `axios` | `^1.7.9` | HTTP client with JWT refresh queue interceptor |
| `react-hook-form` + `@hookform/resolvers` | `^7.54.2` / `^3.9.1` | Performant form state management |
| `zod` | `^3.24.1` | Schema validation (Indian phone, passwords, conditional occupation) |
| `react-native-reanimated` | `~3.16.1` | 60fps UI thread animations (animated splash screen) |
| `lottie-react-native` | `7.1.0` | Renders 10 bundled Lordicon Lottie JSON animated icons |
| `lucide-react-native` + `react-native-svg` | `^0.468.0` / `15.8.0` | Supplementary crisp vector UI icons |
| `react-native-maps` | `1.18.0` | Interactive map markers & PG location preview |
| `expo-location` | `~18.0.5` | Foreground GPS coordinates & reverse geocoding |
| `expo-notifications` | `~0.29.11` | Local 8 AM IST quote scheduling & push tap routing |
| `expo-image-picker` | `~16.0.5` | Multi-image gallery selection for PG owners |
| `expo-linking` | `~7.0.4` | Deep link scheme `pgfinder://` |
| `@react-native-async-storage/async-storage` | `2.1.0` | Theme & daily-quote schedule deduplication |
| `@react-native-community/datetimepicker` | `8.2.0` | Native Date of Birth picker |
| `nativewind` + `tailwindcss` | `^4.1.23` / `^3.4.17` | Present in `package.json`; UI migrated to explicit `theme.ts` StyleSheet objects to eliminate `CssInterop.Pressable` navigation context crashes |

---

## 10. Backend Technology Stack (Verified `backend/.venv`)

| Technology | Installed Version | Purpose |
|---|---|---|
| **Python** | `3.14.3` | Runtime environment (`3.12.8` pinned in `render.yaml`) |
| **FastAPI** | `0.165.0` | REST API framework with OpenAPI 3.1 docs |
| **Uvicorn** | `0.55.0` | ASGI server |
| **SQLAlchemy** | `2.1.9` | ORM & database session management |
| **Alembic** | `1.20.1` | Schema migration management (`3d74862cd034_initial_schema.py`) |
| **Psycopg** | `3.3.9` (`psycopg-binary`) | PostgreSQL driver |
| **Pydantic & pydantic-settings** | `2.14.4` / `2.16.4` | Request/response validation & typed env settings |
| **argon2-cffi** | `25.1.0` | Argon2id password hashing |
| **PyJWT** | `2.15.1` | HS256 JWT access & refresh token signing |
| **Redis** | `8.2.0` | Token revocation, reset tokens, sliding-window rate limits (with in-memory fallback) |
| **boto3** | `1.44.18` | Cloudflare R2 S3-compatible image uploads |
| **httpx** | `0.28.1` | Async Supabase Storage upload client & FastAPI TestClient |
| **firebase-admin** | `7.8.0` | FCM topic notifications (`all_users`) |
| **pytest / pytest-asyncio** | `9.2.0` / `1.5.0` | Automated API, privacy, and service tests |

---

## 11. Database Architecture

PG Finder uses **12 normalized tables** with `UUID` primary keys (`sqlalchemy.Uuid(as_uuid=True)`), cascading foreign keys, composite indexes (`ix_pg_listings_city_locality`, `ix_pg_listings_rent_range`), and unique constraints:

```
users ──1:1── user_profiles
  │   ──1:1── owner_profiles
  │   ──1:N── pg_listings ──1:N── pg_images
  │               │       ──1:1── pg_facilities
  │               │       ──1:N── notification_logs
  ├──1:N── favourites (UNIQUE user_id + pg_id)
  ├──1:N── recently_viewed (UNIQUE user_id + pg_id)
  ├──1:1── listing_comparisons (pg_ids JSON)
  └──1:N── notification_tokens

daily_quotes (quote_date UNIQUE, indexed)
```

- **PostgreSQL Readiness**: `render.yaml` provisions a managed PostgreSQL database (`pg-finder-db`, database `finder_db`, user `finder_user`). Local development defaults to SQLite (`sqlite:///./pg_finder_dev.db`) when `DATABASE_URL` is not overridden.

---

## 12. API Architecture

All domain endpoints are mounted under `/api/v1` with OpenAPI UI at `/docs` and `/redoc`, plus root health checks at `GET /` and `GET /health`. Full endpoint specifications are documented in `docs/PG_Finder_API_Documentation.md`.

---

## 13. AI and Intelligent Systems (Accurate Distinction)

To maintain strict engineering transparency, this report separates **development-time AI tooling**, **runtime AI/ML models**, and **deterministic algorithmic intelligence**:

| Category | Component / Feature | Purpose | Implementation & Algorithm | Input -> Output | Source Location | Status |
|---|---|---|---|---|---|---|
| **A. Development-Time AI Tooling** | Antigravity Agentic AI (Gemini) | Architecture synthesis, code generation, crash root-cause debugging, test authoring | Used during engineering only (not shipped inside app runtime) | Requirements PDF -> Source code, tests, docs | Development Workflow | Completed |
| **B. Runtime AI / LLM / ML Models** | **None Currently Integrated** | — | **No runtime LLM API, neural network, or ML inference model is integrated in PG Finder.** | — | — | Not Used (Planned for future NLP/recommendations) |
| **C. Rule-Based Algorithm** | **PG Trust Score Engine** | Quantifies listing completeness transparently without claiming legal verification | Weighted deterministic scoring across 6 criteria (100 pts max) | PG fields, photo count, coords -> `score (0–100)` + `missing_items[]` | `backend/app/services/trust_score.py` | Fully Implemented |
| **C. Mathematical Algorithm** | **Haversine Distance Engine** | Proximity calculation & radius filtering around user location | Spherical Earth great-circle formula ($R = 6371\text{ km}$) | `(user_lat, user_lng, pg_lat, pg_lng)` -> `distance_km` | `backend/app/services/pg_service.py` | Fully Implemented |
| **C. Rule-Based Calculator** | **Rent Budget Calculator** | Helps seekers estimate affordable monthly PG rent | Fixed 35%-of-income housing allocation formula | `(monthly_income, food_budget)` -> `recommendedMaxRent`, `totalLiving` | `mobile/src/components/pg/RentBudgetCalculatorModal.tsx` | Fully Implemented |
| **C. Deterministic Schedule** | **Daily Quote Engine** | Ensures identical daily quote across User, Owner, Notifications & Widget | `date.toordinal() % len(BUILTIN_QUOTES)` in `Asia/Kolkata` | IST Date -> `{ quote_date, text, author }` | `backend/app/services/quote_service.py`, `mobile/src/constants/quotes.ts` | Fully Implemented |

---

## 14. Location and Geospatial Services

- **Foreground GPS**: `expo-location` requests permission on Home dashboard mount; if denied, `locationStore` sets `permissionStatus = "denied"` and users select any area manually via `LocationPickerModal`.
- **Map Display**: `SafePGMap` (`mobile/src/components/pg/SafeMapCard.tsx`) wraps `react-native-maps` in a React Error Boundary and renders an interactive GPS/Open-in-Maps fallback on Android when `EXPO_PUBLIC_GOOGLE_MAPS_API_KEY` is unconfigured, preventing native map crashes. On iOS, Apple Maps renders natively without a Google Maps key.

---

## 15. Notification Architecture

1. **New PG Topic Notification**: `POST /api/v1/pg` commits the DB transaction first, then invokes `send_new_pg_notification()` (`firebase-admin` topic `all_users`), logging `sent`, `simulated`, or `failed` in `notification_logs`.
2. **Daily 8:00 AM IST Motivational Quote**: `scheduleDailyQuoteAt8AMIST()` (`mobile/src/services/notifications.ts`) schedules a daily local notification at 08:00 using `expo-notifications`, deduplicated per IST calendar date in `AsyncStorage`.
3. **iOS Simulator Limitation**: Remote push notifications (APNs) do **not** run on an iOS Simulator without physical device provisioning & APNs keys; local scheduled notifications require device/simulator runtime verification.

---

## 16. Security Architecture

- **Argon2id Hashing**: `PasswordHasher()` from `argon2-cffi`.
- **JWT + Revocation**: Access (30m) and Refresh (7d) HS256 tokens with `jti`; logout blacklists refresh `jti` for 7 days.
- **Role-Based Access Control**: `require_role("user")` and `require_role("owner")` dependencies.
- **Owner Privacy Enforcement**: `GET /api/v1/owner/favourites/count` and `/owner/dashboard` execute `COUNT(*)` only—zero user PII queried or returned.
- **Rate Limiting**: `rate_limit()` guards `/auth/register` (20/min), `/auth/login` (30/min), and `/auth/forgot-password` (10/min).
- *(Detailed findings table available in `docs/PG_Finder_Security_Audit.md`.)*

---

## 17. Testing and Quality Assurance

| Check / Suite | Result | Details |
|---|---|---|
| Backend `pytest -v` | **6 Passed / 0 Failed** | Auth, student/employee validation, Indian phone regex, filters, compare, Trust Score, daily quotes, owner PII isolation |
| Mobile `tsc --noEmit` | **0 Errors** | Full TypeScript strict-mode check |
| Mobile Jest (`npm test`) | **7 Passed / 2 Suites** | `validation.test.ts` (3), `components.test.tsx` (4) |
| iOS JS/Hermes Export | **Passed** | `npx expo export --platform ios` (`7.07 MB`, `3,046` modules) |
| Android Emulator Smoke Test | **Passed** | `PG_Finder.apk` installed & launched on `Pixel_9a` (`PID 6581`, 0 runtime crashes) |
| Physical iPhone Device Test | **PASSED (Sideloadly Free Dev)** | Built on Codemagic `mac_mini_m2` (`Xcode 16.4` / `iphoneos18.5`), signed via Sideloadly (Developer Mode), confirmed launching cleanly on `iPhone OS 27.2`; Store/Ad Hoc `.ipa` still requires paid Apple Developer Program |

---

## 18. Android Build and Deployment

- **Application ID**: `com.pgfinder.app`
- **Verified APK**: `mobile/android/app/build/outputs/apk/release/PG_Finder.apk` (`89,244,884` bytes, SHA256 `FC21E37CACBFEBC2FB8D769D59A5315F158CBD1E82BD8065BADCAC750A92CCC9`)
- **Native Widget**: Kotlin `QuoteWidgetProvider.kt` + `WidgetStorageModule.kt` compiled via `plugins/withAndroidWidget.js` and registered in `AndroidManifest.xml`.
- **Deployment Target**: Render (`render.yaml`) running `uvicorn app.main:app --host 0.0.0.0 --port $PORT` with PostgreSQL `finder_db`.

---

## 19. iOS Builds (EAS Simulator & Codemagic `iphoneos18.5` Cloud Build)

- **`mobile/eas.json`** preserves `development`, `preview`, and `production` profiles while configuring `ios-simulator` (`"distribution": "internal"`, `"ios": { "simulator": true }`).
- **`mobile/app.json`** configures `ios.bundleIdentifier: "com.pgfinder.app"`, `supportsTablet: true`, `NSLocationWhenInUseUsageDescription`, `NSPhotoLibraryUsageDescription`, and `NSCameraUsageDescription`.
- **EAS Cloud Simulator Build**: Linked `@white_0807/pg-finder` (`a4cc30dd-379c-4e6b-b2b9-733509e8e60d`) and completed `eas build --platform ios --profile ios-simulator` (**Status: `FINISHED`**, Duration: `635.6s`, Build ID: `1253540d-9f0b-4920-a5f8-d8dfe91cf5e9`, Logs: `https://expo.dev/accounts/white_0807/projects/pg-finder/builds/1253540d-9f0b-4920-a5f8-d8dfe91cf5e9`).
- **Codemagic Physical-Device (`iphoneos`) Build (`codemagic.yaml`)**: Built `PGFinder` natively on Codemagic's free `mac_mini_m2` tier using `Xcode 16.4` (`iphoneos18.5` SDK, `Build ID: 6b1271762a25a1c71c7d9479`, Duration: `6m 41s`, `** ARCHIVE SUCCEEDED **` -> `PGFinder-iphoneos-unsigned.xcarchive.zip`, `44.56 MB`). During physical-device verification on `iPhone OS 27.2`, pulled `.ips` crash logs pinpointed an iOS 27 SDK `UIScene` trap (`___UIApplicationEvaluateRuntimeIssueForNoSceneLifecycleAdoption_block_invoke`) under `Xcode 27.2`, which was resolved by pinning `Xcode 16.4` (`iphoneos18.5`) and embedding `EXPO_PUBLIC_API_URL`. Repackaged `PGFinder.ipa` (`7,433,151` bytes) was signed with a free Apple ID via **Sideloadly** and **confirmed running smoothly on physical iPhone hardware**. See `docs/CODEMAGIC_IOS_BUILD_REPORT.md` and `docs/IOS_CLOUD_BUILD_REPORT.md`.

---

## 20. iOS Developer Membership Limitation

- **Why a Distributable `.ipa` Cannot Be Built Without Membership**: Apple requires an active **Apple Developer Program membership ($99/year)** to generate Ad Hoc, Development, or App Store provisioning profiles and distribution certificates for installing `.ipa` files onto physical iPhones.
- **Simulator Artifact Distinction**: An `ios-simulator` EAS build produces an **iOS Simulator application archive (`.app` inside `.tar.gz`)** runnable on macOS Xcode iOS Simulator — **it is NOT an `.ipa` and cannot be installed on a physical iPhone**.
- **Personal Team & `xtool` Investigation Note**: If a macOS machine with Xcode and a free Apple Personal Team ID is available, a developer can locally run `npx expo prebuild --platform ios` and deploy to one personal USB-connected iPhone for 7-day-expiring testing (`docs/IOS_FREE_SIGNING_GUIDE.md`). We also audited [`xtool-org/xtool`](https://github.com/xtool-org/xtool) (`v1.24.0` & `v2.0.0-beta.2`) as a potential Windows/Linux cross-platform build/sign option; it is **incompatible** with PG Finder's React Native `0.76.6` / Expo SDK 52 / CocoaPods / Hermes / New Architecture pipeline (`docs/XTOOL_COMPATIBILITY_REPORT.md`).
- **Future Production Readiness**: The `production` profile in `mobile/eas.json` remains intact for immediate App Store / TestFlight `.ipa` builds once an Apple Developer account is linked.

---

## 21. Known Limitations

1. **Free Sideloaded iOS Limitations**: Physical iPhone verification used a free Apple ID via Sideloadly (7-day profile expiry, requires iOS **Developer Mode**, and no APNs remote push entitlement). Store / TestFlight / Ad Hoc distribution still requires a paid Apple Developer Program (\$99/year).
2. **Android-Only Home Widget**: No iOS WidgetKit extension exists; the home-screen widget is Android-only.
3. **External Credentials Optional Fallbacks**: Without Firebase JSON, Cloudflare R2/Supabase Storage keys, or a live Google Maps API key, the app uses local/simulated fallbacks.
4. **Forgot Password Email**: Token generation and verification work end-to-end, but automated email delivery requires connecting an SMTP provider.
5. **Expo Doctor Version Advisories**: `expo-doctor` (`17/18`) flagged minor patch advisories (`react-native@0.76.6` vs `0.76.9`, `@react-native-async-storage/async-storage@2.1.0` vs `1.23.1`), preserved intentionally so the working Android build remains stable.

---

## 22. Future Enhancements

1. **Apple Developer Signing & TestFlight `.ipa`**: Run `eas build --platform ios --profile production` once Apple credentials are available.
2. **iOS WidgetKit Extension**: Add a SwiftUI WidgetKit target mirroring the Kotlin daily quote widget.
3. **LLM-Powered Natural Language PG Search & Compatibility Matching**: Integrate an LLM/embedding service for conversational search (e.g., *"quiet girls PG near Guindy under ₹10k with WiFi"*).
4. **Transactional Email & In-App Chat**: Wire SMTP for password resets and WebSocket chat/booking requests between seekers and owners.
5. **Play Store Release Keystore & Strict CORS**: Replace debug release signing and restrict `CORS_ORIGINS`.

---

## 23. Conclusion

PG Finder delivers a complete, tested, security-audited mobile accommodation marketplace for seekers and PG owners. Android APK generation and emulator verification are complete, backend APIs and owner privacy controls are verified by automated tests, EAS provides a verified iOS Simulator pipeline, and Codemagic `mac_mini_m2` (`Xcode 16.4` / `iphoneos18.5`) enabled verified physical iPhone sideload launch testing without purchasing an Apple Developer membership.

---

## 24. Technical References

- Architecture Documentation: `docs/PG_Finder_Architecture.md`
- REST API Documentation: `docs/PG_Finder_API_Documentation.md`
- Security & Privacy Audit: `docs/PG_Finder_Security_Audit.md`
- Test & QA Report: `docs/PG_Finder_Test_Report.md`
- Build & Artifact Status: `docs/PG_Finder_Build_Status.md`
- `xtool` Compatibility Proof: `docs/XTOOL_COMPATIBILITY_REPORT.md`
- Free Apple ID Signing Guide: `docs/IOS_FREE_SIGNING_GUIDE.md`
- iOS Device Test Report: `docs/IOS_DEVICE_TEST_REPORT.md`
- EAS Cloud iOS Build Report: `docs/IOS_CLOUD_BUILD_REPORT.md`
- Codemagic `iphoneos` Cloud Build Report: `docs/CODEMAGIC_IOS_BUILD_REPORT.md`
- Repository: `https://github.com/anonymouswhite07/PG_Finder`
