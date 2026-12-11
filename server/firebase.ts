import { cert, getApps, initializeApp, type ServiceAccount } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";

const FIREBASE_APP_NAME = "btd-concierge";

function readServiceAccount(): ServiceAccount {
  const rawCredentials = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;

  if (!rawCredentials) {
    throw new Error("Firebase service-account credentials are not configured.");
  }

  try {
    return JSON.parse(rawCredentials) as ServiceAccount;
  } catch {
    throw new Error("Firebase service-account credentials are not valid JSON.");
  }
}

function getFirebaseApp() {
  return (
    getApps().find(existingApp => existingApp.name === FIREBASE_APP_NAME) ??
    initializeApp({ credential: cert(readServiceAccount()) }, FIREBASE_APP_NAME)
  );
}

export function getFirebaseFirestore() {
  return getFirestore(getFirebaseApp());
}

export function getFirebaseAuth() {
  return getAuth(getFirebaseApp());
}

export async function verifyFirebaseIdToken(token: string) {
  return getFirebaseAuth().verifyIdToken(token);
}
