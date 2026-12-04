# PG Finder — Security & Privacy Audit Report

## 1. Security Architecture Summary
- **Password Hashing**: Argon2id via `argon2-cffi` (`PasswordHasher` in `backend/app/core/security.py`).
- **Token Security**: Short-lived JWT access tokens (30 min) + refresh tokens (7 days) with `jti` UUIDs and Redis/in-memory revocation on logout (`POST /api/v1/auth/logout`).
- **Mobile Token Storage**: Encrypted device storage via `expo-secure-store` (`useAuthStore` in `mobile/src/store/authStore.ts`).
- **Authorization & RBAC**: Every protected route enforces `require_role("user")` or `require_role("owner")` (`backend/app/api/deps.py`); PG mutation routes validate `pg.owner_id == current_user.id`.
- **Owner Privacy Enforcement**: Verified at database query and schema level in `backend/app/api/v1/owner.py` and tested in `backend/tests/test_pg_favourites_privacy.py`.
- **Upload Validation**: MIME allowlist (`image/jpeg`, `image/png`, `image/webp`), non-empty check, and 5 MB per-file cap (`backend/app/services/storage_service.py`).
- **SQL Injection Protection**: SQLAlchemy ORM parameterized queries throughout; zero raw SQL string interpolation.

## 2. Security Findings Table

| Finding | Severity | Evidence | Recommended Fix | Status |
|---|---|---|---|---|
| **Wildcard CORS Origins in Production Config** | Medium | `CORS_ORIGINS: List[str] = ["*"]` in `backend/app/core/config.py` and `render.yaml` (`CORS_ORIGINS: '["*"]'`). | Restrict `CORS_ORIGINS` to explicit production web/app domains when deploying public web clients. | Open (Config) |
| **Development JWT Secret Fallback in Code** | Medium | `JWT_SECRET_KEY` has a static default string in `backend/app/core/config.py` for local dev convenience. | Require `JWT_SECRET_KEY` via environment variable when `APP_ENV == "production"` (`render.yaml` already uses `generateValue: true`). | Mitigated in Render / Open for Generic Prod |
| **Cleartext Traffic & Backup Enabled in Android Manifest** | Low | `android:usesCleartextTraffic="true"` and `android:allowBackup="true"` in `mobile/android/app/src/main/AndroidManifest.xml` (needed for local `http://10.0.2.2:8001` testing). | Disable `usesCleartextTraffic` and `allowBackup` (or exclude SecureStore) before Play Store release over HTTPS. | Open (Dev Testing) |
| **Debug Keystore Used for Release APK Signing** | Medium | `signingConfig signingConfigs.debug` in `mobile/android/app/build.gradle` release buildType. | Generate a private release upload keystore and store credentials outside Git before Google Play submission. | Open (Pre-Store) |
| **Password Reset Email Delivery Not Wired** | Low | `POST /api/v1/auth/forgot-password` generates and caches `pwd_reset:{token}` in Redis/cache without sending an email (`backend/app/api/v1/auth.py`). | Integrate an SMTP/transactional email provider (e.g., Resend/SendGrid) to email reset tokens to users. | Partial (Backend Token Only) |
| **In-Memory Fallback for Redis Rate Limiting** | Low | `CacheAndRateLimitStore` (`backend/app/core/redis_client.py`) falls back to per-process memory when Redis is unreachable. | Provision managed Redis in production so rate limits & revoked tokens persist across workers/restarts. | Mitigated with Fallback |
| **Owner Privacy Isolation (PII Leak Prevention)** | Info / Verified | `GET /api/v1/owner/favourites/count` executes `func.count(Favourite.id)` only; verified by `test_pg_favourites_privacy.py`. | Continue enforcing aggregate-only schemas on all owner analytics endpoints. | Verified & Passed |
| **SQLAlchemy UUID Lookup Fix in `/auth/refresh`** | Low | `auth.py` previously compared `User.id == user_id` (raw `str`) before `UUID(user_id)` fallback. | Updated `backend/app/api/v1/auth.py` to parse `UUID(str(user_id))` up front with `401` handling. | Fixed & Verified |

## 3. Test Credentials Disclaimer
Demo accounts seeded by `backend/app/seed.py` (`user.demo@pgfinder.in` / `DemoUser123!` and `owner.demo@pgfinder.in` / `DemoOwner123!`) are **TEST ONLY** accounts for evaluation and must be disabled or rotated in live production deployments.
