// Всички 118 елемента от Менделеевата таблица (имена на двата езика, маси, изотопи, слоеве).
// mass — стандартна атомна маса (за нестабилните — масовото число на най-стабилния изотоп);
// n — неутрони в най-разпространения (или най-стабилния) изотоп;
// row/col — място в таблицата с 18 колони (редове 9 и 10 са лантанидите и актинидите);
// shells — електрони по слоеве K, L, M, N, O, P, Q (с известните изключения като Cr, Cu, Pd, Au…).
export const PERIODIC = [
  { Z: 1, sym: 'H', bg: 'Водород', en: 'Hydrogen', mass: 1.008, n: 0, cat: 'nonmetal', row: 1, col: 1, period: 1, shells: [1] },
  { Z: 2, sym: 'He', bg: 'Хелий', en: 'Helium', mass: 4.0026, n: 2, cat: 'noble', row: 1, col: 18, period: 1, shells: [2] },
  { Z: 3, sym: 'Li', bg: 'Литий', en: 'Lithium', mass: 6.94, n: 4, cat: 'alkali', row: 2, col: 1, period: 2, shells: [2, 1] },
  { Z: 4, sym: 'Be', bg: 'Берилий', en: 'Beryllium', mass: 9.0122, n: 5, cat: 'alkaline', row: 2, col: 2, period: 2, shells: [2, 2] },
  { Z: 5, sym: 'B', bg: 'Бор', en: 'Boron', mass: 10.81, n: 6, cat: 'metalloid', row: 2, col: 13, period: 2, shells: [2, 3] },
  { Z: 6, sym: 'C', bg: 'Въглерод', en: 'Carbon', mass: 12.011, n: 6, cat: 'nonmetal', row: 2, col: 14, period: 2, shells: [2, 4] },
  { Z: 7, sym: 'N', bg: 'Азот', en: 'Nitrogen', mass: 14.007, n: 7, cat: 'nonmetal', row: 2, col: 15, period: 2, shells: [2, 5] },
  { Z: 8, sym: 'O', bg: 'Кислород', en: 'Oxygen', mass: 15.999, n: 8, cat: 'nonmetal', row: 2, col: 16, period: 2, shells: [2, 6] },
  { Z: 9, sym: 'F', bg: 'Флуор', en: 'Fluorine', mass: 18.998, n: 10, cat: 'halogen', row: 2, col: 17, period: 2, shells: [2, 7] },
  { Z: 10, sym: 'Ne', bg: 'Неон', en: 'Neon', mass: 20.18, n: 10, cat: 'noble', row: 2, col: 18, period: 2, shells: [2, 8] },
  { Z: 11, sym: 'Na', bg: 'Натрий', en: 'Sodium', mass: 22.99, n: 12, cat: 'alkali', row: 3, col: 1, period: 3, shells: [2, 8, 1] },
  { Z: 12, sym: 'Mg', bg: 'Магнезий', en: 'Magnesium', mass: 24.305, n: 12, cat: 'alkaline', row: 3, col: 2, period: 3, shells: [2, 8, 2] },
  { Z: 13, sym: 'Al', bg: 'Алуминий', en: 'Aluminium', mass: 26.982, n: 14, cat: 'post', row: 3, col: 13, period: 3, shells: [2, 8, 3] },
  { Z: 14, sym: 'Si', bg: 'Силиций', en: 'Silicon', mass: 28.085, n: 14, cat: 'metalloid', row: 3, col: 14, period: 3, shells: [2, 8, 4] },
  { Z: 15, sym: 'P', bg: 'Фосфор', en: 'Phosphorus', mass: 30.974, n: 16, cat: 'nonmetal', row: 3, col: 15, period: 3, shells: [2, 8, 5] },
  { Z: 16, sym: 'S', bg: 'Сяра', en: 'Sulfur', mass: 32.06, n: 16, cat: 'nonmetal', row: 3, col: 16, period: 3, shells: [2, 8, 6] },
  { Z: 17, sym: 'Cl', bg: 'Хлор', en: 'Chlorine', mass: 35.45, n: 18, cat: 'halogen', row: 3, col: 17, period: 3, shells: [2, 8, 7] },
  { Z: 18, sym: 'Ar', bg: 'Аргон', en: 'Argon', mass: 39.95, n: 22, cat: 'noble', row: 3, col: 18, period: 3, shells: [2, 8, 8] },
  { Z: 19, sym: 'K', bg: 'Калий', en: 'Potassium', mass: 39.098, n: 20, cat: 'alkali', row: 4, col: 1, period: 4, shells: [2, 8, 8, 1] },
  { Z: 20, sym: 'Ca', bg: 'Калций', en: 'Calcium', mass: 40.078, n: 20, cat: 'alkaline', row: 4, col: 2, period: 4, shells: [2, 8, 8, 2] },
  { Z: 21, sym: 'Sc', bg: 'Скандий', en: 'Scandium', mass: 44.956, n: 24, cat: 'transition', row: 4, col: 3, period: 4, shells: [2, 8, 9, 2] },
  { Z: 22, sym: 'Ti', bg: 'Титан', en: 'Titanium', mass: 47.867, n: 26, cat: 'transition', row: 4, col: 4, period: 4, shells: [2, 8, 10, 2] },
  { Z: 23, sym: 'V', bg: 'Ванадий', en: 'Vanadium', mass: 50.942, n: 28, cat: 'transition', row: 4, col: 5, period: 4, shells: [2, 8, 11, 2] },
  { Z: 24, sym: 'Cr', bg: 'Хром', en: 'Chromium', mass: 51.996, n: 28, cat: 'transition', row: 4, col: 6, period: 4, shells: [2, 8, 13, 1] },
  { Z: 25, sym: 'Mn', bg: 'Манган', en: 'Manganese', mass: 54.938, n: 30, cat: 'transition', row: 4, col: 7, period: 4, shells: [2, 8, 13, 2] },
  { Z: 26, sym: 'Fe', bg: 'Желязо', en: 'Iron', mass: 55.845, n: 30, cat: 'transition', row: 4, col: 8, period: 4, shells: [2, 8, 14, 2] },
  { Z: 27, sym: 'Co', bg: 'Кобалт', en: 'Cobalt', mass: 58.933, n: 32, cat: 'transition', row: 4, col: 9, period: 4, shells: [2, 8, 15, 2] },
  { Z: 28, sym: 'Ni', bg: 'Никел', en: 'Nickel', mass: 58.693, n: 30, cat: 'transition', row: 4, col: 10, period: 4, shells: [2, 8, 16, 2] },
  { Z: 29, sym: 'Cu', bg: 'Мед', en: 'Copper', mass: 63.546, n: 34, cat: 'transition', row: 4, col: 11, period: 4, shells: [2, 8, 18, 1] },
  { Z: 30, sym: 'Zn', bg: 'Цинк', en: 'Zinc', mass: 65.38, n: 34, cat: 'transition', row: 4, col: 12, period: 4, shells: [2, 8, 18, 2] },
  { Z: 31, sym: 'Ga', bg: 'Галий', en: 'Gallium', mass: 69.723, n: 38, cat: 'post', row: 4, col: 13, period: 4, shells: [2, 8, 18, 3] },
  { Z: 32, sym: 'Ge', bg: 'Германий', en: 'Germanium', mass: 72.63, n: 42, cat: 'metalloid', row: 4, col: 14, period: 4, shells: [2, 8, 18, 4] },
  { Z: 33, sym: 'As', bg: 'Арсен', en: 'Arsenic', mass: 74.922, n: 42, cat: 'metalloid', row: 4, col: 15, period: 4, shells: [2, 8, 18, 5] },
  { Z: 34, sym: 'Se', bg: 'Селен', en: 'Selenium', mass: 78.971, n: 46, cat: 'nonmetal', row: 4, col: 16, period: 4, shells: [2, 8, 18, 6] },
  { Z: 35, sym: 'Br', bg: 'Бром', en: 'Bromine', mass: 79.904, n: 44, cat: 'halogen', row: 4, col: 17, period: 4, shells: [2, 8, 18, 7] },
  { Z: 36, sym: 'Kr', bg: 'Криптон', en: 'Krypton', mass: 83.798, n: 48, cat: 'noble', row: 4, col: 18, period: 4, shells: [2, 8, 18, 8] },
  { Z: 37, sym: 'Rb', bg: 'Рубидий', en: 'Rubidium', mass: 85.468, n: 48, cat: 'alkali', row: 5, col: 1, period: 5, shells: [2, 8, 18, 8, 1] },
  { Z: 38, sym: 'Sr', bg: 'Стронций', en: 'Strontium', mass: 87.62, n: 50, cat: 'alkaline', row: 5, col: 2, period: 5, shells: [2, 8, 18, 8, 2] },
  { Z: 39, sym: 'Y', bg: 'Итрий', en: 'Yttrium', mass: 88.906, n: 50, cat: 'transition', row: 5, col: 3, period: 5, shells: [2, 8, 18, 9, 2] },
  { Z: 40, sym: 'Zr', bg: 'Цирконий', en: 'Zirconium', mass: 91.224, n: 50, cat: 'transition', row: 5, col: 4, period: 5, shells: [2, 8, 18, 10, 2] },
  { Z: 41, sym: 'Nb', bg: 'Ниобий', en: 'Niobium', mass: 92.906, n: 52, cat: 'transition', row: 5, col: 5, period: 5, shells: [2, 8, 18, 12, 1] },
  { Z: 42, sym: 'Mo', bg: 'Молибден', en: 'Molybdenum', mass: 95.95, n: 56, cat: 'transition', row: 5, col: 6, period: 5, shells: [2, 8, 18, 13, 1] },
  { Z: 43, sym: 'Tc', bg: 'Технеций', en: 'Technetium', mass: 98, n: 55, cat: 'transition', row: 5, col: 7, period: 5, shells: [2, 8, 18, 13, 2], radioactive: true },
  { Z: 44, sym: 'Ru', bg: 'Рутений', en: 'Ruthenium', mass: 101.07, n: 58, cat: 'transition', row: 5, col: 8, period: 5, shells: [2, 8, 18, 15, 1] },
  { Z: 45, sym: 'Rh', bg: 'Родий', en: 'Rhodium', mass: 102.91, n: 58, cat: 'transition', row: 5, col: 9, period: 5, shells: [2, 8, 18, 16, 1] },
  { Z: 46, sym: 'Pd', bg: 'Паладий', en: 'Palladium', mass: 106.42, n: 60, cat: 'transition', row: 5, col: 10, period: 5, shells: [2, 8, 18, 18] },
  { Z: 47, sym: 'Ag', bg: 'Сребро', en: 'Silver', mass: 107.87, n: 60, cat: 'transition', row: 5, col: 11, period: 5, shells: [2, 8, 18, 18, 1] },
  { Z: 48, sym: 'Cd', bg: 'Кадмий', en: 'Cadmium', mass: 112.41, n: 66, cat: 'transition', row: 5, col: 12, period: 5, shells: [2, 8, 18, 18, 2] },
  { Z: 49, sym: 'In', bg: 'Индий', en: 'Indium', mass: 114.82, n: 66, cat: 'post', row: 5, col: 13, period: 5, shells: [2, 8, 18, 18, 3] },
  { Z: 50, sym: 'Sn', bg: 'Калай', en: 'Tin', mass: 118.71, n: 70, cat: 'post', row: 5, col: 14, period: 5, shells: [2, 8, 18, 18, 4] },
  { Z: 51, sym: 'Sb', bg: 'Антимон', en: 'Antimony', mass: 121.76, n: 70, cat: 'metalloid', row: 5, col: 15, period: 5, shells: [2, 8, 18, 18, 5] },
  { Z: 52, sym: 'Te', bg: 'Телур', en: 'Tellurium', mass: 127.6, n: 78, cat: 'metalloid', row: 5, col: 16, period: 5, shells: [2, 8, 18, 18, 6] },
  { Z: 53, sym: 'I', bg: 'Йод', en: 'Iodine', mass: 126.9, n: 74, cat: 'halogen', row: 5, col: 17, period: 5, shells: [2, 8, 18, 18, 7] },
  { Z: 54, sym: 'Xe', bg: 'Ксенон', en: 'Xenon', mass: 131.29, n: 78, cat: 'noble', row: 5, col: 18, period: 5, shells: [2, 8, 18, 18, 8] },
  { Z: 55, sym: 'Cs', bg: 'Цезий', en: 'Caesium', mass: 132.91, n: 78, cat: 'alkali', row: 6, col: 1, period: 6, shells: [2, 8, 18, 18, 8, 1] },
  { Z: 56, sym: 'Ba', bg: 'Барий', en: 'Barium', mass: 137.33, n: 82, cat: 'alkaline', row: 6, col: 2, period: 6, shells: [2, 8, 18, 18, 8, 2] },
  { Z: 57, sym: 'La', bg: 'Лантан', en: 'Lanthanum', mass: 138.91, n: 82, cat: 'lanthanide', row: 9, col: 3, period: 6, shells: [2, 8, 18, 18, 9, 2] },
  { Z: 58, sym: 'Ce', bg: 'Церий', en: 'Cerium', mass: 140.12, n: 82, cat: 'lanthanide', row: 9, col: 4, period: 6, shells: [2, 8, 18, 19, 9, 2] },
  { Z: 59, sym: 'Pr', bg: 'Празеодим', en: 'Praseodymium', mass: 140.91, n: 82, cat: 'lanthanide', row: 9, col: 5, period: 6, shells: [2, 8, 18, 21, 8, 2] },
  { Z: 60, sym: 'Nd', bg: 'Неодим', en: 'Neodymium', mass: 144.24, n: 82, cat: 'lanthanide', row: 9, col: 6, period: 6, shells: [2, 8, 18, 22, 8, 2] },
  { Z: 61, sym: 'Pm', bg: 'Прометий', en: 'Promethium', mass: 145, n: 84, cat: 'lanthanide', row: 9, col: 7, period: 6, shells: [2, 8, 18, 23, 8, 2], radioactive: true },
  { Z: 62, sym: 'Sm', bg: 'Самарий', en: 'Samarium', mass: 150.36, n: 90, cat: 'lanthanide', row: 9, col: 8, period: 6, shells: [2, 8, 18, 24, 8, 2] },
  { Z: 63, sym: 'Eu', bg: 'Европий', en: 'Europium', mass: 151.96, n: 90, cat: 'lanthanide', row: 9, col: 9, period: 6, shells: [2, 8, 18, 25, 8, 2] },
  { Z: 64, sym: 'Gd', bg: 'Гадолиний', en: 'Gadolinium', mass: 157.25, n: 94, cat: 'lanthanide', row: 9, col: 10, period: 6, shells: [2, 8, 18, 25, 9, 2] },
  { Z: 65, sym: 'Tb', bg: 'Тербий', en: 'Terbium', mass: 158.93, n: 94, cat: 'lanthanide', row: 9, col: 11, period: 6, shells: [2, 8, 18, 27, 8, 2] },
  { Z: 66, sym: 'Dy', bg: 'Диспрозий', en: 'Dysprosium', mass: 162.5, n: 98, cat: 'lanthanide', row: 9, col: 12, period: 6, shells: [2, 8, 18, 28, 8, 2] },
  { Z: 67, sym: 'Ho', bg: 'Холмий', en: 'Holmium', mass: 164.93, n: 98, cat: 'lanthanide', row: 9, col: 13, period: 6, shells: [2, 8, 18, 29, 8, 2] },
  { Z: 68, sym: 'Er', bg: 'Ербий', en: 'Erbium', mass: 167.26, n: 98, cat: 'lanthanide', row: 9, col: 14, period: 6, shells: [2, 8, 18, 30, 8, 2] },
  { Z: 69, sym: 'Tm', bg: 'Тулий', en: 'Thulium', mass: 168.93, n: 100, cat: 'lanthanide', row: 9, col: 15, period: 6, shells: [2, 8, 18, 31, 8, 2] },
  { Z: 70, sym: 'Yb', bg: 'Итербий', en: 'Ytterbium', mass: 173.05, n: 104, cat: 'lanthanide', row: 9, col: 16, period: 6, shells: [2, 8, 18, 32, 8, 2] },
  { Z: 71, sym: 'Lu', bg: 'Лутеций', en: 'Lutetium', mass: 174.97, n: 104, cat: 'lanthanide', row: 9, col: 17, period: 6, shells: [2, 8, 18, 32, 9, 2] },
  { Z: 72, sym: 'Hf', bg: 'Хафний', en: 'Hafnium', mass: 178.49, n: 108, cat: 'transition', row: 6, col: 4, period: 6, shells: [2, 8, 18, 32, 10, 2] },
  { Z: 73, sym: 'Ta', bg: 'Тантал', en: 'Tantalum', mass: 180.95, n: 108, cat: 'transition', row: 6, col: 5, period: 6, shells: [2, 8, 18, 32, 11, 2] },
  { Z: 74, sym: 'W', bg: 'Волфрам', en: 'Tungsten', mass: 183.84, n: 110, cat: 'transition', row: 6, col: 6, period: 6, shells: [2, 8, 18, 32, 12, 2] },
  { Z: 75, sym: 'Re', bg: 'Рений', en: 'Rhenium', mass: 186.21, n: 112, cat: 'transition', row: 6, col: 7, period: 6, shells: [2, 8, 18, 32, 13, 2] },
  { Z: 76, sym: 'Os', bg: 'Осмий', en: 'Osmium', mass: 190.23, n: 116, cat: 'transition', row: 6, col: 8, period: 6, shells: [2, 8, 18, 32, 14, 2] },
  { Z: 77, sym: 'Ir', bg: 'Иридий', en: 'Iridium', mass: 192.22, n: 116, cat: 'transition', row: 6, col: 9, period: 6, shells: [2, 8, 18, 32, 15, 2] },
  { Z: 78, sym: 'Pt', bg: 'Платина', en: 'Platinum', mass: 195.08, n: 117, cat: 'transition', row: 6, col: 10, period: 6, shells: [2, 8, 18, 32, 17, 1] },
  { Z: 79, sym: 'Au', bg: 'Злато', en: 'Gold', mass: 196.97, n: 118, cat: 'transition', row: 6, col: 11, period: 6, shells: [2, 8, 18, 32, 18, 1] },
  { Z: 80, sym: 'Hg', bg: 'Живак', en: 'Mercury', mass: 200.59, n: 122, cat: 'transition', row: 6, col: 12, period: 6, shells: [2, 8, 18, 32, 18, 2] },
  { Z: 81, sym: 'Tl', bg: 'Талий', en: 'Thallium', mass: 204.38, n: 124, cat: 'post', row: 6, col: 13, period: 6, shells: [2, 8, 18, 32, 18, 3] },
  { Z: 82, sym: 'Pb', bg: 'Олово', en: 'Lead', mass: 207.2, n: 126, cat: 'post', row: 6, col: 14, period: 6, shells: [2, 8, 18, 32, 18, 4] },
  { Z: 83, sym: 'Bi', bg: 'Бисмут', en: 'Bismuth', mass: 208.98, n: 126, cat: 'post', row: 6, col: 15, period: 6, shells: [2, 8, 18, 32, 18, 5] },
  { Z: 84, sym: 'Po', bg: 'Полоний', en: 'Polonium', mass: 209, n: 125, cat: 'post', row: 6, col: 16, period: 6, shells: [2, 8, 18, 32, 18, 6], radioactive: true },
  { Z: 85, sym: 'At', bg: 'Астат', en: 'Astatine', mass: 210, n: 125, cat: 'halogen', row: 6, col: 17, period: 6, shells: [2, 8, 18, 32, 18, 7], radioactive: true },
  { Z: 86, sym: 'Rn', bg: 'Радон', en: 'Radon', mass: 222, n: 136, cat: 'noble', row: 6, col: 18, period: 6, shells: [2, 8, 18, 32, 18, 8], radioactive: true },
  { Z: 87, sym: 'Fr', bg: 'Франций', en: 'Francium', mass: 223, n: 136, cat: 'alkali', row: 7, col: 1, period: 7, shells: [2, 8, 18, 32, 18, 8, 1], radioactive: true },
  { Z: 88, sym: 'Ra', bg: 'Радий', en: 'Radium', mass: 226, n: 138, cat: 'alkaline', row: 7, col: 2, period: 7, shells: [2, 8, 18, 32, 18, 8, 2], radioactive: true },
  { Z: 89, sym: 'Ac', bg: 'Актиний', en: 'Actinium', mass: 227, n: 138, cat: 'actinide', row: 10, col: 3, period: 7, shells: [2, 8, 18, 32, 18, 9, 2], radioactive: true },
  { Z: 90, sym: 'Th', bg: 'Торий', en: 'Thorium', mass: 232.04, n: 142, cat: 'actinide', row: 10, col: 4, period: 7, shells: [2, 8, 18, 32, 18, 10, 2], radioactive: true },
  { Z: 91, sym: 'Pa', bg: 'Протактиний', en: 'Protactinium', mass: 231.04, n: 140, cat: 'actinide', row: 10, col: 5, period: 7, shells: [2, 8, 18, 32, 20, 9, 2], radioactive: true },
  { Z: 92, sym: 'U', bg: 'Уран', en: 'Uranium', mass: 238.03, n: 146, cat: 'actinide', row: 10, col: 6, period: 7, shells: [2, 8, 18, 32, 21, 9, 2], radioactive: true },
  { Z: 93, sym: 'Np', bg: 'Нептуний', en: 'Neptunium', mass: 237, n: 144, cat: 'actinide', row: 10, col: 7, period: 7, shells: [2, 8, 18, 32, 22, 9, 2], radioactive: true },
  { Z: 94, sym: 'Pu', bg: 'Плутоний', en: 'Plutonium', mass: 244, n: 150, cat: 'actinide', row: 10, col: 8, period: 7, shells: [2, 8, 18, 32, 24, 8, 2], radioactive: true },
  { Z: 95, sym: 'Am', bg: 'Америций', en: 'Americium', mass: 243, n: 148, cat: 'actinide', row: 10, col: 9, period: 7, shells: [2, 8, 18, 32, 25, 8, 2], radioactive: true },
  { Z: 96, sym: 'Cm', bg: 'Кюрий', en: 'Curium', mass: 247, n: 151, cat: 'actinide', row: 10, col: 10, period: 7, shells: [2, 8, 18, 32, 25, 9, 2], radioactive: true },
  { Z: 97, sym: 'Bk', bg: 'Берклий', en: 'Berkelium', mass: 247, n: 150, cat: 'actinide', row: 10, col: 11, period: 7, shells: [2, 8, 18, 32, 27, 8, 2], radioactive: true },
  { Z: 98, sym: 'Cf', bg: 'Калифорний', en: 'Californium', mass: 251, n: 153, cat: 'actinide', row: 10, col: 12, period: 7, shells: [2, 8, 18, 32, 28, 8, 2], radioactive: true },
  { Z: 99, sym: 'Es', bg: 'Айнщайний', en: 'Einsteinium', mass: 252, n: 153, cat: 'actinide', row: 10, col: 13, period: 7, shells: [2, 8, 18, 32, 29, 8, 2], radioactive: true },
  { Z: 100, sym: 'Fm', bg: 'Фермий', en: 'Fermium', mass: 257, n: 157, cat: 'actinide', row: 10, col: 14, period: 7, shells: [2, 8, 18, 32, 30, 8, 2], radioactive: true },
  { Z: 101, sym: 'Md', bg: 'Менделевий', en: 'Mendelevium', mass: 258, n: 157, cat: 'actinide', row: 10, col: 15, period: 7, shells: [2, 8, 18, 32, 31, 8, 2], radioactive: true },
  { Z: 102, sym: 'No', bg: 'Нобелий', en: 'Nobelium', mass: 259, n: 157, cat: 'actinide', row: 10, col: 16, period: 7, shells: [2, 8, 18, 32, 32, 8, 2], radioactive: true },
  { Z: 103, sym: 'Lr', bg: 'Лоуренсий', en: 'Lawrencium', mass: 266, n: 163, cat: 'actinide', row: 10, col: 17, period: 7, shells: [2, 8, 18, 32, 32, 8, 3], radioactive: true },
  { Z: 104, sym: 'Rf', bg: 'Ръдърфордий', en: 'Rutherfordium', mass: 267, n: 163, cat: 'transition', row: 7, col: 4, period: 7, shells: [2, 8, 18, 32, 32, 10, 2], radioactive: true },
  { Z: 105, sym: 'Db', bg: 'Дубний', en: 'Dubnium', mass: 268, n: 163, cat: 'transition', row: 7, col: 5, period: 7, shells: [2, 8, 18, 32, 32, 11, 2], radioactive: true },
  { Z: 106, sym: 'Sg', bg: 'Сиборгий', en: 'Seaborgium', mass: 269, n: 163, cat: 'transition', row: 7, col: 6, period: 7, shells: [2, 8, 18, 32, 32, 12, 2], radioactive: true },
  { Z: 107, sym: 'Bh', bg: 'Борий', en: 'Bohrium', mass: 270, n: 163, cat: 'transition', row: 7, col: 7, period: 7, shells: [2, 8, 18, 32, 32, 13, 2], radioactive: true },
  { Z: 108, sym: 'Hs', bg: 'Хасий', en: 'Hassium', mass: 269, n: 161, cat: 'transition', row: 7, col: 8, period: 7, shells: [2, 8, 18, 32, 32, 14, 2], radioactive: true },
  { Z: 109, sym: 'Mt', bg: 'Майтнерий', en: 'Meitnerium', mass: 278, n: 169, cat: 'transition', row: 7, col: 9, period: 7, shells: [2, 8, 18, 32, 32, 15, 2], radioactive: true },
  { Z: 110, sym: 'Ds', bg: 'Дармщатий', en: 'Darmstadtium', mass: 281, n: 171, cat: 'transition', row: 7, col: 10, period: 7, shells: [2, 8, 18, 32, 32, 16, 2], radioactive: true },
  { Z: 111, sym: 'Rg', bg: 'Рентгений', en: 'Roentgenium', mass: 282, n: 171, cat: 'transition', row: 7, col: 11, period: 7, shells: [2, 8, 18, 32, 32, 17, 2], radioactive: true },
  { Z: 112, sym: 'Cn', bg: 'Коперниций', en: 'Copernicium', mass: 285, n: 173, cat: 'transition', row: 7, col: 12, period: 7, shells: [2, 8, 18, 32, 32, 18, 2], radioactive: true },
  { Z: 113, sym: 'Nh', bg: 'Нихоний', en: 'Nihonium', mass: 286, n: 173, cat: 'post', row: 7, col: 13, period: 7, shells: [2, 8, 18, 32, 32, 18, 3], radioactive: true },
  { Z: 114, sym: 'Fl', bg: 'Флеровий', en: 'Flerovium', mass: 289, n: 175, cat: 'post', row: 7, col: 14, period: 7, shells: [2, 8, 18, 32, 32, 18, 4], radioactive: true },
  { Z: 115, sym: 'Mc', bg: 'Московий', en: 'Moscovium', mass: 290, n: 175, cat: 'post', row: 7, col: 15, period: 7, shells: [2, 8, 18, 32, 32, 18, 5], radioactive: true },
  { Z: 116, sym: 'Lv', bg: 'Ливерморий', en: 'Livermorium', mass: 293, n: 177, cat: 'post', row: 7, col: 16, period: 7, shells: [2, 8, 18, 32, 32, 18, 6], radioactive: true },
  { Z: 117, sym: 'Ts', bg: 'Тенесин', en: 'Tennessine', mass: 294, n: 177, cat: 'halogen', row: 7, col: 17, period: 7, shells: [2, 8, 18, 32, 32, 18, 7], radioactive: true },
  { Z: 118, sym: 'Og', bg: 'Оганесон', en: 'Oganesson', mass: 294, n: 176, cat: 'noble', row: 7, col: 18, period: 7, shells: [2, 8, 18, 32, 32, 18, 8], radioactive: true }
]

