// Firebase configuration and initialization
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, 
         createUserWithEmailAndPassword, 
         signInWithEmailAndPassword, 
         signInWithPopup, 
         GoogleAuthProvider, 
         signOut, 
         onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAEuYx2Y2kKVUD-bgWfYG9HTOzZbNiVsKs",
  authDomain: "rubik-course.firebaseapp.com",
  projectId: "rubik-course",
  storageBucket: "rubik-course.firebasestorage.app",
  messagingSenderId: "532748331201",
  appId: "1:532748331201:web:fad1f6159349c4fac24c40",
  measurementId: "G-6KR5N712YN"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

// Export auth functions for use in other modules
export { 
  auth, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signInWithPopup, 
  googleProvider, 
  signOut, 
  onAuthStateChanged 
};