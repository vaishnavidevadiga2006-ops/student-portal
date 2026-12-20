// ============================================================================
// 1. FIREBASE CONFIGURATION (PASTE YOUR OWN CONFIG HERE)
// ============================================================================
// Instructions:
// 1. Go to the Firebase Console (https://console.firebase.google.com/).
// 2. Open your project -> Project Settings -> Your apps -> Web app.
// 3. Copy your firebaseConfig object and paste its values below.
const firebaseConfig = {
  apiKey: "AIzaSyB7yZCitBb--f7B9KKWYAuZe0MFvowwGTc",
  authDomain: "student-portal-c1c16.firebaseapp.com",
  projectId: "student-portal-c1c16",
  storageBucket: "student-portal-c1c16.firebasestorage.app",
  messagingSenderId: "283367274618",
  appId: "1:283367274618:web:852e5dc80f7e6f853aa3c3"
};

// ============================================================================
// 2. DEFAULT ADMIN LOGIN CREDENTIALS
// ============================================================================
// Change the default username or password below if you want different defaults.
// Note: If the admin changes the password inside the dashboard, the new
// password is saved in the browser's localStorage and overrides the default.
const DEFAULT_ADMIN_CREDENTIALS = {
  username: "vaishnavi",
  password: "fresher"
};

// Key used in localStorage to store an updated admin password
const ADMIN_PASSWORD_STORAGE_KEY = "sdp_admin_password";

// ============================================================================
// 3. IMPORT FIREBASE MODULAR SDK FROM THE CDN
// ============================================================================
// initializeApp connects our web page to our Firebase project.
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";

