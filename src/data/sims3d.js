// Кои симулации имат и 3D вариант (бутон „3D“ в рамката). Зареждат се отделно заедно с three.js.
export const SIMS3D = {
  CollisionSim: () => import('components/sims3d/Collision3D.vue'),
  BondSim: () => import('components/sims3d/Molecule3D.vue'),
  StatesSim: () => import('components/sims3d/States3D.vue'),
  GasSim: () => import('components/sims3d/Gas3D.vue'),
  AtomSim: () => import('components/sims3d/Atom3D.vue'),
  PlanetScaleSim: () => import('components/sims3d/Solar3D.vue'),
  SeasonsSim: () => import('components/sims3d/Seasons3D.vue'),
  MoonPhaseSim: () => import('components/sims3d/Moon3D.vue'),
  OrbitSim: () => import('components/sims3d/Orbit3D.vue'),
  InterferenceSim: () => import('components/sims3d/Ripple3D.vue'),
  CoulombSim: () => import('components/sims3d/Potential3D.vue'),
  MagFieldSim: () => import('components/sims3d/Field3D.vue'),
  VolumeSim: () => import('components/sims3d/Solids3D.vue'),
  LorenzSim: () => import('components/sims3d/Lorenz3D.vue'),
  ProjectileSim: () => import('components/sims3d/Projectile3D.vue'),
  PendulumSim: () => import('components/sims3d/Pendulum3D.vue'),
  TrigSim: () => import('components/sims3d/Helix3D.vue')
}
