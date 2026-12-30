const STORAGE_KEY = "faunadex100_state_v1";

export const DEFAULT_STATE = Object.freeze({
  unlockedIds: [],
  bestStreak: 0,
  totalCorrect: 0,
  badges: [],
  prefs: {
    classId: "all",
    clueMode: "photo", // "photo" | "blur"
    playMode: "relaxed", // "relaxed" | "timed" | "survival" | "2p"
    difficulty: "normal" // "easy" | "normal" | "hard"
  }
});

export function loadState() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    if (!raw || typeof raw !== "object") return structuredClone(DEFAULT_STATE);

    return {
      unlockedIds: Array.isArray(raw.unlockedIds) ? [...new Set(raw.unlockedIds)] : [],
      bestStreak: Number.isFinite(raw.bestStreak) ? raw.bestStreak : 0,
      totalCorrect: Number.isFinite(raw.totalCorrect) ? raw.totalCorrect : 0,
      badges: Array.isArray(raw.badges) ? [...new Set(raw.badges)] : [],
      prefs: {
        ...DEFAULT_STATE.prefs,
        ...(raw.prefs && typeof raw.prefs === "object" ? raw.prefs : {})
      }
    };
  } catch {
    return structuredClone(DEFAULT_STATE);
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Abaikan error kuota/privasi
  }
}