// Import the Firestore functions we need to read, create, update, and delete documents.
import {
  getFirestore,
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  deleteDoc
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

// Initialize Firebase using the config object at the top of this file.
const app = initializeApp(firebaseConfig);

// Get a reference to the Cloud Firestore database service.
const db = getFirestore(app);

// Create a reference to the "students" collection in Firestore.
// Each student document inside this collection uses their register number as its ID.
const studentsCollectionRef = collection(db, "students");

// ============================================================================
// 4. CONSTANTS & IN-MEMORY STATE
// ============================================================================
const SUBJECTS = [
  { key: "english", label: "English" },
  { key: "maths", label: "Maths" },
  { key: "science", label: "Science" },
  { key: "socialScience", label: "Social Science" },
  { key: "hindi", label: "Hindi" }
];

const PASS_MARK_PER_SUBJECT = 35;
const MAX_MARK_PER_SUBJECT = 100;
const MAX_PHOTO_BYTES = 500 * 1024; // 500 KB limit

// Simple built-in SVG avatar used when a student has no uploaded photo
const DEFAULT_AVATAR =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <rect width="120" height="120" fill="#e2e8f0"/>
      <circle cx="60" cy="44" r="22" fill="#94a3b8"/>
      <path d="M22 106c4-22 20-34 38-34s34 12 38 34" fill="#94a3b8"/>
    </svg>`
  );

// App state kept in memory while the page is open
let allStudents = [];
let editingRegNo = null; // Holds register number when editing an existing student
let pendingPhotoDataUrl = ""; // Holds base64 image string for the Add/Edit form

// ============================================================================
// 5. DOM ELEMENT REFERENCES
// ============================================================================
const el = {
  configWarning: document.getElementById("firebase-config-warning"),
  headerActions: document.getElementById("header-actions"),
  headerUserBadge: document.getElementById("header-user-badge"),
  logoutBtn: document.getElementById("logout-btn"),

  // Views
  loginView: document.getElementById("login-view"),
  studentDashboard: document.getElementById("student-dashboard"),
  adminDashboard: document.getElementById("admin-dashboard"),

  // Login tabs & forms
  tabStudentLogin: document.getElementById("tab-student-login"),
  tabAdminLogin: document.getElementById("tab-admin-login"),
  studentLoginForm: document.getElementById("student-login-form"),
  studentLoginName: document.getElementById("student-login-name"),
  studentLoginReg: document.getElementById("student-login-reg"),
  studentLoginStatus: document.getElementById("student-login-status"),
  studentLoginSubmit: document.getElementById("student-login-submit"),

  adminLoginForm: document.getElementById("admin-login-form"),
  adminLoginUsername: document.getElementById("admin-login-username"),
  adminLoginPassword: document.getElementById("admin-login-password"),
  adminLoginStatus: document.getElementById("admin-login-status"),

  // Student dashboard
  printMarksBtn: document.getElementById("print-marks-btn"),
  sdPhoto: document.getElementById("sd-photo"),
  sdName: document.getElementById("sd-name"),
  sdReg: document.getElementById("sd-reg"),
  sdClass: document.getElementById("sd-class"),
  sdSection: document.getElementById("sd-section"),
  sdResultBadge: document.getElementById("sd-result-badge"),
  sdMarksBody: document.getElementById("sd-marks-body"),
  sdTotal: document.getElementById("sd-total"),
  sdPercentage: document.getElementById("sd-percentage"),
  sdResult: document.getElementById("sd-result"),
  printDate: document.getElementById("print-date"),

  // Admin dashboard
  refreshStudentsBtn: document.getElementById("refresh-students-btn"),
  openPasswordModalBtn: document.getElementById("open-password-modal-btn"),
  statTotal: document.getElementById("stat-total"),
  statPassed: document.getElementById("stat-passed"),
  statFailed: document.getElementById("stat-failed"),
  adminStatusBanner: document.getElementById("admin-status-banner"),

  // Admin student form
  studentFormTitle: document.getElementById("student-form-title"),
  studentForm: document.getElementById("student-form"),
  stuName: document.getElementById("stu-name"),
  stuReg: document.getElementById("stu-reg"),
  stuRegHint: document.getElementById("stu-reg-hint"),
  stuClass: document.getElementById("stu-class"),
  stuSection: document.getElementById("stu-section"),
  stuPhoto: document.getElementById("stu-photo"),
  stuPhotoPreview: document.getElementById("stu-photo-preview"),
  removePhotoBtn: document.getElementById("remove-photo-btn"),
  markEnglish: document.getElementById("mark-english"),
  markMaths: document.getElementById("mark-maths"),
  markScience: document.getElementById("mark-science"),
  markSocial: document.getElementById("mark-social"),
  markHindi: document.getElementById("mark-hindi"),
  studentFormStatus: document.getElementById("student-form-status"),
  saveStudentBtn: document.getElementById("save-student-btn"),
  cancelEditBtn: document.getElementById("cancel-edit-btn"),

  // Admin table & search
  searchInput: document.getElementById("search-input"),
  tableCount: document.getElementById("table-count"),
  tableLoading: document.getElementById("table-loading"),
  tableEmpty: document.getElementById("table-empty"),
  studentsTableWrapper: document.getElementById("students-table-wrapper"),
  studentsTableBody: document.getElementById("students-table-body"),

  // Change password modal
  passwordModal: document.getElementById("password-modal"),
  closePasswordModalBtn: document.getElementById("close-password-modal-btn"),
  cancelPasswordModalBtn: document.getElementById("cancel-password-modal-btn"),
  passwordForm: document.getElementById("password-form"),
  currentPassword: document.getElementById("current-password"),
  newPassword: document.getElementById("new-password"),
  confirmPassword: document.getElementById("confirm-password"),
  passwordFormStatus: document.getElementById("password-form-status")
};

// ============================================================================
// 6. HELPER FUNCTIONS
// ============================================================================

// Check whether the user has replaced the placeholder Firebase config yet
function isFirebaseConfigured() {
  return (
    firebaseConfig.apiKey &&
    firebaseConfig.projectId &&
    !firebaseConfig.apiKey.startsWith("YOUR_") &&
    !firebaseConfig.projectId.startsWith("YOUR_")
  );
}

// Show or hide a status message box ("info", "success", or "error")
function showStatus(boxElement, message, type = "info") {
  boxElement.textContent = message;
  boxElement.className = `status-box status-${type}`;
}

function hideStatus(boxElement) {
  boxElement.textContent = "";
  boxElement.className = "status-box hidden";
}

// Translate Firebase errors into clear, beginner-friendly messages
function formatFirestoreError(error) {
  if (!isFirebaseConfigured()) {
    return "Firebase is not configured yet. Please paste your firebaseConfig in script.js.";
  }

  const code = error && error.code ? error.code : "";
  if (code === "permission-denied") {
    return "Firestore permission denied. Check your Firestore Security Rules in the Firebase Console.";
  }
  if (code === "unavailable") {
    return "Could not reach Firestore. Please check your internet connection and try again.";
  }
  if (code === "invalid-argument") {
    return "Invalid data sent to Firestore. Please check your inputs (register number cannot include '/').";
  }

  return error && error.message
    ? `Firestore error: ${error.message}`
    : "An unexpected Firestore error occurred. Please try again.";
}

// Normalize register numbers by trimming spaces and uppercasing
// so "reg101" and "REG101" map to the same Firestore document ID.
function normalizeRegNo(rawRegNo) {
  return rawRegNo.trim().toUpperCase();
}

// Safely pick a valid image data URL or fall back to the default avatar
function getSafePhotoUrl(photo) {
  if (typeof photo === "string" && photo.startsWith("data:image/")) {
    return photo;
  }
  return DEFAULT_AVATAR;
}

// Calculate total, percentage, and overall Pass/Fail (pass mark: 35 per subject)
function calculateResults(marks) {
  let total = 0;
  let allPassed = true;

  for (const subject of SUBJECTS) {
    const score = Number(marks?.[subject.key] ?? 0);
    total += score;
    if (score < PASS_MARK_PER_SUBJECT) {
      allPassed = false;
    }
  }

  const maxTotal = SUBJECTS.length * MAX_MARK_PER_SUBJECT;
  const percentage = ((total / maxTotal) * 100).toFixed(2);

  return {
    total,
    maxTotal,
    percentage,
    passed: allPassed,
    resultText: allPassed ? "PASS" : "FAIL"
  };
}

// Switch between Login, Student Dashboard, and Admin Dashboard
function showView(viewName, badgeText = "") {
  el.loginView.classList.toggle("hidden", viewName !== "login");
  el.studentDashboard.classList.toggle("hidden", viewName !== "student");
  el.adminDashboard.classList.toggle("hidden", viewName !== "admin");

  if (viewName === "login") {
    el.headerActions.classList.add("hidden");
    el.headerUserBadge.textContent = "";
  } else {
    el.headerActions.classList.remove("hidden");
    el.headerUserBadge.textContent = badgeText;
  }
}

// ============================================================================
// 7. LOGIN TABS & AUTHENTICATION LOGIC
// ============================================================================

function switchLoginTab(mode) {
  const isStudent = mode === "student";
  el.tabStudentLogin.classList.toggle("active", isStudent);
  el.tabStudentLogin.setAttribute("aria-selected", String(isStudent));
  el.tabAdminLogin.classList.toggle("active", !isStudent);
  el.tabAdminLogin.setAttribute("aria-selected", String(!isStudent));

  el.studentLoginForm.classList.toggle("hidden", !isStudent);
  el.adminLoginForm.classList.toggle("hidden", isStudent);

  hideStatus(el.studentLoginStatus);
  hideStatus(el.adminLoginStatus);
}

// Read the active admin password: custom password from localStorage, or default
function getActiveAdminPassword() {
  const savedPassword = localStorage.getItem(ADMIN_PASSWORD_STORAGE_KEY);
  return savedPassword !== null ? savedPassword : DEFAULT_ADMIN_CREDENTIALS.password;
}

// Handle Student Login: look up Firestore document by register number and check name
async function handleStudentLogin(event) {
  event.preventDefault();
  hideStatus(el.studentLoginStatus);

  const enteredName = el.studentLoginName.value.trim();
  const regNo = normalizeRegNo(el.studentLoginReg.value);

  if (!enteredName || !regNo) {
    showStatus(
      el.studentLoginStatus,
      "Please enter both your Student Name and Register Number.",
      "error"
    );
    return;
  }

  if (regNo.includes("/")) {
    showStatus(el.studentLoginStatus, "Register Number cannot contain '/'.", "error");
    return;
  }

  if (!isFirebaseConfigured()) {
    showStatus(el.studentLoginStatus, formatFirestoreError(null), "error");
    return;
  }

  el.studentLoginSubmit.disabled = true;
  showStatus(el.studentLoginStatus, "Looking up your record in Firestore...", "info");

  try {
    // Build a reference to the single student document: students/{regNo}
    const studentDocRef = doc(db, "students", regNo);

    // Fetch that single document from Firestore
    const studentSnap = await getDoc(studentDocRef);

    if (!studentSnap.exists()) {
      showStatus(
        el.studentLoginStatus,
        `No student record found for Register Number "${regNo}".`,
        "error"
      );
      return;
    }

    const studentData = studentSnap.data();
    const storedName = (studentData.name || "").trim().toLowerCase();

    // Check that the student's name matches (ignoring upper/lower case)
    if (storedName !== enteredName.toLowerCase()) {
      showStatus(
        el.studentLoginStatus,
        "Student Name does not match this Register Number. Please check and try again.",
        "error"
      );
      return;
    }

    // Login successful -> open Student Dashboard
    hideStatus(el.studentLoginStatus);
    renderStudentDashboard({ ...studentData, regNo: studentSnap.id });
    showView("student", `Student: ${studentData.name}`);
  } catch (error) {
    console.error("Student login Firestore error:", error);
    showStatus(el.studentLoginStatus, formatFirestoreError(error), "error");
  } finally {
    el.studentLoginSubmit.disabled = false;
  }
}

// Handle Admin Login: check username & password against config / localStorage
function handleAdminLogin(event) {
  event.preventDefault();
  hideStatus(el.adminLoginStatus);

  const username = el.adminLoginUsername.value.trim();
  const password = el.adminLoginPassword.value;

  if (!username || !password) {
    showStatus(
      el.adminLoginStatus,
      "Please enter both Admin Username and Password.",
      "error"
    );
    return;
  }

  const isValidUsername = username === DEFAULT_ADMIN_CREDENTIALS.username;
  const isValidPassword = password === getActiveAdminPassword();

  if (!isValidUsername || !isValidPassword) {
    showStatus(el.adminLoginStatus, "Invalid admin username or password.", "error");
    return;
  }

  // Login successful -> open Admin Dashboard and fetch students from Firestore
  el.adminLoginForm.reset();
  hideStatus(el.adminLoginStatus);
  showView("admin", `Admin: ${username}`);
  loadStudentsFromFirestore();
}

function handleLogout() {
  el.studentLoginForm.reset();
  el.adminLoginForm.reset();
  hideStatus(el.studentLoginStatus);
  hideStatus(el.adminLoginStatus);
  hideStatus(el.adminStatusBanner);
  resetStudentForm();
  showView("login");
}

// ============================================================================
// 8. STUDENT DASHBOARD & PRINTABLE MARKS CARD
// ============================================================================

function renderStudentDashboard(student) {
  const results = calculateResults(student.marks);

  el.sdPhoto.src = getSafePhotoUrl(student.photo);
  el.sdPhoto.alt = `${student.name}'s photo`;
  el.sdName.textContent = student.name;
  el.sdReg.textContent = student.regNo;
  el.sdClass.textContent = student.className;
  el.sdSection.textContent = student.section;

  el.sdResultBadge.textContent = results.resultText;
  el.sdResultBadge.className = `result-pill ${
    results.passed ? "pill-pass" : "pill-fail"
  }`;

  // Build subject rows safely using DOM APIs
  el.sdMarksBody.innerHTML = "";
  for (const subject of SUBJECTS) {
    const score = Number(student.marks?.[subject.key] ?? 0);
    const subjectPassed = score >= PASS_MARK_PER_SUBJECT;

    const tr = document.createElement("tr");

    const tdSubject = document.createElement("td");
    tdSubject.textContent = subject.label;

    const tdMax = document.createElement("td");
    tdMax.textContent = String(MAX_MARK_PER_SUBJECT);

    const tdPass = document.createElement("td");
    tdPass.textContent = String(PASS_MARK_PER_SUBJECT);

    const tdObtained = document.createElement("td");
    tdObtained.textContent = String(score);

    const tdStatus = document.createElement("td");
    const badge = document.createElement("span");
    badge.className = `result-pill ${subjectPassed ? "pill-pass" : "pill-fail"}`;
    badge.textContent = subjectPassed ? "Pass" : "Fail";
    tdStatus.appendChild(badge);

    tr.append(tdSubject, tdMax, tdPass, tdObtained, tdStatus);
    el.sdMarksBody.appendChild(tr);
  }

  el.sdTotal.textContent = `${results.total} / ${results.maxTotal}`;
  el.sdPercentage.textContent = `${results.percentage}%`;
  el.sdResult.textContent = results.resultText;
  el.sdResult.className = `summary-value ${
    results.passed ? "text-success" : "text-danger"
  }`;

  el.printDate.textContent = `Generated on: ${new Date().toLocaleDateString()}`;
}

