// Chapters for grades 1–4. The characters { } @ $ | are special in vue-i18n.
export default {
  chapters: {
    tenframe: {
      title: 'The Friends of Ten',
      story: [
        'Maya the bee stores pollen in two boxes with ten holes each. As soon as one is full, she starts the other.',
        'But the Fog whispers that 8 + 5 can only be counted on fingers. Maya knows a faster way — through ten.'
      ],
      choice: {
        a: 'I will count on my fingers from 8',
        b: 'I will fill up the ten first',
        ra: 'That works, but fingers run out fast. Maya shows you a trick with the box.',
        rb: '“Exactly! 8 and 2 more make 10, and 3 are left — so 13,” buzzes Maya.'
      },
      sim: 'Add yellow and blue counters. Watch the first ten fill up before the next box starts.',
      idea: {
        title: 'Adding and subtracting through ten',
        text: 'Make 10 first, then add the rest. When subtracting — first get down to 10, then take away the rest.',
        formula: '8 + 5 = 8 + 2 + 3 = 13'
      },
      challenge: {
        q: 'Maya has {a} flowers. {how} {b}. How many flowers does she have now?',
        add: 'She picks',
        sub: 'She gives the ladybird',
        hint: 'Go through 10: first fill up (or take away) to ten, then the rest.'
      },
      outro: 'The boxes are full, and Maya hands you a crystal as sweet as honey.'
    },
    shapes: {
      title: 'The Garden of Shapes',
      story: [
        'In the Garden of Shapes every flower bed has a shape: a triangle, a square, a hexagon like a honeycomb.',
        'The Fog has wiped the names off the signs. Gardener Corner counts the sides and corners to tell them apart.'
      ],
      choice: {
        a: 'I will guess by the colour',
        b: 'I will count the sides and the corners',
        ra: 'Colour can fool you — a circle and a square can both be red. Corner counts.',
        rb: '“Three sides — a triangle, four — a quadrilateral!” claps Corner.'
      },
      sim: 'Pick a shape and press “Count”. Turn on “Wobbly” — does the number of corners change?',
      idea: {
        title: 'Polygons',
        text: 'A polygon has as many corners (vertices) as sides. Its name tells you how many: tri-angle, quadri-lateral, penta-gon. A circle has no sides and no corners.',
        formula: 'sides = vertices = angles'
      },
      challenge: {
        q: 'The box holds {a} triangles and {b} squares. How many corners do they have altogether?',
        hint: 'A triangle has 3 corners, a square has 4. Add them up.'
      },
      outro: 'The signs show the right names again. Corner gives you a many-sided crystal.'
    },
    clock: {
      title: 'The Tower Clock',
      story: [
        'The town tower clock has stopped and everyone is late: the baker, the teacher, even the rooster.',
        'The Fog has tangled the hands. Clockmaker Minute must set them right — and teach everyone to tell the time.'
      ],
      choice: {
        a: 'The long hand shows the hour',
        b: 'The short hand shows the hour, the long one the minutes',
        ra: '“It is the other way round!” laughs Minute. “The long one runs fast — it counts the minutes.”',
        rb: '“Right! The long hand goes all the way round in one hour.”'
      },
      sim: 'Drag the long (blue) hand. See how the short hand moves slowly. When is it “half past” and when “quarter to”?',
      idea: {
        title: 'Hours and minutes',
        text: 'One hour has 60 minutes — the long hand goes round the whole face. Half an hour is 30 minutes, a quarter of an hour is 15 minutes.',
        formula: '1 h = 60 min'
      },
      challenge: {
        q: 'The clock shows {t}. What time will it be in {k} minutes?',
        hint: 'Add the minutes. If they pass 60, the hour goes up by 1.'
      },
      outro: 'The tower strikes correctly again. Minute hands you a crystal that ticks.'
    },
    piggy: {
      title: 'The Piggy Bank',
      story: [
        'At the Numbertown market everything costs euros and cents. Little Niki has saved coins in his piggy bank and wants to buy a kite.',
        'But the Fog mixes up the coins, and Niki does not know whether he has enough — or how much change he will get.'
      ],
      choice: {
        a: 'I will count the coins one by one',
        b: 'I will add the big coins first',
        ra: 'You can, but it is slow. Niki tries starting with the biggest ones.',
        rb: '“Euros first, then cents — that is the easiest way!”'
      },
      sim: 'Pay the exact price of the toy. What is the fewest coins you need? What happens if you pay more?',
      idea: {
        title: 'Euros and cents',
        text: '1 euro is 100 cents. When you pay more than something costs, you get change — the difference between what you paid and the price.',
        formula: 'change = paid − price'
      },
      challenge: {
        q: 'The toy costs €{p}. You pay with a €{b} note. How many euros of change do you get?',
        hint: 'Subtract the price from the note.'
      },
      outro: 'Niki’s kite is soaring over the market. You get a crystal instead of change.'
    },
    pictogram: {
      title: 'The Class Pictogram',
      story: [
        'Year 2 is voting for the fruit at the party. The teacher draws one little apple for each vote.',
        'But there are lots of votes and the pictures do not fit. The Fog says to give up. The teacher has a better idea: one picture for two.'
      ],
      choice: {
        a: 'I will draw smaller pictures',
        b: 'One picture will mean 2 votes',
        ra: 'You could, but soon even the small ones will not fit.',
        rb: '“Exactly — we just need to write the key: 1 picture = 2 votes.”'
      },
      sim: 'Add votes. Change the pictogram key. The pictogram and the bars show the same thing — in different ways.',
      idea: {
        title: 'Pictograms and bar charts',
        text: 'A pictogram shows data with pictures. The key says what one picture is worth. A bar is the same — its height replaces the pictures.',
        formula: 'votes = pictures · key'
      },
      challenge: {
        q: 'On the pictogram, 1 apple means 2 children. “Apples” has {a} pictures and “pears” has {b}. How many more children like apples?',
        hint: 'Multiply each row by 2 and subtract.'
      },
      outro: 'The party will have apples! The class gives you a crystal the colour of the winner.'
    },
    patterns: {
      title: 'Hopper’s Stepping Stones',
      story: [
        'Hopper the frog crosses the river on numbered stones. Each next number follows the same rule.',
        'The Fog has hidden some numbers. If Hopper gets the rule wrong, he will land in the water!'
      ],
      choice: {
        a: 'I will jump at random',
        b: 'I will find the rule between neighbouring stones',
        ra: 'Splash! Hopper climbs out and decides to look at the differences.',
        rb: '“3, 7, 11… plus 4 every time! So 15 comes next.”'
      },
      sim: 'Choose a start and a step. Press “Jump”. Hide a stone and guess the missing number.',
      idea: {
        title: 'Patterns',
        text: 'In a sequence every number comes from the previous one by the same rule — for example + 4 or × 2. Find the rule and you will know every next number.',
        formula: '3, 7, 11, 15, …  (+ 4)'
      },
      challenge: {
        q: 'The numbers on the stones follow a rule: {a}, {b}, {c}, {d}, … What is the next number?',
        hint: 'What is the difference between two neighbouring numbers?'
      },
      outro: 'Hopper reaches the far bank dry and hands you a crystal polished by the river.'
    },
    fence: {
      title: 'The Garden Fence',
      story: [
        'Granny Measure wants to fence her flower bed to keep the goats out. She has exactly as many planks as the fence is metres long.',
        'The Fog says: “Measure only the long side.” But Granny knows the fence goes all the way round.'
      ],
      choice: {
        a: 'I will measure one side',
        b: 'I will add up all the sides',
        ra: 'Then the goats will get in through the other three sides!',
        rb: '“Right! Two long and two short sides — that is the perimeter.”'
      },
      sim: 'Drag the yellow dot to change the garden. Turn on “Area” — how many square tiles fit inside?',
      idea: {
        title: 'Perimeter of a rectangle',
        text: 'The perimeter is the sum of the lengths of all the sides. A rectangle has two pairs of equal sides, so P = 2 · (a + b). The area is how many squares fit inside: S = a · b.',
        formula: 'P = 2 · (a + b)'
      },
      challenge: {
        q: 'The garden is a rectangle {a} m by {b} m. How many metres of fence are needed?',
        hint: 'Add the length and the width, then double.'
      },
      outro: 'The goats watch from outside and the bed is blooming. Granny gives you a crystal as smooth as a new plank.'
    },
    units: {
      title: 'The Ladder of Units',
      story: [
        'In the Numbertown warehouse everything is measured: ropes in metres, flour in kilograms, trips in hours.',
        'The Fog has mixed up the labels: one rope says 2 m 35 cm, another says 235 cm. Are they the same?'
      ],
      choice: {
        a: 'No — the numbers are different',
        b: 'I will turn everything into centimetres',
        ra: 'The numbers are different, but so are the units! Let us compare them in one unit.',
        rb: '“2 m is 200 cm, plus 35 — exactly 235 cm. They are the same!”'
      },
      sim: 'Choose units and move the sliders. See how many small units fit into one big unit.',
      idea: {
        title: 'Converting units',
        text: 'A bigger unit holds many smaller ones: 1 m = 100 cm, 1 kg = 1000 g, 1 h = 60 min. To convert into a smaller unit, you multiply.',
        formula: '2 m 35 cm = 2 · 100 + 35 = 235 cm'
      },
      challenge: {
        q: 'How many {u2} are {a} {U1} and {b} {u2}?',
        hint: 'Multiply the big units by how many small ones fit in one, then add.'
      },
      outro: 'The labels are right again. The warehouse gives you a crystal — exactly 1, no units.'
    },
    mystery: {
      title: 'The Hidden Number',
      story: [
        'Wizard X thinks of a number and hides it in a purple box. Then he tells you what he did to it.',
        'The Fog claims you cannot find it without peeking into the box. X smiles: “You can — if you walk backwards.”'
      ],
      choice: {
        a: 'I will try numbers until I hit it',
        b: 'I will do the opposite operation',
        ra: 'That works too — try it on the scales! But there is a faster way.',
        rb: '“Exactly! If I added 5, you take away 5.”'
      },
      sim: 'Try a number with the slider — the scales will tell you if it is too much or too little. Then see the opposite operation.',
      idea: {
        title: 'The unknown number',
        text: 'We find the unknown number with the opposite operation: addition is undone by subtraction, multiplication by division.',
        formula: '□ + 5 = 12  ⇒  □ = 12 − 5 = 7'
      },
      challenge: {
        q: 'X thinks of a number. When he {how} {a}, he got {b}. What is the number?',
        plus: 'added to it',
        times: 'multiplied it by',
        hint: 'Walk backwards: do the opposite operation.'
      },
      outro: 'The box opens and there is a crystal inside. X bows: “You are a true number wizard.”'
    }
  },
  sims: {
    tenFrame: { title: 'Two tens', hint: 'Add counters and watch the ten fill up.', add: 'Adding', sub: 'Subtracting', yellow: 'Yellow', teal: 'Blue', have: 'I have', take: 'Take away' },
    shapes: {
      title: 'Shapes', hint: 'Pick a shape and count.', sides: 'Sides', vertices: 'Corners', angles: 'Angles', count: 'Count', wobbly: 'Wobbly', life: 'Found in:',
      names: { 3: 'Triangle', 4: 'Square', 5: 'Pentagon', 6: 'Hexagon', 7: 'Heptagon', 8: 'Octagon', c: 'Circle' },
      things: { 3: 'a pizza slice', 4: 'a window', 5: 'a little house', 6: 'a honeycomb', 7: 'some coins', 8: 'a STOP sign', c: 'a wheel' }
    },
    clock: {
      title: 'Clock', hint: 'Drag the blue hand or use the buttons.', h24: '24 hours',
      oclock: '{h} o’clock', quarterPast: 'quarter past {h}', half: 'half past {h}', quarterTo: 'quarter to {h}', past: '{m} minutes past {h}', to: '{m} minutes to {h}',
      parts: { morning: 'morning', afternoon: 'afternoon', evening: 'evening', night: 'night' }
    },
    money: {
      title: 'Pay exactly', hint: 'Press the coins. Click a coin in the tray to remove it.', tray: 'Paid', paid: 'Paid', change: 'Change', missing: 'Not enough', exact: 'Exact! Coins', empty: 'Empty', newToy: 'Another toy',
      toys: { ball: 'Ball', kite: 'Kite', car: 'Toy car', book: 'Book', yoyo: 'Yo-yo', puzzle: 'Puzzle', robot: 'Robot' }
    },
    pictogram: {
      title: 'Favourite fruit', hint: 'Add votes and change the key.', picto: 'Pictogram', key: '1 picture = {n}', bars: 'Bars', total: 'Total', most: 'Most',
      fruits: { apple: 'Apples', banana: 'Bananas', pear: 'Pears', plum: 'Plums' }
    },
    pattern: { title: 'Numbers by a rule', hint: 'Choose a start and a step, then jump.', rule: 'Rule', start: 'Start', step: 'Step', jump: 'Jump', hide: 'Hide a stone', show: 'Show', add: 'add {n}', sub: 'subtract {n}', double: 'double' },
    fence: { title: 'Perimeter and area', hint: 'Drag the yellow dot in the corner.', area: 'Area (tiles)' },
    units: {
      title: 'Units', hint: 'Choose units and move the sliders.', ladder: 'The ladder of units', bar: 'Big units and the rest',
      u: { km: 'km', m: 'm', cm: 'cm', mm: 'mm', t: 't', kg: 'kg', g: 'g', d: 'day', h: 'h', min: 'min', s: 's' }
    },
    mystery: { title: 'X’s scales', hint: 'Try a number — the scales will give you a hint.', guess: 'My guess', right: 'Got it! The scales are balanced.', heavy: 'Too much — the left side is heavier.', light: 'Too little — the left side is lighter.', inverse: 'The opposite operation', new: 'New box' }
  },
  essence: {
    tenframe: 'Ten is a bridge: make 10 first, then add the rest. That way 8 + 5 becomes 10 + 3.',
    shapes: 'The number of sides gives the shape its name. As many sides, as many corners — even if the shape is wobbly.',
    clock: 'The short hand shows the hour, the long one the minutes. One full turn of the long hand is 60 minutes.',
    piggy: '€1 = 100 cents. Change is the difference between what you hand over and the price.',
    pictogram: 'The key says what one picture is worth. A pictogram and a bar chart tell the same data.',
    patterns: 'Find the rule between two neighbouring numbers — and you will know every next one.',
    fence: 'The perimeter is the path around a shape (the sum of its sides); the area is how many squares fit inside.',
    units: 'To turn a big unit into a small one, multiply: 1 m = 100 cm, 1 kg = 1000 g, 1 h = 60 min.',
    mystery: 'Find the unknown with the opposite operation: + is undone by −, × is undone by ÷.'
  },
  curious: {
    tenframe: 'We have ten fingers, so we count in tens. The Maya counted in twenties — using fingers and toes!',
    shapes: 'Bees build honeycombs out of hexagons because they fill space with no gaps and use the least wax.',
    clock: 'We split the hour into 60 minutes because of the ancient Babylonians — they counted with 60, which divides by many numbers.',
    piggy: 'Since 1 January 2026 Bulgaria pays in euros. The €1 and €2 coins have two colours.',
    pictogram: 'Pictograms are older than letters — the first writing in Egypt and Mesopotamia was made of pictures.',
    patterns: 'Bees, sunflowers and pine cones hide the numbers 1, 1, 2, 3, 5, 8… — the rule is “the sum of the previous two”.',
    fence: 'The Great Wall of China is one of the longest fences in the world — thousands of kilometres long.',
    units: 'The metre was first defined as one ten-millionth of the distance from the North Pole to the equator.',
    mystery: 'The “=” sign was invented in 1557 by Robert Recorde — two parallel lines, because “no two things can be more equal”.'
  },
  missions: {
    'tf-ten': 'Add two numbers that make exactly 10',
    'tf-cross': 'Add two numbers so that you cross ten (for example 7 + 6)',
    'tf-zero': 'When subtracting, take everything away from a number above 10',
    'sh-hex': 'Pick the honeycomb shape',
    'sh-count': 'Count the corners of the octagon',
    'sh-wobbly': 'Make a wobbly pentagon',
    'cl-half': 'Set the clock to half past three',
    'cl-quarter': 'Set the clock to quarter to nine',
    'cl-noon': 'Set the clock to noon — 12:00',
    'mo-exact': 'Pay the exact price of a toy',
    'mo-few': 'Pay exactly with at most 4 coins or notes',
    'mo-ten': 'Put exactly €10 in the tray',
    'pc-tie': 'Make two fruits share first place',
    'pc-scale': 'Make 20 votes in total with the key “1 = 2”',
    'pc-five': 'Change the key to “1 picture = 5”',
    'pa-5': 'Count in fives: start at 5 with a step of 5',
    'pa-100': 'Make a sequence that contains 100',
    'pa-down': 'Make a decreasing sequence and jump all of it',
    'fe-p20': 'Make a garden with a perimeter of 20 m',
    'fe-sq': 'Make a square garden (at least 3 by 3)',
    'fe-a24': 'Turn on the area and make a garden with 24 tiles',
    'un-1500': 'Show 1500 m in kilometres and metres',
    'un-90': 'Show 90 minutes in hours and minutes',
    'un-2500': 'Show 2500 g in kilograms and grams',
    'my-plus': 'Solve a box with addition',
    'my-minus': 'Solve a box with subtraction',
    'my-times': 'Solve a box with multiplication in at most 3 tries'
  }
}
