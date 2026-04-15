# Adapt AI Mobile (Expo)

This is the React Native (Expo) mobile app for Adapt AI, using **Expo Router** (file-based routing).

## Requirements

- Node.js (LTS recommended)
- Android Studio (Android emulator) and/or Xcode (iOS simulator)
- Expo Go (optional, for quick device testing)

## Configure backend (live)

Set your API base URL as an Expo public env var:

- Windows PowerShell:

```bash
$env:EXPO_PUBLIC_API_URL="https://YOUR-LIVE-BACKEND.com"
npm run start
```

If you don’t set it, the app defaults to `http://localhost:5000`.

## Run

```bash
cd mobile-app
npm install
npm run start
```

## Routes

- `app/(tabs)/home.tsx`
- `app/(tabs)/resources.tsx`
- `app/(tabs)/practice/index.tsx`
- `app/(tabs)/ai-tutor.tsx`
- `app/(tabs)/profile.tsx`

