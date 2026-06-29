// Firebase initialization for Prime Health Consult.
// To connect to your real Firebase project, replace the values below with your
// own Firebase Web App config from the Firebase Console (Project Settings).
// This module uses Firestore + Anonymous Auth only — NO Firebase Storage,
// which keeps it within the Firebase Free (Spark) plan limits.

import { initializeApp, getApps, type FirebaseApp } from "firebase/app";
import {
  getAuth,
  signInAnonymously,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  type Auth,
  type User,
} from "firebase/auth";
import {
  getFirestore,
  type Firestore,
} from "firebase/firestore";

// Firebase configuration for Prime Health Consult
const firebaseConfig = {
  apiKey: "AIzaSyAl7aDEHCTo2kTW9lozip4lvGjjt6pCTLU",
  authDomain: "medical-academic-app.firebaseapp.com",
  projectId: "medical-academic-app",
  storageBucket: "medical-academic-app.firebasestorage.app",
  messagingSenderId: "638151576922",
  appId: "1:638151576922:web:e60031c05a92ed897d3763",
};
// Detect whether real credentials have been provided. If not, the app will run
// in "demo mode" using localStorage so you can still preview the full UX.
export const isFirebaseConfigured =
  !firebaseConfig.apiKey.startsWith("YOUR_") &&
  !firebaseConfig.projectId.startsWith("YOUR_");

let app: FirebaseApp | null = null;
let _auth: Auth | null = null;
let _db: Firestore | null = null;

if (isFirebaseConfigured) {
  app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
  _auth = getAuth(app);
  _db = getFirestore(app);
}

export const auth = _auth;
export const db = _db;

export {
  signInAnonymously,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
};
export type { User };
