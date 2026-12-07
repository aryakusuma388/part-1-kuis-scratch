import { QUESTIONS, TOPICS, SUBJECT_NAME } from "./questions.js";
import { renderScratchBlocks, AVATARS } from "./blocks.js";
import { soundFX, mountBlockCatcherGame, mountSpriteMazeGame } from "./minigames.js";

const STORAGE_KEY = "scratchquest_kka_submissions_v1";
const SESSION_KEY = "scratchquest_kka_active_session_v1";
const TEACHER_PIN = "0110";
const QUESTION_TIME_LIMIT = 60; // 1 menit per soal
const LETTERS = ["A", "B", "C", "D"];

// ================= STATE =================
const state = {
  view: "login", // login | quiz | results | teacher
  teacherUnlocked: false,
  selectedAvatarId: AVATARS[0].id,
  student: null, // { name, className, avatarId }
  quizQuestions: [...QUESTIONS],
  currentIndex: 0,
  answers: [], // [{ questionId, chosenIndex, correctIndex, isCorrect, topic }]
  xp: 0,
  minigameXp: 0,
  streak: 0,
  maxStreak: 0,
  powerups: { fifty: 2, hint: 3, double: 2 },
  currentAnswered: false,
  doubleActive: false,
  eliminatedIndices: [],
  startTimeMs: 0,
  elapsedSec: 0,
  timerInterval: null,
  questionDeadlineMs: 0,
  questionTimerInterval: null,
  autoAdvanceTimeout: null,
  activeMiniGameCleanup: null,
  lastSubmission: null,
  submissions: []
};

// ================= DOM REFS =================
const views = {
  login: document.getElementById("view-login"),
  quiz: document.getElementById("view-quiz"),
  results: document.getElementById("view-results"),
  teacher: document.getElementById("view-teacher")
};

const navStudentBtn = document.getElementById("nav-student-btn");
const brandLogoTrigger = document.getElementById("brand-logo-trigger");
const soundToggleBtn = document.getElementById("sound-toggle-btn");

// ================= HELPERS =================
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatDuration(totalSec) {
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function formatDateTime(iso) {
  try {
    return new Date(iso).toLocaleString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  } catch {
    return iso;
  }
}

function getAvatar(id) {
  return AVATARS.find((a) => a.id === id) || AVATARS[0];
}

function getPredicate(score) {
  if (score >= 90) return "🏆 Master Koding & AI";
  if (score >= 75) return "🌟 Programmer Andal (Tuntas)";
  if (score >= 60) return "🚀 Penjelajah Blok Scratch";
  return "🧩 Perlu Latihan Lagi";
}

function persistSession() {
  try {
    if (state.view === "login") {
      sessionStorage.removeItem(SESSION_KEY);
      return;
    }
    sessionStorage.setItem(SESSION_KEY, JSON.stringify({
      view: state.view,
      student: state.student,
      quizQuestions: state.quizQuestions,
      currentIndex: state.currentIndex,
      answers: state.answers,
      xp: state.xp,
      minigameXp: state.minigameXp,
      streak: state.streak,
      maxStreak: state.maxStreak,
      powerups: state.powerups,
      currentAnswered: state.currentAnswered,
      doubleActive: state.doubleActive,
      eliminatedIndices: state.eliminatedIndices,
      startTimeMs: state.startTimeMs,
      questionDeadlineMs: state.questionDeadlineMs,
      lastSubmission: state.lastSubmission,
      miniGameActive: Boolean(state.miniGameActive)
    }));
  } catch {
    // Keep the current session usable when browser storage is unavailable.
  }
}

function readSavedSession() {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function stopQuestionTimer() {
  if (state.questionTimerInterval) {
    clearInterval(state.questionTimerInterval);
    state.questionTimerInterval = null;
  }
  if (state.autoAdvanceTimeout) {
    clearTimeout(state.autoAdvanceTimeout);
    state.autoAdvanceTimeout = null;
  }
}

function cleanupQuizRuntime() {
  stopQuestionTimer();
  if (state.timerInterval) {
    clearInterval(state.timerInterval);
    state.timerInterval = null;
  }
  if (state.activeMiniGameCleanup) {
    state.activeMiniGameCleanup();
    state.activeMiniGameCleanup = null;
  }
}

function switchView(name) {
  if (name !== "quiz") {
    cleanupQuizRuntime();
  }
  if (state.view === "teacher" && name !== "teacher") {
    state.teacherUnlocked = false;
  }
  state.view = name;
  persistSession();
  Object.entries(views).forEach(([k, el]) => {
    el.classList.toggle("hidden", k !== name);
  });
  navStudentBtn.classList.toggle("active", name !== "teacher");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// ================= PERSISTENCE (API + LOCALSTORAGE) =================
function readLocalSubmissions() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeLocalSubmissions(list) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    // ignore storage quota errors
  }
}

async function loadSubmissions() {
  try {
    const res = await fetch("/api/submissions");
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data.submissions)) {
        state.submissions = data.submissions;
        writeLocalSubmissions(state.submissions);
        return state.submissions;
      }
    }
  } catch {
    // Fallback to localStorage
  }
  state.submissions = readLocalSubmissions();
  return state.submissions;
}

async function saveSubmission(sub) {
  const local = readLocalSubmissions();
  local.unshift(sub);
  writeLocalSubmissions(local);
  state.submissions = local;

  try {
    const res = await fetch("/api/submissions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(sub)
    });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data.submissions)) {
        state.submissions = data.submissions;
        writeLocalSubmissions(state.submissions);
      }
    }
  } catch {
    // Saved in localStorage fallback
  }
}

