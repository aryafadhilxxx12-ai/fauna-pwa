export const BADGES = [
  {
    id: "first_catch",
    icon: "🌟",
    title: "Penemu Pertama",
    desc: "Buka 1 hewan pertama di Indeks."
  },
  {
    id: "streak_5",
    icon: "🔥",
    title: "Streak 5",
    desc: "Jawab benar 5 kali beruntun."
  },
  {
    id: "streak_12",
    icon: "⚡",
    title: "Streak 12",
    desc: "Jawab benar 12 kali beruntun."
  },
  {
    id: "dex_25",
    icon: "🧭",
    title: "Penjelajah 25",
    desc: "Buka 25 hewan di Indeks."
  },
  {
    id: "dex_50",
    icon: "🗺️",
    title: "Ahli Fauna 50",
    desc: "Buka 50 hewan di Indeks."
  },
  {
    id: "dex_100",
    icon: "👑",
    title: "Master 100 Hewan",
    desc: "Buka seluruh 100 hewan modern!"
  },
  {
    id: "class_master",
    icon: "🌈",
    title: "Sahabat 5 Kelas",
    desc: "Buka minimal 5 hewan dari tiap kelas."
  }
];

export function evaluateBadges(state, animals, classes) {
  const unlockedSet = new Set(state.unlockedIds);
  const ownedBadges = new Set(state.badges);
  const newlyEarned = [];

  const grant = (id) => {
    if (!ownedBadges.has(id)) {
      ownedBadges.add(id);
      newlyEarned.push(id);
    }
  };

  if (unlockedSet.size >= 1) grant("first_catch");
  if (state.bestStreak >= 5) grant("streak_5");
  if (state.bestStreak >= 12) grant("streak_12");
  if (unlockedSet.size >= 25) grant("dex_25");
  if (unlockedSet.size >= 50) grant("dex_50");
  if (unlockedSet.size >= 100) grant("dex_100");

  const allClassesReady = classes.every((cls) => {
    const count = animals.filter(
      (a) => a.classId === cls.id && unlockedSet.has(a.id)
    ).length;
    return count >= 5;
  });
  if (allClassesReady) grant("class_master");

  state.badges = [...ownedBadges];
  return newlyEarned
    .map((id) => BADGES.find((b) => b.id === id))
    .filter(Boolean);
}