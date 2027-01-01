/** 8 handcrafted 4x4 Cosmic Connections boards (NYT Connections-style space grouping puzzles). */

export interface ConnectionGroup {
  tier: 0 | 1 | 2 | 3; // 0 = easiest, 3 = trickiest
  title: string;
  items: [string, string, string, string];
  note: string;
}

export interface ConnectionBoard {
  id: string;
  name: string;
  groups: [ConnectionGroup, ConnectionGroup, ConnectionGroup, ConnectionGroup];
}

export const CONNECTION_BOARDS: ConnectionBoard[] = [
  {
    id: "solar-explorers",
    name: "Solar Explorers",
    groups: [
      { tier: 0, title: "Galilean moons of Jupiter", items: ["IO", "EUROPA", "GANYMEDE", "CALLISTO"], note: "Discovered by Galileo in 1610—the first moons ever seen orbiting another planet." },
      { tier: 1, title: "NASA Mars rovers", items: ["SOJOURNER", "SPIRIT", "CURIOSITY", "PERSEVERANCE"], note: "Four generations of robotic geologists that drove across Mars from 1997 to today." },
      { tier: 2, title: "ISRO missions", items: ["CHANDRAYAAN", "MANGALYAAN", "ADITYA-L1", "ASTROSAT"], note: "India's flagship Moon, Mars, Sun, and multi-wavelength astronomy missions." },
      { tier: 3, title: "Space telescopes", items: ["HUBBLE", "WEBB", "CHANDRA", "KEPLER"], note: "Orbiting observatories that revealed exoplanets, X-ray black holes, and the early universe." },
    ],
  },
  {
    id: "beyond-earth",
    name: "Beyond Earth",
    groups: [
      { tier: 0, title: "Dwarf planets", items: ["PLUTO", "CERES", "ERIS", "MAKEMAKE"], note: "Worlds massive enough to be round, but sharing their orbital zones with other bodies." },
      { tier: 1, title: "Parts of a rocket", items: ["NOZZLE", "FAIRING", "BOOSTER", "STAGE"], note: "Core hardware that protects the payload, produces thrust, and sheds empty mass in flight." },
      { tier: 2, title: "Bright winter-sky stars", items: ["SIRIUS", "RIGEL", "BETELGEUSE", "ALDEBARAN"], note: "Luminaries anchoring Orion, Canis Major, and Taurus in the northern winter sky." },
      { tier: 3, title: "Apollo lunar modules", items: ["EAGLE", "INTREPID", "FALCON", "CHALLENGER"], note: "Callsigns of the spider-like landers that carried astronauts down to the Moon." },
    ],
  },
  {
    id: "cosmic-phenomena",
    name: "Cosmic Phenomena",
    groups: [
      { tier: 0, title: "Types of eclipses & shadows", items: ["UMBRA", "PENUMBRA", "TOTALITY", "TRANSIT"], note: "Geometry of alignments when one celestial body crosses in front of another." },
      { tier: 1, title: "Moons of Saturn", items: ["TITAN", "ENCELADUS", "MIMAS", "DIONE"], note: "Saturn hosts over 140 moons—from hazy Titan to geyser-spouting Enceladus." },
      { tier: 2, title: "Rocket propellants", items: ["KEROSENE", "METHANE", "HYDRAZINE", "XENON"], note: "Fuels ranging from dense chemical boosters to ultra-efficient electric ion thrusters." },
      { tier: 3, title: "Famous nebulae", items: ["CRAB", "EAGLE", "ORION", "CARINA"], note: "Glowing clouds of gas and dust—both stellar nurseries and supernova remnants." },
    ],
  },
  {
    id: "orbital-mechanics",
    name: "Orbital Mechanics",
    groups: [
      { tier: 0, title: "Orbital points & extremes", items: ["APOGEE", "PERIGEE", "ZENITH", "NADIR"], note: "Reference points describing a satellite's farthest, closest, overhead, and downward directions." },
      { tier: 1, title: "Space stations", items: ["SKYLAB", "MIR", "ISS", "TIANGONG"], note: "Crewed orbital outposts where humans learned to live and work in microgravity." },
      { tier: 2, title: "Asteroids visited by spacecraft", items: ["BENNU", "RYUGU", "VESTA", "DIMORPHOS"], note: "Small worlds sampled, orbited, or deflected by OSIRIS-REx, Hayabusa2, Dawn, and DART." },
      { tier: 3, title: "Pioneers of spaceflight", items: ["GAGARIN", "TERESHKOVA", "ARMSTRONG", "SARABHAI"], note: "Trailblazers who launched the human spaceflight era and India's space programme." },
    ],
  },
  {
    id: "sky-and-earth",
    name: "Sky & Signals",
    groups: [
      { tier: 0, title: "Layers of the Sun", items: ["CORE", "PHOTOSPHERE", "CHROMOSPHERE", "CORONA"], note: "From the 15-million-degree fusion core out to the million-degree solar corona." },
      { tier: 1, title: "Heavy-lift rockets", items: ["SATURN V", "FALCON HEAVY", "SLS", "LVM3"], note: "Flagship heavy boosters engineered for lunar, planetary, and deep-space missions." },
      { tier: 2, title: "Zodiac constellations", items: ["ARIES", "VIRGO", "LIBRA", "SCORPIUS"], note: "Constellations lying along the ecliptic—the apparent annual path of the Sun." },
      { tier: 3, title: "Space weather phenomena", items: ["AURORA", "SOLAR FLARE", "SUNSPOT", "SOLAR WIND"], note: "Magnetic and particle activity driven by the Sun that interacts with planetary magnetospheres." },
    ],
  },
  {
    id: "deep-universe",
    name: "Deep Universe",
    groups: [
      { tier: 0, title: "Exotic stellar remnants", items: ["PULSAR", "MAGNETAR", "WHITE DWARF", "BLACK HOLE"], note: "Dense endpoints left behind after stars exhaust their nuclear fuel." },
      { tier: 1, title: "Iconic galaxies", items: ["ANDROMEDA", "WHIRLPOOL", "SOMBRERO", "TRIANGULUM"], note: "Spiral galaxies spanning tens of thousands of light-years across the local universe." },
      { tier: 2, title: "Moons of Uranus", items: ["MIRANDA", "ARIEL", "UMBRIEL", "TITANIA"], note: "Unlike other moons named from mythology, Uranus's moons are named after Shakespeare and Pope characters." },
      { tier: 3, title: "NASA planetary landers", items: ["VIKING", "PATHFINDER", "PHOENIX", "INSIGHT"], note: "Stationary landers that sampled Martian soil, polar ice, weather, and marsquakes." },
    ],
  },
];
