// ✅ Firebase Setup
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";
import {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";
import {
  getFirestore,
  doc,
  setDoc,
  serverTimestamp,
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

// ✅ Firebase Config
const firebaseConfig = {
  apiKey: "AIzaSyA10Ij_B9S6SbYSRcMYr4xSGUKNrv16Ai0",
  authDomain: "fighters-fitness.firebaseapp.com",
  projectId: "fighters-fitness",
  storageBucket: "fighters-fitness.appspot.com",
  messagingSenderId: "820585021648",
  appId: "1:820585021648:web:336ec64988767fb9fe5ed5",
  measurementId: "G-HXCFLEHXSQ",
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// ✅ Login Function
function login() {
  const email = document.getElementById("login-email").value;
  const pass = document.getElementById("login-password").value;

  signInWithEmailAndPassword(auth, email, pass)
    .then(() => {
      window.location.href = "index.html";
    })
    .catch((error) => {
      document.getElementById("login-msg").innerText = error.message;
    });
}

// ✅ Register Function
async function register() {
  const name = document.getElementById("reg-name").value;
  const email = document.getElementById("reg-email").value;
  const pass = document.getElementById("reg-password").value;

  if (!name || !email || !pass) {
    document.getElementById("reg-msg").innerText = "Please fill all fields.";
    return;
  }

  try {
    const userCred = await createUserWithEmailAndPassword(auth, email, pass);
    const user = userCred.user;

    await setDoc(doc(db, "members", user.uid), {
      name,
      email,
      plan: "BASIC",
      startDate: serverTimestamp(),
      feesPaid: false,
      active: true,
    });

    document.getElementById("reg-msg").style.color = "lightgreen";
    document.getElementById("reg-msg").innerText =
      "Registered successfully! Please log in.";
  } catch (error) {
    document.getElementById("reg-msg").innerText = error.message;
  }
}

// ✅ Hook buttons
document.addEventListener("DOMContentLoaded", () => {
  const regBtn = document.getElementById("register-btn");
  const loginBtn = document.getElementById("login-btn");

  if (regBtn) regBtn.addEventListener("click", register);
  if (loginBtn) loginBtn.addEventListener("click", login);
});
