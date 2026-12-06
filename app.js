const STORAGE_KEY = "my_class_faculty_cabin_status_v3";
const TEACHER_SESSION_KEY = "faculty_cabin_unlocked_id_v3";

// Customize Change PIN rules and labels here
const PIN_CONFIG = {
  minLength: 4,
  maxLength: 8,
  digitsOnly: true,
  preventSameAsOld: true,
  sectionTitle: "Change My PIN",
  buttonLabel: "Update PIN",
  successMessage: "Your PIN has been updated for this browser."
};

// Separate PIN for each of the 7 class faculty members
const DEFAULT_FACULTY = [
  {
    id: "fac-physics",
    name: "Subramaniyan Raja",
    subject: "Physics",
    cabin: "Add cabin / block details",
    pin: "1011",
    status: "In Cabin",
    note: "Ready for doubt clearing or lab queries",
    updatedAt: "Initial list"
  },
  {
    id: "fac-maths",
    name: "Soundarya Lakshmi",
    subject: "Maths",
    cabin: "Add cabin / block details",
    pin: "1022",
    status: "In Cabin",
    note: "Ready for problem-solving doubts",
    updatedAt: "Initial list"
  },
  {
    id: "fac-chemistry",
    name: "Dr. S. Thangamani",
    subject: "Chemistry",
    cabin: "Add cabin / block details",
    pin: "1033",
    status: "In Cabin",
    note: "Ready for subject or lab queries",
    updatedAt: "Initial list"
  },
  {
    id: "fac-comm",
    name: "Satishkumar",
    subject: "Professional Communication",
    cabin: "Add cabin / block details",
    pin: "1044",
    status: "In Cabin",
    note: "Available for speaking / assignment guidance",
    updatedAt: "Initial list"
  },
  {
    id: "fac-cprog",
    name: "Vaishnavi",
    subject: "C Programming",
    cabin: "Add cabin / block details",
    pin: "1055",
    status: "In Cabin",
    note: "Available for code debugging & lab doubts",
    updatedAt: "Initial list"
  },
  {
    id: "fac-tamil",
    name: "Veerapathiran",
    subject: "Tamil",
    cabin: "Add cabin / block details",
    pin: "1066",
    status: "In Cabin",
    note: "Available in cabin",
    updatedAt: "Initial list"
  },
  {
    id: "fac-dt",
    name: "Sudarvizhi",
    subject: "Design Thinking",
    cabin: "Add cabin / block details",
    pin: "1077",
    status: "In Cabin",
    note: "Available for ideation & activity reviews",
    updatedAt: "Initial list"
  }
];

function cloneDefaultFaculty() {
  return JSON.parse(JSON.stringify(DEFAULT_FACULTY));
}

let facultyList = loadData();
let unlockedFacultyId = sessionStorage.getItem(TEACHER_SESSION_KEY) || null;

if (unlockedFacultyId && !facultyList.some((f) => f.id === unlockedFacultyId)) {
  unlockedFacultyId = null;
  sessionStorage.removeItem(TEACHER_SESSION_KEY);
}

const modeBadge = document.getElementById("modeBadge");
const teacherAuthBtn = document.getElementById("teacherAuthBtn");
const loginPanel = document.getElementById("loginPanel");
const closeLoginBtn = document.getElementById("closeLoginBtn");
const pinForm = document.getElementById("pinForm");
const loginFacultySelect = document.getElementById("loginFacultySelect");
const teacherPinInput = document.getElementById("teacherPinInput");
const pinError = document.getElementById("pinError");

const facultyGrid = document.getElementById("facultyGrid");
const searchInput = document.getElementById("searchInput");
const subjectFilter = document.getElementById("subjectFilter");
const statusFilter = document.getElementById("statusFilter");
const updatePanel = document.getElementById("updatePanel");
const closePanelBtn = document.getElementById("closePanelBtn");
const resetDemoBtn = document.getElementById("resetDemoBtn");
const statusForm = document.getElementById("statusForm");
const facultySelect = document.getElementById("facultySelect");
const statusSelect = document.getElementById("statusSelect");
const cabinInput = document.getElementById("cabinInput");
const returnTimeInput = document.getElementById("returnTimeInput");

