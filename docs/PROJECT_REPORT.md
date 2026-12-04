# PG Finder — Complete Project Documentation & Report

## 1. Executive Summary
**PG Finder** is a full-stack, cross-platform Paying Guest (PG) accommodation marketplace for **Android** and **iOS**, supporting two distinct roles within a single mobile application:
- **Role A — Normal User (PG Seeker)**: Students and working professionals looking for PG hostels near their location, with advanced filtering, favourites, side-by-side comparison, interactive map view, rent budget calculator, and PG Trust Score transparency.
- **Role B — PG Owner**: Hostel owners who register and manage their PG listings, upload multiple photographs, monitor listing completeness, and view aggregate favourite counts with strict user-privacy protection.

**GitHub Repository**: `https://github.com/anonymouswhite07/PG_Finder`

---

## 2. Technology Stack

### Mobile Application (`mobile/`)
- **Framework**: React Native (`0.76.6`) + Expo SDK `52` + TypeScript (`5.7`)
- **Navigation**: Expo Router (`4.0.22`) with role-separated route groups `(auth)`, `(user)`, `(owner)`, and shared `pg/` routes
- **State & Networking**: Zustand + `expo-secure-store` (JWT persistence), TanStack Query (`@tanstack/react-query`), Axios with automatic JWT refresh interceptor
- **Forms & Validation**: React Hook Form + Zod (`indianPhoneSchema`, password complexity, conditional Student/Employee fields)
- **UI & Animations**: Custom Orange (`#EA580C` / `#F97316`) & White (`#FFFFFF` / `#FFF9F5`) design system with Dark Mode support, `react-native-reanimated` animated splash screen, and **Lordicon** animated Lottie icons (`lottie-react-native` + 10 bundled JSON animations in `mobile/assets/lordicon/`)
- **Device & Maps**: `expo-location`, `react-native-maps` (guarded with `SafePGMap` fallback), `expo-image-picker`, `expo-notifications`, `expo-linking`
- **Native Android Home-Screen Widget**: Kotlin `AppWidgetProvider` (`QuoteWidgetProvider.kt`) + React Native bridge (`WidgetStorageModule.kt`) injected via Expo Config Plugin (`plugins/withAndroidWidget.js`)

### Backend (`backend/`)
- **Framework**: Python `3.14` + FastAPI
- **ORM & Migrations**: SQLAlchemy `2.0` + Alembic (`alembic/versions/3d74862cd034_initial_schema.py`)
- **Database & Cache**: PostgreSQL (with SQLite dev/test fallback) + Redis (with in-memory rate-limit & token-revocation fallback)
- **Security**: Argon2 password hashing (`argon2-cffi`), JWT access & refresh tokens (`PyJWT`), role-based access control (`require_role("user" | "owner")`), rate limiting, upload MIME & 5 MB size validation
- **Storage & Push Notifications**: Cloudflare R2 S3-compatible upload (`boto3`, local `/uploads` dev fallback) + Firebase Cloud Messaging (`firebase-admin` topic `all_users`)

---

## 3. Application Screens & User Flows

### Common & Authentication (`mobile/app/(auth)/` & `mobile/app/index.tsx`)
1. **Animated Splash Screen (`index.tsx`)**: Orange (`#EA580C`) canvas with pulsing radial rings, spring-animated emblem with Lordicon building icon, staggered typography, and progress bar; routes automatically based on hydrated JWT session & role.
2. **Onboarding (`onboarding.tsx`)**: Highlights Location-First Discovery, PG Trust Score, and Compare & Daily Motivation.
3. **Role Selection (`role-select.tsx`)**: Routes to User Registration or Owner Registration.
4. **User Registration (`register-user.tsx`)**: Full name, DOB date picker, email, 10-digit Indian phone, address, gender, occupation (`Studying` -> College/School, Course/Degree, Year of Study; `Employee` -> Company Name, Years of Experience), password.
5. **Owner Registration (`register-owner.tsx`)**: Owner name, PG name, PG contact, email, address/city/locality, GPS pin, rent min/max, gender category (`boys` / `girls` / `unisex`), room type (`ac` / `non_ac` / `both`), sharing options (`1–4`), food & facilities toggles, multi-photo picker.
6. **Login (`login.tsx`)**: Role-scoped login (`User (Seeker)` / `PG Owner`), error handling, links to Forgot/Reset Password.
7. **Forgot & Reset Password (`forgot-password.tsx`, `reset-password.tsx`)**.

