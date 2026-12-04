# PG Finder — Testing & Quality Assurance Report

## 1. Execution Summary
| Suite | Command | Total | Passed | Failed | Skipped | Status |
|---|---|---|---|---|---|---|
| **Backend (`pytest`)** | `.\.venv\Scripts\pytest.exe -v` | 6 | 6 | 0 | 0 | PASSED |
| **Mobile TypeScript** | `npm run typecheck` (`tsc --noEmit`) | 1 check | 1 | 0 | 0 | PASSED (0 errors) |
| **Mobile Jest (`jest-expo`)** | `npm test` | 7 tests (2 suites) | 7 | 0 | 0 | PASSED |
| **iOS JS/Hermes Export** | `npx expo export --platform ios` | 1 bundle | 1 | 0 | 0 | PASSED (`7.07 MB`, 3,046 modules) |
| **Expo Doctor** | `npx expo-doctor` | 18 checks | 17 | 1 | 0 | 17/18 (2 minor version advisories) |
| **Android Emulator Runtime** | `adb install` + `am start` on `Pixel_9a` | Smoke launch | Verified | 0 | 0 | PASSED (PID `6581`, 0 crash logs) |
| **Physical iPhone Testing** | — | — | — | — | — | **NOT TESTED** (No Mac / Apple Developer Membership) |

## 2. Backend Automated Test Details (`backend/tests/`)
1. `tests/test_auth.py::test_user_student_registration_and_login` — Verifies student registration, duplicate email rejection (`409`), role-mismatch rejection (`403`), login, `/users/me`, JWT refresh (`/auth/refresh`), and refresh-token revocation on logout (`/auth/logout` -> `401`). **PASSED**
2. `tests/test_auth.py::test_user_employee_validation_and_phone_check` — Verifies conditional Employee validation (`company_name`, `years_of_experience`) and 10-digit Indian phone validation (`^[6-9]\d{9}$`). **PASSED**
3. `tests/test_auth.py::test_owner_registration_creates_pg_and_notification` — Verifies owner registration creates initial PG listing and records post-commit notification log. **PASSED**
4. `tests/test_pg_favourites_privacy.py::test_pg_filters_favourites_compare_and_owner_privacy` — Verifies PG creation, gender/room-type filters, favourites, 2-PG comparison, RBAC (`403` cross-role access), and **strict owner privacy (zero seeker names/emails/phones in response)**. **PASSED**
5. `tests/test_notifications_quotes_trust.py::test_daily_quote_endpoint` — Verifies `GET /api/v1/quotes/today` returns `Asia/Kolkata` quote. **PASSED**
6. `tests/test_notifications_quotes_trust.py::test_trust_score_completeness_and_disclaimer` — Verifies 0–100 Trust Score calculation, missing-item breakdown, and non-verification disclaimer. **PASSED**

## 3. Mobile Automated Test Details (`mobile/__tests__/`)
- `validation.test.ts` (3 tests): Indian phone number normalization/validation, Student vs Employee conditional Zod schema rules, Owner `rent_max >= rent_min` validation. **PASSED**
- `components.test.tsx` (4 tests): `PGCard` rendering & press callback, `TrustScoreCard` breakdown & disclaimer, `DailyQuoteCard` & `EmptyState` rendering, and Zustand `useCompareStore` selection state. **PASSED**

## 4. Platform Testing Limitations
- **Physical iPhone / iOS Device**: **NOT TESTED** (no physical iOS device or Apple Developer signing membership available).
- **Live Cloud Push Delivery (FCM) & Live Google Maps Tiles**: Tested with local/fallback handlers when external service credentials are not provided.
- **Native Android Home-Screen Widget**: Kotlin source (`QuoteWidgetProvider.kt`, `WidgetStorageModule.kt`) compiled cleanly into the release APK via `withAndroidWidget.js` and `AndroidManifest.xml` receiver; manual home-screen launcher placement verification on device remains recommended.
