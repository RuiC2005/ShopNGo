import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyBafTJPkrFQZqhiVuVcHdb5Xc3mhmwtMXI",
  authDomain: "team-10-8d9a7.firebaseapp.com",
  projectId: "team-10-8d9a7",
  storageBucket: "team-10-8d9a7.firebasestorage.app",
  messagingSenderId: "656051985092",
  appId: "1:656051985092:web:c0ab30d445c2ffe26a4791"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);

/* NEW */
export const storage = getStorage(app);