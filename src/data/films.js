// Филми за математика, физика, химия и космос.
// Линковете водят към търсене (YouTube, Уикипедия, IMDb) — така винаги работят и не зависят от един качен клип.
// kind: doc (документален), series (поредица), film (игрален); age: all | 12 | 16 (ориентир за възраст)
const f = (id, title, year, kind, fields, by, extra = {}) => ({ id, title, year, kind, fields, by, ...extra })
const AK = 'Jim Al-Khalili'

export const FILMS = [
  // ── Джим Ал-Халили ──
  f('atom', 'Atom', 2007, 'series', ['phys', 'chem'], AK, { ch: 'BBC Four', eps: 3, sci: ['rutherford', 'bohr', 'einstein'], chapters: ['atom'] }),
  f('scienceislam', 'Science and Islam', 2009, 'series', ['math', 'phys', 'chem'], AK, { ch: 'BBC Four', eps: 3, sci: ['alkhwarizmi', 'khayyam'], chapters: ['scales'] }),
  f('volatile', 'Chemistry: A Volatile History', 2010, 'series', ['chem'], AK, { ch: 'BBC Four', eps: 3, sci: ['lavoisier', 'mendeleev', 'curie'], chapters: ['table'] }),
  f('chaos', 'The Secret Life of Chaos', 2010, 'doc', ['math', 'phys'], AK, { ch: 'BBC Four', sci: ['turing', 'lorenzE', 'mandelbrotB'], chapters: ['lorenz', 'mandelbrot', 'logistic'] }),
  f('everything', 'Everything and Nothing', 2011, 'series', ['phys', 'astro'], AK, { ch: 'BBC Four', eps: 2, sci: ['hubble', 'einstein'], chapters: ['hubble'] }),
  f('shockawe', 'Shock and Awe: The Story of Electricity', 2011, 'series', ['phys'], AK, { ch: 'BBC Four', eps: 3, sci: ['volta', 'faraday', 'maxwell'], chapters: ['faraday', 'ohm'] }),
  f('order', 'Order and Disorder', 2012, 'series', ['phys', 'chem'], AK, { ch: 'BBC Four', eps: 2, sci: ['boltzmann', 'joule'], chapters: ['heat', 'gas'] }),
  f('lightdark', 'Light and Dark', 2013, 'series', ['phys', 'astro'], AK, { ch: 'BBC Four', eps: 2, sci: ['newton', 'young'], chapters: ['prism', 'spectrum'] }),
  f('quantum', 'The Secrets of Quantum Physics', 2014, 'series', ['phys'], AK, { ch: 'BBC Four', eps: 2, sci: ['einstein', 'bohr', 'schrodinger'], chapters: ['doubleslit', 'uncertainty'] }),
  f('beginend', 'The Beginning and End of the Universe', 2016, 'series', ['astro', 'phys'], AK, { ch: 'BBC Four', eps: 2, sci: ['hubble'], chapters: ['hubble', 'blackhole'] }),
  f('gravity', 'Gravity and Me: The Force That Shapes Our Lives', 2017, 'doc', ['phys', 'astro'], AK, { ch: 'BBC Four', sci: ['newton', 'einstein'], chapters: ['orbits', 'weight'] }),
  f('joyai', 'The Joy of AI', 2018, 'doc', ['math'], AK, { ch: 'BBC Four', sci: ['turing'], chapters: ['folding'] }),
  f('solarsystem', 'Secrets of the Solar System', 2020, 'doc', ['astro'], AK, { ch: 'BBC Four', chapters: ['planets'] }),
  f('size', 'Secrets of Size: Atoms to Supergalaxies', 2022, 'series', ['phys', 'astro'], AK, { ch: 'BBC Four', eps: 2, chapters: ['planets', 'atom'] }),
  // ── още документални ──
  f('dangerous', 'Dangerous Knowledge', 2007, 'doc', ['math', 'phys'], 'David Malone', { ch: 'BBC Four', sci: ['cantor', 'boltzmann', 'godel', 'turing'], chapters: ['urn'] }),
  f('storymaths', 'The Story of Maths', 2008, 'series', ['math'], 'Marcus du Sautoy', { ch: 'BBC Four', eps: 4, sci: ['euclid', 'brahmagupta', 'fermat', 'riemann'] }),
  f('code', 'The Code', 2011, 'series', ['math'], 'Marcus du Sautoy', { ch: 'BBC Two', eps: 3, sci: ['fibonacci'], chapters: ['patterns'] }),
  f('fermat', 'Fermat’s Last Theorem', 1996, 'doc', ['math'], 'Simon Singh, John Lynch', { ch: 'BBC Horizon', sci: ['fermat'], chapters: ['pythagoras'] }),
  f('joystats', 'The Joy of Stats', 2010, 'doc', ['math'], 'Hans Rosling', { ch: 'BBC Four', chapters: ['average', 'regression'] }),
  f('colorsinf', 'Colors of Infinity', 1995, 'doc', ['math'], 'Arthur C. Clarke', { sci: ['mandelbrotB'], chapters: ['mandelbrot'] }),
  f('hiddendim', 'Hunting the Hidden Dimension', 2008, 'doc', ['math'], 'NOVA', { ch: 'PBS', sci: ['mandelbrotB'], chapters: ['fractaltree', 'koch'] }),
  f('greatmath', 'The Great Math Mystery', 2015, 'doc', ['math', 'phys'], 'NOVA', { ch: 'PBS', sci: ['pythagoras', 'galileo'] }),
  f('erdos', 'N Is a Number: A Portrait of Paul Erdős', 1993, 'doc', ['math'], 'George Paul Csicsery', { chapters: ['sieve'] }),
  f('bitplayer', 'The Bit Player', 2018, 'doc', ['math'], 'Mark Levinson', { sci: ['boole'], chapters: ['events'] }),
  f('elegant', 'The Elegant Universe', 2003, 'series', ['phys'], 'Brian Greene', { ch: 'PBS · NOVA', eps: 3, sci: ['einstein'], chapters: ['relativity'] }),
  f('particlefever', 'Particle Fever', 2013, 'doc', ['phys'], 'Mark Levinson', { chapters: ['pairprod'] }),
  f('cosmos80', 'Cosmos: A Personal Voyage', 1980, 'series', ['astro', 'phys'], 'Carl Sagan', { ch: 'PBS', eps: 13, sci: ['kepler', 'eratosthenes'], chapters: ['planets', 'orbits'] }),
  f('cosmos14', 'Cosmos: A Spacetime Odyssey', 2014, 'series', ['astro', 'phys'], 'Neil deGrasse Tyson', { eps: 13, sci: ['newton', 'faraday'], chapters: ['parallax', 'hubble'] }),
  f('mysterymatter', 'The Mystery of Matter: Search for the Elements', 2015, 'series', ['chem'], 'PBS', { eps: 3, sci: ['mendeleev', 'curie', 'davy'], chapters: ['table'] }),
  // ── игрални филми ──
  f('infinity', 'The Man Who Knew Infinity', 2015, 'film', ['math'], 'Matt Brown', { age: 12, sci: ['ramanujan'], chapters: ['sieve'] }),
  f('beautifulmind', 'A Beautiful Mind', 2001, 'film', ['math'], 'Ron Howard', { age: 12, chapters: ['dice'] }),
  f('imitation', 'The Imitation Game', 2014, 'film', ['math'], 'Morten Tyldum', { age: 12, sci: ['turing'], chapters: ['folding'] }),
  f('hiddenfigures', 'Hidden Figures', 2016, 'film', ['math', 'astro'], 'Theodore Melfi', { age: 'all', chapters: ['orbits'] }),
  f('theoryeverything', 'The Theory of Everything', 2014, 'film', ['phys', 'astro'], 'James Marsh', { age: 12, sci: ['hawking'], chapters: ['blackhole'] }),
  f('radioactive', 'Radioactive', 2019, 'film', ['chem', 'phys'], 'Marjane Satrapi', { age: 12, sci: ['curie'], chapters: ['atom'] }),
  f('oppenheimer', 'Oppenheimer', 2023, 'film', ['phys'], 'Christopher Nolan', { age: 16, sci: ['einstein', 'fermi'], chapters: ['atom'] })
]

export const AL_KHALILI = AK
const enc = encodeURIComponent
export const links = film => ({
  youtube: `https://www.youtube.com/results?search_query=${enc(`${film.title} ${film.by === AK ? 'Jim Al-Khalili' : ''} ${film.kind === 'film' ? 'trailer' : 'documentary'}`.replace(/\s+/g, ' ').trim())}`,
  wiki: `https://en.wikipedia.org/w/index.php?search=${enc(film.title)}&title=Special:Search&go=Go`,
  imdb: `https://www.imdb.com/find/?q=${enc(`${film.title} ${film.year}`)}`
})
