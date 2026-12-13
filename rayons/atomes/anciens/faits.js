// SPDX-License-Identifier: LGPL-3.0-or-later
// Les faits sourcés du livre « Les matériaux des Anciens » (rayon Atomes).
// Chaque fait : v (la valeur, ou plusieurs, ou null), cite (la phrase exacte, présente dans le fichier source), src (fichier).
// src : un fichier de anciens/donnees/brut/, ou « atomes:<fichier> » (rayons/atomes/donnees/brut/),
// ou « pubchem:<Z> » (rubrique History de l'élément Z dans atomes/donnees/brut/pubchem-elements-extraits.json).
// tests/atomes-anciens-check.mjs vérifie chaque citation, chaque valeur, et l'accord avec les dates du rayon (elements.json).

// adresse de chaque fichier brut (2e ligne de son en-tête ; vérifié par le test)
export const ADRESSES = {
  'arxiv-2411.07058-alice.txt': 'https://arxiv.org/abs/2411.07058v2',
  'arxiv-2507.13461-marathon-extraits-pdf.txt': 'https://arxiv.org/pdf/2507.13461v3',
  'arxiv-2507.13461-marathon.txt': 'https://arxiv.org/abs/2507.13461v3',
  'cern-alice-plomb-or.txt': 'https://home.cern/news/news/physics/alice-detects-conversion-lead-gold-lhc',
  'kitco-marathon-fusion.txt': 'https://www.kitco.com/news/article/2025-07-30/cracking-alchemists-code-fusion-energy-company-looks-turn-mercury-gold',
  'wikipedia-en-alchemical-symbol.txt': 'https://en.wikipedia.org/w/index.php?oldid=1390162384',
  'wikipedia-en-alum.txt': 'https://en.wikipedia.org/w/index.php?oldid=1391098192',
  'wikipedia-en-aluminium.txt': 'https://en.wikipedia.org/w/index.php?oldid=1389751969',
  'wikipedia-en-brass.txt': 'https://en.wikipedia.org/w/index.php?oldid=1387381814',
  'wikipedia-en-bronze.txt': 'https://en.wikipedia.org/w/index.php?oldid=1390912866',
  'wikipedia-en-charcoal.txt': 'https://en.wikipedia.org/w/index.php?oldid=1390933232',
  'wikipedia-en-classical-element.txt': 'https://en.wikipedia.org/w/index.php?oldid=1371480545',
  'wikipedia-en-democritus.txt': 'https://en.wikipedia.org/w/index.php?oldid=1385339912',
  'wikipedia-en-egyptian-blue.txt': 'https://en.wikipedia.org/w/index.php?oldid=1369336535',
  'wikipedia-en-hall-heroult-process.txt': 'https://en.wikipedia.org/w/index.php?oldid=1388632848',
  'wikipedia-en-humphry-davy.txt': 'https://en.wikipedia.org/w/index.php?oldid=1387914884',
  'wikipedia-en-lime-kiln.txt': 'https://en.wikipedia.org/w/index.php?oldid=1376287785',
  'wikipedia-en-lime-material.txt': 'https://en.wikipedia.org/w/index.php?oldid=1385519724',
  'wikipedia-en-metals-of-antiquity.txt': 'https://en.wikipedia.org/w/index.php?oldid=1391135815',
  'wikipedia-en-natron.txt': 'https://en.wikipedia.org/w/index.php?oldid=1375081479',
  'wikipedia-en-ochre.txt': 'https://en.wikipedia.org/w/index.php?oldid=1384737569',
  'wikipedia-en-plaster.txt': 'https://en.wikipedia.org/w/index.php?oldid=1386842027',
  'wikipedia-en-pottery.txt': 'https://en.wikipedia.org/w/index.php?oldid=1391091978',
  'wikipedia-en-reactivity-series-tableau.txt': 'https://en.wikipedia.org/w/index.php?oldid=1382379339',
  'wikipedia-en-reactivity-series.txt': 'https://en.wikipedia.org/w/index.php?oldid=1382379339',
  'wikipedia-en-roman-concrete.txt': 'https://en.wikipedia.org/w/index.php?oldid=1389393634',
  'wikipedia-en-smelting.txt': 'https://en.wikipedia.org/w/index.php?oldid=1382128445',
  'wikipedia-en-steel.txt': 'https://en.wikipedia.org/w/index.php?oldid=1390769447',
  'wikipedia-en-sulfur.txt': 'https://en.wikipedia.org/w/index.php?oldid=1390768813',
  'wikipedia-en-synthetic-element.txt': 'https://en.wikipedia.org/w/index.php?oldid=1390316614',
  'wikipedia-en-traite-elementaire-de-chimie.txt': 'https://en.wikipedia.org/w/index.php?oldid=1384798298',
  'wikipedia-en-voltaic-pile.txt': 'https://en.wikipedia.org/w/index.php?oldid=1389340213',
  'wikipedia-en-washington-monument.txt': 'https://en.wikipedia.org/w/index.php?oldid=1390666681',
  'wikipedia-fr-alun.txt': 'https://fr.wikipedia.org/w/index.php?oldid=240837515',
  'wikipedia-fr-traite-elementaire-de-chimie.txt': 'https://fr.wikipedia.org/w/index.php?oldid=234563627',
  'atomes:wikipedia-fr-precisions.json': 'https://fr.wikipedia.org/w/index.php?oldid=241032220',
  pubchem: 'https://pubchem.ncbi.nlm.nih.gov/element/',
};

