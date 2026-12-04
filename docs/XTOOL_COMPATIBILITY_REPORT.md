# PG Finder — xtool Compatibility Report

**Project**: PG Finder (`com.pgfinder.app`)  
**Stack Under Evaluation**: React Native `0.76.6`, Expo SDK `52.0.25` (`newArchEnabled: true`, Hermes enabled), Expo Router `4.0.22`, TypeScript `5.7.2`, FastAPI Backend  
**Tool Investigated**: [`xtool-org/xtool`](https://github.com/xtool-org/xtool)  
**Assessment Date**: December 3, 2026  
**Overall Verdict**: **INCOMPATIBLE** for building PG Finder from source into an iOS `.app`/`.ipa` (both `v1.24.0` stable and `v2.0.0-beta.2` prerelease); **PARTIAL** only if used on Linux/WSL/macOS strictly as a free-Apple-ID signer/installer (`xtool install`) for an already-compiled `.app`/`.ipa`.

---

## 1. Executive Summary

We audited `https://github.com/xtool-org/xtool` across its latest stable release (`v1.24.0`), its `v2.0.0-beta.2` prerelease (`PR #449`), its Swift source implementation (`Sources/XcodePIFConversion`, `Sources/XToolSupport`, `Sources/XKit`), and its open React Native / Expo issues (`#28`, `#364`, `#411`). We also audited PG Finder's native iOS configuration on the current Windows development host.

**Conclusion**: `xtool` **cannot** currently build, compile, link, or package PG Finder's Expo SDK 52 / React Native `0.76.6` iOS application. Even in `xtool 2.0.0-beta.2`, Xcode project (`.xcodeproj` / `.xcworkspace`) support does **not** translate into Expo/React Native/CocoaPods build compatibility, and no native Windows executable exists. Attempting to force compatibility by rewriting PG Finder in Swift or stripping Hermes, the New Architecture, and Expo native modules would break the verified cross-platform codebase and was intentionally rejected.

Consequently, **Phase 6 (Fallback)** applies: the verified **EAS iOS Simulator** pipeline (`mobile/eas.json`) and verified **Android Release APK** (`PG_Finder.apk`) are preserved intact.

---

## 2. Phase 1 — Upstream `xtool` Audit Findings

### 2.1 Releases & Supported Host Platforms

| Version | Release Tag | Status | Supported Host Platforms | Release Binaries |
|---|---|---|---|---|
| **Stable** | `v1.24.0` (2026-10-26) | Production | Linux, macOS, Windows **via WSL only** | `xtool-x86_64.AppImage`, `xtool-aarch64.AppImage`, `xtool.app.zip` |
| **2.0 Beta** | `v2.0.0-beta.2` (2026-11-25, `PR #449`) | Prerelease Beta | Linux, macOS, Windows **via WSL only** | `xtool-x86_64.AppImage`, `xtool-aarch64.AppImage`, `xtool.app.zip` |

- **No native Windows binary** (`xtool.exe`) exists. Per `Documentation/xtool.docc/Installation-Linux.md`, Windows users must install **WSL**, Swift `6.4` for Linux, `usbmuxd`, USB passthrough (`usbipd` or iTunes Windows socket relay), and supply an Apple-downloaded **`Xcode.xip`** (`Xcode 27.1`) to extract the Darwin iOS SDK.

### 2.2 Build Engine Comparison (`1.x` vs `2.0.0-beta.2`)

| Capability | `xtool v1.24.0` (Stable) | `xtool v2.0.0-beta.2` (`PR #449`) | Evidence Source |
|---|---|---|---|
| SwiftPM (`Package.swift`) iOS builds | Yes | Yes | `README.md`, `SwiftPMBuildDescriber.swift` |
| `.xcodeproj` / `.xcworkspace` parsing | No | Yes (via `SwiftBuild` / `XcodePIFConversion`) | `PR #449`, `XcodeBuildDescriber.swift` |
| `.xcconfig` & `PBXShellScriptBuildPhase` PIF mapping | No | Mapped into PIF (`baseConfiguration`, shell scripts) | `XcodePIFProjectBuilder+Targets.swift` |
| Asset Catalog (`actool`) on Linux/WSL | No | **Not supported** on Linux/WSL | `PR #449` changelog, `EmulatedTools+Live.swift` |
| Storyboards (`ibtool`) on Linux/WSL | No | **Not supported** on Linux/WSL | `PR #449` changelog, `EmulatedTools+Live.swift` |
| CocoaPods (`pod install` / Ruby podspec integration) | No | **Not integrated** | Issues `#28`, `#364`, PR `#411` |
| React Native (`0.76+` / Hermes / New Arch) | No | **Not supported** | Issues `#28`, `#364`, unmerged Draft PR `#411` |
| Expo SDK 52 & Expo Modules Core | No | **Not supported** | Issue `#364`, Draft PR `#411` |
| Free Apple ID Auth + 2FA + Provisioning + IPA Install | Yes (via private GrandSlam/Anisette APIs) | Yes (via `AuthMode.password`, `AutoSigner`, `IntegratedInstaller`) | `AuthCommand.swift`, `AutoSigner.swift`, `InstallCommand.swift` |

### 2.3 Primary-Source Evidence on React Native & Expo in `xtool`

1. **Issue `#364`** (*"[Feature Request] Explore feasibility for building Expo / React Native iOS apps on Linux"*, opened 2026-10-17, **Open**, 0 comments): Explicitly confirms that building Expo / React Native iOS apps via `xtool` is an unimplemented feature request, citing mixed C++/Objective-C/Swift targets (Hermes, React Common, Folly/glog, TurboModules) and CocoaPods `.xcworkspace` workflows.
2. **Issue `#28`** (*"Build Compose Multiplatform / Flutter / React Native apps"*, **Open**): Maintainer `kabiroberai` explicitly confirmed that `xtool` can re-sign compatible app bundles but does not build React Native / Flutter / KMP out of the box without adapting their native build systems.
3. **Draft PR `#411`** (*"Add experimental React Native iOS example for Linux"*, **Open / Unmerged**, `mergeable_state: unstable`):
   - Built an external Python/Clang script adapter (`scripts/build-native.py`) outside `xtool dev build`, using **xtool solely for final `xtool install` signing/USB deployment**.
   - Even with custom dependency patches (`fmt`, `react-native`), the PR explicitly states:
     > *"This is a separate example adapter, not integration into `xtool dev build`. Scope remains experimental: **Hermes, the New Architecture, Expo modules, arbitrary pods/build phases/resources, Swift pods, simulator builds and Fast Refresh remain future work.**"*
   - It had to downgrade to legacy Paper architecture + system JavaScriptCore (no Hermes, no Fabric/TurboModules, no Expo modules).

---

## 3. Phase 2 — PG Finder iOS Surface & Local Host Audit

### 3.1 Host Environment Verification (Windows)

| Check | Command | Observed Output |
|---|---|---|
| `xtool` CLI installed | `Get-Command xtool` | Not found (`None`) |
| WSL availability | `wsl --status` | `The Windows Subsystem for Linux is not installed.` |
| Physical iPhone over USB | `Get-PnpDevice -PresentOnly` | `OK WPD Apple iPhone`, `OK USBDevice Apple Mobile Device USB Device`, `Apple Mobile Device USB Composite Device` |
| `mobile/ios/` directory | `Test-Path "j:\PG APP\mobile\ios"` | `False` (never generated locally) |
| Expo iOS prebuild on Windows | `npx.cmd expo prebuild --platform ios --no-install` | `Skipping generating the iOS native project files. Run npx expo prebuild again from macOS or Linux to generate the iOS project. CommandError: At least one platform must be enabled when syncing` |

### 3.2 PG Finder iOS Dependency Surface

Verified directly against `mobile/app.json`, `mobile/package.json`, `npx.cmd expo-modules-autolinking resolve --platform ios --json`, `npx.cmd @react-native-community/cli config --platform ios`, and `node_modules/**/*.podspec`:

- **App Identity**: `name: "PG Finder"`, `ios.bundleIdentifier: "com.pgfinder.app"`, `supportsTablet: true`.
- **Architecture & JS Engine**: `"newArchEnabled": true` (React Native New Architecture: Fabric + TurboModules + ReactCodegen) and Hermes (`hermes-engine.podspec`: iOS deployment target `>= 15.1`, `CLANG_CXX_LANGUAGE_STANDARD = c++20`).
- **Expo Plugins (`app.json`)**: `expo-router`, `expo-secure-store`, `expo-location`, `expo-notifications`, `./plugins/withAndroidWidget`, `expo-asset`, `expo-font`.
- **Expo Autolinked iOS Pods (`7` direct modules + core dependencies)**: `ExpoAsset`, `EXImageLoader`, `ExpoImagePicker`, `ExpoLinking`, `EXNotifications`, `ExpoHead` (`expo-router`), `ExpoSystemUI`, plus `ExpoModulesCore`, `EXApplication`, `EXConstants`, `ExpoFont`, `ExpoLocation`, `ExpoSecureStore`, `ExpoFileSystem`, `ExpoKeepAwake`, `Expo`.
- **React Native Autolinked iOS Pods (`9` libraries, `90` total `.podspec` files in `node_modules`)**:
  - `@react-native-async-storage/async-storage` (`RNCAsyncStorage.podspec`)
  - `@react-native-community/datetimepicker` (`RNDateTimePicker.podspec`)
  - `expo` (`Expo.podspec`)
  - `lottie-react-native` (`lottie-react-native.podspec` — Swift pod used by PG Finder's animated splash & icons)
  - `react-native-maps` (`react-native-maps.podspec` — native Apple Maps MKMapView / ObjC bridge)
  - `react-native-reanimated` (`RNReanimated.podspec` — C++20 / ObjC++ animation runtime)
  - `react-native-safe-area-context` (`react-native-safe-area-context.podspec`)
  - `react-native-screens` (`RNScreens.podspec`)
  - `react-native-svg` (`RNSVG.podspec`)
- **iOS Permissions (`ios.infoPlist`)**:
  - `NSLocationWhenInUseUsageDescription`
  - `NSPhotoLibraryUsageDescription`
  - `NSCameraUsageDescription`

---

## 4. Phase 3 — Step-by-Step Compatibility Proof Matrix

Evaluating the 7 required build stages against `xtool` (`v1.24.0` and `v2.0.0-beta.2`) for PG Finder:

| # | Build Stage | Required by PG Finder | Supported by `xtool`? | Technical Blocker |
|---|---|---|---|---|
| **0** | Host & Native iOS Prebuild (`mobile/ios/`) | Windows 11 host without WSL or macOS | **FAIL** | `xtool` requires macOS or Linux/WSL (`WSL` is not installed); `expo prebuild --platform ios` itself exits on Windows requiring macOS or Linux. |
| **1** | Load `PGFinder.xcodeproj` / `PGFinder.xcworkspace` | Expo generates `PGFinder.xcworkspace` containing `PGFinder.xcodeproj` + `Pods/Pods.xcodeproj` | **PARTIAL (`2.0 beta` only)** | `xtool v1.24.0` cannot load `.xcodeproj`/`.xcworkspace`. `v2.0.0-beta.2` parses workspaces via `XcodePIFBuilder`, but assumes `Pods` already exist on disk (`pod install` has no Windows/Linux runner inside Expo). |
| **2** | Resolve React Native native dependencies | 9 RN native modules + React-Core + Folly + glog + RCTFabric + TurboModules | **FAIL** | No ReactCodegen/RN dependency resolver in `xtool dev build`; even experimental unmerged PR `#411` explicitly excluded New Architecture & C++20 Reanimated/Swift pods. |
| **3** | Resolve CocoaPods dependencies | Ruby `cocoapods` (`Podfile`, `Podfile.lock`, `Target Support Files/*.xcconfig`, 90 podspecs) | **FAIL** | `xtool` does not invoke or replace CocoaPods on non-macOS hosts; React Native / Expo autolinking Ruby scripts (`use_expo_modules!`, `use_react_native!`) expect Apple/macOS `xcodebuild`/CocoaPods conventions. |
| **4** | Compile Hermes (`hermes-engine`) | `hermesEnabled=true`, C++20, prebuilt `hermes.xcframework` or source build (`cmake` + `xcframework` slicing) | **FAIL** | Explicitly listed as unsupported future work in PR `#411` (*"Hermes, the New Architecture, Expo modules... remain future work"*). |
| **5** | Compile Expo Modules | Swift + ObjC++ pods (`ExpoModulesCore`, `ExpoLocation`, `ExpoSecureStore`, `ExpoImagePicker`, `ExpoHead`, etc.) | **FAIL** | Expo Modules Core (`ExpoModulesProvider.swift`) requires CocoaPods script phases + autolinking generation; unsupported in `xtool`. |
| **6** | Link Application + Compile Assets/Storyboards | Link Swift/ObjC/C++20 static/dynamic frameworks + compile `Images.xcassets` (`actool`) + `SplashScreen.storyboard` (`ibtool`) + Metro JS bundle phase | **FAIL** | `actool` and `ibtool` are explicitly missing in `xtool 2.0.0-beta.2` on Linux/WSL (`PR #449`, `EmulatedTools+Live.swift`). |
| **7** | Package, Sign & Install `.app` / `.ipa` | Free Apple ID SRP/Anisette auth, dev cert, provisioning profile, `rcodesign`, USB install | **SUPPORTED (for prebuilt `.app`/`.ipa` only)** | `xtool install` & `AutoSigner` can sign and install an already-built `.app`/`.ipa` onto a USB-connected iPhone **if** run on macOS or Linux/WSL with `usbmuxd`. |

---

## 5. Exact Technical Blockers Summary

1. **Missing CocoaPods Pipeline on Windows/Linux**: PG Finder relies on Expo autolinking + 90 `.podspec` manifests (`Podfile`) producing `PGFinder.xcworkspace`. `xtool` has no CocoaPods integration.
2. **Hermes, C++20 & New Architecture Requirements**: `hermes-engine`, `react-native-reanimated`, React Fabric (`RCTFabric`), and TurboModules require C++20 compilation, `ReactCodegen`, and `hermes.xcframework` slicing — all unimplemented in `xtool`.
3. **Swift + Objective-C++ Expo & Third-Party Pods**: `lottie-react-native` and 15+ Expo pods mix Swift and Objective-C++ with CocoaPods `modulemap` and `.xcconfig` wiring.
4. **Missing Asset Catalog & Storyboard Tools on Non-macOS**: `actool` (`Images.xcassets`) and `ibtool` (`SplashScreen.storyboard`) do not exist in `xtool 2.0.0-beta.2` on Linux/WSL.
5. **Host Environment Constraint**: `xtool` has no Windows executable, WSL is not installed on this workstation, and Expo CLI blocks iOS native project generation on Windows.

---

## 6. Approved Fallback & Valid Free Alternatives (Phase 6)

Because migrating PG Finder to SwiftPM is architecturally destructive and unjustified:
1. **Verified EAS iOS Simulator Build Preserved**: `mobile/eas.json` keeps `ios-simulator`, `development`, `preview`, and `production` intact. Verified finished EAS build `1253540d-9f0b-4920-a5f8-d8dfe91cf5e9` remains available for macOS Simulator evaluation.
2. **Android Build Untouched**: `mobile/android/app/build/outputs/apk/release/PG_Finder.apk` and Kotlin widget configuration remain completely unchanged.
3. **Free Physical Device Option (macOS)**: On a borrowed/lab Mac, run `npx expo prebuild --platform ios` + `npx expo run:ios --device` using a **free Apple Personal Team ID** in Xcode (7-day physical iPhone installation at \$0 cost; see [`docs/IOS_FREE_SIGNING_GUIDE.md`](./IOS_FREE_SIGNING_GUIDE.md)).
4. **Free Signer-Only Use of `xtool`**: If a macOS machine or CI runner produces an unsigned `.app` / `.ipa`, `xtool install` on macOS or Linux/WSL can re-sign and USB-install it onto a physical iPhone using a free Apple ID.