export const CATEGORIES = ['alkali', 'alkaline', 'transition', 'post', 'metalloid', 'nonmetal', 'halogen', 'noble', 'lanthanide', 'actinide']
export const CAT_COLOR = {
  alkali: '#ff8a65', alkaline: '#ffb74d', transition: '#f5c451', post: '#9ccc65', metalloid: '#4db6ac',
  nonmetal: '#62b6ff', halogen: '#4dd0e1', noble: '#b39ddb', lanthanide: '#f48fb1', actinide: '#ce93d8'
}

/** Електронни слоеве на йон: при положителен йон електроните се махат от най-външния слой, при отрицателен — добавят се в него. */
export function ionShells (Z, e) {
  const el = PERIODIC[Z - 1]
  if (!el) return []
  const sh = [...el.shells]
  let d = e - Z
  while (d < 0 && sh.length) { const i = sh.length - 1; const k = Math.min(sh[i], -d); sh[i] -= k; d += k; if (sh[i] === 0) sh.pop() }
  if (d > 0) { if (sh.length) sh[sh.length - 1] += d; else sh.push(d) }
  return sh
}

export const BY_SYM = Object.fromEntries(PERIODIC.map(e => [e.sym, e]))
/** Закръглена (училищна) относителна атомна маса: цели числа, с изключение на хлора (35,5). */
export const schoolMass = sym => (sym === 'Cl' ? 35.5 : Math.round(BY_SYM[sym].mass))

