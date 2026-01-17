// lib/firebase.js

import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getDatabase } from "firebase/database";

// --- SECURE FIREBASE CONFIGURATION ---
// IMPORTANT: This configuration now reads secrets from Vercel's Environment Variables
// The keys must be set in Vercel with the prefix NEXT_PUBLIC_

const firebaseConfig = {
    // You MUST provide the actual secret value for this key in Vercel
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY, 
    
    // You MUST provide the actual secret value for this key in Vercel
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN, 
    
    // You MUST provide the actual secret value for this key in Vercel
    databaseURL: process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL,
    
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,

    // Note: If you use Measurement ID (G-XXXX), you would also include it like this:
    // measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
};

// --- INITIALIZE AND EXPORT FIREBASE SERVICES ---

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize and export services
export const auth = getAuth(app);
export const database = getDatabase(app);

// We export 'app' as well, just in case, but we'll
// primarily use the 'auth' and 'database' exports.
export default app;