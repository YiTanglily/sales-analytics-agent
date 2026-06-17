import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBaMwmnxJcEzSyNO8WWceczaFKQ3nwThsE",
  authDomain: "sales-analytics-agent-690bf.firebaseapp.com",
  projectId: "sales-analytics-agent-690bf",
  storageBucket: "sales-analytics-agent-690bf.firebasestorage.app",
  messagingSenderId: "837840148051",
  appId: "1:837840148051:web:e22501738185d19977d8a6"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);