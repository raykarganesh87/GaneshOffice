# Ganesh Office  (created by Ganesh Raykar)
Ganesh Word (.docx), Ganesh Excel (.xlsx/.csv), Ganesh PowerPoint (.pptx), Ganesh Notepad (.txt), Ganesh Design (.png).

## Run: `npm install && npm run dev`

## One-time setup (Android signing, needed so new APKs install over old ones)
keytool -genkey -v -keystore ks.jks -alias ganesh -keyalg RSA -keysize 2048 -validity 10000
base64 -w0 ks.jks   -> GitHub repo > Settings > Secrets > Actions:
  KEYSTORE_B64 (that output), KEYSTORE_PASS (password), KEY_ALIAS (ganesh)
Keep ks.jks safe forever. Do not lose it.

## Release / upgrade
git tag v1.1.0 && git push origin v1.1.0
GitHub Actions builds the Windows installer (.exe) and the Android .apk and attaches both to a GitHub Release.
- Windows: installed apps auto-download the update and install it on next close.
- Android: the app shows a yellow "Update" button; tap it to download the new APK and install.
