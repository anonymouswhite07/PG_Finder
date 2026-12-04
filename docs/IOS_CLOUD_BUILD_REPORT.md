# PG Finder — Cloud iOS Device Build & Verification Report

**Application**: PG Finder (`com.pgfinder.app`)  
**Repository**: `https://github.com/anonymouswhite07/PG_Finder`  
**EAS Project**: `@white_0807/pg-finder` (`a4cc30dd-379c-4e6b-b2b9-733509e8e60d`)  
**Report Date**: December 3, 2026  

---

## 1. Project Configuration

- **Framework & SDK**: React Native `0.76.6`, Expo SDK `52` (`expo@~52.0.25`), Expo Router `~4.0.16` (`4.0.22` installed), TypeScript `^5.7.2` (`strict: true`).
- **Bundle Identifier**: `com.pgfinder.app` (`mobile/app.json`, `ios.supportsTablet: true`).
- **Version / Build**: `version: "1.0.0"` (`appVersionSource: "remote"` in `mobile/eas.json`; remote iOS `buildNumber` incremented from `1` to `2` during the `production` check).
- **Architecture & JS Engine**: `"newArchEnabled": true` (Fabric + TurboModules + Hermes), Babel preset `babel-preset-expo`, Metro `expo/metro-config`.
- **Expo Plugins (`mobile/app.json`)**: `expo-router`, `expo-secure-store`, `expo-location`, `expo-notifications`, `./plugins/withAndroidWidget`, `expo-asset`, `expo-font`.
- **Core Native Dependencies**: `lottie-react-native`, `react-native-maps`, `react-native-reanimated`, `react-native-safe-area-context`, `react-native-screens`, `react-native-svg`, `@react-native-async-storage/async-storage`, `@react-native-community/datetimepicker`, `expo-image-picker`, `expo-linking`, `expo-system-ui`.
- **Validation Results (`J:\PG APP\mobile`)**:
  - `npm.cmd install`: Passed (`up to date, audited 1215 packages`).
  - `npx.cmd expo-doctor`: **17/18 checks passed** (1 non-blocking patch version advisory: `react-native@0.76.6` vs `0.76.9` and `@react-native-async-storage/async-storage@2.1.0` vs `1.23.1`, intentionally preserved).
  - `npx.cmd tsc --noEmit`: Passed (**0 errors**).
  - `npm.cmd test -- --watchAll=false`: Passed (**2/2 suites, 7/7 tests**).

---

## 2. Build Environment

- **Local Controller Host**: Windows (`win32`), authenticated to Expo as `white_0807` (`npx eas-cli whoami`).
- **Cloud Build Infrastructure**: Expo Application Services (EAS) macOS cloud builders (`https://expo.dev`).
- **Compiled iOS SDK (Observed in Finished Simulator Archive)**: `iphonesimulator18.2`, `MinimumOSVersion: 15.1`, `UIDeviceFamily: [1, 2]`.

---

## 3. EAS Profiles Configuration (`mobile/eas.json`)

All four existing profiles remain preserved intact without altering Android settings or embedding credentials:

| Profile | Platform / Target | Distribution | Status |
|---|---|---|---|
| `development` | Dev client (`developmentClient: true`) | `internal` | Preserved |
| `preview` | Physical device (`simulator: false` iOS / `apk` Android) | `internal` | Preserved (requires Apple Dev membership for iOS) |
| `ios-simulator` | iOS Simulator (`simulator: true`) | `internal` | **Completed & Verified** |
| `production` | Physical device (`ios.distribution: "store"`, `autoIncrement: true`, `aab` Android) | `store` | **Blocked at Apple Signing Credentials** |

Resolved iOS config via `npx eas-cli config --platform ios --profile production`:
```json
{
  "credentialsSource": "remote",
  "distribution": "store",
  "autoIncrement": true
}
```

---

## 4. Build Commands Executed

