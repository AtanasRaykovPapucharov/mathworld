// Profile and shop: English texts. The characters { } @ $ | are special in vue-i18n.
export default {
  nav: { shop: 'Shop', profile: 'Profile', diamonds: 'Diamonds' },
  ui: { close: 'Close' },
  shop: {
    kicker: 'Nula’s Shop',
    title: 'Tools and surprises',
    intro: 'You pay with diamonds: {star} for every star in the challenges and {world} for every completed world. Buying never takes away your progress.',
    balance: 'diamonds',
    cats: { tools: 'Supplies', books: 'Books', avatars: 'Colours for Nula', boosts: 'Jokers' },
    unlock: {
      sensor: 'Unlocks one more sensor in "Sensors": live measurements with your phone.',
      game: 'Unlocks one more mini-game.',
      page: 'Unlocks the Lab notebook: save measurements and experiments, compare them and download a table.',
      earn: 'It also unlocks by itself when you collect {n} crystals.',
      locked: 'This tool is still locked. Buy it with diamonds or keep on travelling.',
      buy: 'Unlock for {n}',
      orEarn: 'or collect {n} crystals (you have {have})',
      earned: 'Earned',
      new: 'New tool: {name}!'
    },
    useful: 'useful',
    owned: 'Yours',
    have: 'You have: {n}',
    read: 'Read',
    open: 'Open',
    wear: 'Choose',
    wearing: 'Chosen',
    inChallenges: 'in challenges',
    collect: 'collection',
    bought: 'Bought: {name}!',
    notEnough: 'You need {n} more diamonds. Solve more challenges!',
    useJoker: 'Use a joker, show the solution',
    tools: 'Supplies',
    next: 'Next chapter',
    random: 'Random chapter',
    recent: 'Backpack',
    peek: 'Peek with the telescope',
    inMenu: 'in the side menu',
    onMap: 'on the world map',
    close: { veryClose: 'Very close!', close: 'Close.', far: 'Far off.', bigger: 'The answer is bigger.', smaller: 'The answer is smaller.' },
    items: {
      ruler: { name: 'Ruler', desc: 'In challenges, shows the hint before your first try.', fact: 'Since 1983 the metre has been defined by the speed of light: the distance light travels in 1/299,792,458 of a second.' },
      protractor: { name: 'Protractor', desc: 'In challenges, shows the chapter’s key formula.', fact: 'A full turn has 360° because the ancient Babylonians counted in base 60.' },
      compass: { name: 'Compass', desc: 'In the side menu, takes you to the next chapter on the Learning path.', fact: 'The ancient Greeks constructed figures using only a compass and an unmarked straightedge.' },
      backpack: { name: 'Backpack', desc: 'In the side menu, keeps the last 5 chapters you opened.', fact: 'A good school backpack weighs no more than about 10–15% of the student’s body weight.' },
      flask: { name: 'Erlenmeyer flask', desc: 'In challenges, shows the working of the solution, without the final answer.', fact: 'It is named after the chemist Emil Erlenmeyer, who introduced it in 1860. The narrow neck stops liquid from splashing out.' },
      globe: { name: 'Globe', desc: 'In the side menu, sends you to a random unlocked chapter.', fact: 'Around 240 BC Eratosthenes measured the Earth’s circumference using only shadows in two cities, and came close to today’s roughly 40,000 km.' },
      calculator: { name: 'Calculator', desc: 'Appears in challenges, works with √, π and powers.', fact: 'The first mechanical calculator was Blaise Pascal’s “Pascaline” of 1642.' },
      microscope: { name: 'Microscope', desc: 'After a wrong answer, tells you how close you are and whether to go higher or lower.', fact: 'In the 17th century Antonie van Leeuwenhoek was the first to see bacteria, through a microscope he made himself.' },
      formulas: { name: 'Formula book', desc: 'Unlocks a page with every formula and key idea in the Atlas.', fact: 'All the formulas in one place, perfect for a quick review before a test.' },
      telescope: { name: 'Telescope', desc: 'Peek at the simulation of a locked chapter, in the Lab.', fact: 'In 1610 Galileo saw Jupiter’s four large moons through his telescope.' },
      joker: { name: 'Joker', desc: 'Shows the solution in a challenge right away. Can be bought again and again.', fact: 'A joker is a last resort, try on your own first!' },
      euclid: {
        name: 'Elements', author: 'Euclid', year: 'around 300 BC',
        desc: 'Thirteen books that have taught geometry for over two thousand years.',
        read: [
          'Euclid lived in Alexandria and gathered the knowledge of Greek mathematicians in the “Elements”. He starts from a few simple definitions and axioms, for example, that exactly one straight line passes through two points.',
          'From them, step by step, he proves hundreds of theorems: about triangles, circles, similarity and prime numbers. Among them is the proof that there are infinitely many primes.'
        ],
        fact: 'The “Elements” is one of the most translated and published books in history. Its method, axioms first, then proofs, is the foundation of all mathematics.'
      },
      alkhwarizmi: {
        name: 'The Compendious Book on Calculation by Completion and Balancing', author: 'Muhammad al-Khwarizmi', year: 'around 820',
        desc: 'The book that gave algebra its name.',
        read: [
          'Al-Khwarizmi worked at the House of Wisdom in Baghdad. In his book he shows how to solve linear and quadratic equations with clear rules, no guessing.',
          '“Completion” (al-jabr) means moving a term to the other side of an equation, and “balancing” means cancelling equal terms on both sides. Just like the scales in the Atlas!'
        ],
        fact: 'The word “algebra” comes from “al-jabr”, and the word “algorithm” comes from al-Khwarizmi’s name.'
      },
      galileo: {
        name: 'Dialogue Concerning the Two Chief World Systems', author: 'Galileo Galilei', year: '1632',
        desc: 'The debate over whether the Earth goes around the Sun.',
        read: [
          'In the book three speakers argue whether the Earth (Ptolemy’s system) or the Sun (Copernicus’s system) is at the centre. Galileo uses his telescope observations as evidence.',
          'He wrote it in Italian rather than Latin so that more people could read it. Because of it Galileo was tried in 1633 and spent the rest of his life under house arrest.'
        ],
        fact: 'Galileo was among the first to test ideas by experiment and measurement, that is why he is called the father of modern science.'
      },
      newton: {
        name: 'Mathematical Principles of Natural Philosophy', author: 'Isaac Newton', year: '1687',
        desc: 'The three laws of motion and the law of universal gravitation.',
        read: [
          'In the “Principia” Newton states the three laws of motion: a body stays at rest or in motion until a force changes it; F = m · a; and every action has an equal and opposite reaction.',
          'With the same force that makes an apple fall he explains the motion of the Moon and the planets, and derives Kepler’s laws.'
        ],
        fact: 'The book was published with money from Edmond Halley, the astronomer after whom Halley’s Comet is named.'
      },
      lavoisier: {
        name: 'Elementary Treatise of Chemistry', author: 'Antoine Lavoisier', year: '1789',
        desc: 'Chemistry becomes an exact science.',
        read: [
          'Lavoisier weighs substances before and after a reaction and shows that mass is conserved. He explains burning as combining with oxygen.',
          'In the book he lists the chemical elements and gives substances new, clear names, many of which we still use today.'
        ],
        fact: 'His wife, Marie-Anne Lavoisier, took part in the experiments, drew the illustrations of the apparatus and translated scientific works.'
      },
      gauss: {
        name: 'Arithmetical Investigations', author: 'Carl Friedrich Gauss', year: '1801',
        desc: 'The book that turned number theory into a science.',
        read: [
          'Gauss wrote the book as a very young man; it came out when he was 24. In it he introduced “congruences”, arithmetic with remainders, like a clock that starts again after 12.',
          'It also contains the proof that a regular 17-sided polygon can be constructed with only a compass and straightedge, a problem unsolved since the ancient Greeks.'
        ],
        fact: 'As a schoolboy Gauss found the sum 1 + 2 + … + 100 in a minute with the pairing trick, just like in Gauss’s Staircase.'
      },
      mendeleev: {
        name: 'Principles of Chemistry', author: 'Dmitri Mendeleev', year: '1868–1871',
        desc: 'The textbook from which the periodic table was born.',
        read: [
          'While writing a textbook for his students, Mendeleev looked for order among the elements. In 1869 he arranged them by atomic mass and noticed that their properties repeat periodically.',
          'He boldly left gaps in the table and predicted the properties of undiscovered elements. Gallium, scandium and germanium were later found, just as he had predicted.'
        ],
        fact: 'Element 101 is called mendelevium in his honour.'
      },
      'nula-gold': { name: 'Golden Nula', desc: 'The classic light of the Atlas.', fact: 'Nula can become any number.' },
      'nula-teal': { name: 'Teal Nula', desc: 'The colour of Geometry.', fact: 'Teal sits between green and blue.' },
      'nula-violet': { name: 'Violet Nula', desc: 'The colour of Algebra.', fact: 'Violet has the shortest wavelength of visible light.' },
      'nula-rose': { name: 'Rose Nula', desc: 'The colour of Chance.', fact: 'Pink is a light shade of red, a mix of red and white light.' },
      'nula-sky': { name: 'Sky Nula', desc: 'The colour of Physics.', fact: 'The sky is blue because air scatters blue light more than red light.' },
      'nula-rainbow': { name: 'Rainbow Nula', desc: 'Slowly shifts through every colour.', fact: 'A rainbow forms when light is refracted and reflected inside water droplets, like in the Prism of Light.' }
    }
  },
  profile: {
    kicker: 'My profile',
    gradeTitle: 'My grade',
    gradeIntro: 'Choose your school grade. Daily missions will come from your grade and below, even if the chapter is still locked.',
    gradeN: 'Grade {n}',
    gradeOther: 'Other',
    gradeOtherHint: 'Not a student / all grades',
    gradeNone: 'Not set, missions are picked from unlocked chapters.',
    gradeNow: 'Daily missions: grade {n} and below.',
    gradeAll: 'Daily missions: all grades.',
    gradeClear: 'No grade',
    namePh: 'Type your name…',
    since: 'Cartographer since {d}',
    crystals: 'crystals',
    stars: 'stars',
    diamonds: 'earned {e} · spent {s}',
    worlds: 'Worlds',
    achievements: 'Achievements',
    backpack: 'My backpack',
    empty: 'Your backpack is empty. Earn diamonds in the challenges and visit the Shop!',
    ach: { first: 'First crystal', ten: '10 crystals', half: 'Half the Atlas', all: 'The whole Atlas', world: 'World saved', perfect: 'Perfectionist', shopper: 'First purchase', bookworm: 'Bookworm', collector: 'Collector' },
    achHint: { first: 'Earn your first crystal.', ten: 'Earn 10 crystals.', half: 'Earn half of all crystals.', all: 'Earn every crystal.', world: 'Complete a whole world.', perfect: 'Get 3 stars on every chapter in one world.', shopper: 'Buy something in the Shop.', bookworm: 'Collect 3 books.', collector: 'Collect 5 supplies.' }
  },
  formulas: {
    title: 'All the formulas in one place',
    intro: 'The key ideas from every world, chapter by chapter. Tap a card to open the chapter.',
    locked: 'The formula book can be bought in the Shop.'
  }
}
