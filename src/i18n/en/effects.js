// Interesting effects: golden ratio, Meissner, Chladni, Magnus, blue sky. The characters { } @ $ | are special in vue-i18n.
export default {
  chapters: {
    golden: {
      title: 'The Golden Ratio',
      story: [
        'Phi the architect is building a gate for the Geometric City. She wants a rectangle that looks “just right”: cut a square off it, and what is left is the same rectangle, only smaller.',
        'The Fog claims no such number exists. Phi takes out a notebook with the numbers 1, 1, 2, 3, 5, 8…'
      ],
      choice: {
        a: 'The sides must be 2 to 1',
        b: 'The sides must be about 1.618 to 1',
        ra: 'Cut a square off a 2 × 1 rectangle — two squares are left, not the same shape. Phi shakes her head.',
        rb: '“Exactly! That is the golden ratio φ. Cut off a square and a golden rectangle is left again.”'
      },
      sim: 'Add Fibonacci squares and watch the spiral grow. Then turn the sunflower seeds and find the “golden angle”.',
      idea: {
        title: 'The number φ',
        text: 'The golden ratio φ = (1 + √5)/2 ≈ 1.618 is the only positive number with φ² = φ + 1. The ratios of neighbouring Fibonacci numbers 3/2, 5/3, 8/5, 13/8… get closer and closer to φ. A sunflower places each new seed 137.5° further round — the golden angle — and the seeds pack with no gaps.',
        formula: 'φ = (1 + √5) / 2 ≈ 1.618 ·  φ² = φ + 1'
      },
      challenge: {
        q: 'A Fibonacci-like sequence starts with {a} and {b}; each next number is the sum of the previous two. What is the sixth number?',
        hint: 'Write them one by one: the third is {a} + {b}, the fourth is the second plus the third…'
      },
      outro: 'The city gate is a golden rectangle. Phi hands you a crystal with a spiral inside.'
    },
    magnus: {
      title: 'The Ball That Bends',
      story: [
        'There is a direct free kick at the Stadium of Forces. In front of the goal stands a wall of five defenders. The Fog laughs: “A straight line goes right through the wall!”',
        'Coach Nora winks: “And who said the ball has to fly in a straight line?”'
      ],
      choice: {
        a: 'A ball always flies straight',
        b: 'A spinning ball bends',
        ra: 'Without spin — yes. But try spinning the ball and watch!',
        rb: '“Exactly! The spin drags the air and creates a sideways force — the Magnus effect.”'
      },
      sim: 'Choose power, direction and spin, then kick. Try to score around the wall — first over the top side, then around the bottom.',
      idea: {
        title: 'The Magnus effect',
        text: 'A spinning ball drags the air around it. On one side the air flows faster, and where air flows faster the pressure is lower. The pressure difference pushes the ball sideways — the faster it spins and flies, the more it bends.',
        formula: 'F ∝ ω × v'
      },
      challenge: {
        q: 'The Magnus effect gives the ball a sideways acceleration a = {a} m/s². The flight lasts {t} s. How many metres does the ball drift sideways? (d = a · t² / 2)',
        hint: 'Square the time, multiply by the acceleration and divide by 2.'
      },
      outro: 'The ball curls round the wall into the top corner. Nora hands you a crystal with a curved trail.'
    },
    chladni: {
      title: 'Sand That Draws Sound',
      story: [
        'In the Hall of Waves, Erno the musician draws a bow along the edge of a metal plate covered with sand. The plate sings — and the sand arranges itself into patterns.',
        'The Fog says the sand just jumps around at random. But then why does every note draw a different figure?'
      ],
      choice: {
        a: 'The sand runs to where the plate does not vibrate',
        b: 'The sand gathers where the plate vibrates most',
        ra: '“Exactly! Where the plate vibrates, the sand jumps and rolls away. It stays only on the lines that stand still.”',
        rb: 'Try standing on a shaking table… The sand is thrown off exactly there. Erno shows you where it goes.'
      },
      sim: 'Choose n and m — that is the note. Watch the sand gather on the nodal lines. Turn on the vibration map to see why.',
      idea: {
        title: 'Standing waves and nodal lines',
        text: 'The plate vibrates with a standing wave: some points move a lot, while along certain lines — the nodal lines — nothing moves at all. That is where the sand collects. A higher note means more nodal lines and a more complex figure; the frequency grows roughly like n² + m².',
        formula: 'f ∝ n² + m²'
      },
      challenge: {
        q: 'A plate vibrates in mode (1, 2) at {f0} Hz. The frequency is proportional to n² + m². What is the frequency of mode ({n}, {m}) in Hz?',
        hint: 'For mode (1, 2): 1² + 2² = 5. Find n² + m² for the new mode and compare.'
      },
      outro: 'Erno plays a last note and the sand draws a star. He hands you a crystal patterned like sand.'
    },
    skyblue: {
      title: 'Why the Sky Is Blue',
      story: [
        'Above the Observatory of Light the sky is blue at noon and fiery red at sunset. The Fog claims the sky is simply painted.',
        'Lyra the light-sprite knows sunlight contains every colour. Where does the blue go at sunset?'
      ],
      choice: {
        a: 'Air scatters blue more than red',
        b: 'The sky reflects the blue of the ocean',
        ra: '“Exactly! Air molecules scatter blue light in all directions — so the whole sky glows blue.”',
        rb: 'Then the sky over a desert would be yellow… Lyra shows you what really happens.'
      },
      sim: 'Move the sun from noon down to the horizon. See which colours reach you and how long the path through the air becomes. Switch the air off — like on the Moon.',
      idea: {
        title: 'Rayleigh scattering',
        text: 'Small molecules scatter light more strongly the shorter its wavelength: the strength goes as 1/λ⁴. Blue light (≈ 450 nm) is scattered about 6 times more than red (≈ 700 nm). At noon we see scattered blue everywhere. At sunset the light crosses much more air, the blue is lost on the way, and yellow, orange and red remain.',
        formula: 'I ∝ 1 / λ⁴'
      },
      challenge: {
        q: 'How many times more strongly is light of wavelength {a} nm scattered than light of {b} nm? Round to two decimal places.',
        hint: 'Divide the longer wavelength by the shorter one and raise it to the fourth power.'
      },
      outro: 'The sun sets in red while the evening turns blue above it. Lyra hands you a crystal that changes colour.'
    },
    meissner: {
      title: 'The Flying Magnet',
      story: [
        'In the Quantum Lab there is a black ceramic tile and a small magnet. Professor Hela pours liquid nitrogen over it — a cloud of vapour — and the magnet suddenly rises and hangs in the air.',
        'The Fog shouts: “Magic! Someone is holding it on strings!” But there are no strings.'
      ],
      choice: {
        a: 'The cold tile pushes the magnetic field out',
        b: 'The cold makes the magnet lighter',
        ra: '“Exactly! Below its critical temperature the tile becomes a superconductor and will not let the field inside. The field props the magnet up from below.”',
        rb: 'Mass does not depend on temperature… Hela shows you where the secret is — in the tile.'
      },
      sim: 'Choose a material and cool it. Watch the field lines go around the superconductor while the magnet levitates. Then warm it up — what happens?',
      idea: {
        title: 'Superconductivity and the Meissner effect',
        text: 'Below a critical temperature Tc some materials lose all electrical resistance — they become superconductors. More than that, they push magnetic fields out of themselves (the Meissner effect). Currents flow on their surface, create an opposing field, and a magnet above them levitates. The ceramic YBa₂Cu₃O₇ becomes superconducting below 92 K — cooling it with liquid nitrogen (77 K) is enough.',
        formula: 'T < Tc ⇒ R = 0,  B = 0 inside'
      },
      challenge: {
        q: 'The superconductor {mat} has a critical temperature Tc = {tc} K. What is that in degrees Celsius? (Take 0 °C = 273 K.)',
        hint: 'Subtract 273 from the temperature in kelvin.'
      },
      outro: 'The magnet floats above the tile while the nitrogen boils away. Hela hands you an icy crystal that seems to weigh nothing.'
    }
  },
  sims: {
    golden: { title: 'The golden ratio', hint: 'Switch mode at the top.', rect: 'Spiral', flower: 'Sunflower', fib: 'Fibonacci', angleIs: 'Angle between seeds: {a}°', perfect: 'The golden angle — no gaps!', sides: 'Sides', goldenAngle: 'Golden angle', diff: 'distance from φ', squares: 'Squares', spiral: 'Golden spiral', angle: 'Angle', seeds: 'Seeds', paint: 'Colour the spirals', terms: 'Terms' },
    meissner: { title: 'The Meissner effect', hint: 'Cool the material below Tc.', sc: 'Superconductor — the field is expelled', normal: 'Normal metal — the field passes through', m: { pb: 'Lead', nb: 'Niobium', mgb2: 'Magnesium diboride', ybco: 'YBCO ceramic' }, resistance: 'Resistance R(T)', resistanceShort: 'Resistance', height: 'Height', material: 'Material', temp: 'Temperature', room: 'Room', n2: 'Liquid nitrogen 77 K', he: 'Liquid helium 4 K' },
    chladni: { title: 'Chladni figures', hint: 'Choose the note with n and m.', mode: 'Mode', freq: 'Frequency', onLines: 'Sand on the lines', same: 'For n = m we use the “+” variant', plus: '“+” variant', heat: 'Vibration map', sand: 'New sand' },
    magnus: { title: 'The Magnus effect', hint: 'Score around the wall.', force: 'force', r: { goal: 'GOAL!', wall: 'Into the wall!', miss: 'Wide of the goal' }, shots: 'Shots', goals: 'Goals', curve: 'Sideways acceleration', speed: 'Speed', aim: 'Direction', spin: 'Spin', rps: 'rev/s', kick: 'Kick!' },
    sky: { title: 'The colour of the sky', hint: 'Move the sun.', path: 'Path through air: {k} × longer', noAirShort: 'No air — like on the Moon', ratio: 'Blue versus red', sunHeight: 'The sun', sun: 'Sun height', haze: 'Dust and haze', air: 'Atmosphere', reach: 'How much of each colour reaches you' }
  },
  essence: {
    golden: 'φ ≈ 1.618 is the number with φ² = φ + 1; ratios of Fibonacci numbers approach it.',
    magnus: 'A spinning ball makes a pressure difference between its two sides, so it bends.',
    chladni: 'Sand on a vibrating plate collects on the nodal lines — where the standing wave does not move.',
    skyblue: 'Air scatters short waves ~1/λ⁴ times more strongly — that is why the sky is blue and sunsets red.',
    meissner: 'Below its critical temperature a superconductor loses resistance and expels the magnetic field — the magnet levitates.'
  },
  curious: {
    golden: 'In a sunflower you can usually count 34 spirals one way and 55 the other — two neighbouring Fibonacci numbers.',
    magnus: 'The Magnus effect moves ships too: Anton Flettner’s rotor ships (1920s) sailed with spinning cylinders instead of sails.',
    chladni: 'Chladni showed his plates to Napoleon, who was so impressed that he gave him 6,000 francs to translate his book into French.',
    skyblue: 'On Mars it is the other way round: the daytime sky is yellowish-brown and the sunset bluish, because dust scatters the light there.',
    meissner: 'Japan’s SCMaglev train uses superconducting magnets and reached 603 km/h in a test run.'
  },
  missions: {
    'gr-rect': 'Build a spiral of at least 10 squares',
    'gr-angle': 'Find the golden angle in the sunflower (137.5°)',
    'gr-fib': 'Reach 12 terms — the ratio is almost φ',
    'ms-float': 'Make the magnet levitate',
    'ms-n2': 'Levitate a magnet over YBCO with liquid nitrogen only',
    'ms-drop': 'Warm the superconductor and watch the magnet drop',
    'cl-first': 'Draw your first Chladni figure',
    'cl-three': 'Draw 3 different figures',
    'cl-high': 'Draw a figure with n + m ≥ 12',
    'mg-shot': 'Kick the ball',
    'mg-goal': 'Score around the wall',
    'mg-both': 'Score both over the top and around the bottom of the wall',
    'ry-noon': 'See the noon sky (sun above 60°)',
    'ry-sunset': 'See the sunset (sun below 3°)',
    'ry-space': 'Remove the atmosphere'
  }
}
