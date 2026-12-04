# PG Finder — System Architecture Documentation

## 1. High-Level System Architecture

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
|  - Trust Score Engine (Completeness Scoring)                                |
|  - Haversine Distance Calculator                                            |
|  - Daily Quote Service (Asia/Kolkata)                                       |
+-----------+------------------------------+--------------------------+-------+
            |                              |                          |
            v                              v                          v
+-----------------------+    +-------------------------+    +-----------------+
| PostgreSQL / SQLite   |    | Redis (with In-Memory   |    | Object Storage  |
| SQLAlchemy 2 + Alembic|    | Fallback)               |    | - Supabase Stor.|
| 12 Normalized Tables  |    | - JWT jti Revocation    |    | - Cloudflare R2 |
+-----------------------+    | - Password Reset Tokens |    | - /uploads Dev  |
                             | - Sliding Rate Limits   |    +-----------------+
                             +-------------------------+
                                           |
                                           v
                             +-------------------------+
                             | Firebase Cloud Messaging|
                             | Topic: all_users        |
                             +-------------------------+
```

## 2. Mobile Navigation & State Architecture

```
RootLayout (app/_layout.tsx)
 ├── SafeAreaProvider -> QueryClientProvider -> Stack
 ├── index.tsx (Animated Reanimated + Lordicon Splash -> Role Redirect)
 ├── (auth)/
 │    ├── onboarding.tsx
 │    ├── role-select.tsx
 │    ├── login.tsx
 │    ├── register-user.tsx (Student / Employee conditional fields)
 │    ├── register-owner.tsx (Owner + initial PG creation + photos)
 │    ├── forgot-password.tsx
 │    └── reset-password.tsx
 ├── (user)/ [4-Tab Navigator]
 │    ├── home.tsx (GPS + Manual Location + Budget Calc + Daily Quote + Nearby PGs)
 │    ├── explore.tsx (All PGs + Search + Filters + Sort + Pagination + Map Toggle)
 │    ├── favourites.tsx (Saved PGs + Multi-Select Compare)
 │    └── profile.tsx (Edit Profile + Dark Mode + Logout)
 ├── (owner)/ [3-Tab Navigator + Hidden Edit Route]
 │    ├── dashboard.tsx (Daily Quote + Total Favourites KPI + Listings + Trust Score)
 │    ├── favourites.tsx (Aggregate Favourite Counts ONLY — Zero User PII)
 │    ├── profile.tsx (Edit Owner Profile + Dark Mode + Logout)
 │    └── edit-pg.tsx (Create/Update PG + GPS Pin + Multi-Photo Upload)
 └── pg/
      ├── [id].tsx (Photo Gallery + Trust Score + Amenities + SafePGMap + Call/Share)
      └── compare.tsx (Side-by-Side Comparison Matrix)
```

## 3. Database Entity-Relationship Diagram (12 Normalized Tables)

```
users (UUID PK)
 ├── 1:1 ── user_profiles (user_id FK CASCADE, UNIQUE)
 ├── 1:1 ── owner_profiles (user_id FK CASCADE, UNIQUE)
 ├── 1:N ── pg_listings (owner_id FK CASCADE)
 │           ├── 1:N ── pg_images (pg_id FK CASCADE)
 │           ├── 1:1 ── pg_facilities (pg_id FK CASCADE, UNIQUE)
 │           ├── 1:N ── favourites (pg_id FK CASCADE)
 │           ├── 1:N ── recently_viewed (pg_id FK CASCADE)
 │           └── 1:N ── notification_logs (pg_id FK SET NULL)
 ├── 1:N ── favourites (user_id FK CASCADE) [UNIQUE(user_id, pg_id)]
 ├── 1:N ── recently_viewed (user_id FK CASCADE) [UNIQUE(user_id, pg_id)]
 ├── 1:1 ── listing_comparisons (user_id FK CASCADE, UNIQUE)
 └── 1:N ── notification_tokens (user_id FK CASCADE)

daily_quotes (UUID PK, quote_date UNIQUE)
```

## 4. Core Runtime Workflows

### 4.1 Authentication & Token Refresh Flow
1. User/Owner submits credentials + selected `role` to `POST /api/v1/auth/login`.
2. Backend verifies Argon2 hash (`argon2-cffi`) and enforces `user.role == payload.role` (`403` on mismatch).
3. Access token (30m) + Refresh token (7d) issued with unique `jti` claims and stored in `expo-secure-store`.
4. Axios response interceptor transparently exchanges expired access tokens via `POST /api/v1/auth/refresh` and clears session on revocation/failure.
5. `POST /api/v1/auth/logout` stores `revoked:{jti}` in Redis/cache for 7 days.

### 4.2 PG Creation & Notification Flow
1. Owner submits `POST /api/v1/pg` -> backend validates payload & calculates Trust Score (`0–100`).
2. `PGListing`, `PGFacility`, and `PGImage` rows are persisted and **committed** to PostgreSQL/SQLite.
3. **Only after commit**, `send_new_pg_notification()` sends an FCM message to topic `all_users` (when Firebase credentials are present) and records an entry in `notification_logs`.
4. Tapping the push notification triggers `Notifications.addNotificationResponseReceivedListener`, routing directly to `/pg/{pg_id}`.
