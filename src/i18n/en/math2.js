// Trigonometry, vectors, coordinates, functions, matrices. The characters { } @ $ ∣ are special.
export default {
  chapters: {
    unitcircle: {
      title: 'The Clock of Sine',
      story: [
        'In the middle of the square stands a huge round clock with a radius of exactly 1. A glowing point travels around its rim.',
        'Its shadow on the horizontal is the cosine, on the vertical — the sine. The keeper says: “Every angle in the world lives here.”'
      ],
      choice: { a: 'sin and cos can be bigger than 1', b: 'sin and cos are always between −1 and 1', ra: 'No — the point is on a circle of radius 1, its projections cannot exceed it.', rb: 'Exactly — they are the coordinates of a point on the unit circle.' },
      sim: 'Drag the point around the circle or start the rotation. Watch sine and cosine draw waves on the right. When does tan α not exist?',
      idea: { title: 'The unit circle', text: 'For an angle α, the point on the unit circle has coordinates (cos α; sin α). That is why sin²α + cos²α = 1. The tangent is read on the tangent line x = 1, the cotangent on y = 1. A full turn is 360° = 2π radians.', formula: 'sin²α + cos²α = 1,  tan α = sin α / cos α,  cot α = cos α / sin α' },
      challenge: { q: 'What is {fn} {a}°? (3 decimals)', hint: 'Find the reference angle in quadrant I and the sign in the right quadrant.' },
      outro: 'The clock strikes twelve. A crystal drops from its face.'
    },
    vecops: {
      title: 'The Workshop of Arrows',
      story: [
        'The Arrow Maker can add, subtract and stretch arrows — and even “multiply” them in two different ways!',
        'The dot product tells how much one arrow “looks” in the direction of the other. The cross product tells how much area they enclose.'
      ],
      choice: { a: 'If a·b = 0, the vectors are perpendicular', b: 'If a·b = 0, one of the vectors is zero', ra: 'Exactly — cos 90° = 0.', rb: 'Not necessarily — perpendicular non-zero vectors also give 0.' },
      sim: 'Drag the tips of a and b. Switch between sum, difference, scaling, dot product (projection) and the area of the parallelogram.',
      idea: { title: 'Operations on vectors', text: 'Vectors add by the parallelogram rule. The dot product a·b = a₁b₁ + a₂b₂ = ∣a∣∣b∣ cos φ gives the angle between them. The number ∣a₁b₂ − a₂b₁∣ is the area of the parallelogram they span.', formula: 'a·b = a₁b₁ + a₂b₂ = ∣a∣·∣b∣·cos φ' },
      challenge: { q: 'Given a({a1}; {a2}) and b({b1}; {b2}), what is the dot product a·b?', hint: 'a·b = a₁b₁ + a₂b₂.' },
      outro: 'The arrows line up into a star. A crystal shines at its centre.'
    },
    polar: {
      title: 'The Lighthouse Radar',
      story: [
        'The lighthouse keeper never says “3 to the right and 4 up”. He says “5 miles away, at a bearing of 53°”.',
        'That is another way to describe a point — with a distance and an angle. With it you can draw roses, hearts and spirals!'
      ],
      choice: { a: 'Every point has both Cartesian and polar coordinates', b: 'Polar coordinates are only for circles', ra: 'Exactly — both systems describe the same plane.', rb: 'No — they can describe any point and many beautiful curves.' },
      sim: 'Drag the point and compare (x; y) with [r; θ]. Then choose “Curves” and watch the ray draw a cardioid, a rose or a spiral.',
      idea: { title: 'Coordinate systems', text: 'In the Cartesian system a point is given by (x; y), in the polar system by its distance r from the origin and the angle θ. Converting uses trigonometry. Some curves are much simpler in polar form: r = cos 3θ is a three-petal rose.', formula: 'x = r cos θ,  y = r sin θ,  r = √(x² + y²)' },
      challenge: { q: 'A point has Cartesian coordinates ({x}; {y}). What is its polar radius r?', hint: 'r = √(x² + y²) — a Pythagorean triple!' },
      outro: 'The radar picks up a crystal right in the middle of the rose.'
    },
    transform: {
      title: 'The Mirrors of Graphs',
      story: [
        'In the hall of magic mirrors the same parabola looks different: shifted, stretched, flipped.',
        'Each mirror does just one thing. Four numbers — a, b, c, d — tell which mirror does what.'
      ],
      choice: { a: 'f(x − 2) moves the graph to the right', b: 'f(x − 2) moves the graph to the left', ra: 'Exactly — the new graph reaches the old values 2 units later.', rb: 'It is the other way — the minus moves it right.' },
      sim: 'Choose a basic function and move the sliders a, b, c, d. Watch the green key point. Which parameters act vertically and which horizontally?',
      idea: { title: 'Transforming graphs', text: 'y = a·f(b(x − c)) + d: c moves right, d moves up, a stretches vertically (and flips when a < 0), b squeezes horizontally (and reflects when b < 0). Changes “inside” the brackets act horizontally and “the opposite way”.', formula: 'y = a · f(b · (x − c)) + d' },
      challenge: { q: 'The parabola y = x² is moved so that its vertex is at the point ({c}; {d}). What is the value of the new function at x = {x}?', hint: 'y = (x − c)² + d.' },
      outro: 'The mirrors settle down. One of them reflects a crystal.'
    },
    explog: {
      title: 'Growth and the Logarithm',
      story: [
        'A bacterium splits in two every hour. After 10 hours there are over a thousand, after 20 — over a million!',
        'The exponential answers “how many will there be?”. The logarithm answers the opposite question: “when will there be that many?”'
      ],
      choice: { a: 'The logarithm is the inverse of the exponential', b: 'The logarithm is an exponential with a smaller base', ra: 'Exactly — their graphs are mirror images in y = x.', rb: 'No — the logarithm answers the opposite question.' },
      sim: 'Change the base a. Drag the blue point along the exponential and watch its mirror point on the logarithm. What happens with a base below 1?',
      idea: { title: 'Exponential and logarithm', text: 'aˣ = y exactly when logₐ y = x. The two functions are inverses and their graphs are mirror images in the line y = x. For a > 1 the exponential grows, for 0 < a < 1 it shrinks. All exponentials pass through (0; 1), all logarithms through (1; 0).', formula: 'aˣ = y  ⇔  logₐ y = x' },
      challenge: { q: 'What is the logarithm to base {b} of {N}?', hint: 'To what power must you raise the base to get the number?' },
      outro: 'The bacteria calm down. The logarithm hands you a crystal.'
    },
    analysis: {
      title: 'The Ridges of a Function',
      story: [
        'A mountain path is the graph of a function. Where is the highest peak? Where is the lowest valley?',
        'The derivative is your compass: positive — you climb, negative — you descend, zero — you stand on a peak or in a valley.'
      ],
      choice: { a: 'At an extremum the derivative is zero', b: 'At an extremum the function is zero', ra: 'Exactly — the tangent there is horizontal.', rb: 'No — a zero of the function is where it crosses the x-axis.' },
      sim: 'Move the coefficients a, b, c, d. Green means increasing, red decreasing. Watch the maximum, minimum, inflection point and the sign table.',
      idea: { title: 'Studying a function', text: 'Where f′ > 0 the function increases; where f′ < 0 it decreases. Where f′ = 0 and changes sign there is a local extremum. Where f″ changes sign the graph changes its concavity — an inflection point.', formula: 'f′(x₀) = 0 and f′ changes sign  ⇒  extremum' },
      challenge: { q: 'f(x) = x³ − {k}x. At which positive x does the function have a local minimum?', hint: 'Solve f′(x) = 3x² − k = 0.' },
      outro: 'You reach the highest ridge. From there you can see a crystal.'
    },
    taylor: {
      title: 'The Polynomial Impostor',
      story: [
        'A calculator does not know what sine is. It only knows how to add and multiply. So how does it compute sin 1?',
        'The secret: any smooth function can be “impersonated” by a polynomial. The more terms, the better the impression.'
      ],
      choice: { a: 'With more terms the approximation is good over a wider range', b: 'The number of terms does not affect accuracy', ra: 'Exactly — the green zone grows with n.', rb: 'It does — each new term corrects the error.' },
      sim: 'Choose a function and increase the degree n. The green zone shows where the error is below 0.05. Try ln(1 + x) — why does it not help outside −1 < x < 1?',
      idea: { title: 'Taylor series', text: 'Near x = 0 a function is approximated by a polynomial whose coefficients are its derivatives at 0 divided by factorials. That is how calculators compute sin, cos, eˣ and ln.', formula: 'eˣ = 1 + x + x²/2! + x³/3! + …,  sin x = x − x³/3! + x⁵/5! − …' },
      challenge: { q: 'Approximate e^{x} with the first three terms of the series: 1 + x + x²/2. (3 decimals)', hint: 'Substitute x into 1 + x + x²/2.' },
      outro: 'The polynomial imitates the curve perfectly. Your reward — a crystal.'
    },
    eigen: {
      title: 'The Directions That Do Not Turn',
      story: [
        'When a matrix rotates and stretches the plane, almost every arrow changes its direction.',
        'But there are special directions that only stretch or shrink — the eigenvectors. They are the “skeleton” of the transformation.'
      ],
      choice: { a: 'An eigenvector keeps its direction', b: 'An eigenvector keeps its length', ra: 'Exactly — A·v = λ·v, only the length changes λ times.', rb: 'No — the length changes λ times, the direction stays.' },
      sim: 'Turn the blue vector v (or press “Search”) and watch when A·v lines up with v. Try the rotation — why are there no real eigen-directions?',
      idea: { title: 'Eigenvectors and eigenvalues', text: 'If A·v = λ·v, then v is an eigenvector and λ an eigenvalue. They are the roots of the characteristic equation λ² − (a + d)λ + (ad − bc) = 0. They are used everywhere — from Google ranking pages to studying how bridges vibrate.', formula: 'A·v = λ·v,  det(A − λI) = 0' },
      challenge: { q: 'What is the larger eigenvalue of the matrix with rows ({a}, {b}) and ({b}, {a})?', hint: 'For a symmetric matrix (a b; b a): λ = a ± b.' },
      outro: 'The arrows freeze along their own directions. A crystal shines between them.'
    }
  },
  sims: {
    unitcircle: { title: 'The unit circle', hint: 'Drag the point or start the rotation.', tg: 'tan', cotg: 'cot', sin: 'sin', cos: 'cos', snap: 'Standard angles (15°)', showTan: 'tan and cot', spin: 'Rotate' },
    vecops: { title: 'Operations on vectors', hint: 'Drag the tips of the vectors.', sum: 'Sum', diff: 'Difference', scalar: 'Scaling', dot: 'Dot product', cross: 'Area', proj: 'projection', note: { sum: 'Parallelogram rule: b is attached to the tip of a.', diff: 'a − b is the vector from the tip of b to the tip of a.', scalar: 'For k < 0 the direction flips.', dot: 'a·b > 0 — acute angle, a·b = 0 — right, a·b < 0 — obtuse.', cross: 'The area is 0 when the vectors are collinear.' } },
    polar: { title: 'Cartesian and polar coordinates', hint: 'Drag the point or pick a curve.', point: 'Point', curves: 'Curves', cart: 'Cartesian', polar: 'Polar', both: 'Both', notePoint: 'The same point — two ways to describe it.', noteCurves: 'The ray turns and for each angle θ measures out r(θ).', c: { circle: 'Circle', cardioid: 'Cardioid', rose3: 'Rose (3)', rose4: 'Rose (4)', spiral: 'Spiral', lemniscate: 'Lemniscate' } },
    gtrans: { title: 'Transforming graphs', hint: 'Move a, b, c, d.', a: 'Vertical', b: 'Horizontal', c: 'Right', d: 'Up', note: 'Dashed — the basic function; yellow — the transformed one.' },
    explog: { title: 'Exponential and logarithm', hint: 'Change the base and drag the point.', base: 'Base', showLog: 'Show the logarithm', grow: 'a > 1: the function grows', decay: '0 < a < 1: the function decreases', note: 'Mirroring in y = x turns the exponential into the logarithm.' },
    fanal: { title: 'Studying a function', hint: 'Move the coefficients.', max: 'max', min: 'min', infl: 'inflection', zero: 'zero', concavity: 'Concavity' },
    taylor: { title: 'Taylor series', hint: 'Increase the degree n.', degree: 'Degree', note: 'Green zone: the error is below 0.05.' },
    eigen: { title: 'Eigenvectors', hint: 'Turn the vector v.', found: 'Eigenvector! λ ≈ {l}', complex: 'none real', sym: 'Symmetric', stretch: 'Stretch', shear: 'Shear', rotate: 'Rotation', spin: 'Search' }
  },
  curious: {
    unitcircle: 'The word “sine” comes from a mistranslation! Indian mathematicians said “jiva” (bowstring), the Arabs wrote it without vowels, and European translators read it as “jaib” — “bosom”, in Latin sinus.',
    vecops: 'The dot product is everywhere in video games: it works out how brightly each surface is lit — from the angle between the surface and the ray of light.',
    polar: 'Bees tell other bees where flowers are with a “dance”: the angle relative to the Sun and how long the dance lasts — those are polar coordinates!',
    transform: 'When you move and stretch a photo on your phone, the app applies exactly these transformations — shifting, stretching and reflecting — to every pixel.',
    explog: 'A chess legend: the inventor asked for 1 grain on the first square, 2 on the second, 4 on the third… On the 64th square there would be more grains than all the wheat grown on Earth for centuries!',
    analysis: 'Bees build hexagonal cells because that way they get the most space with the least wax. Finding such “best” solutions is exactly an extremum problem.',
    taylor: 'When you press “sin” on a calculator, it does not look it up in a table — it adds up a few terms of a series very similar to Taylor’s. Brook Taylor published the idea in 1715.',
    eigen: 'The first version of Google’s search engine ranked pages using an eigenvector of a giant matrix with billions of rows — the PageRank algorithm.'
  }
}
