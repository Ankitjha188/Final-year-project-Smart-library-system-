import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Your Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyBVRkCW8EOlp6RhWoF1WxGHK9ciofDRaYQ",
  authDomain: "smart-library-system-afae6.firebaseapp.com",
  projectId: "smart-library-system-afae6",
  storageBucket: "smart-library-system-afae6.firebasestorage.app",
  messagingSenderId: "779128054647",
  appId: "1:779128054647:web:5dfb1e5180f0c6531d3772"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// 🔥 EXPORT SERVICES (IMPORTANT)
export const auth = getAuth(app);
export const db = getFirestore(app); 