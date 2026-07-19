# 🎧 Aura Music Player for Android

Welcome to **Aura Music**, a premium flagship music streaming, offline downloading, and equalizer-tuned audio experience designed to run flawlessly on modern Android devices.

This application has been engineered to deliver a responsive, immersive, and native-like performance when deployed on Android—whether as a high-performance **Progressive Web App (PWA)** or packaged as a native APK using **Capacitor**.

---

## ✨ Features Optimized for Android

1. **Hardware-Synchronized Audio Engine**
   - Built on a native HTML5 audio layout. Plays real audio streams from public content nodes and integrates background state preservation so music can play in the background.
2. **Device Storage Sync & Local Media Scanning**
   - Simulated integration with Android's `MediaStore` system partition. Includes native-styled permission modals (Material Design 3 style) and directories scanning (`/storage/emulated/0/Music`) to play local audio files seamlessly.
3. **Mobile Gesture & Touch Optimization**
   - Clean gesture response layouts, tactile tap states, and complete elimination of default WebView tap highlights (`-webkit-tap-highlight-color`).
   - Drag-to-seek, responsive sliders, and active autoscrolling lyrics tracking.
4. **Overscroll & Text Selection Control**
   - Blocked browser text selections on interactive icons and buttons to preserve native app tactile feedback.
   - Prevented accidental pull-to-refresh reloads (`overscroll-behavior-y: contain`) while scrolling content lists on WebView browsers.
5. **Dynamic Safe Area Margins**
   - Full support for notched displays, punch-holes, and gesture navigation lines using CSS env-insets (`viewport-fit=cover`).

---

## 📱 Option 1: Quick Install via PWA (Easiest & Fastest)

Progressive Web App installation allows you to install Aura directly to your Android Home Screen with zero technical configuration or computers needed.

1. **Open Google Chrome** on your Android device.
2. Navigate to your deployed **Aura development URL**.
3. Tap the **three-dots menu icon** (top-right corner of Chrome) or look for the banner prompt at the bottom of the screen.
4. Select **"Add to Home screen"** or **"Install App"**.
5. Once complete, click the **Aura** icon in your app drawer to experience full-screen, hardware-accelerated playback with status bar matching!

---

## 🛠️ Option 2: Build a Native Android APK (Capacitor)

If you want to compile Aura into a native Android Studio project and install it as an `.apk` file, follow these scripts in your terminal:

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) and [Android Studio](https://developer.android.com/studio) installed on your system.

### Step 1: Install Capacitor Dependencies
Run this in the project root to install core Capacitor dependencies:
```bash
npm install @capacitor/core @capacitor/android
npm install -D @capacitor/cli
```

### Step 2: Initialize Android Project Space
Run this to bind Aura to a native package space:
```bash
npx cap add android
```

### Step 3: Build and Synchronize the Web Code
Any time you make modifications to the web files, compile the optimized production bundle and sync the code with the native Android wrapper:
```bash
npm run cap:sync
```

### Step 4: Open in Android Studio
Launch the Android Studio Workspace from your project files:
```bash
npm run cap:open
```

### Step 5: Run / Export APK
- Inside Android Studio, connect your Android device or boot up an emulator.
- Click **Run** to launch Aura directly on your device, or go to **Build > Build Bundle(s) / APK(s) > Build APK(s)** to generate your installable `.apk` file!

---

## 📁 Project Structure Highlights
* `/public/manifest.json` — PWA specifications, app drawer launcher icons, background styles, and stand-alone orientations.
* `/capacitor.config.ts` — Capacitor parameters mapping the production target `dist` output.
* `src/App.tsx` — Root component featuring the synchronized `<audio>` engine.
* `src/index.css` — Global stylesheets containing safe area bounds and WebView tap highlight resets.
# aura-music
