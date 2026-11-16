// Probability — after “Probability and Physical Statistics” (L. Tsankov, Sofia University), ch. 1 and 2.1. The characters { } @ $ | are special.
export default {
  chapters: {
    coins: {
      title: 'The Coin of Frequency',
      story: [
        'You can’t predict a single coin toss. But toss it thousands of times and a pattern begins to appear.',
        'The fog says: “Chance has no rules.” Scientists answer: the relative frequency settles around one number — the probability.'
      ],
      choice: { a: 'After 10 tosses I’ll get exactly 5 heads', b: 'The frequency will approach 1/2 over time', ra: 'Rarely exactly 5! Short runs swing a lot — check it.', rb: 'Exactly — the more trials, the steadier the frequency.' },
      sim: 'Toss the coin 1, 10, 100 or 1000 times. Watch the ν(n) curve settle around p. Start several runs and compare them.',
      idea: { title: 'Frequency and probability', text: 'If event A happened m times in n trials, ν = m/n is its relative frequency. With many trials it settles around a number p(A) — the statistical definition of probability.', formula: 'ν = m / n → p(A)' },
      challenge: { q: 'A coin was tossed {n} times and landed heads {m} times. What is the relative frequency of heads?', hint: 'Divide the number of heads by the number of trials.' },
      outro: 'The coin stops spinning. Chance has order — and you win a crystal.'
    },
    darts: {
      title: 'The Geometry Target',
      story: [
        'An archer shoots darts at random into a square target. How many will land inside the circle?',
        'Here the outcomes are endless — every point is possible. Probability is no longer counted but measured: with lengths and areas.'
      ],
      choice: { a: 'Probability is a ratio of areas', b: 'Probability depends on where the circle is', ra: 'Exactly — favourable area divided by the whole.', rb: 'Not if the point is chosen at random — only size matters.' },
      sim: 'Throw darts into the square and estimate π! In “Segment” mode drag α and β and compare the measured probability with the formula.',
      idea: { title: 'Geometric probability', text: 'When a point is chosen at random, probability is a ratio of measures: lengths, areas or volumes. For a circle inscribed in a square of side a: p = π(a/2)² / a² = π/4.', formula: 'p = (β − α) / (b − a)' },
      challenge: { q: 'A point is chosen at random on the segment [0; 10]. What is the probability that it lands in [{a}; {b}]?', hint: 'Divide the length of the small segment by the length of the big one.' },
      outro: 'The darts trace a circle, and the circle traces π. The target hands you a crystal.'
    },
    events: {
      title: 'The Space of Events',
      story: [
        'You roll two dice. Each pair of numbers is an elementary event — 36 points in the space Ω.',
        'Every event — “the sum is 7” or “a double” — is just a set of those points. And sets can be calculated with.'
      ],
      choice: { a: '“A or B” is the intersection', b: '“A or B” is the union', ra: 'The other way round — the intersection is “both A and B”.', rb: 'Exactly — A ∪ B happens if at least one of them happens.' },
      sim: 'Choose events A and B and an operation. The yellow cells are the result, and P is their count divided by 36.',
      idea: { title: 'Algebra of events', text: 'The sample space Ω contains every possible outcome. Each event is a subset of Ω. Union (A ∪ B) — “A or B”; intersection (A ∩ B) — “A and B”; complement (Ā) — “not A”.', formula: 'A ∪ B,  A ∩ B,  Ā' },
      challenge: { q: 'One die is rolled. A = {A}, B = “the number is greater than {k}”. How many elementary events are in A ∪ B?', hint: 'List the elements of A and of B and combine them without repeats.' },
      outro: 'The events line up like sets. Ω lights up — and you take a crystal.'
    },
    urn: {
      title: 'The Counting Urn',
      story: [
        'An urn holds lettered balls. We draw a few. In how many ways can this happen?',
        'It depends on two questions: does order matter? Do we put the ball back? Four answers — four formulas.'
      ],
      choice: { a: 'Order always matters', b: 'It depends on the problem', ra: 'In a lottery order doesn’t matter — 1, 2, 3 is the same as 3, 2, 1.', rb: 'Exactly — first decide what kind of sample it is.' },
      sim: 'Choose n, k and the kind of sample. Every possible outcome is listed. Draw a random sample and find it in the list.',
      idea: { title: 'Counting rules', text: 'Ordered without repetition (variations): n!/(n−k)!. Ordered with repetition: nᵏ. Unordered without repetition (combinations): C(n, k) = n!/(k!(n−k)!). Unordered with repetition: C(n+k−1, k).', formula: 'C(n, k) = n! / (k!(n − k)!)' },
      challenge: { q: 'We choose {k} out of {n} students. In how many ways can this be done if the samples are {how}?', hint: 'Ordered: n!/(n−k)!. Unordered: also divide by k!.', ordered: 'ordered (order matters)', unordered: 'unordered (order doesn’t matter)' },
      outro: 'The urn is counted down to the last ball. You win a crystal — one of many possible.'
    },
    lotto: {
      title: 'Lotto 6 of 49',
      story: [
        'How many tickets would you need to fill in to be sure of hitting all six in a “6 of 49” lottery?',
        'The answer is huge — and shows why combinatorics is the best advisor before any game of chance.'
      ],
      choice: { a: 'A few thousand tickets', b: 'Almost 14 million', ra: 'Far more! Let’s calculate.', rb: 'Exactly — C(49, 6) = 13,983,816.' },
      sim: 'Pick 6 numbers (or “Random”) and draw. Run 10,000 draws and compare the frequencies of 0…6 matches with theory.',
      idea: { title: 'Combinations and lotteries', text: 'A draw is an unordered sample without repetition of 6 out of 49 numbers: C(49, 6) possibilities. The probability of exactly k matches is C(6, k) · C(43, 6 − k) / C(49, 6).', formula: 'C(49, 6) = 13,983,816' },
      challenge: { q: 'A lottery draws {k} of {n} numbers (order doesn’t matter). How many different tickets are possible?', hint: 'C(n, 3) = n · (n − 1) · (n − 2) / 6.' },
      outro: 'All six? Almost impossible. But a crystal for understanding — guaranteed!'
    }
  },
  sims: {
    coin: { title: 'Frequency of coin tosses', hint: 'Toss and watch ν(n).', h: 'H', t: 'T', heads: 'Heads', tails: 'Tails', log: 'log axis', newRun: 'New run', bias: 'Probability of heads' },
    darts: { title: 'Geometric probability', hintSq: 'Throw darts at random into the square.', hintSeg: 'Drag α and β above the segment.', square: 'Square and circle', segment: 'Segment', exact: 'exact:', measured: 'Measured', clear: 'Clear' },
    events: {
      title: 'Two dice — 36 elementary events', hint: 'Choose A, B and an operation.', disjoint: 'A and B are mutually exclusive (A ∩ B = ∅).',
      ev: { sum7: 'Sum is 7', even: 'Sum is even', first6: 'First die is 6', double: 'Double', gt8: 'Sum is > 8', any6: 'At least one six', firstSmaller: 'First < second' }
    },
    counting: { title: 'Samples from an urn', hint: 'Choose n, k and the kind of sample.', draw: 'Draw', pop: 'balls', sample: 'size', ordered: 'Ordered', rep: 'With repetition', var: 'Variations', varRep: 'Variations with repetition', comb: 'Combinations', combRep: 'Combinations with repetition' },
    lotto: { title: 'Lotto 6 of 49', hint: 'Pick 6 numbers and draw.', matches: 'Matches: {n}', hist: 'Matches in {n} draws (pink) and theory (white)', k: '{k} matches', draw: 'Draw', many: '10,000 draws', quick: 'Random', picked: 'Picked: {n}/6' }
  },
  books: {
    bernoulli: {
      name: 'The Art of Conjecturing', author: 'Jacob Bernoulli', year: 'published 1713',
      desc: 'The first great book to turn chance into mathematics.',
      read: [
        'Probability theory was born in 1654 in letters between Pierre de Fermat and Blaise Pascal about games of chance. In 1657 Christiaan Huygens published the first treatise on the subject.',
        'Jacob Bernoulli went further: in “Ars conjectandi” he proved that with many trials the relative frequency approaches the probability — the first form of the law of large numbers.'
      ],
      fact: 'Later Abraham de Moivre and Pierre-Simon Laplace gave classical probability theory its finished form.'
    },
    kolmogorov: {
      name: 'Foundations of the Theory of Probability', author: 'Andrey Kolmogorov', year: '1933',
      desc: 'The axioms on which modern probability theory stands.',
      read: [
        'The frequency definition has a weakness: it relies on “equally likely” outcomes and on a limit that no one can measure with infinitely many trials.',
        'Kolmogorov built the theory like Euclid’s geometry — from a few axioms. Events are sets, and probability is a measure on them. That covers geometric probabilities too.'
      ],
      fact: 'Before Kolmogorov, important steps were taken by Pafnuty Chebyshev and Andrey Markov.'
    }
  }
}
