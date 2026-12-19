// SPDX-License-Identifier: LGPL-3.0-or-later
// Les faits sourcés du livre « La lumière et les couleurs » (rayon Atomes).
// Chaque fait : v (la valeur, ou plusieurs, ou null), cite (la phrase exacte, présente dans le fichier source), src (fichier).
// src : un fichier de lumiere/donnees/brut/, ou « pubchem:<Z> » (rubrique History de l'élément Z dans
// rayons/atomes/donnees/brut/pubchem-elements-extraits.json).
// tests/atomes-lumiere-check.mjs vérifie chaque citation, chaque valeur, les tableaux (bandes de couleurs, LED, flammes)
// et les calculs du livre (énergie d'un photon, diffusion du bleu).

const SPECTRE = 'wikipedia-en-modele-spectral-colors-simple-table-tableau.txt';
const LED = 'wikipedia-en-light-emitting-diode.txt';

// adresse de chaque fichier brut (2e ligne de son en-tête ; vérifié par le test)
export const ADRESSES = {
  'wikipedia-en-additive-color.txt': 'https://en.wikipedia.org/w/index.php?oldid=1342020228',
  'wikipedia-en-bioluminescence.txt': 'https://en.wikipedia.org/w/index.php?oldid=1390050121',
  'wikipedia-en-chlorophyll.txt': 'https://en.wikipedia.org/w/index.php?oldid=1391790020',
  'wikipedia-en-color.txt': 'https://en.wikipedia.org/w/index.php?oldid=1389756917',
  'wikipedia-en-diffuse-sky-radiation.txt': 'https://en.wikipedia.org/w/index.php?oldid=1383024650',
  'wikipedia-en-dispersion-optics.txt': 'https://en.wikipedia.org/w/index.php?oldid=1343132132',
  'wikipedia-en-electromagnetic-spectrum.txt': 'https://en.wikipedia.org/w/index.php?oldid=1390990726',
  'wikipedia-en-flame-test-tableau.txt': 'https://en.wikipedia.org/w/index.php?oldid=1385097951',
  'wikipedia-en-flame-test.txt': 'https://en.wikipedia.org/w/index.php?oldid=1385097951',
  'wikipedia-en-light-emitting-diode-tableau.txt': 'https://en.wikipedia.org/w/index.php?oldid=1392280366',
  'wikipedia-en-light-emitting-diode.txt': 'https://en.wikipedia.org/w/index.php?oldid=1392280366',
  'wikipedia-en-modele-spectral-colors-simple-table-tableau.txt': 'https://en.wikipedia.org/w/index.php?oldid=1371101177',
  'wikipedia-en-morpho-genus.txt': 'https://en.wikipedia.org/w/index.php?oldid=1377990561',
  'wikipedia-en-opticks.txt': 'https://en.wikipedia.org/w/index.php?oldid=1384230160',
  'wikipedia-en-photodiode.txt': 'https://en.wikipedia.org/w/index.php?oldid=1391588584',
  'wikipedia-en-photon.txt': 'https://en.wikipedia.org/w/index.php?oldid=1392355362',
  'wikipedia-en-photoresistor.txt': 'https://en.wikipedia.org/w/index.php?oldid=1382072049',
  'wikipedia-en-rainbow.txt': 'https://en.wikipedia.org/w/index.php?oldid=1391217193',
  'wikipedia-en-rayleigh-scattering.txt': 'https://en.wikipedia.org/w/index.php?oldid=1391582550',
  'wikipedia-en-rgb-color-model.txt': 'https://en.wikipedia.org/w/index.php?oldid=1389748686',
  'wikipedia-en-structural-coloration.txt': 'https://en.wikipedia.org/w/index.php?oldid=1388627879',
  'wikipedia-en-subtractive-color.txt': 'https://en.wikipedia.org/w/index.php?oldid=1381618179',
  'wikipedia-en-visible-spectrum.txt': 'https://en.wikipedia.org/w/index.php?oldid=1384363413',
  pubchem: 'https://pubchem.ncbi.nlm.nih.gov/element/',
};

