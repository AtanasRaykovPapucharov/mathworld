// 3D simulations (three.js). The characters { } @ $ | are special in vue-i18n.
export default {
  to3d: 'Show in 3D',
  to2d: 'Back to 2D',
  noWebgl: 'This device or browser does not support 3D graphics (WebGL). Use the 2D simulation.',
  mouse: 'Drag to rotate · the wheel zooms · right button pans',
  touch: 'Two fingers: rotate and zoom · one finger scrolls the page',
  play: 'Play',
  pause: 'Pause',
  states: {
    title: 'States of matter in 3D',
    hint: 'Change the temperature and watch how the water molecules behave.',
    temp: 'Temperature', speed: 'mean speed of the molecules', solid: 'Solid (ice)', liquid: 'Liquid (water)', gas: 'Gas (steam)',
    note: {
      solid: 'The molecules sit in a lattice and only vibrate around their places. The warmer it is, the more they vibrate.',
      liquid: 'The molecules are close together but slide past each other. That is why a liquid flows and takes the shape of its container.',
      gas: 'The molecules fly freely and hit the walls. A gas fills the whole container.'
    }
  },
  gas: {
    title: 'Gas in a cylinder in 3D',
    hint: 'Move the piston, heat the gas and add particles. The pressure is measured from the hits on the piston.',
    measured: 'measured', volume: 'Volume', temp: 'Temperature', n: 'Number of particles'
  },
  atom: {
    title: 'The atom in 3D',
    hint: 'Pick an element: protons (red) and neutrons (grey) are in the nucleus, electrons are in the shells.',
    z: 'Atomic number Z', p: 'protons', n: 'neutrons', e: 'electrons', shells: 'shells', clouds: 'Clouds', move: 'Motion',
    note: 'This is the simplified Bohr model. In reality electrons have no exact paths but form probability "clouds", and the nucleus is about 100 000 times smaller than the atom.'
  },
  solar: {
    title: 'The Solar System in 3D',
    hint: 'Pick a planet to follow it. The planets’ years and orbit inclinations are real.',
    elapsed: 'Years passed: {y}', yr: 'yr', yrs: 'yr per second', speed: 'Speed of time', real: 'True distance scale', follow: 'Follow the planet',
    noteSqrt: 'Distances use a √a scale and the planets are greatly enlarged, otherwise they would not be visible.',
    noteReal: 'True distance scale: Neptune is 30 times farther from the Sun than the Earth.'
  },
  seasons: {
    title: 'The seasons in 3D',
    hint: 'Move the day of the year. The Earth’s axis is tilted by 23.44° and always points the same way.',
    dayOfYear: 'Day of the year', day: 'day length in Sofia', close: 'Close up',
    s: { winter: 'winter', spring: 'spring', summer: 'summer', autumn: 'autumn' },
    note: 'The seasons are not caused by the distance to the Sun (the Earth is closest in January). The cause is the tilt: in summer the rays fall more steeply and the day is longer. The red dot is Bulgaria.'
  },
  moon: {
    title: 'Phases of the Moon in 3D',
    hint: 'Move the days and see the Moon from space or from the Earth.',
    day: 'Day {d} of the lunar month', days: 'Days after new moon', lit: 'lit', space: 'From space', earth: 'From the Earth',
    ph: { new: 'new moon', waxc: 'waxing crescent', fq: 'first quarter', waxg: 'waxing gibbous', full: 'full moon', wang: 'waning gibbous', lq: 'last quarter', wanc: 'waning crescent' },
    note: 'The Sun always lights half of the Moon. The phase depends only on how much of the lit half we see from the Earth.'
  },
  orbit: {
    title: 'An orbit in 3D',
    hint: 'Change the launch speed and the orbit inclination and launch.',
    v0: 'Launch speed', incl: 'Orbit inclination', launch: 'Launch', vc: 'circ',
    k: { circle: 'circular orbit', ellipse: 'ellipse (farther out)', ellipseIn: 'ellipse (closer in)', escape: 'leaves the star' },
    note: 'At v = v(circ) the orbit is a circle, between v(circ) and √2 · v(circ) it is an ellipse, and at √2 · v(circ) (escape speed) the body leaves for ever.'
  },
  ripple: {
    title: 'Ripple tank in 3D',
    hint: 'Two sources send out waves in phase. Change the wavelength and the distance between them.',
    lambda: 'Wavelength', dist: 'Distance between the sources', two: 'Two sources',
    note: 'Where crest meets crest the wave is twice as high (constructive). Where crest meets trough the water is calm (destructive).'
  },
  pot: {
    title: 'Electric potential in 3D',
    hint: 'The height of the surface is the potential. Place charges and drop a test charge.',
    dist: 'Distance', drop: 'Drop a test charge',
    note: 'A positive charge is a hill, a negative one is a pit. A positive test charge rolls downhill: along the electric field.'
  },
  field: {
    title: 'Magnetic field in 3D',
    hint: 'Switch on the current and watch the compasses turn.',
    current: 'Current', r: 'Distance to the probe', at: 'at r = {r} cm', wire: 'Straight wire', coil: 'Coil',
    noteWire: 'Right-hand rule: the thumb points along the current, the curled fingers show the direction of the field lines. The electrons (blue) move against the current.',
    noteCoil: 'Inside the coil the field is almost uniform. Outside it looks like the field of a bar magnet.'
  },
  solids: {
    title: 'Solids in 3D',
    hint: 'Pick a solid and its dimensions. Rotate it and compare the volume with the surface area.',
    see: 'Transparent', cubes: '1 cm³ cubes',
    s: { cube: 'cube', box: 'cuboid', prism: 'triangular prism', cyl: 'cylinder', pyr: 'pyramid', cone: 'cone', sphere: 'sphere' }
  },
  lorenz: {
    title: 'The Lorenz attractor in 3D',
    hint: 'Two trajectories start almost at the same point. Watch how fast they separate.',
    gap: 'distance between them:', restart: 'Restart',
    note: 'The butterfly effect: a tiny difference at the start leads to completely different motion. That is why the weather cannot be predicted more than a few days ahead.'
  },
  coll: {
    title: 'Billiards and bowling in 3D',
    hint: 'Aim, choose a speed and shoot. The momentum of the two bodies before and after each collision is the same.',
    billiards: 'Billiards', bowling: 'Bowling', aim: 'Direction', offset: 'Offset', speed: 'Speed', mass: 'Ball mass',
    shoot: 'Shoot', rack: 'Rack again', pocketed: 'Pocketed: {n}', fallen: 'Pins down: {n} / 10'
  },
  mol: {
    title: 'Molecules in 3D',
    hint: 'Pick a molecule and rotate it. The bond lengths and angles are real.',
    sticks: 'Ball and stick', space: 'Space-filling', labels: 'Symbols', spin: 'Spin',
    m: { h2: 'hydrogen', o2: 'oxygen', n2: 'nitrogen', hcl: 'hydrogen chloride', h2o: 'water', co2: 'carbon dioxide', nh3: 'ammonia', ch4: 'methane', c2h4: 'ethene', c2h2: 'ethyne', c6h6: 'benzene', nacl: 'table salt (crystal)' },
    shape: { linear: 'linear', bent: 'bent', pyramid: 'trigonal pyramid', tetra: 'tetrahedral', planar: 'planar', ring: 'flat ring', cubic: 'cubic lattice' },
    note: {
      h2: 'A single covalent bond: the two atoms share one pair of electrons.',
      o2: 'A double bond: two shared pairs, so it is shorter than a single bond.',
      n2: 'The triple bond is very strong, which is why the nitrogen in air hardly reacts.',
      hcl: 'A polar bond: chlorine pulls the electrons harder than hydrogen.',
      h2o: 'The two lone pairs on oxygen bend the molecule to 104.5°, which is why water is polar.',
      co2: 'The two polar bonds point in opposite directions and cancel out: the molecule is non-polar.',
      nh3: 'One lone pair pushes the three hydrogens down: a pyramid with 107.8°.',
      ch4: 'The four pairs repel each other as far as possible: a tetrahedron with 109.5°.',
      c2h4: 'The C=C double bond cannot rotate, so all atoms lie in one plane.',
      c2h2: 'The triple bond makes the molecule straight.',
      c6h6: 'All six C–C bonds are equal (139 pm): the π electrons are shared by the whole ring.',
      nacl: 'An ionic crystal: each Na⁺ is surrounded by 6 Cl⁻ and vice versa. There are no separate molecules.'
    }
  }
}
