import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import {
  initializeAuth,
  browserSessionPersistence,
  browserPopupRedirectResolver,
} from "firebase/auth";

try {
  if (typeof indexedDB !== "undefined" && indexedDB.databases) {
    indexedDB
      .databases()
      .then((dbs) => {
        dbs.forEach((d) => {
          if (d.name && d.name.startsWith("firestore/")) {
            indexedDB.deleteDatabase(d.name);
          }
        });
      })
      .catch(() => {});
  }
} catch {}

const firebaseConfig = {
  apiKey: "AIzaSyAVhERz-j8PUI6OdcY0ywe1NEcuD2w1HLg",
  authDomain: "medhapuls.firebaseapp.com",
  projectId: "medhapuls",
  storageBucket: "medhapuls.firebasestorage.app",
  messagingSenderId: "72492020447",
  appId: "1:72492020447:web:490b6ea98f295b9576ef6a",
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = initializeAuth(app, {
  persistence: browserSessionPersistence,
  popupRedirectResolver: browserPopupRedirectResolver,
});
