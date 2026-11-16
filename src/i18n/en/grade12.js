// Grade 12 — higher mathematics and modern physics. The characters { } @ $ | are special.
export default {
  world: {
    name: 'The Summit of Knowledge',
    tagline: 'Grade 12: higher maths, quantum physics and relativity.',
    desc: 'The highest island of the Atlas. Here numbers become infinitely small, light comes in portions and time runs differently for different observers.'
  },
  chapters: {
    derivative: {
      title: 'The Slope of Newton and Leibniz',
      story: [
        'On the summit lives the Keeper of Slopes. He asks: how steep is the hill exactly at this point?',
        'We can measure the slope between two points. And what if the second point comes infinitely close to the first?'
      ],
      choice: { a: 'The slope at a point cannot be measured', b: 'The slope at a point is the limit of the secant slopes', ra: 'It can — with the limit Δx → 0.', rb: 'Exactly — this is how the derivative is born.' },
      sim: 'Drag the red point along the curve. Shrink Δx (or press “Shrink Δx”) and watch the secant turn into the tangent. Turn on f′ to see the graph of the derivative.',
      idea: { title: 'Derivative', text: 'The derivative f′(x) is the slope of the tangent to the graph. It is the limit of Δy/Δx as Δx tends to zero and shows how fast the function changes.', formula: 'f′(x) = lim (f(x + Δx) − f(x)) / Δx' },
      challenge: { q: 'Let f(x) = {a}x² {b}x. What is f′({x0})?', hint: '(x²)′ = 2x, (x)′ = 1.' },
      outro: 'The tangent lies exactly along the slope. The Keeper hands you a crystal.'
    },
    integral: {
      title: 'Riemann’s Field',
      story: [
        'Under the curved line of the hill there is a field. What is its area if the border is not straight?',
        'Riemann suggested: cut the field into thin rectangles and add up their areas. The thinner, the more accurate.'
      ],
      choice: { a: 'With more rectangles the sum approaches the exact area', b: 'The number of rectangles does not matter', ra: 'Exactly — in the limit the sum becomes the integral.', rb: 'It does — the error shrinks as n grows.' },
      sim: 'Drag the limits a and b. Increase n and compare the sum of the rectangles with the exact integral. Try the left, middle and right rules.',
      idea: { title: 'Definite integral', text: 'The definite integral is the area under the graph from a to b — the limit of Riemann sums. The fundamental theorem links it to the antiderivative F: ∫f dx = F(b) − F(a).', formula: '∫ₐᵇ f(x) dx = lim Σ f(xᵢ)·Δx = F(b) − F(a)' },
      challenge: { q: 'Compute ∫₀^{b} {a}x dx.', hint: 'The antiderivative of ax is ax²/2.' },
      outro: 'The rectangles merge into a smooth area. The field gives you a crystal.'
    },
    complex: {
      title: 'The Plane of the Imaginary',
      story: [
        'Mathematicians once refused to believe in √−1. They called it “imaginary” — i.',
        'But i turned out to be a key: multiplying by i is simply a 90° rotation!'
      ],
      choice: { a: 'Multiplying complex numbers adds their angles', b: 'Multiplying complex numbers adds their moduli', ra: 'Exactly — angles add and moduli multiply.', rb: 'No — moduli multiply and angles add.' },
      sim: 'Drag z and w in the complex plane. Watch how z·w rotates and stretches. Press “× i” — what happens?',
      idea: { title: 'Complex numbers', text: 'A complex number z = a + bi is a point in the plane. In polar form z = r(cos φ + i sin φ). When multiplying, the moduli multiply and the arguments (angles) add.', formula: 'i² = −1,  z·w = r₁r₂ · (cos(φ₁+φ₂) + i sin(φ₁+φ₂))' },
      challenge: { q: 'What is the real part of ({a} + {b}i)({c} + {d}i)?', hint: 'Expand the brackets and remember that i² = −1.' },
      outro: 'The vectors spin in a dance. A crystal shines at the centre of the plane.'
    },
    matrix: {
      title: 'The Matrix Weaver',
      story: [
        'The Weaver holds a grid and with four numbers can rotate, stretch, shear or squash it.',
        'These four numbers are a 2×2 matrix. Its columns tell where the basis vectors î and ĵ go.'
      ],
      choice: { a: 'The determinant shows how many times the area changes', b: 'The determinant shows the rotation angle', ra: 'Exactly — det is the (signed) area factor.', rb: 'No — a rotation has det = 1; det measures area.' },
      sim: 'Move the sliders a, b, c, d or pick a ready transformation. Watch the yellow square — its area equals |det|. When does it become a segment?',
      idea: { title: 'Linear transformations', text: 'A 2×2 matrix maps the plane to itself. Its columns are the images of î and ĵ. The determinant is the factor by which area changes; it is negative for a flip and zero when the plane is squashed.', formula: 'det (a b; c d) = ad − bc' },
      challenge: { q: 'What is the determinant of the matrix with rows ({a}, {b}) and ({c}, {d})?', hint: 'det = ad − bc.' },
      outro: 'The grid returns to its place. The Weaver hands you a crystal.'
    },
    photoelectric: {
      title: 'Einstein’s Photons',
      story: [
        'Light falls on a metal and knocks out electrons. But scientists were puzzled: bright red light knocks out nothing, while weak ultraviolet does!',
        'Einstein explained: light comes in portions — photons. What matters is the energy of each photon, not how many there are.'
      ],
      choice: { a: 'Brighter light always knocks out electrons', b: 'The frequency (colour) of the light decides', ra: 'No — below the threshold frequency there is no effect at any brightness.', rb: 'Exactly — a photon’s energy is hf.' },
      sim: 'Change the wavelength, brightness and metal. When do electrons start to fly out? How does brightness change their number, and colour their speed?',
      idea: { title: 'Photoelectric effect', text: 'The energy of one photon is E = hf. An electron escapes if hf is larger than the work function A of the metal. The surplus becomes kinetic energy. Brightness only changes the number of photons.', formula: 'hf = A + Eₖ,  E[eV] = 1240 / λ[nm]' },
      challenge: { q: 'Light with λ = {l} nm falls on a metal with work function {W} eV. What is the kinetic energy of the ejected electrons (eV)?', hint: 'E = 1240/λ, then Eₖ = E − A.' },
      outro: 'Electrons fly out like sparks. Einstein hands you a crystal.'
    },
    qbox: {
      title: 'Schrödinger’s Box',
      story: [
        'A particle is locked in a box. Classically it could move with any energy. But quantum-mechanically — no!',
        'Its wave must fit exactly between the walls. So the energy can only be on steps.'
      ],
      choice: { a: 'A particle in a box can have any energy', b: 'The energy is quantised — only certain values', ra: 'No — only standing waves with a whole number of half-waves are possible.', rb: 'Exactly — Eₙ grows like n².' },
      sim: 'Change the quantum number n. See the standing wave ψ and the probability |ψ|². How many nodes are there? Click a level on the ladder on the right.',
      idea: { title: 'Particle in a well', text: 'The wave function must be zero at the walls, so a whole number of half-waves fits in the box. The energy is quantised and grows like n². |ψ|² gives the probability of finding the particle.', formula: 'Eₙ = n² · h² / (8mL²)' },
      challenge: { q: 'The ground level of a particle in a box is E₁ = {E1} eV. What is the energy of level n = {n} (eV)?', hint: 'Eₙ = n² · E₁.' },
      outro: 'The wave freezes into a beautiful standing shape. The box opens — the crystal is yours.'
    },
    uncertainty: {
      title: 'Heisenberg’s Fog',
      story: [
        'Try to catch a quantum particle: the more precisely you know where it is, the less you know how fast it moves.',
        'This is not a weakness of instruments — it is the nature of waves.'
      ],
      choice: { a: 'We can know x and p exactly at the same time', b: 'A narrower packet in x means a wider one in p', ra: 'No — Δx·Δp cannot be smaller than ħ/2.', rb: 'Exactly — this is the uncertainty principle.' },
      sim: 'Squeeze the wave packet (reduce Δx) and watch the momentum distribution widen. The product Δx·Δp stays constant.',
      idea: { title: 'Uncertainty principle', text: 'A narrow wave packet is made of many different waves (momenta) — just like a Fourier series. So the uncertainties in position and momentum cannot both be small.', formula: 'Δx · Δp ≥ ħ / 2' },
      challenge: { q: 'An electron is localised in a region Δx = {dx} nm. What is the minimum uncertainty of its speed (km/s)? (ħ = 1.055·10⁻³⁴ J·s, m = 9.11·10⁻³¹ kg)', hint: 'Δv = ħ / (2mΔx) ≈ 57.9 / Δx[nm] km/s.' },
      outro: 'The fog clears exactly as far as nature allows. A crystal glints in it.'
    },
    relativity: {
      title: 'The Light Clock',
      story: [
        'Two identical clocks: in each, light bounces between two mirrors. One stands still, the other flies.',
        'Light has the same speed for everyone. But in the flying clock it travels a longer, diagonal path...'
      ],
      choice: { a: 'The flying clock runs slow', b: 'Both clocks run the same', ra: 'Exactly — moving time slows down (by γ).', rb: 'No — at the same speed of light a longer path means slower ticks.' },
      sim: 'Change the speed v/c and compare the ticks of the two clocks. What happens close to the speed of light?',
      idea: { title: 'Time dilation', text: 'The speed of light is the same for all observers. So a moving clock ticks slower by the Lorentz factor γ. At everyday speeds γ ≈ 1 and the effect is unnoticeable.', formula: 'Δt = γΔt₀,  γ = 1 / √(1 − v²/c²)' },
      challenge: { q: 'A spaceship flies at {v}c. On board {t0} s pass. How much time passes for an observer on Earth (s)?', hint: 'γ = 1 / √(1 − v²/c²), then Δt = γΔt₀.' },
      outro: 'The two clocks meet again — the flying one is younger. Einstein winks at you with a crystal.'
    }
  },
  sims: {
    derivative: { title: 'Derivative: from secant to tangent', hint: 'Drag the point, shrink Δx.', shrink: 'Shrink Δx', showD: 'Show f′(x)', note: 'As Δx → 0 the secant becomes the tangent.' },
    integral: { title: 'Riemann sum and integral', hint: 'Drag a and b, increase n.', left: 'Left', mid: 'Middle', right: 'Right', error: 'Error', note: 'As n → ∞ the sum tends to the integral.' },
    complex: { title: 'Complex plane', hint: 'Drag z and w.', timesI: 'w = i (rotate 90°)', minusOne: 'w = −1 (180°)', unit: 'w = unit (45°)', note: 'Multiplication is rotation + stretching.' },
    matrix: { title: 'A 2×2 matrix as a transformation', hint: 'Move a, b, c, d.', identity: 'Identity', rotate: 'Rotate 90°', shear: 'Shear', scale: 'Scale', reflect: 'Reflect', project: 'Squash', pos: 'Orientation is preserved.', neg: 'Negative determinant — the plane is “flipped”.', zero: 'det = 0 — the plane is squashed onto a line.' },
    photo: { stop: 'Stopping voltage', stopNote: 'At U ≥ {u} V the current stops.', title: 'Photoelectric effect', hint: 'Change λ, brightness and metal.', intensity: 'Brightness', yes: 'Electrons fly out!', no: 'No photoelectric effect', note: 'Brightness changes the number, λ the energy of the electrons.', metals: { cs: 'Caesium', na: 'Sodium', zn: 'Zinc', pt: 'Platinum' } },
    qbox: { title: 'Particle in a box', hint: 'Change n.', all: 'All levels', nodes: 'Nodes', note: 'The walls “catch” only standing waves.' },
    uncert: { title: 'Heisenberg uncertainty', hint: 'Squeeze or widen the packet.', position: 'Position', momentum: 'Momentum', note: 'In units ħ = 1: Δx·Δp = 1/2 for a Gaussian packet.' },
    relativity: { title: 'Light clock', hint: 'Change the speed.', rest: 'At rest', ticks: 'ticks', again: 'Restart', note: 'The light path in the flying clock is longer.' }
  }
}
