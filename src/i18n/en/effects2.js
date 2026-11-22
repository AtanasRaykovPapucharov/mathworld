// Communicating vessels, the speed law, the acceleration law, the Belousov–Zhabotinsky reaction,
// magnetic induction and the Inventor’s Workshop. The characters { } @ $ | are special in vue-i18n.
export default {
  chapters: {
    vessels: {
      title: 'Communicating Vessels',
      story: [
        'In the Water City there are four vessels: a wide one, a narrow one, an ordinary one and a funnel. A pipe with a tap joins them at the bottom. Drip the plumber pours water into the first one only.',
        'The Fog boasts: “When we open the tap, the water will rise highest in the narrow vessel, it is the narrowest!”'
      ],
      choice: {
        a: 'The narrow one will fill highest',
        b: 'The level will be the same everywhere',
        ra: 'Drip smiles: “Let’s check. Open the tap and watch closely.”',
        rb: '“Exactly! The water stops flowing when the pressure at the bottom is equal, and that depends only on the height.”'
      },
      sim: 'Open the tap and watch the water spread. Pour into the narrow vessel. Then add oil or petrol to the U-tube and compare the heights.',
      idea: {
        title: 'The law of communicating vessels',
        text: 'The pressure at the bottom depends only on the height of the water: p = ρ·g·h. So in connected vessels holding the same liquid the level is the same whatever their shape. If one arm holds a lighter liquid, it stands higher: ρ₁·h₁ = ρ₂·h₂.',
        formula: 'h₁ = h₂  ·  ρ₁·h₁ = ρ₂·h₂'
      },
      challenge: {
        q: 'A U-tube holds water (ρ₁ = 1000 kg/m³). A column of liquid with ρ₂ = {rho} kg/m³ and height h₂ = {h2} cm is poured into the right arm. How high above the boundary does the water stand in the left arm (in cm)?',
        hint: 'The pressures at the level of the boundary are equal: ρ₁·h₁ = ρ₂·h₂.'
      },
      outro: 'Every vessel is filled to the same line. Drip hands you a crystal in which water always stays level.'
    },
    speedlaw: {
      title: 'Drops on the Road',
      story: [
        'On the Speed Track, Vela’s car drips one drop of paint every second. A row of red dots is left on the road.',
        'The Fog says the dots show nothing. Vela knows they keep the whole story of the motion.'
      ],
      choice: {
        a: 'If the dots spread apart, the car is speeding up',
        b: 'The dots are always equally spaced',
        ra: '“Exactly! In one second the car covers a distance equal to its average speed, a bigger gap means a bigger speed.”',
        rb: 'Only if the speed does not change. Vela presses the accelerator, see what happens to the dots.'
      },
      sim: 'Choose a starting speed v₀ and an acceleration a, then let the car go. Compare the gaps between the drops with the bars on the graph.',
      idea: {
        title: 'The speed law',
        text: 'In uniformly accelerated motion the speed grows by the same amount every second: v = v₀ + a·t. The v(t) graph is a straight line and its slope is the acceleration. If a = 0 the motion is uniform; if a < 0 the car slows down.',
        formula: 'v = v₀ + a·t'
      },
      challenge: {
        q: 'A car has a starting speed v₀ = {v0} m/s and an acceleration a = {a} m/s². What is its speed after t = {t} s (in m/s)?',
        hint: 'Multiply the acceleration by the time and add the starting speed.'
      },
      outro: 'The drops on the road spread further and further apart. Vela hands you a crystal with a speedometer inside.'
    },
    incline: {
      title: 'The Inclined Plane',
      story: [
        'Galileo had no accurate clock, and falling bodies were too fast. So he “slowed them down”: he rolled balls down a long sloping board.',
        'He placed little bells along the board. The Fog claims the bells must be equally spaced to ring evenly.'
      ],
      choice: {
        a: 'The bells must be equally spaced',
        b: 'The bells must be further and further apart',
        ra: 'Try equal spacing, you will hear them ring faster and faster. Why?',
        rb: '“Well done! The ball speeds up, so each second it covers more: 1 : 4 : 9 : 16 from the start.”'
      },
      sim: 'Choose an angle, a body and the friction, then let go. Listen to the bells and watch the v(t) graph. Compare the block and the ball.',
      idea: {
        title: 'The acceleration law',
        text: 'Acceleration tells how fast the speed changes: a = Δv/Δt. On an inclined plane it is constant and grows with the angle: for a block without friction a = g·sin α. Friction lowers it, and a rolling ball accelerates more slowly (5/7 · g·sin α) because part of the energy goes into spinning.',
        formula: 'a = Δv / Δt  ·  a = g · sin α'
      },
      challenge: {
        q: 'A trolley’s speed rises from {v1} m/s to {v2} m/s in {t} s. What is its acceleration (in m/s²)?',
        hint: 'Find how much the speed increased and divide by the time.'
      },
      outro: 'The bells ring in an even beat, tick, tick, tick. Galileo hands you a crystal with a tiny bell.'
    },
    bz: {
      title: 'The Chemical Clock',
      story: [
        'In the Chemistry Lab, Professor Hela mixes a few colourless solutions. The beaker turns red… then blue… then red again, all by itself, over and over.',
        'The Fog declares: “Impossible! A reaction goes one way and stops.” Scientists once thought so too.'
      ],
      choice: {
        a: 'Some reactions can tick like a clock',
        b: 'Someone is secretly adding dye',
        ra: '“Exactly! This is the Belousov–Zhabotinsky reaction, a chemical clock. Two substances chase each other: one builds up, the other shuts it down.”',
        rb: 'Hela shakes her head: nobody is adding anything. See for yourself what happens in the beaker.'
      },
      sim: 'Watch the beaker oscillate. Change the amount of bromide f, when does the ticking stop? Then touch the liquid in the Petri dish and break the wave.',
      idea: {
        title: 'An oscillating reaction',
        text: 'In the Belousov–Zhabotinsky reaction an intermediate speeds up its own production, while the catalyst (ferriin, blue, ferroin, red) holds it back with a delay. So the concentrations swing: red → blue → red. In a thin unstirred layer, rings and spirals appear, chemistry that draws.',
        formula: 'red ⇄ blue'
      },
      challenge: {
        q: 'The beaker changes from red to blue and back every {p} s. How many seconds do {m} full cycles take?',
        hint: 'One cycle takes {p} s, multiply by the number of cycles.'
      },
      outro: 'The beaker keeps ticking in red and blue. Hela hands you a crystal with a tiny spiral turning inside.'
    },
    bfield: {
      title: 'Compasses Around a Current',
      story: [
        'In 1820 Hans Christian Ørsted is giving a lecture. A compass happens to sit next to a wire carrying current, and its needle twitches.',
        'The Fog says it is a coincidence. But every time the current is switched on, the needle turns again.'
      ],
      choice: {
        a: 'The current creates a magnetic field',
        b: 'The compass is broken',
        ra: '“Exactly! Every wire carrying current is surrounded by a magnetic field, its lines are circles around the wire.”',
        rb: 'Swap in a new compass, the same thing happens. Ørsted shows you why.'
      },
      sim: 'Switch on the current and watch the compasses. Drag the probe and measure B at different distances. Reverse the current. Then try the solenoid and the Ampère force.',
      idea: {
        title: 'Magnetic induction',
        text: 'The magnetic induction B tells how strong the magnetic field is (unit: tesla, T). Around a straight wire B = μ₀·I/(2π·r) twice as far, half as strong. Inside a solenoid the field is almost uniform: B = μ₀·N·I/ℓ. A magnetic field pushes on a wire carrying current with a force F = B·I·ℓ.',
        formula: 'B = μ₀·I / (2π·r)  ·  F = B·I·ℓ'
      },
      challenge: {
        q: 'A current of {I} A flows in a straight wire. What is the magnetic induction {r} cm away from it, in μT? (B = 2·10⁻⁷·I / r, r in metres)',
        hint: 'Convert centimetres to metres and calculate; 1 μT = 10⁻⁶ T.'
      },
      outro: 'The compasses line up in a circle around the wire. Ørsted hands you a crystal with a tiny needle spinning inside.'
    },
    inventor: {
      title: 'The Inventor’s Workshop',
      story: [
        'Ina the inventor has built a workshop full of strange parts: dominoes, fans, conveyor belts and a seesaw.',
        'She wants to get a ball into a bucket, in the most complicated and fun way possible. The Fog sneers: “Why not just drop it in?”'
      ],
      choice: {
        a: 'Because it is more interesting and we learn',
        b: 'Straight in is better',
        ra: '“Exactly! Each part passes the energy to the next, potential, kinetic, potential again. That is how you learn physics.”',
        rb: 'Straight in is faster, but in the workshop the goal is to see energy travel. Ina shows you the parts.'
      },
      sim: 'Place and rotate the part on each level, then press “Start”. In free mode, build your own machine from all the parts.',
      idea: {
        title: 'Energy on the move',
        text: 'In a Goldberg machine energy is passed along a chain: the ball loses height (potential energy) and gains speed (kinetic), a domino falls and pushes the next, a seesaw turns a blow into a jump, and fans and conveyors add energy from outside. Without friction m·g·h = m·v²/2.',
        formula: 'm·g·h = m·v² / 2'
      },
      challenge: {
        q: 'A ball rolls without friction from a height of {h} m (g = 10 m/s²). How fast is it going at the bottom, in m/s?',
        hint: 'm·g·h = m·v²/2, so v = √(2·g·h).'
      },
      outro: 'The bell rings, the ball is in the bucket and the dominoes lie in a row. Ina hands you a crystal with a cogwheel.'
    }
  },
  sims: {
    vessels: { title: 'Communicating vessels', hint: 'Open the tap, pour water.', mVessels: 'Vessels', mU: 'U-tube', open: 'Open the tap', close: 'Close the tap', isOpen: 'open', isClosed: 'closed', pour: 'Pour water', same: 'one level', drain: 'Drain', equalYes: 'The levels are equal ✓', equalNo: 'The levels still differ', iface: 'boundary', liquid: 'Second liquid', liq: { oil: 'oil', petrol: 'petrol' }, pourOil: 'Pour on top', diff: 'Height difference' },
    speedlaw: { title: 'The speed law', hint: 'Let the car go and watch the drops.', kind: 'Motion', uniform: 'uniform', accel: 'speeding up', decel: 'slowing down', go: 'Go', stop: 'Stop' },
    incline: { title: 'Inclined plane', hint: 'Let go and listen to the bells.', stuck: 'Friction holds the block', angle: 'Angle', body: 'Body', block: 'block', ballBody: 'ball', friction: 'Friction', galileo: 'Bells 1 : 4 : 9 : 16', go: 'Let go' },
    bz: { title: 'Belousov–Zhabotinsky', hint: 'Beaker or dish.', beaker: 'Stirred beaker', dish: 'Petri dish', plot: 'Oxidised catalyst (blue)', osc: 'Ticking! Cycles: {n}', still: 'The ticking stopped', dishTip: 'Tap or draw with your finger', bromide: 'Bromide', speed: 'Speed', colors: 'red = ferroin · blue = ferriin', break: 'Break the wave', center: 'Wave in the centre', clear: 'Clear', waves: 'Waves' },
    bfield: { title: 'Magnetic induction', hint: 'Drag the probe.', wire: 'Wire', coil: 'Solenoid', force: 'Ampère force', out: 'current toward you ⊙', in: 'current away from you ⊗', noI: 'no current', north: 'north', dist: 'Distance to the wire', inside: 'Inside the solenoid', earthB: 'Earth’s field', current: 'Current', turns: 'Turns', earth: 'Earth’s field', flip: 'Reverse the current' },
    inventor: {
      title: 'The Inventor’s Workshop', hint: 'Place the part and press “Start”.',
      lv: { domino: 'Dominoes', fan: 'Fan', conveyor: 'Conveyor', seesaw: 'Seesaw' },
      free: 'Free build', won: 'You did it!', lost: 'Try again', overlap: 'Parts overlap', freeGoal: 'Build your machine and press “Start”. Add a bucket, and the first blue ball must land in it. Share the puzzle with a friend!',
      goal: { domino: 'Make the dominoes fall and push the blue ball into the bucket.', fan: 'Get the ball over the wall with the fan.', conveyor: 'Lift the ball out of the pit with the conveyor.', seesaw: 'Drop the weight on the seesaw to launch the ball up to the bell.' },
      add: 'Add:', part: { plank: 'Plank', bouncer: 'Spring', fan: 'Fan', conveyor: 'Conveyor', domino: 'Domino', ball2: 'Ball', weight: 'Weight', bucket: 'Bucket' },
      share: 'Share', load: 'Open a code', copied: 'Link to your machine copied, send it to a friend!', badCode: 'This code is not from the Workshop.',
      del: 'Remove', clear: 'Clear all', start: 'Start', edit: 'Edit', rotL: 'Rotate left', rotR: 'Rotate right', showHint: 'Hint',
      how: 'Grab a part with your finger or mouse and drag it. Rotate it by the green ↻ handle, with two fingers, with a double tap (+15°), with the buttons or the wheel. Keys: arrows, Q and E, Delete.',
      what: { plank: 'guides', bouncer: 'bounces', fan: 'blows along the arrow', conveyor: 'carries along the chevrons' }
    }
  },
  essence: {
    vessels: 'In communicating vessels with one liquid the level is the same, the pressure at the bottom depends only on the height.',
    speedlaw: 'In uniformly accelerated motion v = v₀ + a·t; the v(t) graph is a straight line.',
    incline: 'Acceleration a = Δv/Δt; on a frictionless incline a = g·sin α.',
    bz: 'The Belousov–Zhabotinsky reaction oscillates by itself: red ⇄ blue; in a thin layer it draws waves and spirals.',
    bfield: 'A wire carrying current is surrounded by a magnetic field: B = μ₀·I/(2π·r); a current in a field feels a force F = B·I·ℓ.',
    inventor: 'In the machine energy passes from part to part: m·g·h = m·v²/2.'
  },
  curious: {
    vessels: 'The locks of the Panama Canal work like communicating vessels and lift ships about 26 m up to Gatun Lake.',
    speedlaw: 'School labs often use a “ticker timer”, a device that marks a dot on a tape 50 times a second.',
    incline: 'Galileo timed his balls with a water clock: he weighed the water that flowed out while the ball rolled down.',
    bz: 'Journals rejected Belousov’s paper, they did not believe a reaction could oscillate. In 1980 he (posthumously) and Zhabotinsky received the Lenin Prize.',
    bfield: 'Ørsted noticed the effect during a lecture in 1820. Only weeks later Ampère was already measuring the force between two wires carrying current.',
    inventor: 'Rube Goldberg was an American cartoonist who drew elaborate machines for simple tasks. Today there are student contests named after him.'
  },
  missions: {
    'cv-equal': 'Open the tap and level the water',
    'cv-narrow': 'Pour into the narrow vessel and level it again',
    'cv-two': 'Try the U-tube with both oil and petrol',
    'sl-uniform': 'Drive at constant speed (a = 0)',
    'sl-accel': 'Start from rest and speed up (v₀ = 0, a > 0)',
    'sl-brake': 'Brake the car to a stop (a < 0)',
    'in-bells': 'Roll past Galileo’s bells',
    'in-steep': 'Use a steep incline (≥ 40°)',
    'in-both': 'Compare the block and the ball',
    'bz-osc': 'Watch 5 cycles in the beaker',
    'bz-stop': 'Stop the ticking with more bromide',
    'bz-spiral': 'Make a spiral in the dish',
    'bf-near': 'Measure B ≥ 100 μT close to the wire',
    'bf-flip': 'Reverse the current and watch the compasses',
    'bf-coil': 'Solenoid with at least 12 turns and current ≥ 3 A',
    'bf-force': 'Make the wire swing',
    'iv-domino': 'Solve the domino level',
    'iv-all': 'Solve all four levels',
    'iv-free': 'Build and run a machine with at least 3 kinds of parts'
  }
}
