# PG Finder — Free Apple ID iOS Signing & Installation Guide

**Bundle Identifier**: `com.pgfinder.app`  
**Project Stack**: React Native `0.76.6`, Expo SDK `52`, Hermes, New Architecture (`newArchEnabled: true`)  
**Document Purpose**: Explain valid free ($0) iOS testing and signing workflows without a paid Apple Developer Program membership ($99/year), including the capabilities, security risks, and limitations of both Xcode Personal Team and `xtool`.

---

## 1. Reality Check: What Free ($0) Apple IDs Can and Cannot Do

| Capability | Free Apple ID (Xcode Personal Team) | Free Apple ID (`xtool` Password/Anisette) | Paid Apple Developer Program (\$99/yr) |
|---|---|---|---|
| Install via Xcode to 1 personal USB iPhone | **Yes (macOS + Xcode)** | Only if `.app`/`.ipa` already compiled | **Yes** (Xcode or EAS `.ipa`) |
| Shareable Ad Hoc `.ipa` for external testers | **No** | **No** (Provisioning limited to personal account devices & 7-day expiry) | **Yes** (up to 100 devices) |
| Provisioning Profile Expiration | **7 days** (must re-install weekly) | **7 days** | **1 year** (Dev/Ad Hoc) |
| Concurrent App IDs Limit | Max **10** App IDs / 7 days, **3** active signed apps per device | Same Apple server quota | Unlimited / full quota |
| Push Notifications (APNs / `expo-notifications` remote) | **Blocked** (APNs entitlement unavailable on free Personal Team) | **Blocked** | **Allowed** |
| App Store / TestFlight Distribution | **Blocked** | **Blocked** | **Allowed** |
| EAS Cloud `.ipa` Build (`preview` / `production`) | **Blocked** | **Blocked** | **Allowed** |

> **Important Rule**: Never distribute credentials in repository files, and never attempt to bypass Apple code signing, FairPlay/provisioning checks, or jailbreak/sideload protections.

---

## 2. Primary Recommended Free Workflow (macOS + Xcode Personal Team)

Because PG Finder is an Expo SDK 52 / React Native `0.76.6` project requiring CocoaPods, Hermes, ReactCodegen, `actool`, and `ibtool`, the **only reliable end-to-end free physical iPhone build path** is building on macOS with Xcode using a Personal Team:

### Prerequisites
- A macOS host (physical Mac, college/office Mac, or macOS CI/cloud trial instance) with **Xcode**, **CocoaPods** (`gem install cocoapods`), and **Node.js LTS** installed.
- Any **free Apple ID** (sign in via **Xcode -> Settings -> Accounts**).
- A physical iPhone connected via USB (with **Settings -> Privacy & Security -> Developer Mode** enabled on iOS 16+).

### Step-by-Step Build & Free Device Install

1. **Clone PG Finder & install JS dependencies**:
   ```bash
   git clone https://github.com/anonymouswhite07/PG_Finder.git
   cd PG_Finder/mobile
   npm install
   cp .env.example .env
   ```
2. **Generate native iOS workspace & install CocoaPods**:
   ```bash
   npx expo prebuild --platform ios
   ```
   This creates `mobile/ios/PGFinder.xcworkspace`, `Podfile`, `Podfile.lock`, and links Hermes + all 9 React Native & 7+ Expo native modules.
3. **Configure Personal Team Signing in Xcode**:
   - Open `mobile/ios/PGFinder.xcworkspace` (never `.xcodeproj` alone!).
   - Select the **PGFinder** target -> **Signing & Capabilities**.
   - Enable **Automatically manage signing**.
   - Select your **Personal Team** Apple ID.
   - Change **Bundle Identifier** only if `com.pgfinder.app` collides with another global registration on your Personal Team (e.g., `com.yourname.pgfinder`), and remove any **Push Notifications** capability if Xcode rejects it for a free team.
4. **Build & Run directly to your connected iPhone**:
   ```bash
   npx expo run:ios --device
   ```
   Or press **Run (⌘R)** in Xcode with the USB iPhone selected.
5. **Trust the Developer Certificate on the iPhone**:
   - On the iPhone: **Settings -> General -> VPN & Device Management -> Apple Development: `<your Apple ID>` -> Trust**.
   - Launch **PG Finder** and re-sign/re-run every **7 days** when the free development profile expires.

---

## 3. Evaluating `xtool` Free Apple ID Signing (Risks & Proper Scope)

Per `Sources/XToolSupport/AuthCommand.swift` and `Sources/XKit/GrandSlam/` in `xtool-org/xtool`:

### How `xtool` Authenticates Without a Paid Membership
- `xtool auth` presents two login modes:
  - `0: API Key` — uses the official App Store Connect API (requires a **paid** Apple Developer Program membership).
  - `1: Password` — works with a **free Apple ID**, supporting interactive two-factor authentication (2FA), device registration (`DeveloperServicesAddDeviceOperation`), certificate issuance, provisioning (`DeveloperServicesProvisioningOperation`), `rcodesign` signing (`AutoSigner`), and USB deployment (`IntegratedInstaller`).

### Security & Account Risks of Private Apple APIs (From `xtool` Official Warning)
`xtool` itself warns in `AuthCommand.swift` and `Installation-Linux.md`:
> *"This works by emulating a virtual Mac to interact with Apple services. We use a third-party service to create a randomized device ID token (Anisette Data) but your credentials are only ever sent to Apple. Still, consider using a secondary Apple ID since this is a private API."*

Key operational caveats to follow:
1. **Use a dedicated/secondary Apple ID**: Because `xtool`'s password mode emulates Apple's private Xcode/GrandSlam authentication endpoints and fetches Anisette headers from an external service (`XADI`), Apple could flag or rate-limit an account; **never use your primary personal/financial Apple ID** if avoidable.
2. **Never commit or cache passwords**: Authentication must always remain interactive in a terminal session (`xtool auth login`). Never place Apple ID passwords, app-specific tokens, `.p12` certificates, or `.mobileprovision` files inside `.env`, `eas.json`, or Git.
3. **Build vs Install Distinction for PG Finder**:
   - `xtool` **cannot compile** PG Finder (`React Native 0.76.6` + `Expo SDK 52` + `CocoaPods` + `Hermes`) on Windows/Linux/macOS today (see [`docs/XTOOL_COMPATIBILITY_REPORT.md`](./XTOOL_COMPATIBILITY_REPORT.md)).
   - `xtool install <path-to-.app-or-.ipa>` can **only** re-sign and USB-install an **already compiled** `.app` or unsigned `.ipa` when run on Linux/WSL (with `usbmuxd`) or macOS.

---

## 4. Zero-Cost Simulator Evaluation Path (No Mac Needed to Build)

PG Finder already has a verified, finished **EAS iOS Simulator** cloud build pipeline:
- **Profile**: `ios-simulator` in `mobile/eas.json` (`"distribution": "internal"`, `"ios": { "simulator": true }`).
- **Completed Build ID**: `1253540d-9f0b-4920-a5f8-d8dfe91cf5e9` (`FINISHED`, `635.6s`).
- **Download**: `https://expo.dev/artifacts/eas/72177D2keoiYwtgCJHZerZDxzPPM43SnM3oMmvd07NI.tar.gz` (valid until `2026-12-18T05:16:27.937Z`).

An evaluator with macOS Simulator can extract the `.tar.gz` archive and drag-and-drop `PGFinder.app` straight onto a running **iOS Simulator** without any Apple ID login or signing certificate.
