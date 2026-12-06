const STORAGE_KEY = "my_class_faculty_cabin_status_v1";

const DEFAULT_FACULTY = [
  {
    id: "fac-physics",
    name: "Subramaniyan Raja",
    subject: "Physics",
    cabin: "Add cabin / block details",
    status: "In Cabin",
    note: "Ready for doubt clearing or lab queries",
    updatedAt: "Initial list"
  },
  {
    id: "fac-maths",
    name: "Soundarya Lakshmi",
    subject: "Maths",
    cabin: "Add cabin / block details",
    status: "In Cabin",
    note: "Ready for problem-solving doubts",
    updatedAt: "Initial list"
  },
  {
    id: "fac-chemistry",
    name: "Dr. S. Thangamani",
    subject: "Chemistry",
    cabin: "Add cabin / block details",
    status: "In Cabin",
    note: "Ready for subject or lab queries",
    updatedAt: "Initial list"
  },
  {
    id: "fac-comm",
    name: "Satishkumar",
    subject: "Professional Communication",
    cabin: "Add cabin / block details",
    status: "In Cabin",
    note: "Available for speaking / assignment guidance",
    updatedAt: "Initial list"
  },
  {
    id: "fac-cprog",
    name: "Vaishnavi",
    subject: "C Programming",
    cabin: "Add cabin / block details",
    status: "In Cabin",
    note: "Available for code debugging & lab doubts",
    updatedAt: "Initial list"
  },
  {
    id: "fac-tamil",
    name: "Veerapathiran",
    subject: "Tamil",
    cabin: "Add cabin / block details",
    status: "In Cabin",
    note: "Available in cabin",
    updatedAt: "Initial list"
  },
  {
    id: "fac-dt",
    name: "Sudarvizhi",
    subject: "Design Thinking",
    cabin: "Add cabin / block details",
    status: "In Cabin",
    note: "Available for ideation & activity reviews",
    updatedAt: "Initial list"
  }
];

let facultyList = loadData();

const facultyGrid = document.getElementById("facultyGrid");
const searchInput = document.getElementById("searchInput");
const subjectFilter = document.getElementById("subjectFilter");
const statusFilter = document.getElementById("statusFilter");
const updatePanel = document.getElementById("updatePanel");
const toggleUpdatePanel = document.getElementById("toggleUpdatePanel");
const closePanelBtn = document.getElementById("closePanelBtn");
const resetDemoBtn = document.getElementById("resetDemoBtn");
const statusForm = document.getElementById("statusForm");
const facultySelect = document.getElementById("facultySelect");
const statusSelect = document.getElementById("statusSelect");
const returnTimeInput = document.getElementById("returnTimeInput");

function loadData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_FACULTY);
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length ? parsed : structuredClone(DEFAULT_FACULTY);
  } catch {
    return structuredClone(DEFAULT_FACULTY);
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
  facultySelect.innerHTML = "";
  facultyList.forEach((f) => {
    const opt = document.createElement("option");
    opt.value = f.id;
    opt.textContent = `${f.name} — ${f.subject}`;
    facultySelect.appendChild(opt);
  });
  if (selectedId) {
    facultySelect.value = selectedId;
  }
  syncFormWithSelectedFaculty();
}

function syncFormWithSelectedFaculty() {
  const person = facultyList.find((f) => f.id === facultySelect.value);
  if (!person) return;
  statusSelect.value = person.status;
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
    .map(
      (f) => `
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
          <button class="quick-btn" type="button" data-edit-id="${f.id}">Update</button>
        </div>
      </article>
    `
    )
    .join("");
}

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function openPanelForFaculty(id = null) {
  updatePanel.classList.remove("hidden");
  populateFacultySelect(id || facultyList[0]?.id);
  updatePanel.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

toggleUpdatePanel.addEventListener("click", () => {
  updatePanel.classList.toggle("hidden");
  if (!updatePanel.classList.contains("hidden")) {
    populateFacultySelect(facultySelect.value || facultyList[0]?.id);
  }
});

closePanelBtn.addEventListener("click", () => {
  updatePanel.classList.add("hidden");
});

facultySelect.addEventListener("change", syncFormWithSelectedFaculty);

statusForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const target = facultyList.find((f) => f.id === facultySelect.value);
  if (!target) return;

  target.status = statusSelect.value;
  target.note = returnTimeInput.value.trim();
  target.updatedAt = `Today, ${formatNow()}`;

  saveData();
  updateStats();
  renderCards();
  updatePanel.classList.add("hidden");
});

facultyGrid.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-edit-id]");
  if (!btn) return;
  openPanelForFaculty(btn.dataset.editId);
});

resetDemoBtn.addEventListener("click", () => {
  localStorage.removeItem(STORAGE_KEY);
  facultyList = structuredClone(DEFAULT_FACULTY);
  populateSubjects();
  populateFacultySelect();
  updateStats();
  renderCards();
});

searchInput.addEventListener("input", renderCards);
subjectFilter.addEventListener("change", renderCards);
statusFilter.addEventListener("change", renderCards);

// Initial render
populateSubjects();
populateFacultySelect();
updateStats();
renderCards();