export const F = {
  // ---------- La lumière blanche ----------
  newtonPrisme: { v: 17, src: 'wikipedia-en-visible-spectrum.txt', cite: 'In the 17th century, Isaac Newton discovered that prisms could disassemble and reassemble white light, and described the phenomenon in his book Opticks.' },
  opticks1704: { v: 1704, src: 'wikipedia-en-opticks.txt', cite: 'is a collection of three books by Isaac Newton that was published in English in 1704' },
  couleurDansLaTete: { v: null, src: 'wikipedia-en-opticks.txt', cite: 'he clearly states that colour is a sensation within the mind and not an inherent property of material objects or of light itself.' },
  prismeBlanc: { v: null, src: 'wikipedia-en-dispersion-optics.txt', cite: 'The most commonly seen consequence of dispersion in optics is the separation of white light into a color spectrum by a prism.' },
  newtonSix: { v: 6, src: 'wikipedia-en-visible-spectrum.txt', cite: 'Newton originally divided the spectrum into six named colors: red, orange, yellow, green, blue, and violet.' },
  newtonIndigo: { v: 7, src: 'wikipedia-en-visible-spectrum.txt', cite: 'He later added indigo as the seventh color since he believed that seven was a perfect number' },
  arcGouttes: { v: null, src: 'wikipedia-en-rainbow.txt', cite: 'A rainbow is an optical phenomenon caused by refraction, internal reflection and dispersion of light in water droplets resulting in a continuous spectrum of light appearing in the sky.' },
  arcOrdre: { v: null, src: 'wikipedia-en-rainbow.txt', cite: 'In a primary rainbow, the arc shows red on the outer part and violet on the inner side.' },
  arcInvisible: { v: null, src: 'wikipedia-en-rainbow.txt', cite: 'Moreover, rainbows have bands beyond red and violet in the respective near infrared and ultraviolet regions; however, these bands are not visible to humans.' },
  arcSeptCouleurs: { v: null, src: 'wikipedia-en-rainbow.txt', cite: 'More modernly, the rainbow is often divided into red, orange, yellow, green, cyan, blue and violet.' },

  // ---------- La règle des couleurs ----------
  visible: { v: [380, 750], src: 'wikipedia-en-visible-spectrum.txt', cite: 'A typical human eye will respond to wavelengths from about 380 to about 750 nanometers.' },
  infraUltra: { v: null, src: 'wikipedia-en-electromagnetic-spectrum.txt', cite: 'A rainbow shows the optical (visible) part of the electromagnetic spectrum; infrared (if it could be seen) would be located just beyond the red side of the rainbow whilst ultraviolet would appear just beyond the opposite violet end.' },
  herschel: { v: 1800, src: 'wikipedia-en-electromagnetic-spectrum.txt', cite: 'In 1800, William Herschel discovered infrared radiation.' },
  bandes: { v: null, src: SPECTRE, cite: '|380–450' },

  // ---------- Le ciel ----------
  cielBleu: { v: null, src: 'wikipedia-en-rayleigh-scattering.txt', cite: 'Since blue light wavelengths scatter more, the diffuse sky seen in daytime is blue.' },
  rayleigh4: { v: 4, src: 'wikipedia-en-rayleigh-scattering.txt', cite: 'The strong wavelength dependence of the Rayleigh scattering (~λ−4) means that shorter (blue) wavelengths are scattered more strongly than longer (red) wavelengths.' },
  rayleighAir: { v: null, src: 'wikipedia-en-rayleigh-scattering.txt', cite: 'The blue color of the sky is a consequence of three factors: the blackbody spectrum of sunlight coming into the Earth\'s atmosphere, Rayleigh scattering of that light off oxygen and nitrogen molecules, and the response of the human visual system.' },
  rayleigh1871: { v: 1871, src: 'wikipedia-en-diffuse-sky-radiation.txt', cite: 'The explanation of blue color by Lord Rayleigh in 1871' },
  coucherChemin: { v: null, src: 'wikipedia-en-diffuse-sky-radiation.txt', cite: 'Here, the path of sunlight through the atmosphere is elongated such that much of the blue or green light is scattered away from the line of perceivable visible light.' },
  coucherRouge: { v: null, src: 'wikipedia-en-diffuse-sky-radiation.txt', cite: 'This phenomenon leaves the Sun\'s rays, and the clouds they illuminate, abundantly orange-to-red in colors, which one sees when looking at a sunset or sunrise.' },

  // ---------- La couleur des objets ----------
  objetCouleur: { v: null, src: 'wikipedia-en-color.txt', cite: 'The color that a surface displays comes from the parts of the visible spectrum that are not absorbed and therefore remain visible.' },
  absorbeChaleur: { v: null, src: 'wikipedia-en-color.txt', cite: 'The absorbed light is often dissipated as heat.' },
  rougeSousBleu: { v: null, src: 'wikipedia-en-color.txt', cite: 'If red paint is illuminated by blue light, it will be absorbed by the red paint, creating the appearance of a black object.' },
  chlorophylleAbsorbe: { v: null, src: 'wikipedia-en-chlorophyll.txt', cite: 'Chlorophylls absorb light most strongly in the blue and red portions of the electromagnetic spectrum.' },
  chlorophylleVert: { v: null, src: 'wikipedia-en-chlorophyll.txt', cite: 'Hence chlorophyll-containing tissues appear green because green light, diffusively reflected by structures like cell walls, is less absorbed.' },

  // ---------- Mélanger ----------
  ecranPixels: { v: null, src: 'wikipedia-en-additive-color.txt', cite: 'Examination with a sufficiently powerful magnifying lens will reveal that each pixel in CRT, LCD, and most other types of color video displays is composed of red, green, and blue light-emitting phosphors which appear as a variety of single colors when viewed from a normal distance.' },
  rgbBlanc: { v: null, src: 'wikipedia-en-rgb-color-model.txt', cite: 'Zero intensity for each component gives the darkest color (no light, considered the black), and full intensity of each gives a white' },
  rgbSecondaires: { v: null, src: 'wikipedia-en-rgb-color-model.txt', cite: 'A secondary color is formed by the sum of two primary colors of equal intensity: cyan is green+blue, magenta is blue+red, and yellow is red+green.' },
  maxwell: { v: null, src: 'wikipedia-en-additive-color.txt', cite: 'James Clerk Maxwell is sometimes credited as being the father of additive color.' },
  additifPasPeinture: { v: null, src: 'wikipedia-en-additive-color.txt', cite: 'Additive color, alone, does not predict the appearance of mixtures of printed color inks, dye layers in color photographs on film, or paint mixtures.' },
  soustractif: { v: null, src: 'wikipedia-en-subtractive-color.txt', cite: 'Each layer partially absorbs some wavelengths of light from the illumination spectrum while letting others pass through, resulting in a colored appearance.' },
  cmy: { v: null, src: 'wikipedia-en-subtractive-color.txt', cite: 'In color printing, the usual primary colors are cyan, magenta and yellow (CMY).' },
  cmyNoir: { v: null, src: 'wikipedia-en-rgb-color-model.txt', cite: 'There is no common color component among magenta, cyan and yellow, thus rendering a spectrum of zero intensity: black.' },
  bleuJauneVert: { v: null, src: 'wikipedia-en-subtractive-color.txt', cite: 'such as blue and yellow mixing to produce green instead of gray' },

  // ---------- L'énergie ----------
  photon: { v: null, src: 'wikipedia-en-photon.txt', cite: 'is an elementary particle that is a quantum of the electromagnetic field' },
  photonEnergie: { v: null, src: 'wikipedia-en-photon.txt', cite: 'In a quantum mechanical model, electromagnetic waves transfer energy in photons with energy proportional to frequency' },
  photonCouleur: { v: null, src: 'wikipedia-en-photon.txt', cite: 'several independent types of experiments show that the energy imparted by light to atoms depends only on the light\'s frequency, not on its intensity.' },
  ionisant: { v: null, src: 'wikipedia-en-electromagnetic-spectrum.txt', cite: 'Gamma rays, X-rays, and extreme ultraviolet rays are called ionizing radiation because their high photon energy is able to ionize atoms, causing chemical reactions.' },
  rougeEnergie: { v: null, src: 'wikipedia-en-electromagnetic-spectrum.txt', cite: 'For example, red light resembles infrared radiation, in that it can excite and add energy to some chemical bonds and indeed must do so to power the chemical mechanisms responsible for photosynthesis and the working of the visual system.' },

  // ---------- Les atomes et leurs couleurs ----------
  flammes: { v: null, src: 'wikipedia-en-flame-test.txt', cite: 'The color of the flames is understood through the principles of atomic electron transition and photoemission, where varying elements require distinct energy levels (photons) for electron transitions.' },
  spectroscope: { v: null, src: 'wikipedia-en-flame-test.txt', cite: 'The Bunsen burner, combined with a prism (filtering the color interference of contaminants), led to the creation of the spectroscope' },
  bunsen1855: { v: 1855, src: 'wikipedia-en-flame-test.txt', cite: 'Robert Bunsen invented the now-famous Bunsen burner in 1855' },
  heliumSoleil: { v: null, src: 'pubchem:2', cite: 'The element was discovered by spectroscopy during a solar eclipse' },

  // ---------- Les LED ----------
  ledCouleur: { v: null, src: LED, cite: 'The color of the light (corresponding to the energy of the photons) is determined by the energy required for electrons to cross the band gap of the semiconductor.' },
  ledTension: { v: null, src: LED, cite: 'LED operating voltage increases as the emitted wavelengths shorten (red to violet), due to the increasing band gap of the semiconductor needed to create such wavelengths.' },
  ledBleue: { v: 2014, src: LED, cite: 'In the early 1990s, Shuji Nakamura, Hiroshi Amano and Isamu Akasaki developed bright and efficient blue light-emitting diodes, that along with phosphors brought white lighting and full-color LED backlit displays into practical use; leading to the 2014 Nobel Prize in Physics.' },
  ledBlanche: { v: null, src: LED, cite: 'This method involves coating LEDs of one color (mostly blue LEDs made of InGaN) with phosphors that emit different colors when excited to form white light' },
  ledTableau: { v: null, src: 'wikipedia-en-light-emitting-diode-tableau.txt', cite: '|610 < \'\'λ\'\' < 760' },

  // ---------- La lumière fait du courant ----------
  photodiode: { v: null, src: 'wikipedia-en-photodiode.txt', cite: 'When a photon of sufficient energy strikes the diode, it creates an electron–hole pair.' },
  photodiodeCourant: { v: null, src: 'wikipedia-en-photodiode.txt', cite: 'It produces an electrical current when it absorbs photons.' },
  silicium: { v: [190, 1100], src: 'wikipedia-en-photodiode.txt', cite: 'Spectral response from 190 nm to 1100 nm (silicon)' },
  photoresistance: { v: null, src: 'wikipedia-en-photoresistor.txt', cite: 'If incident light on a photoresistor exceeds a certain frequency, photons absorbed by the semiconductor give bound electrons enough energy to jump into the conduction band.' },
  photoresistanceLibres: { v: null, src: 'wikipedia-en-photoresistor.txt', cite: 'The resulting free electrons (and their hole partners) conduct electricity, thereby lowering resistance.' },
  photoresistanceValeurs: { v: null, src: 'wikipedia-en-photoresistor.txt', cite: 'In the dark, a photoresistor can have a resistance as high as several megaohms (MΩ), while in the light, it can have a resistance as low as a few hundred ohms.' },

  // ---------- Le vivant ----------
  bioOu: { v: null, src: 'wikipedia-en-bioluminescence.txt', cite: 'It occurs in a wide variety of organisms, including marine vertebrates and invertebrates, terrestrial arthropods such as fireflies, some fungi, and microorganisms such as some bacteria and dinoflagellates.' },
  luciferine: { v: null, src: 'wikipedia-en-bioluminescence.txt', cite: 'All bioluminescent organisms have in common that the reaction of a "luciferin" and oxygen is catalyzed by a luciferase to produce light.' },
  bioBleuVert: { v: null, src: 'wikipedia-en-bioluminescence.txt', cite: 'Most marine light-emission is in the blue and green light spectrum.' },
  bioRouge: { v: null, src: 'wikipedia-en-bioluminescence.txt', cite: 'While most marine bioluminescence is green to blue, some deep sea barbeled dragonfishes in the genera Aristostomias, Pachystomias and Malacosteus emit a red glow.' },
  structure: { v: null, src: 'wikipedia-en-structural-coloration.txt', cite: 'Structural coloration is caused by interference effects rather than by pigments.' },
  structureOu: { v: null, src: 'wikipedia-en-structural-coloration.txt', cite: 'Structural coloration is responsible for the blues and greens of the feathers of many birds (the bee-eater, kingfisher and roller, for example), as well as many butterfly wings, beetle wing-cases (elytra)' },
  paon: { v: null, src: 'wikipedia-en-structural-coloration.txt', cite: 'For example, peacock tail feathers are pigmented brown, but their microscopic structure makes them also reflect blue, turquoise, and green light, and they are often iridescent.' },
  newtonPaon: { v: 1704, src: 'wikipedia-en-structural-coloration.txt', cite: 'In his 1704 book Opticks, Isaac Newton described the mechanism of the colours other than the brown pigment of peacock tail feathers.' },
  morphoPasPigment: { v: null, src: 'wikipedia-en-morpho-genus.txt', cite: 'These colors are not a result of pigmentation, but are an example of iridescence through structural coloration.' },
  morphoAngle: { v: null, src: 'wikipedia-en-morpho-genus.txt', cite: 'Thus, the colors appear to vary with viewing angle' },
};

