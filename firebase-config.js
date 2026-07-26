// Firebase project configuration for Portfolio-Shristi-2006
// Note: these values are safe to expose publicly — Firebase's actual
// security is enforced by Firestore Security Rules and Authentication,
// not by hiding this config.
const firebaseConfig = {
  apiKey: "AIzaSyDo1UVj5ff14vuzFKOaGD2eEKanYMNMEZ4",
  authDomain: "portfolio-shristi-2006.firebaseapp.com",
  projectId: "portfolio-shristi-2006",
  storageBucket: "portfolio-shristi-2006.firebasestorage.app",
  messagingSenderId: "847714148073",
  appId: "1:847714148073:web:9fc8b40625916f6ab45a78",
  measurementId: "G-5TN3G3PS5Z"
};

firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();
