# PG Finder — Paying Guest Accommodation Marketplace

A production-oriented mobile application (React Native + Expo + TypeScript) and REST API backend (Python + FastAPI + PostgreSQL + SQLAlchemy + Alembic + Redis) built for both **PG Seekers (Users)** and **PG Owners**.

---

## 1. Repository Structure

```
j:\PG APP\
├── backend/                 # FastAPI + SQLAlchemy + Alembic + Pytest
│   ├── alembic/             # Database migrations
│   ├── app/
│   │   ├── api/v1/          # Modular REST endpoints (auth, users, pg, favourites, comparison, owner, notifications, quotes)
│   │   ├── core/            # Config, Argon2/JWT security, DB, Redis + rate limiter
│   │   ├── models/          # 12 normalized SQLAlchemy models (UUID PKs)
│   │   ├── schemas/         # Pydantic v2 request/response validation
│   │   ├── services/        # Trust Score, Daily Quotes (Asia/Kolkata), R2 Storage, FCM Notifications
│   │   └── seed.py          # Demo accounts & sample PG listings
│   ├── tests/               # Automated pytest suite
│   ├── .env.example
│   └── requirements.txt
├── mobile/                  # React Native + Expo Router + NativeWind + Zustand + TanStack Query
│   ├── app/
│   │   ├── (auth)/          # Splash, Onboarding, Role Select, Login, User/Owner Register, Forgot/Reset Password
│   │   ├── (user)/          # Home, All PG (Explore + Map), Favourites (+ Compare), Profile
│   │   ├── (owner)/         # Dashboard, Favourites (Count Only), Profile, Edit PG
│   │   └── pg/              # PG Details ([id]) & Side-by-side Compare
│   ├── src/
│   │   ├── components/      # Design system UI + PGCard, TrustScoreCard, FilterSheet, LocationPicker, RentCalculator
│   │   ├── services/        # Axios JWT refresh client, Notifications (8 AM IST), Widget Bridge
│   │   ├── store/           # Zustand + Expo SecureStore
│   │   └── utils/           # Zod validation (email, 10-digit Indian phone, conditional fields)
│   ├── android-widget/      # Kotlin AppWidgetProvider + React Native NativeModule
│   ├── plugins/             # Expo Config Plugin (withAndroidWidget.js)
│   └── __tests__/           # Jest + React Native Testing Library tests
└── docs/
    ├── ARCHITECTURE.md      # System architecture, 12-table DB schema, API contract
    ├── PROJECT_REPORT.md    # Complete end-to-end project documentation & report
    └── TESTING_REPORT.md    # Automated test results & verification summary
```

---

## 2. Demo Accounts (Seeded Automatically)

| Role | Email | Password |
|---|---|---|
| **Normal User (Student)** | `user.demo@pgfinder.in` | `DemoUser123!` |
| **PG Owner** | `owner.demo@pgfinder.in` | `DemoOwner123!` |

---

## 3. Installation & Running Locally

### Backend (FastAPI)
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
alembic upgrade head
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```
- **Swagger API Docs**: `http://localhost:8000/docs` (or `/docs` on your Render deployment)
- **Health / Root**: `GET /` and `GET /health`
- Run backend tests: `pytest -v`

### Mobile (React Native / Expo)
```powershell
cd mobile
npm install
copy .env.example .env
npx expo start
```
- Run TypeScript check: `npm run typecheck`
- Run mobile tests: `npm test`

---

## 4. Building Android APK & iOS IPA

### Android APK (Local Gradle or EAS Build)
```powershell
cd mobile
npx expo prebuild --platform android
cd android
.\gradlew assembleRelease
```
Output APK: `mobile/android/app/build/outputs/apk/release/app-release.apk`
*(Or via cloud: `eas build --platform android --profile preview`)*

### iOS IPA Procedure (Requires macOS + Xcode + Apple Developer Account)
1. Run `npx expo prebuild --platform ios` on macOS (or `eas build --platform ios`).
2. Open `mobile/ios/PGFinder.xcworkspace` in Xcode.
3. Configure Signing & Capabilities with your Apple Developer Team and provisioning profile.
4. Select **Product -> Archive** and distribute via **TestFlight** or **Ad Hoc** export to generate the `.ipa`.

---

## 5. External Credentials Required for Production
See `TECHNICAL_DECISIONS.md` and `backend/.env.example` / `mobile/.env.example`:
- `DATABASE_URL` (PostgreSQL) & `REDIS_URL` (Redis)
- Cloudflare R2 (`R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME`, `R2_PUBLIC_URL`) — *falls back to local `/uploads` in dev*
- Firebase Cloud Messaging (`FIREBASE_CREDENTIALS_PATH` / `FIREBASE_CREDENTIALS_JSON`) — *logs simulated notifications when unconfigured*
- Google Maps API Key (`EXPO_PUBLIC_GOOGLE_MAPS_API_KEY`)