async function deleteSubmission(id) {
  const filtered = readLocalSubmissions().filter((s) => s.id !== id);
  writeLocalSubmissions(filtered);
  state.submissions = filtered;

  try {
    await fetch(`/api/submissions/${encodeURIComponent(id)}`, { method: "DELETE" });
  } catch {
    // Deleted locally
  }
}

// ================= LOGIN / INPUT SISWA =================
function initLoginView() {
  const avatarContainer = document.getElementById("avatar-selector");
  const classSelect = document.getElementById("student-class-select");
  const form = document.getElementById("student-form");
  const errEl = document.getElementById("login-error");

  function renderAvatars() {
    avatarContainer.innerHTML = AVATARS.map(
      (av) => `
      <button type="button" class="avatar-card ${av.id === state.selectedAvatarId ? "selected" : ""}" data-avatar="${av.id}">
        <div>${av.svg}</div>
        <span class="avatar-name">${escapeHtml(av.name)}</span>
      </button>
    `
    ).join("");

    avatarContainer.querySelectorAll("[data-avatar]").forEach((btn) => {
      btn.addEventListener("click", () => {
        soundFX.playClick();
        state.selectedAvatarId = btn.getAttribute("data-avatar");
        renderAvatars();
      });
    });
  }

  renderAvatars();

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    errEl.classList.add("hidden");

    const name = document.getElementById("student-name").value.trim();
    const classSel = classSelect.value;
    const className = classSel;

    if (!name || name.length < 2) {
      errEl.textContent = "Mohon masukkan nama lengkap siswa terlebih dahulu.";
      errEl.classList.remove("hidden");
      return;
    }
    if (!className) {
      errEl.textContent = "Mohon pilih kelas siswa terlebih dahulu.";
      errEl.classList.remove("hidden");
      return;
    }

    soundFX.playWin();
    startQuiz({ name, className, avatarId: state.selectedAvatarId });
  });
}

// ================= QUIZ ENGINE =================
const MILESTONE_INDICES = [4, 9, 14, 19, 24]; // After Q5, Q10, Q15, Q20, Q25

function shuffleArray(items) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function getCurrentQuestion() {
  return state.quizQuestions[state.currentIndex] || QUESTIONS[state.currentIndex];
}

function startQuiz(student) {
  cleanupQuizRuntime();
  state.student = student;
  state.quizQuestions = shuffleArray(QUESTIONS);
  state.currentIndex = 0;
  state.answers = [];
  state.xp = 0;
  state.minigameXp = 0;
  state.streak = 0;
  state.maxStreak = 0;
  state.powerups = { fifty: 2, hint: 3, double: 2 };
  state.currentAnswered = false;
  state.doubleActive = false;
  state.eliminatedIndices = [];
  state.startTimeMs = Date.now();
  state.elapsedSec = 0;
  state.miniGameActive = false;

  const av = getAvatar(student.avatarId);
  document.getElementById("hud-avatar").innerHTML = av.svg;
  document.getElementById("hud-name").textContent = student.name;
  document.getElementById("hud-class").textContent = `Kelas ${student.className}`;

  state.timerInterval = setInterval(() => {
    state.elapsedSec = Math.floor((Date.now() - state.startTimeMs) / 1000);
    document.getElementById("hud-timer").textContent = formatDuration(state.elapsedSec);
    persistSession();
  }, 1000);

  switchView("quiz");
  renderQuestionStage();
}

function updateHud() {
  const qNum = state.currentIndex + 1;
  document.getElementById("hud-progress").textContent = `${qNum}/${QUESTIONS.length}`;
  document.getElementById("hud-streak").textContent = String(state.streak);
  document.getElementById("hud-xp").textContent = String(state.xp);
  document.getElementById("hud-timer").textContent = formatDuration(state.elapsedSec);

  const streakBadge = document.getElementById("hud-streak-badge");
  streakBadge.classList.toggle("streak-hot", state.streak >= 3);

  const pct = Math.round((state.answers.length / QUESTIONS.length) * 100);
  document.getElementById("quest-percent").textContent = `${pct}%`;

  const tilesEl = document.getElementById("quest-tiles");
  tilesEl.innerHTML = QUESTIONS.map((_, idx) => {
    const ans = state.answers[idx];
    const isMilestone = MILESTONE_INDICES.includes(idx) || idx === 29;
    let cls = "q-tile";
    if (ans) {
      cls += ans.isCorrect ? " done-ok" : " done-bad";
    } else if (idx === state.currentIndex) {
      cls += " current";
    } else if (isMilestone) {
      cls += " milestone";
    }
    const label = ans ? (ans.isCorrect ? "✓" : "✗") : isMilestone ? "★" : idx + 1;
    return `<div class="${cls}" title="Soal ${idx + 1}">${label}</div>`;
  }).join("");
}

function updatePowerupButtons() {
  const b50 = document.getElementById("pu-5050");
  const bHint = document.getElementById("pu-hint");
  const bDouble = document.getElementById("pu-double");

  document.getElementById("pu-5050-count").textContent = String(state.powerups.fifty);
  document.getElementById("pu-hint-count").textContent = String(state.powerups.hint);
  document.getElementById("pu-double-count").textContent = String(state.powerups.double);

  b50.disabled = state.currentAnswered || state.powerups.fifty <= 0 || state.eliminatedIndices.length > 0;
  bHint.disabled = state.currentAnswered || state.powerups.hint <= 0 || !document.getElementById("q-hint").classList.contains("hidden");
  bDouble.disabled = state.currentAnswered || state.powerups.double <= 0 || state.doubleActive;
  bDouble.classList.toggle("active", state.doubleActive);
}

