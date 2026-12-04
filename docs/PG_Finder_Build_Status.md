# PG Finder — Build & Export Verification Status

## 1. Android Release APK
- **Status**: **BUILT & VERIFIED**
- **Artifact Path**: `mobile/android/app/build/outputs/apk/release/PG_Finder.apk`
- **Size**: `89,244,884` bytes (~85.1 MB)
- **SHA256**: `FC21E37CACBFEBC2FB8D769D59A5315F158CBD1E82BD8065BADCAC750A92CCC9`
- **Application ID**: `com.pgfinder.app` (`versionCode: 1`, `versionName: 1.0.0`)
- **Emulator Verification**: Installed via `adb install -r` and launched on `Pixel_9a` (`emulator-5554`, `PID 6581`, 0 JS/Android runtime errors).
- **Known Limitations**: Signed with Android debug keystore (`signingConfigs.debug`) for evaluation; `com.google.android.geo.API_KEY` uses placeholder until a production Google Maps API key is supplied.

## 2. iOS JavaScript / Hermes Export
- **Command**: `npx expo export --platform ios`
- **Status**: **PASSED** (`8,622 ms`)
- **Modules Bundled**: `3,046` modules (`entry-28d667a97e2b770987336baf0de5f30e.hbc`, `7.07 MB`, `22` assets)
- **Warnings / Errors**: 0 unresolved imports, 0 critical errors.

## 3. iOS Simulator Cloud Build (EAS)
- **Command**: `npx eas-cli build --platform ios --profile ios-simulator --non-interactive --json`
- **Status**: **FINISHED** (Duration: `635.6s`)
- **Build ID**: `1253540d-9f0b-4920-a5f8-d8dfe91cf5e9`
- **EAS Build URL**: `https://expo.dev/accounts/white_0807/projects/pg-finder/builds/1253540d-9f0b-4920-a5f8-d8dfe91cf5e9`
- **Artifact Download URL**: `https://expo.dev/artifacts/eas/72177D2keoiYwtgCJHZerZDxzPPM43SnM3oMmvd07NI.tar.gz`
- **Artifact Expiration**: `2026-12-18T05:16:27.937Z`
- **EAS Advisory**: `app.json is missing ios.infoPlist.ITSAppUsesNonExemptEncryption boolean` (only needed when submitting to App Store Connect).

## 4. Physical iPhone `.ipa` Status
- **Status**: **BLOCKED (No Apple Developer Program Membership)**
- **Explanation**: Generating a signed, physical-device-distributable `.ipa` (Ad Hoc or TestFlight / App Store) requires an active Apple Developer Program membership ($99/year) and Apple signing certificates/provisioning profiles.
- **Simulator vs IPA**: The EAS `ios-simulator` artifact (`.tar.gz` containing `.app`) runs on macOS Xcode iOS Simulator only and is **not** an `.ipa`.
- **Production Profile Preserved**: `mobile/eas.json` keeps `preview` and `production` profiles intact for future signed `.ipa` generation once Apple Developer credentials are available.

## 5. Expo Doctor Check
- `npx expo-doctor`: **17/18 checks passed** (1 version advisory: `react-native@0.76.6` vs `0.76.9`, `@react-native-async-storage/async-storage@2.1.0` vs `1.23.1`, intentionally preserved to keep the verified Android build intact).
