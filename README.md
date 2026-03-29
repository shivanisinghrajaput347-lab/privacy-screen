# Privacy Display

> Samsung Privacy Display emulator for **iOS**, **Android**, and **macOS**

Mimics Samsung's directional privacy screen technology using software-based stripe overlays that obscure the display from side-viewing angles.

---

## ✨ Features

- **Directional privacy stripe overlay** — horizontal black stripes visible only at acute angles
- **Adjustable intensity** — 0–100% opacity control
- **Adjustable viewing angle** — ±10° to ±90° side-blocking
- **System-wide overlay** (macOS) — works over any app
- **Quick toggle** — `⌘ ⇧ P` global shortcut on Mac
- **Tray app** — stays in menu bar, minimal footprint
- **Notification content masking**
- **Auto-activate on app switch**
- **Reduce blue light mode**
- Privacy-first dark UI design

---

## 📁 Project Structure

```
privacy-display/
├── mobile/                    # React Native (iOS + Android)
│   ├── App.tsx
│   ├── src/
│   │   ├── screens/
│   │   │   ├── HomeScreen.tsx
│   │   │   ├── PrivacyDisplayScreen.tsx
│   │   │   └── SettingsScreen.tsx
│   │   └── hooks/
│   │       └── usePrivacySettings.ts
│   ├── android/
│   │   └── app/src/main/AndroidManifest.xml
│   └── ios/
│       ├── PrivacyDisplay/Info.plist
│       └── ExportOptions.plist
│
├── desktop/                   # Electron (macOS DMG)
│   ├── src/
│   │   ├── main.js            # Main process
│   │   └── preload.js         # Context bridge
│   ├── renderer/
│   │   ├── index.html         # Main UI
│   │   └── overlay.html       # Fullscreen privacy overlay
│   └── assets/
│       ├── icon.icns          # macOS app icon ✅
│       ├── icon.png           # General PNG icon ✅
│       ├── tray-icon.png      # Menu bar icon ✅
│       └── entitlements.mac.plist
│
├── icons/                     # All platform icons ✅
│   ├── android/               # mipmap-{m,h,xh,xxh,xxxh}dpi
│   ├── ios/                   # AppIcon_NxN.png (all sizes)
│   └── icon_{16..1024}.png
│
└── .github/
    └── workflows/
        └── build.yml          # CI/CD: DMG + APK + IPA
```

---

## 🚀 Getting Started

### Mobile (React Native)

```bash
cd mobile
npm install

# iOS
npx react-native run-ios

# Android
npx react-native run-android
```

**Requirements:**
- Node.js 18+
- Xcode 15+ (iOS)
- Android Studio + SDK 34 (Android)
- CocoaPods (`gem install cocoapods`)

### Desktop (macOS)

```bash
cd desktop
npm install
npm start          # Development
npm run build:dmg  # Build DMG
```

**Requirements:**
- Node.js 18+
- macOS 12+ (for building)

---

## 🔨 Building for Production

### macOS DMG

```bash
cd desktop
npm run build:dmg
# Output: desktop/dist/Privacy Display-1.0.0-arm64.dmg
#         desktop/dist/Privacy Display-1.0.0-x64.dmg
```

### Android APK

```bash
cd mobile/android
./gradlew assembleRelease
# Output: app/build/outputs/apk/release/app-release.apk
```

### iOS IPA

```bash
cd mobile/ios
pod install
xcodebuild archive -workspace PrivacyDisplay.xcworkspace \
  -scheme PrivacyDisplay -configuration Release \
  -archivePath build/PrivacyDisplay.xcarchive
```

---

## ⚙️ GitHub Actions CI/CD

The workflow at `.github/workflows/build.yml` automatically builds:

| Trigger | Artifacts |
|---------|-----------|
| Push to `v*` tag | macOS DMG, Android APK, iOS IPA |
| Manual dispatch | Choose: `all`, `mac`, `android`, `ios` |

### Required Secrets

| Secret | Purpose |
|--------|---------|
| `APPLE_CERTIFICATE_BASE64` | macOS signing (.p12 base64) |
| `APPLE_CERTIFICATE_PASSWORD` | Certificate password |
| `APPLE_ID` | Apple ID for notarization |
| `APPLE_APP_SPECIFIC_PASSWORD` | App-specific password |
| `APPLE_TEAM_ID` | Apple Developer Team ID |
| `KEYCHAIN_PASSWORD` | Temporary keychain password |
| `ANDROID_KEYSTORE_BASE64` | Android keystore (base64) |
| `ANDROID_KEY_ALIAS` | Keystore key alias |
| `ANDROID_KEYSTORE_PASSWORD` | Keystore password |
| `ANDROID_KEY_PASSWORD` | Key password |
| `IOS_CERTIFICATE_BASE64` | iOS distribution cert (base64) |
| `IOS_CERTIFICATE_PASSWORD` | iOS cert password |
| `IOS_PROVISION_PROFILE_BASE64` | Provisioning profile (base64) |

> All secrets are optional — unsigned/debug builds are produced as fallback.

### Triggering a Release

```bash
git tag v1.0.0
git push origin v1.0.0
# GitHub Actions will build and attach DMG/APK/IPA to the release
```

---

## 🎨 Icons

All placeholder icons are pre-generated in `/icons/`:

- **macOS:** `icon.icns` (16px → 1024px, multi-resolution ICNS)
- **iOS:** `AppIcon_NxN.png` for all required App Store sizes
- **Android:** `ic_launcher.png` + `ic_launcher_round.png` for all densities

Replace with your production icons while keeping the same filenames and sizes.

---

## 📄 License

MIT — see [LICENSE](LICENSE)
