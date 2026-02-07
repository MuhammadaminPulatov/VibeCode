const STORAGE_KEY = "edurate-pro-v1";

const state = {
  students: [],
  subjects: [],
  grades: [],
  activeView: "dashboard"
};

const els = {
  sectionTitle: document.getElementById("sectionTitle"),
  views: document.querySelectorAll(".view"),
  sideNavItems: document.querySelectorAll("#sideNav .nav-item"),
  mobileNavItems: document.querySelectorAll("#mobileNav .nav-item"),

  totalStudents: document.getElementById("totalStudents"),
  totalSubjects: document.getElementById("totalSubjects"),
  overallAverage: document.getElementById("overallAverage"),
  topPerformer: document.getElementById("topPerformer"),
  topStudentsList: document.getElementById("topStudentsList"),
  subjectBars: document.getElementById("subjectBars"),

  studentForm: document.getElementById("studentForm"),
  studentName: document.getElementById("studentName"),
  studentClass: document.getElementById("studentClass"),
  studentCode: document.getElementById("studentCode"),
  studentSearch: document.getElementById("studentSearch"),
  studentTableBody: document.getElementById("studentTableBody"),

  subjectForm: document.getElementById("subjectForm"),
  subjectName: document.getElementById("subjectName"),
  subjectTeacher: document.getElementById("subjectTeacher"),
  subjectTableBody: document.getElementById("subjectTableBody"),

  gradeForm: document.getElementById("gradeForm"),
  gradeStudent: document.getElementById("gradeStudent"),
  gradeSubject: document.getElementById("gradeSubject"),
  gradeTerm: document.getElementById("gradeTerm"),
  gradeScore: document.getElementById("gradeScore"),
  gradeComment: document.getElementById("gradeComment"),
  gradeSearch: document.getElementById("gradeSearch"),
  filterSubject: document.getElementById("filterSubject"),
  filterTerm: document.getElementById("filterTerm"),
  gradeTableBody: document.getElementById("gradeTableBody"),

  classAverages: document.getElementById("classAverages"),
  recentActivity: document.getElementById("recentActivity"),

  seedDataBtn: document.getElementById("seedDataBtn"),
  clearAllBtn: document.getElementById("clearAllBtn"),
  exportBtn: document.getElementById("exportBtn"),
  toast: document.getElementById("toast")
};

function createId(prefix) {
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({
    students: state.students,
    subjects: state.subjects,
    grades: state.grades
  }));
}

function loadState() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return;

  try {
    const parsed = JSON.parse(raw);
    state.students = Array.isArray(parsed.students) ? parsed.students : [];
    state.subjects = Array.isArray(parsed.subjects) ? parsed.subjects : [];
    state.grades = Array.isArray(parsed.grades) ? parsed.grades : [];
  } catch {
    showToast("Saved data damaged, fresh state loaded", true);
    localStorage.removeItem(STORAGE_KEY);
  }
}

function showToast(message, isWarning = false) {
  els.toast.textContent = message;
  els.toast.style.borderColor = isWarning ? "rgba(255,69,58,0.45)" : "rgba(255,255,255,0.14)";
  els.toast.classList.add("show");

  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => {
    els.toast.classList.remove("show");
  }, 2400);
}

