// New simulations inspired by simuphysics.com. The characters { } @ $ | are special.
export default {
  chapters: {
    kinematics: {
      title: 'The Track of Graphs',
      story: [
        'On a straight track the Car of Speed starts at x₀ with velocity v₀ and acceleration a.',
        'The track keeper guards three boards: x(t), v(t) and a(t). Whoever reads them knows everything about the motion.'
      ],
      choice: { a: 'With uniform acceleration x(t) is a straight line', b: 'With uniform acceleration v(t) is a straight line', ra: 'No — x(t) is a parabola because of the at²/2 term.', rb: 'Exactly — velocity grows evenly: v = v₀ + at.' },
      sim: 'Set x₀, v₀ and a and press “Start”. Compare the three graphs. Try a negative acceleration — when does the car stop and reverse?',
      idea: { title: 'Uniformly accelerated motion', text: 'With constant acceleration velocity changes linearly and position quadratically. The slope of x(t) is the velocity, the slope of v(t) is the acceleration.', formula: 'x = x₀ + v₀t + at²/2,  v = v₀ + at' },
      challenge: { q: 'A car starts with velocity {v0} m/s and acceleration {a} m/s². How far does it travel in {t} s?', hint: 's = v₀t + at²/2.' },
      outro: 'All three boards light up at once. The keeper hands you a crystal.'
    },
    heat: {
      title: 'The Cauldron of Balance',
      story: [
        'In the Cauldron of Heat hot and cold water are mixed. The hot water gives heat, the cold water takes it.',
        'The exchange stops when the temperatures are equal. What will the common temperature be?'
      ],
      choice: { a: 'The plain average of the two temperatures', b: 'It also depends on the masses', ra: 'Only if the masses are equal! Otherwise the bigger mass “pulls” harder.', rb: 'Exactly — it is a weighted average.' },
      sim: 'Set the masses and temperatures and press “Mix”. The graph shows how both temperatures approach equilibrium.',
      idea: { title: 'Heat balance', text: 'Without losses the heat given equals the heat taken: c·m₁·(T₁ − T) = c·m₂·(T − T₂). For the same liquid c cancels out.', formula: 'T = (m₁T₁ + m₂T₂) / (m₁ + m₂)' },
      challenge: { q: '{m1} kg of water at {T1} °C is mixed with {m2} kg of water at {T2} °C. What is the final temperature (°C)?', hint: 'Weighted average: (m₁T₁ + m₂T₂) / (m₁ + m₂).' },
      outro: 'The water settles at one temperature. A crystal glints in the steam.'
    },
    circuits: {
      title: 'The Maze of Currents',
      story: [
        'Electrons run through the wires like a river. Ahead are two resistors — one after another or side by side.',
        'In series there is one path. In parallel the river splits. Which gives the smaller total resistance?'
      ],
      choice: { a: 'Parallel connection lowers the resistance', b: 'Parallel connection raises the resistance', ra: 'Exactly — more paths open for the current.', rb: 'The other way — more paths mean easier flow.' },
      sim: 'Switch between series and parallel. Watch the current in each resistor — the dots move faster where the current is larger.',
      idea: { title: 'Connecting resistors', text: 'Series: the current is the same, the voltages add up. Parallel: the voltage is the same, the currents add up (Kirchhoff’s junction rule).', formula: 'R = R₁ + R₂;  1/R = 1/R₁ + 1/R₂' },
      challenge: { q: 'Resistors of {R1} Ω and {R2} Ω are connected {how}. What is the total resistance (Ω)?', hint: 'Series — add; parallel — R₁R₂ / (R₁ + R₂).', ser: 'in series', par: 'in parallel' },
      outro: 'The currents meet at the junction. The maze glows — the crystal is yours.'
    },
    river: {
      title: 'The Ford of the Current',
      story: [
        'A boatman wants to cross the river, but the current carries him downstream. Where should he point the boat?',
        'Velocities add as vectors: the boat’s own velocity plus the velocity of the current.'
      ],
      choice: { a: 'Rowing straight ahead lands exactly opposite', b: 'The current carries him off, but the time stays the same', ra: 'No — the current shifts him downstream.', rb: 'Exactly — the cross-river speed is the same, so is the time.' },
      sim: 'Change the angle θ, the boat speed and the current and press “Go”. Can you land exactly opposite?',
      idea: { title: 'Adding velocities', text: 'The resulting velocity is a vector sum. The crossing time depends only on the cross component v·cos θ, the drift on the along-river component.', formula: 't = w / (v · cos θ),  x = (u + v · sin θ) · t' },
      challenge: { q: 'A river is {w} m wide. A boat rows straight across at {vb} m/s, the current is {vc} m/s. How many metres downstream does it drift?', hint: 'First t = w / v, then x = u · t (u is the current).' },
      outro: 'The boat touches the far bank. A crystal shines in the water.'
    },
    circular: {
      title: 'The Carousel of the Centre',
      story: [
        'A ball spins on a string. Its speed stays the same, but its direction changes all the time.',
        'If the direction changes, there is an acceleration — pointing to the centre. And what if the string breaks?'
      ],
      choice: { a: 'The ball flies outward along the radius', b: 'The ball flies along the tangent', ra: 'No — with no force it keeps the direction of its velocity.', rb: 'Exactly — by inertia, along the tangent.' },
      sim: 'Change r and v and watch the acceleration. Press “Cut the string” and see where the ball flies.',
      idea: { title: 'Uniform circular motion', text: 'The velocity is tangent to the circle. The centripetal acceleration points to the centre and equals v²/r. The period is the time for one turn.', formula: 'a = v² / r,  T = 2πr / v' },
      challenge: { q: 'A body moves in a circle of radius {r} m at {v} m/s. What is the centripetal acceleration (m/s²)?', hint: 'a = v² / r.' },
      outro: 'The carousel stops. A crystal rolls off along the tangent — right into your hands.'
    },
    faraday: {
      title: 'Faraday’s Coil',
      story: [
        'Michael Faraday discovered that a magnet moving through a coil makes a current — with no battery!',
        'What matters is not how strong the magnet is, but how fast the magnetic flux through the coil changes.'
      ],
      choice: { a: 'A magnet resting in the coil makes a current', b: 'Only a moving magnet makes a current', ra: 'No — if the flux does not change, there is no induction.', rb: 'Exactly — the EMF depends on the rate of change of flux.' },
      sim: 'Drag the magnet through the coil — slowly and fast. Watch the needle and the ε(t) graph. Flip the magnet or add turns.',
      idea: { title: 'Electromagnetic induction', text: 'The induced EMF is proportional to the number of turns and to the rate of change of magnetic flux. The minus sign (Lenz’s law) says the induced current opposes the change.', formula: 'ε = −N · ΔΦ / Δt' },
      challenge: { q: 'A coil has {N} turns. The flux through it changes by {f} Wb in {t} s. What is the magnitude of the EMF (V)?', hint: 'ε = N · ΔΦ / Δt.' },
      outro: 'The needle twitches and the bulb lights up. Faraday hands you a crystal.'
    },
    doppler: {
      title: 'Doppler’s Siren',
      story: [
        'An ambulance passes you. In front the siren screams high, and once it has passed it suddenly sounds low.',
        'The siren does not change. What changes is the spacing of the wavefronts reaching your ear.'
      ],
      choice: { a: 'An approaching source sounds higher', b: 'An approaching source sounds lower', ra: 'Exactly — the fronts bunch up and the frequency rises.', rb: 'The other way — in front the fronts are closer together.' },
      sim: 'Change the speed of the source. See the fronts bunch up in front and spread out behind. What happens when vₛ ≥ v?',
      idea: { title: 'The Doppler effect', text: 'When the source moves toward the observer, each new front is emitted closer, so the perceived frequency is higher. At the speed of sound the fronts merge — a shock wave.', formula: 'f′ = f · v / (v − vₛ)' },
      challenge: { q: 'A siren of {f} Hz approaches you at {vs} m/s. The speed of sound is 340 m/s. What frequency do you hear (Hz)?', hint: 'f′ = f · 340 / (340 − vₛ).' },
      outro: 'The siren passes with a low “ooo”. A crystal is left on the road.'
    },
    interference: {
      title: 'Young’s Two Sources',
      story: [
        'Two stones fall into a pond at the same time. Their waves meet — in places they add up, in places they cancel.',
        'Thomas Young repeated this with light through two slits and proved that light is a wave.'
      ],
      choice: { a: 'Two waves always add up', b: 'Two waves can cancel each other', ra: 'No — when a crest meets a trough they cancel.', rb: 'Exactly — that is destructive interference.' },
      sim: 'Change the distance d between the sources and the wavelength λ. Turn on “intensity” to see the bright and dark fringes, and watch the screen on the right.',
      idea: { title: 'Interference', text: 'Where the path difference is a whole number of wavelengths, the waves reinforce; at half a wavelength they cancel. Fringe spacing grows with λ and shrinks with d.', formula: 'Δy = λL / d' },
      challenge: { q: 'Light with λ = {l} nm passes through two slits {d} mm apart. The screen is {L} m away. What is the fringe spacing (mm)?', hint: 'Δy = λL / d — mind the units.' },
      outro: 'Bright fringes line up on the screen. A crystal shines between them.'
    },
    spectrum: {
      title: 'Bohr’s Staircase',
      story: [
        'The electron in a hydrogen atom can only stand on certain steps — energy levels.',
        'When it jumps down, it emits a photon. Its colour depends on the height of the jump.'
      ],
      choice: { a: 'Every jump gives visible light', b: 'Some jumps give invisible light', ra: 'No — jumps to n = 1 are ultraviolet.', rb: 'Exactly — Lyman is UV, Balmer is visible, Paschen is IR.' },
      sim: 'Choose a start and an end level and press “Emit”. Each line stays in the spectrum. Can you collect the four visible Balmer lines? In “Spectra of the elements” compare sodium, neon, mercury… and guess the element from its spectrum.',
      idea: { title: 'The hydrogen spectrum', text: 'The energy of level n is −13.6/n² eV. In a jump from a higher to a lower level a photon is emitted with energy equal to the difference. Its wavelength is λ = 1240/ΔE nm.', formula: 'ΔE = 13.6 · (1/n₂² − 1/n₁²) eV' },
      challenge: { q: 'An electron in a hydrogen atom goes from n = {a} to n = {b}. What is the energy of the emitted photon (eV)?', hint: 'ΔE = 13.6 · (1/b² − 1/a²).' },
      outro: 'The spectrum glows with coloured lines. Bohr hands you a crystal.'
    },
    fourier: {
      title: 'Fourier’s Orchestra',
      story: [
        'Joseph Fourier made a bold claim: every periodic wave is a sum of sine waves.',
        'Even the square wave with its sharp corners! You just need enough harmonics with the right amplitudes.'
      ],
      choice: { a: 'A square wave cannot be built from sine waves', b: 'With more harmonics we get closer and closer', ra: 'It can — with infinitely many odd harmonics.', rb: 'Exactly — each new term makes the shape more accurate.' },
      sim: 'Pick a shape and add terms. The circles spin with frequencies n and their radii are the amplitudes. The red line is the sum.',
      idea: { title: 'Fourier series', text: 'A periodic function can be written as a sum of sine waves with multiple frequencies. A square wave contains only odd harmonics with amplitudes 1/n; a triangle wave — with 1/n².', formula: 'f(x) = 4/π · Σ sin(nx)/n,  n = 1, 3, 5, …' },
      challenge: { q: 'In the square-wave series the amplitude of harmonic n is 1/n (without the 4/π factor). What is the amplitude of harmonic n = {n}? (3 decimals)', hint: 'Just 1/n.' },
      outro: 'The sine waves sing in chorus. The orchestra hands you a crystal.'
    }
  },
  sims: {
    kinematics: { title: 'Motion graphs', hint: 'Set x₀, v₀, a and start the car.', go: 'Start / Pause' },
    heat: { title: 'Mixing water', hint: 'Mix the hot and the cold water.', mix: 'Mix', given: 'given', taken: 'taken' },
    circuit: { title: 'Series and parallel', hint: 'Switch the circuit and change R₁, R₂, U.', series: 'Series', parallel: 'Parallel', noteS: 'The current is the same everywhere, the voltages add up.', noteP: 'The voltage is the same, the currents add up.' },
    river: { title: 'Crossing a river', hint: 'Aim the boat and press “Go”.', drift: 'drift', heading: 'Heading', boat: 'Boat', current: 'Current', go: 'Go' },
    circular: { title: 'Circular motion', hint: 'Change r and v or cut the string.', tangent: 'tangent', toCenter: 'to the centre', cut: 'Cut the string', again: 'Restart' },
    faraday: { title: 'Faraday induction', hint: 'Drag the magnet through the coil.', flip: 'Flip the magnet', auto: 'Automatic', note: 'Faster motion → larger EMF.' },
    doppler: { title: 'Doppler effect', hint: 'Change the speed of the source.', front: 'In front', back: 'Behind', speed: 'Speed', boom: 'vₛ ≥ v: the fronts merge — a shock wave (sound barrier)!', note: 'The fronts ahead are closer together — higher frequency.' },
    interference: { title: 'Two-source interference', hint: 'Change d and λ.', note: 'Bright fringes — reinforcement, dark — cancellation.', sep: 'Distance', lambda: 'Wavelength', intensity: 'Intensity' },
    spectrum: { modeH: 'Hydrogen (Bohr model)', modeEl: 'Spectra of the elements', continuous: 'Continuous spectrum (white light)', emission: 'Line spectrum: {el}', mystery: 'Mystery spectrum — which element is it?', guess: 'Choose the element below', score: 'Guessed: {n}', play: 'Guess the element', src: { tube: 'gas discharge tube', flame: 'flame test' }, noteEl: 'Every element glows only in certain colours — its “fingerprint”. That is how we know what stars are made of.', title: 'Hydrogen spectrum', hint: 'Pick levels and emit a photon.', visible: 'visible', from: 'From level', to: 'To level', emit: 'Emit', down: 'To emit, the electron must jump down.', note: 'Click a level or use the sliders.' },
    fourier: { title: 'Fourier series', hint: 'Add harmonics.', square: 'Square', saw: 'Sawtooth', triangle: 'Triangle', terms: 'Number of terms', amps: 'Harmonic amplitudes', note: 'Near the jumps a small overshoot remains — the Gibbs phenomenon.' }
  }
}
