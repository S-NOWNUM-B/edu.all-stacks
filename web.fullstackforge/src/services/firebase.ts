import { initializeApp, getApps, cert } from "firebase-admin/app";
import { getFirestore, Firestore } from "firebase-admin/firestore";

// Проверка наличия валидных credentials
const hasValidCredentials = () => {
  const projectId = process.env.FIREBASE_PROJECT_ID;