function asNumber(value) {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

function calcStudentAverage(studentId) {
  const list = state.grades.filter((grade) => grade.studentId === studentId);
  if (!list.length) return null;
  const sum = list.reduce((acc, row) => acc + asNumber(row.score), 0);
  return sum / list.length;
}

function calcSubjectAverage(subjectId) {
  const list = state.grades.filter((grade) => grade.subjectId === subjectId);
  if (!list.length) return null;
  const sum = list.reduce((acc, row) => acc + asNumber(row.score), 0);
  return sum / list.length;
}

function calcOverallAverage() {
  if (!state.grades.length) return 0;
  const sum = state.grades.reduce((acc, row) => acc + asNumber(row.score), 0);
  return sum / state.grades.length;
}

function getStudentName(studentId) {
  const st = state.students.find((student) => student.id === studentId);
  return st ? st.name : "Unknown";
}

function getStudentClass(studentId) {
  const st = state.students.find((student) => student.id === studentId);
  return st ? st.className : "-";
}

function getSubjectName(subjectId) {
  const subject = state.subjects.find((item) => item.id === subjectId);
  return subject ? subject.name : "Unknown";
}

function getLetter(score) {
  if (score >= 90) return "A";
  if (score >= 80) return "B";
  if (score >= 70) return "C";
  if (score >= 60) return "D";
  return "F";
}

function gradeBadge(score) {
  if (score >= 90) return "excellent";
  if (score >= 80) return "good";
  if (score >= 65) return "mid";
  return "low";
}

function averageLabel(avg) {
  if (avg == null) return "-";
  return `${avg.toFixed(1)}%`;
}

function viewTitle(viewId) {
  return {
    dashboard: "Dashboard",
    students: "Students",
    subjects: "Subjects",
    grades: "Grades",
    analytics: "Analytics"
  }[viewId] || "Dashboard";
}

function switchView(viewId) {
  state.activeView = viewId;
  els.views.forEach((view) => {
    view.classList.toggle("active", view.id === viewId);
  });

  [...els.sideNavItems, ...els.mobileNavItems].forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.target === viewId);
  });

  els.sectionTitle.textContent = viewTitle(viewId);
}

function renderStudentOptions() {
  if (!state.students.length) {
    els.gradeStudent.innerHTML = '<option value="">No students yet</option>';
  } else {
    els.gradeStudent.innerHTML = state.students
      .map((student) => `<option value="${student.id}">${student.name} (${student.className})</option>`)
      .join("");
  }
}

function renderSubjectOptions() {
  const allOpt = '<option value="all">All Subjects</option>';
  const options = state.subjects
    .map((subject) => `<option value="${subject.id}">${subject.name}</option>`)
    .join("");

  if (!state.subjects.length) {
    els.gradeSubject.innerHTML = '<option value="">No subjects yet</option>';
    els.filterSubject.innerHTML = `${allOpt}`;
    return;
  }

  els.gradeSubject.innerHTML = options;

  const selected = els.filterSubject.value || "all";
  els.filterSubject.innerHTML = allOpt + options;
  if (["all", ...state.subjects.map((s) => s.id)].includes(selected)) {
    els.filterSubject.value = selected;
  }
}

function renderStats() {
  els.totalStudents.textContent = state.students.length;
  els.totalSubjects.textContent = state.subjects.length;
  els.overallAverage.textContent = `${calcOverallAverage().toFixed(1)}%`;

  const topStudents = state.students
    .map((student) => ({
      ...student,
      average: calcStudentAverage(student.id)
    }))
    .filter((student) => student.average != null)
    .sort((a, b) => b.average - a.average);

  els.topPerformer.textContent = topStudents[0] ? `${topStudents[0].name} (${topStudents[0].average.toFixed(1)}%)` : "-";

  if (!topStudents.length) {
    els.topStudentsList.innerHTML = '<p class="empty-state">No grades yet</p>';
  } else {
    els.topStudentsList.innerHTML = topStudents.slice(0, 5)
      .map((student, index) => `
        <div class="stack-item">
          <div>
            <strong>${index + 1}. ${student.name}</strong>
            <p class="meta">Class ${student.className}</p>
          </div>
          <span class="badge ${gradeBadge(student.average)}">${student.average.toFixed(1)}%</span>
        </div>
      `).join("");
  }

  const subjectPerformance = state.subjects
    .map((subject) => ({
      ...subject,
      average: calcSubjectAverage(subject.id)
    }))
    .filter((subject) => subject.average != null)
    .sort((a, b) => b.average - a.average);

  if (!subjectPerformance.length) {
    els.subjectBars.innerHTML = '<p class="empty-state">No subject statistics yet</p>';
  } else {
    els.subjectBars.innerHTML = subjectPerformance
      .map((subject) => `
        <div class="bar-item">
          <div class="bar-title">
            <span>${subject.name}</span>
            <strong>${subject.average.toFixed(1)}%</strong>
          </div>
          <div class="progress-track">
            <div class="progress-fill" style="width:${Math.max(3, Math.min(100, subject.average))}%"></div>
          </div>
        </div>
      `)
      .join("");
  }
}

