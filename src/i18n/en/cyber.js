// The World of Codes, cryptography and cybernetics, grades 5–11. The characters { } @ $ | are special in vue-i18n.
export default {
  world: {
    name: 'The World of Codes',
    tagline: 'Where secrets are kept with maths, current becomes logic and machines learn.',
    desc: 'An island of lamps, locks and robots. In the Tower Workshop a whole computer is assembled from LEDs, transistors and logic gates. Here numbers keep secrets, fix their own errors, steer machines and even learn like neurons.'
  },
  curiousWorld: 'The word “cybernetics” comes from the Greek kybernētēs, helmsman. Norbert Wiener used it in 1948 for the science of control and communication “in the animal and the machine”: how a living thing or a machine takes in information, compares it with a goal and corrects what it does.',
  boss: { name: 'The Enigma', taunt: 'My ciphers have more keys than there are stars in the sky. You will never read my messages!' },
  chapters: {
    binary: {
      title: 'The Binary Lamps',
      story: [
        'In the City of Codes every house has eight lamps in the window. Bit the watchman explains that this is how people write numbers, only with “on” and “off”.',
        'The Fog laughs: “With two digits you cannot write the number 200!”'
      ],
      choice: {
        a: 'You can, each lamp is worth twice its neighbour',
        b: 'You cannot, you need ten different digits',
        ra: '“Exactly! 128, 64, 32, 16, 8, 4, 2, 1, with these you can make any number from 0 to 255.”',
        rb: 'Bit winks: “I thought so too, until I tried. Come and see.”'
      },
      sim: 'Switch the lamps on and off to make the number Bit asks for. Try writing the letter A (65).',
      idea: {
        title: 'The binary number system',
        text: 'Binary has only two digits: 0 and 1. Each place is worth twice the place to its right: 1, 2, 4, 8, 16… Eight such digits (bits) make one byte, numbers from 0 to 255. Computers store everything this way: numbers, letters (A = 65), pictures and sound.',
        formula: '1011₂ = 8 + 0 + 2 + 1 = 11'
      },
      challenge: {
        q: 'Which decimal number is written in binary as {b}?',
        hint: 'The rightmost digit is worth 1, the next 2, then 4, 8, 16, 32… Add up the values of the ones.'
      },
      outro: 'All the lamps in the city blink in rhythm. Bit hands you a crystal that flashes like a byte.'
    },
    caesar: {
      title: 'Caesar’s Cipher',
      story: [
        'More than 2,000 years ago Julius Caesar wrote secret letters to his generals. He replaced every letter with the one three places further along the alphabet.',
        'The Fog has intercepted one such letter. But Ada the codebreaker says there are so few keys that the letter will be read.'
      ],
      choice: {
        a: 'I will try all the keys one by one',
        b: 'Without the key it cannot be read',
        ra: '“Exactly! There are only as many keys as there are letters in the alphabet. Try them all, one will give sensible text.”',
        rb: 'Ada smiles: “The key is just one number. How many different numbers can there be?”'
      },
      sim: 'Turn the disc to encrypt your own message. Then in “Crack it!” find the key of the intercepted letter.',
      idea: {
        title: 'A shift cipher',
        text: 'In Caesar’s cipher every letter moves k places forward in the alphabet, and after the last letter you start again from the beginning. This is “modular arithmetic”: (x + k) mod 26. The cipher is very weak, there are only as many keys as letters.',
        formula: 'cipher = (x + k) mod 26'
      },
      challenge: {
        q: 'The letters are numbered 0 to 25. Caesar shifts each number by k = {k}: x → (x + k) mod 26. What is the encrypted number of letter number {x}?',
        hint: 'Add {x} + {k}. If the result is 26 or more, subtract 26.'
      },
      outro: 'The letter is read, the Fog hides the key under the stone by the well. Ada hands you a crystal with a tiny wheel of letters.'
    },
    twenty: {
      title: 'Twenty Questions',
      story: [
        'Chatterbox the machine has thought of a number from 1 to a million. It answers only “yes” or “no”.',
        'The Fog says it will take thousands of questions. Claude, the young engineer, claims 20 are enough.'
      ],
      choice: {
        a: 'Each time I split the possible numbers in half',
        b: 'I ask about the numbers one by one',
        ra: '“Exactly! Each yes-or-no answer carries at most one bit of information, if it splits the possibilities in half. 2²⁰ is more than a million.”',
        rb: 'That could take up to a million questions… Claude shows you a smarter way.'
      },
      sim: 'Ask “is it bigger than…?” and watch the blue strip shrink. Can you guess with the fewest questions? Try with a million too.',
      idea: {
        title: 'Information is measured in bits',
        text: 'One bit is the answer to one yes-or-no question that splits the possibilities in half. With n questions you can tell apart 2ⁿ possibilities. So for N possibilities ⌈log₂ N⌉ questions are enough: 7 for 100 numbers, 20 for a million.',
        formula: 'questions = ⌈log₂ N⌉'
      },
      challenge: {
        q: 'Someone has picked one of {N} numbers. How many yes-or-no questions are always enough to guess it?',
        hint: 'Find the smallest n with 2ⁿ ≥ {N}.'
      },
      outro: 'Chatterbox blinks: “20 questions, and you got me!” Claude hands you a crystal with a single bit inside.'
    },
    freq: {
      title: 'Frequency Analysis',
      story: [
        'In Baghdad more than 1,100 years ago the scholar al-Kindi noticed something: in any long text some letters appear far more often than others.',
        'The Fog has encrypted a long letter with an unknown key. Al-Kindi says the letters themselves will give the secret away.'
      ],
      choice: {
        a: 'I will count how often each letter appears',
        b: 'I will wait for someone to tell me the key',
        ra: '“Exactly! The most common letter in the cipher is almost certainly the most common letter in the language. That gives you the shift.”',
        rb: 'Al-Kindi shakes his head: “The letters already tell you everything. You only have to count them.”'
      },
      sim: 'Look at the cipher’s bars. Turn on the comparison with the language and shift until the bars line up, then the text becomes readable.',
      idea: {
        title: 'Frequency analysis',
        text: 'Every language has its letter frequencies, in English the commonest are “e”, “t”, “a”, “o”. Ciphers that always replace a letter with the same letter keep these frequencies. So counting letters breaks them. Ciphers with many keys were later invented to defeat this.',
        formula: 'frequency = count / all letters · 100 %'
      },
      challenge: {
        q: 'In an encrypted text of {n} letters one letter appears {k} times. What is its frequency as a percentage?',
        hint: 'Divide {k} by {n} and multiply by 100.'
      },
      outro: 'The Fog’s letter reads like an open book. Al-Kindi hands you a crystal with a tiny bar chart.'
    },
    thermostat: {
      title: 'Feedback',
      story: [
        'It is cold in the House of Machines. Norbo the caretaker turns the heater to full power and leaves, an hour later the room is as hot as a desert.',
        'The Fog sniggers: “The machine does not know when to stop!” But Norbo has an idea: what if the machine measured the temperature itself?'
      ],
      choice: {
        a: 'The machine measures and turns the heater down itself',
        b: 'Someone stands by the heater all day',
        ra: '“Exactly! That is feedback: measure, compare with the goal and correct. Thermostats, fridges and even your body work like this.”',
        rb: 'You would get tired… Norbo shows you the machine that thinks for itself.'
      },
      sim: 'Try “manual” first, then “on/off” and “proportional”. Open the window and see which mode brings the temperature back by itself.',
      idea: {
        title: 'Cybernetics and feedback',
        text: 'A feedback controller measures the output (the temperature), compares it with the goal and decides what to do from the difference (the error). An on/off thermostat simply switches on and off; a proportional controller gives as much power as the error is large: P = K · (goal − current). Without feedback a machine does not notice changes, like an open window.',
        formula: 'P = K · (goal − current)'
      },
      challenge: {
        q: 'The desired temperature is {a} °C and the room is at {b} °C. A proportional controller gives power P = {k} %/°C · (desired − current). What is P in percent?',
        hint: 'First find the error {a} − {b}, then multiply it by {k}.'
      },
      outro: 'The room is exactly 21 °C, even with the window open. Norbo hands you a crystal in which a tiny needle always returns to the middle.'
    },
    life: {
      title: 'The Game of Life',
      story: [
        'The mathematician John Conway drew a grid of squares and made up three rules. Nothing more.',
        'The Fog says nothing interesting can come from three rules. But “creatures” began to crawl across the grid…'
      ],
      choice: {
        a: 'Simple rules can make something complex',
        b: 'Simple rules only give boring things',
        ra: '“Exactly! This is called self-organisation. The glider crawls across the grid, and the “gun” keeps giving birth to new gliders.”',
        rb: 'Start the game and watch, you may change your mind.'
      },
      sim: 'Start the glider and the gun. Then draw your own creature with your finger and see what happens after 30 generations.',
      idea: {
        title: 'A cellular automaton',
        text: 'Each cell is alive or dead. In the next generation: a live cell with 2 or 3 live neighbours survives; a dead cell with exactly 3 live neighbours comes alive; all others die or stay dead. From these rules come shapes that blink, crawl and even build new ones. Scientists use such models to study how complexity grows from simplicity.',
        formula: 'survives: 2–3 neighbours · born: 3'
      },
      challenge: {
        q: 'A {state} cell has {n} live neighbours. What happens to it in the next generation?',
        hint: 'A live cell survives only with 2 or 3 neighbours. A dead cell comes alive only with exactly 3.'
      },
      outro: 'Gliders crawl across the grid as the gun fires them one after another. Conway hands you a crystal with a tiny blinking pulsar.'
    },
    dh: {
      title: 'The Secret of Mixed Colours',
      story: [
        'Ina and Bobo want to agree on a shared secret word. But every letter between them passes through the hands of nosy Eve.',
        'The Fog is delighted: “Whatever they send, Eve will see it!” But Ina has a box of paints.'
      ],
      choice: {
        a: 'Each mixes a secret paint into a shared one and sends the mix',
        b: 'They send the secret directly, but quickly',
        ra: '“Exactly! Paints mix easily but cannot be separated. In the end both get the same colour, and Eve does not.”',
        rb: 'However quick it is, Eve will still see it. Ina shows you the paint trick.'
      },
      sim: 'Pick Ina’s and Bobo’s secret colours and see how they reach the same shared colour. Then try numbers and a large prime p.',
      idea: {
        title: 'Diffie–Hellman key exchange',
        text: 'Ina and Bobo openly agree on a number g and a prime p. Ina secretly picks a and sends A = gᵃ mod p; Bobo picks b and sends B = gᵇ mod p. Ina computes Bᵃ mod p, Bobo computes Aᵇ mod p, and both get the same gᵃᵇ mod p. Eve sees A and B, but to find a she would have to try a huge number of possibilities.',
        formula: 's = (gᵇ)ᵃ = (gᵃ)ᵇ mod p'
      },
      challenge: {
        q: 'Ina picks the secret number a = {a}. The shared numbers are g = {g} and p = {p}. What number A = gᵃ mod p does she send?',
        hint: 'Work out {g} to the power {a} and find the remainder when divided by {p}.'
      },
      outro: 'Ina and Bobo whisper their shared secret while Eve stares at two useless mixtures. Bobo hands you a crystal with two keys that fit one lock.'
    },
    hamming: {
      title: 'The Self-Correcting Code',
      story: [
        'A space probe sends pictures from Saturn. On the way, cosmic rays sometimes flip a bit, a 0 becomes a 1.',
        'The Fog loves the broken pictures. But Richard the engineer adds 3 extra bits to every 4, and the pictures arrive intact.'
      ],
      choice: {
        a: 'The extra bits show where the error is',
        b: 'The extra bits only make the message longer',
        ra: '“Exactly! Each parity bit guards a group of bits. Which groups “light up” tells exactly which bit was flipped.”',
        rb: 'It is longer, but worth it. Richard shows you how the three circles find the error.'
      },
      sim: 'Choose 4 bits and send them. Press “Noise” or flip a bit with your finger, the circles show where the error is. Try two errors too.',
      idea: {
        title: 'The Hamming code',
        text: 'Three parity bits are added to 4 data bits. Each parity bit makes the number of ones in its group even. If one bit flips, exactly the groups containing it become odd, and the position of the wrong bit is the sum p₁·1 + p₂·2 + p₃·4. With two errors the code gets confused, that is why probes use even stronger codes.',
        formula: 'error at position p₁ + 2p₂ + 4p₃'
      },
      challenge: {
        q: 'The bits are {bits}. Which parity bit (0 or 1) must you add so that the total number of ones is even?',
        hint: 'Count the ones. If the count is even, add 0; if odd, add 1.'
      },
      outro: 'The picture of Saturn arrives whole, ring by ring. Richard hands you a crystal with three interlocking circles.'
    },
    robot: {
      title: 'The Line-Following Robot',
      story: [
        'On the Machine Track, Wheelie the robot must follow a white line. It can only see how far it is to the side of it.',
        'The Fog has sharpened the bends. Wheelie either falls behind or wobbles and leaves the track.'
      ],
      choice: {
        a: 'The further off it is, the harder it turns',
        b: 'It always turns by the same angle',
        ra: '“Exactly! That is a proportional controller. And if it also watches how fast the error changes, the wobbling stops.”',
        rb: 'Then it will turn needlessly on straights and too little on sharp bends. Try a controller.'
      },
      sim: 'Set Kp and start the robot. Raise the speed, it starts to wobble. Add Kd to calm it and make a fast lap.',
      idea: {
        title: 'A PD controller',
        text: 'The sensor measures the error e, how far it is from the line. The proportional part turns by Kp·e: a small Kp and the robot lags on bends; a large one and at high speed it wobbles, because it reacts with a delay. The derivative part Kd·Δe/Δt watches how fast the error changes and stops the swinging in time. Controllers like this steer drones, autopilots and lifts.',
        formula: 'ω = Kp·e + Kd·Δe/Δt'
      },
      challenge: {
        q: 'The robot is {e} cm to the side of the line. The controller turns with ω = Kp · e, where Kp = {k} °/(s·cm). How many degrees per second does the robot turn?',
        hint: 'Multiply the error by Kp.'
      },
      outro: 'Wheelie laps the track again and again, smooth as a thread. It hands you a crystal with a tiny wheel.'
    },
    rsa: {
      title: 'A Lock for Everyone',
      story: [
        'The Bank of Codes has a strange letterbox: anyone can drop a letter in, but only the banker has the key to take it out.',
        'The Fog does not believe such a box can be made from numbers. Three mathematicians: Rivest, Shamir and Adleman, think otherwise.'
      ],
      choice: {
        a: 'The two primes p and q are the secret key',
        b: 'The number n is the secret and nobody must see it',
        ra: '“Exactly! Everyone sees n = p·q, but finding p and q from a huge n is impossible in practice. And without them the key d cannot be worked out.”',
        rb: 'The number n is even published! The secret is elsewhere, the banker shows you where.'
      },
      sim: 'Choose two primes and an exponent e. Write a message and watch each letter being locked with (n, e) and unlocked with d.',
      idea: {
        title: 'Public-key cryptography',
        text: 'Two primes p and q are chosen, and n = p·q and φ = (p − 1)(q − 1) are computed. e is chosen with no common factor with φ, and d so that e·d leaves remainder 1 when divided by φ. The public key (n, e) locks: c = mᵉ mod n. The private key d unlocks: m = cᵈ mod n. The security comes from how hard it is to factor a very large n.',
        formula: 'c = mᵉ mod n  ·  m = cᵈ mod n'
      },
      challenge: {
        q: 'In RSA the primes p = {p} and q = {q} are chosen. What is φ(n) = (p − 1)(q − 1)?',
        hint: 'Subtract 1 from each number and multiply them.'
      },
      outro: 'The letters arrive locked and only the banker can open them. He hands you a crystal with a padlock and a key.'
    },
    perceptron: {
      title: 'The Artificial Neuron',
      story: [
        'In the Laboratory of Brains, Frank has built a machine that looks at dots and says “yes” or “no”. At first it is almost always wrong.',
        'The Fog laughs: “A machine cannot learn!” But after every mistake Frank nudges its weights a little…'
      ],
      choice: {
        a: 'The machine corrects itself after every mistake',
        b: 'The machine has to be programmed for every dot',
        ra: '“Exactly! When it is wrong, it moves the boundary line a little towards the dot it got wrong. Step by step it learns.”',
        rb: 'Then it could not cope with new dots. Frank shows you how the machine learns by itself.'
      },
      sim: 'Choose AND or OR and press “Train”, watch the line move. Then try XOR. Finally, place your own dots.',
      idea: {
        title: 'The perceptron',
        text: 'An artificial neuron multiplies each input by a weight, adds them up and adds a bias: s = w₁x₁ + w₂x₂ + b. If s > 0 it says 1, otherwise 0. The line s = 0 splits the plane in two. When it is wrong, the weights move towards the right answer. A single neuron learns AND and OR, but not XOR, that is why today’s AI uses networks with many layers of neurons.',
        formula: 's = w₁x₁ + w₂x₂ + b'
      },
      challenge: {
        q: 'A neuron has weights w₁ = {w1}, w₂ = {w2} and bias b = {b}. The inputs are x₁ = {x1} and x₂ = {x2}. What is s = w₁x₁ + w₂x₂ + b?',
        hint: 'Multiply each weight by its input, add them and add b. Watch the minus signs.'
      },
      outro: 'Frank’s machine now recognises new dots without a mistake. He hands you a crystal with a tiny glowing network of neurons.'
    }
  },
  sims: {
    binary: { title: 'Binary lamps', hint: 'Switch the lamps on and off.', target: 'Make the number {n}', letter: 'Letter with this code', binary: 'Binary', decimal: 'Decimal', solved: 'Solved', newTarget: 'New number', allOff: 'All off' },
    caesar: {
      title: 'Caesar’s cipher', hint: 'Turn the disc or the slider.', enc: 'Encrypt', crack: 'Crack it!', keyIs: 'key {k}',
      plain: 'Your message', cipher: 'Encrypted', pair: 'With this key {a} becomes {b}', intercepted: 'Intercepted letter', tryKey: 'Trying key {k}', cracked: 'Cracked after {n} tries!',
      key: 'Key', keys: 'Possible keys: {n}', abc: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', msg: 'Meet me at the old oak at midnight',
      secret: 'The Fog hides the key under the stone by the well'
    },
    twenty: { title: 'Twenty questions', hint: 'Ask “is it bigger than…?”', found: 'Got it: {n} after {q} questions!', left: '{n} possibilities left', bits: 'Questions: {q} · {b} are enough', range: 'Numbers', question: 'Question: is it bigger than {x}?', ask: 'Bigger than {x}?', half: 'Halfway', again: 'New game', yes: 'Yes, it is bigger than {x}.', no: 'No, it is not bigger than {x}.' },
    freq: {
      title: 'Frequency analysis', hint: 'Line up the bars.', intercepted: 'Intercepted cipher', chart: 'How often each letter appears', inCipher: 'in the cipher', inLang: 'in the language (shifted)',
      decoded: 'Decrypted with shift {k}', cracked: 'Cracked after {n} tries!', shift: 'Shift', compare: 'Compare with the language', most: 'Commonest letter: cipher {a}, language {b}',
      secret: 'Dear friend, if you are reading this letter, you have managed to break my cipher. I am the Fog, and for centuries I have hidden the numbers, the letters and the formulas of this world. I thought nobody would notice that some letters appear far more often than others. But you counted them, compared them with the language and found the key. Now you know my secret: any secret kept with one simple substitution will sooner or later be read. That is why modern ciphers use enormous numbers and many keys.',
      ref: 'Once upon a time there was a small village in the mountains where every morning the children ran down to the river to watch the sun shine on the water. The oldest man in the village used to say that the river remembered every song that had ever been sung beside it. One winter the snow fell so deep that the roads disappeared and the people were shut inside their houses. Then the children began to write letters and send them with pigeons from window to window. That is how they learned that words can travel further than a voice. When spring came, everyone went out to the meadow and read their letters aloud, and the river sang with them again. Since then the village has a custom: every year each person writes a letter to someone they have not seen for a long time, and sends it on the day of the first blossom.'
    },
    thermo: { title: 'Feedback', hint: 'Change the mode, open the window.', open: 'Manual', onoff: 'On/off', prop: 'Proportional', winOpen: 'open', winClosed: 'closed', heater: 'Heater', brain: 'controller', loop: 'feedback', holding: 'Holding the goal: {s} s', notYet: 'Not at the goal yet', target: 'Desired temperature', manual: 'Power (manual)', gain: 'Gain', close: 'Close the window', openWin: 'Open the window' },
    life: {
      title: 'The Game of Life', hint: 'Draw with your finger, press “Play”.', gen: 'Generation {g} · alive {p}', pause: 'Pause', play: 'Play', step: 'Step', clear: 'Clear', speed: 'Speed',
      p: { glider: 'Glider', blinker: 'Blinker', pulsar: 'Pulsar', gun: 'Gosper’s gun' }, random: 'Random',
      rules: 'A live cell with 2 or 3 live neighbours survives · a dead one with exactly 3 comes alive · all others die.',
      alive: 'live', dead: 'dead', willLive: 'It will be alive', willDie: 'It will be dead'
    },
    dh: { title: 'The secret of mixed colours', hint: 'Choose the secret colours.', colors: 'Colours', numbers: 'Numbers', ina: 'Ina', eve: 'Eve (eavesdropping)', bobo: 'Bobo', sameColor: 'Ina and Bobo share the same secret colour, and Eve does not!', eveTries: 'Eve must try {n} numbers to find a', sameKey: 'The shared secret key is {s}, both of them know it!', secretIna: 'Ina’s secret colour', secretBobo: 'Bobo’s secret colour', public: 'shared', secret: 'secret', mixSent: 'mix sent', eveMix: 'Eve mixes both', shared: 'shared secret' },
    hamming: { title: 'Hamming code', hint: 'Flip a bit and fix it.', sent: 'Sent', recv: 'Received', syndrome: 'Check', errAt: 'error at position {p}', noErr: 'no error', data: 'Data', two: 'With two errors the code fixes the wrong bit, that is why stronger codes are used.', message: 'Message (4 bits)', noise: 'Noise', fix: 'Fix', resend: 'Send again' },
    robot: { title: 'The line-following robot', hint: 'Tune Kp and Kd.', error: 'Error e(t)', laps: 'Laps: {n}', off: 'Off-track: {n}', mean: 'Average error', speed: 'Speed', pause: 'Pause', go: 'Go', offTrack: 'Off the track!', lapDone: 'Lap!' },
    rsa: { title: 'RSA', hint: 'Choose p, q and e.', public: 'Public key', private: 'Private key', eve: 'Eve factors {n}: {k} tries are enough. With 600-digit numbers it would take her billions of years.', message: 'Message', small: 'n must be bigger than {m}, choose larger p and q.', letter: 'Letter', sent: 'Sent: {c}', default: 'SECRET' },
    perc: { title: 'Perceptron', hint: 'Press “Train”.', acc: 'Correct', p: { and: 'AND', or: 'OR', xor: 'XOR', own: 'My dots' }, step: 'Train one step', train: 'Train fully', forget: 'Forget', addAs: 'New dot: {c}', allOk: 'Every dot is right!', learned: 'Learned in {n} epochs!', xorFail: 'It cannot: XOR cannot be split by one straight line.', notYet: 'Still some mistakes, try again or change the dots.' }
  },
  essence: {
    binary: 'With two digits: 0 and 1, any number can be written; each place is worth twice as much.',
    caesar: 'Caesar’s cipher shifts letters by k places: (x + k) mod 26; there are few keys, so it is easy to break.',
    twenty: 'Each yes-or-no question carries at most 1 bit; for N possibilities ⌈log₂ N⌉ questions are enough.',
    freq: 'Letter frequencies give simple ciphers away, the commonest letter in the cipher is the commonest in the language.',
    thermostat: 'Feedback: measure, compare with the goal and correct: P = K · (goal − current).',
    life: 'From three simple rules for cells come shapes that blink, crawl and build new ones.',
    dh: 'Two people create a shared secret in the open: (gᵇ)ᵃ = (gᵃ)ᵇ mod p, and an eavesdropper cannot work it out.',
    hamming: 'Parity bits show exactly which bit was flipped, and the code fixes it itself.',
    robot: 'The controller ω = Kp·e + Kd·Δe/Δt keeps the robot on the line; Kd stops the wobbling.',
    rsa: 'The public key (n, e) locks, the private d unlocks; the security lies in how hard it is to factor n = p·q.',
    perceptron: 'A neuron adds up weighted inputs; when it is wrong, the weights are corrected, that is how it learns.'
  },
  curious: {
    binary: 'John Atanasoff, whose father came from Bulgaria, built one of the first electronic digital computers in the USA (1937–1942) and it calculated in binary.',
    caesar: 'The historian Suetonius writes that Julius Caesar shifted letters by exactly three places.',
    twenty: 'Any number from 1 to 1,000,000 can be guessed with 20 questions, because 2²⁰ = 1,048,576.',
    freq: 'Al-Kindi described frequency analysis in the 9th century, about 800 years before it became known in Europe.',
    thermostat: 'As early as 1788 James Watt’s steam engines had a centrifugal governor, spinning balls that closed the steam valve by themselves when the engine ran too fast.',
    life: 'In 1970 Conway offered 50 dollars to anyone who found a pattern that grows forever. Bill Gosper won it with his “gun”.',
    dh: 'Diffie and Hellman published the idea in 1976 and received the Turing Award, the “Nobel Prize” of computing, in 2015.',
    hamming: 'Hamming invented his codes because the computer at Bell Labs kept stopping at an error every weekend. Today similar codes are in every phone and QR code.',
    robot: 'A controller of this kind was described mathematically in 1922 by Nicolas Minorsky, for steering ships automatically.',
    rsa: 'Every time you see the padlock in your browser, the connection is protected with public-key cryptography.',
    perceptron: 'Frank Rosenblatt’s perceptron (1958) was a real machine with 400 photocells that learned to recognise simple shapes.'
  },
  missions: {
    'bn-first': 'Make Bit’s first number', 'bn-five': 'Make 5 numbers', 'bn-a': 'Write the letter A (65)',
    'cz-key': 'Encrypt with a key of 3 or more', 'cz-own': 'Encrypt your own message', 'cz-crack': 'Crack the intercepted letter',
    'tw-win': 'Guess the number', 'tw-optimal': 'Guess a number up to 100+ with the fewest questions', 'tw-million': 'Guess a number up to a million in ≤ 20 questions',
    'fq-compare': 'Compare the bars with the language', 'fq-crack': 'Crack the cipher', 'fq-fast': 'Crack it in 3 tries or fewer',
    'th-onoff': 'Hold the goal with an on/off thermostat', 'th-window': 'Bring the temperature back with the window open', 'th-prop': 'Hold the goal with a proportional controller',
    'lf-glider': 'Run the glider for 20 generations', 'lf-own': 'Draw your own creature and run it for 30 generations', 'lf-gun': 'Run the gun for 60 generations',
    'dh-color': 'Create a shared secret colour', 'dh-num': 'Create a shared key with numbers', 'dh-big': 'Make it hard for Eve with a big p',
    'hm-send': 'Send an encoded message', 'hm-fix': 'Fix one error', 'hm-two': 'Try two errors',
    'rb-lap': 'Complete a lap', 'rb-pd': 'Lap at speed ≥ 160 with Kd > 0 and average error < 3', 'rb-fast': 'Lap at speed ≥ 240',
    'rsa-enc': 'Encrypt your own message', 'rsa-own': 'Choose your own exponent e', 'rsa-big': 'Make n ≥ 300',
    'pc-and': 'Teach the neuron AND', 'pc-xor': 'Try XOR', 'pc-own': 'Teach it 6+ of your own dots'
  }
}