### User Role Experience (`mobile/app/(user)/` & `mobile/app/pg/`)
- **Home (`home.tsx`)**: Personalized greeting, automatic GPS location detection, manual Location Picker modal, Rent Budget Calculator modal, search bar, Daily Motivational Quote card (`Asia/Kolkata`), Nearby PGs, Recently Viewed PGs, and `"No PG hostels available in this location."` empty state.
- **All PG / Explore (`explore.tsx`)**: Search, List/Map toggle, Sort & Filter bottom sheet (gender, AC/Non-AC, food, 1–4 sharing, min/max rent, locality), pagination, pull-to-refresh.
- **Favourites (`favourites.tsx`)**: Saved PGs, remove favourite, multi-select comparison bar.
- **Compare (`pg/compare.tsx`)**: Side-by-side comparison table across rent, gender, room type, food, sharing, facilities, Trust Score, and location.
- **PG Details (`pg/[id].tsx`)**: Swipeable multi-photo gallery, Trust Score breakdown, facilities checklist, embedded map + "Open in Maps", share deep link (`pgfinder://pg/{id}`), favourite toggle, compare, and direct call (`tel:`).
- **Profile (`profile.tsx`)**: View/edit personal & educational/employment details, dark mode toggle, logout.

### PG Owner Role Experience (`mobile/app/(owner)/`)
- **Dashboard (`dashboard.tsx`)**: Daily Motivational Quote, total favourite count KPI, owner's PG listings with photo gallery, Trust Score, facilities, and Add/Edit PG navigation.
- **Favourites (`favourites.tsx`)**: Displays **only** aggregate favourite counts (total + per-PG) with explicit privacy protection.
- **Edit / Add PG (`edit-pg.tsx`)**: Create or update PG details, GPS pin, amenities, and multi-photo upload.
- **Profile (`profile.tsx`)**: View/edit owner profile, listed PG count, dark mode toggle, logout.

---

## 4. Mandatory & Creative Features

### A. New PG Push Notifications
- When an owner creates a PG (`POST /api/v1/pg` or owner registration), the backend **commits the PostgreSQL transaction first**, then invokes `send_new_pg_notification()` (`app/services/notification_service.py`) to broadcast to the `all_users` FCM topic (format: `"New PG added: {name} in {locality} - Rs. {min} to Rs. {max}"`) and logs the event in `notification_logs`.
- Tapping a notification navigates directly to `/pg/{pg_id}` via `Notifications.addNotificationResponseReceivedListener` in `app/_layout.tsx`.

### B. Daily Motivational Quote (`Asia/Kolkata`)
- Served by `GET /api/v1/quotes/today` (`app/services/quote_service.py`) and backed offline by `mobile/src/constants/quotes.ts` so the exact same daily quote appears for both Users and Owners even offline.
- Scheduled locally at **8:00 AM** via `expo-notifications` (`scheduleDailyQuoteAt8AMIST()`), deduplicated per IST date in `AsyncStorage`.

### C. Native Android Home-Screen Widget (Kotlin)
- Implemented in Kotlin (`QuoteWidgetProvider.kt`, `WidgetStorageModule.kt`, `WidgetStoragePackage.kt`) and wired via `mobile/plugins/withAndroidWidget.js`.
- Displays today's motivational quote and latest PG on an Orange & White widget card, updates daily (`updatePeriodMillis="86400000"`) and immediately when the app syncs via `syncQuoteToAndroidWidget()`, and opens `MainActivity` when tapped.

