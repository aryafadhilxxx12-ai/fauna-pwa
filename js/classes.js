export const ANIMAL_CLASSES = [
  {
    id: "mammal",
    label: "Mamalia",
    emoji: "🐾",
    accent: "#ff8fb1",
    uniqueFact:
      "Sebagian besar mamalia memiliki rambut atau bulu dan menyusui anaknya; kelelawar adalah satu-satunya mamalia yang benar-benar bisa terbang."
  },
  {
    id: "bird",
    label: "Burung",
    emoji: "🐦",
    accent: "#5cc4ff",
    uniqueFact:
      "Burung memiliki tulang berongga yang ringan dan kantung udara efisien, sehingga banyak jenisnya mampu bermigrasi ribuan kilometer."
  },
  {
    id: "fish",
    label: "Ikan",
    emoji: "🐠",
    accent: "#57d6a8",
    uniqueFact:
      "Ikan bernapas menggunakan insang dan punya sistem gurat sisi untuk merasakan getaran arus air di sekitarnya."
  },
  {
    id: "reptile",
    label: "Reptil",
    emoji: "🦎",
    accent: "#ffd166",
    uniqueFact:
      "Reptil berdarah dingin dan bersisik kering kedap air; banyak spesiesnya mengatur suhu tubuh dengan berjemur."
  },
  {
    id: "amphibian",
    label: "Amfibi",
    emoji: "🐸",
    accent: "#b8a4ff",
    uniqueFact:
      "Amfibi menjalani dua fase hidup—umumnya bernapas dengan insang saat larva lalu paru-paru dan kulit lembap saat dewasa."
  }
];

export const CLASS_MAP = Object.fromEntries(
  ANIMAL_CLASSES.map((cls) => [cls.id, cls])
);