function updateQuestionTimerUI(remainingMs) {
  const clampedMs = Math.max(0, remainingMs);
  const sec = Math.ceil(clampedMs / 1000);
  const pct = Math.max(0, Math.min(100, (clampedMs / (QUESTION_TIME_LIMIT * 1000)) * 100));

  const pill = document.getElementById("q-timer-pill");
  const textEl = document.getElementById("q-timer-text");
  const fillEl = document.getElementById("q-timer-fill");

  textEl.textContent = formatDuration(sec);
  fillEl.style.width = `${pct}%`;

  const stateCls = sec <= 10 ? "danger" : sec <= 20 ? "warn" : "";
  pill.className = `q-timer-pill${stateCls ? " " + stateCls : ""}`;
  fillEl.className = `q-timer-fill${stateCls ? " " + stateCls : ""}`;
}

function startQuestionTimer(deadlineMs = null) {
  stopQuestionTimer();
  state.questionDeadlineMs = deadlineMs || Date.now() + QUESTION_TIME_LIMIT * 1000;
  persistSession();
  updateQuestionTimerUI(state.questionDeadlineMs - Date.now());
  if (state.questionDeadlineMs <= Date.now()) {
    handleQuestionTimeout();
    return;
  }

  state.questionTimerInterval = setInterval(() => {
    const remainingMs = state.questionDeadlineMs - Date.now();
    updateQuestionTimerUI(remainingMs);
    if (remainingMs <= 0) {
      handleQuestionTimeout();
    }
  }, 250);
}

function handleQuestionTimeout() {
  if (state.currentAnswered) return;
  stopQuestionTimer();
  updateQuestionTimerUI(0);

  const q = getCurrentQuestion();
  state.currentAnswered = true;
  state.streak = 0;
  soundFX.playWrong();

  state.answers.push({
    questionId: q.id,
    topic: q.topic,
    chosenIndex: -1,
    correctIndex: q.correctIndex,
    isCorrect: false,
    timedOut: true
  });
  persistSession();

  renderOptions(q, -1);
  updateHud();
  updatePowerupButtons();

  const isMilestone = MILESTONE_INDICES.includes(state.currentIndex);
  const isLast = state.currentIndex === QUESTIONS.length - 1;
  const nextLabel = isLast
    ? "🏁 Selesai & Lihat Skor"
    : isMilestone
    ? "🕹️ Lanjut ke Mini-Game Bonus!"
    : "Soal Berikutnya ➡️";

  const fbEl = document.getElementById("q-feedback");
  fbEl.className = "feedback-banner bad";
  fbEl.innerHTML = `
    <div style="flex:1; min-width:220px;">
      <div style="font-weight:900; font-size:15px; margin-bottom:4px;">
        ⏰ Waktu Habis (1 Menit)! — Jawaban benar: ${LETTERS[q.correctIndex]}
      </div>
      <div style="font-size:13px; font-weight:600;">${escapeHtml(q.explanation)} <em>(Otomatis lanjut dalam 3 detik...)</em></div>
    </div>
    <button type="button" class="btn btn-primary" id="next-step-btn">${nextLabel}</button>
  `;

  document.getElementById("next-step-btn").addEventListener("click", () => {
    soundFX.playClick();
    advanceAfterQuestion();
  });

  state.autoAdvanceTimeout = setTimeout(() => {
    advanceAfterQuestion();
  }, 3000);
}

function renderQuestionStage({ restoring = false } = {}) {
  const qStage = document.getElementById("question-stage");
  const mgStage = document.getElementById("minigame-stage");
  qStage.classList.remove("hidden");
  mgStage.classList.add("hidden");
  mgStage.innerHTML = "";

  const q = getCurrentQuestion();
  const savedAnswer = restoring ? state.answers[state.currentIndex] : null;
  if (!restoring) {
    state.currentAnswered = false;
    state.doubleActive = false;
    state.eliminatedIndices = [];
  }

  updateHud();

  document.getElementById("q-topic").textContent = `Bab: ${q.topic}`;
  document.getElementById("q-text").textContent = `${state.currentIndex + 1}. ${q.question}`;
  document.getElementById("q-blocks").innerHTML = renderScratchBlocks(q.blocks);

  const hintEl = document.getElementById("q-hint");
  hintEl.classList.add("hidden");
  hintEl.textContent = "";

  const fbEl = document.getElementById("q-feedback");
  fbEl.className = "hidden";
  fbEl.innerHTML = "";

  renderOptions(q, savedAnswer?.chosenIndex ?? null);
  updatePowerupButtons();
  if (savedAnswer) {
    state.currentAnswered = true;
    renderOptions(q, savedAnswer.chosenIndex);
    updatePowerupButtons();
    const isCorrect = savedAnswer.isCorrect;
    const fbEl = document.getElementById("q-feedback");
    const nextLabel = state.currentIndex === QUESTIONS.length - 1
      ? "🏁 Selesai & Lihat Skor"
      : MILESTONE_INDICES.includes(state.currentIndex)
      ? "🕹️ Lanjut ke Mini-Game Bonus!"
      : "Soal Berikutnya ➡️";
    fbEl.className = `feedback-banner ${isCorrect ? "ok" : "bad"}`;
    fbEl.innerHTML = `
      <div style="flex:1; min-width:220px;">
        <div style="font-weight:900; font-size:15px; margin-bottom:4px;">
          ${savedAnswer.timedOut ? `⏰ Waktu Habis — Jawaban benar: ${LETTERS[q.correctIndex]}` : isCorrect ? "✅ Tepat Sekali!" : `❌ Kurang Tepat — Jawaban benar: ${LETTERS[q.correctIndex]}`}
        </div>
        <div style="font-size:13px; font-weight:600;">${escapeHtml(q.explanation)}</div>
      </div>
      <button type="button" class="btn btn-primary" id="next-step-btn">${nextLabel}</button>
    `;
    document.getElementById("next-step-btn").addEventListener("click", () => advanceAfterQuestion());
    if (state.miniGameActive && MILESTONE_INDICES.includes(state.currentIndex)) {
      launchMiniGame(state.currentIndex);
    }
    return;
  }
  startQuestionTimer(restoring ? state.questionDeadlineMs : null);
}