/**
 * Разчита химична формула с всички елементи, скоби и кристалохидрати:
 * „Ca(OH)2“ → { Ca: 1, O: 2, H: 2 }, „CuSO4·5H2O“ → { Cu: 1, S: 1, O: 9, H: 10 }.
 * Връща null при грешка (непознат елемент, незатворена скоба…).
 */
export function parseAnyFormula (text) {
  const src = String(text || '').replace(/\s+/g, '').replace(/[₀-₉]/g, d => String('₀₁₂₃₄₅₆₇₈₉'.indexOf(d))).replace(/\[/g, '(').replace(/\]/g, ')')
  if (!src) return null
  const total = {}
  for (const part of src.split(/[·*.]/)) {
    if (!part) return null
    const m = part.match(/^(\d+)(.*)$/); const mult = m ? +m[1] : 1; const body = m ? m[2] : part
    let i = 0
    const group = () => {
      const out = {}
      while (i < body.length && body[i] !== ')') {
        let sub
        if (body[i] === '(') { i++; sub = group(); if (body[i] !== ')') throw new Error('('); i++ } else {
          const em = body.slice(i).match(/^[A-Z][a-z]?/); if (!em || !BY_SYM[em[0]]) throw new Error('el'); i += em[0].length; sub = { [em[0]]: 1 }
        }
        const dm = body.slice(i).match(/^\d+/); const k = dm ? +dm[0] : 1; if (dm) i += dm[0].length
        for (const [el, c] of Object.entries(sub)) out[el] = (out[el] || 0) + c * k
      }
      return out
    }
    try { const g = group(); if (i !== body.length || !Object.keys(g).length) return null; for (const [el, c] of Object.entries(g)) total[el] = (total[el] || 0) + c * mult } catch (e) { return null }
  }
  return total
}

// Цветове на атомите (CPK) за най-честите елементи; останалите — по категория.
const CPK = { H: '#f2f2f2', C: '#4a4a4a', N: '#4d7bff', O: '#ff4d4d', F: '#90e050', Cl: '#3ddc5a', Br: '#a62929', I: '#940094', S: '#ffd23d', P: '#ff8000', Na: '#b06cff', K: '#8f40d4', Mg: '#8aff00', Ca: '#3dff00', Fe: '#e08a3c', Cu: '#c88033', Zn: '#7d80b0', Al: '#bfa6a6', Si: '#f0c8a0', Ag: '#c0c0c0', Au: '#ffd123', Pb: '#575961' }
export const atomColor = sym => CPK[sym] || CAT_COLOR[BY_SYM[sym]?.cat] || '#a9a6d6'
