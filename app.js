import { ANIMAL_CLASSES, CLASS_MAP } from "../data/classes.js";
import { ANIMALS } from "../data/animals.js";
import { sfx } from "./sfx.js";
import { loadState, saveState } from "./storage.js";
import { BADGES, evaluateBadges } from "./badges.js";
import { DIFFICULTIES, PLAY_MODES, getPoolByClass, buildOptions } from "./modes.js";
import { bindAnimalPhoto } from "./media.js";

const state = loadState();

const session = {
  questionNum: 0,
  current: null,
  answered: false,
  streak: 0,
  scores: [0, 0],
  turn: 0, // 0 = Player 1, 1 = Player 2
  lives: 3,
  timeLeft: 0,
  timerId: null,
  dexClassFilter: "all",
  toastTimer: null
};

const $ = (id) => document.getElementById(id);

function showToast(msg) {
  const el = $("toast");
  if (!el) return;
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(session.toastTimer);
  session.toastTimer = setTimeout(() => {
    el.hidden = true;
  }, 2600);
}

function stopTimer() {
  if (session.timerId) {
    clearInterval(session.timerId);
    session.timerId = null;
  }
}

function showScreen(screenId) {
  stopTimer();
  document.querySelectorAll(".screen").forEach((sec) => {
    sec.classList.toggle("is-active", sec.id === screenId);
  });
  document.querySelectorAll(".top-actions .chip-btn[data-screen]").forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.screen === screenId);
  });

  if (screenId === "homeScreen") renderHome();
  if (screenId === "dexScreen") renderDex();
  if (screenId === "badgeScreen") renderBadges();
}

function syncSfxButton() {
  const btn = $("sfxToggleBtn");
  if (!btn) return;
  btn.textContent = sfx.enabled ? "🔊 SFX ON" : "🔇 SFX OFF";
  btn.setAttribute("aria-pressed", String(sfx.enabled));
}

function renderHome() {
  $("homeUnlocked").textContent = `${state.unlockedIds.length} / ${ANIMALS.length}`;
  $("homeStreak").textContent = String(state.bestStreak);
  $("homeBadges").textContent = String(state.badges.length);

  const unlockedSet = new Set(state.unlockedIds);
  $("homeClassSummary").innerHTML = ANIMAL_CLASSES.map((cls) => {
    const total = ANIMALS.filter((a) => a.classId === cls.id).length;
    const open = ANIMALS.filter((a) => a.classId === cls.id && unlockedSet.has(a.id)).length;
    return `
      <div class="class-mini">
        <span class="emoji">${cls.emoji}</span>
        <strong>${cls.label}</strong>
        <span>${open} / ${total} terbuka</span>
      </div>
    `;
  }).join("");
}

function renderSetupPickers() {
  const classPicker = $("classPicker");
  const allBtn = `<button class="choice-pill ${state.prefs.classId === "all" ? "is-active" : ""}" type="button" data-class="all">🌈 Semua Kelas</button>`;
  const clsBtns = ANIMAL_CLASSES.map(
    (cls) => `<button class="choice-pill ${state.prefs.classId === cls.id ? "is-active" : ""}" type="button" data-class="${cls.id}">${cls.emoji} ${cls.label}</button>`
  ).join("");
  classPicker.innerHTML = allBtn + clsBtns;

  const markActive = (containerId, attr, value) => {
    $(containerId).querySelectorAll(".choice-pill").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset[attr] === value);
    });
  };

  markActive("clueModePicker", "clue", state.prefs.clueMode);
  markActive("playModePicker", "mode", state.prefs.playMode);
  markActive("diffPicker", "diff", state.prefs.difficulty);
}

function startSession() {
  const diff = DIFFICULTIES[state.prefs.difficulty] || DIFFICULTIES.normal;
  session.questionNum = 0;
  session.streak = 0;
  session.scores = [0, 0];
  session.turn = 0;
  session.lives = diff.lives;

  showScreen("gameScreen");
  nextQuestion();
}

