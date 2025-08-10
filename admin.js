import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";
import {
  getAuth,
  onAuthStateChanged,
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";
import {
  getFirestore,
  collection,
  getDocs,
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

// Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyA10Ij_B9S6SbYSRcMYr4xSGUKNrv16Ai0",
  authDomain: "fighters-fitness.firebaseapp.com",
  projectId: "fighters-fitness",
  storageBucket: "fighters-fitness.firebasestorage.app",
  messagingSenderId: "820585021648",
  appId: "1:820585021648:web:336ec64988767fb9fe5ed5",
  measurementId: "G-HXCFLEHXSQ",
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// 🔐 Wait for auth state to confirm user
onAuthStateChanged(auth, (user) => {
  if (!user || user.email !== "fightersadmin@gmail.com") {
    // Not logged in or not admin
    window.location.href = "auth.html";
  } else {
    // Logged in as admin
    loadMembers();
  }
});

// ✅ Load members only if admin is authenticated
async function loadMembers() {
  const memberRef = collection(db, "members");
  const snapshot = await getDocs(memberRef);
  const tbody = document.getElementById("member-table");

  let total = 0,
    active = 0,
    paid = 0,
    pending = 0;

  snapshot.forEach((doc) => {
    const data = doc.data();
    total++;
    if (data.active) active++;
    if (data.feesPaid) paid++;
    else pending++;

    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${data.name}</td>
      <td>${data.email}</td>
      <td>${data.plan}</td>
      <td>${data.startDate?.toDate().toLocaleDateString() || ""}</td>
      <td>${data.feesPaid ? "✅" : "❌"}</td>
      <td>${data.active ? "✅" : "❌"}</td>
    `;
    tbody.appendChild(row);
  });

  document.getElementById("total").innerText = total;
  document.getElementById("active").innerText = active;
  document.getElementById("paid").innerText = paid;
  document.getElementById("pending").innerText = pending;
}
