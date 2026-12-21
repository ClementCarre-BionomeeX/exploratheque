// SPDX-License-Identifier: LGPL-3.0-or-later
// Les faits sourcés du rayon ⚡ L'énergie.
// Chaque fait : v (la valeur dans l'unité dite par `u`, ou [min, max], ou null), cite (la phrase exacte, présente dans le
// fichier brut, espaces normalisés), src (fichier de donnees/brut/), et pour les nombres `ecrit` : comment la valeur est
// écrite dans la citation (« 9×10<sup>3</sup> », « 4–5×10<sup>4</sup> », « 6.02214076×1023 »…) et `facteur` (ex. 1000
// pour des kJ ramenés en J). tests/energie-check.mjs vérifie : citation dans le fichier, `ecrit` dans la citation,
// lireNombre(ecrit) × facteur = v, adresse = révision téléchargée.
export const REVISIONS = {
  'wikipedia-en-absolute-zero.txt': 'https://en.wikipedia.org/w/index.php?oldid=1392517996',
  'wikipedia-en-arrow-of-time.txt': 'https://en.wikipedia.org/w/index.php?oldid=1387767318',
  'wikipedia-en-basal-metabolic-rate.txt': 'https://en.wikipedia.org/w/index.php?oldid=1382028792',
  'wikipedia-en-calorie.txt': 'https://en.wikipedia.org/w/index.php?oldid=1389253917',
  'wikipedia-en-carnot-heat-engine.txt': 'https://en.wikipedia.org/w/index.php?oldid=1390940586',
  'wikipedia-en-conservation-of-energy.txt': 'https://en.wikipedia.org/w/index.php?oldid=1386609162',
  'wikipedia-en-electric-battery.txt': 'https://en.wikipedia.org/w/index.php?oldid=1392592984',
  'wikipedia-en-electric-motor.txt': 'https://en.wikipedia.org/w/index.php?oldid=1392414334',
  'wikipedia-en-electronvolt.txt': 'https://en.wikipedia.org/w/index.php?oldid=1377894963',
  'wikipedia-en-energy-conversion-efficiency-wikitexte.txt': 'https://en.wikipedia.org/w/index.php?oldid=1389723061',
  'wikipedia-en-energy-conversion-efficiency.txt': 'https://en.wikipedia.org/w/index.php?oldid=1389723061',
  'wikipedia-en-energy.txt': 'https://en.wikipedia.org/w/index.php?oldid=1378442640',
  'wikipedia-en-entropy-and-life.txt': 'https://en.wikipedia.org/w/index.php?oldid=1392195170',
  'wikipedia-en-entropy-statistical-thermodynamics.txt': 'https://en.wikipedia.org/w/index.php?oldid=1372134239',
  'wikipedia-en-entropy.txt': 'https://en.wikipedia.org/w/index.php?oldid=1389938329',
  'wikipedia-en-first-law-of-thermodynamics.txt': 'https://en.wikipedia.org/w/index.php?oldid=1366986255',
  'wikipedia-en-food-energy-wikitexte.txt': 'https://en.wikipedia.org/w/index.php?oldid=1389538521',
  'wikipedia-en-food-energy.txt': 'https://en.wikipedia.org/w/index.php?oldid=1389538521',
  'wikipedia-en-fossil-fuel.txt': 'https://en.wikipedia.org/w/index.php?oldid=1385761699',
  'wikipedia-en-heat-engine.txt': 'https://en.wikipedia.org/w/index.php?oldid=1392302793',
  'wikipedia-en-heat.txt': 'https://en.wikipedia.org/w/index.php?oldid=1377160981',
  'wikipedia-en-hydroelectricity.txt': 'https://en.wikipedia.org/w/index.php?oldid=1391637097',
  'wikipedia-en-incandescent-light-bulb.txt': 'https://en.wikipedia.org/w/index.php?oldid=1392349460',
  'wikipedia-en-james-prescott-joule.txt': 'https://en.wikipedia.org/w/index.php?oldid=1392525638',
  'wikipedia-en-joule.txt': 'https://en.wikipedia.org/w/index.php?oldid=1387005392',
  'wikipedia-en-kelvin.txt': 'https://en.wikipedia.org/w/index.php?oldid=1389960994',
  'wikipedia-en-kettle.txt': 'https://en.wikipedia.org/w/index.php?oldid=1388540512',
  'wikipedia-en-kilowatt-hour.txt': 'https://en.wikipedia.org/w/index.php?oldid=1389459246',
  'wikipedia-en-kinetic-energy.txt': 'https://en.wikipedia.org/w/index.php?oldid=1370969006',
  'wikipedia-en-laws-of-thermodynamics.txt': 'https://en.wikipedia.org/w/index.php?oldid=1385847950',
  'wikipedia-en-led-lamp.txt': 'https://en.wikipedia.org/w/index.php?oldid=1391375115',
  'wikipedia-en-lithium-ion-battery.txt': 'https://en.wikipedia.org/w/index.php?oldid=1392670296',
  'wikipedia-en-ludwig-boltzmann.txt': 'https://en.wikipedia.org/w/index.php?oldid=1392525651',
  'wikipedia-en-microstate-statistical-mechanics.txt': 'https://en.wikipedia.org/w/index.php?oldid=1364540181',
  'wikipedia-en-mole-unit.txt': 'https://en.wikipedia.org/w/index.php?oldid=1390478175',
  'wikipedia-en-muscle.txt': 'https://en.wikipedia.org/w/index.php?oldid=1390717687',
  'wikipedia-en-nicolas-leonard-sadi-carnot.txt': 'https://en.wikipedia.org/w/index.php?oldid=1379960021',
  'wikipedia-en-nuclear-power.txt': 'https://en.wikipedia.org/w/index.php?oldid=1391272320',
  'wikipedia-en-orders-of-magnitude-energy-wikitexte.txt': 'https://en.wikipedia.org/w/index.php?oldid=1392160118',
  'wikipedia-en-orders-of-magnitude-energy.txt': 'https://en.wikipedia.org/w/index.php?oldid=1392160118',
  'wikipedia-en-orders-of-magnitude-power-wikitexte.txt': 'https://en.wikipedia.org/w/index.php?oldid=1383365286',
  'wikipedia-en-orders-of-magnitude-power.txt': 'https://en.wikipedia.org/w/index.php?oldid=1383365286',
  'wikipedia-en-pendulum.txt': 'https://en.wikipedia.org/w/index.php?oldid=1391088262',
  'wikipedia-en-perpetual-motion.txt': 'https://en.wikipedia.org/w/index.php?oldid=1391272824',
  'wikipedia-en-photosynthesis.txt': 'https://en.wikipedia.org/w/index.php?oldid=1390736525',
  'wikipedia-en-photosynthetic-efficiency.txt': 'https://en.wikipedia.org/w/index.php?oldid=1391106773',
  'wikipedia-en-potential-energy.txt': 'https://en.wikipedia.org/w/index.php?oldid=1391665150',
  'wikipedia-en-second-law-of-thermodynamics.txt': 'https://en.wikipedia.org/w/index.php?oldid=1390089814',
  'wikipedia-en-solar-cell-efficiency.txt': 'https://en.wikipedia.org/w/index.php?oldid=1389729297',
  'wikipedia-en-solar-irradiance.txt': 'https://en.wikipedia.org/w/index.php?oldid=1390897569',
  'wikipedia-en-solar-power.txt': 'https://en.wikipedia.org/w/index.php?oldid=1392077644',
  'wikipedia-en-specific-heat-capacity.txt': 'https://en.wikipedia.org/w/index.php?oldid=1388324224',
  'wikipedia-en-standard-gravity.txt': 'https://en.wikipedia.org/w/index.php?oldid=1381605911',
  'wikipedia-en-steam-engine.txt': 'https://en.wikipedia.org/w/index.php?oldid=1390693587',
  'wikipedia-en-sun.txt': 'https://en.wikipedia.org/w/index.php?oldid=1392000002',
  'wikipedia-en-thermodynamic-temperature.txt': 'https://en.wikipedia.org/w/index.php?oldid=1382826903',
  'wikipedia-en-third-law-of-thermodynamics.txt': 'https://en.wikipedia.org/w/index.php?oldid=1390717278',
  'wikipedia-en-watt.txt': 'https://en.wikipedia.org/w/index.php?oldid=1391156857',
  'wikipedia-en-wind-power.txt': 'https://en.wikipedia.org/w/index.php?oldid=1391649772',
  'wikipedia-en-world-energy-supply-and-consumption-wikitexte.txt': 'https://en.wikipedia.org/w/index.php?oldid=1392588633',
  'wikipedia-en-world-energy-supply-and-consumption.txt': 'https://en.wikipedia.org/w/index.php?oldid=1392588633',
  'wikipedia-fr-energie-physique.txt': 'https://fr.wikipedia.org/w/index.php?oldid=241714363',
};

