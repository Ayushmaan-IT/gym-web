// ✅ Import Firebase SDKs
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";
import {
  getAuth,
  onAuthStateChanged,
  signOut,
  createUserWithEmailAndPassword,
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";
import {
  getFirestore,
  collection,
  getDocs,
  doc,
  setDoc,
  deleteDoc,
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

// ✅ Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyA10Ij_B9S6SbYSRcMYr4xSGUKNrv16Ai0",
  authDomain: "fighters-fitness.firebaseapp.com",
  projectId: "fighters-fitness",
  storageBucket: "fighters-fitness.appspot.com",
  messagingSenderId: "820585021648",
  appId: "1:820585021648:web:336ec64988767fb9fe5ed5",
  measurementId: "G-HXCFLEHXSQ",
};

// ✅ Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// 🔐 Auth & Admin Tools
document.addEventListener("DOMContentLoaded", () => {
  const joinBtn = document.getElementById("join-btn");
  const logoutBtn = document.getElementById("logout-btn");
  const adminNav = document.getElementById("admin-nav-link");
  const adminBanner = document.getElementById("admin-banner");

  onAuthStateChanged(auth, (user) => {
    if (!user) {
      window.location.href = "auth.html";
    } else {
      console.log("Logged in as:", user.email);
      loadReceipts();

      const isAdmin =
        user.email?.trim().toLowerCase() === "fightersadmin@gmail.com";
      if (isAdmin) {
        console.log("✅ Admin logged in");
        if (adminBanner) adminBanner.style.display = "block";
        if (adminNav) adminNav.style.display = "list-item"; // important fix!
        if (joinBtn) joinBtn.style.display = "none";
        if (logoutBtn) logoutBtn.style.display = "inline-block";

        alert("Welcome Admin! Use 'View Members' from the navbar.");
      } else {
        if (joinBtn) joinBtn.style.display = "none";
        if (logoutBtn) logoutBtn.style.display = "inline-block";
      }
    }
  });
});

// 📱 Mobile Menu
let menu = document.querySelector("#menu-icon");
let navbar = document.querySelector(".navbar");

menu.onclick = () => {
  menu.classList.toggle("bx-x");
  navbar.classList.toggle("active");
};

window.onscroll = () => {
  menu.classList.remove("bx-x");
  navbar.classList.remove("active");
};

// ✍️ Typed.js
const typed = new Typed(".multiple-text", {
  strings: [
    "Physical Fitness",
    "Weight Gain",
    "Strength Training",
    "Fat Lose",
    "Weight Lifting",
    "Running",
  ],
  typeSpeed: 60,
  backSpeed: 60,
  backDelay: 1000,
  loop: true,
});

// 📄 Static Receipts
const receipts = [
  {
    id: "RCP001",
    date: "2025-06-01",
    amount: "$100",
    status: "Paid",
    file: "receipts/rcp001.pdf",
  },
  {
    id: "RCP002",
    date: "2025-07-01",
    amount: "$100",
    status: "Paid",
    file: "receipts/rcp002.pdf",
  },
];

// 🧾 Load Receipts
function loadReceipts() {
  const receiptTable = document.getElementById("receipt-data");
  if (!receiptTable) return;

  receipts.forEach((receipt) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${receipt.id}</td>
      <td>${receipt.date}</td>
      <td>${receipt.amount}</td>
      <td>${receipt.status}</td>
      <td><a href="${receipt.file}" target="_blank">Download</a></td>
    `;
    receiptTable.appendChild(row);
  });
}

// 🔄 Admin: Load Members
window.loadMembers = async function () {
  const memberRef = collection(db, "members");
  const snapshot = await getDocs(memberRef);
  const div = document.getElementById("admin-members-table");

  let html = `<h3>Members List</h3><table border="1" cellpadding="8" style="width: 100%; background: white; color: black;">
    <tr>
      <th>Name</th>
      <th>Email</th>
      <th>Plan</th>
      <th>Start Date</th>
      <th>Fees Paid</th>
      <th>Active</th>
    </tr>`;

  snapshot.forEach((doc) => {
    const data = doc.data();
    html += `
      <tr>
        <td>${data.name}</td>
        <td>${data.email}</td>
        <td>${data.plan}</td>
        <td>${data.startDate?.toDate().toLocaleDateString() || ""}</td>
        <td>${data.feesPaid ? "✅" : "❌"}</td>
        <td>${data.active ? "✅" : "❌"}</td>
      </tr>`;
  });

  html += "</table>";
  div.innerHTML = html;
};

// 📊 Admin Stats
window.loadAdminStats = async function () {
  const memberRef = collection(db, "members");
  const snapshot = await getDocs(memberRef);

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
  });

  document.getElementById("total").innerText = total;
  document.getElementById("active").innerText = active;
  document.getElementById("paid").innerText = paid;
  document.getElementById("pending").innerText = pending;
};

// ❌ Delete Member
window.deleteMember = async function (id) {
  if (!confirm("Are you sure you want to delete this member?")) return;
  try {
    await deleteDoc(doc(db, "members", id));
    alert("Member deleted successfully!");
    loadMembers();
  } catch (error) {
    console.error("Error deleting member:", error);
    alert("Failed to delete member.");
  }
};

// ✅ Admin Logout
window.logoutAdmin = function () {
  signOut(auth)
    .then(() => {
      window.location.href = "auth.html";
    })
    .catch((error) => {
      console.error("Logout Error", error);
    });
};

// ✅ Register Function (if needed outside auth.js)
window.registerUser = async function () {
  const name = document.getElementById("reg-name").value.trim();
  const email = document.getElementById("reg-email").value.trim();
  const password = document.getElementById("reg-password").value;

  if (!name || !email || !password) {
    alert("Please fill out all fields.");
    return;
  }

  try {
    const userCred = await createUserWithEmailAndPassword(
      auth,
      email,
      password
    );
    const user = userCred.user;

    await setDoc(doc(db, "members", user.uid), {
      name,
      email,
      plan: "",
      startDate: new Date(),
      feesPaid: false,
      active: true,
    });

    alert("Registered successfully!");
    window.location.href = "index.html";
  } catch (err) {
    console.error("Registration failed:", err);
    alert(err.message);
  }
};
