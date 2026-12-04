# PG Finder — Codemagic Cloud iOS (`iphoneos`) Build Report

**Project**: PG Finder (`com.pgfinder.app`)  
**Repository**: `https://github.com/anonymouswhite07/PG_Finder`  
**Stack**: React Native `0.76.6`, Expo SDK `52` (`expo@~52.0.25`), TypeScript `5.7.2`, Hermes, New Architecture (`newArchEnabled: true`), CocoaPods (`1.17.0`), FastAPI Backend  
**Report Date**: December 3, 2026  

---

## 1. Codemagic Free-Tier & Signing Investigation Findings

Verified directly against [`https://codemagic.io/pricing/`](https://codemagic.io/pricing/) and [`https://docs.codemagic.io/`](https://docs.codemagic.io/):

- **Free Plan Allowance ("For individuals")**:
  - **500 free Apple Silicon `Mac mini M2` (`mac_mini_m2`) build minutes / month**, refilled on the 1st of every month.
  - **1 parallel build**, **unlimited applications**, **30-day artifact & build history retention**, **$0/month base cost**.
  - **No credit card / paid billing required** to register via GitHub or execute macOS builds within the 500-minute monthly free quota (Codemagic Account `Jonathan S`, Personal Account, billing disabled).
- **Available macOS Machine Configurations**: `mac_mini_m2` (free default), `mac_mini_m4` (pay-as-you-go / paid), `mac_studio_m4_max` (Enterprise/fixed).
- **Apple Signing Requirements (`docs.codemagic.io/yaml-code-signing/signing-ios.md`)**:
  - Codemagic **can** compile & archive physical-device binaries (`-sdk iphoneos archive`) **without signing** when `CODE_SIGN_IDENTITY="" CODE_SIGNING_REQUIRED=NO CODE_SIGNING_ALLOWED=NO` is passed.
  - Generating a **signed, physical-device-installable `.ipa`** (via Automatic App Store Connect API key or Manual `.p12` + `.mobileprovision`) **strictly requires an active Apple Developer Program membership ($99/year)**. Free Apple IDs / Personal Teams do not issue App Store Connect API keys or Cloud Distribution / Ad Hoc provisioning profiles for CI/CD runners.

---

## 2. Workflow Configuration (`codemagic.yaml`)

- **File Location**: Root `codemagic.yaml` (validated cleanly against `https://codemagic.io/codemagic-schema.json`).
- **Workflow ID**: `pg-finder-ios-device` (`PG Finder iOS Device Build (iphoneos)`)
- **Machine & Environment**:
  - `instance_type: mac_mini_m2`
  - `working_directory: mobile`
  - `node: lts` (resolved `v26.14.0` on builder)
  - `xcode: latest` (resolved `Xcode 27.2`, Build `27B52`, SDK `iphoneos27.2`)
  - `cocoapods: default` (`1.17.0`)
- **Pipeline Steps Executed**:
  1. `npm ci` + `npx tsc --noEmit` + `npm test -- --watchAll=false`
  2. `npx expo prebuild --platform ios --no-install`
  3. `cd ios && pod install` + post-install normalization of sub-`15.1` CocoaPods `IPHONEOS_DEPLOYMENT_TARGET` entries (`11.0`, `13.0`, `13.4` in resource/privacy bundle pods -> `15.1` for Xcode 27.2 compatibility)
  4. Dynamic workspace & app scheme inspection (`find` + `xcodebuild -list -project PGFinder.xcodeproj` -> verified `PGFinder.xcworkspace` and scheme `PGFinder`)
  5. Release device archive:
     `xcodebuild -workspace PGFinder.xcworkspace -scheme PGFinder -configuration Release -sdk iphoneos -destination 'generic/platform=iOS' -archivePath .../PGFinder.xcarchive archive` (unsigned unless `CM_PROVISIONING_PROFILE` + `CM_CERTIFICATE` are configured)
  6. Conditional IPA export: skipped transparently with an explicit message when Apple Distribution credentials are absent, packaging `PGFinder-iphoneos-unsigned.xcarchive.zip` + `/tmp/xcodebuild_logs/*.log` instead.

---

## 3. Cloud Build Execution History (Iterative Troubleshooting -> Verified Pass)

| Build # | Build ID | Commit | Status | Duration | Outcome / Finding |
|---|---|---|---|---|---|
| **1** | `6b125ba62a25a1c71c7d8c89` | `8d8bc03` | `failed` | `2m 9s` | `expo prebuild` & `pod install` succeeded; scheme auto-detection from workspace picked Pod scheme `boost` instead of `PGFinder`. Fixed in `a796f90`. |
| **2** | `6b125d2e2a25a1c71c7d8d25` | `a796f90` | `failed` (exit `65`) | `5m 9s` | Detected `PGFinder.xcworkspace` + `PGFinder` scheme; Xcode `27.2` rejected CocoaPods privacy/resource targets (`lottie-react-native-Lottie_React_Native_Privacy`, `RNCAsyncStorage-RNCAsyncStorage_resources`, `react-native-maps-ReactNativeMapsPrivacy`, `lottie-ios-LottiePrivacyInfo`) with `IPHONEOS_DEPLOYMENT_TARGET` `11.0`/`13.0`/`13.4` (`< 15.0`). Fixed in `93f68ce`. |
| **3** | `6b125f4e2a25a1c71c7d8dfc` | `93f68ce` | `finished` | `8m 28s` | **`** ARCHIVE SUCCEEDED **`** for `iphoneos27.2`; workflow-relative artifact glob omitted `.xcarchive.zip` from panel. Fixed in `d06dea0`. |
| **4** | **`6b12622a2a25a1c71c7d8efe`** | **`d06dea0`** | **`finished`** | **`8m 22s`** | **All 10 steps succeeded**; published `PGFinder-iphoneos-unsigned.xcarchive.zip` (`44.12 MB`) & logs (`684.57 KB`). |

---

## 4. Verified Final Build Details (Build #4)

- **Application Dashboard**: `https://codemagic.io/app/6b125b70b9d6f0de15044536/settings`
- **Build ID**: `6b12622a2a25a1c71c7d8efe`
- **Build URL**: `https://codemagic.io/app/6b125b70b9d6f0de15044536/build/6b12622a2a25a1c71c7d8efe`
- **Build Machine**: `Mac mini M2 / 8-Core CPU / 8GB` (`mac_mini_m2`)
- **Toolchain**: `Xcode 27.2 (27B52)`, `SDKROOT = iphoneos27.2`, `Node v26.14.0`, `CocoaPods 1.17.0`, `codemagic-cli-tools 0.73.2`
- **Step Timings**:
  - `Preparing build machine`: `24s`
  - `Fetching app sources`: `4s`
  - `Install npm dependencies`: `29s`
  - `Run TypeScript & Jest validation`: `9s`
  - `Generate iOS native project via Expo Prebuild`: `3s`
  - `Install CocoaPods dependencies`: `42s`
  - `Inspect generated Xcode workspace and schemes`: `5s`
  - `Build Release archive for physical iOS devices (iphoneos)`: `6m 15s`
  - `Publishing`: `5s`
  - `Cleaning up`: `< 1s`

---

## 5. Artifact Location & Verification (`PGFinder.app` inside `.xcarchive`)

### Published Artifacts (Codemagic Authenticated Storage)
1. **`PGFinder-iphoneos-unsigned.xcarchive.zip`** (`44.12 MB`)  
   `https://api.codemagic.io/artifacts/657e7311-7e22-486b-a9c7-f180b85db13c/f40e805f-f391-43b9-9e26-2939221ce7c6/PGFinder-iphoneos-unsigned.xcarchive.zip`
2. **`PG_Finder_4_artifacts.zip`** (`684.57 KB` — Xcode build logs)  
   `https://api.codemagic.io/artifacts/035ca1e2-0ee7-4c4d-8c01-06434996cecb/267cad6c-4698-4329-9366-cc8b5395f808/PG_Finder_4_artifacts.zip`

### `plutil -p` & Bundle Verification From Live Build Log
- **Platform SDK**: `DTPlatformName = "iphoneos"`, `DTSDKName = "iphoneos27.2"` (**true ARM64 physical iOS hardware binary — NOT `iphonesimulator`**)
- **Bundle ID**: `CFBundleIdentifier = "com.pgfinder.app"`
- **Version / Build**: `CFBundleShortVersionString = "1.0.0"`, `CFBundleVersion = "1"`
- **Deployment Target**: `MinimumOSVersion = "15.1"`
- **Bundled Runtime & Native Artifacts**: `PGFinder.app/PGFinder`, `PGFinder.app/main.jsbundle` (Hermes release JS bundle), `PGFinder.app/Frameworks/hermes.framework`, `PGFinder.app/Expo.plist`, and `dSYMs/PGFinder.app.dSYM`.

### Stage-by-Stage Distinction

| Stage | Status | Proof |
|---|---|---|
| 1. Native compilation (`iphoneos`) | **SUCCEEDED** | Compiled React Native `0.76.6`, Hermes, New Architecture, Expo SDK 52 modules & CocoaPods under `Xcode 27.2` / `iphoneos27.2`. |
| 2. Archive generation (`.xcarchive`) | **SUCCEEDED** | `** ARCHIVE SUCCEEDED **` -> `PGFinder-iphoneos-unsigned.xcarchive.zip` (`44.12 MB`). |
| 3. IPA export (`.ipa`) | **SKIPPED / BLOCKED** | Requires Apple Distribution/Ad Hoc Certificate & Provisioning Profile (no paid Apple Developer membership). |
| 4. IPA signing | **NOT PERFORMED** | No Apple Developer credentials stored or fabricated. |
| 5. Physical iPhone installation | **NOT PERFORMED** | Unsigned `.xcarchive` cannot be installed onto a standard physical iPhone without Apple signing. |

---

## 6. Installation Instructions & Remaining Blockers

### Completing Signed Physical-Device `.ipa` Export on Codemagic (Once Credentials Are Added)
1. Enroll in the **Apple Developer Program ($99/year)** (or configure an enterprise/developer team).
2. In Codemagic Team / App settings -> **Environment variables** (secret group), supply base64-encoded:
   - `CM_CERTIFICATE` (`.p12` distribution/ad-hoc certificate)
   - `CM_CERTIFICATE_PASSWORD`
   - `CM_PROVISIONING_PROFILE` (`.mobileprovision` matching `com.pgfinder.app` + registered device UDIDs for Ad Hoc)
   *(Or configure App Store Connect API Key automatic signing in Codemagic UI.)*
3. Trigger workflow `pg-finder-ios-device` in Codemagic: `codemagic.yaml` automatically detects those environment variables, initializes Keychain, signs `PGFinder.xcarchive`, and exports a signed `.ipa` ready for USB/OTA/TestFlight installation on registered iPhones.

### Free Local Signing Option Using the Cloud `.xcarchive` (On macOS)
If you download `PGFinder-iphoneos-unsigned.xcarchive.zip` on a Mac with Xcode installed:
1. Extract `PGFinder.xcarchive`.
2. Re-sign `PGFinder.xcarchive/Products/Applications/PGFinder.app` with a free **Personal Team** certificate and USB-deploy via Xcode **Devices & Simulators** (valid for 7 days on one personal iPhone).

### Remaining Blocker
- **Exact Blocker**: Absent paid **Apple Developer Program ($99/year)** membership required by Apple for Ad Hoc / App Store `.ipa` signing certificates and `.mobileprovision` profiles. All pre-signing cloud build stages (`npm ci`, tests, Expo Prebuild, CocoaPods, `iphoneos` ARM64 Release compilation, and `.xcarchive` packaging) are **100% verified and passing** on Codemagic's free `mac_mini_m2` tier.