// ============================================================================
// 9. ADMIN DASHBOARD: FIRESTORE CRUD & SEARCH
// ============================================================================

// Fetch all documents from the "students" collection in Firestore
async function loadStudentsFromFirestore() {
  hideStatus(el.adminStatusBanner);

  if (!isFirebaseConfigured()) {
    el.tableLoading.classList.add("hidden");
    el.studentsTableWrapper.classList.add("hidden");
    el.tableEmpty.classList.remove("hidden");
    showStatus(el.adminStatusBanner, formatFirestoreError(null), "error");
    return;
  }

  el.tableLoading.classList.remove("hidden");
  el.studentsTableWrapper.classList.add("hidden");
  el.tableEmpty.classList.add("hidden");
  el.refreshStudentsBtn.disabled = true;

  try {
    // getDocs fetches every document currently in the "students" collection
    const snapshot = await getDocs(studentsCollectionRef);

    // Convert Firestore document snapshots into plain JavaScript objects
    allStudents = snapshot.docs.map((docSnap) => ({
      regNo: docSnap.id,
      ...docSnap.data()
    }));

    // Sort alphabetically by Register Number for a neat table
    allStudents.sort((a, b) => a.regNo.localeCompare(b.regNo));

    updateAdminStats();
    renderStudentsTable();
  } catch (error) {
    console.error("Error loading students from Firestore:", error);
    showStatus(el.adminStatusBanner, formatFirestoreError(error), "error");
    el.tableEmpty.classList.remove("hidden");
  } finally {
    el.tableLoading.classList.add("hidden");
    el.refreshStudentsBtn.disabled = false;
  }
}

