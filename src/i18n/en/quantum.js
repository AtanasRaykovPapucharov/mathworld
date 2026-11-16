// Grade 12 — key experiments of modern physics. The characters { } @ $ | are special.
export default {
  chapters: {
    compton: {
      title: 'Compton’s Billiards',
      story: [
        'Arthur Compton aimed X-rays at graphite. The scattered rays came out with a longer wavelength!',
        'The explanation: the photon hits the electron like a billiard ball and gives it part of its energy and momentum.'
      ],
      choice: { a: 'The scattered photon has a longer wavelength', b: 'The scattered photon has the same wavelength', ra: 'Exactly — it gave away energy, and E = hc/λ.', rb: 'No — the photon loses energy, so λ grows.' },
      sim: 'Change the scattering angle θ and the wavelength λ. Watch Δλ on the graph and the energy of the recoiling electron.',
      idea: { title: 'Compton effect', text: 'When a photon scatters off a free electron, energy and momentum are conserved. The change in wavelength depends only on the angle, not on λ. This proves that a photon has momentum p = h/λ.', formula: 'Δλ = h/(mₑc) · (1 − cos θ),  h/(mₑc) = 2.43 pm' },
      challenge: { q: 'A photon scatters off an electron at an angle of {th}°. By how many picometres does its wavelength increase? (h/mₑc = 2.43 pm)', hint: 'Δλ = 2.43 · (1 − cos θ).' },
      outro: 'The photon and the electron fly apart. A crystal is left on the table.'
    },
    doubleslit: {
      title: 'The Two Slits',
      story: [
        'We fire electrons one by one at a barrier with two slits. Each leaves a single dot on the screen — like a particle.',
        'But after thousands of dots, stripes appear — like a wave! And what if we look which slit each electron goes through?'
      ],
      choice: { a: 'The stripes disappear if we measure the path', b: 'The stripes stay whatever we do', ra: 'Exactly — measuring “spoils” the interference.', rb: 'No — which-path information destroys the stripes.' },
      sim: 'Fire electrons and watch the dots build a pattern. Turn on the which-path detector or close one slit. Compare with classical balls.',
      idea: { title: 'Wave–particle duality', text: 'Each particle arrives at a single point, but the probability of where it lands is described by a wave that passes through both slits. If we learn the path, the interference vanishes. The de Broglie wavelength is λ = h/p.', formula: 'λ = h / p = h / √(2meU)' },
      challenge: { q: 'An electron is accelerated through {U} V. What is its de Broglie wavelength (pm)?', hint: 'λ ≈ 1226 / √U pm.' },
      outro: 'The stripes emerge from the chaos of dots. A crystal glints among them.'
    },
    sterngerlach: {
      title: 'The Magnet of Stern and Gerlach',
      story: [
        'A beam of silver atoms passes through a non-uniform magnetic field. Classically it should smear into a band.',
        'Instead only two spots appear on the screen! Spin can only be “up” or “down”.'
      ],
      choice: { a: 'Measuring spin gives continuous values', b: 'Measuring spin gives only two values', ra: 'No — that is the classical expectation the experiment refuted.', rb: 'Exactly — spin is quantised.' },
      sim: 'Compare the real experiment with the classical expectation. Then chain devices: Z → Z, Z → X and Z → X → Z. What happens to the “remembered” spin?',
      idea: { title: 'Spin quantisation', text: 'The electron’s spin along any axis gives only two values: +½ or −½. Measuring Z after measuring X gives 50/50 again — measuring along X “erases” the Z information.', formula: 'Sz = ±ħ/2,  P(Z+ | X+) = ½' },
      challenge: { q: '{N} atoms enter the chain {chain}. After each device except the last, only the “+” beam is let through. How many atoms land in the {last} spot?', hint: 'When the axis changes the probability is ½; for the same axis it is 1.' },
      outro: 'The two spots light up on the screen. Stern hands you a crystal.'
    },
    pairprod: {
      title: 'Birth of a Pair',
      story: [
        'A gamma photon with huge energy passes close to an atomic nucleus — and vanishes. In its place an electron and a positron appear!',
        'Energy turns into mass: E = mc². But only if the photon carries at least the mass of both particles.'
      ],
      choice: { a: 'Any photon can create a pair', b: 'An energy of at least 1.022 MeV is needed', ra: 'No — the energy must cover 2mₑc².', rb: 'Exactly — that is the threshold 2 · 0.511 MeV.' },
      sim: 'Choose the photon energy and fire. In the magnetic field the electron and positron curl in opposite directions — because their charges are opposite.',
      idea: { title: 'Pair production', text: 'A photon with energy above 2mₑc² can turn into an electron and a positron near a nucleus (which takes up part of the momentum). The extra energy becomes kinetic energy of the pair.', formula: 'E_γ = 2mₑc² + Eₖ⁻ + Eₖ⁺,  2mₑc² = 1.022 MeV' },
      challenge: { q: 'A gamma photon of {E} MeV creates an electron–positron pair with equal kinetic energies. What is the kinetic energy of each particle (MeV)?', hint: 'Eₖ = (E − 1.022) / 2.' },
      outro: 'Two spirals unwind in the chamber. A crystal shines at their centre.'
    },
    annihilation: {
      title: 'Annihilation',
      story: [
        'When an electron meets its antiparticle — a positron — both vanish completely.',
        'What remains is pure energy: two gamma photons flying in opposite directions. This is how a hospital PET scanner works.'
      ],
      choice: { a: 'The two photons fly in opposite directions', b: 'The two photons fly in the same direction', ra: 'Exactly — the total momentum before the collision is zero.', rb: 'No — momentum is conserved and it was zero.' },
      sim: 'Collide an electron and a positron. Then switch to the PET scanner: each photon pair draws a line. Where do the lines cross?',
      idea: { title: 'Annihilation and PET', text: 'The mass of the pair turns entirely into energy: two 0.511 MeV photons in opposite directions. A PET scanner detects both photons at once and draws a line; where the lines cross shows where the tracer has gathered.', formula: 'e⁻ + e⁺ → 2γ,  E_γ = mₑc² + Eₖ' },
      challenge: { q: 'An electron and a positron, each with kinetic energy {ek} MeV, annihilate into two identical photons. What is the energy of each photon (MeV)?', hint: 'Eγ = 0.511 + Eₖ.' },
      outro: 'The scanner outlines a bright spot. The doctor hands you a crystal.'
    },
    michelson: {
      title: 'The Ether Hunters',
      story: [
        'In the 19th century scientists believed light travelled through an invisible medium — the ether. The Earth should move through it like through a wind.',
        'Michelson and Morley built the most precise instrument of their time to feel this wind. And they found... nothing.'
      ],
      choice: { a: 'The experiment detected the ether wind', b: 'The experiment detected no ether wind at all', ra: 'No — the result is the famous “null result”.', rb: 'Exactly — and that opened the road to relativity.' },
      sim: 'Move mirror M₂ and count the fringes. Then rotate the apparatus — first with the ether hypothesis, then without it. Compare the expected shift with the measured one.',
      idea: { title: 'The Michelson–Morley experiment', text: 'The interferometer splits light into two perpendicular beams and recombines them. A path change of λ/2 shifts the pattern by one fringe. The shift expected from the ether (~0.4 fringes) is not observed: the speed of light is the same in all directions.', formula: 'N = 2Δd / λ' },
      challenge: { q: 'The mirror of an interferometer moves by {dd} nm. The wavelength is {lam} nm. How many fringes pass the centre?', hint: 'N = 2Δd / λ.' },
      outro: 'The fringes stand still — and that is exactly the discovery. Einstein hands you a crystal.'
    }
  },
  sims: {
    compton: { title: 'Compton effect', hint: 'Change θ and λ.', note: 'Δλ depends only on the angle, not on λ.' },
    dslit: { title: 'Double-slit experiment', hint: 'Fire particles one at a time.', one: 'One slit', two: 'Two slits', electrons: 'Electrons', photons: 'Photons', balls: 'Balls', count: 'Particles', rate: 'Rate', detector: 'Which-path detector', curve: 'Theoretical curve', clear: 'Clear', note: 'Each particle is a dot, but together they paint a wave pattern.', noteDet: 'The detector tells which slit the particle used — the stripes vanish.', noteBalls: 'Classical balls leave just two bands opposite the slits.' },
    sg: { title: 'Stern–Gerlach experiment', hint: 'Pick a set-up and watch the screen.', screen: 'The screen', real: 'Real experiment', classical: 'Classical expectation', noteC: 'Classically the magnetic moment can point anywhere → a continuous band.', note: { Z: 'Only two spots: spin up or down.', ZZ: 'A second Z device: all atoms “remember” Z+.', ZX: 'X after Z: 50/50 left and right.', ZXZ: 'Z after X: 50/50 again — measuring X erased Z!' } },
    pair: { title: 'Pair production', hint: 'Choose an energy and fire a photon.', field: 'Magnetic field', fire: 'Fire γ', below: 'Below the 1.022 MeV threshold — no pair', note: 'e⁻ (blue) and e⁺ (red) curl in opposite directions.' },
    annih: { title: 'Annihilation and PET', hint: 'Collide the particles or run the scanner.', collide: 'Collision', pet: 'PET scanner', go: 'Collide', scan: 'Scanning', tumor: 'Show the tumour', events: 'Detected pairs', note: 'Two photons in opposite directions — momentum is conserved.', notePet: 'Where the lines cross reveals the source.' },
    mm: { title: 'Michelson interferometer', hint: 'Move the mirror or rotate the apparatus.', shift: 'Shift (fringes)', expected: 'Expected', observed: 'measured', fringe: 'fringes', move: 'Mirror M₂', ether: 'If the ether existed', rotate: 'Rotate apparatus', note: 'Dashed — the ether prediction; dots — what the instrument shows in the chosen mode.' }
  }
}