const W = 'wikipedia-en-orders-of-magnitude-energy-wikitexte.txt';
const P = 'wikipedia-en-orders-of-magnitude-power-wikitexte.txt';
const R = 'wikipedia-en-energy-conversion-efficiency-wikitexte.txt';
const M = 'wikipedia-en-world-energy-supply-and-consumption-wikitexte.txt';

const FAITS = {
  // ---- Ce qu'est l'énergie ----
  definition: { v: null, src: 'wikipedia-fr-energie-physique.txt', cite: 'En physique, l\'énergie représente la capacité d\'un système à modifier l\'état d\'un autre système.' },
  formes: { v: null, src: 'wikipedia-en-energy.txt', cite: 'Forms of energy include the kinetic energy of a moving object, the potential energy stored by an object (for instance due to its position in a field), the elastic energy stored in a solid object, chemical energy associated with chemical reactions, the radiant energy carried by electromagnetic radiation' },
  motGrec: { v: null, src: 'wikipedia-en-energy.txt', cite: 'Energy (from Ancient Greek ἐνέργεια (enérgeia) \'activity\')' },
  conservation: { v: null, src: 'wikipedia-en-conservation-of-energy.txt', cite: 'Energy can neither be created nor destroyed; rather, it can only be transformed or transferred from one form to another.' },
  conservationFr: { v: null, src: 'wikipedia-fr-energie-physique.txt', cite: 'elle ne peut être ni perdue ni créée à partir de rien selon le principe de conservation de l\'énergie' },
  premierPrincipe: { v: null, src: 'wikipedia-en-first-law-of-thermodynamics.txt', cite: 'The first law of thermodynamics is a formulation of the law of conservation of energy in the context of thermodynamic processes.' },
  jouleExperiences: { v: 1843, ecrit: '1843', src: 'wikipedia-en-james-prescott-joule.txt', cite: 'His experiments about energy transformations were first published in 1843.' },
  jouleEquivalent: { v: 4.1868, ecrit: '4.1868', u: 'J par calorie', src: 'wikipedia-en-james-prescott-joule.txt', cite: 'Joule to estimate the mechanical equivalent of heat as 4.1868 joules per calorie' },
  perpetuel: { v: null, src: 'wikipedia-en-perpetual-motion.txt', cite: 'This kind of machine is impossible, since its existence would violate the first and/or second laws of thermodynamics.' },
  cinetique: { v: null, src: 'wikipedia-en-kinetic-energy.txt', cite: 'In classical mechanics, the kinetic energy of a non-rotating object of mass m traveling at a speed v is 12mv2.' },
  gravite: { v: 9.80665, ecrit: '9.80665', u: 'm/s²', src: 'wikipedia-en-standard-gravity.txt', cite: 'It is a constant defined by ISO standard 80000 as 9.80665 m/s2' },

  // ---- Le joule et ses cousins ----
  pomme: { v: 101.97, ecrit: '101.97', u: 'g', src: 'wikipedia-en-joule.txt', cite: 'The energy required to lift an apple up 1 m, assuming the apple has a mass of 101.97 g.' },
  watt: { v: 1, ecrit: '1', u: 'J par seconde', src: 'wikipedia-en-watt.txt', cite: 'equal to 1 joule per second' },
  kwh: { v: 3.6e6, ecrit: '3.6', facteur: 1e6, u: 'J', src: 'wikipedia-en-kilowatt-hour.txt', cite: 'is a non-SI unit of energy equal to 3.6 megajoules (MJ)' },
  kcal: { v: 4184, ecrit: '4184', u: 'J', src: 'wikipedia-en-calorie.txt', cite: 'one kilocalorie (one large calorie) is 4184 J' },
  ev: { v: 1.602176634e-19, ecrit: '1.602176634×10−19', u: 'J', src: 'wikipedia-en-electronvolt.txt', cite: 'Therefore, one electronvolt is equal to 1.602176634×10−19 J.' },
  avogadro: { v: 6.02214076e23, ecrit: '6.02214076×1023', src: 'wikipedia-en-mole-unit.txt', cite: 'One mole is an aggregate of exactly 6.02214076×1023 elementary entities' },
  graisse: { v: 37000, ecrit: '37', facteur: 1000, u: 'J par gramme', src: 'wikipedia-en-food-energy.txt', cite: 'fats and ethanol have the greatest amount of food energy per unit mass, 37 and 29 kJ/g (9 and 7 kcal/g)' },
  sucre: { v: 17000, ecrit: '17', facteur: 1000, u: 'J par gramme', src: 'wikipedia-en-food-energy.txt', cite: 'Proteins and most carbohydrates have about 17 kJ/g (4 kcal/g)' },
  eau: { v: 4184, ecrit: '4184', u: 'J pour 1 kg et 1 °C', src: 'wikipedia-en-specific-heat-capacity.txt', cite: 'the heat required to raise the temperature of 1 kg of water by 1 K is 4184 joules' },

  // ---- Échelle des énergies (Orders of magnitude (energy), tableau) ----
  photonVisible: { v: [1.6, 3.1], ecrit: '1.6–3.1', u: 'eV', src: W, cite: '|3–5×10<sup>−19</sup>{{nbsp}}J || Energy range of [[photon]]s in [[visible light]] (≈1.6–3.1{{nbsp}}eV)' },
  pommeChute: { v: 1, ecrit: '1', u: 'J', src: W, cite: '| 1{{nbsp}}J || Kinetic energy produced as an extra small apple (~100 grams' },
  saut: { v: 300, ecrit: '3×10<sup>2</sup>', u: 'J', src: W, cite: '|3×10<sup>2</sup>{{nbsp}}J || Kinetic energy of an average person jumping as high as they can' },
  soleilM2: { v: 1400, ecrit: '1.4×10<sup>3</sup>', u: 'J', src: W, cite: '|1.4×10<sup>3</sup>{{nbsp}}J || Total [[solar radiation]] received from the [[Sun]] by 1 [[square meter]] at the altitude of Earth\'s orbit per second' },
  pileAA: { v: 9000, ecrit: '9×10<sup>3</sup>', u: 'J', src: W, cite: '|9×10<sup>3</sup>{{nbsp}}J || Energy in an alkaline AA battery' },
  essence: { v: [4e4, 5e4], ecrit: '4–5×10<sup>4</sup>', u: 'J', src: W, cite: '| 4–5×10<sup>4</sup>{{nbsp}}J || Energy released by the [[combustion]] of 1 gram of [[gasoline]]' },
  barre: { v: 1.2e6, ecrit: '1.2×10<sup>6</sup>', u: 'J', src: W, cite: '|1.2×10<sup>6</sup>{{nbsp}}J || Approximate [[food energy]] of a snack such as a [[Snickers bar]] (280 food calories)' },
  barreKcal: { v: 280, ecrit: '280', u: 'kcal', src: W, cite: 'Approximate [[food energy]] of a snack such as a [[Snickers bar]] (280 food calories)' },
  jour: { v: 8.4e6, ecrit: '8.4×10<sup>6</sup>', u: 'J', src: W, cite: '|8.4×10<sup>6</sup>{{nbsp}}J || Recommended food energy intake per day for a moderately active woman (2000 food calories)' },
  eclair: { v: 1e9, ecrit: '1×10<sup>9</sup>', u: 'J', src: W, cite: '|1×10<sup>9</sup>{{nbsp}}J || Energy in an average [[lightning]] bolt' },
  reservoir: { v: 2e9, ecrit: '2×10<sup>9</sup>', u: 'J', src: W, cite: '|2×10<sup>9</sup>{{nbsp}}J || Combustion energy of {{convert|61|l|USgal}} of gasoline in a standard fuel tank of a car.' },
  frigo: { v: 4.5e9, ecrit: '4.5×10<sup>9</sup>', u: 'J', src: W, cite: '|4.5×10<sup>9</sup>{{nbsp}}J || Average annual energy usage of a standard [[refrigerator]]' },
  vie: { v: 2.4e11, ecrit: '2.4×10<sup>11</sup>', u: 'J', src: W, cite: '| 2.4×10<sup>11</sup>{{nbsp}}J || Approximate food energy consumed by an average human in an 80-year lifetime.' },
  terreSeconde: { v: 1.7e17, ecrit: '1.7×10<sup>17</sup>', u: 'J', src: W, cite: '|1.7×10<sup>17</sup>{{nbsp}}J || Total energy from the [[Sun]] that strikes the face of the [[Earth]] each second' },
  monde: { v: 6.2e20, ecrit: '6.2×10<sup>20</sup>', u: 'J', src: W, cite: '|6.2×10<sup>20</sup>{{nbsp}}J |World [[primary energy]] generation in 2023 (620 EJ).' },
  terreAn: { v: 5.5e24, ecrit: '5.5×10<sup>24</sup>', u: 'J', src: W, cite: '|5.5×10<sup>24</sup>{{nbsp}}J |Total energy from the [[Sun]] that strikes the face of the [[Earth]] each year' },
  soleilSeconde: { v: 3.828e26, ecrit: '3.828×10<sup>26</sup>', u: 'J', src: W, cite: '|3.828×10<sup>26</sup>{{nbsp}}J |Total radiative energy output of the [[Sun]] per second,' },

  // ---- Puissances (Orders of magnitude (power), tableau) ----
  pLed: { v: 7, ecrit: '7', u: 'W', src: P, cite: '|7 |\'\'tech:\'\' the power consumption of a typical [[Light-emitting diode]] (LED) light bulb' },
  pCerveau: { v: [20, 40], ecrit: '2–4 × 10<sup>1</sup>', u: 'W', src: P, cite: '|2–4 × 10<sup>1</sup> |\'\'biomed:\'\' approximate power consumption of the [[human brain]]' },
  pAmpoule: { v: 60, ecrit: '6 × 10<sup>1</sup>', u: 'W', src: P, cite: '|6 × 10<sup>1</sup> |\'\'tech:\'\' the power consumption of a typical household [[incandescent light bulb]]' },
  pRepos: { v: 100, ecrit: '1 × 10<sup>2</sup>', u: 'W', src: P, cite: '|1 × 10<sup>2</sup> |\'\'biomed:\'\' approximate [[basal metabolic rate]] of an [[adult]] [[human body]]' },
  pPanneau: { v: 120, ecrit: '1.2 × 10<sup>2</sup>', u: 'W', src: P, cite: '|1.2 × 10<sup>2</sup> |\'\'tech:\'\' electric power output of {{nowrap|1 m<sup>2</sup>}} [[photovoltaic module|solar panel]] in full [[solar power|sunlight]]' },
  pVelo: { v: 200, ecrit: '2 × 10<sup>2</sup>', u: 'W', src: P, cite: '|2 × 10<sup>2</sup> |\'\'tech:\'\' [[stationary bicycle]] average power output' },
  pBouilloire: { v: [1000, 3000], ecrit: '1–3 × 10<sup>3</sup>', u: 'W', src: P, cite: '|1–3 × 10<sup>3</sup> W |\'\'tech:\'\' heat output of a domestic [[electric kettle]]' },
  pMicroondes: { v: 1100, ecrit: '1.1 × 10<sup>3</sup>', u: 'W', src: P, cite: '|1.1 × 10<sup>3</sup> W |\'\'tech:\'\' power of a [[microwave oven]]' },
  pEolienne: { v: 2e6, ecrit: '2.0 × 10<sup>6</sup>', u: 'W', src: P, cite: '|2.0 × 10<sup>6</sup> W |\'\'tech:\'\' peak power output of [[GE Energy|GE]]\'s standard wind turbine' },
  pHumanite: { v: 2.04e13, ecrit: '2.04 × 10<sup>13</sup>', u: 'W', src: P, cite: '|2.04 × 10<sup>13</sup> |\'\'tech:\'\' average rate of [[World energy supply and consumption|power consumption of humanity]] over 2022.' },
  wattVoltAmpere: { v: null, src: 'wikipedia-en-watt.txt', cite: 'one watt is the rate at which electrical work is performed when a current of one ampere (A) flows across an electrical potential difference of one volt (V)' },
  wattNom: { v: 1776, ecrit: '1776', src: 'wikipedia-en-watt.txt', cite: 'The watt is named in honor of James Watt (1736–1819), an 18th-century Scottish inventor, mechanical engineer, and chemist who in 1776 improved the Newcomen engine with his own steam engine' },
  bouilloireKw: { v: [2000, 3000], ecrit: '2–3', facteur: 1000, u: 'W', src: 'wikipedia-en-kettle.txt', cite: 'The heating element is typically fully enclosed, with a power rating of 2–3 kW.' },

  // ---- Rendements ----
  rAmpoule: { v: 5, ecrit: '5', u: '%', src: 'wikipedia-en-incandescent-light-bulb.txt', cite: 'Less than 5% of the energy they consume is converted into visible light; the rest is released as heat.' },
  rLed: { v: null, src: 'wikipedia-en-led-lamp.txt', cite: 'The most efficient commercially available LED lamps have efficiencies exceeding 200 lumens per watt (lm/W) and convert more than half the input power into light.' },
  rMoteur: { v: [70, 99.99], ecrit: '70–99.99', u: '%', src: R, cite: '| [[Electric motor]] | Electrical to kinetic | 70–99.99% (> 200 W); 50–90% (10–200 W); 30–60% (< 10 W)' },
  rPetitMoteur: { v: [30, 60], ecrit: '30–60', u: '%', src: R, cite: '| [[Electric motor]] | Electrical to kinetic | 70–99.99% (> 200 W); 50–90% (10–200 W); 30–60% (< 10 W)' },
  rMuscle: { v: [14, 27], ecrit: '14–27', u: '%', src: R, cite: '| [[Muscle]] | Chemical to kinetic | 14–27%' },
  rBatterie: { v: [80, 90], ecrit: '80–90', u: '%', src: R, cite: '| [[Lithium-ion battery]] | Chemical to electrical/reversible | 80–90%' },
  rEolienne: { v: 50, ecrit: '50', u: '%', src: R, cite: '| [[Wind turbine]] | Kinetic to electrical | up to 50% (HAWT in isolation,' },
  rPlante: { v: [3, 6], ecrit: '3–6', u: '%', src: 'wikipedia-en-photosynthesis.txt', cite: 'Plants usually convert light into chemical energy with a photosynthetic efficiency of 3–6%.' },
  rPanneau: { v: 24, ecrit: '24', u: '%', src: 'wikipedia-en-solar-cell-efficiency.txt', cite: 'Commercial solar modules may exceed 24% efficiency.' },

  // ---- D'où vient l'énergie (2024, en exajoules) ----
  mixAnnee: { v: 2024, ecrit: '2024', src: M, cite: 'Total energy supply by fuel in 2024 in exajoules' },
  mixCharbon: { v: 165.06, ecrit: '165.06', u: 'EJ', src: M, cite: '| label1 = Coal | value1 = 165.06' },
  mixPetrole: { v: 199.05, ecrit: '199.05', u: 'EJ', src: M, cite: '| label2 = Oil | value2 = 199.05' },
  mixGaz: { v: 148.60, ecrit: '148.60', u: 'EJ', src: M, cite: '| label3 = Natural gas | value3 = 148.60' },
  mixNucleaire: { v: 30.74, ecrit: '30.74', u: 'EJ', src: M, cite: '| label4 = Nuclear | value4 = 30.74' },
  mixHydro: { v: 16.03, ecrit: '16.03', u: 'EJ', src: M, cite: '| label5 = Hydro | value5 = 16.03' },
  mixRenouvelables: { v: 32.74, ecrit: '32.74', u: 'EJ', src: M, cite: '| label6 = Renewables | value6 = 32.74' },
  fossile80: { v: 80, ecrit: '80', u: '%', src: 'wikipedia-en-world-energy-supply-and-consumption.txt', cite: 'As of 2022, 80% of energy consumption is derived from fossil fuels.' },
  fossileOrigine: { v: null, src: 'wikipedia-en-fossil-fuel.txt', cite: 'formed naturally in the Earth\'s crust from the buried remains of prehistoric organisms (animals, plants or microplanktons)' },
  nucleaireElec: { v: 9, ecrit: '9', u: '%', src: 'wikipedia-en-nuclear-power.txt', cite: 'equivalent to about 9% of global electricity generation' },
  nucleaireFission: { v: null, src: 'wikipedia-en-nuclear-power.txt', cite: 'the vast majority of electricity from nuclear power is produced by nuclear fission of uranium and plutonium in nuclear power plants' },
  eolienElec: { v: 8, ecrit: '8', u: '%', src: 'wikipedia-en-wind-power.txt', cite: 'In 2025, wind supplied about 2,700 TWh of electricity, which was over 8% of world electricity.' },
  hydroElec: { v: 14, ecrit: '14', u: '%', src: 'wikipedia-en-hydroelectricity.txt', cite: 'Hydropower generated about 14% of global electricity in 2025' },
  solaireElec: { v: 9, ecrit: '9', u: '%', src: 'wikipedia-en-solar-power.txt', cite: 'In 2025, solar power generated 9% of global electricity.' },
  soleilFusion: { v: 4.26, ecrit: '4.26', u: 'milliards de kg par seconde', src: 'wikipedia-en-sun.txt', cite: 'the Sun releases energy at the mass–energy conversion rate of 4.26 billion kg/s' },

  // ---- Thermodynamique ----
  chaudFroid: { v: null, src: 'wikipedia-en-second-law-of-thermodynamics.txt', cite: 'A simple statement of the law is that heat always flows spontaneously from hotter to colder regions of matter' },
  clausius: { v: null, src: 'wikipedia-en-second-law-of-thermodynamics.txt', cite: 'heat can never pass from a colder to a warmer body without some other change, connected therewith, occurring at the same time' },
  entropieMonte: { v: null, src: 'wikipedia-en-second-law-of-thermodynamics.txt', cite: 'the entropy of isolated systems left to spontaneous evolution cannot decrease' },
  entropieMot: { v: 1865, ecrit: '1865', src: 'wikipedia-en-entropy.txt', cite: 'in 1865 Clausius coined the name of that property as entropy' },
  entropieGrec: { v: null, src: 'wikipedia-en-entropy.txt', cite: 'the Greek word τροπή [tropē], which is translated in an established lexicon as turning or change' },
  clausiusVapeur: { v: null, src: 'wikipedia-en-entropy.txt', cite: 'Clausius discovered that the non-usable energy increases as steam proceeds from inlet to exhaust in a steam engine.' },
  boltzmann: { v: 1870, ecrit: '1870', src: 'wikipedia-en-entropy-statistical-thermodynamics.txt', cite: 'The statistical entropy perspective was introduced in 1870 by Austrian physicist Ludwig Boltzmann' },
  boltzmannMicro: { v: null, src: 'wikipedia-en-entropy-statistical-thermodynamics.txt', cite: 'Ludwig Boltzmann defined entropy as a measure of the number of possible microscopic states (microstates) of a system' },
  tombe: { v: null, src: 'wikipedia-en-ludwig-boltzmann.txt', cite: 'His tombstone bears the inscription of Boltzmann\'s entropy formula' },
  microEtat: { v: null, src: 'wikipedia-en-microstate-statistical-mechanics.txt', cite: 'a microstate is a specific configuration of a system that describes the precise positions and momenta of all the individual particles or components that make up the system' },
  carnot: { v: 1824, ecrit: '1824', src: 'wikipedia-en-carnot-heat-engine.txt', cite: 'The basic model for this engine was developed by French military engineer Nicolas Léonard Sadi Carnot in 1824.' },
  carnotLivre: { v: 1824, ecrit: '1824', src: 'wikipedia-en-carnot-heat-engine.txt', cite: 'Reflections on the Motive Power of Fire (1824)' },
  carnotPere: { v: null, src: 'wikipedia-en-nicolas-leonard-sadi-carnot.txt', cite: 'today he is often characterized as the "father of thermodynamics"' },
  carnotTemperatures: { v: null, src: 'wikipedia-en-carnot-heat-engine.txt', cite: 'The efficiency depends only upon the absolute temperatures of the hot and cold heat reservoirs between which it operates.' },
  ecartTemperatures: { v: null, src: 'wikipedia-en-heat-engine.txt', cite: 'the larger the difference in temperature between the hot source and the cold sink, the larger is the potential thermal efficiency of the cycle' },
  froid300: { v: 300, ecrit: '300', u: 'K', src: 'wikipedia-en-heat-engine.txt', cite: 'the cold side of any heat engine is limited to being close to the ambient temperature of the environment, or not much lower than 300 kelvin' },
  newcomen: { v: 1712, ecrit: '1712', src: 'wikipedia-en-steam-engine.txt', cite: 'The first commercially successful engine that could transmit continuous power to a machine was developed in 1712 by Thomas Newcomen.' },
  wattVapeur: { v: 1764, ecrit: '1764', src: 'wikipedia-en-steam-engine.txt', cite: 'In 1764, James Watt made a critical improvement by removing spent steam to a separate vessel for condensation' },
  kelvin: { v: 273.15, ecrit: '273.15', src: 'wikipedia-en-kelvin.txt', cite: 'any temperature in degrees Celsius can be converted to the Kelvin scale by adding 273.15' },
  kelvinDebut: { v: 0, ecrit: '0', u: 'K', src: 'wikipedia-en-kelvin.txt', cite: 'The Kelvin scale is an absolute temperature scale that starts at the lowest possible temperature (absolute zero), taken to be 0 K.' },
  zeroAbsolu: { v: -273.15, ecrit: '−273.15', u: '°C', src: 'wikipedia-en-absolute-zero.txt', cite: 'The Kelvin scale is defined so that absolute zero is 0 Kelvin, equivalent to −273.15 °C on the Celsius scale' },
  zeroInatteignable: { v: null, src: 'wikipedia-en-absolute-zero.txt', cite: 'Although absolute zero can be approached, it cannot be reached.' },
  troisiemePrincipe: { v: null, src: 'wikipedia-en-third-law-of-thermodynamics.txt', cite: 'The third law of thermodynamics states that the entropy of a closed system at thermodynamic equilibrium approaches a constant value when its temperature approaches absolute zero.' },
  record: { v: 38, ecrit: '38', u: 'picokelvins', src: 'wikipedia-en-absolute-zero.txt', cite: 'In 2018, scientists at the University of Bremen achieved temperatures as low as 38 picokelvin (pK)' },
  recordAn: { v: 2018, ecrit: '2018', src: 'wikipedia-en-absolute-zero.txt', cite: 'In 2018, scientists at the University of Bremen achieved temperatures as low as 38 picokelvin (pK)' },
  dewar: { v: -252, ecrit: '−252', u: '°C', src: 'wikipedia-en-absolute-zero.txt', cite: 'In 1898, after 20 years of effort, Dewar was the first to liquefy hydrogen, reaching a new low-temperature record of −252 °C' },
  dewarAn: { v: 1898, ecrit: '1898', src: 'wikipedia-en-absolute-zero.txt', cite: 'In 1898, after 20 years of effort, Dewar was the first to liquefy hydrogen' },
  faraday: { v: -130, ecrit: '−130', u: '°C', src: 'wikipedia-en-absolute-zero.txt', cite: 'By 1845, Michael Faraday had managed to liquefy most gases then known to exist, and reached a new record for lowest temperatures by reaching −130 °C' },
  boomerang: { v: 1, ecrit: '1', u: 'K', src: 'wikipedia-en-absolute-zero.txt', cite: 'This has cooled it down to approximately 1 K, as deduced by astronomical observation, which is the lowest natural temperature ever recorded.' },
  fleche: { v: 1927, ecrit: '1927', src: 'wikipedia-en-arrow-of-time.txt', cite: 'It was developed in 1927 by the British astrophysicist Arthur Eddington' },
  flecheSens: { v: null, src: 'wikipedia-en-arrow-of-time.txt', cite: 'is the concept positing the "one-way direction" or "asymmetry" of time' },
  schrodinger: { v: 1944, ecrit: '1944', src: 'wikipedia-en-entropy-and-life.txt', cite: 'The 1944 book What is Life?' },
  schrodingerNeg: { v: null, src: 'wikipedia-en-entropy-and-life.txt', cite: 'Schrödinger originally stated that life feeds on negative entropy, or negentropy as it is sometimes called, but in a later edition corrected himself in response to complaints and stated that the true source is free energy.' },
};
for (const f of Object.values(FAITS)) f.url = REVISIONS[f.src];
export const F = FAITS;