function updateAdminStats() {
  let passedCount = 0;
  let failedCount = 0;

  for (const student of allStudents) {
    if (calculateResults(student.marks).passed) {
      passedCount++;
    } else {
      failedCount++;
    }
  }

  el.statTotal.textContent = String(allStudents.length);
  el.statPassed.textContent = String(passedCount);
  el.statFailed.textContent = String(failedCount);
}

// Render the student table filtered by the search input
function renderStudentsTable() {
  const term = el.searchInput.value.trim().toLowerCase();

  const filtered = allStudents.filter((student) => {
    if (!term) return true;
    return (
      (student.name || "").toLowerCase().includes(term) ||
      (student.regNo || "").toLowerCase().includes(term) ||
      (student.className || "").toLowerCase().includes(term) ||
      (student.section || "").toLowerCase().includes(term)
    );
  });

  el.tableCount.textContent = `${filtered.length} student${filtered.length === 1 ? "" : "s"}`;
  el.studentsTableBody.innerHTML = "";

  if (filtered.length === 0) {
    el.studentsTableWrapper.classList.add("hidden");
    el.tableEmpty.classList.remove("hidden");
    return;
  }

  el.tableEmpty.classList.add("hidden");
  el.studentsTableWrapper.classList.remove("hidden");

  for (const student of filtered) {
    const results = calculateResults(student.marks);
    const tr = document.createElement("tr");

    // Column 1: Photo + Name
    const tdStudent = document.createElement("td");
    const studentCell = document.createElement("div");
    studentCell.className = "student-cell";

    const img = document.createElement("img");
    img.className = "student-avatar-xs";
    img.src = getSafePhotoUrl(student.photo);
    img.alt = `${student.name} avatar`;

    const nameSpan = document.createElement("span");
    nameSpan.textContent = student.name;

    studentCell.append(img, nameSpan);
    tdStudent.appendChild(studentCell);

    // Column 2: Register Number
    const tdReg = document.createElement("td");
    tdReg.textContent = student.regNo;

    // Column 3: Class / Section
    const tdClassSec = document.createElement("td");
    tdClassSec.textContent = `${student.className} - ${student.section}`;

    // Column 4: Total
    const tdTotal = document.createElement("td");
    tdTotal.textContent = `${results.total}/${results.maxTotal}`;

    // Column 5: Percentage
    const tdPercent = document.createElement("td");
    tdPercent.textContent = `${results.percentage}%`;

    // Column 6: Pass / Fail
    const tdResult = document.createElement("td");
    const pill = document.createElement("span");
    pill.className = `result-pill ${results.passed ? "pill-pass" : "pill-fail"}`;
    pill.textContent = results.resultText;
    tdResult.appendChild(pill);

    // Column 7: Edit & Delete Buttons
    const tdActions = document.createElement("td");
    const actionWrap = document.createElement("div");
    actionWrap.className = "action-cell";

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "btn btn-sm btn-outline";
    editBtn.textContent = "Edit";
    editBtn.addEventListener("click", () => startEditStudent(student));

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "btn btn-sm btn-danger";
    deleteBtn.textContent = "Delete";
    deleteBtn.addEventListener("click", () => handleDeleteStudent(student));

    actionWrap.append(editBtn, deleteBtn);
    tdActions.appendChild(actionWrap);

    tr.append(tdStudent, tdReg, tdClassSec, tdTotal, tdPercent, tdResult, tdActions);
    el.studentsTableBody.appendChild(tr);
  }
}