function startTimerIfNeeded() {
  stopTimer();
  const wrap = $("hudExtraWrap");
  const extra = $("hudExtra");
  const mode = state.prefs.playMode;
  const diff = DIFFICULTIES[state.prefs.difficulty] || DIFFICULTIES.normal;

  if (mode === "survival") {
    wrap.innerHTML = `💖 <strong id="hudExtra">${session.lives}</strong>`;
    return;
  }

  if (mode === "timed") {
    session.timeLeft = diff.secondsPerQuestion;
    wrap.innerHTML = `⏱️ <strong id="hudExtra">${session.timeLeft}s</strong>`;
    session.timerId = setInterval(() => {
      session.timeLeft -= 1;
      const el = $("hudExtra");
      if (el) el.textContent = `${Math.max(0, session.timeLeft)}s`;
      if (session.timeLeft <= 0) {
        stopTimer();
        handleAnswer(null, true);
      }
    }, 1000);
    return;
  }

  wrap.innerHTML = `✨ <strong id="hudExtra">Santai</strong>`;
  if (extra) extra.textContent = "Santai";
}

function updateHud() {
  const mode = state.prefs.playMode;
  const diff = DIFFICULTIES[state.prefs.difficulty] || DIFFICULTIES.normal;
  const cls = CLASS_MAP[state.prefs.classId];

  $("hudTurn").textContent =
    mode === "2p" ? `👥 Giliran Player ${session.turn + 1}` : "👤 Solo";
  $("hudClass").textContent = cls ? `${cls.emoji} ${cls.label}` : "🌈 Semua Kelas";
  $("hudMode").textContent = PLAY_MODES[mode]?.label || "🌿 Santai";
  $("hudStreak").textContent = String(session.streak);
  $("hudScore").textContent =
    mode === "2p"
      ? `P1 ${session.scores[0]} : ${session.scores[1]} P2`
      : String(session.scores[0]);
  $("questionDiffBadge").textContent = diff.label;
}

function nextQuestion() {
  const pool = getPoolByClass(ANIMALS, state.prefs.classId);
  const current = pool[Math.floor(Math.random() * pool.length)];
  session.current = current;
  session.answered = false;
  session.questionNum += 1;

  updateHud();
  $("questionCounter").textContent = `Soal #${session.questionNum}`;
  $("nextQuestionBtn").disabled = true;
  $("feedbackText").textContent =
    state.prefs.clueMode === "blur"
      ? "Baca ciri-cirinya lalu tebak dari foto blur ringan!"
      : "Perhatikan foto jelasnya lalu pilih hewan yang tepat!";
  $("factText").textContent = "";

  const isBlurMode = state.prefs.clueMode === "blur";
  $("cluesBox").hidden = !isBlurMode;
  if (isBlurMode) {
    $("cluesList").innerHTML = current.clues.map((c) => `<li>${c}</li>`).join("");
  }

  bindAnimalPhoto($("quizPhoto"), $("photoFallback"), current, { blurred: isBlurMode });

  const options = buildOptions(current, ANIMALS, state.prefs.difficulty);
  $("optionsGrid").innerHTML = options
    .map(
      (opt) =>
        `<button class="option-btn" type="button" data-id="${opt.id}">${opt.name}</button>`
    )
    .join("");

  $("optionsGrid").querySelectorAll(".option-btn").forEach((btn) => {
    btn.addEventListener("click", () => handleAnswer(btn.dataset.id, false));
  });

  startTimerIfNeeded();
}

