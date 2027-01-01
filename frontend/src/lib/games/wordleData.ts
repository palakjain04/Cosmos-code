/** Curated 5-letter space vocabulary for AstroWordle, each with a clue and educational fact. */

export interface WordleEntry {
  word: string;
  category: string;
  hint: string;
  fact: string;
}

export const SPACE_WORDS: WordleEntry[] = [
  { word: "ORBIT", category: "Mechanics", hint: "The curved path a satellite traces around a planet.", fact: "An orbit is a balance between forward speed and gravity—the ISS falls continuously toward Earth while moving fast enough to keep missing it." },
  { word: "COMET", category: "Solar System", hint: "An icy wanderer that grows a glowing tail near the Sun.", fact: "Comets carry pristine ice and dust left over from the birth of the solar system 4.6 billion years ago; their tails always point away from the Sun." },
  { word: "VENUS", category: "Planets", hint: "Our hottest planetary neighbour, hidden beneath thick clouds.", fact: "Venus spins backwards compared to most planets, and one Venusian day (243 Earth days) is longer than its year (225 Earth days)." },
  { word: "EARTH", category: "Planets", hint: "The third rock from the Sun and our pale blue dot.", fact: "Earth is the only known world with liquid surface oceans, plate tectonics, and a global magnetic field working together to shelter life." },
  { word: "PLUTO", category: "Dwarf Planets", hint: "Discovered in 1930 and visited by New Horizons in 2015.", fact: "New Horizons revealed a vast nitrogen-ice glacier shaped like a heart—Sputnik Planitia—stretching over 1,000 km across Pluto." },
  { word: "SOLAR", category: "The Sun", hint: "Relating to our home star, its wind, or its flares.", fact: "Solar panels convert sunlight directly into electricity, powering satellites, the ISS, and even Juno out at Jupiter." },
  { word: "LUNAR", category: "The Moon", hint: "Relating to Earth's natural satellite.", fact: "Lunar gravity drives Earth's ocean tides and stabilizes our planet's axial tilt, keeping Earth's climate relatively steady over millions of years." },
  { word: "TITAN", category: "Moons", hint: "Saturn's largest moon, wrapped in a thick orange haze.", fact: "Titan is the only moon with a dense atmosphere and the only world besides Earth with liquid rivers, lakes, and rain—made of methane and ethane." },
  { word: "ROVER", category: "Exploration", hint: "A wheeled robot built to drive across another world.", fact: "NASA's Opportunity rover was designed to last 90 Martian days; it drove for nearly 15 years and covered more than a marathon (45.16 km)." },
  { word: "PROBE", category: "Exploration", hint: "An uncrewed spacecraft sent to explore distant worlds.", fact: "Voyager 1, launched in 1977, is the farthest human-made probe—over 24 billion km away in interstellar space." },
  { word: "FLARE", category: "The Sun", hint: "A sudden burst of radiation from tangled solar magnetic fields.", fact: "An X-class solar flare releases energy equivalent to tens of millions of hydrogen bombs in just a few minutes." },
  { word: "OZONE", category: "Atmospheres", hint: "A stratospheric gas layer that shields life from UV light.", fact: "Scientists search exoplanet atmospheres for ozone alongside oxygen as a potential chemical biosignature." },
  { word: "PHASE", category: "Astronomy", hint: "From new to crescent to full and back again.", fact: "Galileo's 1610 observation that Venus goes through a complete set of phases proved it orbits the Sun, not Earth." },
  { word: "RINGS", category: "Planets", hint: "Icy bands encircling Saturn, Jupiter, Uranus, and Neptune.", fact: "Saturn's main rings span 282,000 km across yet are often thinner than a two-story house—just 10 to 30 metres thick." },
  { word: "MOONS", category: "Solar System", hint: "Natural satellites orbiting planets and dwarf planets.", fact: "Over 290 moons are known in our solar system; Saturn and Jupiter each host more than 90." },
  { word: "STARS", category: "Deep Space", hint: "Luminous spheres of plasma fusing hydrogen in their cores.", fact: "Nearly every heavy element in your body—carbon, oxygen, iron—was forged inside ancient stars and scattered by supernovae." },
  { word: "SPACE", category: "Cosmos", hint: "The vast near-vacuum beyond Earth's atmosphere.", fact: "The Kármán line at 100 km altitude is widely used as the boundary where aeronautics ends and spaceflight begins." },
  { word: "LIGHT", category: "Physics", hint: "Travels at 299,792 km per second in a vacuum.", fact: "Because light takes time to travel, looking at distant galaxies with Webb or Hubble means looking billions of years back in time." },
  { word: "CRAFT", category: "Engineering", hint: "Short for a vehicle built to fly beyond Earth.", fact: "Spacecraft must survive temperature swings of hundreds of degrees between direct sunlight and deep shadow." },
  { word: "ATLAS", category: "Rockets", hint: "A historic U.S. rocket family that launched John Glenn and Perseverance.", fact: "Atlas V launched Curiosity, Perseverance, New Horizons, Juno, and OSIRIS-REx across the solar system." },
  { word: "CERES", category: "Dwarf Planets", hint: "The largest object in the asteroid belt between Mars and Jupiter.", fact: "Visited by NASA's Dawn spacecraft in 2015, Ceres contains bright salt deposits left behind by briny water erupting from underground." },
  { word: "VESTA", category: "Asteroids", hint: "The second-most-massive body in the main asteroid belt.", fact: "Vesta has a colossal southern impact crater, Rheasilvia, whose central peak rivals Olympus Mons as one of the tallest mountains in the solar system." },
  { word: "ORION", category: "Constellations", hint: "The Hunter in the winter sky—and NASA's Artemis crew capsule.", fact: "Orion's belt points toward Sirius, the brightest star in the night sky, while its sword holds the bright Orion Nebula star nursery." },
  { word: "DRACO", category: "Constellations", hint: "The Dragon winding around the north celestial pole.", fact: "Around 4,700 years ago, when the Egyptian pyramids were built, Thuban in Draco—not Polaris—was Earth's North Star." },
  { word: "VIRGO", category: "Constellations", hint: "Home to a massive supercluster of thousands of galaxies.", fact: "The Virgo Cluster lies about 54 million light-years away and includes giant galaxy M87, whose black hole was the first ever imaged." },
  { word: "ARIES", category: "Constellations", hint: "The Ram of the zodiac, once marking the March equinox.", fact: "Because Earth's axis wobbles over a 25,800-year cycle (precession), the March equinox point has slowly drifted out of Aries into Pisces." },
  { word: "LIBRA", category: "Constellations", hint: "The Scales—the only zodiac constellation representing an object.", fact: "Libra hosts Gliese 581, a red dwarf star system that played an early starring role in the search for rocky exoplanets." },
  { word: "MIMAS", category: "Moons", hint: "A small icy moon of Saturn famous for its giant Herschel crater.", fact: "Despite looking like the Death Star, Mimas's subtle wobble revealed evidence of a young, hidden liquid ocean beneath its icy shell." },
  { word: "ARIEL", category: "Moons", hint: "The brightest of Uranus's five major moons.", fact: "Ariel's surface is crisscrossed by deep canyons and smooth plains, suggesting past cryovolcanic resurfacing." },
  { word: "DIONE", category: "Moons", hint: "An icy Saturnian moon striped with bright tectonic ice cliffs.", fact: "Cassini found thin oxygen ions around Dione and towering ice fractures hundreds of metres high on its trailing hemisphere." },
  { word: "DWARF", category: "Astronomy", hint: "Describes both tiny stars (red/white) and worlds like Pluto.", fact: "Red dwarfs make up roughly 70% of all stars in the Milky Way and can burn steadily for trillions of years." },
  { word: "GIANT", category: "Astronomy", hint: "Gas and ice planets, or swollen aging stars like Betelgeuse.", fact: "In about 5 billion years, our Sun will expand into a red giant hundreds of times wider than it is today." },
  { word: "ASTRO", category: "Prefix", hint: "Greek root meaning 'star', used across space science.", fact: "From astrophysics to astrobiology, the root 'astron' connects modern space science back to ancient sky watchers." },
  { word: "DELTA", category: "Rockets", hint: "A long-running rocket family—and ancient river deposits on Mars.", fact: "Perseverance is exploring an ancient river delta in Jezero Crater where sediments could preserve signs of past Martian life." },
  { word: "POLAR", category: "Orbits", hint: "An orbit that passes over both of a planet's poles.", fact: "Polar orbits let Earth-observation satellites scan every square kilometre of our planet as Earth rotates underneath." },
  { word: "RADAR", category: "Instruments", hint: "Uses radio waves to see straight through thick planetary clouds.", fact: "Magellan's synthetic-aperture radar mapped 98% of Venus's surface right through its impenetrable sulfuric-acid cloud deck." },
  { word: "LASER", category: "Instruments", hint: "Focused beam used to measure lunar distance and transmit data.", fact: "NASA's Psyche spacecraft demonstrated deep-space laser communications, streaming high-definition video from 31 million km away." },
  { word: "RADIO", category: "Astronomy", hint: "Long-wavelength light that revealed pulsars and the Big Bang's echo.", fact: "In 1932, Karl Jansky detected radio waves from the Milky Way's centre, launching the field of radio astronomy." },
  { word: "GAMMA", category: "Deep Space", hint: "The highest-energy form of electromagnetic radiation.", fact: "Gamma-ray bursts are the most luminous explosions in the universe, briefly outshining entire galaxies when massive stars collapse." },
  { word: "XRAYS", category: "Deep Space", hint: "High-energy light emitted by superheated gas around black holes.", fact: "Because Earth's atmosphere blocks X-rays, observatories like NASA's Chandra must orbit high in space to study them." },
  { word: "CLOUD", category: "Deep Space", hint: "Oort _____: the distant icy shell surrounding our solar system.", fact: "Giant molecular clouds of cold hydrogen gas and dust are the birthplaces of new stars and planetary systems." },
  { word: "CRUST", category: "Geology", hint: "The outermost solid rocky shell of a planet or moon.", fact: "NASA's InSight lander used marsquakes to measure Mars's crust at roughly 24 to 72 km thick." },
  { word: "MAGMA", category: "Geology", hint: "Molten rock beneath a planet's surface—and once global oceans on the Moon.", fact: "Shortly after the Moon formed, its entire exterior was a glowing magma ocean hundreds of kilometres deep." },
  { word: "WATER", category: "Astrobiology", hint: "Liquid _____ is the primary ingredient scientists follow in the search for life.", fact: "India's Chandrayaan-1 mission helped confirm the widespread presence of water molecules on the lunar surface." },
  { word: "CHUTE", category: "Landing", hint: "Supersonic canopy that slows capsules and Mars landers during entry.", fact: "Perseverance's 21.5-metre parachute carried a secret binary message woven into its red-and-white panels: 'Dare Mighty Things'." },
  { word: "STAGE", category: "Rockets", hint: "A detachable rocket section dropped once its fuel is spent.", fact: "Multi-stage rockets shed empty tanks mid-flight so the remaining engines don't waste energy accelerating dead weight." },
  { word: "BOOST", category: "Rockets", hint: "An extra push from strap-on engines or a planetary gravity assist.", fact: "Spacecraft use gravitational boosts—slingshotting past planets—to reach the outer solar system with far less fuel." },
  { word: "BURNS", category: "Mechanics", hint: "Timed engine firings that raise, lower, or circularize an orbit.", fact: "Orbital mechanics is counterintuitive: firing a thruster backwards slows a spacecraft down, dropping it into a lower, faster orbit." },
  { word: "NADIR", category: "Navigation", hint: "The point directly beneath a spacecraft, opposite the zenith.", fact: "Earth-observing cameras on satellites are typically mounted on the nadir face so they point straight down at the planet." },
  { word: "UMBRA", category: "Eclipses", hint: "The darkest central cone of a planet's or moon's shadow.", fact: "To experience a total solar eclipse, you must stand inside the narrow path of the Moon's umbra as it sweeps across Earth." },
  { word: "EJECT", category: "Safety", hint: "Launch escape systems pull crew capsules clear in an emergency.", fact: "Modern crew capsules like Orion and Crew Dragon use rapid abort thrusters that can outrun a failing booster in milliseconds." },
  { word: "DOCKS", category: "Operations", hint: "Joins two spacecraft airtight in orbit so crews can transfer.", fact: "Automated docking on the ISS uses laser rangefinders and optical targets to align two 28,000 km/h vehicles within millimetres." },
  { word: "CREWS", category: "Human Spaceflight", hint: "Teams of astronauts living and working aboard orbital stations.", fact: "Over 600 people from more than 40 countries have flown to space since Yuri Gagarin's 1961 flight." },
  { word: "SUITS", category: "Human Spaceflight", hint: "Personal miniature spacecraft worn during spacewalks.", fact: "An EVA spacesuit supplies oxygen, removes carbon dioxide, and circulates chilled water through miles of tiny tubes to keep astronauts cool." },
  { word: "ARGON", category: "Atmospheres", hint: "A noble gas making up nearly 2% of Mars's thin atmosphere.", fact: "Argon is also used as a propellant in modern Hall-effect electric thrusters aboard thousands of satellites." },
  { word: "XENON", category: "Propulsion", hint: "Heavy noble gas prized as fuel for deep-space ion engines.", fact: "Ion thrusters accelerate xenon ions to over 30 km/s using electric fields, achieving 10× the fuel efficiency of chemical rockets." },
  { word: "QUARK", category: "Physics", hint: "Fundamental particle that combined into protons microseconds after the Big Bang.", fact: "In the first millionth of a second after the Big Bang, the universe was a blazing soup of free quarks and gluons." },
  { word: "BOSON", category: "Physics", hint: "A force-carrying particle—like the photon that carries starlight.", fact: "Photons are massless bosons that can travel billions of light-years across the expanding universe without decaying." },
  { word: "PULSE", category: "Deep Space", hint: "Regular radio beat emitted by a rapidly spinning neutron star.", fact: "Millisecond pulsars spin hundreds of times per second with timing precision rivalling atomic clocks." },
  { word: "HALOS", category: "Deep Space", hint: "Vast invisible spheres of dark matter surrounding galaxies.", fact: "Most of the Milky Way's mass isn't in its stars—it sits in an enormous dark matter halo holding the spinning galaxy together." },
  { word: "DISKS", category: "Deep Space", hint: "Flat swirling sheets of gas and dust where new planets form.", fact: "Protoplanetary disks around young stars show concentric gaps carved out by newborn planets sweeping up material." },
  { word: "FLOWN", category: "History", hint: "Past participle for hardware tested in actual spaceflight.", fact: "Space engineers prize 'flight-proven' hardware because radiation, vacuum, and launch vibrations expose flaws no ground test catches." },
  { word: "IONIC", category: "Propulsion", hint: "Relating to electrically charged atoms used in plasma thrusters.", fact: "Ion propulsion enabled Japan's Hayabusa2 and NASA's Dawn to visit multiple asteroids on a single tank of propellant." },
  { word: "TILTS", category: "Planets", hint: "Axial lean that gives Earth and Mars their changing seasons.", fact: "Uranus tilts an extreme 98 degrees on its side, rolling around the Sun with 42-year-long polar summers and winters." },
  { word: "TIDES", category: "Physics", hint: "Gravitational stretching that heats Jupiter's moon Io and Europa.", fact: "Tidal flexing from Jupiter kneads Io's interior so violently that Io is the most volcanically active world in the solar system." },
  { word: "SHOCK", category: "Space Weather", hint: "Bow _____: where the supersonic solar wind slams into Earth's magnetosphere.", fact: "Earth's magnetic bow shock deflects most of the solar wind around our planet, protecting our atmosphere from erosion." },
  { word: "CHASM", category: "Geology", hint: "Deep canyon on Mars or icy moons like Ariel and Miranda.", fact: "Verona Rupes on Uranus's moon Miranda is a 20-km-tall ice cliff—the tallest known cliff in the solar system." },
  { word: "BASIN", category: "Geology", hint: "A gigantic impact depression like the Moon's South Pole–Aitken.", fact: "The South Pole–Aitken basin is 2,500 km wide and 8 km deep, exposing ancient rock from deep inside the Moon's mantle." },
  { word: "RIDGE", category: "Geology", hint: "Wrinkle _____: tectonic folds formed as the Moon and Mercury cooled and shrank.", fact: "Mercury has shrunk by roughly 7 km in radius since it formed, buckling its crust into towering lobate ridges." },
  { word: "DUNES", category: "Geology", hint: "Wind-sculpted sand hills seen on Mars, Venus, and Titan.", fact: "Dark basaltic sand dunes march slowly across Mars's surface, sculpted by thin winds and photographed from orbit over years." },
  { word: "FROST", category: "Planets", hint: "Thin frozen carbon dioxide or water coating Martian mornings.", fact: "Near Mars's equator, giant volcanoes like Olympus Mons collect morning water-ice frost before the Sun evaporates it." },
  { word: "GLEAM", category: "Astronomy", hint: "A faint glint of reflected starlight off icy rings or distant worlds.", fact: "Astronomers measure subtle changes in a planet's reflected gleam (phase curve) to deduce its cloud cover and surface texture." },
].filter((e) => e.category !== "Skip" && e.word.length === 5 && /^[A-Z]{5}$/.test(e.word));

export type TileState = "correct" | "present" | "absent" | "empty";

/** Official Wordle duplicate-letter evaluation. */
export function evaluateGuess(guess: string, target: string): TileState[] {
  const g = guess.toUpperCase().split("");
  const t = target.toUpperCase().split("");
  const res: TileState[] = Array(5).fill("absent");
  const counts: Record<string, number> = {};

  for (let i = 0; i < 5; i++) {
    if (g[i] === t[i]) {
      res[i] = "correct";
    } else {
      counts[t[i]] = (counts[t[i]] ?? 0) + 1;
    }
  }
  for (let i = 0; i < 5; i++) {
    if (res[i] === "correct") continue;
    if ((counts[g[i]] ?? 0) > 0) {
      res[i] = "present";
      counts[g[i]] -= 1;
    }
  }
  return res;
}

/** Deterministic daily index based on local calendar date. */
export function dailyWordIndex(now = new Date()): number {
  const epoch = new Date(2026, 0, 1);
  const local = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const days = Math.floor((local.getTime() - epoch.getTime()) / 86_400_000);
  return ((days % SPACE_WORDS.length) + SPACE_WORDS.length) % SPACE_WORDS.length;
}
