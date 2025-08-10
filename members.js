// ✅ Firebase Imports
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";
import {
  getAuth,
  onAuthStateChanged,
  signOut,
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";
import {
  getFirestore,
  collection,
  getDocs,
  doc,
  deleteDoc,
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

// ✅ Protect the Page — Only for Admin
let allMemberData = []; // Store all fetched members

onAuthStateChanged(auth, (user) => {
  if (!user || user.email !== "fightersadmin@gmail.com") {
    alert("Access Denied! Redirecting...");
    window.location.href = "index.html";
  } else {
    console.log("✅ Admin Authenticated");
    loadAdminStats();
    loadMembers();
  }
});

// 🔄 Load Members
async function loadMembers() {
  const memberRef = collection(db, "members");
  const snapshot = await getDocs(memberRef);
  allMemberData = []; // reset

  snapshot.forEach((doc) => {
    const data = doc.data();
    allMemberData.push({ ...data, id: doc.id });
  });

  displayMembers(allMemberData); // initial display
}

// Show filtered members
function filterMembers(type) {
  let filtered = [];

  switch (type) {
    case "active":
      filtered = allMemberData.filter((m) => m.active);
      break;
    case "paid":
      filtered = allMemberData.filter((m) => m.feesPaid);
      break;
    case "pending":
      filtered = allMemberData.filter((m) => !m.feesPaid);
      break;
    default:
      filtered = allMemberData;
  }

  // Update active button UI
  document
    .querySelectorAll("#filter-buttons button")
    .forEach((btn) => btn.classList.remove("active"));
  const activeBtn = document.querySelector(
    `#filter-buttons button[onclick*="${type}"]`
  );
  if (activeBtn) activeBtn.classList.add("active");

  displayMembers(filtered);
}

window.filterMembers = filterMembers;

function displayMembers(members) {
  const div = document.getElementById("admin-members-table");

  let html = `
  <h3 style="text-align: center; color: #f39c12;">Members List</h3>
  <table style="width: 100%; background: white; color: black;">
    <thead>
      <tr>
        <th>Name</th>
        <th>Email</th>
        <th>Plan</th>
        <th>Start Date</th>
        <th>Fees Paid</th>
        <th>Active</th>
        <th>Delete</th>
      </tr>
    </thead>
    <tbody>
`;

  members.forEach((data, index) => {
    html += `
        <tr>
          <td>${data.name}</td>
          <td>${data.email}</td>
          <td>${data.plan}</td>
          <td>${data.startDate?.toDate().toLocaleDateString() || ""}</td>
          <td>${data.feesPaid ? "✅" : "❌"}</td>
          <td>${data.active ? "✅" : "❌"}</td>
          <td>
            <button onclick="deleteMember(${index})" style="padding: 6px 12px; background: crimson; color: white; border: none; border-radius: 6px; cursor: pointer;">🗑️ Delete</button>
          </td>
        </tr>`;
  });

  html += `</tbody></table>`;
  div.innerHTML = html;
}

// ❌ Delete Member
function deleteMember(index) {
  const confirmDelete = confirm("Are you sure you want to delete this member?");
  if (!confirmDelete) return;

  const member = allMemberData[index];
  const memberId = member.id;

  deleteDoc(doc(db, "members", memberId))
    .then(() => {
      alert("Member deleted");
      loadMembers();
    })
    .catch((error) => {
      console.error("Error deleting member:", error);
    });
}
window.deleteMember = deleteMember;

// 📊 Load Admin Stats
async function loadAdminStats() {
  const snapshot = await getDocs(collection(db, "members"));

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
}

// 🔓 Logout
function logoutAdmin() {
  signOut(auth)
    .then(() => {
      window.location.href = "auth.html";
    })
    .catch((error) => {
      console.error("Logout failed", error);
    });
}
window.logoutAdmin = logoutAdmin;

const adminEmail = "fightersadmin@gmail.com";

onAuthStateChanged(auth, (user) => {
  if (user && user.email === adminEmail) {
    document.getElementById("join-btn").style.display = "none";
    document.getElementById("logout-btn").style.display = "inline-block";
  } else {
    document.getElementById("logout-btn").style.display = "none";
  }
});