const changePinForm = document.getElementById("changePinForm");
const currentPinInput = document.getElementById("currentPinInput");
const newPinInput = document.getElementById("newPinInput");
const confirmPinInput = document.getElementById("confirmPinInput");
const changePinBtn = document.getElementById("changePinBtn");
const newPinLabel = document.getElementById("newPinLabel");
const pinPolicyLabel = document.getElementById("pinPolicyLabel");
const pinChangeMessage = document.getElementById("pinChangeMessage");

function applyPinCustomization() {
  const sectionHeading = document.querySelector("#updatePanel .subpanel-header h3");
  if (sectionHeading) sectionHeading.textContent = PIN_CONFIG.sectionTitle;
  changePinBtn.textContent = PIN_CONFIG.buttonLabel;

  newPinInput.minLength = PIN_CONFIG.minLength;
  newPinInput.maxLength = PIN_CONFIG.maxLength;
  confirmPinInput.minLength = PIN_CONFIG.minLength;
  confirmPinInput.maxLength = PIN_CONFIG.maxLength;

  const typeRule = PIN_CONFIG.digitsOnly ? "digits" : "characters";
  newPinLabel.textContent = `New PIN (${PIN_CONFIG.minLength}–${PIN_CONFIG.maxLength} ${typeRule})`;
  newPinInput.placeholder = `Enter ${PIN_CONFIG.minLength}–${PIN_CONFIG.maxLength} ${typeRule}`;
  confirmPinInput.placeholder = "Re-enter new PIN";
  pinPolicyLabel.textContent = `Rules: ${PIN_CONFIG.minLength}–${PIN_CONFIG.maxLength} ${typeRule}${
    PIN_CONFIG.preventSameAsOld ? ", different from current PIN" : ""
  }`;
}

function validateNewPin(currentPin, nextPin, confirmPin) {
  if (currentPin !== String(getUnlockedFaculty()?.pin)) {
    return "Current PIN is incorrect.";
  }
  if (nextPin.length < PIN_CONFIG.minLength || nextPin.length > PIN_CONFIG.maxLength) {
    return `New PIN must be between ${PIN_CONFIG.minLength} and ${PIN_CONFIG.maxLength} characters.`;
  }
  if (PIN_CONFIG.digitsOnly && !/^\d+$/.test(nextPin)) {
    return "New PIN must contain numbers only (0–9).";
  }
  if (PIN_CONFIG.preventSameAsOld && nextPin === currentPin) {
    return "New PIN must be different from your current PIN.";
  }
  if (nextPin !== confirmPin) {
    return "New PIN and confirmation PIN do not match.";
  }
  return null;
}

function loadData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return cloneDefaultFaculty();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || !parsed.length) return cloneDefaultFaculty();

    return parsed.map((item) => {
      const fallback = DEFAULT_FACULTY.find((d) => d.id === item.id);
      return {
        ...item,
        pin: item.pin || fallback?.pin || "1234"
      };
    });
  } catch {
    return cloneDefaultFaculty();
  }
}

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(facultyList));
}

