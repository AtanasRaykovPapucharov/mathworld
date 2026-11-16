// Мисии в симулациите: всяка проверява състоянието, което симулацията докладва (usePlay().report).
// Текстовете са в i18n → play.missions.<id>.
export const MISSIONS = {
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
