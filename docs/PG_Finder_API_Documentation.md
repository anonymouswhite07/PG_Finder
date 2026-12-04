# PG Finder — REST API Documentation

Base Prefix: `/api/v1` (Interactive OpenAPI/Swagger UI: `/docs`, ReDoc: `/redoc`)

## 1. Health & Root Endpoints
| Method | Path | Auth | Description |
|---|---|---|---|
| `GET` | `/` | Public | Service status & discovery links (`/docs`, `/health`, `/api/v1`) |
| `GET` | `/health` | Public | Health check for Render/uptime monitors (`{"status": "ok"}`) |

## 2. Authentication (`/api/v1/auth`)
| Method | Path | Auth | Rate Limit | Description |
|---|---|---|---|---|
| `POST` | `/auth/register` | Public | 20/min | Discriminated union for `UserRegisterPayload` (Student/Employee conditional validation) or `OwnerRegisterPayload` (creates owner + initial PG + notification). Returns `201` with JWT pair; `409` on duplicate email. |
| `POST` | `/auth/login` | Public | 30/min | Authenticates `email`, `password`, and `role`. Returns `401` on bad credentials, `403` on role mismatch. |
| `POST` | `/auth/refresh` | Public | — | Validates refresh token (`type == "refresh"`, checks `revoked:{jti}`), parses UUID subject, issues new JWT pair. |
| `POST` | `/auth/logout` | Bearer | — | Revokes refresh token `jti` in Redis/cache for 7 days. |
| `POST` | `/auth/forgot-password` | Public | 10/min | Generates 15-minute reset token in `cache_store` and returns generic non-enumerating response. |
| `POST` | `/auth/reset-password` | Public | — | Validates reset token and updates Argon2 password hash. |

## 3. User Profile (`/api/v1/users`) — `role="user"` Only
| Method | Path | Auth | Description |
|---|---|---|---|
| `GET` | `/users/me` | User JWT | Returns full seeker profile including conditional student/employee attributes. |
| `PUT` | `/users/me` | User JWT | Partial update of user profile with Indian phone validation. |

## 4. PG Listings (`/api/v1/pg`)
| Method | Path | Auth | Description |
|---|---|---|---|
| `POST` | `/pg` | Owner JWT | Creates PG listing, computes Trust Score, commits DB transaction, then triggers FCM `all_users` notification. |
| `GET` | `/pg` | Optional JWT | Search & filter (`search`, `city`, `locality`, `gender`, `room_type`, `food`, `sharing`, `min_rent`, `max_rent`, `lat`, `lng`, `radius_km`, `sort_by`, `page`, `limit`). Returns paginated response with Haversine `distance_km` and `is_favourite`. |
| `GET` | `/pg/recently-viewed` | User JWT | Returns up to 10 most recently viewed PG listings for the authenticated seeker. |
| `GET` | `/pg/{pg_id}` | Optional JWT | Returns full PG details + Trust Score breakdown; updates `recently_viewed` when called by a seeker. |
| `PUT` | `/pg/{pg_id}` | Owner JWT | Updates PG listing (enforces `pg.owner_id == current_user.id`) and recalculates Trust Score. |
| `DELETE` | `/pg/{pg_id}` | Owner JWT | Deletes PG listing (ownership enforced). |
| `POST` | `/pg/{pg_id}/images` | Owner JWT | Multipart multi-image upload (`image/jpeg`, `image/png`, `image/webp`, max 5 MB each) to Supabase Storage -> Cloudflare R2 -> local `/uploads`. |

## 5. Favourites & Comparison (`/api/v1/favourites`, `/api/v1/comparison`) — `role="user"` Only
| Method | Path | Auth | Description |
|---|---|---|---|
| `POST` | `/favourites/{pg_id}` | User JWT | Idempotently adds PG to user's favourites (`201`). |
| `DELETE` | `/favourites/{pg_id}` | User JWT | Removes PG from user's favourites. |
| `GET` | `/favourites` | User JWT | Lists user's saved PGs ordered by newest saved. |
| `POST` | `/comparison` | User JWT | Persists 2–4 PG IDs for side-by-side comparison and returns full serialized items. |
| `GET` | `/comparison` | User JWT | Retrieves user's saved comparison PGs. |

## 6. PG Owner Portal (`/api/v1/owner`) — `role="owner"` Only (Privacy-Enforced)
| Method | Path | Auth | Description |
|---|---|---|---|
| `GET` | `/owner/dashboard` | Owner JWT | Returns owner profile, owner's PG listings, aggregate `total_favourites`, and today's quote. **Zero seeker PII.** |
| `GET` | `/owner/favourites/count` | Owner JWT | Executes `COUNT(Favourite.id)` grouped by `pg_id` for owner's listings. **Never queries or returns user names, emails, or phones.** |
| `PUT` | `/owner/profile` | Owner JWT | Updates owner profile (`full_name`, `email`, `phone`). |

## 7. Notifications & Daily Quotes (`/api/v1/notifications`, `/api/v1/quotes`)
| Method | Path | Auth | Description |
|---|---|---|---|
| `POST` | `/notifications/register-device` | Bearer | Registers device push token (`android` / `ios`) and subscribes to `all_users` FCM topic when Firebase is configured. |
| `GET` | `/notifications` | Bearer | Lists up to 30 most recent `notification_logs`. |
| `GET` | `/quotes/today` | Public | Returns today's motivational quote in `Asia/Kolkata` timezone (`quote_date`, `text`, `author`, `timezone`). |