function renderStudentsTable() {
  const query = els.studentSearch.value.trim().toLowerCase();
  const filtered = state.students.filter((student) => {
    const haystack = `${student.name} ${student.className} ${student.code || ""}`.toLowerCase();
    return haystack.includes(query);
  });

  if (!filtered.length) {
    els.studentTableBody.innerHTML = `<tr><td colspan="5"><p class="empty-state">No students found</p></td></tr>`;
    return;
  }

  els.studentTableBody.innerHTML = filtered.map((student) => {
    const avg = calcStudentAverage(student.id);
    return `
      <tr>
        <td>${student.name}</td>
        <td>${student.className}</td>
        <td>${student.code || "-"}</td>
        <td>${averageLabel(avg)}</td>
        <td>
          <button class="btn danger icon-btn" data-delete-student="${student.id}">Delete</button>
        </td>
      </tr>
    `;
  }).join("");
}

function renderSubjectsTable() {
  if (!state.subjects.length) {
    els.subjectTableBody.innerHTML = `<tr><td colspan="4"><p class="empty-state">No subjects yet</p></td></tr>`;
    return;
  }

  els.subjectTableBody.innerHTML = state.subjects.map((subject) => {
    const avg = calcSubjectAverage(subject.id);
    return `
      <tr>
        <td>${subject.name}</td>
        <td>${subject.teacher}</td>
        <td>${averageLabel(avg)}</td>
        <td>
          <button class="btn danger icon-btn" data-delete-subject="${subject.id}">Delete</button>
        </td>
      </tr>
    `;
  }).join("");
}

function renderGradebook() {
  const searchQuery = els.gradeSearch.value.trim().toLowerCase();
  const subjectFilter = els.filterSubject.value;
  const termFilter = els.filterTerm.value;

  let rows = state.grades
    .map((grade) => ({
      ...grade,
      studentName: getStudentName(grade.studentId),
      subjectName: getSubjectName(grade.subjectId),
      studentClass: getStudentClass(grade.studentId)
    }))
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  rows = rows.filter((row) => {
    const searchPool = `${row.studentName} ${row.subjectName} ${row.term} ${row.comment || ""}`.toLowerCase();
    const subjectOk = subjectFilter === "all" || row.subjectId === subjectFilter;
    const termOk = termFilter === "all" || row.term === termFilter;
    return searchPool.includes(searchQuery) && subjectOk && termOk;
  });

  if (!rows.length) {
    els.gradeTableBody.innerHTML = `<tr><td colspan="7"><p class="empty-state">No grades found</p></td></tr>`;
    return;
  }

  els.gradeTableBody.innerHTML = rows.map((row) => {
    const score = asNumber(row.score);
    const niceDate = new Date(row.createdAt).toLocaleDateString();

    return `
      <tr>
        <td>${row.studentName}<br><span class="meta">${row.studentClass}</span></td>
        <td>${row.subjectName}</td>
        <td>${row.term}</td>
        <td>${score}</td>
        <td><span class="badge ${gradeBadge(score)}">${getLetter(score)}</span></td>
        <td>${niceDate}</td>
        <td><button class="btn danger icon-btn" data-delete-grade="${row.id}">Delete</button></td>
      </tr>
    `;
  }).join("");
}

