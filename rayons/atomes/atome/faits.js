// SPDX-License-Identifier: LGPL-3.0-or-later
// Les faits sourcés du livre « C'est quoi, un atome ? » (rayon Atomes).
// Chaque fait : v (la valeur, ou plusieurs, ou null), cite (la phrase exacte, présente dans le fichier brut), src (fichier de donnees/brut/).
// tests/atomes-atome-check.mjs vérifie que chaque citation est dans son fichier et chaque valeur dans sa citation.

// adresse de la révision téléchargée de chaque fichier brut (2e ligne de son en-tête ; vérifié par le test)
export const REVISIONS = {
  'wikipedia-en-ammonia.txt': 'https://en.wikipedia.org/w/index.php?oldid=1390652300',
  'wikipedia-en-atmosphere-of-earth.txt': 'https://en.wikipedia.org/w/index.php?oldid=1391890605',
  'wikipedia-en-atomic-theory.txt': 'https://en.wikipedia.org/w/index.php?oldid=1392065560',
  'wikipedia-en-atomic-nucleus.txt': 'https://en.wikipedia.org/w/index.php?oldid=1391540351',
  'wikipedia-en-atomic-number.txt': 'https://en.wikipedia.org/w/index.php?oldid=1392062113',
  'wikipedia-en-atom.txt': 'https://en.wikipedia.org/w/index.php?oldid=1386107569',
  'wikipedia-en-bacteria.txt': 'https://en.wikipedia.org/w/index.php?oldid=1385548356',
  'wikipedia-en-carbon-dioxide.txt': 'https://en.wikipedia.org/w/index.php?oldid=1390582061',
  'wikipedia-en-covalent-bond.txt': 'https://en.wikipedia.org/w/index.php?oldid=1385699165',
  'wikipedia-en-dna.txt': 'https://en.wikipedia.org/w/index.php?oldid=1392106689',
  'wikipedia-en-electron-shell.txt': 'https://en.wikipedia.org/w/index.php?oldid=1390368445',
  'wikipedia-en-electron.txt': 'https://en.wikipedia.org/w/index.php?oldid=1391803657',
  'wikipedia-en-hair.txt': 'https://en.wikipedia.org/w/index.php?oldid=1387689862',
  'wikipedia-en-james-chadwick.txt': 'https://en.wikipedia.org/w/index.php?oldid=1389439557',
  'wikipedia-en-ion.txt': 'https://en.wikipedia.org/w/index.php?oldid=1383597540',
  'wikipedia-en-isotope.txt': 'https://en.wikipedia.org/w/index.php?oldid=1391540441',
  'wikipedia-en-list-of-nuclides-extrait.txt': 'https://en.wikipedia.org/w/index.php?oldid=1389725391',
  'wikipedia-en-methane.txt': 'https://en.wikipedia.org/w/index.php?oldid=1390423146',
  'wikipedia-en-neutron-proton-ratio.txt': 'https://en.wikipedia.org/w/index.php?oldid=1347772492',
  'wikipedia-en-neutron.txt': 'https://en.wikipedia.org/w/index.php?oldid=1391301971',
  'wikipedia-en-nuclear-force.txt': 'https://en.wikipedia.org/w/index.php?oldid=1387331599',
  'wikipedia-en-octet-rule.txt': 'https://en.wikipedia.org/w/index.php?oldid=1386459544',
  'wikipedia-en-proton.txt': 'https://en.wikipedia.org/w/index.php?oldid=1392260601',
  'wikipedia-en-rutherford-scattering-experiments.txt': 'https://en.wikipedia.org/w/index.php?oldid=1387631348',
  'wikipedia-en-sand.txt': 'https://en.wikipedia.org/w/index.php?oldid=1390356234',
  'wikipedia-en-valence-electron.txt': 'https://en.wikipedia.org/w/index.php?oldid=1377696157',
  'wikipedia-en-valley-of-stability.txt': 'https://en.wikipedia.org/w/index.php?oldid=1387371265',
};

