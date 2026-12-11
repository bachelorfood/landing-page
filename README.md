# landing-page

A modern, responsive landing page for the Bachelor Food brand, focused on clear messaging, strong visual hierarchy, and conversion-friendly layout.

## About

landing-page is a frontend application built with React + TypeScript + Vite. It presents the Bachelor Food experience through a polished, performance-focused, and mobile-friendly landing page.

## Tech Stack

- React
- TypeScript
- Vite
- CSS

## Project Structure

```text
landing-page/
  src/
    components/
    App.tsx
    data.ts
    index.css
    main.tsx
    types.ts
  assets/
  index.html
  package.json
  tsconfig.json
  vite.config.ts
```

## Getting Started

### Prerequisites

- Node.js 18+
- npm 9+

### Installation

1. Clone the repository:

   ```bash
   git clone https://github.com/bachelorfood/landing-page.git
   cd landing-page
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Start the development server:

   ```bash
   npm run dev
   ```

4. Open the local URL shown in your terminal (usually `http://localhost:5173`).

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build locally

## Apps

The website is also packaged as native **Android** and **iOS** apps with [Capacitor](https://capacitorjs.com) (`android/`, `ios/`, `capacitor.config.ts`, app ID `in.bachelorfood.app`).

- `npm run cap:sync`: rebuild the website and copy it into both apps
- `npm run android:open` / `npm run ios:open`: open in Android Studio / Xcode (iOS needs a Mac)
- `npm run icons`: regenerate every icon and splash screen from the logo (`scripts/make_icons.py`, needs Python + Pillow)

## Releases

Pushing a version tag builds every app on GitHub Actions and publishes them as one GitHub release (`.github/workflows/release.yml`):

```bash
git tag v1.0.1
git push origin v1.0.1
```

Each release contains the website zip, an Android APK, iOS Simulator and unsigned device builds, the icon set and SHA-256 checksums.

Signed Android builds for Google Play (`.aab` and release `.apk`) are added automatically once these repository secrets are set under **Settings → Secrets and variables → Actions**:

| Secret | Value |
|---|---|
| `ANDROID_KEYSTORE_BASE64` | Your upload keystore, base64-encoded |
| `ANDROID_KEYSTORE_PASSWORD` | Keystore password |
| `ANDROID_KEY_ALIAS` | Key alias |
| `ANDROID_KEY_PASSWORD` | Key password |

## Deployment

You can deploy this app to platforms like Vercel, Netlify, or GitHub Pages after running:

```bash
npm run build
```

## Git Setup and Push (First Time)

Run these commands inside the project root:

```bash
echo "# landing-page" >> README.md
git init
git add README.md
git commit -m "first commit"
git branch -M main
git remote add origin https://github.com/bachelorfood/landing-page.git
git push -u origin main
```

If the remote already exists, update it with:

```bash
git remote set-url origin https://github.com/bachelorfood/landing-page.git
```

## Author

Jayakrishna