/** Lit un nombre tel qu'il est écrit dans une source : « 4184 », « 2,700 », « −273.15 », « 9×10<sup>3</sup> »,
 * « 1.2 × 10<sup>2</sup> », « 6.02214076×1023 » (exposant aplati par le texte brut : on le lit après « ×10 »),
 * « 4–5×10<sup>4</sup> » (fourchette : [4e4, 5e4]). Renvoie un nombre ou [min, max]. */
export function lireNombre(t) {
  t = String(t).replace(/−/g, '-').replace(/,(\d{3})/g, '$1').trim();
  const m = /^([-\d.]+)(?:–([-\d.]+))?\s*(?:×\s*10(?:<sup>([-\d]+)<\/sup>|([-\d]+)))?$/.exec(t);
  if (!m) return NaN;
  const p = Math.pow(10, Number(m[3] ?? m[4] ?? 0));
  const a = Number(m[1]) * p;
  return m[2] !== undefined ? [a, Number(m[2]) * p] : a;
}

/** Petit lien « [source] » vers la révision Wikipédia */
export const src = (cle) => {
  const f = FAITS[cle];
  if (!f) throw new Error(`fait inconnu : ${cle}`);
  return `<a class="source-en" href="${f.url}" target="_blank" rel="noopener" title="Source : Wikipédia (révision téléchargée)">[source]</a>`;
};