function formatNow() {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function statusClass(status) {
  return "status-" + status.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function getUnlockedFaculty() {
  return facultyList.find((f) => f.id === unlockedFacultyId) || null;
}

function clearPinChangeFeedback() {
  pinChangeMessage.textContent = "";
  pinChangeMessage.className = "helper-msg hidden";
}

function showPinFeedback(text, isError = false) {
  pinChangeMessage.textContent = text;
  pinChangeMessage.className = `helper-msg ${isError ? "msg-err" : "msg-ok"}`;
}

function populateLoginFacultySelect() {
  loginFacultySelect.innerHTML = "";
  facultyList.forEach((f) => {
    const opt = document.createElement("option");
    opt.value = f.id;
    opt.textContent = `${f.name} (${f.subject})`;
    loginFacultySelect.appendChild(opt);
  });
}

function applyRoleUI() {
  const activeFaculty = getUnlockedFaculty();

  if (activeFaculty) {
    modeBadge.textContent = `Teacher Mode: ${activeFaculty.name}`;
    modeBadge.className = "mode-badge mode-teacher";
    teacherAuthBtn.textContent = "Lock / Student View";
    resetDemoBtn.classList.remove("hidden");
    loginPanel.classList.add("hidden");
    updatePanel.classList.remove("hidden");
    clearPinChangeFeedback();
    populateFacultySelect(activeFaculty.id);
  } else {
    modeBadge.textContent = "Student View";
    modeBadge.className = "mode-badge mode-student";
    teacherAuthBtn.textContent = "Teacher Login";
    resetDemoBtn.classList.add("hidden");
    updatePanel.classList.add("hidden");
    clearPinChangeFeedback();
  }
  renderCards();
}

function populateSubjects() {
  const current = subjectFilter.value;
  const subjects = [...new Set(facultyList.map((f) => f.subject))];
  subjectFilter.innerHTML = `<option value="ALL">All Subjects</option>`;
  subjects.forEach((subj) => {
    const opt = document.createElement("option");
    opt.value = subj;
    opt.textContent = subj;
    subjectFilter.appendChild(opt);
  });
  if ([...subjectFilter.options].some((o) => o.value === current)) {
    subjectFilter.value = current;
  }
}

function populateFacultySelect(selectedId = null) {
  const activeFaculty = getUnlockedFaculty();
  facultySelect.innerHTML = "";

  const allowedList = activeFaculty ? [activeFaculty] : facultyList;

  allowedList.forEach((f) => {
    const opt = document.createElement("option");
    opt.value = f.id;
    opt.textContent = `${f.name} — ${f.subject}`;
    facultySelect.appendChild(opt);
  });

  if (selectedId && allowedList.some((f) => f.id === selectedId)) {
    facultySelect.value = selectedId;
  }
  syncFormWithSelectedFaculty();
}

function syncFormWithSelectedFaculty() {
  const person = facultyList.find((f) => f.id === facultySelect.value);
  if (!person) return;
  statusSelect.value = person.status;
  cabinInput.value = person.cabin || "";
  returnTimeInput.value = person.note || "";
}

function updateStats() {
  const total = facultyList.length;
  const available = facultyList.filter((f) => f.status === "In Cabin").length;
  const busy = facultyList.filter((f) => ["In Class / Lab", "In Meeting"].includes(f.status)).length;
  const away = facultyList.filter((f) => ["Back Soon", "On Leave / OD"].includes(f.status)).length;

  document.getElementById("statTotal").textContent = total;
  document.getElementById("statAvailable").textContent = available;
  document.getElementById("statBusy").textContent = busy;
  document.getElementById("statAway").textContent = away;
}

function renderCards() {
  const q = searchInput.value.trim().toLowerCase();
  const subj = subjectFilter.value;
  const st = statusFilter.value;

  const filtered = facultyList.filter((f) => {
    const matchesSubject = subj === "ALL" || f.subject === subj;
    const matchesStatus = st === "ALL" || f.status === st;
    const haystack = `${f.name} ${f.subject} ${f.cabin} ${f.note}`.toLowerCase();
    const matchesQuery = !q || haystack.includes(q);
    return matchesSubject && matchesStatus && matchesQuery;
  });

  if (!filtered.length) {
    facultyGrid.innerHTML = `<div class="empty-state">No faculty match your current filter.</div>`;
    return;
  }

  facultyGrid.innerHTML = filtered
    .map((f) => {
      const canEditThisCard = unlockedFacultyId === f.id;
      return `
      <article class="faculty-card">
        <div class="card-top">
          <div>
            <h3 class="faculty-name">${escapeHtml(f.name)}</h3>
            <p class="faculty-subject">${escapeHtml(f.subject)}</p>
          </div>
          <span class="badge ${statusClass(f.status)}">${escapeHtml(f.status)}</span>
        </div>

        <div class="meta-row">
          <span class="meta-label">Cabin:</span> ${escapeHtml(f.cabin)}
        </div>

        ${f.note ? `<div class="note-box">${escapeHtml(f.note)}</div>` : ""}

        <div class="card-footer">
          <span>Updated: ${escapeHtml(f.updatedAt)}</span>
          ${canEditThisCard ? `<button class="quick-btn" type="button" data-edit-id="${f.id}">Update</button>` : ""}
        </div>
      </article>
    `;
    })
    .join("");
}

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function openUpdatePanelForFaculty(id = null) {
  if (!unlockedFacultyId || (id && id !== unlockedFacultyId)) return;
  updatePanel.classList.remove("hidden");
  populateFacultySelect(unlockedFacultyId);
  updatePanel.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

teacherAuthBtn.addEventListener("click", () => {
  if (unlockedFacultyId) {
    unlockedFacultyId = null;
    sessionStorage.removeItem(TEACHER_SESSION_KEY);
    applyRoleUI();
  } else {
    populateLoginFacultySelect();
    pinError.classList.add("hidden");
    teacherPinInput.value = "";
    loginPanel.classList.remove("hidden");
    teacherPinInput.focus();
  }
});

closeLoginBtn.addEventListener("click", () => {
  loginPanel.classList.add("hidden");
  pinError.classList.add("hidden");
});

pinForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const chosenPerson = facultyList.find((f) => f.id === loginFacultySelect.value);
  const enteredPin = teacherPinInput.value.trim();

  if (chosenPerson && enteredPin === String(chosenPerson.pin)) {
    unlockedFacultyId = chosenPerson.id;
    sessionStorage.setItem(TEACHER_SESSION_KEY, chosenPerson.id);
    pinError.classList.add("hidden");
    teacherPinInput.value = "";
    applyRoleUI();
  } else {
    pinError.classList.remove("hidden");
  }
});

closePanelBtn.addEventListener("click", () => {
  updatePanel.classList.add("hidden");
});

facultySelect.addEventListener("change", syncFormWithSelectedFaculty);

statusForm.addEventListener("submit", (e) => {
  e.preventDefault();
  if (!unlockedFacultyId) return;

  const target = facultyList.find((f) => f.id === unlockedFacultyId);
  if (!target) return;

  target.status = statusSelect.value;
  target.cabin = cabinInput.value.trim() || "Add cabin / block details";
  target.note = returnTimeInput.value.trim();
  target.updatedAt = `Today, ${formatNow()}`;

  saveData();
  updateStats();
  renderCards();
});

changePinForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const activeFaculty = getUnlockedFaculty();
  if (!activeFaculty) return;

  const currentPin = currentPinInput.value.trim();
  const nextPin = newPinInput.value.trim();
  const confirmPin = confirmPinInput.value.trim();

  const validationError = validateNewPin(currentPin, nextPin, confirmPin);
  if (validationError) {
    showPinFeedback(validationError, true);
    return;
  }

  activeFaculty.pin = nextPin;
  saveData();
  currentPinInput.value = "";
  newPinInput.value = "";
  confirmPinInput.value = "";
  showPinFeedback(PIN_CONFIG.successMessage);
});

facultyGrid.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-edit-id]");
  if (!btn) return;
  openUpdatePanelForFaculty(btn.dataset.editId);
});

resetDemoBtn.addEventListener("click", () => {
  if (!unlockedFacultyId) return;
  localStorage.removeItem(STORAGE_KEY);
  facultyList = cloneDefaultFaculty();
  populateSubjects();
  populateLoginFacultySelect();
  populateFacultySelect(unlockedFacultyId);
  updateStats();
  renderCards();
});

searchInput.addEventListener("input", renderCards);
subjectFilter.addEventListener("change", renderCards);
statusFilter.addEventListener("change", renderCards);

// Initial render
applyPinCustomization();
populateSubjects();
populateLoginFacultySelect();
populateFacultySelect();
updateStats();
applyRoleUI();