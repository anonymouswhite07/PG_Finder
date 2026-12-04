# PG Finder — iOS Device & Compatibility Test Report

**Application**: PG Finder (`com.pgfinder.app`)  
**Repository**: `https://github.com/anonymouswhite07/PG_Finder`  
**Test Date**: December 3, 2026  
**Report Policy**: Strictly reports only directly executed checks and observed outputs. No unexecuted runtime tests are claimed as passing.

---

## 1. Environment & Device Detection Summary

| Component | Observed State | Evidence / Command |
|---|---|---|
| Host OS | Windows (`win32`) | Local execution environment |
| Connected Physical iPhone | **Detected over USB** (`Apple iPhone` WPD, `Apple Mobile Device USB Device`) | `Get-PnpDevice -PresentOnly` |
| WSL (Windows Subsystem for Linux) | **Not Installed** | `wsl --status` |
| `xtool` CLI | **Not Installed** (no Windows binary exists upstream) | `Get-Command xtool` |
| Native `mobile/ios/` Directory | **Absent** (Windows cannot run `expo prebuild --platform ios`) | `npx.cmd expo prebuild --platform ios --no-install` |

---

## 2. iOS Build & Compatibility Test Matrix

| Test / Pipeline Step | Outcome | Observed Evidence |
|---|---|---|
| **iOS JS & Hermes Bytecode Export** | **PASSED** | `npx.cmd expo export --platform ios` compiled `3,046` modules into `7.07 MB` `.hbc` bundle with `22` assets in `8,622 ms` (`0` unresolved imports). |
| **EAS Cloud iOS Simulator Build** | **PASSED (`FINISHED`)** | Build ID `1253540d-9f0b-4920-a5f8-d8dfe91cf5e9` (`635.6s`) produced simulator `.tar.gz` archive (`https://expo.dev/artifacts/eas/72177D2keoiYwtgCJHZerZDxzPPM43SnM3oMmvd07NI.tar.gz`). |
| **`expo prebuild --platform ios` on Windows** | **BLOCKED (Host OS)** | Exited with `Skipping generating the iOS native project files. Run npx expo prebuild again from macOS or Linux to generate the iOS project.` |
| **`xtool` (`v1.24.0` / `v2.0.0-beta.2`) PG Finder Build** | **INCOMPATIBLE** | Upstream lacks native Windows support, CocoaPods integration, Hermes/New Arch compilation, Expo Modules build pipeline, and non-macOS `actool`/`ibtool` (confirmed in `xtool-org/xtool` issues `#28`, `#364`, PR `#411`, PR `#449`). |
| **Physical iPhone Installation via `xtool`** | **NOT EXECUTED (Blocked at Build Stage)** | Although a physical iPhone is physically connected over USB on Windows, `xtool` cannot produce the PG Finder iOS `.app`/`.ipa` binary to install. |

---

## 3. Physical iPhone Functional Test Checklist Status

Because an installable signed iOS device binary (`.app`/`.ipa`) cannot be generated on this Windows host without macOS/Xcode or a paid Apple Developer Program membership, **on-device physical iPhone functional tests were NOT executed**:

| Feature Area | Physical iPhone Status | Android Emulator / Unit Test Status |
|---|---|---|
| App Launch & Splash Animation | **NOT TESTED ON IPHONE** | **PASSED** on Android `Pixel_9a` (`PG_Finder.apk`, `PID 6581`) |
| Role Auth (Login / Register / Logout) | **NOT TESTED ON IPHONE** | **PASSED** in backend `pytest` (`6/6`) |
| API Connectivity (Render FastAPI) | **NOT TESTED ON IPHONE** | Verified configured via `EXPO_PUBLIC_API_URL` |
| PG Listings, Filters & Trust Score | **NOT TESTED ON IPHONE** | **PASSED** in backend `pytest` & Jest (`7/7`) |
| Map Rendering (`react-native-maps` / Apple Maps) | **NOT TESTED ON IPHONE** | Error-boundary fallback verified in `SafeMapCard.tsx` |
| Profile, Theme & Role Tab Navigation | **NOT TESTED ON IPHONE** | TypeScript strict check **PASSED** (`0` errors) |

---

## 4. Next Steps Required to Complete Physical iPhone Verification

To turn the `NOT TESTED ON IPHONE` items above into verified device results without paying for an Apple Developer membership:
1. Check out the repository on a **macOS** machine with **Xcode**.
2. Run `npx expo prebuild --platform ios` and `npx expo run:ios --device` using a free **Personal Team** Apple ID (per [`docs/IOS_FREE_SIGNING_GUIDE.md`](./IOS_FREE_SIGNING_GUIDE.md)).
3. Execute and record live results for Launch, Auth, API, PG Listings, Apple Maps, Profile, and Role Navigation in an updated test run of this report.