function renderAnalytics() {
  const byClass = {};

  state.students.forEach((student) => {
    if (!byClass[student.className]) byClass[student.className] = [];
    byClass[student.className].push(student.id);
  });

  const classRows = Object.entries(byClass).map(([className, studentIds]) => {
    const classGrades = state.grades.filter((grade) => studentIds.includes(grade.studentId));
    const avg = classGrades.length
      ? classGrades.reduce((acc, grade) => acc + asNumber(grade.score), 0) / classGrades.length
      : null;

    return { className, avg, count: studentIds.length };
  }).sort((a, b) => (b.avg || 0) - (a.avg || 0));

  if (!classRows.length) {
    els.classAverages.innerHTML = '<p class="empty-state">No classes available</p>';
  } else {
    els.classAverages.innerHTML = classRows.map((row) => `
      <div class="stack-item">
        <div>
          <strong>${row.className}</strong>
          <p class="meta">${row.count} students</p>
        </div>
        <span class="badge ${gradeBadge(row.avg || 0)}">${averageLabel(row.avg)}</span>
      </div>
    `).join("");
  }

  const recent = state.grades
    .slice()
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 8);

  if (!recent.length) {
    els.recentActivity.innerHTML = '<p class="empty-state">No activity yet</p>';
  } else {
    els.recentActivity.innerHTML = recent.map((grade) => {
      const student = getStudentName(grade.studentId);
      const subject = getSubjectName(grade.subjectId);
      return `
        <div class="stack-item">
          <div>
            <strong>${student} - ${subject}</strong>
            <p class="meta">${grade.term} | ${new Date(grade.createdAt).toLocaleString()}</p>
          </div>
          <span class="badge ${gradeBadge(grade.score)}">${grade.score}%</span>
        </div>
      `;
    }).join("");
  }
}

function renderAll() {
  renderStudentOptions();
  renderSubjectOptions();
  renderStudentsTable();
  renderSubjectsTable();
  renderGradebook();
  renderStats();
  renderAnalytics();
}

function handleStudentSubmit(event) {
  event.preventDefault();

  const name = els.studentName.value.trim();
  const className = els.studentClass.value.trim();
  const code = els.studentCode.value.trim();

  if (!name || !className) {
    showToast("Name and class are required", true);
    return;
  }

  state.students.push({
    id: createId("st"),
    name,
    className,
    code: code || ""
  });

  saveState();
  renderAll();
  els.studentForm.reset();
  showToast("Student added");
}

function handleSubjectSubmit(event) {
  event.preventDefault();

  const name = els.subjectName.value.trim();
  const teacher = els.subjectTeacher.value.trim();

  if (!name || !teacher) {
    showToast("Subject and teacher are required", true);
    return;
  }

  const duplicate = state.subjects.some((subject) => subject.name.toLowerCase() === name.toLowerCase());
  if (duplicate) {
    showToast("This subject already exists", true);
    return;
  }

  state.subjects.push({
    id: createId("sb"),
    name,
    teacher
  });

  saveState();
  renderAll();
  els.subjectForm.reset();
  showToast("Subject added");
}

function handleGradeSubmit(event) {
  event.preventDefault();

  if (!state.students.length || !state.subjects.length) {
    showToast("Add students and subjects first", true);
    return;
  }

  const studentId = els.gradeStudent.value;
  const subjectId = els.gradeSubject.value;
  const term = els.gradeTerm.value;
  const score = asNumber(els.gradeScore.value);
  const comment = els.gradeComment.value.trim();

  if (!studentId || !subjectId || !term || score < 0 || score > 100) {
    showToast("Fill all grade fields correctly", true);
    return;
  }

  state.grades.push({
    id: createId("gr"),
    studentId,
    subjectId,
    term,
    score,
    comment,
    createdAt: new Date().toISOString()
  });

  saveState();
  renderAll();
  els.gradeForm.reset();
  showToast("Grade saved");
}

function removeStudent(studentId) {
  state.students = state.students.filter((student) => student.id !== studentId);
  state.grades = state.grades.filter((grade) => grade.studentId !== studentId);

  saveState();
  renderAll();
  showToast("Student deleted");
}

function removeSubject(subjectId) {
  state.subjects = state.subjects.filter((subject) => subject.id !== subjectId);
  state.grades = state.grades.filter((grade) => grade.subjectId !== subjectId);

  saveState();
  renderAll();
  showToast("Subject deleted");
}

function removeGrade(gradeId) {
  state.grades = state.grades.filter((grade) => grade.id !== gradeId);

  saveState();
  renderAll();
  showToast("Grade deleted");
}

