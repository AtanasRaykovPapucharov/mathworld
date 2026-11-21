// Мисии в симулациите: всяка проверява състоянието, което симулацията докладва (usePlay().report).
// Текстовете са в i18n → play.missions.<id>.
export const MISSIONS = {
  // ── Светът на Шифрите ──
  BinarySim: [{ id: 'bn-first', test: s => s.solved >= 1 }, { id: 'bn-five', test: s => s.solved >= 5 }, { id: 'bn-a', test: s => s.a }],
  CaesarSim: [{ id: 'cz-key', test: s => s.key3 }, { id: 'cz-own', test: s => s.own }, { id: 'cz-crack', test: s => s.cracked }],
  TwentySim: [{ id: 'tw-win', test: s => s.wins >= 1 }, { id: 'tw-optimal', test: s => s.optimal }, { id: 'tw-million', test: s => s.million }],
  FreqSim: [{ id: 'fq-compare', test: s => s.compared }, { id: 'fq-crack', test: s => s.cracked }, { id: 'fq-fast', test: s => s.fast }],
  ThermostatSim: [{ id: 'th-onoff', test: s => s.onoff }, { id: 'th-window', test: s => s.window }, { id: 'th-prop', test: s => s.prop }],
  LifeSim: [{ id: 'lf-glider', test: s => s.glider }, { id: 'lf-own', test: s => s.own }, { id: 'lf-gun', test: s => s.gun }],
  DHSim: [{ id: 'dh-color', test: s => s.color }, { id: 'dh-num', test: s => s.num }, { id: 'dh-big', test: s => s.big }],
  HammingSim: [{ id: 'hm-send', test: s => s.sent >= 1 }, { id: 'hm-fix', test: s => s.fixed >= 1 }, { id: 'hm-two', test: s => s.two }],
  RobotSim: [{ id: 'rb-lap', test: s => s.lap }, { id: 'rb-pd', test: s => s.pd }, { id: 'rb-fast', test: s => s.fast }],
  RSASim: [{ id: 'rsa-enc', test: s => s.enc }, { id: 'rsa-own', test: s => s.ownE }, { id: 'rsa-big', test: s => s.big }],
  PerceptronSim: [{ id: 'pc-and', test: s => s.and }, { id: 'pc-xor', test: s => s.xor }, { id: 'pc-own', test: s => s.own }],
  // ── Електроника и логика (кръг 54) ──
  SwitchesSim: [{ id: 'sw-series', test: s => s.series }, { id: 'sw-par', test: s => s.parallelOne }, { id: 'sw-table', test: s => s.table }],
  GatesSim: [{ id: 'gt-all', test: s => s.all }, { id: 'gt-xor', test: s => s.xor }, { id: 'gt-nand', test: s => s.nand }],
  NandSim: [{ id: 'nd-not', test: s => s.not }, { id: 'nd-or', test: s => s.or }, { id: 'nd-xor', test: s => s.xor }],
  BooleanSim: [{ id: 'bl-own', test: s => s.own }, { id: 'bl-maj', test: s => s.majority }, { id: 'bl-min', test: s => s.simplify }],
  AdderSim: [{ id: 'ad-carry', test: s => s.carry }, { id: 'ad-15', test: s => s.fifteen }, { id: 'ad-over', test: s => s.over }],
  TwosSim: [{ id: 'tc-neg', test: s => s.neg }, { id: 'tc-zero', test: s => s.zero }, { id: 'tc-min', test: s => s.min }],
  AluSim: [{ id: 'al-sub', test: s => s.sub }, { id: 'al-neg', test: s => s.neg }, { id: 'al-many', test: s => s.many }],
  FlipFlopSim: [{ id: 'ff-hold', test: s => s.hold }, { id: 'ff-reset', test: s => s.reset }, { id: 'ff-keep', test: s => s.keep }],
  LedSim: [{ id: 'led-on', test: s => s.on }, { id: 'led-exact', test: s => s.exact }, { id: 'led-burn', test: s => s.burnt }],
  DividerSim: [{ id: 'dv-half', test: s => s.half }, { id: 'dv-third', test: s => s.third }, { id: 'dv-night', test: s => s.night }],
  TransistorSim: [{ id: 'tr-off', test: s => s.off }, { id: 'tr-act', test: s => s.act }, { id: 'tr-sat', test: s => s.sat }],
  CapacitorSim: [{ id: 'cp-tau', test: s => s.tau }, { id: 'cp-full', test: s => s.full }, { id: 'cp-empty', test: s => s.empty }],
  // ── Нови опити: съдове, движение, БЖ, магнитно поле, изобретател ──
  VesselsSim: [
    { id: 'cv-equal', test: s => s.equal },
    { id: 'cv-narrow', test: s => s.narrow },
    { id: 'cv-two', test: s => s.liquids >= 2 }
  ],
  SpeedLawSim: [
    { id: 'sl-uniform', test: s => s.uniform },
    { id: 'sl-accel', test: s => s.accel },
    { id: 'sl-brake', test: s => s.brake }
  ],
  InclineSim: [
    { id: 'in-bells', test: s => s.galileo },
    { id: 'in-steep', test: s => s.steep },
    { id: 'in-both', test: s => s.ball && s.block }
  ],
  BZSim: [
    { id: 'bz-osc', test: s => s.cycles >= 5 },
    { id: 'bz-stop', test: s => s.stopped },
    { id: 'bz-spiral', test: s => s.spiral }
  ],
  MagFieldSim: [
    { id: 'bf-near', test: s => s.near },
    { id: 'bf-flip', test: s => s.flip },
    { id: 'bf-coil', test: s => s.coil },
    { id: 'bf-force', test: s => s.force }
  ],
  InventorSim: [
    { id: 'iv-domino', test: s => s.domino },
    { id: 'iv-all', test: s => s.won >= 4 },
    { id: 'iv-free', test: s => s.freeRuns >= 1 && s.freeKinds >= 3 }
  ],
  // ── Интересни ефекти ──
  GoldenRatioSim: [
    { id: 'gr-rect', test: s => s.mode === 'rect' && s.count >= 10 },
    { id: 'gr-angle', test: s => s.mode === 'flower' && Math.abs(s.angle - 137.5) < 0.15 },
    { id: 'gr-fib', test: s => s.mode === 'fib' && s.n >= 12 }
  ],
  MeissnerSim: [
    { id: 'ms-float', test: s => s.floated },
    { id: 'ms-n2', test: s => s.sc && s.mat === 'ybco' && s.T >= 70 },
    { id: 'ms-drop', test: s => s.dropped }
  ],
  ChladniSim: [
    { id: 'cl-first', test: s => s.figures >= 1 },
    { id: 'cl-three', test: s => s.figures >= 3 },
    { id: 'cl-high', test: s => s.high }
  ],
  MagnusSim: [
    { id: 'mg-shot', test: s => s.shots >= 1 },
    { id: 'mg-goal', test: s => s.goals >= 1 },
    { id: 'mg-both', test: s => s.top && s.bottom }
  ],
  RayleighSim: [
    { id: 'ry-noon', test: s => s.noon },
    { id: 'ry-sunset', test: s => s.sunset },
    { id: 'ry-space', test: s => s.space }
  ],
  // ── Фрактали и хаос ──
  FractalTreeSim: [
    { id: 'ft-deep', test: s => s.depth >= 10 },
    { id: 'ft-90', test: s => s.angle === 90 },
    { id: 'ft-wind', test: s => s.wind }
  ],
  ChaosGameSim: [
    { id: 'cg-1000', test: s => s.n === 3 && s.count >= 1000 },
    { id: 'cg-20000', test: s => s.count >= 20000 },
    { id: 'cg-golden', test: s => s.n === 5 && Math.abs(s.r - 0.62) < 0.015 && s.count >= 3000 }
  ],
  KochSim: [
    { id: 'ko-1', test: s => s.n >= 1 },
    { id: 'ko-4', test: s => s.n >= 4 },
    { id: 'ko-6', test: s => s.n === 6 }
  ],
  LogisticSim: [
    { id: 'lg-2', test: s => s.period === 2 },
    { id: 'lg-3', test: s => s.period === 3 },
    { id: 'lg-chaos', test: s => s.r >= 3.57 && s.period === 0 && s.twin }
  ],
  DoublePendulumSim: [
    { id: 'dp-run', test: s => s.t >= 10 },
    { id: 'dp-split', test: s => s.split },
    { id: 'dp-tiny', test: s => s.split && s.diff <= 0.0011 }
  ],
  MandelbrotSim: [
    { id: 'mb-zoom', test: s => s.zoom >= 100 },
    { id: 'mb-deep', test: s => s.zoom >= 1000 },
    { id: 'mb-julia', test: s => s.julia }
  ],
  LorenzSim: [
    { id: 'lz-run', test: s => s.t >= 2 },
    { id: 'lz-split', test: s => s.split },
    { id: 'lz-calm', test: s => s.rho < 20 && s.t >= 5 }
  ],
  // ── Светът на Звездите ──
  PlanetScaleSim: [
    { id: 'pl-jup', test: s => s.sent.jupiter },
    { id: 'pl-nep', test: s => s.sent.neptune },
    { id: 'pl-four', test: s => Object.keys(s.sent).length >= 4 }
  ],
  MoonPhaseSim: [
    { id: 'mn-full', test: s => s.phase === 'full' },
    { id: 'mn-first', test: s => s.phase === 'first' },
    { id: 'mn-wancres', test: s => s.phase === 'wanCres' }
  ],
  SeasonsSim: [
    { id: 'se-summer', test: s => s.month === 5 && s.lat === 43 },
    { id: 'se-zenith', test: s => s.alt >= 89.9 },
    { id: 'se-night', test: s => s.polar === 'night' }
  ],
  PlanetWeightSim: [
    { id: 'we-moon', test: s => s.jumped.moon },
    { id: 'we-jup', test: s => s.jumped.jupiter },
    { id: 'we-pluto', test: s => s.body === 'pluto' }
  ],
  ParallaxSim: [
    { id: 'px-flip', test: s => s.flips >= 1 },
    { id: 'px-prox', test: s => Math.abs(s.d - 1.3) < 0.03 },
    { id: 'px-far', test: s => s.d >= 10 }
  ],
  TransitSim: [
    { id: 'tr-run', test: s => s.runs.length >= 1 },
    { id: 'tr-jup', test: s => s.runs.some(k => Math.abs(k - 0.1) < 0.006) },
    { id: 'tr-big', test: s => s.runs.some(k => k * k > 0.06) }
  ],
  StarColorSim: [
    { id: 'sc-sun', test: s => Math.abs(s.T - 5800) <= 100 },
    { id: 'sc-red', test: s => s.T < 3500 },
    { id: 'sc-blue', test: s => s.T > 20000 }
  ],
  HubbleSim: [
    { id: 'hu-home', test: s => s.homes >= 2 },
    { id: 'hu-double', test: s => s.scale >= 2 },
    { id: 'hu-max', test: s => s.scale >= 3.19 }
  ],
  BlackHoleSim: [
    { id: 'bh-earth', test: s => s.preset === 'earth' },
    { id: 'bh-sgr', test: s => s.preset === 'sgr' },
    { id: 'bh-edge', test: s => s.ratio <= 1.001 }
  ],
  // ── 1.–4. клас ──
  TenFrameSim: [
    { id: 'tf-ten', test: s => s.mode === 'add' && s.res === 10 && s.a > 0 && s.b > 0 },
    { id: 'tf-cross', test: s => s.mode === 'add' && s.a < 10 && s.b < 10 && s.res > 10 },
    { id: 'tf-zero', test: s => s.mode === 'sub' && s.a > 10 && s.res === 0 }
  ],
  ShapesSim: [
    { id: 'sh-hex', test: s => s.n === 6 },
    { id: 'sh-count', test: s => s.n === 8 && s.counted === 8 },
    { id: 'sh-wobbly', test: s => s.n === 5 && s.wobbly }
  ],
  ClockSim: [
    { id: 'cl-half', test: s => s.H % 12 === 3 && s.M === 30 },
    { id: 'cl-quarter', test: s => s.H % 12 === 8 && s.M === 45 },
    { id: 'cl-noon', test: s => s.H === 12 && s.M === 0 }
  ],
  MoneySim: [
    { id: 'mo-exact', test: s => s.total > 0 && s.total === s.price },
    { id: 'mo-few', test: s => s.total > 0 && s.total === s.price && s.n <= 4 },
    { id: 'mo-ten', test: s => s.total === 1000 }
  ],
  PictogramSim: [
    { id: 'pc-tie', test: s => { const m = Math.max(...s.votes); return m > 0 && s.votes.filter(v => v === m).length >= 2 } },
    { id: 'pc-scale', test: s => s.scale === 2 && s.sum === 20 },
    { id: 'pc-five', test: s => s.scale === 5 }
  ],
  PatternSim: [
    { id: 'pa-5', test: s => s.op === 'add' && s.start === 5 && s.step === 5 },
    { id: 'pa-100', test: s => s.terms.includes(100) },
    { id: 'pa-down', test: s => s.op === 'add' && s.step < 0 && s.frog === 7 }
  ],
  FenceSim: [
    { id: 'fe-p20', test: s => s.P === 20 },
    { id: 'fe-sq', test: s => s.w === s.h && s.w >= 3 },
    { id: 'fe-a24', test: s => s.area && s.S === 24 }
  ],
  UnitsSim: [
    { id: 'un-1500', test: s => s.big === 'km' && s.total === 1500 },
    { id: 'un-90', test: s => s.big === 'h' && s.total === 90 },
    { id: 'un-2500', test: s => s.big === 'kg' && s.total === 2500 }
  ],
  MysteryBoxSim: [
    { id: 'my-plus', test: s => s.op === 'plus' && s.ok },
    { id: 'my-minus', test: s => s.op === 'minus' && s.ok },
    { id: 'my-times', test: s => s.op === 'times' && s.ok && s.tries <= 3 }
  ],
  AtomSim: [
    { id: 'atom-o16', test: s => s.p === 8 && s.n === 8 && s.e === 8 },
    { id: 'atom-na', test: s => s.p === 11 && s.e === 10 },
    { id: 'atom-d', test: s => s.p === 1 && s.n === 1 && s.e === 1 },
    { id: 'atom-cl', test: s => s.p === 17 && s.e === 18 },
    { id: 'atom-au', test: s => s.p === 79 && s.e === 79 && s.n === 118 }
  ],
  PeriodicSim: [
    { id: 'pt-hg', test: s => s.sel === 80 },
    { id: 'pt-xe', test: s => s.sel === 54 },
    { id: 'pt-br', test: s => s.sel === 35 },
    { id: 'pt-og', test: s => s.sel === 118 }
  ],
  UnitCircleSim: [
    { id: 'uc-210', test: s => Math.round(s.deg) === 210 },
    { id: 'uc-tan', test: s => Math.round(s.deg) === 225 },
    { id: 'uc-150', test: s => Math.round(s.deg) === 150 },
    { id: 'uc-270', test: s => Math.round(s.deg) === 270 }
  ],
  EquationSim: [
    { id: 'eq-h2o2', test: s => s.balanced && s.key === 'H2O2' },
    { id: 'eq-propane', test: s => s.balanced && s.key === 'C3H8+O2' },
    { id: 'eq-al', test: s => s.balanced && s.key === 'Al+HCl' },
    { id: 'eq-redox', test: s => s.balanced && s.key === 'Fe2O3+CO' }
  ],
  MoleSim: [
    { id: 'mole-100', test: s => Math.abs(s.M - 100) < 0.01 },
    { id: 'mole-300', test: s => s.M > 300 },
    { id: 'mole-sugar', test: s => s.f === 'C12H22O11' }
  ],
  GaltonSim: [
    { id: 'gal-500', test: s => s.total >= 500 },
    { id: 'gal-skew', test: s => s.p >= 0.8 && s.total >= 200 },
    { id: 'gal-edge', test: s => s.sel === 0 && s.total >= 100 }
  ],
  CircuitSim: [
    { id: 'cir-2', test: s => s.mode === 'p' && Math.abs(s.Req - 2) < 1e-9 },
    { id: 'cir-30', test: s => s.mode === 's' && s.Req === 30 },
    { id: 'cir-12a', test: s => Math.abs(s.I - 12) < 1e-9 }
  ],
  VectorOpsSim: [
    { id: 'vec-perp', test: s => s.mode === 'dot' && s.dot === 0 && s.la > 0 && s.lb > 0 },
    { id: 'vec-area', test: s => s.mode === 'cross' && Math.abs(s.cross) === 12 },
    { id: 'vec-zero', test: s => s.mode === 'sum' && s.sx === 0 && s.sy === 0 && s.la > 0 }
  ],
  OrbitSim: [
    { id: 'orb-escape', test: s => s.escaped },
    { id: 'orb-circle', test: s => s.mode === 'one' && s.v0 === 120 },
    { id: 'orb-century', test: s => s.mode === 'sys' && s.years >= 100 }
  ],
  BuoyancySim: [
    { id: 'buoy-iron', test: s => s.mat === 'iron' && s.liq === 'mercury' && s.started },
    { id: 'buoy-ice', test: s => s.mat === 'ice' && s.liq === 'alcohol' && s.started },
    { id: 'buoy-gold', test: s => s.mat === 'gold' && s.liq === 'mercury' && s.started }
  ],
  DoubleSlitSim: [
    { id: 'ds-1000', test: s => s.count >= 1000 && s.slits === 2 && !s.detector },
    { id: 'ds-det', test: s => s.count >= 500 && s.detector }
  ],
  SpectrumSim: [
    { id: 'sp-balmer', test: s => s.seen >= 4 },
    { id: 'sp-guess', test: s => s.score >= 3 }
  ]
}
export const MISSION_REWARD = 15
export const allMissionIds = () => Object.values(MISSIONS).flat().map(m => m.id)
