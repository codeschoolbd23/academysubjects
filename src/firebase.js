import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBa56xU5Htpmf8Fm0AqQYhkkIttWZwc-VM",
  authDomain: "noton-sohopathi.firebaseapp.com",
  projectId: "noton-sohopathi",
  storageBucket: "noton-sohopathi.firebasestorage.app",
  messagingSenderId: "450085492627",
  appId: "1:450085492627:web:ae7873739fc142885d3a66",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
export default app;