function exportCsv() {
  if (!state.grades.length) {
    showToast("No grade data to export", true);
    return;
  }

  const lines = [
    ["Student", "Class", "Subject", "Term", "Score", "Letter", "Comment", "Date"].join(",")
  ];

  state.grades.forEach((grade) => {
    const score = asNumber(grade.score);
    const row = [
      getStudentName(grade.studentId),
      getStudentClass(grade.studentId),
      getSubjectName(grade.subjectId),
      grade.term,
      score,
      getLetter(score),
      (grade.comment || "").replaceAll(",", " "),
      new Date(grade.createdAt).toLocaleDateString()
    ];

    lines.push(row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(","));
  });

  const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `grades-report-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  showToast("CSV exported");
}

function clearAllData() {
  state.students = [];
  state.subjects = [];
  state.grades = [];

  saveState();
  renderAll();
  showToast("All data cleared", true);
}

function injectDemoData() {
  if (state.students.length || state.subjects.length || state.grades.length) {
    showToast("Clear existing data before loading demo", true);
    return;
  }

  const subjectMath = { id: createId("sb"), name: "Mathematics", teacher: "M. Karimov" };
  const subjectPhysics = { id: createId("sb"), name: "Physics", teacher: "N. Rustamova" };
  const subjectEnglish = { id: createId("sb"), name: "English", teacher: "S. Aliyeva" };
  const subjectHistory = { id: createId("sb"), name: "History", teacher: "B. Tursunov" };

  const studentA = { id: createId("st"), name: "Ali Valiyev", className: "8-A", code: "S-801" };
  const studentB = { id: createId("st"), name: "Malika Shodiyeva", className: "8-A", code: "S-802" };
  const studentC = { id: createId("st"), name: "Sardor Qodirov", className: "9-B", code: "S-901" };
  const studentD = { id: createId("st"), name: "Dilnoza Hamidova", className: "9-B", code: "S-902" };

  state.subjects = [subjectMath, subjectPhysics, subjectEnglish, subjectHistory];
  state.students = [studentA, studentB, studentC, studentD];

  const demoRows = [
    [studentA, subjectMath, "Quarter 1", 94],
    [studentA, subjectEnglish, "Quarter 1", 88],
    [studentB, subjectMath, "Quarter 1", 97],
    [studentB, subjectPhysics, "Quarter 1", 84],
    [studentC, subjectHistory, "Quarter 1", 91],
    [studentC, subjectMath, "Quarter 1", 79],
    [studentD, subjectEnglish, "Quarter 1", 86],
    [studentD, subjectPhysics, "Quarter 1", 92],
    [studentA, subjectHistory, "Quarter 2", 90],
    [studentB, subjectEnglish, "Quarter 2", 93],
    [studentC, subjectPhysics, "Quarter 2", 82],
    [studentD, subjectMath, "Quarter 2", 89]
  ];

  state.grades = demoRows.map(([student, subject, term, score], idx) => ({
    id: createId(`gr${idx}`),
    studentId: student.id,
    subjectId: subject.id,
    term,
    score,
    comment: "",
    createdAt: new Date(Date.now() - (idx + 1) * 86400000).toISOString()
  }));

  saveState();
  renderAll();
  showToast("Demo data loaded");
}

function bindEvents() {
  [...els.sideNavItems, ...els.mobileNavItems].forEach((btn) => {
    btn.addEventListener("click", () => switchView(btn.dataset.target));
  });

  els.studentForm.addEventListener("submit", handleStudentSubmit);
  els.subjectForm.addEventListener("submit", handleSubjectSubmit);
  els.gradeForm.addEventListener("submit", handleGradeSubmit);

  els.studentSearch.addEventListener("input", renderStudentsTable);
  els.gradeSearch.addEventListener("input", renderGradebook);
  els.filterSubject.addEventListener("change", renderGradebook);
  els.filterTerm.addEventListener("change", renderGradebook);

  els.studentTableBody.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-delete-student]");
    if (!button) return;

    removeStudent(button.dataset.deleteStudent);
  });

  els.subjectTableBody.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-delete-subject]");
    if (!button) return;

    removeSubject(button.dataset.deleteSubject);
  });

  els.gradeTableBody.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-delete-grade]");
    if (!button) return;

    removeGrade(button.dataset.deleteGrade);
  });

  els.seedDataBtn.addEventListener("click", injectDemoData);
  els.clearAllBtn.addEventListener("click", clearAllData);
  els.exportBtn.addEventListener("click", exportCsv);
}

function init() {
  loadState();
  bindEvents();
  switchView(state.activeView);
  renderAll();
}

init();
