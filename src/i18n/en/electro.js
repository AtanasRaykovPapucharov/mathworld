// Electronics and logic in the World of Ciphers (round 54). The logic topics follow the ideas of
// "The Elements of Computing Systems" (N. Nisan, S. Schocken, nand2tetris): from NAND to an ALU and memory. { } @ $ | are special.
export default {
  chapters: {
    switches: {
      title: 'Shannon\'s Switches',
      story: [
        'In the Tower Workshop the inventor Iskra has only a battery, a lamp and two switches. The storeroom door opens when the lamp lights up.',
        'The Mist has tangled the wires. Iskra asks: "How do I connect them so that the lamp lights only when both switches are on? And how, if one is enough?"'
      ],
      choice: {
        a: 'Switches one after the other',
        b: 'Switches side by side',
        ra: '"Exactly! One after the other, current flows only if both A and B are closed. That is logical AND."',
        rb: '"Side by side, current finds a way as soon as at least one is closed. That is OR. And how would you make AND?"'
      },
      sim: 'Press switches A and B. Toggle between "Series" and "Parallel" and go through all four rows of the table.',
      idea: {
        title: 'Circuits that compute',
        text: 'A closed switch is 1, an open one is 0. Connected in series, two switches let current through only if both are 1: that is AND (A · B). Connected in parallel, one is enough: that is OR (A + B). In 1937 Claude Shannon showed that any logical problem can be solved with switches this way.',
        formula: 'series: A · B,  parallel: A + B'
      },
      challenge: {
        q: 'The switches are connected {mode}. A = {A}, B = {B}. Is the lamp on?',
        hint: 'In series both are needed (AND), in parallel one is enough (OR).'
      },
      outro: 'The lamp lights up and the storeroom door opens. Iskra hands you a crystal with a little spark inside.'
    },
    gates: {
      title: 'Logic Gates',
      story: [
        'The storeroom holds little boxes with two inputs and one output. Each is labelled AND, OR, NOT, XOR, NAND or NOR. Inside are a few transistors.',
        'The Mist has erased what each box does. Iskra: "Let\'s test them! We feed in 0s and 1s and write a table."'
      ],
      choice: {
        a: 'XOR is like OR',
        b: 'XOR is different from OR',
        ra: '"Almost. XOR gives 1 only when the inputs differ. For 1 and 1, OR gives 1 but XOR gives 0."',
        rb: '"Exactly! XOR (exclusive or) asks "are they different?". For 1 and 1 it gives 0."'
      },
      sim: 'Pick a gate and click inputs A and B. The table below shows all rows, the bright one is the current one.',
      idea: {
        title: 'Truth tables',
        text: 'A logic gate is a function of 0s and 1s. AND gives 1 only if all inputs are 1, OR gives 1 if at least one is 1, NOT flips. XOR is 1 when the inputs differ. NAND and NOR are AND and OR with an inverted output. A truth table lists the output for every combination of inputs: with two inputs there are 2² = 4.',
        formula: 'A · B,  A + B,  ¬A,  A ⊕ B'
      },
      challenge: {
        q: 'Gate {g} has inputs A = {A}, B = {B}. What is the output (0 or 1)?',
        hint: 'AND: 1 only for 1 and 1. OR: 0 only for 0 and 0. XOR: 1 when different. NAND and NOR: inverted AND and OR.'
      },
      outro: 'Every box gets a label. Iskra hands you a crystal engraved with a table of zeros and ones.'
    },
    nand: {
      title: 'Everything from NAND',
      story: [
        'Iskra\'s storeroom is almost empty: only NAND boxes are left. But the new machine needs NOT, AND, OR and XOR.',
        '"Don\'t worry," Iskra laughs. "You can build anything from NAND. Even a whole computer."'
      ],
      choice: {
        a: 'I\'ll connect both NAND inputs together',
        b: 'It is impossible without AND and NOT',
        ra: '"Well done! NAND(A, A) = NOT A. And once you have NOT, AND is a NAND followed by a NOT."',
        rb: '"It is possible! Try joining both inputs of one NAND and see what you get."'
      },
      sim: 'Choose which gate to build from NAND. Click A and B until you have gone through every row: the green tick shows the circuit works like the real gate.',
      idea: {
        title: 'Functional completeness',
        text: 'NAND gives 0 only when both inputs are 1. Everything can be built from it: NOT A = NAND(A, A), AND = NOT(NAND), OR = NAND(NOT A, NOT B), XOR from four NANDs. So a whole computer can be built from a single kind of gate. That is how the nand2tetris course starts: from NAND to Tetris.',
        formula: '¬A = ¬(A · A),  A + B = ¬(¬A · ¬B)'
      },
      challenge: {
        q: 'Work out the output of the circuit {e}. NAND gives 0 only when both inputs are 1.',
        hint: 'Work from the inside out: first the inner NANDs, then the outer one.'
      },
      outro: 'A whole machine grows from a pile of identical boxes. Iskra hands you a crystal shaped like a small letter D, the sign of NAND.'
    },
    boolean: {
      title: 'Boole\'s Expressions',
      story: [
        'George Boole wrote logic as algebra: instead of numbers there are only 0 and 1, and instead of plus and times there are OR and AND.',
        'The Mist has left only truth tables. Iskra must build a circuit from a table. "First an expression," she says, "then we\'ll shorten it."'
      ],
      choice: {
        a: 'For each row with 1 I\'ll write a product and add them up',
        b: 'I\'ll guess the expression',
        ra: '"That is exactly the canonical form! Then we merge rows that differ in only one variable, and the expression gets shorter."',
        rb: '"You could, but there is a sure way: every row with 1 gives one product. Try it."'
      },
      sim: 'Click in column f to make your own function, or pick a ready one. See the canonical and the shortest expression and how many letters you saved.',
      idea: {
        title: 'Canonical form and De Morgan\'s laws',
        text: 'Every logic function can be written with AND, OR and NOT only: for each row where f = 1 write a product of the variables (with a bar if they are 0) and add the products up. The expression can be shortened: x·y·z + x·y·¬z = x·y. De Morgan\'s laws say how NOT passes through a bracket: AND becomes OR and vice versa.',
        formula: '¬(x · y) = ¬x + ¬y,  ¬(x + y) = ¬x · ¬y'
      },
      challenge: {
        q: 'In how many of the 8 rows of the truth table does f(x, y, z) = {e} equal 1?',
        hint: 'Go through the rows 000, 001, … 111, or think: a variable missing from the expression doubles the count.'
      },
      outro: 'The circuit built from the table works the first time. Iskra hands you a crystal with a bar on top, the sign of negation.'
    },
    adder: {
      title: 'The Adding Machine',
      story: [
        'The Old Counter\'s abacus is broken and the storeroom must count its stock. Iskra decides to build a machine that adds binary numbers.',
        '"Adding two bits is easy," she says. "The hard part is the carry, like 9 + 1 in decimal."'
      ],
      choice: {
        a: '1 + 1 = 2, so I write 2',
        b: '1 + 1 = 10 in binary',
        ra: '"There is no digit 2 in binary. 1 + 1 = 10: you write 0 and carry 1."',
        rb: '"Exactly! You write 0 and carry 1. The sum of two bits is XOR, the carry is AND."'
      },
      sim: 'Click the bits of A and B. Follow the orange carry flowing right to left through the adders. Make a sum bigger than 15.',
      idea: {
        title: 'Half adder and full adder',
        text: 'A half adder adds two bits: the sum is a ⊕ b, the carry is a · b. A full adder also adds the carry from the previous bit. Four full adders side by side add 4-bit numbers, and 16 or 64 of them do the same in a processor. If the sum does not fit, the last carry "falls off": that is overflow.',
        formula: 's = a ⊕ b ⊕ c,  c′ = a · b + c · (a ⊕ b)'
      },
      challenge: {
        q: 'Add the binary numbers {a} + {b}. Write the answer in binary.',
        hint: 'Add from right to left: 1 + 1 = 10, write 0 and carry 1. You can check in decimal too.'
      },
      outro: 'The machine counts without a mistake, bit by bit. Iskra hands you a crystal with eight tiny lights.'
    },
    twos: {
      title: 'Minus without a Minus',
      story: [
        'Iskra\'s machine can add but not subtract, and sometimes stock in the storeroom goes down. Negative numbers with 0 and 1?',
        'The Old Counter remembers a car odometer: 0000 minus 1 makes 9999. "What if with bits −1 is 1111?"'
      ],
      choice: {
        a: 'I\'ll put a sign bit in front',
        b: 'I\'ll use the circle like an odometer',
        ra: '"A sign bit works, but then there is +0 and −0 and the adder has to be rebuilt. There is a cleverer way."',
        rb: '"Exactly! That is two\'s complement: −1 is 1111, −2 is 1110. And the old adder subtracts without any change."'
      },
      sim: 'Click the bits or press "+1" and watch the circle. Press "−x" to flip the bits and add 1, then "x + (−x)".',
      idea: {
        title: 'Two\'s complement',
        text: 'In n bits the top bit is "worth" −2ⁿ⁻¹ and the others are positive. In 4 bits the numbers go from −8 to 7, in 8 bits from −128 to 127. To get −x, flip all the bits and add 1. That works because x + ¬x = 111…1, adding 1 more gives 1000…0, and the leading 1 does not fit and falls off. What is left is 0.',
        formula: '−x = ¬x + 1'
      },
      challenge: {
        q: 'Which number is written in 8-bit two\'s complement as {bits}?',
        hint: 'The first bit is worth −128, the rest as usual: 64, 32, 16, 8, 4, 2, 1.'
      },
      outro: 'Stock in the storeroom can now go down too. Iskra hands you a crystal that glows with a minus on one side and a plus on the other.'
    },
    alu: {
      title: 'The Heart of the Processor',
      story: [
        'Iskra already has an adder, negation and AND. Now she wants one box that does everything and obeys commands.',
        '"Six switches," she says. "With them the same circuit adds, subtracts, counts up and down."'
      ],
      choice: {
        a: 'A separate circuit for each operation',
        b: 'One circuit and a little control',
        ra: '"Possible, but it gets heavy. The trick is that x − y = NOT(NOT x + y). The same parts do many jobs."',
        rb: '"Exactly! You zero and flip the inputs, choose + or AND, and finally flip the output. Six bits give 18 useful operations."'
      },
      sim: 'Move x and y and toggle zx, nx, zy, ny, f and no. Below it says what the ALU computes. Or pick an operation from the list and see which bits it needs.',
      idea: {
        title: 'Arithmetic logic unit',
        text: 'The ALU is the computing heart of the processor. Here it has six control bits: zx and zy zero the inputs, nx and ny flip them, f chooses between x + y and x AND y, no flips the result. The flags zr and ng say whether the result is 0 or negative. This is the ALU of the Hack computer from "The Elements of Computing Systems".',
        formula: 'x − y = ¬(¬x + y)'
      },
      challenge: {
        q: 'The ALU control bits are zx nx zy ny f no = {bits}. What is out for x = {x} and y = {y}?',
        hint: 'Check in the simulation which function these bits give, then compute with the numbers.'
      },
      outro: 'The six switches click and the box adds, subtracts and compares. Iskra hands you a crystal with six tiny windows.'
    },
    flipflop: {
      title: 'One Bit of Memory',
      story: [
        'The machine computes fast but forgets everything at once. As soon as you let go of the button, the answer disappears.',
        'Iskra connects two NOR gates crosswise: each output goes into the other. "Now it will remember, even when the button is released."'
      ],
      choice: {
        a: 'The cross connection makes memory',
        b: 'Memory needs a battery inside',
        ra: '"Exactly! The outputs keep each other going. A pulse on S stores 1, a pulse on R stores 0."',
        rb: '"Power is needed, but the secret is feedback: the outputs keep each other going."'
      },
      sim: 'In "Latch" press S and release it: Q stays 1. Then R. In "Register" set in and load and press "Tick": out changes only on a tick and only if load = 1.',
      idea: {
        title: 'Latch and register',
        text: 'A latch of two cross-coupled NORs remembers one bit. Computers use a clocked D flip-flop: on every tick of the clock the output becomes the input from the moment before, Q(t + 1) = D(t). A register adds a load bit: if load = 1 it stores the new value, otherwise it keeps the old one. Many registers side by side make RAM.',
        formula: 'Q(t + 1) = D(t)'
      },
      challenge: {
        q: 'A 1-bit register starts with out = 0. On each tick (load, in) arrive: {seq}. What is out at the end?',
        hint: 'With load = 1 out becomes in, with load = 0 out does not change.'
      },
      outro: 'The Q light stays on even when all buttons are released. Iskra hands you a crystal with one bit locked inside.'
    },
    led: {
      title: 'The LED and the Resistor',
      story: [
        'Iskra wants an indicator light for the machine: a red LED that uses little current. She connects it straight to a 9 V battery and pfff! The LED burns out.',
        '"It needs a guard," she says and picks up a resistor. But how many ohms?'
      ],
      choice: {
        a: 'Bigger resistor, smaller current',
        b: 'The resistor only gets in the way',
        ra: '"Exactly! The resistor limits the current. The LED takes about 2 V and the rest drops across the resistor."',
        rb: '"Without it the current is huge and the LED burns out. The resistor protects the LED."'
      },
      sim: 'Choose a battery, an LED colour and a resistor. The green bar shows the current: about 20 mA is ideal. Above 30 mA the LED burns out (feel free to try, it is free here).',
      idea: {
        title: 'Limiting the current',
        text: 'An LED keeps an almost constant voltage: about 2 V for red and yellow, about 3.2 V for blue and white. The rest of the voltage drops across the resistor, and the current is the same around the whole loop. From Ohm\'s law: R = (U − U_LED) / I. For an ordinary LED, I ≈ 20 mA.',
        formula: 'R = (U − U_LED) / I'
      },
      challenge: {
        q: 'Battery {U} V, LED voltage {UL} V and desired current {I} mA. What resistor is needed (in Ω)?',
        hint: 'Subtract the LED voltage from the battery voltage and divide by the current in amperes (20 mA = 0.02 A).'
      },
      outro: 'The red light glows calm and warm. Iskra hands you a crystal that flashes red.'
    },
    divider: {
      title: 'The Voltage Divider',
      story: [
        'The machine has a 9 V battery, but its sensor needs less. Iskra puts two resistors one after the other and measures in the middle.',
        '"Voltage is shared like a pie," she says. "The bigger slice goes to the bigger resistance."'
      ],
      choice: {
        a: 'Two equal resistors split it in half',
        b: 'Voltage is always split in half',
        ra: '"Exactly! With R₁ = R₂ the middle is at U/2. With different resistors the split follows their ratio."',
        rb: '"Only when they are equal. Try different R₁ and R₂."'
      },
      sim: 'Move U, R₁ and R₂ and watch the voltmeter. Find U/2 and U/3. Then replace R₂ with a light sensor and dim the light: the night lamp switches on.',
      idea: {
        title: 'Voltage divider',
        text: 'The same current I = U / (R₁ + R₂) flows through both resistors, so U₂ = I · R₂. The voltage is shared in proportion to the resistances. If R₂ is a sensor (a light-dependent resistor or a thermistor), U₂ changes with light or temperature: that is how night lamps and thermometers work.',
        formula: 'U₂ = U · R₂ / (R₁ + R₂)'
      },
      challenge: {
        q: 'Divider: U = {U} V, R₁ = {R1} kΩ, R₂ = {R2} kΩ. What is the voltage U₂ across R₂ (in V)?',
        hint: 'U₂ = U · R₂ / (R₁ + R₂). The kΩ units cancel.'
      },
      outro: 'The sensor gets exactly what it needs. Iskra hands you a crystal split into two bright halves.'
    },
    transistor: {
      title: 'The Transistor Switch',
      story: [
        'Iskra wants the machine\'s little button to start a big motor. But the button is delicate and cannot take a strong current.',
        'She picks up a small black transistor with three legs. "A small current into the base opens a big current through the collector," she explains.'
      ],
      choice: {
        a: 'The transistor amplifies the current',
        b: 'The transistor creates energy',
        ra: '"Exactly! The small current controls a big one, β times bigger. The energy comes from the battery."',
        rb: '"There is no energy from nothing. It comes from the battery, the transistor only controls how much flows."'
      },
      sim: 'Move the base current. See the three states: cut off (no current), amplifying (along the line) and saturated (the lamp at full). Change β too.',
      idea: {
        title: 'Amplifier and switch',
        text: 'In an NPN bipolar transistor a small base current lets a β times bigger current flow into the collector (β ranges from a few tens to a few hundred). When the load cannot take more current, the transistor is saturated and acts as a closed switch. With no base current it is an open switch. Billions of such switches on a chip make the logic gates.',
        formula: 'I_C = β · I_B'
      },
      challenge: {
        q: 'A transistor has β = {beta}. {IB} μA flows into the base. What is the collector current in mA (without saturation)?',
        hint: 'Multiply the base current by β and convert from μA to mA (1000 μA = 1 mA).'
      },
      outro: 'With one light touch the motor starts humming. Iskra hands you a crystal with three golden legs.'
    },
    capacitor: {
      title: 'The Capacitor and Time',
      story: [
        'Iskra wants the machine\'s light to fade slowly, not all at once. She adds a capacitor, a small tank for charge.',
        '"It fills fast at first and slower and slower at the end," she says. "Like a glass under a thin stream when the bottom has a hole."'
      ],
      choice: {
        a: 'Bigger resistor, slower charging',
        b: 'The resistor does not affect the time',
        ra: '"Exactly! The time is set by τ = R · C. Twice the resistor, twice as slow."',
        rb: '"It does! The resistor limits the current that fills the capacitor. Try it."'
      },
      sim: 'Press "Charge" and watch the curve. The orange line is 63%: the curve crosses it exactly at t = τ. Then "Discharge". Change R and C.',
      idea: {
        title: 'RC circuit',
        text: 'A capacitor charges through a resistor following U(t) = U₀ · (1 − e^(−t/τ)), where τ = R · C is the time constant. After τ it reaches 63% of U₀, after 5τ it is almost full. Discharging is exponential too. RC circuits are found in camera flashes, timers and blinking lights.',
        formula: 'U(t) = U₀ · (1 − e^(−t/τ)),  τ = R · C'
      },
      challenge: {
        q: 'R = {R} kΩ, C = {C} μF. What is the time constant τ in seconds?',
        hint: 'τ = R · C. 1 kΩ = 1000 Ω, 1 μF = 0.000001 F, so kΩ · μF = milliseconds.'
      },
      outro: 'The light fades slowly, like a sunset. Iskra hands you a crystal that keeps glowing a little even after you let go.'
    }
  },
  sims: {
    sw: { title: 'Switches and a lamp', hint: 'Press the switches.', series: 'Series', parallel: 'Parallel', mSeries: 'in series', mParallel: 'in parallel', on: 'On', off: 'Off' },
    gates: { title: 'Logic gates', hint: 'Click the inputs.', tried: 'Tried', g: { not: 'NOT', and: 'AND', or: 'OR', xor: 'XOR', nand: 'NAND', nor: 'NOR' } },
    nand: { title: 'Everything from NAND', hint: 'Go through every row.', check: 'Check', built: 'Built' },
    bool: { title: 'From table to expression', hint: 'Click column f.', canon: 'Canonical form', min: 'Shortest form', cost: '{t} terms, {l} letters', saved: '{n} letters saved', dm: 'De Morgan\'s laws', clear: 'Clear', p: { maj: 'Majority', par: 'Parity', and: 'AND of all three', mux: 'Selector (multiplexer)' } },
    adder: { title: '4-bit adder', hint: 'Click the bits.', over: 'overflow', random: 'Random', rule: 'HA is a half adder (no incoming carry), FA is a full adder. The sum bit is the XOR of the inputs, and the carry is 1 when at least two of the three inputs are 1.' },
    twos: { title: 'Two\'s complement', hint: 'Flip the bits and add 1.', unsigned: 'Unsigned', signed: 'Signed' },
    alu: { title: 'A six-bit ALU', hint: 'Toggle the control bits.', computes: 'The ALU computes: out = {f}', unknown: 'This combination is not one of the 18 useful functions', preset: 'Function', found: 'Functions found' },
    ff: { title: 'Memory from logic', hint: 'Press S, then R.', latch: 'Latch', reg: 'Register', tick: 'Tick', ticks: 'ticks: {n}', n: { set: 'S = 1: stores 1', reset: 'R = 1: stores 0', hold: 'S = R = 0: remembers Q = {q}', both: 'S = R = 1: forbidden, both outputs are 0' } },
    led: { title: 'LED and resistor', hint: 'Choose a resistor.', burnt: 'Burnt out!', newLed: 'New LED', ideal: 'current: ideally about 20 mA', need: 'For 20 mA you need R ≈ {r} Ω', c: { red: 'red', yellow: 'yellow', blue: 'blue', white: 'white' } },
    div: { title: 'Voltage divider', hint: 'Move R₁ and R₂.', fixed: 'Two resistors', ldr: 'With a light sensor', light: 'Light', lamp: 'Night lamp', on: 'on', off: 'off' },
    tr: { title: 'NPN transistor', hint: 'Move the base current.', sat: 'saturation', z: { off: 'Cut off: no current', act: 'Amplifying: β times the base current', sat: 'Saturated: acts as a closed switch' } },
    cap: { title: 'Charging a capacitor', hint: 'Press "Charge".', charge: 'Charge', discharge: 'Discharge' }
  },
  essence: {
    switches: 'Switches in series are AND, in parallel they are OR: that is how electricity computes logic.',
    gates: 'Every logic gate is a table: for each combination of 0s and 1s at the input it gives 0 or 1 at the output.',
    nand: 'Any logic circuit, even a whole computer, can be built from NAND alone.',
    boolean: 'Every truth table is a sum of products; De Morgan\'s laws swap AND and OR under negation.',
    adder: 'The sum of two bits is XOR, the carry is AND; a chain of full adders adds numbers with many bits.',
    twos: 'In two\'s complement −x = ¬x + 1, and one and the same adder both adds and subtracts.',
    alu: 'Six control bits turn one circuit into 18 operations: from 0 and 1 to x + y, x − y, x AND y and x OR y.',
    flipflop: 'Feedback makes memory: a latch keeps one bit, and with a clock and load it becomes a register.',
    led: 'The resistor limits the current through the LED: R = (U − U_LED) / I.',
    divider: 'Two resistors split the voltage in the ratio of their resistances: U₂ = U · R₂ / (R₁ + R₂).',
    transistor: 'A small base current controls a β times bigger collector current; when saturated, the transistor is a switch.',
    capacitor: 'A capacitor charges exponentially with time constant τ = R · C: 63% after τ, almost full after 5τ.'
  },
  curious: {
    switches: 'Claude Shannon wrote this idea in his master\'s thesis in 1937, at the age of 21. It is often called one of the most important master\'s theses of the 20th century.',
    gates: 'George Boole published "The Laws of Thought" in 1854, almost a hundred years before the first electronic computers.',
    nand: 'The Apollo Guidance Computer, which helped people land on the Moon, was built entirely from NOR gates, which are complete just like NAND.',
    boolean: 'Augustus De Morgan was a friend and contemporary of Boole and supported his work. His laws are taught today in every programming course.',
    adder: 'Konrad Zuse built the Z1 (1938), a mechanical computer that worked in binary with thousands of metal plates instead of transistors.',
    twos: 'Most modern processors store whole numbers in two\'s complement. That is why in an 8-bit variable 127 + 1 gives −128.',
    alu: 'The first commercial microprocessor, the Intel 4004 of 1971, was 4-bit and had about 2300 transistors. Today\'s processors have billions.',
    flipflop: 'The flip-flop was invented in 1918 by William Eccles and Frank Jordan using vacuum tubes, long before transistors.',
    led: 'The first visible-light (red) LED was made by Nick Holonyak in 1962. The blue LED, without which there are no white lamps, earned the 2014 Nobel Prize in Physics.',
    divider: 'Many sensors work as a divider: their resistance changes with temperature or light, and a microcontroller measures the voltage in the middle.',
    transistor: 'The transistor was invented at Bell Labs in 1947. Bardeen, Brattain and Shockley received the Nobel Prize in Physics in 1956.',
    capacitor: 'The first capacitor was the Leyden jar (1745–1746): a glass jar lined with metal foil inside and out.'
  },
  missions: {
    'sw-series': 'Light the lamp with switches in series', 'sw-par': 'Light it in parallel with just one switch', 'sw-table': 'Go through all four rows for both connections',
    'gt-all': 'Try all six gates', 'gt-xor': 'Get 1 at the XOR output', 'gt-nand': 'Get 0 at the NAND output',
    'nd-not': 'Build NOT from NAND', 'nd-or': 'Check OR made of three NANDs', 'nd-xor': 'Check XOR made of four NANDs',
    'bl-own': 'Make your own function with at least two ones', 'bl-maj': 'Make the "majority" function yourself', 'bl-min': 'Find a function that can be shortened',
    'ad-carry': 'Make an addition with a carry', 'ad-15': 'Get a sum of 15', 'ad-over': 'Cause an overflow (over 15)',
    'tc-neg': 'Flip the sign of a positive number', 'tc-zero': 'Check that x + (−x) = 0', 'tc-min': 'Reach the smallest number',
    'al-sub': 'Make the ALU compute x − y', 'al-neg': 'Make the ALU compute −x or −y', 'al-many': 'Discover at least 8 functions',
    'ff-hold': 'Store 1 with S and keep it', 'ff-reset': 'Erase it with R', 'ff-keep': 'Keep 1 in the register while in is 0',
    'led-on': 'Light the LED with 5–25 mA', 'led-exact': 'At 9 V make a current of 18–22 mA', 'led-burn': 'Burn out one LED (only here!)',
    'dv-half': 'Get U₂ = U/2', 'dv-third': 'Get U₂ = U/3', 'dv-night': 'Switch on the night lamp with the light sensor',
    'tr-off': 'Cut off the transistor (no base current)', 'tr-act': 'Keep the collector current between 20% and 80% of the maximum', 'tr-sat': 'Reach saturation with a small base current',
    'cp-tau': 'Charge the capacitor to 63%', 'cp-full': 'Charge it almost fully (99%)', 'cp-empty': 'Discharge it after charging'
  }
}
