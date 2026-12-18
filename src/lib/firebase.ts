import { getApp, getApps, initializeApp, type FirebaseApp } from "firebase/app";
import { getDownloadURL, getStorage, ref } from "firebase/storage";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY as string | undefined,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN as string | undefined,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID as string | undefined,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET as string | undefined,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID as string | undefined,
  appId: import.meta.env.VITE_FIREBASE_APP_ID as string | undefined,
};

const getFirebaseApp = (): FirebaseApp => {
  if (!firebaseConfig.apiKey || !firebaseConfig.projectId || !firebaseConfig.storageBucket) {
    throw new Error("Firebase Storage is not configured (VITE_FIREBASE_*).");
  }
  return getApps().length ? getApp() : initializeApp({
    apiKey: firebaseConfig.apiKey,
    authDomain: firebaseConfig.authDomain,
    projectId: firebaseConfig.projectId,
    storageBucket: firebaseConfig.storageBucket,
    messagingSenderId: firebaseConfig.messagingSenderId,
    appId: firebaseConfig.appId,
  });
};

const urlCache = new Map<string, string>();
const DIRECT_SRC_PATTERN = /^(https?:|data:|blob:)/i;

export const isDirectImageSrc = (value: string): boolean => DIRECT_SRC_PATTERN.test(value);

export const getCachedImageUrl = (value?: string | null): string | undefined => {
  if (!value) return undefined;
  return isDirectImageSrc(value) ? value : urlCache.get(value);
};

export async function resolveImageUrl(value: string): Promise<string> {
  if (isDirectImageSrc(value)) return value;
  const cached = urlCache.get(value);
  if (cached) return cached;
  const url = await getDownloadURL(ref(getStorage(getFirebaseApp()), value));
  urlCache.set(value, url);
  return url;
}