### Attempted Physical-Device Store IPA Build
```bash
npx eas-cli build --platform ios --profile production --non-interactive --json
```
- **Observed Result**:
  - Resolved `production` environment and checked `app.json` (non-blocking advisory: `ios.infoPlist.ITSAppUsesNonExemptEncryption` unset; Expo Go warning).
  - Incremented remote iOS `buildNumber` from `1` to `2` on Expo servers.
  - Stopped cleanly at Apple signing credentials:
    ```text
    Using remote iOS credentials (Expo server)
    Distribution Certificate is not validated for non-interactive builds.
    Failed to set up credentials.
    Credentials are not set up. Run this command again in interactive mode.
        Error: build command failed.
    ```

### Completed Cloud macOS Simulator Compilation Build
```bash
npx eas-cli build --platform ios --profile ios-simulator --non-interactive --json
```

---

## 5. Build ID, Status & Timing

- **Production Physical Device Build (`production`)**: **NOT ASSIGNED / BLOCKED PRIOR TO QUEUE** (halted at Apple signing credential validation).
- **Cloud iOS Simulator Build (`ios-simulator`)**:
  - **Build ID**: `1253540d-9f0b-4920-a5f8-d8dfe91cf5e9`
  - **Status**: `FINISHED`
  - **Build Duration**: `635,626 ms` (`~635.6s`)
  - **Created At**: `2026-12-04T05:16:27.884Z`
  - **Completed At**: `2026-12-04T05:27:34.835Z`
  - **EAS Build Logs URL**: `https://expo.dev/accounts/white_0807/projects/pg-finder/builds/1253540d-9f0b-4920-a5f8-d8dfe91cf5e9`

---

## 6. Build Result & Verified Artifact Inspection

### Artifact Verification (`ios-simulator` Build `1253540d-9f0b-4920-a5f8-d8dfe91cf5e9`)
Downloaded and inspected the live archive directly in memory from EAS:
- **Artifact Format**: `.tar.gz` archive (`16,706,775` bytes, `89` entries) containing `PGFinder.app` (**iOS Simulator app bundle — NOT an `.ipa`**).
- **`Info.plist` Verification (`PGFinder.app/Info.plist`)**:
  - `CFBundleIdentifier`: `com.pgfinder.app`
  - `CFBundleDisplayName`: `PG Finder`
  - `CFBundleName`: `PGFinder`
  - `CFBundleShortVersionString`: `1.0.0`
  - `CFBundleVersion`: `1`
  - `DTPlatformName`: `iphonesimulator`
  - `DTSDKName`: `iphonesimulator18.2`
  - `CFBundleSupportedPlatforms`: `['iPhoneSimulator']`
  - `MinimumOSVersion`: `15.1`
  - `UIDeviceFamily`: `[1, 2]`
  - iOS usage descriptions verified: `NSLocationWhenInUseUsageDescription`, `NSCameraUsageDescription`, `NSPhotoLibraryUsageDescription`.
- **Compiled Runtime & Native Modules Verified Inside Bundle**:
  - Hermes engine (`PGFinder.app/Frameworks/hermes.framework`) and bytecode (`PGFinder.app/main.jsbundle`).
  - Compiled asset catalog (`PGFinder.app/Assets.car`) & splash storyboard (`PGFinder.app/SplashScreen.storyboardc/Info.plist`).
  - Native module bundles present: `EXConstants.bundle`, `ExpoApplication_privacy.bundle`, `ExpoConstants_privacy.bundle`, `ExpoNotifications_privacy.bundle`, `ExpoSystemUI_privacy.bundle`, `LottiePrivacyInfo.bundle`, `Lottie_React_Native_Privacy.bundle`, `RCT-Folly_privacy.bundle`, `RNCAsyncStorage_resources.bundle`, `React-Core_privacy.bundle`, `React-cxxreact_privacy.bundle`, `ReactNativeMapsPrivacy.bundle`, `boost_privacy.bundle`, `glog_privacy.bundle`.

---

## 7. Artifact URL

- **Verified EAS iOS Simulator Archive (`.tar.gz`)**:  
  `https://expo.dev/artifacts/eas/72177D2keoiYwtgCJHZerZDxzPPM43SnM3oMmvd07NI.tar.gz`  
  *(Expires `2026-12-18T05:16:27.937Z`)*