// Validate photo upload (< 500 KB) and convert it to a base64 Data URL
function handlePhotoSelection(event) {
  const file = event.target.files?.[0];
  if (!file) return;

  if (!file.type.startsWith("image/")) {
    showStatus(el.studentFormStatus, "Please choose a valid image file (PNG, JPG, etc.).", "error");
    el.stuPhoto.value = "";
    return;
  }

  if (file.size > MAX_PHOTO_BYTES) {
    showStatus(
      el.studentFormStatus,
      "Photo must be smaller than 500 KB. Please choose a smaller image.",
      "error"
    );
    el.stuPhoto.value = "";
    return;
  }

  const reader = new FileReader();
  reader.onload = () => {
    pendingPhotoDataUrl = String(reader.result || "");
    el.stuPhotoPreview.src = getSafePhotoUrl(pendingPhotoDataUrl);
    el.removePhotoBtn.classList.remove("hidden");
    hideStatus(el.studentFormStatus);
  };
  reader.onerror = () => {
    showStatus(el.studentFormStatus, "Could not read the selected photo file.", "error");
  };
  reader.readAsDataURL(file);
}

function handleRemovePhoto() {
  pendingPhotoDataUrl = "";
  el.stuPhoto.value = "";
  el.stuPhotoPreview.src = DEFAULT_AVATAR;
  el.removePhotoBtn.classList.add("hidden");
}

