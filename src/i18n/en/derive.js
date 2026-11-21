// "How we get to the formula": step-by-step derivations. t = explanation, f = formula (plain notation, see texify.js).
export default {
  led: [
    { t: 'The battery gives U. Around the loop the voltage is shared: part across the resistor, part across the LED.', f: 'U = U_R + U_LED' },
    { t: 'Ohm\'s law holds for the resistor.', f: 'U_R = I · R' },
    { t: 'Substitute and solve for R.', f: 'I · R = U − U_LED' },
    { t: 'Divide by I.', f: 'R = (U − U_LED) / I' }
  ],
  divider: [
    { t: 'The two resistors are one after the other, so the total resistance is their sum.', f: 'R = R₁ + R₂' },
    { t: 'The current is the same through both resistors.', f: 'I = U / (R₁ + R₂)' },
    { t: 'The voltage across R₂ follows Ohm\'s law.', f: 'U₂ = I · R₂' },
    { t: 'Substitute I.', f: 'U₂ = U · R₂ / (R₁ + R₂)' }
  ],
  twos: [
    { t: 'A number plus its flipped version (every bit changed) gives only ones.', f: 'x + ¬x = 1111' },
    { t: 'One more 1 gives 10000, and in 4 bits the fifth bit does not fit.', f: 'x + ¬x + 1 = 10000 → 0000' },
    { t: 'So x plus (¬x + 1) is zero.', f: 'x + (¬x + 1) = 0' },
    { t: 'The number that gives 0 when added to x is −x.', f: '−x = ¬x + 1' }
  ],
  garden: [
    { t: 'A square with side a + b has area equal to side times side.', f: 'S = (a + b) · (a + b)' },
    { t: 'Expand: every term of the first bracket times every term of the second.', f: 'S = a·a + a·b + b·a + b·b' },
    { t: 'a·b and b·a are the same (two equal rectangles).', f: 'S = a² + ab + ab + b²' },
    { t: 'Add the two rectangles.', f: '(a + b)² = a² + 2ab + b²' }
  ],
  stairs: [
    { t: 'Write the sum twice: once forwards and once backwards.', f: 'Sₙ = a₁ + a₂ + … + aₙ' },
    { t: 'Every pair (first with last, second with second to last…) has the same sum.', f: 'a₁ + aₙ = a₂ + aₙ₋₁ = …' },
    { t: 'There are n pairs, so the double sum is n times a₁ + aₙ.', f: '2Sₙ = n(a₁ + aₙ)' },
    { t: 'Divide by 2.', f: 'Sₙ = n(a₁ + aₙ) / 2' }
  ],
  fields: [
    { t: 'A parallelogram becomes a rectangle: cut a triangle off one side and move it to the other.', f: 'S(parallelogram) = S(rectangle)' },
    { t: 'The rectangle has sides b and h.', f: 'S = b · h' },
    { t: 'Two equal triangles make a parallelogram with the same base and height.', f: '2 · S(triangle) = b · h' },
    { t: 'So the triangle is half of it.', f: 'S = b · h / 2' }
  ],
  pizza: [
    { t: 'Cut the circle into many thin slices and line them up tip to tail.', f: 'n → many' },
    { t: 'It becomes almost a rectangle: the long side is half the circumference, the short side is the radius.', f: 'length = C / 2 = π · r' },
    { t: 'The area of a rectangle is length times width.', f: 'S = π · r · r' },
    { t: 'The thinner the slices, the more exact it is.', f: 'S = π · r²' }
  ],
  pythagoras: [
    { t: 'Place 4 equal right triangles inside a square with side a + b. A square with side c is left in the middle.', f: '(a + b)² = 4 · ab / 2 + c²' },
    { t: 'Expand the left side.', f: 'a² + 2ab + b² = 2ab + c²' },
    { t: 'Remove 2ab from both sides.', f: 'a² + b² = c²' }
  ],
  galileo: [
    { t: 'In free fall the speed grows evenly: by g every second.', f: 'v = g · t' },
    { t: 'The average speed over time t is halfway between 0 and g·t.', f: 'v(avg) = (0 + g·t) / 2' },
    { t: 'Distance is average speed times time.', f: 'h = v(avg) · t = g·t / 2 · t' },
    { t: 'Tidy up.', f: 'h = g·t² / 2' }
  ],
  kinematics: [
    { t: 'Acceleration is the change in velocity per unit of time.', f: 'a = (v − v₀) / t' },
    { t: 'Solve for v.', f: 'v = v₀ + at' },
    { t: 'With steady acceleration the average velocity is halfway between v₀ and v.', f: 'v(avg) = (v₀ + v) / 2 = v₀ + at/2' },
    { t: 'Distance is average velocity times time, plus the starting position.', f: 'x = x₀ + v₀t + at²/2' }
  ],
  incline: [
    { t: 'Split the weight mg into two parts: along the slope and perpendicular to it.', f: 'm·g → m·g·sin α  and  m·g·cos α' },
    { t: 'The perpendicular part is balanced by the surface. Only the part along the slope is left.', f: 'F = m · g · sin α' },
    { t: 'Newton\'s second law: F = m·a.', f: 'm · a = m · g · sin α' },
    { t: 'The mass cancels: all bodies slide down the same way (without friction).', f: 'a = g · sin α' }
  ],
  archimedes: [
    { t: 'Water presses on the top and the bottom of a submerged body with different pressure. The bottom is deeper.', f: 'p = ρ · g · h' },
    { t: 'For a cube with base S and height a the difference of the forces is:', f: 'F = ρ · g · (h + a) · S − ρ · g · h · S' },
    { t: 'Simplify: ρ·g times the volume of the cube is left.', f: 'F = ρ · g · a · S = ρ · g · V' },
    { t: 'That is the weight of the displaced water.', f: 'Fₐ = ρ · g · V' }
  ],
  coaster: [
    { t: 'Gravity does work when the car goes down by a height Δh.', f: 'A = m · g · Δh' },
    { t: 'This work turns into kinetic energy (without friction).', f: 'm · g · Δh = mv²/2 − mv₀²/2' },
    { t: 'Move everything for one point to one side and for the other point to the other side.', f: 'mgh₁ + mv₁²/2 = mgh₂ + mv₂²/2' },
    { t: 'The sum is the same everywhere along the track.', f: 'mgh + mv²/2 = const' }
  ],
  pendulum: [
    { t: 'At an angle θ the force pulling the pendulum back is the part of the weight along the arc.', f: 'F = −m · g · sin θ' },
    { t: 'For small angles sin θ ≈ θ, and the arc is s = L · θ.', f: 'F ≈ −m · g · s / L' },
    { t: 'It works like a spring with k = m·g / L. A spring oscillates with period 2π√(m / k).', f: 'T = 2π√(m / k)' },
    { t: 'Substitute k. The mass cancels.', f: 'T = 2π√(L / g)' }
  ],
  circular: [
    { t: 'In one turn the body travels the circumference.', f: 'T = 2πr / v' },
    { t: 'The direction of the velocity turns by 2π in the same time. The vector v traces a "circle" of radius v.', f: 'Δv per turn = 2πv' },
    { t: 'Acceleration is the change in velocity over the time of one turn.', f: 'a = 2πv / T' },
    { t: 'Substitute T.', f: 'a = v² / r' }
  ],
  cannon: [
    { t: 'Split the velocity into a horizontal and a vertical part.', f: 'vₓ = v cos α,  v_y = v sin α' },
    { t: 'Vertically the shell rises and falls. Time of flight:', f: 't = 2v sin α / g' },
    { t: 'Horizontally it flies at a steady speed.', f: 'R = vₓ · t = v cos α · 2v sin α / g' },
    { t: 'Use 2 sin α cos α = sin 2α.', f: 'R = v² · sin 2α / g' }
  ],
  lake: [
    { t: 'For every circle the ratio of circumference to diameter is the same number.', f: 'C / d = const' },
    { t: 'That number is called π. Archimedes trapped it between 3.1408 and 3.1429.', f: 'π ≈ 3.14159' },
    { t: 'So the circumference is π times the diameter.', f: 'C = π · d = 2π · r' }
  ],
  ohm: [
    { t: 'Experiments show: for the same wire the current grows in proportion to the voltage.', f: 'I ~ U' },
    { t: 'The coefficient says how easily current flows. Its inverse is the resistance R.', f: 'I = U · (1 / R)' },
    { t: 'Write it three ways, handy for problems.', f: 'I = U / R,  U = I · R,  R = U / I' }
  ]
}
