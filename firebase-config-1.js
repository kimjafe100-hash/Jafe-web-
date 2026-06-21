/* ============================================================
   JAFE — Firebase configuration
   This connects the site to the JAFE-100 Firebase project
   (Authentication + Firestore Database).
   ============================================================ */

const firebaseConfig = {
  apiKey: "AIzaSyATLXc5WfE5V9ibE9OMOxHA37My2rxu2u0",
  authDomain: "jafe-100.firebaseapp.com",
  projectId: "jafe-100",
  storageBucket: "jafe-100.firebasestorage.app",
  messagingSenderId: "684353199907",
  appId: "1:684353199907:web:12328612ef110f42057696",
  measurementId: "G-76VMV2KXXY"
};

firebase.initializeApp(firebaseConfig);

// Expose shared instances for app.js to use
window.jafeAuth = firebase.auth();
window.jafeDb = firebase.firestore();