- **Signed Physical-Device `.ipa`**: **None generated** (blocked by missing paid Apple Developer Program credentials).

---

## 8. Signing Configuration & Available Options

- **`ios-simulator` Build**: Contains `_CodeSignature/CodeResources` (ad-hoc simulator signature) and **no `embedded.mobileprovision`** — valid only on iOS Simulator.
- **`production` / `preview` Physical-Device `.ipa` Signing Options**:
  1. **Recommended — EAS Managed Remote Credentials (Interactive)**: Run `npx eas-cli build --platform ios --profile production` (for App Store / TestFlight) or `--profile preview` (for Ad Hoc physical devices) interactively with a paid **Apple Developer Program (\$99/year)** account or App Store Connect API Key. EAS generates and stores certificates/profiles securely on Expo servers without committing secrets to Git.
  2. **Manual Local Credentials (`credentials.json`)**: Supply an exported Apple Distribution `.p12` certificate and `.mobileprovision` profile locally (gitignored, never committed).
  3. **Invalid Option**: A **free Apple ID cannot** satisfy EAS `production` (`store`) or `preview` (`internal` Ad Hoc) signing requirements.

---

## 9. Physical-Device Compatibility

- **Simulator `.tar.gz` Archive (`PGFinder.app`)**: **NOT compatible with physical iPhones** (compiled for `iphonesimulator`, lacks device `embedded.mobileprovision` and Apple Distribution/Ad Hoc signature). It must never be renamed to `.ipa`.
- **Android Release Build (`PG_Finder.apk`)**: Preserved completely intact at `mobile/android/app/build/outputs/apk/release/PG_Finder.apk` (`89,244,884` bytes).

---

## 10. Remaining Limitations

1. **Exact Blocker for Cloud Physical-Device `.ipa`**: An active **Apple Developer Program (\$99/year)** membership is required by Apple and EAS to generate a Distribution Certificate and App Store / Ad Hoc Provisioning Profile.
2. **Physical iPhone Runtime Untested**: App screens, Apple Maps, camera/photo upload, and APNs push notifications have not been executed on a physical iPhone.
3. **Minor Advisories (Non-Blocking)**:
   - `expo-doctor` (`17/18`): `react-native@0.76.6` vs `0.76.9` and `@react-native-async-storage/async-storage@2.1.0` vs `1.23.1`.
   - `app.json` omits `ios.infoPlist.ITSAppUsesNonExemptEncryption` (required only prior to TestFlight/App Store Connect submission).

---

## 11. Exact Instructions for Installing the Resulting Builds

### Option A — Run the Verified iOS Simulator Build Today (Free, \$0, macOS Required)
1. Download the verified archive on a Mac:  
   `https://expo.dev/artifacts/eas/72177D2keoiYwtgCJHZerZDxzPPM43SnM3oMmvd07NI.tar.gz`
2. Extract it (`tar -xzvf ...`) to obtain `PGFinder.app`.
3. Open Xcode's **iOS Simulator** (iOS 15.1+ / 18.2 runtime), then run:
   ```bash
   xcrun simctl install booted /path/to/PGFinder.app
   xcrun simctl launch booted com.pgfinder.app
   ```
   *(Or drag and drop `PGFinder.app` onto the Simulator window.)*

### Option B — Build & Install a Signed Physical-Device `.ipa` (Once Apple Developer Membership Is Available)
1. Authenticate interactively on EAS:
   ```bash
   cd mobile
   npx eas-cli login
   npx eas-cli build --platform ios --profile preview   # Ad Hoc physical device IPA
   # OR
   npx eas-cli build --platform ios --profile production # TestFlight / App Store IPA
   ```
2. Sign in interactively with the Apple Developer Team account (with 2FA) when prompted by EAS so EAS generates the Apple Distribution Certificate & Provisioning Profile remotely.
3. For Ad Hoc (`preview`), register test iPhone UDIDs via `npx eas-cli device:create` and install from the EAS build QR/download page on iPhone; for `production`, submit to TestFlight via `npx eas-cli submit --platform ios`.