function renderOptions(q, chosenIdx = null) {
  const optionsEl = document.getElementById("q-options");
  optionsEl.innerHTML = q.options
    .map((opt, idx) => {
      let cls = "option-btn";
      const eliminated = state.eliminatedIndices.includes(idx);
      if (eliminated) cls += " eliminated";
      if (state.currentAnswered) {
        if (idx === q.correctIndex) cls += " correct";
        else if (idx === chosenIdx) cls += " wrong";
      }
      return `
        <button type="button" class="${cls}" data-opt="${idx}" ${state.currentAnswered || eliminated ? "disabled" : ""}>
          <span class="option-letter">${LETTERS[idx]}</span>
          <span>${escapeHtml(opt)}</span>
        </button>
      `;
    })
    .join("");

  if (!state.currentAnswered) {
    optionsEl.querySelectorAll("[data-opt]").forEach((btn) => {
      btn.addEventListener("click", () => {
        handleAnswer(Number(btn.getAttribute("data-opt")));
      });
    });
  }
}

function handleAnswer(chosenIndex) {
  if (state.currentAnswered) return;
  stopQuestionTimer();
  const q = getCurrentQuestion();
  const isCorrect = chosenIndex === q.correctIndex;
  state.currentAnswered = true;

  let earnedXp = 0;
  if (isCorrect) {
    state.streak += 1;
    if (state.streak > state.maxStreak) state.maxStreak = state.streak;
    earnedXp = 100 + (state.streak - 1) * 15;
    if (state.doubleActive) earnedXp *= 2;
    state.xp += earnedXp;
    soundFX.playCorrect(state.streak);
  } else {
    state.streak = 0;
    soundFX.playWrong();
  }

  state.answers.push({
    questionId: q.id,
    topic: q.topic,
    chosenIndex,
    correctIndex: q.correctIndex,
    isCorrect
  });
  persistSession();

  renderOptions(q, chosenIndex);
  updateHud();
  updatePowerupButtons();

  const isMilestone = MILESTONE_INDICES.includes(state.currentIndex);
  const isLast = state.currentIndex === QUESTIONS.length - 1;
  const nextLabel = isLast
    ? "🏁 Selesai & Lihat Skor"
    : isMilestone
    ? "🕹️ Lanjut ke Mini-Game Bonus!"
    : "Soal Berikutnya ➡️";

  const fbEl = document.getElementById("q-feedback");
  fbEl.className = `feedback-banner ${isCorrect ? "ok" : "bad"}`;
  fbEl.innerHTML = `
    <div style="flex:1; min-width:220px;">
      <div style="font-weight:900; font-size:15px; margin-bottom:4px;">
        ${isCorrect ? `✅ Tepat Sekali! (+${earnedXp} XP)` : `❌ Kurang Tepat — Jawaban benar: ${LETTERS[q.correctIndex]}`}
      </div>
      <div style="font-size:13px; font-weight:600;">${escapeHtml(q.explanation)}</div>
    </div>
    <button type="button" class="btn ${isCorrect ? "btn-success" : "btn-primary"}" id="next-step-btn">${nextLabel}</button>
  `;

  document.getElementById("next-step-btn").addEventListener("click", () => {
    soundFX.playClick();
    advanceAfterQuestion();
  });
}

function advanceAfterQuestion() {
  stopQuestionTimer();
  const idx = state.currentIndex;
  if (idx === QUESTIONS.length - 1) {
    finishQuiz();
    return;
  }

  // Trigger integrated Mini-Game at Q5, Q10, Q15, Q20, Q25
  if (MILESTONE_INDICES.includes(idx)) {
    launchMiniGame(idx);
    return;
  }

  state.currentIndex += 1;
  persistSession();
  renderQuestionStage();
}

function launchMiniGame(milestoneIdx) {
  state.miniGameActive = true;
  persistSession();
  const qStage = document.getElementById("question-stage");
  const mgStage = document.getElementById("minigame-stage");
  qStage.classList.add("hidden");
  mgStage.classList.remove("hidden");

  const av = getAvatar(state.student.avatarId);
  const emojiMap = { scratchy: "🐱", aibot: "🤖", fox: "🦊", owl: "🦉" };

  const doneHandler = (bonusXp) => {
    state.activeMiniGameCleanup = null;
    state.miniGameActive = false;
    if (bonusXp > 0) {
      state.xp += bonusXp;
      state.minigameXp += bonusXp;
    }
    state.currentIndex += 1;
    persistSession();
    renderQuestionStage();
  };

  if (milestoneIdx === 9 || milestoneIdx === 19) {
    mountSpriteMazeGame(mgStage, {
      roundIndex: milestoneIdx === 9 ? 0 : 1,
      avatarEmoji: emojiMap[av.id] || "🤖",
      onComplete: doneHandler
    });
  } else {
    const roundMap = { 4: 0, 14: 1, 24: 2 };
    state.activeMiniGameCleanup = mountBlockCatcherGame(mgStage, {
      roundIndex: roundMap[milestoneIdx] || 0,
      avatarColor: av.color,
      onComplete: doneHandler
    });
  }
}

