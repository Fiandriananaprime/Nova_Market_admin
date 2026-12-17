
import { initializeApp } from "firebase/app";
import { getStorage } from "firebase/storage";
import { firebaseConfig } from "./config";
import { getMessaging, isSupported } from "firebase/messaging/sw";

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const storage = getStorage(app);

export async function getPushMessaging() {
  if (typeof window === "undefined") return null;
  if (!(await isSupported())) return null;

  return getMessaging(app);
}