// Validate all Add/Edit student form fields before writing to Firestore
function validateStudentForm() {
  const name = el.stuName.value.trim();
  const regNo = normalizeRegNo(el.stuReg.value);
  const className = el.stuClass.value.trim();
  const section = el.stuSection.value.trim();

  if (!name || !regNo || !className || !section) {
    return { error: "Please fill in Name, Register Number, Class, and Section." };
  }

  if (regNo.includes("/")) {
    return { error: "Register Number cannot contain '/' because it is used as the Firestore ID." };
  }

  const markInputs = [
    { key: "english", label: "English", input: el.markEnglish },
    { key: "maths", label: "Maths", input: el.markMaths },
    { key: "science", label: "Science", input: el.markScience },
    { key: "socialScience", label: "Social Science", input: el.markSocial },
    { key: "hindi", label: "Hindi", input: el.markHindi }
  ];

  const marks = {};
  for (const item of markInputs) {
    const raw = item.input.value.trim();
    if (raw === "") {
      return { error: `Please enter marks for ${item.label}.` };
    }
    const num = Number(raw);
    if (!Number.isFinite(num) || num < 0 || num > MAX_MARK_PER_SUBJECT) {
      return { error: `${item.label} marks must be a number between 0 and 100.` };
    }
    marks[item.key] = num;
  }

  return {
    data: {
      name,
      regNo,
      className,
      section,
      photo: pendingPhotoDataUrl,
      marks,
      updatedAt: new Date().toISOString()
    }
  };
}

