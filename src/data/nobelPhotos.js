// Вариант 2: истински снимки на лауреатите, превърнати в монети (релефът се прави от яркостта на снимката).
// Как се добавя снимка:
//  1) използвай само снимка със свободен лиценз (обществено достояние или Creative Commons) и запиши автора и лиценза;
//  2) сложи файла в public/nobel/ (квадратна, около 400 × 400 px, лицето в средата);
//  3) добави ред тук. Ключът е slugOf(името от списъка), напр. 'marie-curie' за „Marie Curie, née Sklodowska“ → виж slugOf.
// Авторът и лицензът се показват в картичката на лауреата. Когато списъкът е празен, всички монети са с илюстрации.
export const NOBEL_PHOTOS = {
    "marie-curie": {
        file: "marie-curie.jpg",
        credit: "",
        license: "Public domain",
        source: "",
    },
    // 'albert-einstein': { file: 'albert-einstein.jpg', credit: 'Автор', license: 'Public domain', source: 'адрес на страницата със снимката' }
};

// „Marie Curie, née Sklodowska“ → 'marie-curie'; „Ernest Rutherford“ → 'ernest-rutherford'
export function slugOf(name) {
    return String(name)
        .replace(/,.*$/, "")
        .normalize("NFD")
        .replace(/[̀-ͯ]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
}
export const photoOf = (name) => NOBEL_PHOTOS[slugOf(name)] || null;
