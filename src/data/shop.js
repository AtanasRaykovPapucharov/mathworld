// Магазинът: ученически помагала, книги, цветове за Нула и жокери. Текстовете са в i18n → shop.items.<id>.
// effect: 'calculator' | 'formulas' | 'joker' | 'avatar' | 'book'
//   в изпитанията: 'hint' (подсказка преди отговора), 'formula' (ключовата формула), 'firstStep' (решението без крайния резултат),
//                  'closeness' (колко си близо при грешен отговор)
//   в менюто: 'next' (следваща глава по Учебния път), 'random' (случайна глава), 'recent' (последно посетени глави)
//   на картата: 'peek' (надникни в симулацията на заключена глава)
export const SHOP = [
  { id: 'ruler', cat: 'tools', price: 20, icon: 'straighten', color: '#f5c451', effect: 'hint' },
  { id: 'protractor', cat: 'tools', price: 30, icon: 'architecture', color: '#3dd6c6', effect: 'formula' },
  { id: 'compass', cat: 'tools', price: 40, icon: 'edit_location_alt', color: '#9d8cff', effect: 'next' },
  { id: 'backpack', cat: 'tools', price: 30, icon: 'backpack', color: '#ff8fa0', effect: 'recent' },
  { id: 'flask', cat: 'tools', price: 50, icon: 'science', color: '#ffb86b', effect: 'firstStep' },
  { id: 'globe', cat: 'tools', price: 60, icon: 'public', color: '#62b6ff', effect: 'random' },
  { id: 'calculator', cat: 'tools', price: 80, icon: 'calculate', color: '#5be39b', effect: 'calculator' },
  { id: 'microscope', cat: 'tools', price: 90, icon: 'biotech', color: '#d4ccff', effect: 'closeness' },
  { id: 'formulas', cat: 'tools', price: 100, icon: 'menu_book', color: '#f5c451', effect: 'formulas' },
  { id: 'telescope', cat: 'tools', price: 120, icon: 'satellite_alt', color: '#cfe8ff', effect: 'peek' },
  { id: 'joker', cat: 'boosts', price: 25, icon: 'style', color: '#ff6b81', effect: 'joker', consumable: true },
  { id: 'euclid', cat: 'books', price: 70, icon: 'change_history', color: '#3dd6c6', effect: 'book' },
  { id: 'alkhwarizmi', cat: 'books', price: 70, icon: 'functions', color: '#9d8cff', effect: 'book' },
  { id: 'galileo', cat: 'books', price: 80, icon: 'travel_explore', color: '#62b6ff', effect: 'book' },
  { id: 'newton', cat: 'books', price: 100, icon: 'psychology', color: '#ff6b81', effect: 'book' },
  { id: 'lavoisier', cat: 'books', price: 80, icon: 'scale', color: '#ffb86b', effect: 'book' },
  { id: 'gauss', cat: 'books', price: 90, icon: 'tag', color: '#f5c451', effect: 'book' },
  { id: 'mendeleev', cat: 'books', price: 80, icon: 'grid_on', color: '#5be39b', effect: 'book' },
  { id: 'bernoulli', cat: 'books', price: 80, icon: 'casino', color: '#ff8fa0', effect: 'book' },
  { id: 'kolmogorov', cat: 'books', price: 90, icon: 'join_inner', color: '#d4ccff', effect: 'book' },
  { id: 'nula-gold', cat: 'avatars', price: 0, icon: 'circle', color: '#f5c451', effect: 'avatar' },
  { id: 'nula-teal', cat: 'avatars', price: 40, icon: 'circle', color: '#3dd6c6', effect: 'avatar' },
  { id: 'nula-violet', cat: 'avatars', price: 40, icon: 'circle', color: '#9d8cff', effect: 'avatar' },
  { id: 'nula-rose', cat: 'avatars', price: 40, icon: 'circle', color: '#ff8fa0', effect: 'avatar' },
  { id: 'nula-sky', cat: 'avatars', price: 40, icon: 'circle', color: '#62b6ff', effect: 'avatar' },
  { id: 'nula-rainbow', cat: 'avatars', price: 150, icon: 'auto_awesome', color: 'rainbow', effect: 'avatar' }
]
export const CATS = ['tools', 'books', 'avatars', 'boosts']
export const getItem = id => SHOP.find(i => i.id === id)
