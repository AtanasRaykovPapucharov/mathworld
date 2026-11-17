// Fractals and chaos. The characters { } @ $ | are special in vue-i18n.
export default {
  chapters: {
    fractaltree: {
      title: 'The Tree That Grows from a Rule',
      story: [
        'In the Geometric Forest every tree has grown from a single rule: “Split the branch into two shorter ones.”',
        'The Fog claims such a complex tree needs thousands of instructions. Forest warden Frak just smiles.'
      ],
      choice: {
        a: 'Every branch has to be drawn separately',
        b: 'One rule, repeated again and again',
        ra: 'That would take forever! Frak shows you how one rule does all the work.',
        rb: '“Exactly! Every branch is a small copy of the whole tree. That is a fractal.”'
      },
      sim: 'Add levels and change the angle. Watch a whole crown grow from one rule. Turn on the wind!',
      idea: {
        title: 'Self-similarity',
        text: 'A fractal is a shape whose parts look like the whole. Every branch of this tree is a smaller copy of the tree. With n levels there are 1 + 2 + 4 + … = 2ⁿ − 1 branches.',
        formula: '1 + 2 + 4 + … + 2ⁿ⁻¹ = 2ⁿ − 1'
      },
      challenge: {
        q: 'A fractal tree has {n} levels: the trunk is one level, and on each next level every branch splits in 2. How many branches are there in total (including the trunk)?',
        hint: 'Add 1 + 2 + 4 + … — or compute 2 to the power of the number of levels and subtract 1.'
      },
      outro: 'The forest grows by itself once it knows the rule. Frak hands you a crystal with branching veins.'
    },
    chaosgame: {
      title: 'The Chaos Game',
      story: [
        'Three lanterns stand at the corners of a meadow. Firefly Seri flies towards a random lantern but stops halfway — and leaves a glowing dot.',
        'The Fog says random moves can only make a mess. Let us see what thousands of fireflies will draw.'
      ],
      choice: {
        a: 'It will be a messy cloud',
        b: 'Some shape will appear',
        ra: 'Sounds logical, but… run the game and watch!',
        rb: '“Exactly! Randomness that follows a rule draws the Sierpiński triangle.”'
      },
      sim: 'Run the game or add points one by one. Try 4, 5 and 6 corners and different distances.',
      idea: {
        title: 'The Sierpiński triangle',
        text: 'Cut the middle triangle out of a triangle — 3 smaller ones remain. Do the same with each of them — forever. The chaos game reaches the same shape by a random path.',
        formula: 'after n steps: 3ⁿ triangles'
      },
      challenge: {
        q: 'At each step every triangle is replaced by 3 smaller ones. How many triangles are there after {n} steps?',
        hint: 'At each step the number is multiplied by 3.'
      },
      outro: 'The fireflies arrange the meadow into an endless triangle. You get a crystal with a glowing pattern.'
    },
    koch: {
      title: 'The Koch Snowflake',
      story: [
        'The Koch snowflake has a strange secret: it takes up little space, but its edge is infinitely long.',
        'The Fog does not believe it: “How can something small have an infinite perimeter?” Let us build the snowflake step by step.'
      ],
      choice: {
        a: 'The perimeter will grow up to some number',
        b: 'The perimeter will grow forever',
        ra: 'The area does stop growing — but the perimeter does not! Look at the numbers.',
        rb: '“Exactly! At each step the perimeter is multiplied by 4/3 — and so on without end.”'
      },
      sim: 'Add steps. Compare how the perimeter grows and how the area grows.',
      idea: {
        title: 'Infinite perimeter, finite area',
        text: 'Each segment is replaced by 4 segments, each 1/3 as long. So the perimeter is multiplied by 4/3 at every step and grows forever, while the area approaches 1.6 times the area of the starting triangle.',
        formula: 'Pₙ = P₀ · (4/3)ⁿ'
      },
      challenge: {
        q: 'The Koch snowflake starts from an equilateral triangle with side {a} cm. What is its perimeter after {n} steps (in cm)?',
        hint: 'The starting perimeter is 3 · a. Multiply it by 4/3 at each step.'
      },
      outro: 'The snowflake never melts — it is infinite. You get a crystal with jagged edges.'
    },
    logistic: {
      title: 'Rabbits and Chaos',
      story: [
        'How many rabbits will there be next year? If there are few, they will multiply. If there are many, there will not be enough food.',
        'Biologist Robert describes this with one simple rule. The Fog claims a simple rule gives simple answers. Does it?'
      ],
      choice: {
        a: 'A simple rule gives simple answers',
        b: 'A simple rule can give chaos',
        ra: 'For small r — yes. But turn r above 3.57 and look!',
        rb: '“Exactly! The same equation gives calm, alternation and complete chaos — only r changes.”'
      },
      sim: 'Move r. Watch the sequence on the left and the diagram on the right. Turn on the “twin” — two starts 0.001 apart.',
      idea: {
        title: 'Period doubling and chaos',
        text: 'For r < 3 the number of rabbits settles down. Above 3 it starts alternating between 2 values, then 4, 8… Above 3.57 chaos sets in: the tiniest difference at the start leads to a completely different future.',
        formula: 'xₙ₊₁ = r · xₙ · (1 − xₙ)'
      },
      challenge: {
        q: 'For the logistic rule xₙ₊₁ = r · xₙ · (1 − xₙ), if r = {r} and x₀ = {x}, what is x₁?',
        hint: 'Multiply r by x₀ and by (1 − x₀).'
      },
      outro: 'Robert now knows nature can be unpredictable. He hands you a crystal that trembles.'
    },
    doublependulum: {
      title: 'The Double Pendulum',
      story: [
        'One pendulum is predictable — it swings back and forth. But hang a second pendulum under the first and the wild dance begins.',
        'The Fog says: “If we release two pendulums almost the same way, they will move almost the same way.” Let us check.'
      ],
      choice: {
        a: 'They will move almost the same forever',
        b: 'They will soon go their separate ways',
        ra: 'At first — yes. But the small difference grows and grows…',
        rb: '“Exactly! This is chaos: a small difference at the start doubles again and again.”'
      },
      sim: 'Release two pendulums that differ by thousandths of a degree. When do their paths split?',
      idea: {
        title: 'Sensitivity to the start',
        text: 'In chaotic systems a small difference grows exponentially — roughly doubling over equal stretches of time. That is why even perfectly exact laws do not allow long forecasts.',
        formula: 'error(t) ≈ error₀ · 2^(t / T)'
      },
      challenge: {
        q: 'The difference between two pendulums doubles every second. At first it is 1 mm. After how many seconds will it first be at least {big} mm?',
        hint: 'Find the smallest n for which 2ⁿ is at least that number.'
      },
      outro: 'The pendulums dance, each in its own way. You get a crystal that never swings the same way twice.'
    },
    mandelbrot: {
      title: 'The Mandelbrot Set',
      story: [
        'Take a complex number c. Start from 0 and repeat again and again: square it and add c. Will the number run off to infinity?',
        'The points c for which it does not run away draw the most famous fractal. The Fog says it is boring up close. Zoom in and see!'
      ],
      choice: {
        a: 'Up close it will be smooth and boring',
        b: 'Up close there will be more and more shapes',
        ra: 'Zoom in a million times — and you will still see new spirals and mini copies.',
        rb: '“Exactly! However far you zoom, the complexity never ends.”'
      },
      sim: 'Click to zoom in (right click — zoom out). Try “Seahorse”, then the Julia mode.',
      idea: {
        title: 'Endless complexity from z² + c',
        text: 'A point c is in the set if the sequence z → z² + c, started from 0, stays bounded. Its boundary is infinitely complex, and every c in it gives a connected Julia set.',
        formula: 'zₙ₊₁ = zₙ² + c,  z₀ = 0'
      },
      challenge: {
        q: 'Start from z₀ = 0 and apply zₙ₊₁ = zₙ² + c with c = {c}. What is z₂?',
        hint: 'z₁ = c. Then z₂ = z₁² + c.'
      },
      outro: 'You have peeked into infinity. You get a crystal with an even smaller crystal inside.'
    },
    lorenz: {
      title: 'Lorenz’s Butterfly',
      story: [
        'In 1961 meteorologist Edward Lorenz re-ran a weather calculation but rounded one number to three decimal places. The forecast came out completely different!',
        'The Fog says the computer made a mistake. Lorenz realised it was something much deeper.'
      ],
      choice: {
        a: 'The computer made a mistake',
        b: 'Weather is sensitive to the tiniest differences',
        ra: 'The computer calculated correctly! The problem is in the weather itself.',
        rb: '“Exactly! That is why we ask: can the flap of a butterfly’s wings set off a tornado?”'
      },
      sim: 'Release the two points 0.00001 apart. When do they split? Lower ρ below 24 — what happens?',
      idea: {
        title: 'A strange attractor and the butterfly effect',
        text: 'Solutions of the Lorenz equations never repeat, yet they stay on a butterfly-shaped figure — a strange attractor. Two almost identical starts quickly drift apart — that is why weather forecasts are reliable for only a few days.',
        formula: 'x′ = σ(y − x),  y′ = x(ρ − z) − y,  z′ = xy − βz'
      },
      challenge: {
        q: 'The error in a weather forecast doubles every {d} days. Today it is 1°. After how many days will it be {t}°?',
        hint: 'How many times must 1 double to reach that number? Multiply by the days per doubling.'
      },
      outro: 'The butterfly flaps its wings, and now you know why it matters. You get a crystal shaped like its wings.'
    }
  },
  sims: {
    ftree: { title: 'Fractal tree', hint: 'Add levels and change the angle.', level: 'Levels: {n}', branches: 'Branches', tips: 'Tips', depth: 'Levels', angle: 'Angle', ratio: 'Shrink', wind: 'Wind' },
    chaosgame: { title: 'The chaos game', hint: 'Click for a starting point and run the game.', points: '{n} points', play: 'Run', pause: 'Pause', clear: 'Clear', vertices: 'Corners', ratio: 'Fraction of the way', golden: 'Golden snowflake' },
    koch: { title: 'The Koch snowflake', hint: 'Add steps.', segments: 'Segments', perimeter: 'Perimeter', area: 'Area', dim: 'Fractal dimension', step: 'Step' },
    logistic: { title: 'Logistic rule', hint: 'Move r or click the diagram.', series: 'The sequence xₙ', bif: 'Bifurcation diagram (click for r)', regime: 'Behaviour', period: 'period {p}', chaos: 'chaos', twin: 'Twin (+0.001)' },
    dpend: { title: 'Double pendulum', hint: 'Release both pendulums and wait.', gap: 'gap', start: 'Release', pause: 'Pause', again: 'Restart', trails: 'Trails', diff: 'Difference at start', start1: 'Starting angle' },
    mandel: { title: 'Mandelbrot and Julia', hint: 'Click — zoom in, right click — zoom out.', mset: 'Mandelbrot', julia: 'Julia', inside: 'in the set', outside: 'outside the set', out: 'Zoom out', home: 'Whole set', iter: 'Iterations', p: { seahorse: 'Seahorse', spiral: 'Spiral', mini: 'Mini Mandelbrot' } },
    lorenz: { title: 'The Lorenz attractor', hint: 'Run it and compare the two paths.', gap: 'gap', start: 'Run', pause: 'Pause', again: 'Restart', view: 'Viewpoint', rest: 'rest', calm: 'calm', chaos: 'chaos' }
  },
  essence: {
    fractaltree: 'One simple rule, repeated many times, creates a complex shape — every branch is a copy of the whole.',
    chaosgame: 'Randomness can draw order: random jumps towards the corners produce the Sierpiński triangle.',
    koch: 'A fractal can have an infinite boundary around a finite area — the perimeter grows like (4/3)ⁿ.',
    logistic: 'One simple equation gives calm, periods and chaos — it all depends on r.',
    doublependulum: 'In chaos a small difference at the start grows exponentially — so long forecasts are impossible.',
    mandelbrot: 'The rule z → z² + c gives birth to an infinitely complex boundary — however far you zoom.',
    lorenz: 'The butterfly effect: in a chaotic system a tiny difference leads to a completely different future.'
  },
  curious: {
    fractaltree: 'Romanesco broccoli, ferns and blood vessels are fractals of nature.',
    chaosgame: 'Wacław Sierpiński described his triangle in 1915 — the chaos game was invented only in 1988.',
    koch: 'How long is the coastline of Britain? The shorter your ruler, the longer it comes out — just like the Koch snowflake.',
    logistic: 'Feigenbaum’s number 4.669… appears in every system that goes to chaos by period doubling.',
    doublependulum: 'Bulgarian scientist Academician Stoycho Panchev wrote the book “Chaos Theory” and studied chaos in weather and climate.',
    mandelbrot: 'Benoit Mandelbrot coined the word “fractal” in 1975 from the Latin fractus — “broken”.',
    lorenz: 'Lorenz’s 1972 talk was titled “Does the flap of a butterfly’s wings in Brazil set off a tornado in Texas?”.'
  },
  missions: {
    'ft-deep': 'Make a tree with at least 10 levels',
    'ft-90': 'Set the angle to 90° — an H-tree',
    'ft-wind': 'Turn on the wind',
    'cg-1000': 'Place 1000 points in the triangle',
    'cg-20000': 'Place 20,000 points',
    'cg-golden': 'Draw the “golden snowflake” with 5 corners',
    'ko-1': 'Take the first step',
    'ko-4': 'Reach step 4',
    'ko-6': 'Reach step 6 — 12,288 segments',
    'lg-2': 'Find period 2',
    'lg-3': 'Find the period-3 “window” (around r = 3.83)',
    'lg-chaos': 'Turn on the twin in chaos (r above 3.57)',
    'dp-run': 'Run the pendulums for at least 10 seconds',
    'dp-split': 'See the pendulums split',
    'dp-tiny': 'Split pendulums that differ by only 0.001°',
    'mb-zoom': 'Zoom in 100 times',
    'mb-deep': 'Zoom in 1000 times',
    'mb-julia': 'Explore a Julia set',
    'lz-run': 'Run the attractor',
    'lz-split': 'See the two points split',
    'lz-calm': 'Lower ρ below 20 and run — the chaos disappears'
  }
}
