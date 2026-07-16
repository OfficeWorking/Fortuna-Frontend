
import { initializeApp, getApps, getApp } from "firebase/app";
import { getDatabase, connectDatabaseEmulator } from "firebase/database";
import { getAuth, connectAuthEmulator } from "firebase/auth";

// const firebaseConfig = {
//     apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
//     authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
//     databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL,
//     projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
//     storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
//     messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
//     appId: import.meta.env.VITE_FIREBASE_APP_ID,
// };
const firebaseConfig = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID
};



// Initialize Firebase (guard against double-init under Vite HMR)
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const rtdb = getDatabase(app);
export const auth = getAuth(app);

// Local development: route Auth + Realtime Database to the Firebase Local
// Emulator Suite so NOTHING touches a real Firebase project. Enabled only when
// VITE_USE_FIREBASE_EMULATOR=true, so production builds are unaffected.
if (import.meta.env.VITE_USE_FIREBASE_EMULATOR === "true") {
    try {
        connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
        connectDatabaseEmulator(rtdb, "127.0.0.1", 9000);
        // eslint-disable-next-line no-console
        console.info("[firebase] Connected to LOCAL emulators (auth :9099, rtdb :9000).");
    } catch (err) {
        // connect* throws if called twice (e.g. HMR re-run) — safe to ignore.
        // eslint-disable-next-line no-console
        console.warn("[firebase] Emulator already connected or unavailable:", err);
    }
}