export const F = {
  // ---- Tout est fait d'atomes, et c'est tout petit ----
  briques: { v: null, src: 'wikipedia-en-atom.txt', cite: 'Atoms are the basic particles of the chemical elements and the fundamental building blocks of matter.' },
  atomos: { v: null, src: 'wikipedia-en-atom.txt', cite: 'The word atom is derived from the ancient Greek word Atomos, which means "uncuttable".' },
  taille: { v: 100, src: 'wikipedia-en-atom.txt', cite: 'Atoms are extremely small, typically around 100 picometers across.' },
  cheveuAtomes: { v: 1000000, src: 'wikipedia-en-atom.txt', cite: 'A human hair is about a million carbon atoms wide.' },
  microscope: { v: [400, 700], src: 'wikipedia-en-atom.txt', cite: 'Atomic dimensions are thousands of times smaller than the wavelengths of light (400–700 nm) so they cannot be viewed using an optical microscope, although individual atoms can be observed using a scanning tunneling microscope.' },
  stm: { v: null, src: 'wikipedia-en-atom.txt', cite: 'While atoms are too small to be seen, devices such as the scanning tunneling microscope (STM) enable their visualization at the surfaces of solids.' },
  sable: { v: [0.0625, 2], src: 'wikipedia-en-sand.txt', cite: 'sand particles range in diameter from 0.0625 mm (or 1⁄16 mm) a volume of approximately 0.00012 cubic millimetres, to 2 mm' },
  cheveu: { v: [0.017, 0.18], src: 'wikipedia-en-hair.txt', cite: 'The diameter of human hair varies from 0.017 to 0.18 millimeters' },
  bacterie: { v: [0.5, 5], src: 'wikipedia-en-bacteria.txt', cite: 'Bacterial cells are about one-tenth the size of eukaryotic cells and are typically 0.5–5.0 micrometres in length.' },
  bacteriesPartout: { v: null, src: 'wikipedia-en-bacteria.txt', cite: 'Bacteria inhabit the air, soil, water' },
  adn: { v: [2.2, 2.6], src: 'wikipedia-en-dna.txt', cite: 'the DNA chain measured 22–26 Å (2.2–2.6 nm) wide' },
  adnInstructions: { v: null, src: 'wikipedia-en-dna.txt', cite: 'DNA carries genetic instructions for the development, functioning, growth and reproduction of all known organisms' },
  adnHelice: { v: null, src: 'wikipedia-en-dna.txt', cite: 'These two long strands coil around each other, in the shape of a double helix.' },
  gravier: { v: null, src: 'wikipedia-en-sand.txt', cite: 'Sand grains are smaller than gravel and coarser than silt.' },
  // ---- Dedans : le noyau et les électrons ----
  noyauElectrons: { v: null, src: 'wikipedia-en-atom.txt', cite: 'An atom consists of a nucleus of protons and generally neutrons, surrounded by an electromagnetically bound swarm of electrons.' },
  charges: { v: null, src: 'wikipedia-en-atom.txt', cite: 'Protons have a positive electric charge and neutrons have no charge, so the nucleus is positively charged.' },
  attire: { v: null, src: 'wikipedia-en-atom.txt', cite: 'The electrons are negatively charged, and this opposing charge is what binds them to the nucleus.' },
  masseNoyau: { v: 99.94, src: 'wikipedia-en-atom.txt', cite: "More than 99.94% of an atom's mass is in the nucleus." },
  noyauPetit: { v: [27000, 60000], src: 'wikipedia-en-atomic-nucleus.txt', cite: "These dimensions are much smaller than the diameter of the atom itself (nucleus + electron cloud), by a factor of about 27,000 (uranium's atomic radius is about 156 pm (156×10−12 m)) to about 60,000" },
  masseProton: { v: 1836, src: 'wikipedia-en-proton.txt', cite: 'Its mass is slightly less than the mass of a neutron and approximately 1836 times the mass of an electron (the proton-to-electron mass ratio).' },
  thomson1897: { v: 1897, src: 'wikipedia-en-electron.txt', cite: 'In 1897, the British physicist J. J. Thomson, with his colleagues John S. Townsend and H. A. Wilson, performed experiments indicating that cathode rays really were unique particles' },
  rutherford1911: { v: [1911, 1909], src: 'wikipedia-en-atomic-nucleus.txt', cite: 'The atomic nucleus is the small, dense region consisting of protons and neutrons at the center of an atom, discovered in 1911 by Ernest Rutherford at the University of Manchester based on the 1909 Geiger–Marsden gold foil experiment.' },
  proton1920: { v: 1920, src: 'wikipedia-en-proton.txt', cite: 'The word proton is Greek for "first", and the name was given to the hydrogen nucleus by Ernest Rutherford in 1920.' },
  chadwick1932: { v: 1932, src: 'wikipedia-en-neutron.txt', cite: 'The neutron was discovered by James Chadwick in 1932' },
  // ---- La frise : comment chaque découverte a été faite, et ce qu'elle a changé ----
  thomsonVide: { v: null, src: 'wikipedia-en-atomic-theory.txt', cite: 'Thomson had encountered a similar problem in his work on cathode rays, which he solved by creating a near-perfect vacuum in his instruments.' },
  thomsonDevie: { v: 1897, src: 'wikipedia-en-atom.txt', cite: 'In 1897, J. J. Thomson discovered that cathode rays can be deflected by electric and magnetic fields, which meant that cathode rays are not a form of light but made of electrically charged particles, and their charge was negative given the direction the particles were deflected in.' },
  thomsonLeger: { v: 1400, src: 'wikipedia-en-electron.txt', cite: 'finding a value 1400 times less massive than the least massive ion known: hydrogen.' },
  thomsonCorpuscules: { v: null, src: 'wikipedia-en-atom.txt', cite: 'He called these new particles corpuscles but they were later renamed electrons since these are the particles that carry electricity.' },
  thomsonCassable: { v: null, src: 'wikipedia-en-atom.txt', cite: 'This in turn meant that atoms were not indivisible as scientists thought.' },
  thomsonBoule: { v: null, src: 'wikipedia-en-atomic-nucleus.txt', cite: 'In his plum pudding model, Thomson suggested that an atom consisted of negative electrons randomly scattered within a sphere of positive charge.' },
  orMince: { v: null, src: 'wikipedia-en-rutherford-scattering-experiments.txt', cite: 'For the metal foil, they tested a variety of metals, but favoured gold because they could make the foil very thin, as gold is the most malleable metal.' },
  toutDroit: { v: null, src: 'wikipedia-en-rutherford-scattering-experiments.txt', cite: "According to Thomson's model, all the alpha particles should have gone straight through." },
  rebonds: { v: null, src: 'wikipedia-en-atom.txt', cite: 'They spotted a small number of alpha particles being deflected by angles greater than 90°.' },
  coeurMinuscule: { v: null, src: 'wikipedia-en-atom.txt', cite: 'Rutherford proposed that the positive charge of the atom is concentrated in a tiny volume at the center of the atom and that the electrons surround this nucleus in a diffuse cloud.' },
  coeurLourd: { v: null, src: 'wikipedia-en-atom.txt', cite: "This nucleus carried almost all of the atom's mass." },
  azote: { v: null, src: 'wikipedia-en-proton.txt', cite: 'In previous years, Rutherford had discovered that the hydrogen nucleus (known to be the lightest nucleus) could be extracted from the nuclei of nitrogen by atomic collisions.' },
  brique: { v: null, src: 'wikipedia-en-proton.txt', cite: 'Protons were therefore a candidate to be a fundamental or elementary particle, and hence a building block of nitrogen and all other heavier atomic nuclei.' },
  penetrant: { v: null, src: 'wikipedia-en-neutron.txt', cite: 'found that if alpha particle radiation from polonium fell on beryllium, boron, or lithium, an unusually penetrating radiation was produced.' },
  sansCharge: { v: null, src: 'wikipedia-en-neutron.txt', cite: 'Chadwick quickly performed a series of experiments that showed that the new radiation consisted of uncharged particles with about the same mass as the proton.' },
  nobel1935: { v: 1935, src: 'wikipedia-en-james-chadwick.txt', cite: 'Sir James Chadwick (20 October 1891 – 24 July 1974) was a British experimental physicist who received the Nobel Prize in Physics in 1935 for his discovery of the neutron.' },
  deuxBilles: { v: null, src: 'wikipedia-en-neutron.txt', cite: 'Models for an atomic nucleus consisting of protons and neutrons were quickly developed by Werner Heisenberg and others.' },
  // ---- Combien de neutrons ? (la vallée de stabilité) ----
  egaux: { v: null, src: 'wikipedia-en-valley-of-stability.txt', cite: 'Most stable nuclides have roughly equal numbers of protons and neutrons, so the line for which Z = N forms a rough initial line defining stable nuclides.' },
  jusquauCalcium: { v: 20, src: 'wikipedia-en-neutron-proton-ratio.txt', cite: 'For many elements with atomic number Z small enough to occupy only the first three nuclear shells, that is up to that of calcium (Z = 20), there exists a stable isotope with N/Z ratio of one.' },
  plusDeNeutrons: { v: null, src: 'wikipedia-en-valley-of-stability.txt', cite: 'The greater the number of protons, the more neutrons are required to stabilize a nuclide; nuclides with larger values for Z require an even larger number of neutrons, N > Z, to be stable.' },
  ratioMonte: { v: null, src: 'wikipedia-en-neutron-proton-ratio.txt', cite: 'Among stable nuclei and naturally occurring nuclei, this ratio generally increases with increasing atomic number.' },
  hydrogeneSansNeutron: { v: null, src: 'wikipedia-en-atom.txt', cite: 'For example, all hydrogen atoms admit exactly one proton, but isotopes exist with no neutrons (hydrogen-1, by far the most common form, also called protium), one neutron (deuterium), two neutrons (tritium) and more than two neutrons.' },
  repoussent: { v: null, src: 'wikipedia-en-valley-of-stability.txt', cite: 'Protons have a positive charge, hence within a nuclide with many protons there are large repulsive forces between protons arising from the Coulomb force.' },
  colle: { v: null, src: 'wikipedia-en-nuclear-force.txt', cite: 'Since protons have charge +1 e, they experience an electric force that tends to push them apart, but at short range the attractive nuclear force is strong enough to overcome the electrostatic force.' },
  colleTous: { v: null, src: 'wikipedia-en-nuclear-force.txt', cite: 'The discovery of the neutron in 1932 revealed that atomic nuclei were made of protons and neutrons, held together by an attractive force.' },
  radioactif: { v: null, src: 'wikipedia-en-isotope.txt', cite: 'Some isotopes/nuclides are radioactive, and are therefore called radioisotopes or radionuclides, whereas others have never been observed to decay radioactively and are called stable isotopes or stable nuclides.' },
  carbone14: { v: [14, 12, 13], src: 'wikipedia-en-isotope.txt', cite: 'For example, 14C is a radioactive form of carbon, while 12C and 13C are stable isotopes.' },
  uraniumRatio: { v: [238, 1.587], src: 'wikipedia-en-neutron-proton-ratio.txt', cite: 'Uranium-238 has the highest N/Z ratio of any primordial nuclide at 1.587, while mercury-204 has the highest N/Z ratio of any known stable isotope at 1.55.' },
  // une ligne du tableau des noyaux (masse, protons, neutrons)
  noyauHelium: { v: [4, 2, 2], src: 'wikipedia-en-list-of-nuclides-extrait.txt', cite: '[[Helium-4|<sup>4</sup>He]]||4||2||2' },
  noyauCarbone: { v: [12, 6, 6], src: 'wikipedia-en-list-of-nuclides-extrait.txt', cite: '[[Carbon-12|<sup>12</sup>C]]||12||6||6' },
  noyauOxygene: { v: [16, 8, 8], src: 'wikipedia-en-list-of-nuclides-extrait.txt', cite: '[[Oxygen-16|<sup>16</sup>O]]||16||8||8' },
  noyauCalcium: { v: [40, 20, 20], src: 'wikipedia-en-list-of-nuclides-extrait.txt', cite: '[[isotopes of calcium|<sup>40</sup>Ca]]|| 40||20|| 20' },
  noyauFer: { v: [56, 26, 30], src: 'wikipedia-en-list-of-nuclides-extrait.txt', cite: '[[Iron-56|<sup>56</sup>Fe]]||56||26||30' },
  noyauOr: { v: [197, 79, 118], src: 'wikipedia-en-list-of-nuclides-extrait.txt', cite: '[[isotopes of gold|<sup>197</sup>Au]]||197||79||118' },
  noyauPlomb: { v: [208, 82, 126], src: 'wikipedia-en-list-of-nuclides-extrait.txt', cite: '[[isotopes of lead|<sup>208</sup>Pb]]||208||82||126' },
  noyauUranium: { v: [238, 92, 146], src: 'wikipedia-en-list-of-nuclides-extrait.txt', cite: '[[Uranium-238|<sup>238</sup>U]]|| 238 || 92 || 146' },
  // ---- Le nombre de protons, les ions, les neutrons ----
  sodiumCuivre: { v: [11, 29], src: 'wikipedia-en-atom.txt', cite: 'For example, any atom that contains 11 protons is sodium, and any atom that contains 29 protons is copper.' },
  numeroAtomique: { v: null, src: 'wikipedia-en-proton.txt', cite: 'The number of protons in the nucleus is the defining property of an element, and is referred to as the atomic number (represented by the symbol Z).' },
  neutre: { v: null, src: 'wikipedia-en-atom.txt', cite: 'If the numbers of protons and electrons are equal, as they normally are, then the atom is electrically neutral as a whole.' },
  ion: { v: null, src: 'wikipedia-en-atom.txt', cite: 'A charged atom is called an ion.' },
  ionNegatif: { v: null, src: 'wikipedia-en-atom.txt', cite: 'If an atom has more electrons than protons, then it has an overall negative charge and is called a negative ion (or anion).' },
  ionPositif: { v: null, src: 'wikipedia-en-atom.txt', cite: 'Conversely, if it has more protons than electrons, it has a positive charge and is called a positive ion (or cation).' },
  faraday: { v: 1834, src: 'wikipedia-en-ion.txt', cite: 'This term was introduced (after a suggestion by the English polymath William Whewell) by English physicist and chemist Michael Faraday in 1834' },
  isotopes: { v: null, src: 'wikipedia-en-isotope.txt', cite: 'They have the same atomic number (number of protons in their nuclei) and position in the periodic table (and hence belong to the same chemical element), but different nucleon numbers (mass numbers) due to different numbers of neutrons in their nuclei.' },
  carbones: { v: [12, 13, 14], src: 'wikipedia-en-isotope.txt', cite: 'For example, carbon-12, carbon-13, and carbon-14 are three isotopes of the element carbon with atomic mass numbers 12, 13, and 14, respectively.' },
  // ---- Les couches ----
  bohr1913: { v: 1913, src: 'wikipedia-en-electron-shell.txt', cite: 'In 1913, Niels Bohr proposed a model of the atom, giving the arrangement of electrons in their sequential orbits.' },
  couches: { v: [2, 8, 18], src: 'wikipedia-en-electron-shell.txt', cite: 'the first shell can hold up to two electrons, the second shell can hold up to eight electrons, the third shell can hold up to 18' },
  couchesTard: { v: [11, 29, 19], src: 'wikipedia-en-electron-shell.txt', cite: 'However, the M shell starts filling at sodium (element 11) but does not finish filling till copper (element 29), and the N shell is even slower: it starts filling at potassium (element 19)' },
  dehors: { v: null, src: 'wikipedia-en-valence-electron.txt', cite: 'valence electrons are electrons in the outermost shell of an atom, and they can participate in the formation of a chemical bond if the outermost shell is not closed.' },
  alcalins: { v: null, src: 'wikipedia-en-valence-electron.txt', cite: 'The most reactive kind of metallic element is an alkali metal of group 1 (e.g., sodium or potassium). This is because such an atom has only a single valence electron.' },
  regleDuPouce: { v: null, src: 'wikipedia-en-octet-rule.txt', cite: 'The octet rule is a rule of thumb in chemistry' },
  octet: { v: 8, src: 'wikipedia-en-octet-rule.txt', cite: 'describes the strong tendency for main-group elements to bond in such a way that each atom has eight electrons (an "octet") in its valence shell, giving it the same electronic configuration as a noble gas atom.' },
  duet: { v: 2, src: 'wikipedia-en-octet-rule.txt', cite: 'The duet rule or duplet rule of the first shell applies to H, He and Li—the noble gas helium has two electrons in its outer shell, which is very stable.' },
  gazNobles: { v: null, src: 'wikipedia-en-octet-rule.txt', cite: 'Lewis saw that noble gases did not have the tendency of taking part in chemical reactions under ordinary conditions.' },
  // ---- Se tenir la main ----
  partage: { v: null, src: 'wikipedia-en-covalent-bond.txt', cite: 'A covalent bond is a chemical bond that involves the sharing of electrons to form electron pairs between atoms.' },
  coucheComplete: { v: null, src: 'wikipedia-en-covalent-bond.txt', cite: 'For many molecules, the sharing of electrons allows each atom to attain the equivalent of a full valence shell, corresponding to a stable electronic configuration.' },
  lewis1916: { v: 1916, src: 'wikipedia-en-covalent-bond.txt', cite: 'Lewis, who in 1916 described the sharing of electron pairs between atoms' },
  points: { v: null, src: 'wikipedia-en-covalent-bond.txt', cite: 'He introduced the Lewis notation or electron dot notation or Lewis dot structure, in which valence electrons (those in the outer shell) are represented as dots around the atomic symbols.' },
  doubles: { v: null, src: 'wikipedia-en-covalent-bond.txt', cite: 'Multiple pairs represent multiple bonds, such as double bonds and triple bonds.' },
  transfert: { v: null, src: 'wikipedia-en-atom.txt', cite: 'a transfer of a single electron between atoms is a useful approximation for bonds that form between atoms with one-electron more than a filled shell, and others that are one-electron short of a full shell, such as occurs in the compound sodium chloride and other chemical ionic salts.' },
  // ---- Les molécules du jeu ----
  goutteEau: { v: 2, src: 'wikipedia-en-atom.txt', cite: 'A single drop of water contains about 2 sextillion (2×1021) atoms of oxygen, and twice the number of hydrogen atoms.' },
  methane: { v: 4, src: 'wikipedia-en-methane.txt', cite: 'Methane (US:  METH-ayn, UK:  MEE-thayn) is a chemical compound that has the chemical formula CH4 (one carbon atom bonded to four hydrogen atoms). It is a group-14 hydride, the simplest alkane, and the main constituent of natural gas.' },
  methaneMaison: { v: null, src: 'wikipedia-en-methane.txt', cite: 'The familiar smell of natural gas as used in homes is achieved by the addition of an odorant' },
  methaneQuatre: { v: [4, 8], src: 'wikipedia-en-covalent-bond.txt', cite: 'In the diagram of methane shown here, the carbon atom has a valence of four and is, therefore, surrounded by eight electrons (the octet rule), four from the carbon itself and four from the hydrogens bonded to it.' },
  co2Boissons: { v: null, src: 'wikipedia-en-carbon-dioxide.txt', cite: 'Carbon dioxide is used to produce carbonated soft drinks and soda water.' },
  ammoniacOdeur: { v: null, src: 'wikipedia-en-ammonia.txt', cite: 'Ammonia is a colourless gas with a characteristically pungent smell.' },
  air: { v: [78.08, 20.95], src: 'wikipedia-en-atmosphere-of-earth.txt', cite: 'dry air contains 78.08% nitrogen, 20.95% oxygen' },
  gazCovalents: { v: null, src: 'wikipedia-en-covalent-bond.txt', cite: 'Such covalent substances are usually gases, for example, HCl, SO2, CO2, and CH4.' },
  selCuisine: { v: null, src: 'wikipedia-en-ion.txt', cite: 'Being oppositely charged, these cations and anions form ionic bonds and combine to form sodium chloride, NaCl, more commonly known as table salt.' },
  naDonne: { v: null, src: 'wikipedia-en-octet-rule.txt', cite: 'Sodium is observed to transfer one electron to chlorine during the formation of sodium chloride' },
  // ---- Un modèle ----
  nuage: { v: null, src: 'wikipedia-en-atom.txt', cite: 'This behavior is defined by an atomic orbital, a mathematical function that characterises the probability that an electron appears to be at a particular location when its position is measured.' },
};

