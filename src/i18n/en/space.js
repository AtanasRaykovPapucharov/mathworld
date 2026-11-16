// The World of Stars — astrophysics from grade 4 to 12. The characters { } @ $ | are special.
export default {
  world: {
    name: 'The World of Stars',
    tagline: 'Where numbers reach the edge of the universe.',
    desc: 'An island under the open sky: planets, the Moon, stars, galaxies and black holes. Here we measure things no ruler will ever reach — only light and mathematics.'
  },
  curiousWorld: 'When you look at the stars, you look into the past. Sunlight travels for 8 minutes, light from the nearest star for more than 4 years, and from the Andromeda galaxy for 2.5 million years. The universe is about 13.8 billion years old.',
  boss: { name: 'The Star Eater', taunt: 'I am the darkness between the stars. No light escapes me!' },
  chapters: {
    planets: {
      title: 'The Journey of Light',
      story: [
        'Stargazer Lumen wants to send a greeting to every planet — with light, the fastest thing in the universe.',
        'The Fog claims light gets everywhere instantly. Lumen grabs a stopwatch and measures.'
      ],
      choice: {
        a: 'Light arrives instantly',
        b: 'Light travels too — just very fast',
        ra: 'Lumen shows the stopwatch: 8 whole minutes to Earth! More than 4 hours to Neptune.',
        rb: '“Exactly! 300,000 km per second, but the planets are so far that it still takes minutes and hours.”'
      },
      sim: 'Pick a planet and send light from the Sun. How long does it travel? And how many years would a car take?',
      idea: {
        title: 'The astronomical unit and light time',
        text: 'The Earth–Sun distance is 1 astronomical unit (AU) ≈ 150 million km. Light covers it in about 8 minutes. The farther the planet, the more minutes — in proportion.',
        formula: 't ≈ 8 min · d (AU)'
      },
      challenge: {
        q: '{p} is about {a} AU from the Sun. How many minutes does light take to get there, if it takes 8 minutes to reach Earth (1 AU)?',
        hint: 'Multiply the distance in AU by 8 minutes.'
      },
      outro: 'Lumen’s greeting is still flying to Neptune. You get a crystal that shines like a little sun.'
    },
    moonphases: {
      title: 'The Faces of the Moon',
      story: [
        'Every evening the Moon looks different: a thin crescent, a half, a full circle. The village children think someone is eating it.',
        'The Fog whispers that the Earth’s shadow covers it. Old astronomer Selena knows the truth — and will show you from above.'
      ],
      choice: {
        a: 'The Earth’s shadow covers it',
        b: 'We see different parts of its lit half',
        ra: 'That is an eclipse — and eclipses are rare. Phases happen every night. Selena takes you to look from above.',
        rb: '“Exactly! The Sun always lights half the Moon. We just see it from different sides.”'
      },
      sim: 'Drag the Moon along its orbit. On the right is what we see from Earth. When is it full moon?',
      idea: {
        title: 'Phases of the Moon',
        text: 'The Sun always lights half of the Moon. As it orbits the Earth in 29.5 days, we see a bigger or smaller part of its bright half.',
        formula: 'new → first quarter → full → last quarter ≈ 4 · 7.4 days'
      },
      challenge: {
        q: 'Today it is {from}. What phase will the Moon be in about {k} days?',
        hint: 'About 7 days pass between two neighbouring main phases.'
      },
      outro: 'Selena’s village is no longer afraid of the “eaten” Moon. She hands you a silvery crystal.'
    },
    seasons: {
      title: 'Why We Have Seasons',
      story: [
        'In summer the Sun is high and the day is long; in winter it is low and the day is short. Why?',
        'The Fog says: “Because in summer the Earth is closer to the Sun.” But then it would be summer in Australia in July too — and there it is winter!'
      ],
      choice: {
        a: 'In summer the Earth is closer to the Sun',
        b: 'The Earth’s axis is tilted',
        ra: 'In fact, the Earth is closest to the Sun in January! The reason is different.',
        rb: '“Exactly! The axis is tilted by 23.4°, so for half the year the north faces the Sun.”'
      },
      sim: 'Choose a month and a latitude. See how high the Sun is at noon and how long the day is.',
      idea: {
        title: 'The height of the Sun at noon',
        text: 'The Earth’s axis is tilted by 23.4°. So the Sun’s height at noon depends on the latitude φ and on the season (the declination δ — from +23.4° in June to −23.4° in December).',
        formula: 'h = 90° − φ + δ'
      },
      challenge: {
        q: 'How many degrees above the horizon is the Sun at noon on {day} if you are at latitude {phi}°?',
        hint: 'h = 90° − φ + δ. At the equinox δ = 0°, on 21 June δ = +23.5°, on 21 December δ = −23.5°.'
      },
      outro: 'The seasons finally make sense. You get a crystal the colour of the summer sun.'
    },
    weight: {
      title: 'How Much Do You Weigh on Mars?',
      story: [
        'Astronaut Vega is getting ready to fly to Mars. She wonders whether she will get lighter.',
        'The Fog says: “On Mars you will have fewer kilograms!” But will her mass really disappear?'
      ],
      choice: {
        a: 'My mass will go down',
        b: 'My mass stays the same, my weight changes',
        ra: 'Mass is how much matter is in you — it does not disappear. What changes is the pull of the planet.',
        rb: '“Exactly! The mass is the same, but the weight P = m · g depends on the planet’s gravity.”'
      },
      sim: 'Pick a world and jump. The scale shows your weight in newtons. Where will you jump highest?',
      idea: {
        title: 'Mass and weight',
        text: 'Mass (kg) is the same everywhere. Weight is a force (N) and depends on the planet’s gravitational acceleration g: on the Moon g is 6 times smaller, on Jupiter 2.5 times bigger.',
        formula: 'P = m · g'
      },
      challenge: {
        q: 'An astronaut with a mass of {m} kg steps onto {body}, where g = {g} m/s². What is the astronaut’s weight in newtons?',
        hint: 'Multiply the mass by g.'
      },
      outro: 'Vega is ready for the flight. She hands you a crystal as light as on the Moon.'
    },
    parallax: {
      title: 'The Parallax of Stars',
      story: [
        'Hold a finger in front of your nose and close one eye, then the other — the finger “jumps”. The closer it is, the more it jumps.',
        'Astronomers do the same, but instead of two eyes they use the Earth on opposite sides of its orbit. The Fog says the stars are too far to measure.'
      ],
      choice: {
        a: 'The stars cannot be measured',
        b: 'I will look at them half a year apart',
        ra: 'People thought so for a long time. But in 1838 Bessel measured the parallax of a star!',
        rb: '“Exactly! In half a year the Earth moves 300 million km — enough to see the shift.”'
      },
      sim: 'Move the Earth by half a year and watch the nearby star shift against the distant ones. Change the distance.',
      idea: {
        title: 'Parallax and the parsec',
        text: 'The farther the star, the less it shifts. If the parallax is p arcseconds, the distance is 1/p parsecs. 1 parsec ≈ 3.26 light years.',
        formula: 'd = 1 / p'
      },
      challenge: {
        q: 'A star’s parallax is {p}″. How many parsecs away is it?',
        hint: 'Divide 1 by the parallax.'
      },
      outro: 'The stars now have distances. You get a crystal seen from both ends of the orbit.'
    },
    exoplanet: {
      title: 'Exoplanet Hunters',
      story: [
        'Other stars have planets too, but they are so far away that we cannot see them. How do we find them?',
        'Hunter Kepler Junior watches the star’s brightness. If a planet passes in front of it, the light dims slightly.'
      ],
      choice: {
        a: 'I will look for the planet with a telescope',
        b: 'I will watch for the star dimming',
        ra: 'The planet is too small and dark next to its bright star. But its shadow gives it away!',
        rb: '“Exactly! The transit — the small dip — tells us how big the planet is.”'
      },
      sim: 'Choose the planet’s size and run a transit. Watch the light curve.',
      idea: {
        title: 'The transit method',
        text: 'When a planet passes in front of its star, it covers part of the star’s disc. The light drops by the ratio of the areas — the square of the ratio of the radii.',
        formula: 'ΔF / F = (Rₚ / R★)²'
      },
      challenge: {
        q: 'A planet’s radius is {k} of its star’s radius. By what percentage does the light drop during a transit?',
        hint: 'Square the ratio and multiply by 100%.'
      },
      outro: 'There is a new planet in the catalogue — and it bears your name. You get a crystal with a small dark dot.'
    },
    starcolor: {
      title: 'The Colour of Stars',
      story: [
        'On a clear night the stars are not all alike: Betelgeuse is reddish, Rigel is bluish, and the Sun is yellowish-white.',
        'The Fog says the colour is random. But the blacksmith knows that heated iron glows first red, then yellow, then white.'
      ],
      choice: {
        a: 'The colour is random',
        b: 'The colour shows the temperature',
        ra: 'It is not random! A hotter body glows at shorter wavelengths.',
        rb: '“Exactly! Red stars are “cool” — about 3000 K — and blue ones are over 10,000 K.”'
      },
      sim: 'Change the star’s temperature. See its colour and where the peak of its spectrum is.',
      idea: {
        title: 'Wien’s law',
        text: 'Every hot body glows brightest at a wavelength inversely proportional to its temperature. Hotter → shorter wave → bluer colour.',
        formula: 'λₘₐₓ = 2 898 000 / T  (nm, T in K)'
      },
      challenge: {
        q: 'A star’s surface is {T} K. At what wavelength (in nm) does it shine brightest?',
        hint: 'Divide 2,898,000 by the temperature.'
      },
      outro: 'Now you can read a star’s temperature from its colour. You get a crystal that changes colour.'
    },
    hubble: {
      title: 'The Expanding Universe',
      story: [
        'In 1929 Edwin Hubble noticed something strange: almost all galaxies are moving away from us. And the farther they are, the faster.',
        'The Fog says: “So we are the centre of the universe!” But Hubble just smiles.'
      ],
      choice: {
        a: 'We are at the centre',
        b: 'Space is stretching everywhere',
        ra: 'It would look the same from any galaxy! Try it in the simulation.',
        rb: '“Exactly! Like raisins in rising dough — each moves away from every other.”'
      },
      sim: 'Start the expansion. Click another galaxy to make it “ours” — do all the others still run away from it?',
      idea: {
        title: 'Hubble’s law',
        text: 'The speed at which a galaxy moves away is proportional to its distance. The Hubble constant H₀ ≈ 70 km/s per megaparsec.',
        formula: 'v = H₀ · d'
      },
      challenge: {
        q: 'A galaxy is {d} megaparsecs away. How fast is it moving away (in km/s) if H₀ = 70 km/s per megaparsec?',
        hint: 'Multiply 70 by the distance in megaparsecs.'
      },
      outro: 'The universe is growing, and so is your collection. You get a crystal that expands.'
    },
    blackhole: {
      title: 'Black Holes',
      story: [
        'If you squeeze a star hard enough, gravity at its surface becomes so strong that not even light can escape.',
        'The Fog says black holes are just fairy tales. But in 2019 astronomers showed the first image of one.'
      ],
      choice: {
        a: 'Black holes are made up',
        b: 'Anything can become a black hole if squeezed enough',
        ra: 'They are real — at the centre of our galaxy there is one with the mass of 4 million Suns!',
        rb: '“Exactly! The Sun would have to shrink to a radius of 3 km, and the Earth to 9 mm.”'
      },
      sim: 'Choose a mass and see the Schwarzschild radius. Move the test body closer — when does the escape velocity equal the speed of light?',
      idea: {
        title: 'The Schwarzschild radius',
        text: 'A black hole has a boundary — the event horizon. It lies at the Schwarzschild radius, where the escape velocity equals the speed of light. The radius grows in proportion to the mass.',
        formula: 'rₛ = 2GM / c² ≈ 3 km · M / M☉'
      },
      challenge: {
        q: 'What is the Schwarzschild radius, in kilometres, of a black hole with {m} solar masses? (For one solar mass it is about 3 km.)',
        hint: 'The radius is proportional to the mass: multiply by 3 km.'
      },
      outro: 'You have reached the edge of the known. You get the darkest crystal — and the most precious.'
    }
  },
  sims: {
    planets: { title: 'The Solar System', hint: 'Click a planet and send the light.', dist: 'Distance', mkm: 'million km', light: 'Light travels', car: 'By car (100 km/h)', years: 'years', send: 'Send the light', travel: 'Light travelling: {m} min', scale: 'Distances on a logarithmic scale' },
    moon: {
      title: 'Phases of the Moon', hint: 'Drag the Moon or use the slider.', sun: 'Sun', view: 'What we see from Earth', lit: 'Lit: {p}%', day: 'day {d}', days: 'Days after new moon',
      phases: { new: 'new moon', waxCres: 'waxing crescent', first: 'first quarter', waxGib: 'waxing gibbous', full: 'full moon', wanGib: 'waning gibbous', last: 'last quarter', wanCres: 'waning crescent' }
    },
    seasons: {
      title: 'The Seasons', hint: 'Choose a month and a latitude.', tilt: 'The axis is tilted by 23.4°', noon: 'Height of the Sun at noon', dayLen: 'Length of the day', month: 'Month', lat: 'Latitude', sofia: 'Sofia (43°)', polarDay: 'polar day (24 h)', polarNight: 'polar night (0 h)',
      months: { 0: 'January', 1: 'February', 2: 'March', 3: 'April', 4: 'May', 5: 'June', 6: 'July', 7: 'August', 8: 'September', 9: 'October', 10: 'November', 11: 'December' },
      days: { eq: 'the spring equinox (21 March)', summer: 'the summer solstice (21 June)', winter: 'the winter solstice (21 December)' }
    },
    weight: {
      title: 'Weight on other worlds', hint: 'Pick a place, a mass and jump.', jump: 'Jump: {h} m', scale: 'The scale shows', earthScale: 'Earth scale: {kg} kg', mass: 'Mass', doJump: 'Jump',
      bodies: { moon: 'the Moon', mercury: 'Mercury', venus: 'Venus', earth: 'Earth', mars: 'Mars', jupiter: 'Jupiter', saturn: 'Saturn', pluto: 'Pluto' }
    },
    parallax: { title: 'Parallax', hint: 'Move the Earth and change the star’s distance.', bg: 'distant stars', shift: 'shift', ly: 'light years', dist: 'Distance', half: '+ half a year', proxima: 'Proxima Centauri' },
    transit: { title: 'Transit', hint: 'Choose a size and send the planet across.', curve: 'Star brightness', time: 'time →', depth: 'Dimming', run: 'Run a transit', earth: 'like Earth in front of the Sun', jupiter: 'like Jupiter in front of the Sun' },
    starcolor: { title: 'Temperature and colour', hint: 'Change the temperature.', temp: 'Temperature', stars: { betelgeuse: 'Betelgeuse', sun: 'the Sun', sirius: 'Sirius', rigel: 'Rigel' } },
    hubble: { title: 'Expansion', hint: 'Start it and click another galaxy.', home: 'the green one is “ours” — click another', scale: 'Scale', perMpc: 'per Mpc', expand: 'Expand', pause: 'Pause', again: 'Restart' },
    blackhole: {
      title: 'Black hole', hint: 'Choose a mass and move the test body closer.', photon: 'photon sphere (1.5 rₛ)', mass: 'Mass', escape: 'Escape velocity', horizon: 'Horizon: not even light escapes!', outside: 'Outside the horizon: light escapes.', mkm: 'million km', million: 'million', earthMass: 'Earth’s mass',
      presets: { earth: 'Earth', sun: 'the Sun', stellar: 'stellar (10 M☉)', sgr: 'Sagittarius A*' }
    }
  },
  essence: {
    planets: 'Light is the fastest thing, but space is huge: 8 minutes to the Sun, more than 4 hours to Neptune.',
    moonphases: 'The Moon is not “eaten” — half of it is always lit, and we see it from different angles.',
    seasons: 'The seasons come from the tilt of the Earth’s axis, not from the distance to the Sun.',
    weight: 'Mass is the same everywhere; weight P = m · g depends on the planet.',
    parallax: 'The farther the star, the less it shifts: d = 1/p.',
    exoplanet: 'A planet gives itself away by covering a little of its star: the dip is (Rp/R★)².',
    starcolor: 'A star’s colour is a thermometer: hotter shines bluer.',
    hubble: 'The universe is expanding: farther galaxies run away faster, v = H₀ · d.',
    blackhole: 'A black hole is a body squeezed below its Schwarzschild radius — not even light gets out.'
  },
  curious: {
    planets: 'If the Sun were the size of a football, the Earth would be a pinhead 25 metres away.',
    moonphases: 'From Earth we always see the same side of the Moon. Its far side was first photographed in 1959.',
    seasons: 'In January the Earth is closest to the Sun — and in Bulgaria it is winter then.',
    weight: 'On the Moon the Apollo astronauts hopped like kangaroos, because they weighed 6 times less.',
    parallax: 'The parallax of the nearest star is smaller than the width of a coin seen from about 5 km away.',
    exoplanet: 'More than 5000 exoplanets are known today — the first one around a Sun-like star was found in 1995.',
    starcolor: 'Blue stars live short lives — a few million years — while red dwarfs can shine for trillions of years.',
    hubble: 'The Hubble Space Telescope is named after Edwin Hubble and has orbited the Earth since 1990.',
    blackhole: 'If the Earth became a black hole, it would be the size of a marble — about 9 mm.'
  },
  missions: {
    'pl-jup': 'Send light to Jupiter',
    'pl-nep': 'Send light to Neptune',
    'pl-four': 'Send light to 4 different planets',
    'mn-full': 'Make a full moon',
    'mn-first': 'Make a first quarter',
    'mn-wancres': 'Make a waning crescent',
    'se-summer': 'See the noon Sun in Sofia in June',
    'se-zenith': 'Find a place where the noon Sun is straight overhead (90°)',
    'se-night': 'Find a polar night',
    'we-moon': 'Jump on the Moon',
    'we-jup': 'Jump on Jupiter',
    'we-pluto': 'Weigh yourself on Pluto',
    'px-flip': 'Move the Earth by half a year',
    'px-prox': 'Put the star at the distance of Proxima Centauri',
    'px-far': 'Move the star 10 parsecs away',
    'tr-run': 'Run a transit',
    'tr-jup': 'Run a transit of a Jupiter-like planet',
    'tr-big': 'Run a transit with a dip of more than 6%',
    'sc-sun': 'Set the temperature of the Sun',
    'sc-red': 'Make a red star (below 3500 K)',
    'sc-blue': 'Make a blue star (above 20,000 K)',
    'hu-home': 'Pick another galaxy as “ours”',
    'hu-double': 'Expand the universe to double size',
    'hu-max': 'Expand the universe all the way',
    'bh-earth': 'Make a black hole out of the Earth',
    'bh-sgr': 'Look at the black hole at the centre of the Milky Way',
    'bh-edge': 'Move the test body to the horizon'
  }
}
