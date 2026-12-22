# Lumina: Feel Every Beat
Developed by Fixo Dev

## Build the APK
1. Create a keystore (keep it safe):
   `keytool -genkey -v -keystore lumina.keystore -alias lumina -keyalg RSA -keysize 2048 -validity 10000`
2. `base64 -w0 lumina.keystore > keystore.b64`
3. In GitHub, Settings > Secrets and variables > Actions, add ANDROID_KEYSTORE_BASE64 (contents of keystore.b64), KEYSTORE_PASSWORD, KEY_ALIAS (lumina), KEY_PASSWORD.
4. Push this folder to the `main` branch. Download the APK from Actions or Releases.

Local run: `npm install && npx expo run:android` (Expo Go cannot run react-native-track-player).

The custom backend is assumed to serve `/api/search?q=` as songs shaped {id,title,artist,cover,duration,streamUrl}. Change `src/services/api.js` if it differs.
The saavn.dev API is unofficial. Get music licences before distributing commercially, or remove that provider.