export const F = {
  // ---------- Les matériaux ----------
  septMetaux: { v: 7, src: 'wikipedia-en-metals-of-antiquity.txt', cite: 'The metals of antiquity are the seven metals which humans had identified and found use for in prehistoric times in Africa, Europe and throughout Asia: gold, silver, copper, tin, lead, iron, and mercury.' },
  natifs: { v: null, src: 'wikipedia-en-metals-of-antiquity.txt', cite: 'While all the metals of antiquity but lead occur natively, only gold and silver are commonly found as the native metal.' },
  cuivreNatif: { v: null, src: 'wikipedia-en-metals-of-antiquity.txt', cite: 'Copper was probably the first metal mined and crafted by humans. It was originally obtained as a native metal and later from the smelting of ores.' },
  mercureChauffe: { v: 500, src: 'wikipedia-en-metals-of-antiquity.txt', cite: 'Mercury compounds are reduced to elemental mercury simply by low-temperature heating (500 °C).' },
  etainFerCharbon: { v: 900, src: 'wikipedia-en-metals-of-antiquity.txt', cite: 'Tin and iron occur as oxides and can be reduced with carbon monoxide (produced by, for example, burning charcoal) at 900 °C.' },
  cuivrePlomb: { v: 900, src: 'wikipedia-en-metals-of-antiquity.txt', cite: 'Copper and lead compounds can be roasted to produce the oxides, which are then reduced with carbon monoxide at 900 °C.' },
  autresAntiques: { v: null, src: 'wikipedia-en-metals-of-antiquity.txt', cite: 'Zinc, arsenic, and antimony were also known during antiquity, but they were not recognised as distinct metals until later.' },
  fonteCuivre: { v: 5000, src: 'wikipedia-en-metals-of-antiquity.txt', cite: "the world's oldest securely dated evidence of copper smelting from 5000 BC" },
  bronzeAn: { v: 3500, src: 'wikipedia-en-metals-of-antiquity.txt', cite: 'Tin was first smelted in combination with copper around 3500 BC to produce bronze' },
  bronzeRecette: { v: 12, src: 'wikipedia-en-bronze.txt', cite: 'Bronze is an alloy consisting primarily of copper, commonly with about 12–12.5% tin' },
  bronzeDur: { v: null, src: 'wikipedia-en-bronze.txt', cite: 'some of which are harder than copper alone' },
  laiton: { v: null, src: 'wikipedia-en-brass.txt', cite: 'Brass is an alloy of copper and zinc' },
  laitonRomain: { v: null, src: 'wikipedia-en-brass.txt', cite: 'By the Roman period brass was being deliberately produced from metallic copper and zinc minerals' },
  acier: { v: null, src: 'wikipedia-en-steel.txt', cite: 'Steel is an alloy of iron and carbon' },
  ferCharbon: { v: null, src: 'wikipedia-en-steel.txt', cite: 'Small quantities of iron were smelted in ancient times in a semi-liquid state by repeatedly heating the ore in a charcoal fire' },
  fonteOxygene: { v: null, src: 'wikipedia-en-smelting.txt', cite: 'The oxygen in the ore binds to carbon at high temperatures' },
  charbonDeBois: { v: null, src: 'wikipedia-en-charcoal.txt', cite: 'Charcoal is a lightweight black residue made of carbon that is produced by strongly heating wood' },
  soufreNatif: { v: null, src: 'wikipedia-en-sulfur.txt', cite: 'Being abundant in native form, sulfur was known in ancient times' },
  soufreVolcans: { v: null, src: 'wikipedia-en-sulfur.txt', cite: 'Elemental sulfur can be found near hot springs and volcanic regions' },
  alunMordant: { v: null, src: 'wikipedia-en-alum.txt', cite: 'It has been used since antiquity as a flocculant to clarify cloudy liquids, as a mordant (or binder) in dyeing, and in tanning.' },
  alunTeinture: { v: null, src: 'wikipedia-fr-alun.txt', cite: "l'alun joua un rôle économique important en tant que mordant pour la teinture des textiles" },
  alunNom: { v: null, src: 'pubchem:13', cite: 'The element was known in prehistoric times.' },
  chauxCaO: { v: null, src: 'wikipedia-en-lime-kiln.txt', cite: 'A lime kiln is a kiln used for the calcination of limestone (calcium carbonate) to produce the form of lime called quicklime (calcium oxide).' },
  chauxFour: { v: 900, src: 'wikipedia-en-lime-kiln.txt', cite: 'but is generally considered to occur at 900 °C' },
  chauxPrehistoire: { v: null, src: 'wikipedia-en-lime-material.txt', cite: 'Lime industries and the use of many of the resulting products date from prehistoric times' },
  chauxMortier: { v: null, src: 'wikipedia-en-lime-material.txt', cite: 'The word lime originates with its earliest use as building mortar and has the sense of sticking or adhering.' },
  chauxCalcium: { v: null, src: 'pubchem:20', cite: 'The name derives from the Latin calx for "lime" (CaO) or "limestone" (CaCO3) in which it was found.' },
  betonRomain: { v: 150, src: 'wikipedia-en-roman-concrete.txt', cite: 'Roman concrete was in widespread use from about 150 BC' },
  platre: { v: 5000, src: 'wikipedia-en-plaster.txt', cite: 'Plaster was first used as a building material and for decoration in the Middle East at least 5,000 years ago.' },
  platreEgypte: { v: null, src: 'wikipedia-en-plaster.txt', cite: 'In Egypt, gypsum was burned in open fires, crushed into powder, and mixed with water to create plaster' },
  natronVerre: { v: null, src: 'wikipedia-en-natron.txt', cite: 'It was used along with sand and lime in ceramic and glass making by the Romans' },
  natronNa: { v: null, src: 'pubchem:11', cite: 'The symbol Na derives from the Latin natrium for "natron"' },
  bleuEgyptien: { v: null, src: 'wikipedia-en-egyptian-blue.txt', cite: 'It is considered to be the first synthetic pigment. Egyptian blue is produced from a mixture of silica, lime, copper, and an alkali.' },
  ocre: { v: null, src: 'wikipedia-en-ochre.txt', cite: 'The major ingredient of all the ochres is iron(III) oxide-hydroxide' },
  poterie: { v: null, src: 'wikipedia-en-pottery.txt', cite: 'forming vessels and other objects with clay and other raw materials, which are fired at high temperatures to give them a hard and durable form' },
  sel: { v: null, src: 'pubchem:11', cite: 'As far back as 6000 BCE, ancient civilizations discovered that salt' },

  // ---------- Les idées ----------
  empedocle: { v: 450, src: 'wikipedia-en-classical-element.txt', cite: 'The Greek philosopher Empedocles (c. 450 BC) was the first to propose the four classical elements as a set: fire, earth, air, and water.' },
  aristote: { v: null, src: 'wikipedia-en-classical-element.txt', cite: 'devised by Empedocles, evolved into the systematic classifications of Aristotle' },
  quatreTeste: { v: 17, src: 'wikipedia-en-classical-element.txt', cite: 'eventually became the object of experimental verification in the 17th century' },
  democrite: { v: [460, 370], src: 'wikipedia-en-democritus.txt', cite: 'c. 460 – c. 370 BC) was a pre-Socratic Greek philosopher from Abdera, primarily remembered today for his formulation of an atomic theory of the universe.' },
  democriteAtomes: { v: null, src: 'wikipedia-en-democritus.txt', cite: 'The smallest and indivisible bodies he called "atoms". Atoms, Democritus believed, are too small to be detected by the senses' },
  planetes: { v: null, src: 'wikipedia-en-alchemical-symbol.txt', cite: 'The seven metals known since Classical times in Europe were associated with the seven classical planets' },
  planetesSures: { v: null, src: 'wikipedia-en-alchemical-symbol.txt', cite: 'gold, silver, and lead had always been associated with the Sun, Moon, and Saturn' },
  mercureNom: { v: null, src: 'wikipedia-en-alchemical-symbol.txt', cite: 'The tradition remains today with the name of the element mercury' },
  lavoisier1789: { v: 1789, src: 'wikipedia-en-traite-elementaire-de-chimie.txt', cite: 'Traité élémentaire de chimie is a textbook written by Antoine Lavoisier published in 1789' },
  lavoisierDef: { v: null, src: 'wikipedia-fr-traite-elementaire-de-chimie.txt', cite: "Lavoisier clarifie le concept d'un élément comme substance simple qui ne peut être décomposée par aucune méthode connue d'analyse chimique" },
  lavoisier33: { v: [33, 23], src: 'wikipedia-en-traite-elementaire-de-chimie.txt', cite: 'The book contains 33 elements, only 23 of which are elements in the modern sense.' },
  lavoisierListe: { v: null, src: 'wikipedia-en-traite-elementaire-de-chimie.txt', cite: 'The elements given by Lavoisier are: light, caloric, oxygen, azote (nitrogen), hydrogen, sulphur, phosphorous (phosphorus), charcoal, muriatic radical (chloride), fluoric radical (fluoride), boracic radical, antimony, arsenic, bismuth, cobalt, copper, gold, iron, lead, manganese, mercury, molybdena (molybdenite), nickel, platina (platinum), silver, tin, tungstein (tungsten), zinc, lime, magnesia (magnesium), barytes (baryte), argill (clay or earth of alum), and silex.' },
  lumiereChaleur: { v: null, src: 'wikipedia-fr-traite-elementaire-de-chimie.txt', cite: 'Dans la liste figurent aussi la lumière et la chaleur' },
  volta: { v: 1800, src: 'wikipedia-en-voltaic-pile.txt', cite: 'In 1800, Volta stacked several pairs of alternating copper (or silver) and zinc discs (electrodes) separated by cloth or cardboard soaked in brine' },
  davy: { v: 1807, src: 'wikipedia-en-humphry-davy.txt', cite: 'isolating, by using electricity, several elements for the first time: potassium and sodium in 1807 and calcium, strontium, barium, magnesium, and boron the following year' },
  davyPotassium: { v: null, src: 'wikipedia-en-humphry-davy.txt', cite: 'Potassium was the first metal that was isolated by electrolysis.' },
  davyCalcium: { v: 1808, src: 'wikipedia-en-humphry-davy.txt', cite: 'On 30 June 1808 Davy reported to the Royal Society that he had successfully isolated four new metals which he named barium, calcium, strontium, and magnium' },
  davyChaux: { v: 1808, src: 'pubchem:20', cite: 'Metallic calcium was first isolated by Sir Humphry Davy in 1808 through the electrolysis of a mixture of lime (CaO) and mercuric oxide (HgO).' },
  davyAluminium: { v: 1807, src: 'atomes:wikipedia-fr-precisions.json', cite: 'En 1807, [[Humphry Davy]], après avoir découvert que le [[sodium]] et le [[potassium]] entraient dans la composition de l’[[alun]]' },
  davyNom: { v: null, src: 'atomes:wikipedia-fr-precisions.json', cite: 'qu’il baptise « aluminium » (en [[latin]], « alun » se dit \'\'alumen\'\')' },
  davyCalorique: { v: 1799, src: 'wikipedia-en-humphry-davy.txt', cite: 'On 22 February 1799 Davy, wrote to Davies Giddy, "I am now as much convinced of the non-existence of caloric as I am of the existence of light."' },
  reactivite: { v: null, src: 'wikipedia-en-reactivity-series.txt', cite: 'require more energy (and different methods) to be isolated from their compounds' },
  aluCarbone: { v: null, src: 'wikipedia-en-smelting.txt', cite: 'Aluminium is more reactive than carbon, therefore carbon cannot smelt aluminum.' },

  // ---------- L'aluminium ----------
  oersted: { v: [1825, 1827], src: 'pubchem:13', cite: 'In 1825, the Danish physicist, Hans Christian Oersted, isolated impure aluminium. The pure metal was first isolated by the German chemist Friedrich Wöhler in 1827.' },
  aluCherQueOr: { v: null, src: 'wikipedia-en-aluminium.txt', cite: "As Wöhler's method could not yield great quantities of aluminium, the metal remained rare; its cost exceeded that of gold." },
  deville: { v: 1856, src: 'wikipedia-en-aluminium.txt', cite: 'The first industrial production of aluminium was established in 1856' },
  expo1855: { v: 1855, src: 'wikipedia-en-hall-heroult-process.txt', cite: 'Bars of aluminium were exhibited alongside the French crown jewels at the Exposition Universelle of 1855' },
  napoleon: { v: null, src: 'wikipedia-en-hall-heroult-process.txt', cite: 'Emperor Napoleon III of France was said to have reserved his few sets of aluminium dinner plates and eating utensils for his most honored guests' },
  washington: { v: [2.83, 1884], src: 'wikipedia-en-washington-monument.txt', cite: 'the 100-ounce (2.83 kg) aluminum apex/lightning-rod being put in place on December 6, 1884' },
  washingtonPrix: { v: null, src: 'wikipedia-en-washington-monument.txt', cite: 'The apex was the largest single piece of aluminum cast at the time, when aluminum commanded a price comparable to silver.' },
  hallHeroult: { v: [1886, 22], src: 'wikipedia-en-hall-heroult-process.txt', cite: 'The Hall–Héroult process was discovered independently and almost simultaneously in 1886 by the American chemist Charles Martin Hall and by the Frenchman Paul Héroult—both 22 years old.' },
  prixChute: { v: null, src: 'wikipedia-en-washington-monument.txt', cite: 'Two years later, the Hall–Héroult process made aluminum easier to produce and the price of aluminum plummeted' },

  // ---------- Le rêve des alchimistes ----------
  cernDate: { v: 2025, src: 'cern-alice-plomb-or.txt', cite: '08 May, 2025' },
  cernFrole: { v: null, src: 'cern-alice-plomb-or.txt', cite: 'Near-miss collisions between high-energy lead nuclei at the LHC generate intense electromagnetic fields that can knock out protons and transform lead into fleeting quantities of gold nuclei' },
  cernTrois: { v: 79, src: 'cern-alice-plomb-or.txt', cite: 'To create gold (a nucleus containing 79 protons), three protons must be removed from a lead nucleus in the LHC beams.' },
  cernDebit: { v: 89000, src: 'cern-alice-plomb-or.txt', cite: 'the LHC currently produces gold at a maximum rate of about 89 000 nuclei per second' },
  cernRun2: { v: [2015, 2018], src: 'cern-alice-plomb-or.txt', cite: 'during Run 2 of the LHC (2015–2018), about 86 billion gold nuclei were created at the four major experiments' },
  cernMasse: { v: 29, src: 'cern-alice-plomb-or.txt', cite: 'this corresponds to just 29 picograms' },
  cernInstant: { v: null, src: 'cern-alice-plomb-or.txt', cite: 'The gold exists for just a tiny fraction of a second.' },
  cernBijou: { v: null, src: 'cern-alice-plomb-or.txt', cite: 'trillions of times less than would be required to make a piece of jewellery' },
  aliceRevue: { v: [111, 2025], src: 'arxiv-2411.07058-alice.txt', cite: 'Phys. Rev. C 111 (2025) 054906' },
  marathonDepot: { v: 2025, src: 'arxiv-2507.13461-marathon.txt', cite: '[v1] Thu, 17 Jul 2025' },
  marathonRevenu: { v: null, src: 'arxiv-2507.13461-marathon.txt', cite: 'Implementation of this concept allows fusion power plants to double the revenue generated by the system' },
  marathonDebit: { v: 2, src: 'arxiv-2507.13461-marathon-extraits-pdf.txt', cite: 'produce 197Au at a rate of about 2 t/GWth /yr' },
  marathon198: { v: 10, src: 'arxiv-2507.13461-marathon-extraits-pdf.txt', cite: 'natural abundance of 198Hg is 10%' },
  marathonAttente: { v: [7, 17], src: 'arxiv-2507.13461-marathon-extraits-pdf.txt', cite: 'we do not expect the need to store it for 7–17 years' },
  marathonFutur: { v: null, src: 'arxiv-2507.13461-marathon-extraits-pdf.txt', cite: 'many future fusion devices' },
  marathonSimulation: { v: null, src: 'arxiv-2507.13461-marathon.txt', cite: 'Using neutronics simulations, we demonstrate a tokamak' },
  marathonBanane: { v: null, src: 'arxiv-2507.13461-marathon-extraits-pdf.txt', cite: 'we can stipulate that this gold must be less radioactive than a banana' },
  marathonBanane2: { v: 17.7, src: 'arxiv-2507.13461-marathon-extraits-pdf.txt', cite: 'must sit for about 17.7 years to be below a banana equivalent level of activity' },
  alchimistesReve: { v: null, src: 'kitco-marathon-fusion.txt', cite: 'For thousands of years, alchemists dreamed of turning lead into gold' },
  marathonSite: { v: null, src: 'kitco-marathon-fusion.txt', cite: 'the company stated on its website' },
  marathonVille: { v: null, src: 'kitco-marathon-fusion.txt', cite: 'a San Francisco-based startup' },
  marathonPasRelu: { v: null, src: 'kitco-marathon-fusion.txt', cite: 'Although the paper has not yet been peer-reviewed' },
  marathonRadioactif: { v: null, src: 'kitco-marathon-fusion.txt', cite: 'the gold produced through this method would be radioactive' },
};

