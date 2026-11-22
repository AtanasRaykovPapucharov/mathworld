// Extra chapters (inspired by PhET) + settings and sound. The characters { } @ $ | are special in vue-i18n.
export default {
  nav: { home: 'Home', menu: 'Menu', worlds: 'Worlds', formulas: 'Formulas' },
  search: { title: 'Search', placeholder: 'Search everywhere… (e.g. potato, pythagoras, Curie, gold)', tip: 'Searches chapters, home experiments, sensors, games, scientists, Nobel laureates, elements, films, units and pages. Shortcut: Ctrl+K or /', count: 'Found: {n}', none: 'Nothing found.', more: '{n} more…', kind: { page: 'Pages', chapter: 'Chapters', home: 'Home experiments', sensor: 'Sensors', game: 'Games', scientist: 'Scientists', nobel: 'Nobel laureates', element: 'Elements', film: 'Films', series: 'More from the series', unit: 'Units' } },
  settings: {
    title: 'Settings',
    mute: 'Sound on/off',
    volume: 'Volume',
    sfx: 'Sound effects',
    clicks: 'Click sounds',
    music: 'Soft background music'
  },
  chapters: {
    springs: {
      title: 'Hooke’s Spring',
      story: [
        'Robert Hooke hangs weights on a spring and measures how far it stretches. Two weights, twice the stretch.',
        'The fog has loosened every spring in the clocks. You must find their rule.'
      ],
      choice: { a: 'A spring stretches without limit', b: 'The stretch is proportional to the force', ra: 'Only up to a limit, then it breaks. But up to it, a simple law holds.', rb: 'Exactly, that’s Hooke’s law.' },
      sim: 'Pull the weight and let go. Change the stiffness k and the mass. Watch the F(x) graph, a straight line.',
      idea: { title: 'Hooke’s law', text: 'The elastic force is directly proportional to the deformation. The constant k shows how stiff the spring is. A weight on a spring oscillates with a period that depends on m and k.', formula: 'F = k · x' },
      challenge: { q: 'A spring with stiffness k = {k} N/m is stretched by {x} cm. What is the elastic force (N)?', hint: 'Convert centimetres to metres and multiply by k.' },
      outro: 'The clocks tick again. Hooke hands you a crystal on a little spring.'
    },
    pressure: {
      title: 'The Deep Lake',
      story: [
        'Divers know: the deeper you go, the harder the water presses on your ears.',
        'The fog claims pressure depends on the shape of the lake. Check in three different vessels.'
      ],
      choice: { a: 'Pressure is greater in the wide vessel', b: 'Only depth matters', ra: 'Surprisingly, no! Compare at the same depth.', rb: 'Exactly, hydrostatic pressure depends only on depth and the liquid.' },
      sim: 'Drag the probe through the three vessels. Compare the pressure at the same depth. Change the liquid.',
      idea: { title: 'Hydrostatic pressure', text: 'Pressure in a liquid grows with depth and density and doesn’t depend on the vessel’s shape.', formula: 'p = ρ · g · h' },
      challenge: { q: 'What is the hydrostatic pressure in kPa at a depth of {h} m in water? (g = 10)', hint: 'p = 1000 · 10 · h pascals; 1 kPa = 1000 Pa.' },
      outro: 'The divers descend calmly. A crystal floats up from the bottom.'
    },
    coulomb: {
      title: 'Coulomb’s Sparks',
      story: [
        'Rub a balloon on your hair and it sticks to the wall. Electric charges!',
        'Coulomb measures the force between them with a delicate balance and finds a law strikingly similar to gravity.'
      ],
      choice: { a: 'Like charges attract', b: 'Like charges repel', ra: 'The opposite, try two positive charges.', rb: 'Exactly, and opposite charges attract.' },
      sim: 'Drag the charges and change their size. Watch the force arrows and the field lines.',
      idea: { title: 'Coulomb’s law', text: 'The force between two charges is proportional to their product and inversely proportional to the square of the distance.', formula: 'F = k · q₁ · q₂ / r²' },
      challenge: { q: 'The distance between two charges becomes {k} times larger. How many times smaller does the force become?', hint: 'The force depends on 1/r².' },
      outro: 'The sparks fade, the field calms down. Coulomb hands you a charged crystal.'
    },
    collisions: {
      title: 'Momentum Billiards',
      story: [
        'Two carts collide. One stops, the other shoots off. Why?',
        'There is a quantity that is never lost in a collision, momentum. The fog has hidden it.'
      ],
      choice: { a: 'Momentum is lost in a collision', b: 'Total momentum is conserved', ra: 'Check, the total momentum before and after is the same.', rb: 'Exactly, even when energy is lost.' },
      sim: 'Set the masses and speeds and launch the carts. Compare the momenta before and after. Try an inelastic collision.',
      idea: { title: 'Conservation of momentum', text: 'Momentum is p = m · v. In a collision the total momentum of the system is conserved. In an elastic collision kinetic energy is conserved too; in an inelastic one it isn’t.', formula: 'm₁v₁ + m₂v₂ = m₁v₁′ + m₂v₂′' },
      challenge: { q: 'A {m1} kg cart moving at {v} m/s hits a resting {m2} kg cart and they stick together. How fast do they move (m/s)?', hint: 'Total momentum before = total momentum after.' },
      outro: 'The carts stop exactly where they should. Momentum is saved, and you win a crystal.'
    },
    waves: {
      title: 'The String of Waves',
      story: [
        'Pluck a string and a wave runs along it. But the string itself goes nowhere, each point just moves up and down.',
        'The fog has silenced every musical instrument.'
      ],
      choice: { a: 'A wave carries matter', b: 'A wave carries energy', ra: 'Watch the red point, it only vibrates in place.', rb: 'Exactly, the matter stays, the energy travels.' },
      sim: 'Change the frequency, amplitude and speed. How does the wavelength change? Try a standing wave.',
      idea: { title: 'Waves', text: 'The wavelength λ is the distance between two crests. It equals the speed divided by the frequency.', formula: 'λ = v / f' },
      challenge: { q: 'A wave with speed {v} m/s has a frequency of {f} Hz. What is its wavelength (m)?', hint: 'Divide the speed by the frequency.' },
      outro: 'The strings sing again. The melody turns into a crystal.'
    },
    lens: {
      title: 'The Optician’s Lens',
      story: [
        'A converging lens can set paper alight in the sun, magnify letters, or project an upside-down image on a wall.',
        'The fog has blurred every image. Line up the rays.'
      ],
      choice: { a: 'The image is always upside down', b: 'It depends where the object is', ra: 'Bring the object closer than F.', rb: 'Exactly, beyond the focus the image is real and inverted; inside it, virtual and upright.' },
      sim: 'Drag the object arrow. Watch the three principal rays and where they meet. When is the image virtual?',
      idea: { title: 'Converging lens', text: 'A ray parallel to the axis passes through the focus F′. A ray through the centre is not bent. The distances are linked by the thin-lens formula.', formula: '1/f = 1/d + 1/d′' },
      challenge: { q: 'A converging lens has focal length {f} cm. The object is {d} cm away. How far away is the image (cm)?', hint: '1/d′ = 1/f − 1/d.' },
      outro: 'The images are sharp again. The lens hands you a clear crystal.'
    },
    orbits: {
      title: 'The Celestial Clock',
      story: [
        'Planets go around the Sun in ellipses. Kepler spends years over Tycho Brahe’s tables.',
        'He finds three laws. Later Newton explains them all with a single pull.'
      ],
      choice: { a: 'A planet moves at constant speed', b: 'It moves faster near the Sun', ra: 'Launch an elliptical orbit and watch the velocity arrow.', rb: 'Exactly, the line to the Sun sweeps equal areas in equal times.' },
      sim: 'Change the launch speed. Circle, ellipse or escape? The coloured sectors have equal areas. Switch to “The Solar System” and check Kepler’s third law for every planet.',
      idea: { title: 'Gravity and Kepler’s laws', text: 'The Sun pulls the planet with a force inversely proportional to the square of the distance. That’s why orbits are ellipses, and the square of the period is proportional to the cube of the radius.', formula: 'T² ~ r³' },
      challenge: { q: 'A planet is {k} times farther from its star than another planet. How many times longer is its year?', hint: 'T is proportional to r to the power 3/2.' },
      outro: 'The celestial clock keeps perfect time again. Physics is complete, and you hold a star crystal.'
    },
    vectors: {
      title: 'The Winds of Vectors',
      story: [
        'A boat sails north, but the current carries it east. Where does it really go?',
        'The fog has confused the compasses. You need vectors, arrows with direction and length.'
      ],
      choice: { a: 'Velocities simply add like numbers', b: 'They add like arrows', ra: 'Not quite, direction matters.', rb: 'Exactly, by the parallelogram rule.' },
      sim: 'Drag the tips of vectors a and b. Watch a + b by the parallelogram rule. Try a − b too.',
      idea: { title: 'Adding vectors', text: 'Vectors add “tail to tip” or by the parallelogram rule. Their coordinates add separately.', formula: 'a + b = (a₁ + b₁; a₂ + b₂)' },
      challenge: { q: 'a = ({ax}; {ay}), b = ({bx}; {by}). What is the length of a + b?', hint: 'Add the coordinates and use Pythagoras.' },
      outro: 'The compasses point true. The wind brings you a crystal.'
    },
    regression: {
      title: 'The Data Observatory',
      story: [
        'Scientists measure height and weight, time and temperature. The points never lie exactly on a line.',
        'But you can find the line that passes “closest” to all of them.'
      ],
      choice: { a: 'The line must pass through all the points', b: 'The line minimises the errors', ra: 'That’s almost never possible. We look for the best compromise.', rb: 'Exactly, the sum of squared deviations is smallest.' },
      sim: 'Drag the points; double-click to add or remove. Watch the regression line, the residuals and the correlation coefficient r.',
      idea: { title: 'Linear regression', text: 'The least-squares method finds the line with the smallest sum of squared deviations. The coefficient r shows how strong the linear relationship is (from −1 to 1).', formula: 'min Σ (yᵢ − (axᵢ + b))²' },
      challenge: { q: 'The regression line is {f}. What value does it predict at x = {x}?', hint: 'Substitute x into the equation.' },
      outro: 'The data has spoken. The observatory hands you a crystal shaped like a graph.'
    },
    gas: {
      title: 'Boyle’s Balloon',
      story: [
        'A balloon swells in the sun and shrinks in the freezer. Gases are moody, but not random.',
        'Boyle, Charles and Gay-Lussac discovered their laws. The fog has forgotten them.'
      ],
      choice: { a: 'Squeeze a gas and its pressure drops', b: 'Squeeze a gas and its pressure rises', ra: 'The opposite, the particles hit the walls more often.', rb: 'Exactly, at constant temperature pV = const.' },
      sim: 'Move the piston (volume), the temperature and the number of particles. Watch the pressure gauge and the p(V) graph.',
      idea: { title: 'Gas laws', text: 'Gas pressure comes from particles hitting the walls. It grows with the number of particles and the temperature and falls with the volume.', formula: 'p · V = n · R · T' },
      challenge: { q: 'A gas at constant temperature has a pressure of {p} kPa. Its volume is made {k} times smaller. What is the pressure now (kPa)?', hint: 'At constant temperature p · V stays the same.' },
      outro: 'The balloon floats calmly. Boyle hands you a crystal full of gas.'
    }
  },
  sims: {
    spring: { title: 'A weight on a spring', hint: 'Pull the weight and let go.', eq: 'equilibrium', k: 'Stiffness k', mass: 'Mass', damping: 'Damping' },
    collision: { title: 'Cart collisions', hint: 'Set the masses and speeds.', momentum: 'Momentum', before: 'before', after: 'after', energy: 'Kinetic energy', elastic: 'Elastic', inelastic: 'Inelastic', go: 'Go' },
    orbit: { modeOne: 'One orbit', modeSys: 'The Solar System', years: 'Years passed: {y}', scaleNote: 'Distances use a √a scale, otherwise Neptune would not fit.', planet: 'Planet', yr: 'yr', speed: 'Speed of time', keplerNote: 'Kepler’s third law: T² / a³ is almost 1 for every planet. The further away, the longer the year.', planets: { mercury: 'Mercury', venus: 'Venus', earth: 'Earth', mars: 'Mars', jupiter: 'Jupiter', saturn: 'Saturn', uranus: 'Uranus', neptune: 'Neptune' }, title: 'Gravity and orbits', hint: 'Change the launch speed.', escaped: 'The planet escaped!', kepler: 'Equal areas in equal times (Kepler’s 2nd law)', v0: 'Launch speed', circular: 'Circular orbit', launch: 'Launch', areas: 'Show areas' },
    wave: { title: 'Wave on a string', hint: 'Change the frequency and speed.', redNote: 'The red point only moves up and down, a wave carries energy, not matter.', nodes: 'Standing wave: some points (nodes) don’t move at all.', travel: 'Travelling wave', standing: 'Standing wave', freq: 'Frequency', amp: 'Amplitude', speed: 'Speed', slow: 'Slow motion' },
    lens: { title: 'Converging lens', hint: 'Drag the green arrow.', none: 'The object is at the focus, no image', real: 'Real, inverted image', virtual: 'Virtual, upright, magnified image', focal: 'Focal length', dist: 'Object distance' },
    pressure: { title: 'Pressure in a liquid', hint: 'Drag the probe.', atm: 'Include atmospheric pressure', note: 'At the same depth the pressure is equal in every vessel.', l: { water: 'water', salt: 'salt water', oil: 'oil', honey: 'honey' } },
    coulomb: { title: 'Force between charges', hint: 'Drag the charges.', attract: 'Attraction', repel: 'Repulsion', field: 'Show the field' },
    vector: { title: 'Adding vectors', hint: 'Drag the tips of a and b.', components: 'Show components', note: 'The opposite vector −b has the same length but the opposite direction.' },
    regression: { title: 'Line of best fit', hint: 'Drag points; double-click adds or removes a point.', random: 'New points', clear: 'Clear', squares: 'Squared residuals', note: 'r near ±1, strong relationship; near 0, weak.' },
    gas: { title: 'Gas in a cylinder', hint: 'Change volume, temperature and number of particles.', volume: 'Volume', temp: 'Temperature', particles: 'Particles' }
  }
}
