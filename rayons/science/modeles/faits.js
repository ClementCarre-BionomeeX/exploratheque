// SPDX-License-Identifier: LGPL-3.0-or-later
// Les faits sourcés de la planche « Mesurer et modéliser ».
// Chaque fait : v (la valeur, ou plusieurs, ou null), cite (la phrase exacte, présente dans le fichier brut), src (fichier de donnees/brut/).
// tests/science-modeles-check.mjs vérifie que chaque citation est dans son fichier et chaque valeur dans sa citation.
// adresse de la révision téléchargée de chaque fichier brut (2e ligne de son en-tête ; vérifié par le test)
export const REVISIONS = {
  'wikipedia-en-all-models-are-wrong.txt': 'https://en.wikipedia.org/w/index.php?oldid=1387594851',
  'wikipedia-en-atomic-orbital.txt': 'https://en.wikipedia.org/w/index.php?oldid=1389666450',
  'wikipedia-en-atomic-theory.txt': 'https://en.wikipedia.org/w/index.php?oldid=1384877641',
  'wikipedia-en-balmer-series.txt': 'https://en.wikipedia.org/w/index.php?oldid=1341026519',
  'wikipedia-en-base-rate-fallacy.txt': 'https://en.wikipedia.org/w/index.php?oldid=1389274478',
  'wikipedia-en-bohr-model.txt': 'https://en.wikipedia.org/w/index.php?oldid=1388794711',
  'wikipedia-en-earth.txt': 'https://en.wikipedia.org/w/index.php?oldid=1390103546',
  'wikipedia-en-fully-automatic-time.txt': 'https://en.wikipedia.org/w/index.php?oldid=1389378481',
  'wikipedia-en-galileos-leaning-tower-of-pisa-experiment.txt': 'https://en.wikipedia.org/w/index.php?oldid=1390502331',
  'wikipedia-en-john-dalton.txt': 'https://en.wikipedia.org/w/index.php?oldid=1383861554',
  'wikipedia-en-law-of-large-numbers.txt': 'https://en.wikipedia.org/w/index.php?oldid=1381282046',
  'wikipedia-en-logistic-function.txt': 'https://en.wikipedia.org/w/index.php?oldid=1385413298',
  'wikipedia-en-map-territory-relation.txt': 'https://en.wikipedia.org/w/index.php?oldid=1386950688',
  'wikipedia-en-mental-chronometry.txt': 'https://en.wikipedia.org/w/index.php?oldid=1384664687',
  'wikipedia-en-naismiths-rule.txt': 'https://en.wikipedia.org/w/index.php?oldid=1388495099',
  'wikipedia-en-overfitting.txt': 'https://en.wikipedia.org/w/index.php?oldid=1390338012',
  'wikipedia-en-pendulum-extrait.txt': 'https://en.wikipedia.org/w/index.php?oldid=1390221798',
  'wikipedia-en-pendulum.txt': 'https://en.wikipedia.org/w/index.php?oldid=1390221798',
  'wikipedia-en-plum-pudding-model.txt': 'https://en.wikipedia.org/w/index.php?oldid=1389746937',
  'wikipedia-en-regression-toward-the-mean.txt': 'https://en.wikipedia.org/w/index.php?oldid=1368360447',
  'wikipedia-en-rutherford-model.txt': 'https://en.wikipedia.org/w/index.php?oldid=1388308264',
  'wikipedia-en-rutherford-scattering-experiments.txt': 'https://en.wikipedia.org/w/index.php?oldid=1387631348',
  'wikipedia-en-significant-figures.txt': 'https://en.wikipedia.org/w/index.php?oldid=1388998515',
  'wikipedia-en-standard-gravity.txt': 'https://en.wikipedia.org/w/index.php?oldid=1381605911',
  'wikipedia-fr-temps-de-reaction.txt': 'https://fr.wikipedia.org/w/index.php?oldid=237155674',
};

