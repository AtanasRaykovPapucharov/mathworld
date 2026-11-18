// English texts. Note: in vue-i18n messages the characters { } @ $ | are special.
import more from "./more.js";
import chem from "./chemistry.js";
import extra from "./extra.js";
import shop from "./shop.js";
import prob from "./prob.js";
import sims2 from "./sims2.js";
import g12 from "./grade12.js";
import quantum from "./quantum.js";
import curious from "./curious.js";
import avatar from "./avatar.js";
import math2 from "./math2.js";
import essence from "./essence.js";
import play from "./play.js";
import sci from "./scientists.js";
import journey from "./journey.js";
import el from "./elements.js";
import junior from "./junior.js";
import ux from "./ux.js";
import buy from "./buy.js";
import space from "./space.js";
import map from "./map.js";
import nobel from "./nobel.js";
import chaos from "./chaos.js";
import effects from "./effects.js";
import effects2 from "./effects2.js";
import cyber from "./cyber.js";
import legend from "./legend.js";
import series from "./series.js";
import films from "./films.js";
import conquest from "./conquest.js";
import extras from "./extras.js";

const base = {
    app: {
        title: "The Atlas of Knowledge",
        kicker: "A gamebook · Science",
        subtitle:
            "A journey through the worlds of science, where every success brings a reward.",
        nula: "Nula, your glowing companion",
    },
    nav: {
        atlas: "Atlas",
        lab: "Lab",
        path: "Learning path",
        crystals: "Crystals of understanding",
        freeMode: "Free mode",
        freeModeHint: "All chapters unlocked (for teachers)",
        reset: "Start over",
        resetConfirm: "All progress will be erased. Are you sure?",
    },
    ui: {
        roll: "Roll the dice",
        reroll: "Roll again (new numbers)",
        diceIntro:
            "The dice of fate decide which numbers you will meet. Every roll is a new challenge.",
        challenge: "Challenge",
        attempt: "Attempt {n}",
        yourAnswer: "Answer",
        check: "Check",
        correct: "Exactly right!",
        wrong: "Not quite. Try again.",
        showSolution: "Show the solution",
        solution: "Solution:",
        equal: "They are equal",
        keyIdea: "Key idea",
        simulation: "Simulation",
        reset: "Reset",
        cancel: "Cancel",
        yes: "Yes",
        grade: "Grade {n}",
    },
    cover: {
        video: {
            kicker: "Video tutorial",
            title: "How to play",
            desc: "About three minutes: a quick tour of the Atlas, then a real game step by step, with clicks and menu choices (captions in Bulgarian).",
        },
        prologue: [
            "They say that at the dawn of time the first wise people, those who counted sheep, measured the fields by the rivers and watched the stars, drew a map. Every time someone understood something new, an island rose on it. That is how the Atlas of Knowledge was born.",
            "Nine islands shone in it like lanterns on a night sea: Numbers and Algebra, Geometry and the Stars, Chemistry, Codes, Data & Chance and, highest of all, the Summit of Knowledge. Physics lay in the middle, and bridges of light led from it to every island. A Guardian watched over each one.",
            "But beyond the edge of the map lived the Fog of Forgetting. It fed on unasked questions, on every “I don’t need this”, “I’ll never get it anyway” and “someone else will know”. For centuries it grew quietly, drop by drop, and waited.",
            "One moonless night it swept over the Atlas. It did not knock down a single tower, it simply made everything be forgotten. Numbers lost their names, triangles their angles, stars their paths. And the Guardians, bewitched by it, turned into monsters that no longer guard knowledge, but the Fog.",
            "Only one spark escaped: Nula, the smallest of all numbers. She hid between the pages of the Atlas and waited. She waited for someone who is not afraid to ask “why?”.",
            "That someone is you. You find the old Atlas, grey and empty, and the moment you open it, Nula flies out and glows beside you. From now on you are an apprentice cartographer. Every island you understand will get its colours back, and every Guardian you free will thank you.",
            "“The Fog is not afraid of the strong,” Nula whispers. “It is afraid of the curious. You don’t have to remember everything, you have to understand. Come on, the first island is waiting.”",
        ],
        start: "Open the Atlas",
        continue: "Continue the journey",
        lab: "Straight to the Lab",
        howto: "Every chapter: story → explore with a simulation → dice challenge → crystal.",
    },
    atlas: {
        kicker: "The Great Atlas",
        title: "Choose a world",
        intro: "Nine islands wait to be rescued from the fog. Start wherever you like or follow the Learning path.",
        soon: "soon…",
        progress: "{done} of {total} crystals",
    },
    world: { kicker: "World map" },
    path: {
        kicker: "Learning path",
        title: "The whole curriculum, grade by grade",
        intro: "Every chapter from every world, ordered by approximate school grade. Go from top to bottom, each topic builds on the ones before.",
        gradeShort: "grade",
        locked: "This chapter is still locked. Finish the previous ones in its world or turn on Free mode.",
    },
    chapter: {
        route: "My route",
        close: "Close",
        n: "Chapter {n}",
        steps: {
            story: "Story",
            explore: "Explore",
            challenge: "Challenge",
            done: "Crystal",
        },
        whatDoYouDo: "What do you do?",
        think: "What do you think?",
        thinkSub:
            "Pick the answer that seems right to you. It is fine if you guess wrong, you will check it yourself in the lab.",
        letterA: "A",
        letterB: "B",
        praise: "You got it!",
        seeOther: "What if you had picked the other answer?",
        otherSaid: "Answer {l}:",
        skipThink: "Skip",
        checkInLab: "Let’s check in the lab",
        toExplore: "Start exploring",
        toChallenge: "I am ready for the challenge",
        reopenSim: "Open the simulation again",
        crystalFound: "You found a Crystal of understanding!",
        next: "Next: {title}",
        worldDone: "World restored! Back to the Atlas",
        backToMap: "Back to the map",
        replay: "Play again",
    },
    lab: {
        kicker: "Lab",
        title: "All simulations in one place",
        intro: "Free play with no story and no challenges, handy for a classroom lesson or a quick review.",
    },

    worlds: {
        numbers: {
            name: "The World of Numbers",
            tagline:
                "Where it all begins: directions, parts, the atoms of numbers.",
            desc: "An archipelago of harbours, bakeries and towers. Here numbers live on one endless line, and each has its own place.",
        },
        algebra: {
            name: "The World of Algebra",
            tagline: "Where the unknown has a name: x.",
            desc: "A mountain kingdom of scales, machines and gardens. Nobody here knows numbers by heart, they find them.",
        },
        geometry: {
            name: "The World of Geometry",
            tagline: "Where shapes keep laws.",
            desc: "A land of meadows, temples, towers and lakes. Every building follows a law discovered thousands of years ago, and still true today.",
        },
        chance: {
            name: "The World of Data & Chance",
            tagline: "Where randomness has laws.",
            desc: "An island of dice, seesaws and pin boards. One roll is unpredictable, but a thousand rolls always tell the same story.",
        },
        physics: {
            name: "The World of Physics",
            tagline: "Where mathematics comes alive: forces, energy, light.",
            desc: "A land of towers, levers, pendulums and light. Here formulas don’t stay on paper, they push, fall, swing and shine.",
            soonMsg: "Soon!",
        },
    },

    chapters: {
        harbor: {
            title: "Number Line Harbour",
            story: [
                "The harbour is built on an endless pier. Each plank carries a number: 0 in the middle, positive numbers to the right towards the sea, negative ones to the left towards the land.",
                "The fog has wiped the signs and the boatmen are lost. An old boatman waves at you: “I started at 3 and took 5 steps back. Where am I now?” Nula bounces nervously beside you.",
            ],
            choice: {
                a: "Jump along with Nula and count the steps",
                b: "Think: “back” means to the left",
                ra: "Nula giggles and hops, one, two, three… Counting always works, but it is slow. Let’s find a faster way too.",
                rb: "Exactly! On the number line “back” is to the left, and numbers get smaller to the left. Nula nods respectfully.",
            },
            sim: "Choose where Nula starts and how far she jumps. A positive jump goes right, a negative one goes left.",
            idea: {
                title: "Adding is moving",
                text: "Adding a number means moving along the number line. A positive number moves you right, a negative number moves you left.",
                formula: "3 + (−5) = −2",
            },
            challenge: {
                q: "The boatman stands on {a}. He makes a jump of {b}. Which number does he land on?",
                hint: "A minus jump goes left, a plus jump goes right. Start at {a}.",
            },
            outro: "The signs along the pier light up one after another. The boatmen find their way again, and the first Crystal of understanding sparkles in your hands.",
        },
        bakery: {
            title: "The Fraction Bakery",
            story: [
                "In Mrs Half’s bakery every loaf is cut into equal pieces. It smells of cinnamon, but inside it is noisy.",
                "The fog has confused the customers: one wants 2/4 of a loaf, another wants 1/2, and they argue about who gets more.",
            ],
            choice: {
                a: "2/4 is more, there are more pieces!",
                b: "Maybe they are the same?",
                ra: "Mrs Half smiles: “More pieces, yes. But smaller ones! Let’s cut and see.”",
                rb: "“Clever child!” she says. “But don’t take my word for it. Check with the loaves.”",
            },
            sim: "Cut the two loaves. The denominator says into how many equal parts, the numerator says how many parts you take.",
            idea: {
                title: "A fraction is part of a whole",
                text: "The denominator tells how many equal parts the whole is cut into. The numerator tells how many of them we take. Different notations can mean the same amount.",
                formula: "1/2 = 2/4 = 3/6",
            },
            challenge: {
                q: "Which piece is bigger: {a}/{b} or {c}/{d} of the loaf?",
                hint: "Bring both fractions to a common denominator, then compare the numerators.",
            },
            outro: "The customers leave happy, each with exactly what they asked for. On the map the bakery smells of cinnamon again.",
        },
        sieve: {
            title: "The Tower of Primes",
            story: [
                "At the top of the tower lives the sage Eratosthenes. He says some numbers are like atoms, they cannot be split into smaller equal groups. They are called primes. Every other number is built from them.",
                "“The fog has hidden the primes in my grid,” he sighs. “But there is an old trick, a sieve. Sift out the multiples and only the primes remain.”",
            ],
            choice: {
                a: "How does the sieve work?",
                b: "I’ll find them one by one by dividing",
                ra: "“Take 2 and cross out all its multiples: 4, 6, 8… Then take the next number that is not crossed out, and repeat.”",
                rb: "“You could, but with the sieve you’ll reach a hundred in a minute,” the sage winks.",
            },
            sim: "Press “Sift”: each new prime crosses out its multiples. Tap a number to see which primes it is built from.",
            idea: {
                title: "Primes are the atoms of numbers",
                text: "A prime is a natural number greater than 1 that is divisible only by 1 and itself. Every other natural number is a product of primes.",
                formula: "12 = 2 · 2 · 3",
            },
            challenge: {
                q: "Only one of these numbers is prime. Which one?",
                hint: "Check whether the number divides by 3 (digit sum), by 7 or by 11.",
            },
            outro: "The grid sparkles, the primes shine like stars. Eratosthenes hands you a crystal: “Now you know what everything is made of.”",
        },

        scales: {
            title: "The Scales of Balance",
            story: [
                "The Hall of Scales keeps mysterious boxes. Each one is labelled only x. Nobody knows how much they weigh.",
                "The keeper Ala says: “You don’t need to open the box. It is enough to keep the scale balanced, it will tell you everything.”",
            ],
            choice: {
                a: "I’ll remove weights until only the box remains",
                b: "I’ll guess numbers at random",
                ra: "“Exactly. But remember: whatever you take from one side, take from the other too.”",
                rb: "“You could… but you might be guessing until sunset. There is a smarter way, try the scale.”",
            },
            sim: "Remove weights and divide, but always on both sides. Try removing from one side only and see what happens.",
            idea: {
                title: "An equation is a balance",
                text: "Both sides of an equation are equal. If you do the same thing to both sides, they stay equal, and step by step you are left with x alone.",
                formula: "2x + 3 = 7  →  2x = 4  →  x = 2",
            },
            challenge: {
                q: "Solve {a}x + {b} = {c}. What is x?",
                hint: "First take {b} away from both sides, then divide by {a}.",
            },
            outro: "The scale settles into perfect balance. The box opens by itself, a crystal glows inside.",
        },
        machine: {
            title: "The Function Machine",
            story: [
                "In the workshop stands a machine with two levers: k and b. Feed it a number x, it gives back a number y. Feed it another, it gives back another.",
                "Master Descartes has drawn two axes, a horizontal one for x and a vertical one for y. “Every pair of numbers is a point,” he says. “Let’s see what picture the machine draws.”",
            ],
            choice: {
                a: "I turn lever k",
                b: "I turn lever b",
                ra: "The line swings like a clock hand. k is the slope, how much y rises when x grows by 1.",
                rb: "The whole line slides up and down. b is where it crosses the y-axis.",
            },
            sim: "Move the k and b sliders. Drag the white point along the line and watch the table.",
            idea: {
                title: "A linear function is a straight line",
                text: "In y = kx + b, the number k is the slope: how much y changes when x grows by 1. The number b is the value of y when x = 0.",
                formula: "y = kx + b",
            },
            challenge: {
                q: "The machine is set to {f}. What is y when x = {x}?",
                hint: "Substitute {x} for x: multiply first, then add.",
            },
            outro: "The blueprints return to the walls. The machine hums happily and hands you a crystal.",
        },
        garden: {
            title: "The Square Garden",
            story: [
                "The gardener al-Khwarizmi has a square flowerbed with side a + b. He wants to divide it into plots, for roses, tulips and herbs.",
                "“How big is the whole bed?” he asks. His students rush: “Easy: a² + b²!”, and forget something.",
            ],
            choice: {
                a: "They are right!",
                b: "Something is missing…",
                ra: "“Let’s draw the bed, a picture doesn’t lie,” the gardener smiles.",
                rb: "“Good eye! Draw it and find what’s missing.”",
            },
            sim: "Move a and b. Press “Split” to see which pieces make up the square.",
            idea: {
                title: "A formula is a picture",
                text: "A square with side a + b is made of a square a², a square b² and two identical rectangles a · b.",
                formula: "(a + b)² = a² + 2ab + b²",
            },
            challenge: {
                q: "If a = {a} and b = {b}, what is (a + b)² − a² − b²?",
                hint: "What is left of the big square once you remove the two squares? Two rectangles a · b.",
            },
            outro: "The beds burst into bloom, roses, tulips and two strips of herbs. Al-Khwarizmi hands you a crystal that smells of mint.",
        },

        meadow: {
            title: "The Triangle Meadow",
            story: [
                "Triangular stones grow in the meadow, tall and short, narrow and wide. The shepherdess says they all hide the same mysterious sum.",
                "But the fog has blurred their corners and nobody remembers what it is.",
            ],
            choice: {
                a: "Every triangle is different, so the sum must be too",
                b: "Maybe there is a law",
                ra: "“They look different… but are they different where it matters?” asks the shepherdess.",
                rb: "“Let’s check, tear off the corners and put them side by side.”",
            },
            sim: "Drag the vertices. Then press “Tear off the angles”, the three angles will line up along a straight line.",
            idea: {
                title: "The angles add up to 180°",
                text: "In every triangle the three angles add up to 180°, exactly a straight angle.",
                formula: "α + β + γ = 180°",
            },
            challenge: {
                q: "Two angles of a triangle are {a}° and {b}°. How many degrees is the third?",
                hint: "All three together make 180°.",
            },
            outro: "The stones light up. The meadow remembers the law that never changes.",
        },
        thales: {
            title: "The Temple of Thales",
            story: [
                "The temple is round. A marble path runs through its centre, the diameter.",
                "The priests say that wherever you stand by the wall, you see the two ends of the path at the same angle. But the fog has hidden which angle it is.",
            ],
            choice: {
                a: "Surely it depends on where you look from",
                b: "I’ll check from many places",
                ra: "“So it seems… Walk around the temple and measure,” says the priest.",
                rb: "“That is the spirit of geometry, check!”",
            },
            sim: "Drag point C along the circle and watch the angle at C. Show the radius to see why. Free C to see what happens off the circle.",
            idea: {
                title: "Thales’ theorem",
                text: "If AB is a diameter of a circle and C is any other point on the circle, then angle ACB is a right angle.",
                formula: "∠ACB = 90°",
                why: "The radius OC splits the triangle into two isosceles triangles. So 2α + 2β = 180°, which means α + β = 90°.",
            },
            challenge: {
                q: "AB is a diameter and C lies on the circle. Angle CAB is {a}°. How many degrees is angle ABC?",
                hint: "The angle at C is 90°. The angles of a triangle add up to 180°.",
            },
            outro: "All the temple walls light up at once, from every point the angle is right. The priest hands you a crystal.",
        },
        pythagoras: {
            title: "The Tower of Pythagoras",
            story: [
                "The tower builders have only a rope with 12 equally spaced knots. With it they make a perfect right angle: 3 knots, 4 knots, 5 knots.",
                "How? Pythagoras knew: the squares on the sides of a right triangle keep a secret.",
            ],
            choice: {
                a: "Show me the squares",
                b: "Show me the proof",
                ra: "The builders draw a square on each side. “Compare the areas,” they say.",
                rb: "“The proof is a game with four identical triangles,” Pythagoras smiles. “Watch closely.”",
            },
            sim: "Drag the vertices to change legs a and b. Then switch to “Proof” and rearrange the four triangles.",
            idea: {
                title: "The Pythagorean theorem",
                text: "In a right triangle the square of the hypotenuse equals the sum of the squares of the legs.",
                formula: "a² + b² = c²",
                why: "In a square with side a + b, four identical triangles leave an empty space c². Rearranged, they leave a² + b². The empty space is the same.",
            },
            challenge: {
                q: "The legs of a right triangle are {a} and {b}. How long is the hypotenuse?",
                hint: "Add the squares of the legs and take the square root.",
            },
            outro: "The tower straightens, perfectly vertical. The builders applaud, and the 12-knot rope sparkles like a crystal.",
        },
        lake: {
            title: "The Round Lake",
            story: [
                "By the lake a river turns the wheel of an old mill. The miller has noticed something strange.",
                "However big the wheel is, one turn always covers a little more than three of its diameters. “This number never ends,” he says. “We call it π.”",
            ],
            choice: {
                a: "Three and a bit… exactly how much?",
                b: "Why is it always the same?",
                ra: "“3.14159… and it goes on forever without repeating.”",
                rb: "“Because all circles are similar, only their scale differs.”",
            },
            sim: "Choose the diameter and let the wheel roll. The yellow trail is exactly one circumference long. Compare it with the diameter.",
            idea: {
                title: "The number π",
                text: "The circumference of every circle is π times its diameter. π ≈ 3.14 and it is the same number for all circles.",
                formula: "C = π · d",
            },
            challenge: {
                q: "A wheel with diameter {d} m makes one full turn. How many metres does it travel? (round to tenths)",
                hint: "Multiply the diameter by π ≈ 3.14.",
            },
            outro: "The mill wheel turns and the lake shines. Geometry remembers its most mysterious number.",
        },
    },

    sims: {
        numberLine: {
            title: "Jumps on the number line",
            hint: "Set a start and a jump, then press “Jump!”.",
            start: "Start",
            jump: "Jump",
            go: "Jump!",
            stepwise: "One step at a time",
            less: "smaller",
            more: "bigger",
        },
        fraction: {
            title: "Two loaves, two fractions",
            hint: "Change numerator and denominator. Turn on a common denominator to compare fairly.",
            numerator: "Numerator",
            denominator: "Denominator",
            common: "Common denominator ({L})",
        },
        sieve: {
            title: "The Sieve of Eratosthenes",
            hint: "Each new prime crosses out its multiples. Tap a number to factor it.",
            next: "Sift",
            all: "Sift everything",
            found: "Primes: {n}",
            start: "Press “Sift”. The first number after 1 that is not crossed out is 2, it is prime.",
            crossing: "{p} is prime. Cross out its multiples: {list}…",
            done: "Done! There are {n} primes up to 100. Once p · p > 100, every number not crossed out is already prime.",
            one: "1 is neither prime nor composite, it is the unit we start from.",
            isPrime: "{n} is prime, divisible only by 1 and itself.",
            isComposite: "{n} = {f}",
        },
        balance: {
            title: "The equation scale",
            hint: "Tap a weight to remove it. The buttons act on both sides.",
            balanced: "Balanced",
            tilted: "Tilted!",
            minusBoth: "−1 from both sides",
            divideBoth: "÷ {n} on both sides",
            addLeft: "left",
            addRight: "right",
            peek: "Peek",
            new: "New equation",
        },
        linear: {
            title: "The machine y = kx + b",
            hint: "Drag the white point along the line. Move the sliders.",
            slope: "Slope k",
            intercept: "Intercept b",
            triangle: "Slope triangle",
            tableHint: "Every row of the table is a point on the line.",
        },
        square: {
            title: "The square (a + b)²",
            hint: "Point at a piece to see its term in the formula.",
            split: "Split",
            join: "Join",
            grid: "Unit squares",
        },
        triangle: {
            title: "The angles of a triangle",
            hint: "Drag vertices A, B and C.",
            tear: "Tear off the angles",
            back: "Put the angles back",
        },
        thales: {
            title: "Angle in a semicircle",
            hint: "Drag point C.",
            radius: "Show radius OC",
            free: "Free C",
            animate: "Go around",
            always: "Wherever C is on the circle, the angle at C is 90°.",
            why: "OA = OB = OC (radii), so the two small triangles are isosceles.",
            inside: "C is inside the circle, the angle is obtuse (greater than 90°).",
            outside:
                "C is outside the circle, the angle is acute (less than 90°).",
        },
        pythagoras: {
            title: "The squares of Pythagoras",
            hint: "Drag the white points to change the legs.",
            proofHint:
                "Press “Rearrange”, the four triangles move, but the empty space stays the same.",
            squares: "Squares",
            proof: "Proof",
            rearrange: "Rearrange",
            snap: "Whole numbers",
            capA: "The empty space is a square with side c.",
            capB: "The same empty space is a² + b².",
        },
        pi: {
            title: "The wheel of π",
            hint: "Let the wheel make one full turn.",
            roll: "Roll",
            diameter: "Diameter d",
            trace: "Trace of the point",
            travelled: "Travelled:",
            m: "m",
        },
    },
};

