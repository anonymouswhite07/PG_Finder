# PG Finder — Professional Technical & Project Report

## 1. Executive Summary
**PG Finder** is a full-stack Paying Guest (PG) accommodation marketplace built for **Android** and **iOS**, supporting two distinct user roles inside a single unified mobile application:
- **Role A — Normal User (PG Seeker)**: Students and working professionals looking for PG hostels near their location, with advanced filtering, favourites, side-by-side comparison, interactive map discovery, rent budget calculator, and PG Trust Score transparency.
- **Role B — PG Owner**: Hostel owners who register and manage PG listings, upload multiple photographs, monitor listing completeness, and view aggregate favourite counts with strict user-privacy enforcement.

- **Source Repository**: `https://github.com/anonymouswhite07/PG_Finder`
- **Android Deliverable**: Verified release APK built at `mobile/android/app/build/outputs/apk/release/app-release.apk` and tested on Android emulator (`Pixel_9a`).
- **iOS Deliverable (`.ipa`)**: iOS JS/Hermes bundle verified via `npx expo export --platform ios`, with `mobile/app.json` (`com.pgfinder.app`) and `mobile/eas.json` configured for cloud `.ipa` signing via Expo EAS Build (`eas build --platform ios --profile preview`) or local Xcode Archive on macOS. *(Compiling and signing a `.ipa` binary requires macOS + Xcode + an Apple Developer account and cannot be generated natively on Windows.)*

---

## 2. Complete Technology Stack

### 2.1 Mobile Application (`mobile/`)
| Category | Technology & Version | Purpose |
|---|---|---|
| **Core Framework** | React Native `0.76.6` · Expo SDK `52` · TypeScript `5.7` | Cross-platform Android & iOS native compilation |
| **Navigation** | Expo Router `4.0.22` | File-based role routing (`(auth)`, `(user)`, `(owner)`, `pg/`) |
| **State Management** | Zustand `5` + `expo-secure-store` | Encrypted JWT session storage & global UI stores |
| **Server State & HTTP** | TanStack Query `5` + Axios `1.7` | Caching, pull-to-refresh, automatic JWT refresh interceptor |
| **Forms & Validation** | React Hook Form `7` + Zod `3` | Email, 10-digit Indian mobile (`^[6-9]\d{9}$`), password & conditional field rules |
| **UI & Animation** | Custom Orange & White Theme (`#EA580C` / `#FFFFFF`) · `react-native-reanimated` · Lordicon (`lottie-react-native`) | Animated splash screen, 10 offline Lordicon Lottie icons, Dark Mode |
| **Location & Maps** | `expo-location` · `react-native-maps` (`SafePGMap` boundary) | Auto GPS detection, manual area picker, map pins & directions |
| **Notifications & Media** | `expo-notifications` · `expo-image-picker` · `expo-linking` | 8:00 AM IST daily quote local scheduler, push deep links, multi-photo picker |
| **Native Android Widget** | Kotlin (`QuoteWidgetProvider.kt`, `WidgetStorageModule.kt`) + Expo Config Plugin | Native Android home-screen widget displaying daily quote & latest PG |

### 2.2 Backend API (`backend/`)
| Category | Technology | Purpose |
|---|---|---|
| **Web Framework** | Python `3.14` + FastAPI | Typed async/sync REST API with OpenAPI (`/docs`, `/redoc`) |
| **ORM & Migrations** | SQLAlchemy `2.0` + Alembic | 12 normalized tables with UUID primary keys & versioned migrations |
| **Database & Cache** | PostgreSQL (`psycopg` 3) + Redis `5+` | Persistent relational storage + token revocation & rate-limit cache (with local fallback) |
| **Security** | Argon2 (`argon2-cffi`) + PyJWT | Memory-hard password hashing, JWT access/refresh tokens, RBAC |
| **Storage & Push** | Cloudflare R2 (`boto3`) + Firebase Cloud Messaging (`firebase-admin`) | Multi-image cloud storage (local `/uploads` fallback) + `all_users` topic broadcast |

---

## 3. AI Technology & Intelligent Systems

