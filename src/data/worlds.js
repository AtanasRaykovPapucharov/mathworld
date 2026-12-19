// Структура на Атласа. Текстовете са в src/i18n/<език>/, тук са само идентификатори, клас и геометрия.
// Главите във всеки свят са подредени по учебна последователност (grade = ориентировъчен клас).
// За да добавиш нова глава: запис тук + текстове в i18n + генератор в challenges.js + симулация в sims.js.

const ch = (id, sim, icon, grade) => ({ id, sim, icon, grade })

export const WORLDS = [
  {
    id: 'numbers',
    color: '#f5c451',
    glow: '#ffe7a3',
    icon: 'tag',
    island: { x: 235, y: 210, r: 105, seed: 3 },
    chapters: [
      ch('abacus', 'PlaceValueSim', 'grid_view', 1),
      ch('tenframe', 'TenFrameSim', 'apps', 1),
      ch('orchard', 'MultiplicationSim', 'park', 2),
      ch('clock', 'ClockSim', 'schedule', 2),
      ch('piggy', 'MoneySim', 'savings', 2),
      ch('candy', 'DivisionSim', 'redeem', 3),
      ch('bakery', 'FractionSim', 'bakery_dining', 4),
      ch('units', 'UnitsSim', 'straighten', 4),
      ch('sieve', 'SieveSim', 'castle', 5),
      ch('gears', 'GearsSim', 'settings', 5),
      ch('market', 'PercentSim', 'percent', 6),
      ch('harbor', 'NumberLineSim', 'sailing', 6),
      ch('recipe', 'ProportionSim', 'scale', 6),
      ch('folding', 'PowersSim', 'layers', 7)
    ]
  },
  {
    id: 'algebra',
    color: '#9d8cff',
    glow: '#d4ccff',
    icon: 'functions',
    island: { x: 765, y: 210, r: 100, seed: 11 },
    chapters: [
      ch('patterns', 'PatternSim', 'pattern', 3),
      ch('mystery', 'MysteryBoxSim', 'inventory_2', 4),
      ch('scales', 'BalanceSim', 'balance', 7),
      ch('machine', 'LinearFunctionSim', 'precision_manufacturing', 7),
      ch('garden', 'SquareOfSumSim', 'yard', 7),
      ch('crossroads', 'SystemSim', 'call_split', 8),
      ch('fountain', 'ParabolaSim', 'water_drop', 9),
      ch('transform', 'GraphTransformSim', 'open_with', 9),
      ch('stairs', 'SequenceSim', 'stairs', 10),
      ch('logistic', 'LogisticSim', 'ssid_chart', 10),
      ch('explog', 'ExpLogSim', 'trending_up', 11),
      ch('fourier', 'FourierSim', 'waves', 11)
    ]
  },
  {
    id: 'geometry',
    color: '#3dd6c6',
    glow: '#b5fff6',
    icon: 'change_history',
    island: { x: 815, y: 490, r: 115, seed: 7 },
    chapters: [
      ch('shapes', 'ShapesSim', 'category', 1),
      ch('fence', 'FenceSim', 'fence', 3),
      ch('fields', 'AreaSim', 'crop_square', 5),
      ch('mirror', 'TransformSim', 'flip', 6),
      ch('boxes', 'VolumeSim', 'view_in_ar', 6),
      ch('lake', 'PiWheelSim', 'waves', 6),
      ch('pizza', 'CircleAreaSim', 'local_pizza', 6),
      ch('fractaltree', 'FractalTreeSim', 'park', 6),
      ch('meadow', 'TriangleAnglesSim', 'change_history', 7),
      ch('golden', 'GoldenRatioSim', 'auto_awesome', 7),
      ch('thales', 'ThalesSim', 'account_balance', 8),
      ch('pythagoras', 'PythagorasSim', 'architecture', 8),
      ch('chaosgame', 'ChaosGameSim', 'change_history', 8),
      ch('pyramid', 'SimilaritySim', 'wb_sunny', 9),
      ch('vectors', 'VectorSim', 'north_east', 9),
      ch('koch', 'KochSim', 'ac_unit', 9),
      ch('lighthouse', 'TrigSim', 'light_mode', 10),
      ch('unitcircle', 'UnitCircleSim', 'track_changes', 10),
      ch('vecops', 'VectorOpsSim', 'call_made', 10),
      ch('polar', 'PolarSim', 'radar', 10)
    ]
  },
  {
    id: 'chance',
    color: '#ff8fa0',
    glow: '#ffd1d9',
    icon: 'casino',
    island: { x: 185, y: 490, r: 105, seed: 23 },
    chapters: [
      ch('pictogram', 'PictogramSim', 'leaderboard', 2),
      ch('average', 'StatsSim', 'bar_chart', 5),
      ch('coins', 'CoinSim', 'toll', 6),
      ch('dice', 'DiceProbSim', 'casino', 6),
      ch('darts', 'DartsSim', 'gps_fixed', 8),
      ch('events', 'EventsSim', 'join_inner', 9),
      ch('urn', 'CountingSim', 'shopping_basket', 10),
      ch('lotto', 'LottoSim', 'confirmation_number', 10),
      ch('galton', 'GaltonSim', 'scatter_plot', 10),
      ch('regression', 'RegressionSim', 'trending_up', 11)
    ]
  },
  {
    id: 'chemistry',
    color: '#ffb86b',
    glow: '#ffe0bf',
    icon: 'science',
    island: { x: 500, y: 612, r: 102, seed: 31 },
    chapters: [
      ch('states', 'StatesSim', 'ac_unit', 6),
      ch('solutions', 'SolutionSim', 'water_drop', 7),
      ch('atom', 'AtomSim', 'blur_circular', 7),
      ch('equation', 'EquationSim', 'balance', 7),
      ch('table', 'PeriodicSim', 'grid_on', 8),
      ch('bonds', 'BondSim', 'hub', 8),
      ch('mole', 'MoleSim', 'scale', 8),
      ch('ph', 'PHSim', 'colorize', 9),
      ch('gas', 'GasSim', 'bubble_chart', 9),
      ch('rate', 'RateSim', 'speed', 9),
      ch('bz', 'BZSim', 'blur_circular', 10)
    ]
  },
  {
    id: 'physics',
    color: '#62b6ff',
    glow: '#cfe8ff',
    icon: 'bolt',
    island: { x: 500, y: 142, r: 110, seed: 19 },
    chapters: [
      ch('lever', 'LeverSim', 'balance', 6),
      ch('archimedes', 'BuoyancySim', 'pool', 7),
      ch('pressure', 'PressureSim', 'compress', 7),
      ch('vessels', 'VesselsSim', 'water', 7),
      ch('springs', 'SpringSim', 'linear_scale', 7),
      ch('galileo', 'FreeFallSim', 'south', 7),
      ch('kinematics', 'KinematicsSim', 'speed', 7),
      ch('speedlaw', 'SpeedLawSim', 'directions_car', 7),
      ch('incline', 'InclineSim', 'trending_down', 7),
      ch('newton', 'NewtonSim', 'local_shipping', 7),
      ch('coaster', 'EnergySim', 'roller_skating', 8),
      ch('goldberg', 'MachineSim', 'extension', 8),
      ch('inventor', 'InventorSim', 'precision_manufacturing', 8),
      ch('pendulum', 'PendulumSim', 'av_timer', 8),
      ch('heat', 'HeatSim', 'thermostat', 8),
      ch('ohm', 'OhmSim', 'electric_bolt', 8),
      ch('circuits', 'CircuitSim', 'cable', 8),
      ch('coulomb', 'CoulombSim', 'bolt', 8),
      ch('bfield', 'MagFieldSim', 'explore', 9),
      ch('collisions', 'CollisionSim', 'compare_arrows', 9),
      ch('waves', 'WaveSim', 'graphic_eq', 9),
      ch('prism', 'RefractionSim', 'flare', 9),
      ch('lens', 'LensSim', 'center_focus_strong', 9),
      ch('cannon', 'ProjectileSim', 'rocket_launch', 9),
      ch('magnus', 'MagnusSim', 'sports_soccer', 9),
      ch('river', 'RiverSim', 'sailing', 9),
      ch('circular', 'CircularSim', 'cyclone', 9),
      ch('orbits', 'OrbitSim', 'public', 10),
      ch('faraday', 'FaradaySim', 'sensors', 10),
      ch('doppler', 'DopplerSim', 'campaign', 10),
      ch('interference', 'InterferenceSim', 'blur_on', 10),
      ch('chladni', 'ChladniSim', 'grain', 10),
      ch('doublependulum', 'DoublePendulumSim', 'gesture', 10),
      ch('spectrum', 'SpectrumSim', 'emoji_objects', 11),
      ch('skyblue', 'RayleighSim', 'filter_drama', 11)
    ]
  },
  {
    id: 'space',
    color: '#7f8cff',
    glow: '#d3d8ff',
    icon: 'rocket_launch',
    island: { x: 835, y: 790, r: 92, seed: 57 },
    chapters: [
      ch('planets', 'PlanetScaleSim', 'public', 4),
      ch('moonphases', 'MoonPhaseSim', 'brightness_3', 5),
      ch('seasons', 'SeasonsSim', 'wb_twilight', 6),
      ch('weight', 'PlanetWeightSim', 'scale', 7),
      ch('parallax', 'ParallaxSim', 'travel_explore', 8),
      ch('exoplanet', 'TransitSim', 'radio_button_checked', 9),
      ch('starcolor', 'StarColorSim', 'flare', 10),
      ch('hubble', 'HubbleSim', 'blur_on', 11),
      ch('blackhole', 'BlackHoleSim', 'cyclone', 12)
    ]
  },
  {
    id: 'cyber',
    color: '#a3e635',
    glow: '#e2fbb8',
    icon: 'memory',
    island: { x: 172, y: 772, r: 114, seed: 63 },
    chapters: [
      ch('binary', 'BinarySim', 'toggle_on', 5),
      ch('caesar', 'CaesarSim', 'lock', 5),
      ch('switches', 'SwitchesSim', 'electrical_services', 6),
      ch('gates', 'GatesSim', 'join_inner', 6),
      ch('twenty', 'TwentySim', 'quiz', 6),
      ch('freq', 'FreqSim', 'bar_chart', 7),
      ch('thermostat', 'ThermostatSim', 'thermostat', 7),
      ch('led', 'LedSim', 'emoji_objects', 8),
      ch('nand', 'NandSim', 'hub', 8),
      ch('adder', 'AdderSim', 'add_circle', 8),
      ch('life', 'LifeSim', 'grid_4x4', 8),
      ch('dh', 'DHSim', 'key', 8),
      ch('divider', 'DividerSim', 'linear_scale', 9),
      ch('transistor', 'TransistorSim', 'settings_input_component', 9),
      ch('boolean', 'BooleanSim', 'functions', 9),
      ch('twos', 'TwosSim', 'exposure_neg_1', 9),
      ch('hamming', 'HammingSim', 'healing', 9),
      ch('capacitor', 'CapacitorSim', 'battery_charging_full', 10),
      ch('flipflop', 'FlipFlopSim', 'save', 10),
      ch('robot', 'RobotSim', 'smart_toy', 10),
      ch('rsa', 'RSASim', 'enhanced_encryption', 10),
      ch('alu', 'AluSim', 'developer_board', 11),
      ch('perceptron', 'PerceptronSim', 'psychology', 11)
    ]
  },
  {
    id: 'advanced',
    color: '#ff7ad9',
    glow: '#ffd0f2',
    icon: 'all_inclusive',
    island: { x: 500, y: 380, r: 98, seed: 41 },
    chapters: [
      ch('derivative', 'DerivativeSim', 'show_chart', 12),
      ch('analysis', 'FunctionAnalysisSim', 'insights', 12),
      ch('integral', 'IntegralSim', 'area_chart', 12),
      ch('taylor', 'TaylorSim', 'functions', 12),
      ch('complex', 'ComplexSim', 'rotate_right', 12),
      ch('mandelbrot', 'MandelbrotSim', 'filter_vintage', 12),
      ch('lorenz', 'LorenzSim', 'all_inclusive', 12),
      ch('matrix', 'MatrixSim', 'grid_on', 12),
      ch('eigen', 'EigenSim', 'center_focus_weak', 12),
      ch('photoelectric', 'PhotoelectricSim', 'wb_sunny', 12),
      ch('compton', 'ComptonSim', 'call_split', 12),
      ch('doubleslit', 'DoubleSlitSim', 'grain', 12),
      ch('qbox', 'QuantumBoxSim', 'view_week', 12),
      ch('uncertainty', 'UncertaintySim', 'blur_linear', 12),
      ch('sterngerlach', 'SternGerlachSim', 'swap_vert', 12),
      ch('meissner', 'MeissnerSim', 'severe_cold', 12),
      ch('pairprod', 'PairProductionSim', 'all_out', 12),
      ch('annihilation', 'AnnihilationSim', 'flash_on', 12),
      ch('michelson', 'MichelsonSim', 'adjust', 12),
      ch('relativity', 'RelativitySim', 'hourglass_bottom', 12)
    ]
  }
]