// Comment chaque élément a été trouvé (frise des découvertes). Par défaut « chimie » ; les autres façons sont
// justifiées par une phrase de la rubrique History de PubChem (pubchem:Z) ou d'un autre fichier, vérifiée par le test.
export const METHODES = {
  natif: { nom: 'Trouvé pur dans la nature', icone: '🪨', couleur: '#d4a017', court: 'trouvé pur' },
  feu: { nom: 'Sorti des pierres par le feu', icone: '🔥', couleur: '#c0502a', court: 'au feu' },
  chimie: { nom: 'La chimie (acides, chaleur, réactions)', icone: '⚗️', couleur: '#5b8c5a', court: 'chimie' },
  electricite: { nom: 'L\'électricité (la pile de Volta)', icone: '⚡', couleur: '#2f6db5', court: 'électricité' },
  lumiere: { nom: 'La lumière (le spectroscope)', icone: '🌈', couleur: '#8e5bb5', court: 'lumière' },
  radioactivite: { nom: 'La radioactivité', icone: '✴️', couleur: '#d0742a', court: 'radioactivité' },
  machines: { nom: 'Fabriqué dans des machines', icone: '🔬', couleur: '#6b6052', court: 'machines' },
};

const ARTIFICIELS = 'elements that were first created artificially are strictly speaking not synthetic because they were later found in nature in trace quantities: technetium (43Tc), promethium (61Pm), astatine (85At), neptunium (93Np), plutonium (94Pu), and curium (96Cm)';
export const PAR_ELEMENT = {
  // Antiquité : trouvé pur, ou sorti au feu
  79: ['natif', 'wikipedia-en-metals-of-antiquity.txt', 'Gold and silver occur frequently in their native form'],
  47: ['natif', 'wikipedia-en-metals-of-antiquity.txt', 'Gold and silver occur frequently in their native form'],
  29: ['natif', 'wikipedia-en-metals-of-antiquity.txt', 'It was originally obtained as a native metal'],
  16: ['natif', 'wikipedia-en-sulfur.txt', 'Being abundant in native form, sulfur was known in ancient times'],
  80: ['feu', 'wikipedia-en-metals-of-antiquity.txt', 'Mercury compounds are reduced to elemental mercury simply by low-temperature heating'],
  50: ['feu', 'wikipedia-en-metals-of-antiquity.txt', 'Tin and iron occur as oxides and can be reduced with carbon monoxide (produced by, for example, burning charcoal)'],
  26: ['feu', 'wikipedia-en-metals-of-antiquity.txt', 'Tin and iron occur as oxides and can be reduced with carbon monoxide (produced by, for example, burning charcoal)'],
  82: ['feu', 'wikipedia-en-metals-of-antiquity.txt', 'Copper and lead compounds can be roasted to produce the oxides'],
  6: ['feu', 'pubchem:6', 'It was known in prehistoric times in the form of charcoal and soot.'],
  33: ['feu', 'pubchem:33', 'is thought to have obtained the metal around 1250'],
  51: ['feu', 'pubchem:51', 'is usually obtained from the ores stibnite'],
  // l'électricité de la pile
  11: ['electricite', 'pubchem:11', 'Sodium was discovered in 1807 by the English chemist Humphry Davy from electrolysis of caustic soda'],
  19: ['electricite', 'pubchem:19', 'It was first isolated by the British chemist Humphry Davy in 1807 from electrolysis of potash'],
  20: ['electricite', 'pubchem:20', 'Metallic calcium was first isolated by Sir Humphry Davy in 1808 through the electrolysis'],
  12: ['electricite', 'pubchem:12', 'Magnesium was first isolated by Sir Humphry Davy, an English chemist, through the electrolysis'],
  56: ['electricite', 'pubchem:56', 'Barium was first isolated by Sir Humphry Davy, an English chemist, in 1808 through the electrolysis'],
  // la lumière (spectroscope)
  2: ['lumiere', 'pubchem:2', 'The element was discovered by spectroscopy during a solar eclipse'],
  10: ['lumiere', 'pubchem:10', 'It was discovered from its bright orange spectral lines'],
  31: ['lumiere', 'pubchem:31', 'gallium was discovered spectroscopically'],
  37: ['lumiere', 'pubchem:37', 'with a device called a spectroscope'],
  49: ['lumiere', 'pubchem:49', 'A brilliant indigo line in the sample\'s spectrum revealed the existence of indium.'],
  55: ['lumiere', 'pubchem:55', 'through the spectroscopic analysis of Durkheim mineral water'],
  81: ['lumiere', 'pubchem:81', 'Thallium was discovered spectroscopically'],
  // la radioactivité
  84: ['radioactivite', 'pubchem:84', 'after noticing that unrefined pitchblende was more radioactive than the uranium'],
  88: ['radioactivite', 'pubchem:88', 'after noticing that unrefined pitchblende was more radioactive than the uranium'],
  89: ['radioactivite', 'pubchem:89', 'Actinium is the first non-primordial radioactive element to be isolated.'],
  86: ['radioactivite', 'pubchem:86', 'while studying radium\'s decay chain'],
  91: ['radioactivite', 'pubchem:91', 'while studying uranium\'s decay chain'],
  87: ['radioactivite', 'pubchem:87', 'while analyzing actinium\'s decay sequence'],
  // les machines (accélérateurs, réacteurs) : d'abord fabriqués par l'humain ; 95 à 118 par la règle SYNTHETIQUES
  43: ['machines', 'wikipedia-en-synthetic-element.txt', ARTIFICIELS],
  61: ['machines', 'wikipedia-en-synthetic-element.txt', ARTIFICIELS],
  85: ['machines', 'wikipedia-en-synthetic-element.txt', ARTIFICIELS],
  93: ['machines', 'wikipedia-en-synthetic-element.txt', ARTIFICIELS],
  94: ['machines', 'wikipedia-en-synthetic-element.txt', ARTIFICIELS],
};
/** Les éléments 95 à 118 : tous fabriqués (Wikipédia « Synthetic element ») */
export const SYNTHETIQUES = { de: 95, a: 118, src: 'wikipedia-en-synthetic-element.txt', cite: 'The synthetic elements are those with atomic numbers 95–118' };

export function methodeDe(z) {
  if (PAR_ELEMENT[z]) return PAR_ELEMENT[z][0];
  if (z >= SYNTHETIQUES.de) return 'machines';
  return 'chimie';
}

/** Adresse d'une source (pour le lien [source]) */
export function adresse(f) {
  if (f.src.startsWith('pubchem:')) return ADRESSES.pubchem + f.src.slice(8);
  return ADRESSES[f.src];
}
export function src(cle, texte = 'source') {
  const f = F[cle];
  return `<a class="source-sci" href="${adresse(f)}" target="_blank" rel="noopener" title="${f.cite.replace(/"/g, '&quot;')}">[${texte}]</a>`;
}
