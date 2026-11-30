/**
 * HR Elegant — Firebase Configuration
 *
 * HOW TO CONNECT YOUR LIVE FIREBASE PROJECT:
 * 1. Create a free Firebase project at https://console.firebase.google.com
 * 2. Enable Authentication (Email/Password), Cloud Firestore, and Firebase Storage.
 * 3. Register a Web App in Firebase Project Settings and paste your config values below.
 * 4. Commit this file to GitHub — GitHub Pages will automatically serve your live app!
 *
 * NOTE: Leaving these values empty automatically runs the system in "Demo Mode"
 * (using browser localStorage with realistic school sample data).
 * You can also paste your Firebase config inside the app's Settings page to test live.
 */

export const REPO_FIREBASE_CONFIG = {
  apiKey: "AIzaSyDxW6y9YzrPK0hSl2LcHOQReJVZP9loZXo",
  authDomain: "hreis-9c806.firebaseapp.com",
  projectId: "hreis-9c806",
  storageBucket: "hreis-9c806.firebasestorage.app",
  messagingSenderId: "136222997575",
  appId: "1:136222997575:web:43e743788f1d6b4b5b4562",
  measurementId: "G-BBCPP0476G"
};

const RUNTIME_CONFIG_KEY = "hr_elegant_firebase_config_v1";

export function getActiveFirebaseConfig() {
  if (isValidFirebaseConfig(REPO_FIREBASE_CONFIG)) {
    return { config: REPO_FIREBASE_CONFIG, source: "repo" };
  }
  try {
    const saved = localStorage.getItem(RUNTIME_CONFIG_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (isValidFirebaseConfig(parsed)) {
        return { config: parsed, source: "local" };
      }
    }
  } catch {
    // Ignore malformed localStorage entries
  }
  return { config: null, source: "none" };
}

export function saveRuntimeFirebaseConfig(config) {
  if (!isValidFirebaseConfig(config)) {
    throw new Error("Invalid Firebase config: apiKey, authDomain, and projectId are required.");
  }
  localStorage.setItem(RUNTIME_CONFIG_KEY, JSON.stringify({
    apiKey: String(config.apiKey || "").trim(),
    authDomain: String(config.authDomain || "").trim(),
    projectId: String(config.projectId || "").trim(),
    storageBucket: String(config.storageBucket || "").trim(),
    messagingSenderId: String(config.messagingSenderId || "").trim(),
    appId: String(config.appId || "").trim()
  }));
}

export function clearRuntimeFirebaseConfig() {
  localStorage.removeItem(RUNTIME_CONFIG_KEY);
}

export function isValidFirebaseConfig(cfg) {
  return Boolean(
    cfg &&
    typeof cfg === "object" &&
    cfg.apiKey &&
    cfg.authDomain &&
    cfg.projectId &&
    !String(cfg.apiKey).startsWith("YOUR_")
  );
}
