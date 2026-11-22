// Магазинът: ученически помагала, книги, цветове за Нула и жокери. Текстовете са в i18n → shop.items.<id>.
// effect: 'calculator' | 'formulas' | 'joker' | 'avatar' | 'book'
//   в изпитанията: 'hint' (подсказка преди отговора), 'formula' (ключовата формула), 'firstStep' (решението без крайния резултат),
//                  'closeness' (колко си близо при грешен отговор)
//   в менюто: 'next' (следваща глава по Учебния път), 'random' (случайна глава), 'recent' (последно посетени глави)
//   на картата: 'peek' (надникни в симулацията на заключена глава)
// Помагалата от левия панел, които се отключват: сензори, мини-игри и Лабораторният дневник.
// unlock: { kind: 'sensor' | 'game' | 'page', ref }. crystals: при толкова кристала се отключват сами (null = само с покупка).
export const UNLOCKS = [
  { id: 'u-sens-level', unlock: { kind: 'sensor', ref: 'level' }, price: 30, crystals: 3, icon: 'straighten', color: '#3dd6c6' },
  { id: 'u-sens-gyro', unlock: { kind: 'sensor', ref: 'gyro' }, price: 35, crystals: 6, icon: '360', color: '#62b6ff' },
  { id: 'u-sens-light', unlock: { kind: 'sensor', ref: 'light' }, price: 35, crystals: 10, icon: 'light_mode', color: '#ffd76a' },
  { id: 'u-sens-gps', unlock: { kind: 'sensor', ref: 'gps' }, price: 40, crystals: 15, icon: 'gps_fixed', color: '#7fe0a8' },
  { id: 'u-sens-tone', unlock: { kind: 'sensor', ref: 'tone' }, price: 40, crystals: 20, icon: 'speaker', color: '#ff8fa0' },
  { id: 'u-sens-pend', unlock: { kind: 'sensor', ref: 'pend' }, price: 50, crystals: 25, icon: 'timer', color: '#ffb86b' },
  { id: 'u-sens-sky', unlock: { kind: 'sensor', ref: 'sky' }, price: 60, crystals: 35, icon: 'nights_stay', color: '#9d8cff' },
  { id: 'u-game-geo', unlock: { kind: 'game', ref: 'geo' }, price: 40, crystals: 4, icon: 'travel_explore', color: '#a3e635' },
  { id: 'u-game-est', unlock: { kind: 'game', ref: 'est' }, price: 40, crystals: 8, icon: 'visibility', color: '#f5c451' },
  { id: 'u-game-blitz', unlock: { kind: 'game', ref: 'blitz' }, price: 50, crystals: 12, icon: 'bolt', color: '#ff6b81' },
  { id: 'u-game-duel', unlock: { kind: 'game', ref: 'duel' }, price: 50, crystals: 18, icon: 'people', color: '#62b6ff' },
  { id: 'u-notebook', unlock: { kind: 'page', ref: 'notebook' }, price: 50, crystals: null, icon: 'edit_note', color: '#f5c451' }
].map(u => ({ ...u, cat: 'tools', effect: 'unlock' }))

export const SHOP = [
  ...UNLOCKS,
  { id: 'ruler', cat: 'retired', price: 20, icon: 'straighten', color: '#f5c451', effect: 'hint' },
  { id: 'protractor', cat: 'retired', price: 30, icon: 'architecture', color: '#3dd6c6', effect: 'formula' },
  { id: 'compass', cat: 'retired', price: 40, icon: 'edit_location_alt', color: '#9d8cff', effect: 'next' },
  { id: 'backpack', cat: 'retired', price: 30, icon: 'backpack', color: '#ff8fa0', effect: 'recent' },
  { id: 'flask', cat: 'retired', price: 50, icon: 'science', color: '#ffb86b', effect: 'firstStep' },
  { id: 'globe', cat: 'retired', price: 60, icon: 'public', color: '#62b6ff', effect: 'random' },
  { id: 'calculator', cat: 'retired', price: 80, icon: 'calculate', color: '#5be39b', effect: 'calculator' },
  { id: 'microscope', cat: 'retired', price: 90, icon: 'biotech', color: '#d4ccff', effect: 'closeness' },
  { id: 'formulas', cat: 'retired', price: 100, icon: 'menu_book', color: '#f5c451', effect: 'formulas' },
  { id: 'telescope', cat: 'retired', price: 120, icon: 'satellite_alt', color: '#cfe8ff', effect: 'peek' },
  { id: 'joker', cat: 'retired', price: 25, icon: 'style', color: '#ff6b81', effect: 'joker', consumable: true },
  { id: 'euclid', cat: 'retired', price: 70, icon: 'change_history', color: '#3dd6c6', effect: 'book' },
  { id: 'alkhwarizmi', cat: 'retired', price: 70, icon: 'functions', color: '#9d8cff', effect: 'book' },
  { id: 'galileo', cat: 'retired', price: 80, icon: 'travel_explore', color: '#62b6ff', effect: 'book' },
  { id: 'newton', cat: 'retired', price: 100, icon: 'psychology', color: '#ff6b81', effect: 'book' },
  { id: 'lavoisier', cat: 'retired', price: 80, icon: 'scale', color: '#ffb86b', effect: 'book' },
  { id: 'gauss', cat: 'retired', price: 90, icon: 'tag', color: '#f5c451', effect: 'book' },
  { id: 'mendeleev', cat: 'retired', price: 80, icon: 'grid_on', color: '#5be39b', effect: 'book' },
  { id: 'bernoulli', cat: 'retired', price: 80, icon: 'casino', color: '#ff8fa0', effect: 'book' },
  { id: 'kolmogorov', cat: 'retired', price: 90, icon: 'join_inner', color: '#d4ccff', effect: 'book' },
  { id: 'nula-gold', cat: 'avatars', price: 0, icon: 'circle', color: '#f5c451', effect: 'avatar' },
  { id: 'nula-teal', cat: 'avatars', price: 40, icon: 'circle', color: '#3dd6c6', effect: 'avatar' },
  { id: 'nula-violet', cat: 'avatars', price: 40, icon: 'circle', color: '#9d8cff', effect: 'avatar' },
  { id: 'nula-rose', cat: 'avatars', price: 40, icon: 'circle', color: '#ff8fa0', effect: 'avatar' },
  { id: 'nula-sky', cat: 'avatars', price: 40, icon: 'circle', color: '#62b6ff', effect: 'avatar' },
  { id: 'nula-rainbow', cat: 'avatars', price: 150, icon: 'auto_awesome', color: 'rainbow', effect: 'avatar' }
]
export const CATS = ['tools', 'avatars']
export const unlockOf = (kind, ref) => UNLOCKS.find(u => u.unlock.kind === kind && u.unlock.ref === ref) || null
export const getItem = id => SHOP.find(i => i.id === id)