export default {
    ...base,
    nav: { ...base.nav, ...extra.nav, ...shop.nav },
    ui: { ...base.ui, ...shop.ui },
    shop: { ...shop.shop, items: { ...shop.shop.items, ...prob.books } },
    profile: shop.profile,
    formulas: shop.formulas,
    settings: extra.settings,
    search: extra.search,
    curious: {
        ...curious,
        chapters: {
            ...curious.chapters,
            ...math2.curious,
            ...junior.curious,
            ...space.curious,
            ...chaos.curious,
            ...effects.curious,
            ...effects2.curious,
            ...cyber.curious,
        },
        worlds: {
            ...curious.worlds,
            space: space.curiousWorld,
            cyber: cyber.curiousWorld,
        },
    },
    avatar,
    essence: {
        ...essence,
        chapters: {
            ...essence.chapters,
            ...junior.essence,
            ...space.essence,
            ...chaos.essence,
            ...effects.essence,
            ...effects2.essence,
            ...cyber.essence,
        },
    },
    play: {
        ...play,
        missions: {
            ...play.missions,
            ...junior.missions,
            ...space.missions,
            ...chaos.missions,
            ...effects.missions,
            ...effects2.missions,
            ...cyber.missions,
        },
        boss: {
            ...play.boss,
            names: {
                ...play.boss.names,
                space: space.boss.name,
                cyber: cyber.boss.name,
            },
            taunts: {
                ...play.boss.taunts,
                space: space.boss.taunt,
                cyber: cyber.boss.taunt,
            },
        },
    },
    sci,
    journey,
    el,
    ux,
    buy,
    map,
    nobel,
    films,
    cq: conquest,
    legend,
    series,
    ...extras,
    worlds: {
        ...base.worlds,
        chemistry: chem.world,
        advanced: g12.world,
        space: space.world,
        cyber: cyber.world,
    },
    chapters: {
        ...base.chapters,
        ...more.chapters,
        ...chem.chapters,
        ...extra.chapters,
        ...prob.chapters,
        ...sims2.chapters,
        ...g12.chapters,
        ...quantum.chapters,
        ...math2.chapters,
        ...junior.chapters,
        ...space.chapters,
        ...chaos.chapters,
        ...effects.chapters,
        ...effects2.chapters,
        ...cyber.chapters,
    },
    sims: {
        ...base.sims,
        ...more.sims,
        ...chem.sims,
        ...extra.sims,
        ...prob.sims,
        ...sims2.sims,
        ...g12.sims,
        ...quantum.sims,
        ...math2.sims,
        ...junior.sims,
        ...space.sims,
        ...chaos.sims,
        ...effects.sims,
        ...effects2.sims,
        ...cyber.sims,
    },
};
