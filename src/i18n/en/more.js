// English texts for the extended curriculum (new chapters + physics + data & chance).
// Note: in vue-i18n messages the characters { } @ $ | are special.
export default {
  chapters: {
    abacus: {
      title: 'The Abacus Workshop',
      story: [
        'The oldest workshop in the kingdom is full of little cubes. Master Ten has a single rule: never more than nine in one place.',
        'As soon as ten cubes gather, she glues them into a rod. Ten rods make a flat. But the fog has jumbled everything and nobody can read the numbers.'
      ],
      choice: {
        a: 'I’ll count the cubes one by one',
        b: 'I’ll group them by ten',
        ra: '“You could, if you have all day,” Master Ten laughs. “Let me show you something faster.”',
        rb: '“That’s the secret of our numbers!” Master Ten’s eyes light up.'
      },
      sim: 'Add ones, tens and hundreds. Watch what happens when ten of them gather.',
      idea: {
        title: 'The decimal place-value system',
        text: 'The same digit is worth a different amount depending on its place: ones, tens, hundreds. Ten of one place make one of the next.',
        formula: '347 = 3·100 + 4·10 + 7'
      },
      challenge: {
        q: 'The abacus shows {h} hundreds, {t} tens and {u} ones. Which number is it?',
        hint: 'Ten tens make one hundred. Work out {t} · 10 separately.'
      },
      outro: 'The cubes line up in neat rods and flats. Master Ten hands you the workshop’s first crystal.'
    },
    orchard: {
      title: 'The Apple Orchard',
      story: [
        'Gardener Row plants his trees in straight rows, each row with the same number of apples.',
        '“How many apples do I have?” he asks. The fog has wiped his notebook, so he counts again, one by one.'
      ],
      choice: {
        a: 'I’ll count by rows: 4, 8, 12…',
        b: 'I’ll multiply rows by columns',
        ra: 'Counting by rows is exactly multiplication, just written more slowly.',
        rb: '“Multiplication! One step instead of a hundred,” Row gasps.'
      },
      sim: 'Change the number of rows and columns. Rotate the orchard, does the count change?',
      idea: {
        title: 'Multiplication is a rectangle',
        text: 'a × b is the number of dots in a rectangle with a rows and b columns. Rotate it and you get b × a, the count stays the same.',
        formula: 'a × b = b × a'
      },
      challenge: {
        q: 'The orchard has {a} rows with {b} apples each. How many apples are there?',
        hint: 'Multiply the number of rows by the number in one row.'
      },
      outro: 'The apples ripen row by row. Row gives you a crystal, shiny as the reddest apple.'
    },
    candy: {
      title: 'The Remainder Sweet Shop',
      story: [
        'In the sweet shop, candies are shared equally into bags, every bag must get the same.',
        'But a few are always left with no place to go. The fog whispers that they are a “mistake”. The confectioner knows they have a name: the remainder.'
      ],
      choice: {
        a: 'The remainder can be as big as it likes',
        b: 'The remainder is smaller than the number of bags',
        ra: 'If it were bigger, you could give one more to every bag!',
        rb: '“Exactly, otherwise you’d deal one more round,” the confectioner nods.'
      },
      sim: 'Choose candies and bags and press “Deal”. How many go in each bag and how many are left?',
      idea: {
        title: 'Division with remainder',
        text: 'Dividing n by k means finding how many whole times k fits into n (the quotient) and what is left. The remainder is always smaller than k.',
        formula: 'n = k · q + r,  r < k'
      },
      challenge: {
        q: '{n} candies are shared equally into {k} bags. How many candies are left over?',
        hint: 'What is the largest multiple of {k} that is not more than {n}?'
      },
      outro: 'All bags are equal, and the remainder was fairly eaten by Nula. The confectioner hands you a sugar crystal.'
    },
    gears: {
      title: 'The Clock Tower',
      story: [
        'High in the tower, two gears turn against each other. Each has a red mark.',
        'The clockmaker waits for the moment both marks are at the top together, then the tower chimes. But the fog has stopped the mechanism.'
      ],
      choice: {
        a: 'It happens when the small gear makes one turn',
        b: 'We need a number divisible by both tooth counts',
        ra: '“Hmm, but will the big one be at the top then?” asks the clockmaker.',
        rb: '“The smallest such number!” the clockmaker exclaims.'
      },
      sim: 'Choose the teeth of both gears and press “Turn”. The gears stop when the marks meet at the top again.',
      idea: {
        title: 'LCM and GCD',
        text: 'The least common multiple (LCM) is the smallest number divisible by both. The greatest common divisor (GCD) is the largest number that divides both. Their product equals the product of the numbers.',
        formula: 'GCD · LCM = a · b'
      },
      challenge: {
        q: 'A gear with {a} teeth meshes with a gear with {b} teeth. After how many teeth will both marks be at the top together again?',
        hint: 'Find the smallest number divisible by both {a} and {b}.'
      },
      outro: 'The gears click and the tower chimes. The sound rolls over the whole kingdom.'
    },
    market: {
      title: 'The Percent Market',
      story: [
        'At the market, traders don’t talk in fractions, they say “percent”. 25% off, 10% more, 50% of the price.',
        'The fog has mixed up the signs and buyers can’t tell if they win or lose.'
      ],
      choice: {
        a: 'A percent is just a fraction over 100',
        b: 'Percentages are something completely different',
        ra: 'Exactly, “percent” means “per hundred”.',
        rb: 'Actually no: 25% is just 25/100. Look at the grid.'
      },
      sim: 'Move the slider, the 10 × 10 grid fills up. See the percentage as a fraction, a decimal and part of a whole.',
      idea: {
        title: 'Percent, parts per hundred',
        text: 'p% means p parts out of 100. So p% of N is N · p / 100. The same share can be written as a percent, a fraction and a decimal.',
        formula: '25% = 25/100 = 1/4 = 0.25'
      },
      challenge: {
        q: 'What is {p}% of {n}?',
        hint: 'Divide {n} by 100 and multiply by {p}.'
      },
      outro: 'The signs are honest again. The traders give you a crystal, no discount on its sparkle.'
    },
    recipe: {
      title: 'The Proportion Kitchen',
      story: [
        'Chef Measure knows: if there are twice as many guests, everything in the recipe must be doubled.',
        'But not everything grows together. With twice as many workers, the job takes half the time.'
      ],
      choice: {
        a: 'Show me direct proportion',
        b: 'Show me inverse proportion',
        ra: 'Price and amount grow together, their ratio is constant.',
        rb: 'Workers and days, one grows, the other shrinks. Their product is constant.'
      },
      sim: 'Move x. In direct proportion the graph is a line through zero. In inverse proportion it is a curve, and the rectangle keeps its area.',
      idea: {
        title: 'Direct and inverse proportion',
        text: 'Direct: y = k · x (y : x is constant). Inverse: y = k / x (x · y is constant).',
        formula: 'y = k·x  and  x·y = k'
      },
      challenge: {
        q: '3 kg of apples cost €{c}. How many euros do {x} kg cost?',
        hint: 'Find the price of 1 kg, then multiply by {x}.'
      },
      outro: 'The dish is just right, no more, no less. Chef Measure hands you a crystal.'
    },
    folding: {
      title: 'The Paper Tower',
      story: [
        'Nula finds a sheet of paper as thin as a hair. “If I fold it in half 42 times, it will reach the Moon!” she claims.',
        'Everyone laughs. But mathematics doesn’t laugh, it calculates.'
      ],
      choice: {
        a: 'Impossible, the paper is too thin',
        b: 'Let’s check',
        ra: 'Each fold doubles the thickness. Doubling is stronger than it looks.',
        rb: 'Good! Each fold doubles the layers: 2, 4, 8, 16…'
      },
      sim: 'Change the number of folds. Watch the 2ⁿ bars grow and how thick the paper gets.',
      idea: {
        title: 'Powers, repeated multiplication',
        text: '2ⁿ means 2 · 2 · … · 2 (n times). Doubling grows much faster than adding, this is exponential growth.',
        formula: '2ⁿ = 2 · 2 · … · 2'
      },
      challenge: {
        q: 'A sheet of paper is folded in half {n} times. How many layers will it have?',
        hint: 'Each fold doubles the layers: 2 to the power {n}.'
      },
      outro: 'The paper tower reaches the clouds. Nula was right, and she hands you a crystal from the very top.'
    },

    crossroads: {
      title: 'The Crossroads of Two Paths',
      story: [
        'Two paths cross the valley. Each follows its own rule: y = kx + b.',
        'A messenger must find the one place where the paths meet. The fog has hidden the crossroads.'
      ],
      choice: {
        a: 'I’ll draw them and see where they cross',
        b: 'I’ll add the two equations',
        ra: 'The graphical way always shows how many solutions there are.',
        rb: 'Clever! Sometimes adding eliminates one unknown.'
      },
      sim: 'Move the slopes and intercepts of both lines. How many common points can they have?',
      idea: {
        title: 'A system of two equations',
        text: 'The solution of the system is the point where the two lines cross. Parallel lines, no solution. Identical lines, infinitely many.',
        formula: 'y = k₁x + b₁,  y = k₂x + b₂'
      },
      challenge: {
        q: 'x + y = {s} and x − y = {d}. What is x?',
        hint: 'Add the two equations, y disappears.'
      },
      outro: 'The crossroads glows. The messenger takes the right path and leaves you a crystal.'
    },
    fountain: {
      title: 'The Parabola Fountain',
      story: [
        'The palace fountain shoots a perfect arc. The architect says it follows the rule y = ax² + bx + c.',
        'The fog has broken the pump. The jet either sprays up forever or doesn’t come out at all.'
      ],
      choice: {
        a: 'The number a decides which way the arc opens',
        b: 'The number c decides how high it is',
        ra: 'Exactly, with a < 0 the arc is a fountain, with a > 0 it is a bowl.',
        rb: 'c is the height at x = 0, but not necessarily the highest point.'
      },
      sim: 'Move a, b and c. Watch the vertex, the axis of symmetry and where the jet hits the ground, the roots.',
      idea: {
        title: 'The quadratic function',
        text: 'The graph of y = ax² + bx + c is a parabola. Its vertex is at x = −b / 2a. The roots are where y = 0; how many depends on D = b² − 4ac.',
        formula: 'y = ax² + bx + c'
      },
      challenge: {
        q: 'The parabola is {f}. At which x is its vertex?',
        hint: 'The vertex x is −b / 2a. Here a = 1.'
      },
      outro: 'The fountain sprays a perfect arc again. A water drop turns into a crystal in your palm.'
    },
    stairs: {
      title: 'Gauss’s Staircase',
      story: [
        'A teacher gives the class a boring task: add up all the numbers from 1 to 100.',
        'Little Gauss raises his hand after a minute. How? The fog has hidden his trick, but the staircase will show it.'
      ],
      choice: {
        a: 'I’ll add them one by one',
        b: 'I’ll add in pairs, first with last',
        ra: 'You could, but it would take an hour. Gauss found a shortcut.',
        rb: '1 + 100 = 101, 2 + 99 = 101… All pairs are the same!'
      },
      sim: 'Build a staircase from an arithmetic or geometric sequence. Press “Gauss’s trick” to see the sum as a rectangle.',
      idea: {
        title: 'Sequences',
        text: 'In an arithmetic sequence each term is d more than the previous; the sum is n(a₁ + aₙ)/2. In a geometric sequence each term is q times the previous.',
        formula: 'Sₙ = n(a₁ + aₙ) / 2'
      },
      challenge: {
        q: 'What is 1 + 2 + 3 + … + {n}?',
        hint: 'The pairs (1 + {n}), (2 + …) are equal. How many pairs are there?'
      },
      outro: 'The staircase rises to the sky. Gauss nods to you from the top step.'
    },

    fields: {
      title: 'The Fields of Area',
      story: [
        'The villagers divide their land into fields, rectangular, slanted, triangular. Everyone wants to know how big theirs is.',
        'The fog whispers that slanted fields are smaller. The surveyor isn’t sure.'
      ],
      choice: {
        a: 'The slanted field is smaller',
        b: 'It may be the same if base and height are the same',
        ra: 'Let’s check, cut off the triangle and move it.',
        rb: 'Exactly! Geometry keeps the area when you cut and move.'
      },
      sim: 'Change base, height and slant. Cut the triangle off the parallelogram and move it, it becomes a rectangle.',
      idea: {
        title: 'Area of a parallelogram and a triangle',
        text: 'A parallelogram has the same area as a rectangle with the same base and height. A triangle is half a parallelogram.',
        formula: 'S = b·h  and  S = b·h / 2'
      },
      challenge: {
        q: 'A triangle has base {b} and height {h}. What is its area?',
        hint: 'Half of base times height.'
      },
      outro: 'The fields are measured fairly. The surveyor hands you a crystal, exactly as heavy as it should be.'
    },
    mirror: {
      title: 'The Hall of Mirrors',
      story: [
        'In the Hall of Mirrors everything has a twin. But the twins don’t always stand in the same place.',
        'Some are reflected, some rotated, some just moved. The fog has shuffled them.'
      ],
      choice: {
        a: 'Reflection flips the shape',
        b: 'Rotation flips it',
        ra: 'Yes, in a mirror, right becomes left.',
        rb: 'Not quite, rotation keeps the orientation. Look at the letter F.'
      },
      sim: 'Choose reflection, rotation or translation. Drag the letter F, the mirror, the centre or the vector.',
      idea: {
        title: 'Moves in the plane',
        text: 'Reflection, rotation and translation keep size and shape. Only reflection reverses the orientation.',
        formula: 'F → F′  (congruent shapes)'
      },
      challenge: {
        q: 'Point A({x}; {y}) is reflected in the line x = {k}. What is the x-coordinate of its image?',
        hint: 'The mirror point is the same distance from the line, on the other side.'
      },
      outro: 'Every twin finds its place. The mirrors flash and hand you a crystal.'
    },
    boxes: {
      title: 'The Cube Warehouse',
      story: [
        'The warehouse keeper packs cubes into boxes. He doesn’t count cube by cube, he counts layers.',
        'The fog has scattered the boxes and every crate must be filled again.'
      ],
      choice: {
        a: 'I’ll count all the cubes',
        b: 'I’ll count one layer and multiply',
        ra: 'It works, but the keeper has a faster way.',
        rb: 'One layer is a · b, and there are c layers.'
      },
      sim: 'Set the box dimensions and fill it, layer by layer.',
      idea: {
        title: 'Volume of a cuboid',
        text: 'Volume is the number of unit cubes that fit inside: base area times height.',
        formula: 'V = a · b · c'
      },
      challenge: {
        q: 'A box measures {a} × {b} × {c}. How many unit cubes fit inside?',
        hint: 'One layer is {a} · {b}. How many layers are there?'
      },
      outro: 'The boxes are full to the brim. The keeper hands you a cubic crystal.'
    },
    pizza: {
      title: 'The Circle Pizzeria',
      story: [
        'At the pizzeria they ask: how much pizza is in one round pizza? You already know the circumference: π · d. And the area?',
        'The chef cuts the pizza into thin slices and lines them up… and the pizza turns into a rectangle!'
      ],
      choice: {
        a: 'The area is π · r',
        b: 'The area is π · r²',
        ra: 'Almost! π · r is only half the circumference. See what else is needed.',
        rb: 'Exactly! Let’s see why.'
      },
      sim: 'Cut the pizza into more slices and unfold it. The more slices, the more it looks like a π·r × r rectangle.',
      idea: {
        title: 'Area of a circle',
        text: 'Cut into many slices, a circle rearranges into almost a rectangle: half the circumference long (π·r) and r high.',
        formula: 'S = π · r²'
      },
      challenge: {
        q: 'A pizza has radius {r} dm. What is its area in dm²? (round to a whole number)',
        hint: 'Multiply π ≈ 3.14 by the radius squared.'
      },
      outro: 'The pizza is shared fairly. The chef hands you a round crystal, and a slice.'
    },
    pyramid: {
      title: 'The Pyramid’s Shadow',
      story: [
        '2,600 years ago Thales stands before a huge pyramid. No one can climb it to measure it.',
        'Thales plants a stick in the sand and watches the shadows. “The Sun will measure it for me,” he says.'
      ],
      choice: {
        a: 'Shadows have nothing to do with height',
        b: 'The stick and the pyramid make similar triangles',
        ra: 'Look closely, the rays are parallel. What does that mean for the triangles?',
        rb: 'Exactly! Similar triangles have equal side ratios.'
      },
      sim: 'Move the sun and the stick height. The ratio height : shadow is the same for the stick and the pyramid.',
      idea: {
        title: 'Similar triangles',
        text: 'Similar triangles have equal angles and proportional sides. Sun rays are parallel, so shadows form similar triangles.',
        formula: 'H / S = h / s'
      },
      challenge: {
        q: 'A 2 m stick casts a {s} m shadow. At the same moment the pyramid’s shadow (from its centre) is {S} m. How tall is the pyramid in metres?',
        hint: 'H / {S} = 2 / {s}.'
      },
      outro: 'The pyramid is measured without anyone climbing it. Thales hands you a crystal that reflects the Sun.'
    },
    lighthouse: {
      title: 'The Sine Lighthouse',
      story: [
        'The lighthouse on the cliff turns in a circle. Its beam slides up and down the waves, steady as breathing.',
        'The keeper records the height of the light spot. He gets a wave that repeats again and again.'
      ],
      choice: {
        a: 'Turning and waves are different things',
        b: 'The wave is the shadow of the turning',
        ra: 'Look closely, each time the point goes around once, the wave repeats.',
        rb: 'Exactly! Sine is the height of a point going around a circle.'
      },
      sim: 'Drag the point on the unit circle or let it spin. Its height draws the sine wave.',
      idea: {
        title: 'Sine and cosine',
        text: 'A point on the unit circle at angle θ has coordinates (cos θ; sin θ). So always sin²θ + cos²θ = 1.',
        formula: 'sin²θ + cos²θ = 1'
      },
      challenge: {
        q: 'What is sin {a}°?',
        hint: 'How high is the point on the unit circle at {a}°?'
      },
      outro: 'The lighthouse shines over the sea again. Geometry is saved, and the waves sing sine waves.'
    },

    average: {
      title: 'The Seesaw of the Mean',
      story: [
        'The playground has a long seesaw. Children sit at different places and look for the point where it balances.',
        'The fog has moved the pivot. Where should it be?'
      ],
      choice: {
        a: 'The pivot is at the middle child',
        b: 'The pivot is at the arithmetic mean',
        ra: 'That’s the median, the middle value in order. It doesn’t always balance.',
        rb: 'Exactly, the mean is the balance point.'
      },
      sim: 'Drag the points along the line. The pivot (mean) and the dashed line (median) move. Add a far point and compare.',
      idea: {
        title: 'Mean and median',
        text: 'The mean is the sum divided by the count, the balance point. The median is the middle value in order and isn’t affected by extreme values.',
        formula: 'x̄ = (x₁ + … + xₙ) / n'
      },
      challenge: {
        q: 'What is the mean of the numbers {list}?',
        hint: 'Add them up and divide by 5.'
      },
      outro: 'The seesaw is balanced. The children hand you a crystal, right in the middle.'
    },
    dice: {
      title: 'The Probability Casino',
      story: [
        'In the Hall of Chance dice roll day and night. Some say seven comes up most often. Others say it’s all luck.',
        'The fog whispers: “Chance is chaos.” But when the rolls reach thousands, chaos starts to show order.'
      ],
      choice: {
        a: 'Every face of a die is equally likely',
        b: 'Some sums of two dice are more common',
        ra: 'True: 1/6 each. But check it in practice.',
        rb: 'A sum of 7 can come in 6 ways, but 12 only in one.'
      },
      sim: 'Roll dice 1, 10, 100 or 1000 times. The more rolls, the closer the bars get to the white line.',
      idea: {
        title: 'Probability and the law of large numbers',
        text: 'Probability is the number of favourable outcomes divided by all equally likely outcomes. With many trials, frequency approaches probability.',
        formula: 'P = favourable / all'
      },
      challenge: {
        q: 'In how many ways can two dice give a sum of {s}? (out of 36)',
        hint: 'List the pairs: (1; …), (2; …) and so on.'
      },
      outro: 'The dice are tamed. Chaos is ordered, and you win a crystal.'
    },
    galton: {
      title: 'The Galton Board',
      story: [
        'A scientist builds a board of pins. Balls fall and bounce left or right at every pin, at random.',
        'One ball is unpredictable. But a thousand balls always draw the same bell.'
      ],
      choice: {
        a: 'The balls will spread out evenly',
        b: 'Most will land in the middle',
        ra: 'Drop them and see, the middle is far more popular.',
        rb: 'Exactly, the most paths lead to the middle.'
      },
      sim: 'Drop one ball or a hundred. Change the chance of going right and watch the bell shift.',
      idea: {
        title: 'Binomial and normal distribution',
        text: 'The number of paths to bin k after n rows is C(n, k) the numbers of Pascal’s triangle. Many random choices together give a bell-shaped curve.',
        formula: 'C(n, k) = n! / (k!(n − k)!)'
      },
      challenge: {
        q: 'A ball falls through {n} rows of pins and lands in bin {k} (counting from the left, starting at 0). How many different paths lead there?',
        hint: 'You must choose which {k} of the {n} bounces go right.'
      },
      outro: 'The bell rings. The World of Chance is in order, by the laws of probability.'
    },

    lever: {
      title: 'Archimedes’ Lever',
      story: [
        '“Give me a place to stand and I will move the Earth,” said Archimedes. It sounds like boasting, but it’s a law.',
        'The fog has tilted every seesaw in town. You must balance them.'
      ],
      choice: {
        a: 'The heavier side always goes down',
        b: 'Distance matters too',
        ra: 'Not always! A light object far from the pivot can beat a heavy one close to it.',
        rb: 'Exactly, mass times arm is what counts.'
      },
      sim: 'Move the weights along the lever and change the masses. When is it balanced?',
      idea: {
        title: 'The law of the lever',
        text: 'A lever balances when mass · arm is equal on both sides. So a small force on a long arm balances a large force on a short one.',
        formula: 'm₁ · d₁ = m₂ · d₂'
      },
      challenge: {
        q: 'On the left there is {m1} kg at {d1} m from the pivot. On the right we place {m2} kg. At what distance (m) must it be for balance?',
        hint: '{m1} kg · {d1} m = {m2} kg · d₂.'
      },
      outro: 'The seesaws straighten. Archimedes smiles and hands you a crystal, and a place to stand.'
    },
    archimedes: {
      title: 'Archimedes’ Bath',
      story: [
        'King Hiero suspects his crown isn’t pure gold. Archimedes thinks for days.',
        'He steps into the bath, the water rises, and he runs into the street shouting “Eureka!”'
      ],
      choice: {
        a: 'Heavy things always sink',
        b: 'It depends on density',
        ra: 'What about huge iron ships? Check!',
        rb: 'Exactly, a body less dense than the liquid floats.'
      },
      sim: 'Choose a body and a liquid and drop it. How deep does it sink? How much does the water rise? Compare the forces. Try gold, lead and styrofoam, and liquids like glycerin, honey and mercury. Iron floats on mercury!',
      idea: {
        title: 'Archimedes’ principle',
        text: 'A liquid pushes a submerged body up with a force equal to the weight of the displaced liquid. A body floats if its density is less than the liquid’s.',
        formula: 'Fₐ = ρ · g · V'
      },
      challenge: {
        q: 'A body with volume {V} dm³ is fully submerged in water. What is the buoyant force in newtons? (g = 10 N/kg)',
        hint: '1 dm³ of water has a mass of 1 kg and weighs 10 N.'
      },
      outro: '“Eureka!” echoes through the kingdom. The crown is tested, and you receive a crystal.'
    },
    galileo: {
      title: 'The Tower of Pisa',
      story: [
        'For thousands of years people believed heavy bodies fall faster. Galileo climbs the leaning tower.',
        'He drops two balls of different mass. They hit the ground almost together. And the feather?'
      ],
      choice: {
        a: 'The feather falls slowly because it is light',
        b: 'The feather falls slowly because of the air',
        ra: 'Remove the air and check!',
        rb: 'Exactly, without air the feather and the ball fall together.'
      },
      sim: 'Drop the ball and the feather with and without air. The strobe marks positions every 0.5 s, the gaps grow as 1 : 3 : 5 : 7.',
      idea: {
        title: 'Free fall',
        text: 'Without air resistance all bodies fall with the same acceleration g ≈ 10 m/s². The distance grows with the square of time.',
        formula: 'h = g·t² / 2'
      },
      challenge: {
        q: 'A stone falls freely for {t} s (no air resistance). How many metres does it fall? (g = 10 m/s²)',
        hint: 'h = 10 · {t}² / 2.'
      },
      outro: 'The feather and the ball lie side by side. Galileo hands you a crystal, and Aristotle is silent.'
    },
    newton: {
      title: 'Newton’s Cart',
      story: [
        'Newton sits under the apple tree and wonders: why do things start moving?',
        'His answer is short, force. But how fast will the cart speed up? It depends on the mass too.'
      ],
      choice: {
        a: 'A bigger force gives a bigger acceleration',
        b: 'A bigger mass gives a bigger acceleration',
        ra: 'Exactly, and the heavier the cart, the harder it is.',
        rb: 'The opposite, a heavier cart accelerates more slowly.'
      },
      sim: 'Set the force and mass and launch the cart. The v(t) graph is a straight line, its slope is the acceleration.',
      idea: {
        title: 'Newton’s second law',
        text: 'Acceleration is directly proportional to force and inversely proportional to mass.',
        formula: 'F = m · a'
      },
      challenge: {
        q: 'What force is needed to give a {m} kg cart an acceleration of {a} m/s²?',
        hint: 'Multiply the mass by the acceleration.'
      },
      outro: 'The cart takes off. The apple falls, right into your hands, like a crystal.'
    },
    coaster: {
      title: 'The Energy Coaster',
      story: [
        'The fairground has a coaster with no engine. It is pulled to the top once, and then rides the whole track by itself.',
        'Where does it get its power? The fog says it’s magic. The engineer says: “Energy is never lost, it changes form.”'
      ],
      choice: {
        a: 'The coaster can climb higher than the start',
        b: 'It can’t go higher than the start',
        ra: 'Try it, without extra energy there is no way.',
        rb: 'Exactly, the total energy is limited by the starting height.'
      },
      sim: 'Drag the ball to the start and release it. Watch Eₚ and Eₖ turn into each other. Turn on friction.',
      idea: {
        title: 'Conservation of energy',
        text: 'Potential energy (mgh) and kinetic energy (mv²/2) turn into each other, but their sum stays constant. Friction turns part of it into heat.',
        formula: 'mgh + mv²/2 = const'
      },
      challenge: {
        q: 'A ball starts from rest at height {h} m on a frictionless slide. What is its speed at the lowest point? (m/s, g = 10)',
        hint: 'mgh = mv²/2, so v = √(2gh).'
      },
      outro: 'The coaster stops exactly where it should. The engineer hands you a crystal charged with energy.'
    },
    goldberg: {
      title: 'The Goldberg Machine',
      story: [
        'Inventor Goldberg loves complicated machines that do simple things. A ball, a ramp, a bucket, and a bit of gravity.',
        'The fog has scattered the parts. Arrange the ramps so the ball reaches the bucket.'
      ],
      choice: {
        a: 'I’ll try at random',
        b: 'I’ll think about how the ball moves',
        ra: 'Trying is a good teacher, but watch where the ball lands.',
        rb: 'Good, the ball speeds up going down and flies in a curve like a cannonball.'
      },
      sim: 'Drag the parts (planks and spring pad), rotate them with the buttons or the mouse wheel, and press “Start”. There are three levels.',
      idea: {
        title: 'Energy in a chain reaction',
        text: 'The ball turns its potential energy into kinetic energy and passes it on to other bodies when it hits them. Every part of the machine transfers energy.',
        formula: 'Eₚ = m · g · h'
      },
      challenge: {
        q: 'A {m} kg ball is at a height of {h} m. What is its potential energy in joules? (g = 10)',
        hint: 'Eₚ = m · g · h.'
      },
      outro: 'The ball drops into the bucket, “ding!”. Goldberg hands you a crystal built from a hundred parts.'
    },
    pendulum: {
      title: 'The Cathedral Pendulum',
      story: [
        'Young Galileo is bored at mass and watches the chandelier swing. He times it with his pulse.',
        'Big swing or small, the time is the same! But the fog has stopped all the clocks.'
      ],
      choice: {
        a: 'A heavier pendulum swings faster',
        b: 'Only the length matters',
        ra: 'Check with the mass slider, big surprise.',
        rb: 'Exactly, the period depends on the length and on g.'
      },
      sim: 'Pull the bob and release it. Change the length and the mass. Compare the measured period with the formula.',
      idea: {
        title: 'Period of a pendulum',
        text: 'For small swings the period depends only on the length L and gravity g, not on the mass and not on the amplitude.',
        formula: 'T = 2π√(L / g)'
      },
      challenge: {
        q: 'How many times longer will a pendulum’s period be if its length becomes {k} times longer?',
        hint: 'The period is proportional to the square root of the length.'
      },
      outro: 'The clocks tick in sync again. The chandelier swings, and you hold a crystal.'
    },
    ohm: {
      title: 'The Electric Circuit',
      story: [
        'In the City of Lights every street shines. But the fog has tangled the wires, some bulbs blaze, others barely flicker.',
        'Georg Ohm knows the secret: how strong the current is depends on the voltage and the resistance.'
      ],
      choice: {
        a: 'More voltage, more current',
        b: 'More resistance, more current',
        ra: 'Exactly, and the bulb shines brighter.',
        rb: 'The opposite, resistance holds the current back.'
      },
      sim: 'Change the voltage and the resistance. Watch the electrons’ speed, the ammeter and the bulb.',
      idea: {
        title: 'Ohm’s law',
        text: 'The current in a conductor is directly proportional to the voltage and inversely proportional to the resistance.',
        formula: 'I = U / R'
      },
      challenge: {
        q: 'The voltage is {U} V and the resistance is {R} Ω. What is the current in amperes?',
        hint: 'Divide the voltage by the resistance.'
      },
      outro: 'The city lights up. Ohm hands you a crystal glowing at 10 watts.'
    },
    prism: {
      title: 'The Prism of Light',
      story: [
        'A ray of light enters water and… bends. That’s why a straw in a glass looks broken.',
        'Snell found the exact rule. The fog has bent all the rays, you must straighten them out.'
      ],
      choice: {
        a: 'Light goes straight on',
        b: 'Light changes direction',
        ra: 'Look at the boundary, the direction changes.',
        rb: 'Exactly, in a denser medium light bends towards the normal.'
      },
      sim: 'Drag the laser. Change the media. Try a laser from water to air at a large angle, total internal reflection! Compare ice, alcohol, sapphire, zirconia and diamond, which bends light most?',
      idea: {
        title: 'Snell’s law',
        text: 'When light passes from one medium to another, it refracts. The product n · sin of the angle to the normal is preserved.',
        formula: 'n₁ · sin α = n₂ · sin β'
      },
      challenge: {
        q: 'A ray passes from air (n = 1) into glass (n = 1.5). sin α = {s}. What is sin β?',
        hint: 'sin β = sin α / 1.5.'
      },
      outro: 'The rays line up into a rainbow. The prism hands you a crystal in every colour.'
    },
    cannon: {
      title: 'The Bastion Cannon',
      story: [
        'The bastion guards must hit a target. They know the cannonball flies in an arc.',
        'Horizontally it moves steadily; vertically gravity pulls it down. At what angle should they fire?'
      ],
      choice: {
        a: 'The higher, the farther',
        b: 'There is a best angle',
        ra: 'At 85° the ball almost falls back! Check.',
        rb: 'Exactly, without air it goes farthest at 45°.'
      },
      sim: 'Set the angle and speed and fire. Hit the flag. Compare 30° and 60°, surprise!',
      idea: {
        title: 'Projectile motion',
        text: 'Horizontal speed is constant; vertical speed changes because of g. The path is a parabola, and the range is greatest at 45°.',
        formula: 'R = v² · sin 2α / g'
      },
      challenge: {
        q: 'A cannon fires at 45° with a speed of {v} m/s. How many metres away will the ball land? (g = 10, no air)',
        hint: 'At 45°, sin 2α = 1, so R = v² / g.'
      },
      outro: 'The target falls. Physics is saved, and the Atlas glows with all its islands.'
    }
  },

  sims: {
    placeValue: { title: 'Ones, tens, hundreds', hint: 'Add and watch ten cubes become a rod.', hundreds: 'hundreds', tens: 'tens', units: 'ones', count: 'Count', random: 'Random' },
    multiply: { title: 'The multiplication orchard', hint: 'Change rows and columns. Rotate the orchard.', rows: 'Rows', cols: 'Columns', skip: 'Count by rows', rotate: 'Rotate' },
    division: { title: 'Share equally', hint: 'Candies go one per bag, round after round.', pile: 'Pile', rest: 'remainder', candies: 'Candies', bags: 'Bags', deal: 'Deal' },
    gears: { title: 'Gears: LCM and GCD', hint: 'The marks meet at the top after LCM teeth.', teethShort: 'teeth', turns: 'turns', passed: 'teeth passed', lcm: 'LCM', gcd: 'GCD', teethA: 'Teeth (yellow)', teethB: 'Teeth (green)', run: 'Turn', step: '1 tooth' },
    percent: { title: 'A hundred squares', hint: 'Each square is 1% of the whole.', of: 'of', percent: 'Percent', whole: 'Whole' },
    proportion: { title: 'Direct and inverse proportion', hintDirect: 'Price grows with the amount.', hintInverse: 'The rectangle’s area (x · y) stays the same.', direct: 'Direct', inverse: 'Inverse', kg: 'kg', price: '€', perKg: 'Price per kg' },
    powers: { title: 'Doubling', hint: 'Each fold doubles the layers.', layers: 'layers', folds: 'Folds n', log: 'Log scale', linear: 'Compare with 2n', moon: 'to the Moon!', everest: 'higher than Everest', tower: 'as tall as the Eiffel Tower', human: 'taller than a person' },
    system: { title: 'Two lines, one solution?', hint: 'Move the slopes and intercepts.', one: 'One solution', none: 'No solution', parallel: 'The lines are parallel.', inf: 'Infinitely many solutions', same: 'The lines coincide.' },
    parabola: { title: 'Parabola y = ax² + bx + c', hint: 'Move a, b and c.', two: 'Two roots (D > 0)', one: 'One root (D = 0)', none: 'No real roots (D < 0)', vertex: 'Vertex', fountain: 'Fountain' },
    sequence: { title: 'Sequences', hint: 'Each step is a term of the sequence.', arith: 'Arithmetic', geom: 'Geometric', gauss: 'Gauss’s trick' },
    area: { title: 'Cut and move', hintPara: 'Cut off the triangle and move it to the right.', hintTri: 'Copy the triangle and rotate it, it becomes a parallelogram.', para: 'Parallelogram', tri: 'Triangle', shear: 'Slant', back: 'Undo', cut: 'Cut', copy: 'Copy and rotate' },
    transform: { title: 'Reflection, rotation, translation', hint: 'Drag the letter F and the handles.', reflect: 'Reflection', rotate: 'Rotation', translate: 'Translation', angle: 'Angle', reflectNote: 'Each point and its image are equally far from the mirror.', rotateNote: 'All points turn by the same angle around the centre.', translateNote: 'All points move by the same vector.' },
    volume: { title: 'Cubes in a box', hint: 'Fill the box or add a whole layer.', cubes: 'cubes: {n}', fill: 'Fill', layer: '+ layer' },
    circleArea: { title: 'From circle to rectangle', hint: 'Slice and unfold.', slices: 'Slices', open: 'Unfold', close: 'Fold back' },
    similarity: { title: 'Shadows and similar triangles', hint: 'Move the sun and the stick.', sun: 'Sun elevation', stick: 'Stick' },
    trig: { title: 'The unit circle', hint: 'Drag the point or press “Spin”.', play: 'Spin', cos: 'Show cosine' },
    stats: { title: 'Mean and median', hint: 'Drag the points.', median: 'median', mode: 'Mode', add: 'Add', remove: 'Remove', outlier: 'Add an outlier', note: 'The pivot is the mean.' },
    diceProb: { title: 'A thousand rolls', hint: 'Compare frequencies with the theoretical probability (white line).', one: 'One die', two: 'Sum of two dice', legend: 'frequency (pink) and probability (white)', total: 'rolls', noteOne: 'Each face has probability 1/6 ≈ 16.7%.', noteTwo: 'Sum 7 has 6 of 36 ways, the most likely.' },
    galton: { title: 'The Galton board', hint: 'Every pin, left or right.', one: '1 ball', many: '100 balls', p: 'Chance of right', fast: 'Fast', binom: 'Binomial points', normal: 'Normal curve', dTitle: 'Binomial, discrete (bars)', dText: 'A ball can only land in box 0, 1, 2… 10, there is no box 4½. We count whole things, so the probability is the height of each bar.', cTitle: 'Normal, continuous (smooth curve)', cText: 'The curve exists for every number, even 4.37. A single exact number has chance 0 (a line has no width), so only the area under the curve between two numbers gives a probability.', click: 'Click a box: the bar height (binomial) and the blue area (normal) almost match, with many rows the bars “melt” into the curve.' },
    machine: { title: 'The Goldberg machine', hint: 'Arrange the parts and press “Start”.', level: 'Level {n}', won: 'Success!', lost: 'Try again', overlap: 'Parts overlap', start: 'Start', edit: 'Back to building', showHint: 'Hint', how: 'Grab a part with your finger or mouse and drag it. Rotate it by the green ↻ handle, with two fingers, with a double tap (+15°), with ↺ ↻ or the wheel. Keys: arrows, Q and E.' },
    lever: { title: 'Lever', hint: 'Drag the weights along the lever.', balanced: 'Balanced', tilted: 'Tilting', leftMass: 'Left mass', rightMass: 'Right mass' },
    buoyancy: { title: 'Float or sink?', hint: 'Choose a body and a liquid and drop it.', sub: 'sub', floats: 'Floats, {p}% submerged', sinks: 'Sinks', body: 'Body', liquid: 'Liquid', drop: 'Drop', m: { foam: 'styrofoam', cork: 'cork', wood: 'wood', wax: 'wax', ice: 'ice', plastic: 'plastic', brick: 'brick', aluminium: 'aluminium', iron: 'iron', copper: 'copper', lead: 'lead', gold: 'gold' }, l: { alcohol: 'alcohol', oil: 'oil', water: 'water', salt: 'salt water', glycerin: 'glycerin', honey: 'honey', mercury: 'mercury' } },
    freefall: { title: 'Free fall', hint: 'Drop and compare.', air: 'with air', vacuum: 'vacuum', ball: 'ball', feather: 'feather', drop: 'Drop', airToggle: 'Air', strobe: 'Strobe' },
    newton: { title: 'Force, mass, acceleration', hint: 'Set force and mass.', force: 'Force F', mass: 'Mass m', friction: 'Friction', go: 'Go' },
    energy: { title: 'A coaster with no engine', hint: 'Drag the ball and release it.', heat: 'Heat', pause: 'Pause', go: 'Release', friction: 'Friction', mass: 'Mass', note: 'Without friction the ball never goes above the dashed line.' },
    pendulum: { title: 'Pendulum', hint: 'Pull the bob and let go.', measured: 'Measured', length: 'Length L', mass: 'Mass', pause: 'Pause', go: 'Release' },
    ohm: { title: 'Electric circuit', hint: 'Change U and R.', voltage: 'Voltage U', resistance: 'Resistance R' },
    refraction: { title: 'Refraction of light', hint: 'Drag the laser.', m: { air: 'air', ice: 'ice', water: 'water', alcohol: 'alcohol', oil: 'oil', glass: 'glass', sapphire: 'sapphire', zirconia: 'cubic zirconia', diamond: 'diamond' }, tir: 'Total internal reflection', top: 'Upper medium', bottom: 'Lower medium' },
    projectile: { title: 'Projectile', hint: 'Hit the flag.', hit: 'Bullseye!', angle: 'Angle α', speed: 'Speed v', fire: 'Fire!', newTarget: 'New target' }
  }
}
