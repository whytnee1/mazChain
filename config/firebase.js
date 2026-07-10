import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { getAuth } from "firebase/auth"; // 1. Add this import

const firebaseConfig = {
  apiKey: "AIzaSyAFOSy4ji9KY9QjCgNVfXEBSOJw7sLiOQY",
  authDomain: "mazchain.firebaseapp.com",
  projectId: "mazchain",
  storageBucket: "mazchain.firebasestorage.app",
  messagingSenderId: "68737712177",
  appId: "1:68737712177:web:3bb3ba3aa6b76f10781510"
};

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

const db = getFirestore(app);
const storage = getStorage(app);
const auth = getAuth(app); // 2. Initialize and store the auth instance

// 3. Add 'auth' to your exports
export { app, db, storage, auth };