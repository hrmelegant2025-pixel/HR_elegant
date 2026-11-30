// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyDxW6y9YzrPK0hSl2LcHOQReJVZP9loZXo",
  authDomain: "hreis-9c806.firebaseapp.com",
  databaseURL: "https://hreis-9c806-default-rtdb.firebaseio.com",
  projectId: "hreis-9c806",
  storageBucket: "hreis-9c806.firebasestorage.app",
  messagingSenderId: "136222997575",
  appId: "1:136222997575:web:43e743788f1d6b4b5b4562",
  measurementId: "G-BBCPP0476G"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