/** Позиции на възлите по картата на свят, змиевидна пътека, по 4 на ред (в проценти). */
export const PER_ROW = 4
/** Змийска подредба на главите по картата: perRow на ред (4 на компютър, 2 на телефон). */
export function nodeLayout (n, perRow = PER_ROW) {
  const rows = Math.ceil(n / perRow)
  const left = perRow === 2 ? 27 : 13; const span = perRow === 2 ? 46 : 74
  return Array.from({ length: n }, (_, i) => {
    const r = Math.floor(i / perRow); const c = i % perRow
    const col = r % 2 ? perRow - 1 - c : c
    const wobble = ((i * 37) % 11) - 5
    return { x: left + col * (span / (perRow - 1)), y: ((r + 0.5) / rows) * 100 + wobble * 0.6 / rows, row: r }
  })
}

WORLDS.forEach(w => { const L = nodeLayout(w.chapters.length); w.chapters.forEach((c, i) => { c.node = L[i] }) })

export const PLAYABLE_WORLDS = WORLDS.filter(w => !w.locked)
export const ALL_CHAPTERS = PLAYABLE_WORLDS.flatMap(w => w.chapters.map((c, i) => ({ ...c, worldId: w.id, index: i })))

export function getWorld (id) { return WORLDS.find(w => w.id === id) }
export function getChapter (worldId, chapterId) {
  const w = getWorld(worldId)
  if (!w) return null
  const index = w.chapters.findIndex(c => c.id === chapterId)
  return index < 0 ? null : { ...w.chapters[index], index, world: w }
}
