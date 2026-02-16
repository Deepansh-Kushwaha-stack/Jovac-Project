import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "AIzaSyDN98HTWMn0iA8KtSJtheyeNQ63Vhykn88",
  authDomain: "hirebridge-fc6d1.firebaseapp.com",
  projectId: "hirebridge-fc6d1",
  storageBucket: "hirebridge-fc6d1.firebasestorage.app",
  messagingSenderId: "553953087524",
  appId: "1:553953087524:web:991d746be068281da248b1"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

export default app;