// Save a new student or update an existing student in Firestore
async function handleStudentFormSubmit(event) {
  event.preventDefault();
  hideStatus(el.studentFormStatus);

  const validation = validateStudentForm();
  if (validation.error) {
    showStatus(el.studentFormStatus, validation.error, "error");
    return;
  }

  if (!isFirebaseConfigured()) {
    showStatus(el.studentFormStatus, formatFirestoreError(null), "error");
    return;
  }

  const studentData = validation.data;
  const targetRegNo = editingRegNo || studentData.regNo;

  el.saveStudentBtn.disabled = true;
  showStatus(
    el.studentFormStatus,
    editingRegNo ? "Updating student in Firestore..." : "Saving student to Firestore...",
    "info"
  );

  try {
    // Reference to document: students/{registerNumber}
    const studentDocRef = doc(db, "students", targetRegNo);

    // When adding a new student, check first if this register number already exists
    if (!editingRegNo) {
      const existingSnap = await getDoc(studentDocRef);
      if (existingSnap.exists()) {
        showStatus(
          el.studentFormStatus,
          `A student with Register Number "${targetRegNo}" already exists.`,
          "error"
        );
        return;
      }
    }

    // setDoc creates the document (or updates it when editing) using regNo as the ID
    await setDoc(studentDocRef, studentData);

    const successMsg = editingRegNo
      ? `Updated student "${studentData.name}" (${targetRegNo}).`
      : `Added student "${studentData.name}" (${targetRegNo}) to Firestore.`;

    resetStudentForm();
    showStatus(el.studentFormStatus, successMsg, "success");

    // Refresh the table so the latest Firestore data is displayed
    await loadStudentsFromFirestore();
  } catch (error) {
    console.error("Save student Firestore error:", error);
    showStatus(el.studentFormStatus, formatFirestoreError(error), "error");
  } finally {
    el.saveStudentBtn.disabled = false;
  }
}

// Load a student's existing values into the form for editing
function startEditStudent(student) {
  editingRegNo = student.regNo;
  el.studentFormTitle.textContent = `Edit Student (${student.regNo})`;
  el.saveStudentBtn.textContent = "Update Student";
  el.cancelEditBtn.classList.remove("hidden");
  hideStatus(el.studentFormStatus);

  el.stuName.value = student.name || "";
  el.stuReg.value = student.regNo || "";
  el.stuReg.readOnly = true;
  el.stuRegHint.textContent = "Register number cannot be changed while editing (it is the Firestore ID).";

  el.stuClass.value = student.className || "";
  el.stuSection.value = student.section || "";

  el.markEnglish.value = student.marks?.english ?? "";
  el.markMaths.value = student.marks?.maths ?? "";
  el.markScience.value = student.marks?.science ?? "";
  el.markSocial.value = student.marks?.socialScience ?? "";
  el.markHindi.value = student.marks?.hindi ?? "";

  pendingPhotoDataUrl = typeof student.photo === "string" && student.photo.startsWith("data:image/")
    ? student.photo
    : "";
  el.stuPhoto.value = "";
  el.stuPhotoPreview.src = getSafePhotoUrl(pendingPhotoDataUrl);
  el.removePhotoBtn.classList.toggle("hidden", !pendingPhotoDataUrl);

  el.studentForm.scrollIntoView({ behavior: "smooth", block: "start" });
}

function resetStudentForm() {
  editingRegNo = null;
  el.studentForm.reset();
  el.studentFormTitle.textContent = "Add New Student";
  el.saveStudentBtn.textContent = "Save Student";
  el.cancelEditBtn.classList.add("hidden");

  el.stuReg.readOnly = false;
  el.stuRegHint.textContent = "Used as the unique Firestore document ID.";

  handleRemovePhoto();
  hideStatus(el.studentFormStatus);
}