### 3.1 AI-Assisted Engineering Workflow
PG Finder was architected, implemented, tested, and debugged using **Agentic AI Software Engineering (Google DeepMind Antigravity powered by Gemini models)**:
- **Requirements Analysis & Architecture Synthesis**: Automated extraction of functional, privacy, and compliance constraints from `PG_App_Requirements.pdf` into a normalized 12-entity PostgreSQL schema and OpenAPI `/api/v1` contract.
- **Full-Stack Code Generation & Type Safety**: End-to-end generation of strictly typed Pydantic v2 schemas, SQLAlchemy 2.0 models, React Native TypeScript screens, Zod validators, and Kotlin native Android widget modules.
- **AI-Guided Diagnostics & Root-Cause Resolution**:
  - Identified and resolved a `NativeWind` v4 (`react-native-css-interop`) `CssInterop.Pressable` / `NavigationStateContext` runtime crash by migrating to explicit themed components (`SafeScreen`, `TouchableOpacity`).
  - Resolved Hermes ES2024 RegExp `/v` flag incompatibility (`query-string@7.1.3`), Kotlin/Compose Compiler version alignment (`1.9.25`), and Android emulator `/data` corruption (`-wipe-data`).
- **Automated Test Synthesis**: Authored backend `pytest` suites (including strict owner-privacy PII leak tests) and mobile Jest + React Native Testing Library suites.

### 3.2 Intelligent In-App Algorithms
1. **PG Trust Score Engine (`backend/app/services/trust_score.py`)**:
   - Deterministic 0–100 multi-factor completeness model evaluating 6 weighted dimensions: Contact Info (15 pts), Full Address/Locality/City (15 pts), Photographs &ge; 3 (20 pts), Valid Rent Range (15 pts), Facilities & Sharing Details (15 pts), and GPS Coordinates (20 pts).
   - Generates itemized missing-field recommendations and enforces a transparent non-verification disclaimer.
2. **Haversine Geospatial Distance Engine (`backend/app/services/pg_service.py`)**:
   - Computes great-circle distance in kilometers between the user's live/selected coordinates and PG listings for radius filtering and proximity ranking.
3. **Rent Budget Affordability Calculator (`RentBudgetCalculatorModal.tsx`)**:
   - Computes recommended maximum monthly PG rent using a 35%-of-income housing budget rule plus food/living expense projections.
4. **Timezone-Aware Daily Quote Synchronization (`Asia/Kolkata`)**:
   - Deterministic date-ordinal quote engine synced across backend, User/Owner dashboards, 8:00 AM IST local notifications, and the Kotlin Android Home-Screen Widget.

---

## 4. Security, Privacy & Testing Summary
- **Critical Owner Privacy Rule**: `GET /api/v1/owner/favourites/count` and `GET /api/v1/owner/dashboard` execute `SELECT COUNT(*)` queries only and never join or serialize favouriting users' names, emails, or phone numbers.
- **Backend Tests (`pytest -v`)**: **6/6 passed** (auth, student/employee conditional fields, Indian phone check, filters, comparison, Trust Score, daily quotes, and owner PII privacy test).
- **Mobile Checks**: `tsc --noEmit` (**0 errors**), `npm test` (**2/2 suites, 7/7 tests passed**), `expo export --platform android` & `expo export --platform ios` verified.

---

## 5. Building & Delivering the iOS `.ipa`
Because Apple's iOS compiler and signing toolchain (`xcodebuild`) only run on macOS, the project is pre-configured with **`mobile/eas.json`** and **`mobile/app.json`** (`bundleIdentifier: "com.pgfinder.app"`) for one-command cloud `.ipa` generation:

### Option A — Expo EAS Cloud Build (Works from Windows, no Mac required)
```powershell
npm install -g eas-cli
eas login
cd "j:\PG APP\mobile"
eas build --platform ios --profile preview
```
*(Requires an Apple Developer Account for Ad Hoc / TestFlight `.ipa` signing; for an unsigned iOS Simulator build without an Apple Developer account, run `eas build --platform ios --profile ios-simulator`.)*

### Option B — Local macOS Xcode Archive
```bash
cd mobile
npm install
npx expo prebuild --platform ios
open ios/PGFinder.xcworkspace
```
Select **Product -> Archive -> Distribute App (Ad Hoc or TestFlight)** in Xcode to export the signed `.ipa`.

---

## 6. Demo Accounts
| Role | Email | Password |
|---|---|---|
| **Normal User (Student)** | `user.demo@pgfinder.in` | `DemoUser123!` |
| **PG Owner** | `owner.demo@pgfinder.in` | `DemoOwner123!` |