### D. Creative Feature: PG Trust Score (0–100)
- Calculated in `app/services/trust_score.py` from 6 weighted completeness dimensions:
  1. Contact info (15 pts)
  2. Address completeness (15 pts)
  3. Photo count — 3+ photos for full points (20 pts)
  4. Valid rent range (15 pts)
  5. Room type, sharing & amenities (15 pts)
  6. GPS coordinates (20 pts)
- Displays exact missing items and explicitly states that the score reflects listing completeness only, not legal or physical verification.

---

## 5. Database Schema (12 Normalized Tables, UUID PKs)
1. `users`
2. `user_profiles`
3. `owner_profiles`
4. `pg_listings`
5. `pg_images`
6. `pg_facilities`
7. `favourites` (`UNIQUE(user_id, pg_id)`)
8. `daily_quotes` (`UNIQUE(quote_date)`)
9. `notification_tokens`
10. `notification_logs`
11. `recently_viewed` (`UNIQUE(user_id, pg_id)`)
12. `listing_comparisons`

---

## 6. REST API Endpoints (`/api/v1`)
- **Health / Root**: `GET /`, `GET /health`, Interactive Swagger UI at `GET /docs`
- **Auth**: `POST /api/v1/auth/register`, `POST /api/v1/auth/login`, `POST /api/v1/auth/refresh`, `POST /api/v1/auth/logout`, `POST /api/v1/auth/forgot-password`, `POST /api/v1/auth/reset-password`
- **User**: `GET /api/v1/users/me`, `PUT /api/v1/users/me`
- **PG Listings**: `POST /api/v1/pg`, `GET /api/v1/pg` (search, filters, Haversine distance, sorting, pagination), `GET /api/v1/pg/{id}`, `PUT /api/v1/pg/{id}`, `DELETE /api/v1/pg/{id}`, `POST /api/v1/pg/{id}/images`, `GET /api/v1/pg/recently-viewed`
- **Favourites & Compare**: `POST /api/v1/favourites/{pg_id}`, `DELETE /api/v1/favourites/{pg_id}`, `GET /api/v1/favourites`, `POST /api/v1/comparison`, `GET /api/v1/comparison`
- **Owner (Privacy-Enforced)**: `GET /api/v1/owner/dashboard`, `GET /api/v1/owner/favourites/count`, `PUT /api/v1/owner/profile`
- **Notifications & Quotes**: `POST /api/v1/notifications/register-device`, `GET /api/v1/notifications`, `GET /api/v1/quotes/today`

---

## 7. Security & Privacy Controls
- **Zero User PII to Owners**: Owner endpoints execute `SELECT COUNT(*)` on `favourites` and never join or serialize `users` or `user_profiles`. Verified by automated privacy tests in `backend/tests/test_pg_favourites_privacy.py`.
- **Argon2 + JWT**: Passwords hashed with Argon2; short-lived access tokens + refresh tokens with `jti` revocation.
- **No Secrets in Client/Repo**: `.gitignore` excludes all `.env`, keystores, Firebase JSONs, and local databases.

---

## 8. Demo Credentials & Test Results
- **Demo User**: `user.demo@pgfinder.in` / `DemoUser123!`
- **Demo Owner**: `owner.demo@pgfinder.in` / `DemoOwner123!`
- **Backend Tests (`pytest -v`)**: 6/6 passed.
- **Mobile TypeScript (`tsc --noEmit`)**: 0 errors.
- **Mobile Jest (`npm test`)**: 2/2 suites, 7/7 tests passed.
- **Android APK**: Built cleanly at `mobile/android/app/build/outputs/apk/release/app-release.apk` and verified on `Pixel_9a` (`emulator-5554`).