function handleAnswer(selectedId, isTimeout = false) {
  if (session.answered || !session.current) return;
  session.answered = true;
  stopTimer();

  const target = session.current;
  const cls = CLASS_MAP[target.classId];
  const diff = DIFFICULTIES[state.prefs.difficulty] || DIFFICULTIES.normal;
  const isCorrect = !isTimeout && selectedId === target.id;

  // Selalu perjelas gambar setelah dijawab (baik benar maupun salah)
  bindAnimalPhoto($("quizPhoto"), $("photoFallback"), target, { blurred: false });

  $("optionsGrid").querySelectorAll(".option-btn").forEach((btn) => {
    btn.disabled = true;
    if (btn.dataset.id === target.id) btn.classList.add("is-correct");
    else if (btn.dataset.id === selectedId) btn.classList.add("is-wrong");
  });

  if (isCorrect) {
    sfx.correct();
    session.streak += 1;
    session.scores[session.turn] += diff.points;
    state.totalCorrect += 1;
    if (session.streak > state.bestStreak) state.bestStreak = session.streak;

    const wasLocked = !state.unlockedIds.includes(target.id);
    if (wasLocked) state.unlockedIds.push(target.id);

    const newBadges = evaluateBadges(state, ANIMALS, ANIMAL_CLASSES);
    saveState(state);

    const playerLabel = state.prefs.playMode === "2p" ? `Player ${session.turn + 1} ` : "";
    $("feedbackText").textContent = `🎉 Benar! ${playerLabel}mendapat +${diff.points} poin — ${target.name}`;
    $("factText").textContent = `✨ Fakta ${cls?.label || "Kelas"}: ${cls?.uniqueFact || ""}`;

    if (newBadges.length) {
      sfx.badge();
      showToast(`🏅 Badge baru: ${newBadges.map((b) => b.title).join(", ")}`);
    } else if (wasLocked) {
      showToast(`📚 ${target.name} terbuka di Indeks!`);
    }
  } else {
    sfx.wrong();
    session.streak = 0;

    if (state.prefs.playMode === "survival") {
      session.lives = Math.max(0, session.lives - 1);
      const lifeEl = $("hudExtra");
      if (lifeEl) lifeEl.textContent = String(session.lives);
    }

    saveState(state);
    $("feedbackText").textContent = isTimeout
      ? `⏰ Waktu habis! Jawabannya ${target.name}.`
      : `💡 Belum tepat! Jawabannya ${target.name}.`;
    $("factText").textContent = `✨ Fakta ${cls?.label || "Kelas"}: ${cls?.uniqueFact || ""}`;
  }

  if (state.prefs.playMode === "2p") {
    session.turn = session.turn === 0 ? 1 : 0;
  }

  updateHud();

  if (state.prefs.playMode === "survival" && session.lives <= 0) {
    $("nextQuestionBtn").textContent = "🔄 Main Lagi (Survival)";
    $("nextQuestionBtn").disabled = false;
    $("nextQuestionBtn").dataset.restart = "1";
    showToast("💖 Nyawa habis! Tekan Main Lagi.");
  } else {
    $("nextQuestionBtn").textContent = "➡️ Soal Berikutnya";
    $("nextQuestionBtn").disabled = false;
    delete $("nextQuestionBtn").dataset.restart;
  }
}

function openEncyclopedia(animal) {
  const cls = CLASS_MAP[animal.classId];
  $("modalClassTag").textContent = `${cls?.emoji || "🐾"} ${cls?.label || animal.classId}`;
  $("modalPhoto").src = animal.imageUrl;
  $("modalPhoto").alt = animal.name;
  $("modalName").textContent = animal.name;
  $("modalClues").innerHTML = animal.clues.map((c) => `<li>${c}</li>`).join("");
  $("modalClassFact").textContent = cls?.uniqueFact || "";

  const dialog = $("encyclopediaModal");
  if (typeof dialog.showModal === "function") dialog.showModal();
}

