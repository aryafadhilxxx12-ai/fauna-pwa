export const DIFFICULTIES = {
  easy: {
    id: "easy",
    label: "Mudah",
    optionsCount: 3,
    secondsPerQuestion: 20,
    lives: 5,
    points: 10
  },
  normal: {
    id: "normal",
    label: "Normal",
    optionsCount: 4,
    secondsPerQuestion: 15,
    lives: 3,
    points: 15
  },
  hard: {
    id: "hard",
    label: "Tantangan",
    optionsCount: 5,
    secondsPerQuestion: 11,
    lives: 2,
    points: 25
  }
};

export const PLAY_MODES = {
  relaxed: { id: "relaxed", label: "🌿 Santai" },
  timed: { id: "timed", label: "⏱️ Challenge Waktu" },
  survival: { id: "survival", label: "💖 Survival" },
  "2p": { id: "2p", label: "👥 2 Player" }
};

export function getPoolByClass(animals, classId) {
  if (!classId || classId === "all") return animals;
  const filtered = animals.filter((a) => a.classId === classId);
  return filtered.length ? filtered : animals;
}

export function buildOptions(target, allAnimals, diffId = "normal") {
  const cfg = DIFFICULTIES[diffId] || DIFFICULTIES.normal;
  const needed = Math.max(2, cfg.optionsCount - 1);

  const sameClass = allAnimals.filter(
    (a) => a.id !== target.id && a.classId === target.classId
  );
  const others = allAnimals.filter(
    (a) => a.id !== target.id && a.classId !== target.classId
  );

  const shuffle = (arr) => {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };

  const distractors = [
    ...shuffle(sameClass).slice(0, needed),
    ...shuffle(others)
  ].slice(0, needed);

  return shuffle([target, ...distractors]);
}