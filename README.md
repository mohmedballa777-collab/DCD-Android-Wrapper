# DCD Android Wrapper

A minimal Expo Android wrapper that opens the existing DCD website in a WebView. It does not copy or modify the DCD website source.

Target URL: https://mohmedballa777-collab.github.io/DCD/index.html

## Setup

1. Install dependencies: `npm install`
2. Align the WebView package with the selected Expo SDK: `npx expo install react-native-webview`
3. Start Expo Go: `npx expo start`
4. Connect this project to the intended Expo account/project with `eas init`.
5. Build an installable APK: `eas build --platform android --profile preview`

The `preview` profile is configured to produce an APK. This is an online-only wrapper; offline queuing/synchronization is intentionally not added.