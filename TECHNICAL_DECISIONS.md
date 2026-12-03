# PG Finder — Technical Decisions

## 1. Architecture Overview
- **Monorepo Layout**: `backend/` (Python 3.14 / FastAPI) and `mobile/` (React Native / Expo SDK / TypeScript).
- **Strict Role Separation**: A single `users` table stores authentication credentials and `role` (`user` | `owner`), while `user_profiles` and `owner_profiles` store role-specific attributes.
- **Privacy Enforcement at API & DB Layer**: Owner endpoints (`/api/v1/owner/favourites/count`, `/api/v1/owner/dashboard`) execute `SELECT COUNT(*)` on `favourites` and never join or serialize `user_profiles` or `users` rows of favouriting users.

## 2. Backend Stack Decisions
- **FastAPI + SQLAlchemy 2.0 + Alembic**: Typed Pydantic v2 schemas, clean dependency injection for auth/RBAC, and versioned database migrations.
- **PostgreSQL + Local Test/Dev Support**: Production target is PostgreSQL (`psycopg` / `asyncpg`). Automated tests use an isolated SQLite/PostgreSQL test session via SQLAlchemy abstractions (UUIDs stored as portable `UUID` type) so the full test suite runs deterministically in CI and local environments.
- **Argon2 (`argon2-cffi` / `passlib[argon2]`)**: Industry-standard memory-hard password hashing.
- **JWT (`PyJWT`)**: Short-lived access tokens (15–30 min) + refresh tokens (7 days) with Redis-backed revocation/allowlist and graceful in-memory fallback when Redis is offline.
- **Cloudflare R2**: S3-compatible object storage via `boto3` for PG photographs, with MIME/size validation (`image/jpeg`, `image/png`, `image/webp`, max 5 MB) and a local `/uploads` fallback when R2 credentials are not configured.
- **Firebase Cloud Messaging (`firebase-admin`)**: Sends topic-based (`all_users`) push notifications *only after* the PostgreSQL transaction commits a newly created PG listing. Falls back to structured notification log recording when FCM service account credentials are not configured.

## 3. Mobile Stack Decisions
- **Expo Router (File-based Routing)**: Separate route groups `(auth)`, `(user)`, `(owner)`, and shared `pg/[id]` + `pg/compare` routes.
- **NativeWind + Custom Design System**: Tailwind utility classes with a cohesive light/dark theme token set (`themeStore`) and reusable UI primitives (`Button`, `Card`, `Input`, `Badge`, `Skeleton`, `EmptyState`).
- **State & Data Fetching**:
  - `Zustand` + `expo-secure-store` for auth tokens, user role, theme, location, and comparison selection.
  - `TanStack Query` for server state, caching, pagination, and pull-to-refresh.
  - `React Hook Form` + `Zod` for strict client-side validation (email, 10-digit Indian phone `^[6-9]\d{9}$`, password strength, conditional Student/Employee fields).
- **Daily Motivational Quotes (Asia/Kolkata)**:
  - Deterministic date-seeded built-in quote collection (works 100% offline) synchronized with `GET /api/v1/quotes/today`.
  - Scheduled local notification at 08:00 AM `Asia/Kolkata` via `expo-notifications`, deduplicated by date key in `AsyncStorage`/`SecureStore`.
- **Native Android Home-Screen Widget**:
  - Implemented in **Kotlin** (`QuoteWidgetProvider.kt` + `WidgetStorageModule.kt`) and wired into the Expo Android project via a custom Expo Config Plugin (`mobile/plugins/withAndroidWidget.js`) so `npx expo prebuild` generates a ready-to-build native Android project with zero manual edits.

## 4. Creative Feature: PG Trust Score
- Calculates a 0–100 completeness score from 6 weighted dimensions:
  1. Contact information (15 pts)
  2. Address completeness (15 pts)
  3. Photograph availability (20 pts — full points for >= 3 photos)
  4. Rent information (15 pts — valid min/max range)
  5. Facilities information (15 pts — room type, food, sharing, amenities)
  6. Location coordinates (20 pts — valid latitude & longitude)
- Explicitly states what is missing and displays a clear disclaimer that completeness is not legal or physical verification.

## 5. External Credentials Required for Full Production
1. `DATABASE_URL` (PostgreSQL connection string)
2. `REDIS_URL` (Redis connection string)
3. `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME`, `R2_PUBLIC_URL` (Cloudflare R2)
4. `FIREBASE_CREDENTIALS_PATH` or `FIREBASE_CREDENTIALS_JSON` (Firebase Admin SDK for FCM)
5. `EXPO_PUBLIC_GOOGLE_MAPS_API_KEY` (Google Maps SDK for Android/iOS & Geocoding)
