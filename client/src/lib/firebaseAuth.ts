import { getApp, getApps, initializeApp } from "firebase/app";
import { getToken, initializeAppCheck, ReCaptchaEnterpriseProvider } from "firebase/app-check";
import { getAuth, signOut } from "firebase/auth";

const RECAPTCHA_SITE_KEY = "6LfHlaotAAAAABEsE6QIlkoQei64wEDgdUHD-ms6";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

export const firebaseApp = getApps().length ? getApp() : initializeApp(firebaseConfig);

if (import.meta.env.DEV && typeof self !== "undefined" && import.meta.env.VITE_FIREBASE_APPCHECK_DEBUG_TOKEN) {
  (self as typeof self & { FIREBASE_APPCHECK_DEBUG_TOKEN?: boolean | string }).FIREBASE_APPCHECK_DEBUG_TOKEN = import.meta.env.VITE_FIREBASE_APPCHECK_DEBUG_TOKEN;
}

export const firebaseAppCheck = initializeAppCheck(firebaseApp, {
  provider: new ReCaptchaEnterpriseProvider(RECAPTCHA_SITE_KEY),
  isTokenAutoRefreshEnabled: true,
});

export async function getFirebaseAppCheckToken(): Promise<string> {
  const result = await getToken(firebaseAppCheck, true);
  if (!result.token) {
    throw new Error("Firebase App Check did not return a token. Register the web app and reCAPTCHA Enterprise key in Firebase Console.");
  }
  return result.token;
}

export const firebaseAuth = getAuth(firebaseApp);

let currentIdToken: string | null = null;

export function setCurrentIdToken(token: string | null) {
  currentIdToken = token;
}

export function getCurrentIdToken() {
  return currentIdToken;
}

export async function signOutFirebase() {
  await signOut(firebaseAuth);
  setCurrentIdToken(null);
}