function initPowerUps() {
  document.getElementById("pu-5050").addEventListener("click", () => {
    if (state.currentAnswered || state.powerups.fifty <= 0 || state.eliminatedIndices.length > 0) return;
    const q = getCurrentQuestion();
    const wrongIndices = [0, 1, 2, 3].filter((i) => i !== q.correctIndex);
    // Shuffle and pick 2 wrong options
    wrongIndices.sort(() => Math.random() - 0.5);
    state.eliminatedIndices = wrongIndices.slice(0, 2);
    state.powerups.fifty -= 1;
    persistSession();
    soundFX.playClick();
    renderOptions(q);
    updatePowerupButtons();
  });

  document.getElementById("pu-hint").addEventListener("click", () => {
    if (state.currentAnswered || state.powerups.hint <= 0) return;
    const q = getCurrentQuestion();
    const hintEl = document.getElementById("q-hint");
    hintEl.textContent = `💡 Petunjuk AI: ${q.hint}`;
    hintEl.classList.remove("hidden");
    state.powerups.hint -= 1;
    persistSession();
    soundFX.playClick();
    updatePowerupButtons();
  });

  document.getElementById("pu-double").addEventListener("click", () => {
    if (state.currentAnswered || state.powerups.double <= 0 || state.doubleActive) return;
    state.doubleActive = true;
    state.powerups.double -= 1;
    persistSession();
    soundFX.playCatch();
    updatePowerupButtons();
  });
}