export const F = {
  // ---- Mesurer ----
  reaction: { v: 200, src: 'wikipedia-en-mental-chronometry.txt', cite: 'Human response times on simple reaction time tasks are usually on the order of 200 ms.' },
  reactionMin: { v: [100, 200], src: 'wikipedia-en-mental-chronometry.txt', cite: 'Many researchers consider the lower limit of a valid response time trial to be somewhere between 100 and 200 ms' },
  reactionPenche: { v: null, src: 'wikipedia-en-mental-chronometry.txt', cite: 'Reaction times trials of any given individual are always distributed non-symmetrically and skewed to the right' },
  bessel: { v: 1820, src: 'wikipedia-en-mental-chronometry.txt', cite: 'In 1820, German astronomer Friedrich Bessel applied himself to the problem of accuracy in recording stellar transits' },
  besselEcarts: { v: null, src: 'wikipedia-en-mental-chronometry.txt', cite: 'Bessel noticed timing discrepancies under this method between records of multiple astronomers' },
  chronoMain: { v: 0.24, src: 'wikipedia-en-fully-automatic-time.txt', cite: 'Many track and field statisticians use a conversion factor estimate of 0.24 seconds added to any hand-timed mark in the 100 m or 200 m event' },
  chronoDixieme: { v: null, src: 'wikipedia-en-fully-automatic-time.txt', cite: 'By rule, they are only accurate to a tenth (.1) of a second' },
  // ---- Modèles ----
  box: { v: 1976, src: 'wikipedia-en-all-models-are-wrong.txt', cite: 'The phrase "all models are wrong" was attributed to George Box who used the phrase in a 1976 paper' },
  boxLivre: { v: 1987, src: 'wikipedia-en-all-models-are-wrong.txt', cite: 'The longer form appears on in a 1987 book by Box and Norman Draper' },
  boxLong: { v: null, src: 'wikipedia-en-all-models-are-wrong.txt', cite: 'Essentially, all models are wrong, but some are useful.' },
  g: { v: 9.80665, src: 'wikipedia-en-standard-gravity.txt', cite: 'It is a constant defined by ISO standard 80000 as 9.80665 m/s2' },
  penduleGalilee: { v: null, src: 'wikipedia-en-pendulum.txt', cite: 'He also found that the period is independent of the mass of the bob, and proportional to the square root of the length of the pendulum.' },
  penduleGalileeAn: { v: 1602, src: 'wikipedia-en-pendulum.txt', cite: 'Italian scientist Galileo Galilei was the first to study the properties of pendulums, beginning around 1602.' },
  penduleFormule: { v: 2, src: 'wikipedia-en-pendulum-extrait.txt', cite: 'T \\approx 2\\pi \\sqrt\\frac{L}{g}' },
  penduleAmplitude: { v: [23, 1], src: 'wikipedia-en-pendulum.txt', cite: 'at an amplitude of θ0 = 0.4 radians (23°) it is 1% larger' },
  huygens: { v: 1656, src: 'wikipedia-en-pendulum.txt', cite: 'In 1656 the Dutch scientist Christiaan Huygens built the first pendulum clock.' },
  surapprentissage: { v: null, src: 'wikipedia-en-overfitting.txt', cite: 'overfitting occurs when a model begins to "memorize" training data rather than "learning" to generalize from a trend' },
  verhulst: { v: 1838, src: 'wikipedia-en-logistic-function.txt', cite: 'A typical application of the logistic equation is a common model of population growth (see also population dynamics), originally due to Pierre-François Verhulst in 1838' },
  carroll: { v: 1893, src: 'wikipedia-en-map-territory-relation.txt', cite: 'Lewis Carroll, in Sylvie and Bruno Concluded (1893), describes a fictional map with a scale of "a mile to the mile", which proves impractical.' },
  korzybski: { v: 1931, src: 'wikipedia-en-map-territory-relation.txt', cite: 'The phrase "a map is not the territory" was first introduced by Alfred Korzybski in his 1931 paper' },
  naismith: { v: [5, 600], src: 'wikipedia-en-naismiths-rule.txt', cite: 'Allow one hour for every 3 miles (5 km) forward, plus an additional hour for every 2,000 feet (600 m) of ascent.' },
  naismithAn: { v: 1892, src: 'wikipedia-en-naismiths-rule.txt', cite: 'This rule of thumb was devised by William W. Naismith, a Scottish mountaineer, in 1892' },
  // ---- Les modèles de l'atome ----
  daltonAn: { v: 1808, src: 'wikipedia-en-atomic-theory.txt', cite: "Dalton's own version appeared in 1808 under the title A New System of Chemical Philosophy" },
  daltonIndivisible: { v: null, src: 'wikipedia-en-atomic-theory.txt', cite: 'The basic units were indivisible as far as he could tell, so he concluded he had discovered the atoms' },
  atomosGrec: { v: null, src: 'wikipedia-en-atomic-theory.txt', cite: 'The word "atom" comes from the Greek word "atomos", meaning "indivisible".' },
  thomsonElectron: { v: null, src: 'wikipedia-en-atomic-theory.txt', cite: 'J. J. Thomson discovered the electron through his work on cathode rays' },
  thomsonModele: { v: 1904, src: 'wikipedia-en-atomic-theory.txt', cite: 'In 1904, Thomson published a paper describing a new model of the atom.' },
  thomsonPudding: { v: null, src: 'wikipedia-en-atomic-theory.txt', cite: 'Neither Thomson nor his colleagues ever used this analogy.' },
  geiger1909: { v: [1909, 90], src: 'wikipedia-en-rutherford-scattering-experiments.txt', cite: 'In a 1909 experiment, Geiger and Marsden discovered that the metal foils could scatter some alpha particles in all directions, sometimes more than 90°.' },
  geigerNoir: { v: null, src: 'wikipedia-en-rutherford-scattering-experiments.txt', cite: 'Geiger worked in a darkened lab for hours on end, counting these tiny scintillations using a microscope.' },
  thomsonPrevoit: { v: null, src: 'wikipedia-en-rutherford-scattering-experiments.txt', cite: "According to Thomson's model, all the alpha particles should have gone straight through." },
  noyau: { v: 10000, src: 'wikipedia-en-rutherford-scattering-experiments.txt', cite: 'a tiny nucleus at least 10,000 times smaller than the atom as a whole' },
  rutherford1911: { v: 1911, src: 'wikipedia-en-rutherford-scattering-experiments.txt', cite: 'The physical phenomenon was explained by Rutherford in a classic 1911 paper' },
  rutherfordIncroyable: { v: null, src: 'wikipedia-en-rutherford-scattering-experiments.txt', cite: 'It was quite the most incredible event that has ever happened to me in my life.' },
  larmor: { v: null, src: 'wikipedia-en-atomic-theory.txt', cite: 'Since electrons forced to remain in orbit are continuously accelerating, they would be mechanically unstable.' },
  bohr1913: { v: 1913, src: 'wikipedia-en-bohr-model.txt', cite: 'In 1913 Niels Bohr published three related papers' },
  bohrSpectre: { v: null, src: 'wikipedia-en-bohr-model.txt', cite: "The model's key success lies in explaining the Rydberg formula for hydrogen's spectral emission lines." },
  bohrBarreaux: { v: null, src: 'wikipedia-en-bohr-model.txt', cite: 'the electron cannot have any other orbit in between the discrete ones' },
  bohrHelium: { v: null, src: 'wikipedia-en-bohr-model.txt', cite: 'It does not work for (neutral) helium.' },
  bohrEnseigne: { v: null, src: 'wikipedia-en-bohr-model.txt', cite: 'the Bohr model is still commonly taught to introduce students to quantum mechanics' },
  balmerRaies: { v: [410, 434, 486, 656], src: 'wikipedia-en-balmer-series.txt', cite: 'The visible spectrum of light from hydrogen displays four wavelengths, 410 nm, 434 nm, 486 nm, and 656 nm' },
  balmerB: { v: 364.50682, src: 'wikipedia-en-balmer-series.txt', cite: 'B is a constant with the value of 3.6450682×10−7 m or 364.50682 nm.' },
  balmer1885: { v: 1885, src: 'wikipedia-en-balmer-series.txt', cite: 'The Balmer series is calculated using the Balmer formula, an empirical equation discovered by Johann Balmer in 1885.' },
  schrodinger: { v: 1926, src: 'wikipedia-en-atomic-orbital.txt', cite: 'for a short time before the full 1926 Schrödinger equation treatment of hydrogen-like atoms' },
  nuage: { v: null, src: 'wikipedia-en-atomic-theory.txt', cite: "Schrödinger's wave model for hydrogen replaced Bohr's circular orbits with atomic orbitals giving only the probability of finding an electron at positions around the nucleus." },
  schrodingerMieux: { v: null, src: 'wikipedia-en-atomic-theory.txt', cite: "This approach predicted many of the spectral phenomena that Bohr's model failed to explain, but it was difficult to visualize" },
  // ---- Intuitions ----
  pise: { v: null, src: 'wikipedia-en-galileos-leaning-tower-of-pisa-experiment.txt', cite: 'most historians consider it to have been a thought experiment rather than a physical test' },
  viviani: { v: [1654, 1717], src: 'wikipedia-en-galileos-leaning-tower-of-pisa-experiment.txt', cite: "according to a biography by Galileo's pupil Vincenzo Viviani, composed in 1654 and published in 1717" },
  benedetti: { v: 1564, src: 'wikipedia-en-galileos-leaning-tower-of-pisa-experiment.txt', cite: 'mathematician Giambattista Benedetti questioned why two balls, one made of iron and one of wood, would fall at the same speed. All of this preceded the 1564 birth of Galileo Galilei.' },
  stevin: { v: [10, 30], src: 'wikipedia-en-galileos-leaning-tower-of-pisa-experiment.txt', cite: 'two balls of lead, the one ten times bigger and heavier than the other, and let them drop together from 30 feet high' },
  salviati: { v: [8, 4], src: 'wikipedia-en-galileos-leaning-tower-of-pisa-experiment.txt', cite: 'if a large stone moves with a speed of, say, eight while a smaller moves with a speed of four, then when they are united, the system will move with a speed less than eight' },
  apollo15: { v: [15, 1971], src: 'wikipedia-en-galileos-leaning-tower-of-pisa-experiment.txt', cite: 'Astronaut David Scott performed a version of the experiment on the Moon during the Apollo 15 mission in 1971, dropping a feather and a hammer from his hands.' },
  terre: { v: 40000, src: 'wikipedia-en-earth.txt', cite: 'Earth is rounded into an ellipsoid with a circumference of about 40,000 km' },
  galton: { v: null, src: 'wikipedia-en-regression-toward-the-mean.txt', cite: 'The concept of regression comes from genetics and was popularized by Sir Francis Galton during the late 19th century' },
  deuxiemeSaison: { v: null, src: 'wikipedia-en-regression-toward-the-mean.txt', cite: 'Baseball players who hit well in their rookie season are likely to do worse their second' },
  tauxDeBase: { v: null, src: 'wikipedia-en-base-rate-fallacy.txt', cite: 'people tend to ignore the base rate (e.g., general prevalence) in favor of the  information pertaining only to a specific case' },
};

for (const f of Object.values(F)) f.url = REVISIONS[f.src];

/** Les valeurs, pour les calculs */
export const V = {
  g: F.g.v,
  reaction: F.reaction.v / 1000, // s
  chronoMain: F.chronoMain.v,
  naismithKm: F.naismith.v[0],
  naismithMontee: F.naismith.v[1],
  terreKm: F.terre.v,
  balmerB: F.balmerB.v,
};

/** Petit lien « source » à mettre après une phrase : [source] */
export function src(cle, texte = 'source') {
  const f = F[cle];
  return `<a class="source-sci" href="${f.url}" target="_blank" rel="noopener" title="${f.cite.replace(/"/g, '&quot;')}">[${texte}]</a>`;
}
