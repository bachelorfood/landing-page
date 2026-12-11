## Bachelor Food {{VERSION}}

Home-cooked meals from verified local chefs: one release, every app.

### Downloads

| App | File | Use it for |
|---|---|---|
| 🌐 **Website** | `bachelor-food-web-{{TAG}}.zip` | Upload the contents to any static host (Vercel, Netlify, S3). |
| 🤖 **Android** | `bachelor-food-android-{{TAG}}-debug.apk` | Install directly on a phone or emulator for testing. |
| 🤖 **Android (store)** | `bachelor-food-android-{{TAG}}.aab` / `.apk` | Signed release for Google Play. Only present once the signing-key secrets are set. |
| 🍎 **iOS Simulator** | `bachelor-food-ios-{{TAG}}-simulator.zip` | Unzip and drag `App.app` onto a running iOS Simulator. |
| 🍎 **iOS (unsigned)** | `bachelor-food-ios-{{TAG}}-unsigned.ipa` | Re-sign with your Apple certificate to install on devices or upload to TestFlight. |
| 🎨 **Brand icons** | `bachelor-food-icons-{{TAG}}.zip` | Favicons, PWA icons, Play Store 512 and App Store 1024 icons. |

Verify downloads against `SHA256SUMS.txt`.

### Install the Android test build
1. Download the `-debug.apk` on your phone.
2. Allow "Install unknown apps" for your browser when asked, then open the file.

### App details
- App ID: `in.bachelorfood.app`
- Android: Android 7.0 (API 24) or newer
- iOS: iOS 15 or newer