for (const f of Object.values(F)) f.url = REVISIONS[f.src];

/** Les valeurs utilisées dans les calculs et les dessins (en mètres) */
export const V = {
  atome: F.taille.v * 1e-12,              // 100 picomètres
  sableMin: F.sable.v[0] * 1e-3, sableMax: F.sable.v[1] * 1e-3,
  cheveuMin: F.cheveu.v[0] * 1e-3, cheveuMax: F.cheveu.v[1] * 1e-3,
  bacterieMin: F.bacterie.v[0] * 1e-6, bacterieMax: F.bacterie.v[1] * 1e-6,
  adnMin: F.adn.v[0] * 1e-9, adnMax: F.adn.v[1] * 1e-9,
  noyauFoisMin: F.noyauPetit.v[0], noyauFoisMax: F.noyauPetit.v[1],
  masseProton: F.masseProton.v,
};

/** Un texte mis dans un attribut HTML (les citations du tableau des noyaux contiennent des < >) */
export const attribut = (x) => x.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Petit lien « source » à mettre après une phrase : [source] */
export function src(cle, texte = 'source') {
  const f = F[cle];
  return `<a class="source-sci" href="${f.url}" target="_blank" rel="noopener" title="${attribut(f.cite)}">[${texte}]</a>`;
}
