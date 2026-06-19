// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyBrzjnBOWvmUahppTt54OsT9NYP9PBxtH4",
  authDomain: "gdhsystems.firebaseapp.com",
  projectId: "gdhsystems",
  storageBucket: "gdhsystems.firebasestorage.app",
  messagingSenderId: "967909872572",
  appId: "1:967909872572:web:534862a771db95b90691b9"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

export { app, auth, db, storage };