// Delete a student document from Firestore by register number
async function handleDeleteStudent(student) {
  const confirmed = window.confirm(
    `Delete "${student.name}" (${student.regNo}) permanently from Firestore?`
  );
  if (!confirmed) return;

  showStatus(el.adminStatusBanner, `Deleting ${student.regNo} from Firestore...`, "info");

  try {
    // Build a reference to students/{regNo} and delete that document
    const studentDocRef = doc(db, "students", student.regNo);
    await deleteDoc(studentDocRef);

    // If the admin was currently editing this deleted student, reset the form
    if (editingRegNo === student.regNo) {
      resetStudentForm();
    }

    showStatus(el.adminStatusBanner, `Deleted student ${student.regNo}.`, "success");
    await loadStudentsFromFirestore();
  } catch (error) {
    console.error("Delete student Firestore error:", error);
    showStatus(el.adminStatusBanner, formatFirestoreError(error), "error");
  }
}

// ============================================================================
// 10. ADMIN CHANGE PASSWORD MODAL (SAVED IN LOCALSTORAGE)
// ============================================================================

function openPasswordModal() {
  el.passwordForm.reset();
  hideStatus(el.passwordFormStatus);
  el.passwordModal.classList.remove("hidden");
  el.currentPassword.focus();
}

function closePasswordModal() {
  el.passwordModal.classList.add("hidden");
  el.passwordForm.reset();
  hideStatus(el.passwordFormStatus);
}

function handlePasswordChange(event) {
  event.preventDefault();
  hideStatus(el.passwordFormStatus);

  const currentPass = el.currentPassword.value;
  const newPass = el.newPassword.value;
  const confirmPass = el.confirmPassword.value;

  if (!currentPass || !newPass || !confirmPass) {
    showStatus(el.passwordFormStatus, "Please fill in all password fields.", "error");
    return;
  }

  if (currentPass !== getActiveAdminPassword()) {
    showStatus(el.passwordFormStatus, "Current password is incorrect.", "error");
    return;
  }

  if (newPass.trim().length < 4) {
    showStatus(
      el.passwordFormStatus,
      "New password must be at least 4 characters long.",
      "error"
    );
    return;
  }

  if (newPass !== confirmPass) {
    showStatus(
      el.passwordFormStatus,
      "New password and confirmation do not match.",
      "error"
    );
    return;
  }

  // Save the updated admin password in localStorage
  localStorage.setItem(ADMIN_PASSWORD_STORAGE_KEY, newPass);
  showStatus(
    el.passwordFormStatus,
    "Admin password updated and saved in localStorage!",
    "success"
  );

  setTimeout(() => {
    closePasswordModal();
  }, 900);
}

// ============================================================================
// 11. EVENT LISTENERS & INITIALIZATION
// ============================================================================

el.tabStudentLogin.addEventListener("click", () => switchLoginTab("student"));
el.tabAdminLogin.addEventListener("click", () => switchLoginTab("admin"));

el.studentLoginForm.addEventListener("submit", handleStudentLogin);
el.adminLoginForm.addEventListener("submit", handleAdminLogin);
el.logoutBtn.addEventListener("click", handleLogout);

el.printMarksBtn.addEventListener("click", () => window.print());

el.refreshStudentsBtn.addEventListener("click", loadStudentsFromFirestore);
el.studentForm.addEventListener("submit", handleStudentFormSubmit);
el.cancelEditBtn.addEventListener("click", resetStudentForm);
el.stuPhoto.addEventListener("change", handlePhotoSelection);
el.removePhotoBtn.addEventListener("click", handleRemovePhoto);
el.searchInput.addEventListener("input", renderStudentsTable);

el.openPasswordModalBtn.addEventListener("click", openPasswordModal);
el.closePasswordModalBtn.addEventListener("click", closePasswordModal);
el.cancelPasswordModalBtn.addEventListener("click", closePasswordModal);
el.passwordForm.addEventListener("submit", handlePasswordChange);

// Close password modal when clicking the dark backdrop outside the card
el.passwordModal.addEventListener("click", (event) => {
  if (event.target === el.passwordModal) {
    closePasswordModal();
  }
});

// Initialize default avatar preview and show Firebase setup warning if needed
el.stuPhotoPreview.src = DEFAULT_AVATAR;
if (!isFirebaseConfigured()) {
  el.configWarning.classList.remove("hidden");
}
showView("login");