// Les bandes de couleurs (Wikipédia, modèle « Spectral colors simple table ») : nm et énergie d'un photon (eV).
// Le test relit chaque ligne dans le tableau brut.
export const BANDES = [
  { id: 'violet', nom: 'violet', anglais: 'violet', nm: [380, 450], ev: [2.75, 3.26], css: '#7f00ff' },
  { id: 'bleu', nom: 'bleu', anglais: 'blue', nm: [450, 485], ev: [2.56, 2.75], css: '#2a3cff' },
  { id: 'cyan', nom: 'bleu-vert (cyan)', anglais: 'cyan', nm: [485, 500], ev: [2.48, 2.56], css: '#00c8e0' },
  { id: 'vert', nom: 'vert', anglais: 'green', nm: [500, 565], ev: [2.19, 2.48], css: '#22c41f' },
  { id: 'jaune', nom: 'jaune', anglais: 'yellow', nm: [565, 590], ev: [2.10, 2.19], css: '#f2e200' },
  { id: 'orange', nom: 'orange', anglais: 'orange', nm: [590, 625], ev: [1.98, 2.10], css: '#ff8a00' },
  { id: 'rouge', nom: 'rouge', anglais: 'red', nm: [625, 750], ev: [1.65, 1.98], css: '#e8141e' },
];
export const bandeDe = (nm) => BANDES.find((b) => nm >= b.nm[0] && nm < b.nm[1]) || (nm === 750 ? BANDES[6] : null);

