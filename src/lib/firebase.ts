import { initializeApp } from "firebase/app";
import { getAuth, signInAnonymously } from "firebase/auth";
import { getDatabase, onValue, ref, type Database } from "firebase/database";

const FIREBASE_CONFIG = {
  apiKey: "AIzaSyBn0acPnIhTU1VIvtPc7gj67Bh5u2ptlNw",
  authDomain: "teamquizpowerfulcode.firebaseapp.com",
  databaseURL: "https://teamquizpowerfulcode-default-rtdb.firebaseio.com",
  projectId: "teamquizpowerfulcode",
  storageBucket: "teamquizpowerfulcode.firebasestorage.app",
  messagingSenderId: "92625382538",
  appId: "1:92625382538:web:038d2e988a3355922b1173",
  measurementId: "G-7SF154HNHS",
};

export interface Backend {
  db: Database;
  uid: string;
  /** Hora del servidor aproximada = Date.now() + offset */
  getOffset: () => number;
}

export async function connectBackend(): Promise<Backend> {
  const app = initializeApp(FIREBASE_CONFIG);
  const db = getDatabase(app);
  let offset = 0;
  onValue(ref(db, ".info/serverTimeOffset"), (s) => {
    offset = s.val() || 0;
  });
  const auth = getAuth(app);
  await auth.authStateReady();
  const uid = auth.currentUser?.uid ?? (await signInAnonymously(auth)).user.uid;
  return { db, uid, getOffset: () => offset };
}