function renderDex() {
  const unlockedSet = new Set(state.unlockedIds);
  $("dexProgressText").textContent = `${state.unlockedIds.length} / ${ANIMALS.length} hewan terbuka`;

  const tabs = [
    `<button class="choice-pill ${session.dexClassFilter === "all" ? "is-active" : ""}" type="button" data-dex-class="all">🌈 Semua</button>`,
    ...ANIMAL_CLASSES.map(
      (cls) => `<button class="choice-pill ${session.dexClassFilter === cls.id ? "is-active" : ""}" type="button" data-dex-class="${cls.id}">${cls.emoji} ${cls.label}</button>`
    )
  ];
  $("dexClassTabs").innerHTML = tabs.join("");

  $("dexClassTabs").querySelectorAll(".choice-pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      sfx.click();
      session.dexClassFilter = btn.dataset.dexClass;
      renderDex();
    });
  });

  const filtered =
    session.dexClassFilter === "all"
      ? ANIMALS
      : ANIMALS.filter((a) => a.classId === session.dexClassFilter);

  const grid = $("dexGrid");
  grid.innerHTML = "";

  filtered.forEach((animal) => {
    const isUnlocked = unlockedSet.has(animal.id);
    const cls = CLASS_MAP[animal.classId];
    const card = document.createElement("button");
    card.type = "button";
    card.className = `dex-card ${isUnlocked ? "" : "is-locked"}`;
    card.innerHTML = `
      <img class="dex-thumb" src="${animal.imageUrl}" alt="${isUnlocked ? animal.name : "Hewan terkunci"}" loading="lazy" referrerpolicy="no-referrer" />
      <span class="dex-meta">
        <span class="dex-name">${isUnlocked ? animal.name : "🔒 Terkunci"}</span>
        <span class="dex-sub">${cls?.emoji || ""} ${cls?.label || animal.classId}</span>
      </span>
    `;
    card.addEventListener("click", () => {
      sfx.click();
      if (!isUnlocked) {
        showToast("🔒 Tebak hewan ini dengan benar dulu untuk membuka ensiklopedianya!");
        return;
      }
      openEncyclopedia(animal);
    });
    grid.appendChild(card);
  });
}

function renderBadges() {
  const owned = new Set(state.badges);
  $("badgeGrid").innerHTML = BADGES.map((b) => {
    const unlocked = owned.has(b.id);
    return `
      <article class="badge-card ${unlocked ? "is-unlocked" : ""}">
        <div class="badge-icon">${unlocked ? b.icon : "🔒"}</div>
        <h3>${b.title}</h3>
        <p>${b.desc}</p>
      </article>
    `;
  }).join("");
}

function bindEvents() {
  document.querySelectorAll("[data-screen]").forEach((btn) => {
    btn.addEventListener("click", () => {
      sfx.click();
      showScreen(btn.dataset.screen);
    });
  });

  $("brandHomeBtn").addEventListener("click", () => {
    sfx.click();
    showScreen("homeScreen");
  });

  $("sfxToggleBtn").addEventListener("click", () => {
    sfx.toggle();
    syncSfxButton();
    if (sfx.enabled) sfx.click();
  });

  $("startSetupBtn").addEventListener("click", () => {
    sfx.click();
    renderSetupPickers();
    showScreen("setupScreen");
  });

  $("goDexFromHomeBtn").addEventListener("click", () => {
    sfx.click();
    showScreen("dexScreen");
  });

  $("classPicker").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-class]");
    if (!btn) return;
    sfx.click();
    state.prefs.classId = btn.dataset.class;
    saveState(state);
    renderSetupPickers();
  });

  $("clueModePicker").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-clue]");
    if (!btn) return;
    sfx.click();
    state.prefs.clueMode = btn.dataset.clue;
    saveState(state);
    renderSetupPickers();
  });

  $("playModePicker").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-mode]");
    if (!btn) return;
    sfx.click();
    state.prefs.playMode = btn.dataset.mode;
    saveState(state);
    renderSetupPickers();
  });

  $("diffPicker").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-diff]");
    if (!btn) return;
    sfx.click();
    state.prefs.difficulty = btn.dataset.diff;
    saveState(state);
    renderSetupPickers();
  });

  $("launchGameBtn").addEventListener("click", () => {
    sfx.click();
    startSession();
  });

  $("nextQuestionBtn").addEventListener("click", () => {
    sfx.click();
    if ($("nextQuestionBtn").dataset.restart === "1") {
      startSession();
    } else {
      nextQuestion();
    }
  });

  $("retryPhotoBtn").addEventListener("click", () => {
    if (!session.current) return;
    sfx.click();
    const img = $("quizPhoto");
    bindAnimalPhoto(img, $("photoFallback"), session.current, {
      blurred: state.prefs.clueMode === "blur" && !session.answered
    });
  });

  $("closeModalBtn").addEventListener("click", () => {
    sfx.click();
    $("encyclopediaModal").close();
  });
}

function registerSW() {
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    });
  }
}

syncSfxButton();
renderSetupPickers();
renderHome();
bindEvents();
registerSW();