// Les LED : couleur, longueur d'onde (nm), tension (V), matériaux (Wikipédia, tableau « Colors and materials »).
// min/max null = pas de borne dans le tableau. Le test relit chaque ligne.
export const LEDS = [
  { id: 'infrarouge', nom: 'Infrarouge', anglais: 'Infrared', nm: [760, null], v: [null, 1.9], materiaux: ['GaAs', 'AlGaAs'], css: '#5a1010', invisible: true },
  { id: 'rouge', nom: 'Rouge', anglais: 'Red', nm: [610, 760], v: [1.63, 2.03], materiaux: ['AlGaAs', 'GaAsP', 'AlGaInP', 'GaP'], css: '#ff2020' },
  { id: 'orange', nom: 'Orange', anglais: 'Orange', nm: [590, 610], v: [2.03, 2.10], materiaux: ['GaAsP', 'AlGaInP', 'GaP'], css: '#ff8a00' },
  { id: 'jaune', nom: 'Jaune', anglais: 'Yellow', nm: [570, 590], v: [2.10, 2.18], materiaux: ['GaAsP', 'AlGaInP', 'GaP'], css: '#ffe000' },
  { id: 'vert', nom: 'Vert', anglais: 'Green', nm: [500, 570], v: [1.9, 4.0], materiaux: ['InGaN', 'GaN', 'GaP', 'AlGaInP', 'AlGaP'], css: '#20e040' },
  { id: 'bleu', nom: 'Bleu', anglais: 'Blue', nm: [450, 500], v: [2.48, 3.7], materiaux: ['ZnSe', 'InGaN'], css: '#2050ff' },
  { id: 'violet', nom: 'Violet', anglais: 'Violet', nm: [400, 450], v: [2.76, 4.0], materiaux: ['InGaN'], css: '#8b00ff' },
  { id: 'ultraviolet', nom: 'Ultraviolet', anglais: 'Ultraviolet', nm: [null, 400], v: [3.1, 4.4], materiaux: ['AlN', 'AlGaInN', 'AlGaN'], css: '#3a1060', invisible: true },
];
// Les noms des matériaux, en mots d'enfant : les atomes qu'ils contiennent (symbole → nom, numéro atomique)
export const ATOMES_LED = { Ga: ['gallium', 31], As: ['arsenic', 33], Al: ['aluminium', 13], P: ['phosphore', 15], In: ['indium', 49], N: ['azote', 7], Zn: ['zinc', 30], Se: ['sélénium', 34] };
export function atomesDe(formule) { return [...new Set(formule.match(/[A-Z][a-z]?/g))]; }

