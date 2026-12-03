# PG Finder — Technical Architecture, Database Schema & API Contract

## 1. System Architecture

```
+-------------------------------------------------------------------+
|                     React Native (Expo) Mobile App                |
|  Expo Router | NativeWind | Zustand | TanStack Query | RHF + Zod  |
|  +-----------------------+  +----------------------------------+  |
|  | Expo Notifications    |  | Kotlin Native Android Widget     |  |
|  | (8:00 AM IST Quotes)  |  | (QuoteWidgetProvider + Bridge)   |  |
|  +-----------------------+  +----------------------------------+  |
+---------------------------------+---------------------------------+
                                  | HTTPS / JSON / JWT
                                  v
+-------------------------------------------------------------------+
|                       FastAPI Backend (Python)                    |
|  Auth (JWT + Argon2) | RBAC | Rate Limiter | Trust Score Engine   |
+-----------+-----------------------+-----------------------+-------+
            |                       |                       |
            v                       v                       v
+-------------------+   +-------------------+   +-------------------+
|    PostgreSQL     |   |       Redis       |   |   Cloudflare R2   |
|  12 Core Tables   |   | Tokens & Cache    |   |   PG Images       |
+-------------------+   +-------------------+   +-------------------+
                                  |
                                  v
                        +-------------------+
                        | Firebase (FCM)    |
                        | all_users topic   |
                        +-------------------+
```

## 2. Database Schema (12 Normalized Entities)

All primary keys use `UUID`. Timestamps (`created_at`, `updated_at`) are included on all mutable tables.

1. **`users`**: `id (PK, UUID)`, `email (UNIQUE, indexed)`, `password_hash`, `role ('user' | 'owner')`, `is_active`, `created_at`, `updated_at`
2. **`user_profiles`**: `id (PK, UUID)`, `user_id (FK -> users.id, UNIQUE, CASCADE)`, `full_name`, `dob`, `address`, `phone (10-digit)`, `gender`, `occupation ('student' | 'employee')`, `college_name`, `course_degree`, `year_of_study`, `years_of_experience`, `company_name`, `created_at`, `updated_at`
3. **`owner_profiles`**: `id (PK, UUID)`, `user_id (FK -> users.id, UNIQUE, CASCADE)`, `full_name`, `email`, `phone`, `created_at`, `updated_at`
4. **`pg_listings`**: `id (PK, UUID)`, `owner_id (FK -> users.id, CASCADE, indexed)`, `name`, `contact_phone`, `contact_email`, `address`, `city`, `locality`, `latitude`, `longitude`, `rent_min`, `rent_max`, `gender_category ('boys' | 'girls' | 'unisex')`, `room_type ('ac' | 'non_ac' | 'both')`, `food_available (bool)`, `sharing_options (JSON/ARRAY)`, `description`, `trust_score (int)`, `is_published (bool)`, `created_at`, `updated_at`
5. **`pg_images`**: `id (PK, UUID)`, `pg_id (FK -> pg_listings.id, CASCADE, indexed)`, `image_url`, `display_order`, `created_at`
6. **`pg_facilities`**: `id (PK, UUID)`, `pg_id (FK -> pg_listings.id, UNIQUE, CASCADE)`, `washing_machine (bool)`, `wifi (bool)`, `parking (bool)`, `power_backup (bool)`, `cctv (bool)`, `housekeeping (bool)`, `other_facilities (JSON)`
7. **`favourites`**: `id (PK, UUID)`, `user_id (FK -> users.id, CASCADE)`, `pg_id (FK -> pg_listings.id, CASCADE)`, `created_at`, `UNIQUE(user_id, pg_id)`
8. **`daily_quotes`**: `id (PK, UUID)`, `quote_date (UNIQUE, indexed)`, `text`, `author`, `created_at`
9. **`notification_tokens`**: `id (PK, UUID)`, `user_id (FK -> users.id, CASCADE)`, `token (UNIQUE)`, `platform ('android' | 'ios')`, `subscribed_all_users (bool)`, `created_at`, `updated_at`
10. **`notification_logs`**: `id (PK, UUID)`, `pg_id (FK -> pg_listings.id, SET NULL)`, `title`, `body`, `topic`, `status`, `created_at`
11. **`recently_viewed`**: `id (PK, UUID)`, `user_id (FK -> users.id, CASCADE)`, `pg_id (FK -> pg_listings.id, CASCADE)`, `viewed_at`, `UNIQUE(user_id, pg_id)`
12. **`listing_comparisons`**: `id (PK, UUID)`, `user_id (FK -> users.id, CASCADE)`, `pg_ids (JSON)`, `created_at`, `updated_at`

## 3. REST API Contract (`/api/v1`)

### Authentication
- `POST /api/v1/auth/register` — Register User (with Student/Employee conditional fields) or Owner (with initial PG listing). Returns JWT access + refresh tokens and user profile.
- `POST /api/v1/auth/login` — Authenticate with email, password, and role.
- `POST /api/v1/auth/refresh` — Exchange refresh token for new access token.
- `POST /api/v1/auth/logout` — Revoke refresh token.
- `POST /api/v1/auth/forgot-password` — Request password reset token.
- `POST /api/v1/auth/reset-password` — Reset password using reset token.

### User
- `GET /api/v1/users/me` — Get current user profile (role=`user`).
- `PUT /api/v1/users/me` — Update current user profile.

### PG Listings
- `POST /api/v1/pg` — Create PG listing (role=`owner`), compute Trust Score, commit to DB, then trigger FCM `all_users` notification.
- `GET /api/v1/pg` — List/search/filter/paginate PGs (`search`, `city`, `locality`, `lat`, `lng`, `radius_km`, `gender`, `room_type`, `food`, `sharing`, `min_rent`, `max_rent`, `sort_by`, `page`, `limit`).
- `GET /api/v1/pg/{id}` — Get PG details + Trust Score breakdown; records `recently_viewed` if authenticated user.
- `PUT /api/v1/pg/{id}` — Update PG listing (owner + ownership check).
- `DELETE /api/v1/pg/{id}` — Delete PG listing (owner + ownership check).
- `POST /api/v1/pg/{id}/images` — Upload multiple PG images (multipart/form-data) to R2/local storage.
- `GET /api/v1/pg/recently-viewed` — Get user's recently viewed PGs.

### Favourites & Comparison (User Role)
- `POST /api/v1/favourites/{pg_id}` — Add PG to favourites.
- `DELETE /api/v1/favourites/{pg_id}` — Remove PG from favourites.
- `GET /api/v1/favourites` — List user's favourite PGs.
- `POST /api/v1/comparison` — Save comparison selection (2+ PG IDs).
- `GET /api/v1/comparison` — Get full side-by-side comparison details.

### Owner (Owner Role — Strict Privacy)
- `GET /api/v1/owner/dashboard` — Owner's PG listings, Trust Score, daily quote, and aggregate `favourite_count` ONLY.
- `GET /api/v1/owner/favourites/count` — Returns `{ "total_favourites": int, "listings": [{ "pg_id": ..., "pg_name": ..., "favourite_count": int }] }`. Zero user PII.
- `PUT /api/v1/owner/profile` — Update owner profile.

### Notifications & Quotes
- `POST /api/v1/notifications/register-device` — Register FCM/Expo push token.
- `GET /api/v1/notifications` — List recent notification logs.
- `GET /api/v1/quotes/today` — Return today's quote (`Asia/Kolkata` timezone).