// ================= SCORE RESULTS VIEW =================
async function finishQuiz() {
  cleanupQuizRuntime();
  soundFX.playWin();

  const correctCount = state.answers.filter((a) => a.isCorrect).length;
  const score = Math.round((correctCount / QUESTIONS.length) * 100);
  const durationSec = Math.max(1, Math.floor((Date.now() - state.startTimeMs) / 1000));

  const submission = {
    id: `sub_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    studentName: state.student.name,
    className: state.student.className,
    avatarId: state.student.avatarId,
    subject: SUBJECT_NAME,
    totalQuestions: QUESTIONS.length,
    correctCount,
    score,
    xp: state.xp,
    minigameXp: state.minigameXp,
    maxStreak: state.maxStreak,
    durationSec,
    submittedAt: new Date().toISOString(),
    answers: state.answers
  };

  state.lastSubmission = submission;
  await saveSubmission(submission);
  renderResultsView(submission);
  switchView("results");
}

function renderResultsView(sub) {
  document.getElementById("res-score").textContent = String(sub.score);
  const circle = document.getElementById("res-circle");
  circle.style.borderColor = sub.score >= 75 ? "#16a34a" : sub.score >= 60 ? "#f59e0b" : "#dc2626";

  document.getElementById("res-predicate").textContent = getPredicate(sub.score);
  document.getElementById("res-name").textContent = sub.studentName;
  document.getElementById("res-meta").textContent = `Kelas ${sub.className} • Mapel ${sub.subject} • ${formatDateTime(sub.submittedAt)}`;

  document.getElementById("res-correct").textContent = `${sub.correctCount}/${sub.totalQuestions}`;
  document.getElementById("res-xp").textContent = `${sub.xp} XP`;
  document.getElementById("res-streak").textContent = `${sub.maxStreak}x`;
  document.getElementById("res-duration").textContent = formatDuration(sub.durationSec);

  // Per-topic mastery
  const topicBarsEl = document.getElementById("res-topic-bars");
  topicBarsEl.innerHTML = TOPICS.map((topic) => {
    const items = sub.answers.filter((a) => a.topic === topic);
    const ok = items.filter((a) => a.isCorrect).length;
    const pct = items.length ? Math.round((ok / items.length) * 100) : 0;
    return `
      <div class="topic-row">
        <span>${escapeHtml(topic)}</span>
        <div class="bar-track"><div class="bar-fill" style="width:${pct}%"></div></div>
        <span>${ok}/${items.length} (${pct}%)</span>
      </div>
    `;
  }).join("");

  const filterSel = document.getElementById("res-review-filter");
  filterSel.value = "all";
  renderReviewList(sub, "all");
  filterSel.onchange = () => renderReviewList(sub, filterSel.value);
}

function renderReviewList(sub, filterMode) {
  const listEl = document.getElementById("res-review-list");
  const filtered = sub.answers.filter((ans) => {
    if (filterMode === "wrong") return !ans.isCorrect;
    if (filterMode === "correct") return ans.isCorrect;
    return true;
  });

  if (filtered.length === 0) {
    listEl.innerHTML = `<p style="color:var(--muted); font-weight:700;">Tidak ada soal pada filter ini.</p>`;
    return;
  }

  listEl.innerHTML = filtered
    .map((ans) => {
      const q = QUESTIONS.find((item) => item.id === ans.questionId);
      if (!q) return "";
      const isTimedOut = ans.timedOut || ans.chosenIndex < 0 || !q.options[ans.chosenIndex];
      const chosenDisplay = isTimedOut
        ? "⏰ Waktu Habis (Tidak dijawab)"
        : `${LETTERS[ans.chosenIndex]}. ${q.options[ans.chosenIndex]}`;
      const correctTxt = q.options[q.correctIndex];
      const orderNum = sub.answers.indexOf(ans) + 1;
      return `
        <div class="review-item ${ans.isCorrect ? "ok" : "bad"}">
          <div style="display:flex; justify-content:space-between; gap:8px; flex-wrap:wrap; margin-bottom:6px;">
            <strong>Soal ${orderNum} (Bank #${q.id}) • ${escapeHtml(q.topic)}</strong>
            <span>${ans.isCorrect ? "✅ Benar" : isTimedOut ? "⏰ Waktu Habis" : "❌ Salah"}</span>
          </div>
          <p style="margin:0 0 8px; font-weight:700;">${escapeHtml(q.question)}</p>
          ${renderScratchBlocks(q.blocks)}
          <div style="font-size:13px; margin-top:8px;">
            <div><strong>Jawaban Siswa:</strong> ${escapeHtml(chosenDisplay)}</div>
            ${!ans.isCorrect ? `<div style="color:#15803d;"><strong>Kunci Jawaban:</strong> ${LETTERS[q.correctIndex]}. ${escapeHtml(correctTxt)}</div>` : ""}
            <div style="color:var(--muted); margin-top:4px;"><em>Pembahasan:</em> ${escapeHtml(q.explanation)}</div>
          </div>
        </div>
      `;
    })
    .join("");
}

// ================= TEACHER DASHBOARD =================
function initTeacherView() {
  const pinForm = document.getElementById("teacher-pin-form");
  const pinInput = document.getElementById("teacher-pin-input");
  const pinErr = document.getElementById("teacher-pin-error");

  pinForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (pinInput.value.trim() === TEACHER_PIN) {
      pinErr.classList.add("hidden");
      state.teacherUnlocked = true;
      soundFX.playWin();
      await openTeacherDashboard();
    } else {
      pinErr.classList.remove("hidden");
      soundFX.playWrong();
    }
  });

  document.getElementById("t-refresh-btn").addEventListener("click", async () => {
    soundFX.playClick();
    await openTeacherDashboard();
  });

  document.getElementById("t-seed-btn").addEventListener("click", async () => {
    soundFX.playClick();
    await seedSampleStudents();
    await openTeacherDashboard();
  });

  document.getElementById("t-export-csv-btn").addEventListener("click", exportCsv);
  document.getElementById("t-search").addEventListener("input", renderTeacherTable);
  document.getElementById("t-class-filter").addEventListener("change", renderTeacherTable);
  document.getElementById("t-sort").addEventListener("change", renderTeacherTable);

  const modal = document.getElementById("detail-modal");
  document.getElementById("modal-close-btn").addEventListener("click", () => modal.classList.add("hidden"));
  modal.addEventListener("click", (e) => {
    if (e.target === modal) modal.classList.add("hidden");
  });
}

async function openTeacherDashboard() {
  const gate = document.getElementById("teacher-pin-gate");
  const dash = document.getElementById("teacher-dashboard");

  if (!state.teacherUnlocked) {
    gate.classList.remove("hidden");
    dash.classList.add("hidden");
    const pinInput = document.getElementById("teacher-pin-input");
    const pinErr = document.getElementById("teacher-pin-error");
    pinInput.value = "";
    pinErr.classList.add("hidden");
    setTimeout(() => pinInput.focus(), 50);
    return;
  }

  gate.classList.add("hidden");
  dash.classList.remove("hidden");
  await loadSubmissions();

  // Populate class filter options
  const classFilter = document.getElementById("t-class-filter");
  const prevClass = classFilter.value;
  const classes = Array.from(new Set(state.submissions.map((s) => s.className))).sort();
  classFilter.innerHTML = `<option value="ALL">Semua Kelas</option>` +
    classes.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join("");
  if (classes.includes(prevClass)) classFilter.value = prevClass;

  renderTeacherStats();
  renderTeacherTable();
}

function renderTeacherStats() {
  const subs = state.submissions;
  const total = subs.length;
  const avg = total ? Math.round(subs.reduce((acc, s) => acc + s.score, 0) / total) : 0;
  const high = total ? Math.max(...subs.map((s) => s.score)) : 0;
  const passCount = subs.filter((s) => s.score >= 75).length;
  const passRate = total ? Math.round((passCount / total) * 100) : 0;

  document.getElementById("t-total-students").textContent = String(total);
  document.getElementById("t-avg-score").textContent = String(avg);
  document.getElementById("t-high-score").textContent = String(high);
  document.getElementById("t-pass-rate").textContent = `${passRate}%`;

  // Item analysis: top 3 hardest questions
  const hardBox = document.getElementById("t-hardest-box");
  const hardList = document.getElementById("t-hardest-list");
  if (total === 0) {
    hardBox.classList.add("hidden");
    return;
  }

  const qStats = QUESTIONS.map((q) => {
    let attempts = 0;
    let correct = 0;
    subs.forEach((s) => {
      const a = (s.answers || []).find((x) => x.questionId === q.id);
      if (a) {
        attempts += 1;
        if (a.isCorrect) correct += 1;
      }
    });
    const acc = attempts ? Math.round((correct / attempts) * 100) : 100;
    return { id: q.id, topic: q.topic, question: q.question, acc, attempts };
  })
    .filter((x) => x.attempts > 0)
    .sort((a, b) => a.acc - b.acc)
    .slice(0, 3);

  hardBox.classList.remove("hidden");
  hardList.innerHTML = qStats
    .map(
      (item) => `
      <div>• <strong>Soal #${item.id}</strong> (${escapeHtml(item.topic)}) — Akurasi benar: <strong>${item.acc}%</strong> — ${escapeHtml(item.question.slice(0, 90))}${item.question.length > 90 ? "..." : ""}</div>
    `
    )
    .join("");
}

function getFilteredSubmissions() {
  const query = document.getElementById("t-search").value.trim().toLowerCase();
  const cls = document.getElementById("t-class-filter").value;
  const sort = document.getElementById("t-sort").value;

  const list = state.submissions.filter((s) => {
    if (cls !== "ALL" && s.className !== cls) return false;
    if (query && !s.studentName.toLowerCase().includes(query)) return false;
    return true;
  });

  if (sort === "highest") list.sort((a, b) => b.score - a.score);
  else if (sort === "lowest") list.sort((a, b) => a.score - b.score);
  else if (sort === "name") list.sort((a, b) => a.studentName.localeCompare(b.studentName));
  else list.sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt));

  return list;
}

function renderTeacherTable() {
  const tbody = document.getElementById("t-table-body");
  const emptyMsg = document.getElementById("t-empty-msg");
  const list = getFilteredSubmissions();

  if (list.length === 0) {
    tbody.innerHTML = "";
    emptyMsg.classList.remove("hidden");
    return;
  }

  emptyMsg.classList.add("hidden");
  tbody.innerHTML = list
    .map((s) => {
      const av = getAvatar(s.avatarId);
      const passed = s.score >= 75;
      return `
        <tr>
          <td>
            <div style="display:flex; align-items:center; gap:8px;">
              <span style="width:28px; height:28px; display:inline-grid; place-items:center;">${av.svg.replace('width="48" height="48"', 'width="28" height="28"')}</span>
              <strong>${escapeHtml(s.studentName)}</strong>
            </div>
          </td>
          <td>${escapeHtml(s.className)}</td>
          <td>${s.correctCount}/${s.totalQuestions}</td>
          <td><strong>${s.score}</strong></td>
          <td>${s.xp} XP</td>
          <td>${formatDuration(s.durationSec)}</td>
          <td><span class="${passed ? "badge-pass" : "badge-remedial"}">${passed ? "Tuntas" : "Remedial"}</span></td>
          <td style="font-size:12px; color:var(--muted);">${formatDateTime(s.submittedAt)}</td>
          <td>
            <div style="display:flex; gap:6px;">
              <button type="button" class="btn btn-primary btn-sm" data-inspect="${escapeHtml(s.id)}">Tinjau Detail</button>
              <button type="button" class="btn btn-danger btn-sm" data-del-sub="${escapeHtml(s.id)}" title="Hapus data">🗑</button>
            </div>
          </td>
        </tr>
      `;
    })
    .join("");

  tbody.querySelectorAll("[data-inspect]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-inspect");
      const sub = state.submissions.find((x) => x.id === id);
      if (sub) openStudentDetailModal(sub);
    });
  });

  tbody.querySelectorAll("[data-del-sub]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const id = btn.getAttribute("data-del-sub");
      await deleteSubmission(id);
      renderTeacherStats();
      renderTeacherTable();
    });
  });
}

function openStudentDetailModal(sub) {
  const modal = document.getElementById("detail-modal");
  document.getElementById("modal-title").textContent = `Hasil Kerja: ${sub.studentName} (${sub.className})`;
  document.getElementById("modal-subtitle").textContent =
    `Nilai: ${sub.score}/100 • Benar: ${sub.correctCount}/30 • Skor Game: ${sub.xp} XP • Durasi: ${formatDuration(sub.durationSec)} • ${formatDateTime(sub.submittedAt)}`;

  const topicSummary = TOPICS.map((t) => {
    const items = (sub.answers || []).filter((a) => a.topic === t);
    const ok = items.filter((a) => a.isCorrect).length;
    return `<span class="stat-badge" style="font-size:12px;">${escapeHtml(t)}: ${ok}/${items.length}</span>`;
  }).join(" ");

  const answersHtml = QUESTIONS.map((q) => {
    const ans = (sub.answers || []).find((a) => a.questionId === q.id);
    if (!ans) return "";
    const isTimedOut = ans.timedOut || ans.chosenIndex < 0 || !q.options[ans.chosenIndex];
    const chosenDisplay = isTimedOut
      ? "⏰ Waktu Habis (Tidak dijawab)"
      : `${LETTERS[ans.chosenIndex]}. ${q.options[ans.chosenIndex]}`;
    const correctTxt = q.options[q.correctIndex];
    return `
      <div class="review-item ${ans.isCorrect ? "ok" : "bad"}">
        <div style="display:flex; justify-content:space-between; gap:8px; margin-bottom:4px;">
          <strong>Soal #${q.id} — ${escapeHtml(q.topic)}</strong>
          <span>${ans.isCorrect ? "✅ Benar" : isTimedOut ? "⏰ Waktu Habis" : "❌ Salah"}</span>
        </div>
        <div style="font-weight:700; margin-bottom:6px;">${escapeHtml(q.question)}</div>
        ${renderScratchBlocks(q.blocks)}
        <div style="font-size:13px; margin-top:6px;">
          <div><strong>Dipilih Siswa:</strong> ${escapeHtml(chosenDisplay)}</div>
          ${!ans.isCorrect ? `<div style="color:#15803d;"><strong>Kunci Jawaban:</strong> ${LETTERS[q.correctIndex]}. ${escapeHtml(correctTxt)}</div>` : ""}
        </div>
      </div>
    `;
  }).join("");

  document.getElementById("modal-body").innerHTML = `
    <div style="display:flex; flex-wrap:wrap; gap:8px; margin-bottom:16px;">${topicSummary}</div>
    <div class="review-list">${answersHtml}</div>
  `;
  modal.classList.remove("hidden");
}

async function seedSampleStudents() {
  const samples = [
    { name: "Nadia Azzahra", className: "VIII-A", avatarId: "owl", accuracy: 0.93, xp: 4120, dur: 485 },
    { name: "Dimas Saputra", className: "VIII-A", avatarId: "aibot", accuracy: 0.8, xp: 3340, dur: 540 },
    { name: "Bintang Mahesa", className: "VIII-B", avatarId: "scratchy", accuracy: 0.63, xp: 2450, dur: 610 }
  ];

  for (let i = 0; i < samples.length; i++) {
    const sp = samples[i];
    const answers = QUESTIONS.map((q, qIdx) => {
      // Deterministic mix so hardest items show meaningfully
      const isHard = [11, 21, 28, 29].includes(qIdx);
      const isCorrect = isHard ? sp.accuracy > 0.85 : ((qIdx * 7 + i * 3) % 10) / 10 < sp.accuracy;
      const chosenIndex = isCorrect ? q.correctIndex : (q.correctIndex + 1) % 4;
      return {
        questionId: q.id,
        topic: q.topic,
        chosenIndex,
        correctIndex: q.correctIndex,
        isCorrect
      };
    });
    const correctCount = answers.filter((a) => a.isCorrect).length;
    const score = Math.round((correctCount / QUESTIONS.length) * 100);

    await saveSubmission({
      id: `demo_${Date.now()}_${i}`,
      studentName: sp.name,
      className: sp.className,
      avatarId: sp.avatarId,
      subject: SUBJECT_NAME,
      totalQuestions: QUESTIONS.length,
      correctCount,
      score,
      xp: sp.xp,
      minigameXp: 360,
      maxStreak: Math.max(3, Math.round(correctCount / 3)),
      durationSec: sp.dur,
      submittedAt: new Date(Date.now() - (i + 1) * 3600 * 1000).toISOString(),
      answers
    });
  }
}

function exportCsv() {
  const list = getFilteredSubmissions();
  const headers = ["Nama Siswa", "Kelas", "Mapel", "Benar", "Total Soal", "Nilai", "Skor Game XP", "Kombo Tertinggi", "Durasi (detik)", "Status", "Waktu Pengumpulan"];
  const rows = list.map((s) => [
    s.studentName,
    s.className,
    s.subject,
    s.correctCount,
    s.totalQuestions,
    s.score,
    s.xp,
    s.maxStreak,
    s.durationSec,
    s.score >= 75 ? "Tuntas" : "Remedial",
    s.submittedAt
  ]);

  const csvContent =
    "\uFEFF" +
    [headers, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
      .join("\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "hasil-kuis-scratch-kka.csv";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// ================= INIT =================
function initGlobalNav() {
  navStudentBtn.addEventListener("click", () => {
    soundFX.playClick();
    if (state.lastSubmission && state.view === "results") {
      switchView("results");
    } else {
      switchView("login");
    }
  });

  // Secret Teacher Panel trigger: click the web logo 3 times within 2 seconds
  let logoClickCount = 0;
  let logoClickTimer = null;
  brandLogoTrigger.addEventListener("click", async () => {
    logoClickCount += 1;
    if (logoClickTimer) clearTimeout(logoClickTimer);
    if (logoClickCount >= 3) {
      logoClickCount = 0;
      logoClickTimer = null;
      soundFX.playClick();
      switchView("teacher");
      await openTeacherDashboard();
      return;
    }
    logoClickTimer = setTimeout(() => {
      logoClickCount = 0;
      logoClickTimer = null;
    }, 2000);
  });

  soundToggleBtn.addEventListener("click", () => {
    soundFX.muted = !soundFX.muted;
    soundToggleBtn.textContent = soundFX.muted ? "🔇 Suara: Mati" : "🔊 Suara: Aktif";
    if (!soundFX.muted) soundFX.playClick();
  });

  document.getElementById("res-print-btn").addEventListener("click", () => window.print());
  document.getElementById("res-retry-btn").addEventListener("click", () => {
    soundFX.playClick();
    switchView("login");
  });
}

async function restoreSession() {
  const saved = readSavedSession();
  if (!saved || !["quiz", "results", "teacher"].includes(saved.view)) return;

  state.student = saved.student || null;
  state.quizQuestions = Array.isArray(saved.quizQuestions) && saved.quizQuestions.length === QUESTIONS.length
    ? saved.quizQuestions
    : [...QUESTIONS];
  state.currentIndex = Math.min(Math.max(0, Number(saved.currentIndex) || 0), QUESTIONS.length - 1);
  state.answers = Array.isArray(saved.answers) ? saved.answers : [];
  state.xp = Number(saved.xp) || 0;
  state.minigameXp = Number(saved.minigameXp) || 0;
  state.streak = Number(saved.streak) || 0;
  state.maxStreak = Number(saved.maxStreak) || 0;
  state.powerups = saved.powerups || { fifty: 2, hint: 3, double: 2 };
  state.currentAnswered = Boolean(saved.currentAnswered);
  state.doubleActive = Boolean(saved.doubleActive);
  state.eliminatedIndices = Array.isArray(saved.eliminatedIndices) ? saved.eliminatedIndices : [];
  state.startTimeMs = Number(saved.startTimeMs) || Date.now();
  state.questionDeadlineMs = Number(saved.questionDeadlineMs) || 0;
  state.lastSubmission = saved.lastSubmission || null;
  state.miniGameActive = Boolean(saved.miniGameActive);

  if (saved.view === "quiz" && state.student) {
    const av = getAvatar(state.student.avatarId);
    document.getElementById("hud-avatar").innerHTML = av.svg;
    document.getElementById("hud-name").textContent = state.student.name;
    document.getElementById("hud-class").textContent = `Kelas ${state.student.className}`;
    state.elapsedSec = Math.floor((Date.now() - state.startTimeMs) / 1000);
    state.timerInterval = setInterval(() => {
      state.elapsedSec = Math.floor((Date.now() - state.startTimeMs) / 1000);
      document.getElementById("hud-timer").textContent = formatDuration(state.elapsedSec);
      persistSession();
    }, 1000);
    switchView("quiz");
    renderQuestionStage({ restoring: true });
    return;
  }

  if (saved.view === "results" && state.lastSubmission) {
    renderResultsView(state.lastSubmission);
    switchView("results");
    return;
  }

  if (saved.view === "teacher") {
    state.teacherUnlocked = false;
    switchView("teacher");
    await openTeacherDashboard();
  }
}

initGlobalNav();
initLoginView();
initPowerUps();
initTeacherView();
restoreSession();
loadSubmissions();
