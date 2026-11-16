// The World of Chemistry — English texts. The characters { } @ $ | are special in vue-i18n.
export default {
  world: {
    name: 'The World of Chemistry',
    tagline: 'Where substances turn into one another.',
    desc: 'An island of labs, flasks and crystals. Everything here is made of atoms — and every change follows exact laws.'
  },
  chapters: {
    states: {
      title: 'The Ice Cave',
      story: [
        'The cave holds a frozen lake. When sunlight peeks in, the ice melts and the water turns into steam.',
        'The fog whispers that ice, water and steam are three different substances. The alchemist Emma smiles: “One substance — its particles just behave differently.”'
      ],
      choice: {
        a: 'Ice and water are different substances',
        b: 'It’s the same water in different states',
        ra: 'Let’s look at the particles — they are the same H₂O molecules.',
        rb: 'Exactly! Only the way the particles move is different.'
      },
      sim: 'Heat slowly and watch the particles and the heating curve. Why does the temperature stop at 0 °C and 100 °C? Try other substances too: ethanol, mercury, nitrogen, iron, tungsten.',
      idea: {
        title: 'States of matter',
        text: 'In a solid, particles only vibrate in place; in a liquid they slide past each other; in a gas they fly freely. During melting and boiling the heat goes into changing the state, so the temperature stays the same.',
        formula: 'solid ⇄ liquid ⇄ gas'
      },
      challenge: {
        q: 'What state is water in at {T} °C (at normal pressure)?',
        hint: 'Water melts at 0 °C and boils at 100 °C.'
      },
      outro: 'The ice sparkles, the water flows, the steam rises to the ceiling. Emma hands you a crystal of pure ice — one that never melts.'
    },
    solutions: {
      title: 'The Salt Lagoon',
      story: [
        'By the sea, fishermen evaporate water to get salt. But how much salt can one glass of water take?',
        'The fog says: “As much as you like.” Experiment says otherwise.'
      ],
      choice: {
        a: 'Water dissolves endless amounts of salt',
        b: 'There is a limit — then salt stays at the bottom',
        ra: 'Try it — add spoon after spoon.',
        rb: 'Exactly — that limit is called solubility.'
      },
      sim: 'Add salt and watch it dissolve. Change the amount of water and the temperature. Compare NaCl and KNO₃.',
      idea: {
        title: 'Solutions and mass fraction',
        text: 'The mass fraction shows what part of the solution’s mass is the dissolved substance. A solution is saturated when it can’t dissolve any more — solubility depends on temperature.',
        formula: 'w = m(solute) / m(solution) · 100%'
      },
      challenge: {
        q: '{m} g of solution contain {s} g of salt. What is the mass fraction of salt in %?',
        hint: 'Divide the mass of salt by the mass of the whole solution and multiply by 100.'
      },
      outro: 'White crystals glitter in the lagoon. The fishermen give you a salt crystal.'
    },
    atom: {
      title: 'The Atom Workshop',
      story: [
        'Everything around us is made of atoms. Each atom has a tiny, heavy nucleus of protons and neutrons, with electrons flying around it.',
        'The fog has taken the atoms apart. Build them again — and find out which element you made.'
      ],
      choice: {
        a: 'The element depends on the number of neutrons',
        b: 'The element depends on the number of protons',
        ra: 'Neutrons make isotopes — but the element stays the same. Try it!',
        rb: 'Exactly — the number of protons is the element’s ID card.'
      },
      sim: 'Add protons, neutrons and electrons — or pick any of the 118 elements in the periodic table. When does the element change? When does the atom become an ion? See how the electron shells fill up in gold or uranium!',
      idea: {
        title: 'Structure of the atom',
        text: 'The atomic number Z is the number of protons — it defines the element. The mass number A is protons plus neutrons. In a neutral atom there are as many electrons as protons.',
        formula: 'A = Z + N'
      },
      challenge: {
        q: 'An atom has {p} protons and {n} neutrons. What is its mass number?',
        hint: 'Add the protons and the neutrons.'
      },
      outro: 'The atoms are whole again. The nucleus of the last one glows like a tiny crystal.'
    },
    equation: {
      title: 'Lavoisier’s Scales',
      story: [
        'Lavoisier weighs everything — before and after a reaction. And he discovers: mass doesn’t vanish or appear from nothing.',
        'The fog has scrambled the coefficients in the equations. Atoms vanish on one side and appear on the other.'
      ],
      choice: {
        a: 'Atoms can disappear in a reaction',
        b: 'Atoms just rearrange',
        ra: 'Lavoisier would correct you — the scales always balance.',
        rb: 'Exactly — so each kind of atom appears the same number of times on both sides.'
      },
      sim: 'Choose a reaction and change the coefficients until every kind of atom balances. Watch the masses on both sides. The reactions cover all the main types: synthesis, decomposition, displacement, neutralisation and combustion.',
      idea: {
        title: 'Conservation of mass',
        text: 'In a chemical reaction atoms are neither destroyed nor created — they only bond in new ways. That’s why an equation must be balanced.',
        formula: '2H₂ + O₂ → 2H₂O'
      },
      challenge: {
        q: 'Balance {eq} with the smallest whole-number coefficients. What is the coefficient of {sp}?',
        hint: 'Count the atoms of each element on both sides.'
      },
      outro: 'The scales come to rest in balance. Lavoisier hands you a crystal — exactly as heavy as it should be.'
    },
    table: {
      title: 'Mendeleev’s Table',
      story: [
        'Mendeleev dreams of a table where the elements arrange themselves — in rows and columns, like a calendar.',
        'The fog has shuffled the tiles. But every tile keeps a secret: which row and which column it belongs to.'
      ],
      choice: {
        a: 'The order is random',
        b: 'The column shows the number of outer electrons',
        ra: 'Look closely — elements in the same column are alike.',
        rb: 'Exactly — the group tells how many valence electrons the atom has.'
      },
      sim: 'Tap an element to see its electron shells. Compare elements in one row and in one column. It is now the whole table — 118 elements. Change the colouring: categories, blocks, outer electrons, mass, radioactivity.',
      idea: {
        title: 'The periodic table',
        text: 'The period (row) shows the number of electron shells. The A-group number (column) shows the number of electrons in the outer shell — that’s why elements in one group have similar properties.',
        formula: 'period → shells,  group → valence e⁻'
      },
      challenge: {
        q: 'The element with atomic number {Z} — how many electrons does it have in its outer shell?',
        hint: 'Fill the shells with electrons: 2, 8, 8…'
      },
      outro: 'The tiles click into place. Mendeleev hands you a crystal shaped like a tiny table.'
    },
    bonds: {
      title: 'The Bridge of Bonds',
      story: [
        'Atoms don’t like being alone. They want a full outer shell — most often eight electrons.',
        'Some atoms give electrons away, others take them, and some share them. The fog has broken every bridge between them.'
      ],
      choice: {
        a: 'Sodium will take an electron from chlorine',
        b: 'Sodium will give an electron to chlorine',
        ra: 'The opposite — sodium has only one outer electron and gives it away easily.',
        rb: 'Exactly — both become ions with full shells.'
      },
      sim: 'Press “React”. In an ionic bond the electron jumps over; in a covalent bond the atoms share electron pairs.',
      idea: {
        title: 'Ionic and covalent bonds',
        text: 'In an ionic bond a metal gives electrons to a non-metal and the oppositely charged ions attract. In a covalent bond the atoms share pairs of electrons.',
        formula: 'Na⁺Cl⁻   and   H–O–H'
      },
      challenge: {
        q: '{el} is in group {g}A. What is the charge of its ion? (e.g. 1 or −2)',
        hint: 'Metals give away their outer electrons; non-metals take electrons up to eight.'
      },
      outro: 'The bridges between the atoms are rebuilt. A crystal of table salt glitters in your hands.'
    },
    mole: {
      title: 'The Mole Market',
      story: [
        'Atoms are far too small to count one by one. So chemists count them in “packs” — moles.',
        'One mole is a huge number of particles: about 6·10²³. And how much does a mole weigh? It depends on the substance.'
      ],
      choice: {
        a: 'One mole of any substance weighs the same',
        b: 'The mass of a mole depends on the atoms in the molecule',
        ra: 'No — a mole of water and a mole of salt have the same number of particles but different masses.',
        rb: 'Exactly — the molar mass is the sum of the atomic masses.'
      },
      sim: 'Choose a substance and a number of moles. See how the molar mass is built from atoms and how much the substance weighs. You can also type your own formula — for example Ca(OH)2 or CuSO4·5H2O.',
      idea: {
        title: 'The mole and molar mass',
        text: 'A mole is an amount of substance with about 6.02·10²³ particles. The molar mass M is the mass of one mole — the sum of the atomic masses. The mass is m = n · M.',
        formula: 'm = n · M'
      },
      challenge: {
        q: 'What is the mass of {n} mol of {f}? (in grams)',
        hint: 'Find the molar mass and multiply it by the number of moles.'
      },
      outro: 'The market scales read true. The trader hands you a crystal — exactly one mole of sparkle.'
    },
    ph: {
      title: 'The pH Springs',
      story: [
        'The valley has sour springs and bitter springs. Lemon is sour, soap is slippery — both can be dangerous in large amounts.',
        'The fog has mixed up the springs. You need an indicator — a dye that changes colour with acidity.'
      ],
      choice: {
        a: 'Acid plus base gives a stronger acid',
        b: 'Acid and base can neutralise each other',
        ra: 'Add some base and watch the colour — surprise!',
        rb: 'Exactly — they make a salt and water.'
      },
      sim: 'Add base (NaOH) to acid (HCl) drop by drop. Watch the indicator colour and the pH curve near 50 ml. See where lemon, coffee, soap and bleach sit on the scale.',
      idea: {
        title: 'Acids, bases and pH',
        text: 'pH shows how acidic a solution is: below 7 is acidic, 7 is neutral, above 7 is basic. Each pH unit means a 10-fold difference in H⁺ concentration. An acid and a base neutralise into a salt and water.',
        formula: 'HCl + NaOH → NaCl + H₂O'
      },
      challenge: {
        q: 'Solution A has pH = {a} and solution B has pH = {b}. How many times greater is the H⁺ concentration in A than in B?',
        hint: 'Each pH unit is a factor of 10.'
      },
      outro: 'The springs run clear again. The indicator turns into a crystal with all the colours of the rainbow.'
    },
    rate: {
      title: 'The Speed Reactor',
      story: [
        'Some reactions happen in an instant — like fireworks. Others take years — like rust.',
        'The fog has slowed down every reaction in the lab. How can you speed them up?'
      ],
      choice: {
        a: 'By heating',
        b: 'By adding more substance',
        ra: 'Yes — faster particles collide more often and harder.',
        rb: 'Yes — more particles means more collisions.'
      },
      sim: 'Change the temperature and concentration, and switch on a catalyst. The number of “successful collisions” sets the reaction rate.',
      idea: {
        title: 'Reaction rate',
        text: 'A reaction happens only when particles collide with enough energy (the activation energy). Temperature, concentration and a catalyst increase the number of successful collisions. Roughly: +10 °C doubles the rate.',
        formula: 'rate ↑ with T ↑, c ↑, catalyst'
      },
      challenge: {
        q: 'Van ’t Hoff’s rule: raising the temperature by 10 °C makes a reaction about 2 times faster. How many times faster will it be after a rise of {dt} °C?',
        hint: 'Every 10 degrees — one more doubling.'
      },
      outro: 'The reactor hums steadily. Chemistry is saved — the Atlas glows with six islands!'
    }
  },
  sims: {
    states: {
      title: 'Particles being heated', hint: 'Move the “Heat” slider or press “Heat up”.', heat: 'Heat', heatUp: 'Heat up', cool: 'Cool down',
      phase: { solid: 'Solid (ice)', melting: 'Melting', liquid: 'Liquid (water)', boiling: 'Boiling', gas: 'Gas (steam)' },
      phaseG: { solid: 'Solid', melting: 'Melting', liquid: 'Liquid', boiling: 'Boiling', gas: 'Gas' },
      noteG: { solid: 'The particles vibrate around their places.', melting: 'The temperature stays at {mp} °C until everything has melted.', liquid: 'The particles slide around each other.', boiling: 'The temperature stays at {bp} °C until everything has boiled.', gas: 'The particles fly freely in all directions.' },
      subs: { water: 'Water', ethanol: 'Ethanol', mercury: 'Mercury', nitrogen: 'Nitrogen', oxygen: 'Oxygen', salt: 'Table salt', iron: 'Iron', gold: 'Gold', tungsten: 'Tungsten' },
      note: { solid: 'Particles vibrate around their places.', melting: 'Heat breaks the bonds — the temperature stays at 0 °C.', liquid: 'Particles slide past each other.', boiling: 'Particles escape — the temperature stays at 100 °C.', gas: 'Particles fly freely and fill the whole container.' }
    },
    solution: { title: 'Dissolving and saturation', hint: 'Add one spoon (5 g) at a time.', water: 'Water', added: 'Added', dissolved: 'Dissolved', limit: 'Can dissolve', saturated: 'Saturated — the excess stays at the bottom', unsaturated: 'Unsaturated solution', spoon: '+ 5 g', temp: 'Temperature' },
    atom: { title: 'Build an atom', hint: 'Add particles or pick an element from the table.', stable: 'Stable isotope', mass: 'Atomic mass', period: 'Period', group: 'Group', fblock: 'f-block', shells: 'Electron shells', valence: 'Outer electrons', pickHint: 'The periodic table — all 118 elements. Click an element to build its atom.', cats: { alkali: 'Alkali metal', alkaline: 'Alkaline earth metal', transition: 'Transition metal', post: 'Post-transition metal', metalloid: 'Metalloid', nonmetal: 'Nonmetal', halogen: 'Halogen', noble: 'Noble gas', lanthanide: 'Lanthanide', actinide: 'Actinide' }, p: 'protons', n: 'neutrons', e: 'electrons', neutral: 'neutral atom', ion: 'ion', common: 'most common isotope', isotope: 'isotope', neutralize: 'Make neutral' },
    periodic: { title: 'The periodic table', hint: 'Tap an element and change the colouring.', period: 'Period {p} → {s} electron shells', group: 'Group {g} ({r}A) → {v} outer electrons', groupD: 'Group {g} — transition metal (d-block): 1–2 outer electrons while an inner shell fills up', groupF: 'Lanthanides/actinides (f-block): a shell deep inside the atom is filling', block: '{b}-block', stable: 'Stable', radioactive: 'Only radioactive isotopes', low: 'low', high: 'high', modes: { cat: 'Categories', block: 'Blocks', val: 'Outer electrons', shells: 'Shells', mass: 'Mass', radio: 'Radioactivity' }, notes: { cat: 'Metals are on the left and in the middle, non-metals top right, noble gases in the last column.', block: 'The block tells which subshell fills last: s, p, d or f. That is why the table has its shape!', val: 'Same column — same number of outer electrons, hence similar properties. The number in the corner is that count.', shells: 'Every new row (period) starts a new electron shell.', mass: 'Mass grows with atomic number — almost everywhere. Find the exceptions: Ar/K, Co/Ni, Te/I!', radio: 'After bismuth (83) every element is radioactive. Technetium (43) and promethium (61) are earlier exceptions.' } },
    bond: { title: 'Chemical bonds', hintIonic: 'Sodium gives one electron to chlorine.', hintCov: 'Oxygen and hydrogen share electrons.', ionic: 'Ionic (NaCl)', covalent: 'Covalent (H₂O)', capIonic0: 'Na has 1 outer electron, Cl has 7.', capIonic1: 'The electron jumps over to chlorine…', capIonic2: 'Na⁺ and Cl⁻ attract — an ionic bond.', capCov0: 'O has 6 outer electrons, each H has 1.', capCov1: 'The atoms come closer…', capCov2: 'Two shared electron pairs — covalent bonds.', react: 'React', noteIonic: 'Both ions have a full outer shell (8).', noteCov: 'O has an octet (8), each H a duet (2).' },
    equation: { types: { synth: 'Synthesis', decomp: 'Decomposition', single: 'Single displacement', double: 'Double displacement (neutralisation)', redox: 'Metal reduction', combust: 'Combustion' }, title: 'Balance the equation', hint: 'Change the coefficients with the arrows.', balanced: 'Balanced! The mass on the left equals the mass on the right.', notYet: 'Not balanced yet — compare the atoms on both sides.' },
    mole: { title: 'Mole and molar mass', hint: 'Type any formula or pick a substance.', formula: 'Formula', bad: 'Unknown formula',  note: 'One mole of any substance contains the same number of particles.' },
    ph: { everyday: 'Everyday substances', items: { battery: 'Battery acid', stomach: 'Stomach acid', lemon: 'Lemon juice', cola: 'Cola', vinegar: 'Vinegar', orange: 'Orange juice', tomato: 'Tomato', coffee: 'Coffee', rain: 'Rain water', milk: 'Milk', water: 'Pure water', blood: 'Blood', sea: 'Sea water', soda: 'Baking soda', toothpaste: 'Toothpaste', soap: 'Soap', ammonia: 'Ammonia', bleach: 'Bleach', drain: 'Drain cleaner' }, title: 'Neutralisation and pH', hint: 'Add NaOH to HCl.', acid: 'acidic', neutral: 'neutral', base: 'basic', acidic: 'Acidic solution', basic: 'Basic solution', neutralSol: 'Neutral solution', drip: 'Drip', universal: 'Universal indicator', phenol: 'Phenolphthalein' },
    rate: { title: 'Collisions and reactions', hint: 'Only a collision with enough energy leads to a reaction.', products: 'products AB', hits: 'A–B collisions', success: 'successful', temp: 'Temperature', conc: 'Particles of each kind', catalyst: 'Catalyst', restart: 'Restart' }
  }
}