// Les flammes (Wikipédia « Flame test », tableau) : symbole, couleur dite par le tableau (anglais), couleur de dessin.
export const FLAMMES = [
  { z: 11, sym: 'Na', anglais: 'Bright yellow', nom: 'jaune vif', css: '#ffc400' },
  { z: 38, sym: 'Sr', anglais: 'Crimson to scarlet red', nom: 'rouge vif', css: '#e5102a' },
  { z: 3, sym: 'Li', anglais: 'Carmine red', nom: 'rouge carmin', css: '#d0103e' },
  { z: 19, sym: 'K', anglais: 'Lilac', nom: 'lilas', css: '#c08ae8' },
  { z: 56, sym: 'Ba', anglais: 'Light apple green', nom: 'vert pomme', css: '#a6e05a' },
  { z: 29, sym: 'Cu', anglais: 'Blue-green', nom: 'bleu-vert', css: '#20c8a8' },
  { z: 5, sym: 'B', anglais: 'Bright green', nom: 'vert vif', css: '#30e040' },
];

/** Adresse d'une source (pour le lien [source]) */
export function adresse(f) {
  if (f.src.startsWith('pubchem:')) return ADRESSES.pubchem + f.src.slice(8);
  return ADRESSES[f.src];
}
export function src(cle, texte = 'source') {
  const f = F[cle];
  return `<a class="source-sci" href="${adresse(f)}" target="_blank" rel="noopener" title="${f.cite.replace(/"/g, '&quot;')}">[${texte}]</a>`;
}
