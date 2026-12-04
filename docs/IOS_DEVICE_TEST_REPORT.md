# PG Finder — iOS Device & Compatibility Test Report

**Application**: PG Finder (`com.pgfinder.app`)  
**Repository**: `https://github.com/anonymouswhite07/PG_Finder`  
**Test Date**: December 4, 2026  
**Report Policy**: Strictly reports directly observed tool outputs, crash logs, build artifacts, and user-verified device runs.

---

## 1. Environment & Device Detection Summary

| Component | Observed State | Evidence / Command |
|---|---|---|
| Host OS | Windows (`win32`) | Local execution environment |
| Connected Physical iPhone | **Detected over USB** (`iPhone OS 27.2 (24B119)`, UDID `00008110-000814D91179A01E`) | `Get-PnpDevice`, `sideloadlydaemon.log`, pulled `.ips` logs |
| Sideloadly Desktop | Installed (`sideloadly.exe`) | Interactive free Apple ID USB sideloading |
| Cloud iOS Build Infrastructure | **Expo EAS (`ios-simulator`)** + **Codemagic (`mac_mini_m2`, `iphoneos18.5`)** | Verified cloud builds |

---

## 2. iOS Build, Crash Diagnosis & Physical Device Matrix

| Stage / Test | Outcome | Observed Evidence |
|---|---|---|
| **iOS JS & Hermes Bytecode Export** | **PASSED** | `npx.cmd expo export --platform ios` (`3,046` modules, `7.07 MB` `.hbc`, `8,622 ms`). |
| **EAS Cloud iOS Simulator Build** | **PASSED (`FINISHED`)** | Build ID `1253540d-9f0b-4920-a5f8-d8dfe91cf5e9` (`635.6s`, `iphonesimulator18.2`). |
| **`xtool` (`v1.24.0` / `v2.0.0-beta.2`) Build** | **INCOMPATIBLE** | Lacks Windows binaries, CocoaPods, Hermes/New Arch, Expo Modules, and non-macOS `actool`/`ibtool` ([`docs/XTOOL_COMPATIBILITY_REPORT.md`](./XTOOL_COMPATIBILITY_REPORT.md)). |
| **Codemagic Build #4 (`Xcode 27.2` / `iphoneos27.2`)** | **LAUNCH CRASH (`SIGTRAP`)** | Installed via Sideloadly, trapped on launch at `___UIApplicationEvaluateRuntimeIssueForNoSceneLifecycleAdoption_block_invoke` (`PGFinder-2026-12-04-131828.ips`) because SDK 27 enforces `UIScene`. |
| **Codemagic Build #6 (`Xcode 16.4` / `iphoneos18.5`)** | **PASSED (`FINISHED`)** | Build ID `6b1271762a25a1c71c7d9479` (`6m 41s`, `arm64`, `sdk=18.5`, `minos=15.1`, `pg-finder-api-uwx6.onrender.com` bundled). |
| **Physical iPhone Launch via Sideloadly** | **PASSED (User Confirmed)** | Repackaged `PGFinder.ipa` (`7,433,151` bytes), signed with free Apple ID via Sideloadly (Developer Mode enabled on iOS 27.2), and confirmed launching & working cleanly on device. |

---

## 3. Distribution Scope Note (Free Development vs Paid Store IPA)

- **What Worked on Physical iPhone**: Free Apple ID development signing via **Sideloadly** on a personal iPhone with **Developer Mode** (`Settings -> Privacy & Security -> Developer Mode`) enabled (7-day profile expiry; APNs remote push entitlement unavailable on free accounts).
- **What Still Requires Apple Developer Membership (\$99/year)**: Ad Hoc / TestFlight / App Store `.ipa` distribution without Developer Mode or 7-day expiry (`eas build --platform ios --profile production` / `preview`).
