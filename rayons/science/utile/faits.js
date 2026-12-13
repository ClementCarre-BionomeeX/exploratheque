// SPDX-License-Identifier: LGPL-3.0-or-later
// Les faits sourcés du livre « Vrai ou utile ? » (planche « Mesurer et modéliser »).
// Chaque fait : v (la valeur, ou plusieurs, ou null), cite (la phrase exacte, présente dans le fichier brut), src (fichier de donnees/brut/).
// tests/science-vrai-utile-check.mjs vérifie que chaque citation est dans son fichier, chaque valeur dans sa citation,
// et que l'adresse est la révision téléchargée.
// Le livre réutilise aussi des faits de ../modeles/faits.js (George Box, Bohr, règle de Naismith).
export const REVISIONS = {
  'wikipedia-en-classical-mechanics.txt': 'https://en.wikipedia.org/w/index.php?oldid=1382006987',
  'wikipedia-en-cruise-aeronautics.txt': 'https://en.wikipedia.org/w/index.php?oldid=1358544840',
  'wikipedia-en-error-analysis-for-the-global-positioning-system.txt': 'https://en.wikipedia.org/w/index.php?oldid=1377400056',
  'wikipedia-en-escape-velocity.txt': 'https://en.wikipedia.org/w/index.php?oldid=1390997521',
  'wikipedia-en-figure-of-the-earth.txt': 'https://en.wikipedia.org/w/index.php?oldid=1390392819',
  'wikipedia-en-flame-test.txt': 'https://en.wikipedia.org/w/index.php?oldid=1385097951',
  'wikipedia-en-global-positioning-system.txt': 'https://en.wikipedia.org/w/index.php?oldid=1391184475',
  'wikipedia-en-horizon.txt': 'https://en.wikipedia.org/w/index.php?oldid=1387966832',
  'wikipedia-en-international-space-station.txt': 'https://en.wikipedia.org/w/index.php?oldid=1389724444',
  'wikipedia-en-large-hadron-collider.txt': 'https://en.wikipedia.org/w/index.php?oldid=1390276506',
  'wikipedia-en-parker-solar-probe.txt': 'https://en.wikipedia.org/w/index.php?oldid=1389748616',
  'wikipedia-en-speed-of-light.txt': 'https://en.wikipedia.org/w/index.php?oldid=1389663362',
  'wikipedia-en-time-dilation.txt': 'https://en.wikipedia.org/w/index.php?oldid=1382761380',
  'wikipedia-en-world-geodetic-system.txt': 'https://en.wikipedia.org/w/index.php?oldid=1390432560',
  'wikipedia-fr-mecanique-newtonienne.txt': 'https://fr.wikipedia.org/w/index.php?oldid=240525460',
  'wikipedia-fr-test-de-flamme.txt': 'https://fr.wikipedia.org/w/index.php?oldid=238233745',
};

export const F = {
  // ---- Les trois Terres ----
  terrePlate: { v: null, src: 'wikipedia-en-figure-of-the-earth.txt', cite: "For surveys of small areas, a planar (flat) model of Earth's surface suffices because the local topography overwhelms the curvature." },
  terreVille: { v: null, src: 'wikipedia-en-figure-of-the-earth.txt', cite: 'A survey of a city, for example, might be conducted this way.' },
  rayonMoyen: { v: 6371, src: 'wikipedia-en-figure-of-the-earth.txt', cite: 'Several different ways of modeling Earth as a sphere each yield a mean radius of 6,371 km' },
  rayons21: { v: 21, src: 'wikipedia-en-figure-of-the-earth.txt', cite: 'The difference 21 km (13 mi) correspond to the polar radius being approximately 0.3% shorter than the equatorial radius.' },
  poire: { v: 45, src: 'wikipedia-en-figure-of-the-earth.txt', cite: 'Desmond King-Hele refined the estimate to a 45 m (148 ft) difference between north and south polar radii' },
  wgs84Gps: { v: 84, src: 'wikipedia-en-world-geodetic-system.txt', cite: 'The new world geodetic system was called WGS 84. It is the reference system used by the Global Positioning System.' },
  wgs84a: { v: [84, 6378137, 298.257223563], src: 'wikipedia-en-world-geodetic-system.txt', cite: 'The WGS 84 ellipsoid is an oblate spheroid with equatorial radius a = 6378137 m at the equator and flattening f = 1⁄298.257223563.' },
  wgs84b: { v: 6356752.3142, src: 'wikipedia-en-world-geodetic-system.txt', cite: 'the polar semi-minor axis b, which equals a × (1 − f) = 6356752.3142 m' },
  GM: { v: 3.986004418, src: 'wikipedia-en-world-geodetic-system.txt', cite: 'GM = 3.986004418×1014 m3/s2' },
  horizonSphere: { v: null, src: 'wikipedia-en-horizon.txt', cite: 'The geometric horizon assumes a spherical earth.' },
  horizonBateau: { v: [10, 20], src: 'wikipedia-en-horizon.txt', cite: "Suppose an observer's eye is 10 metres above sea level, and he is watching a ship that is 20 km away." },
  horizonSix: { v: null, src: 'wikipedia-en-horizon.txt', cite: 'which comes to almost exactly six metres' },
  horizonCache: { v: null, src: 'wikipedia-en-horizon.txt', cite: 'The part of the ship that is below this height is hidden from him by the curvature of the Earth.' },
  horizonAir: { v: null, src: 'wikipedia-en-horizon.txt', cite: 'Refraction can make distant objects seem higher or, less often, lower than they actually are.' },
  // ---- Newton et la relativité ----
  newtonFr: { v: null, src: 'wikipedia-fr-mecanique-newtonienne.txt', cite: 'La mécanique classique ou mécanique newtonienne est une théorie physique qui décrit le mouvement des objets macroscopiques lorsque leur vitesse est faible par rapport à celle de la lumière.' },
  newtonSimple: { v: null, src: 'wikipedia-fr-mecanique-newtonienne.txt', cite: 'Dans ce domaine, tout en étant plus simple, elle fournit des résultats très voisins de ceux de la relativité restreinte, adaptée quant à elle à tous les domaines de vitesse.' },
  newtonCasParticulier: { v: null, src: 'wikipedia-fr-mecanique-newtonienne.txt', cite: "Toutefois, il s'avère que cette dernière constitue un cas particulier de la théorie de la relativité dès lors que l'on considère des vitesses relativement faibles." },
  newtonForce: { v: null, src: 'wikipedia-fr-mecanique-newtonienne.txt', cite: "la prise de conscience que c'est l'accélération qui est proportionnelle à la force" },
  newtonEn: { v: null, src: 'wikipedia-en-classical-mechanics.txt', cite: 'Classical mechanics provides accurate results when studying objects that are not extremely massive and have speeds not approaching the speed of light.' },
  newtonEnRelat: { v: null, src: 'wikipedia-en-classical-mechanics.txt', cite: 'To describe velocities approaching the speed of light, special relativity is needed.' },
  horlogeLente: { v: null, src: 'wikipedia-en-time-dilation.txt', cite: 'This moving clock will be running (that is ticking) more slowly' },
  gammaFormule: { v: null, src: 'wikipedia-en-time-dilation.txt', cite: 'The Lorentz factor gamma (γ) is defined as' },
  einstein: { v: 1905, src: 'wikipedia-en-time-dilation.txt', cite: "Einstein's original 1905 formulation of special relativity" },
  hafele: { v: 1971, src: 'wikipedia-en-time-dilation.txt', cite: 'Hafele and Keating, in 1971, flew caesium atomic clocks east and west around the Earth in commercial airliners' },
  c: { v: 299792458, src: 'wikipedia-en-speed-of-light.txt', cite: 'exactly equal to 299792458 m⋅s−1' },
  // ---- Les vitesses de la règle des vitesses ----
  avion: { v: [0.85, 900], src: 'wikipedia-en-cruise-aeronautics.txt', cite: 'modern widebodies like the Airbus A350 and Boeing 787 cruise at Mach 0.85 (490 kn; 900 km/h)' },
  iss: { v: 28200, src: 'wikipedia-en-international-space-station.txt', cite: 'Its orbit takes it at 28,200 km/h (17,500 mph), roughly every 93 minutes around Earth' },
  liberation: { v: 40270, src: 'wikipedia-en-escape-velocity.txt', cite: 'the escape velocity from Earth is 11.186 km/s (40,270 km/h; 25,020 mph; 36,700 ft/s)' },
  parker: { v: 690000, src: 'wikipedia-en-parker-solar-probe.txt', cite: 'At its closest approach in 2024, its speed relative to the Sun was 690,000 km/h' },
  lhc: { v: [6930, 0.999999990], src: 'wikipedia-en-large-hadron-collider.txt', cite: 'At this energy, the protons have a Lorentz factor of about 6,930 and move at about 0.999999990 c' },
  // ---- Le GPS ----
  gpsRayon: { v: [20200, 26600], src: 'wikipedia-en-global-positioning-system.txt', cite: 'Orbiting at an altitude of approximately 20,200 km (12,600 mi); orbital radius of approximately 26,600 km' },
  gps38: { v: 38, src: 'wikipedia-en-global-positioning-system.txt', cite: 'Special and general relativity predicted that the clocks on GPS satellites, as observed by those on Earth, run 38 microseconds faster per day than those on the Earth.' },
  gpsCorrige: { v: null, src: 'wikipedia-en-global-positioning-system.txt', cite: 'The design of GPS corrects for this difference.' },
  gpsVitesse: { v: 7.2, src: 'wikipedia-en-error-analysis-for-the-global-positioning-system.txt', cite: 'The result is an error of about -7.2 μs/day in the satellite.' },
  gpsHauteur: { v: 45.8, src: 'wikipedia-en-error-analysis-for-the-global-positioning-system.txt', cite: 'causing the clocks at the altitude of the satellite to be faster by a factor of 5×10−10, or about +45.8 μs/day' },
  gpsTotal: { v: 38.6, src: 'wikipedia-en-error-analysis-for-the-global-positioning-system.txt', cite: 'Combined, these sources of time dilation cause the clocks on the satellites to gain 38.6 microseconds per day relative to the clocks on the ground.' },
  gpsAvantLancement: { v: null, src: 'wikipedia-en-error-analysis-for-the-global-positioning-system.txt', cite: 'the frequency standard on board each satellite is given a rate offset prior to launch' },
  gpsKm: { v: 11.4, src: 'wikipedia-en-error-analysis-for-the-global-positioning-system.txt', cite: 'Without correction, errors of roughly 11.4 km/day would accumulate in the position.' },
  // ---- Les couleurs des flammes (lien avec Bohr) ----
  flammeFr: { v: null, src: 'wikipedia-fr-test-de-flamme.txt', cite: "La couleur de la flamme est liée à la désexcitation des électrons, excités thermiquement, sous forme de radiation dont la longueur d'onde dépend en partie des « sauts » d'électrons possibles" },
  flammeElement: { v: null, src: 'wikipedia-en-flame-test.txt', cite: 'The energy of the excited state(s) and associated emitted photon is characteristic of the element.' },
};

for (const f of Object.values(F)) f.url = REVISIONS[f.src];

/** Les valeurs, pour les calculs (unités du Système international sauf mention) */
export const V = {
  c: F.c.v,                                   // m/s
  R: F.rayonMoyen.v * 1000,                   // m : la Terre en boule
  a: F.wgs84a.v[1],                           // m : rayon à l'équateur (Terre aplatie)
  b: F.wgs84b.v,                              // m : rayon aux pôles
  GM: F.GM.v * 1e14,                          // m³/s²
  rGps: F.gpsRayon.v[1] * 1000,               // m : rayon de l'orbite des satellites GPS
  avionKmh: F.avion.v[1], issKmh: F.iss.v, fuseeKmh: F.liberation.v, parkerKmh: F.parker.v,
  lhcGamma: F.lhc.v[0],
};

/** Petit lien « source » à mettre après une phrase : [source] */
export function src(cle, texte = 'source') {
  const f = F[cle];
  return `<a class="source-sci" href="${f.url}" target="_blank" rel="noopener" title="${f.cite.replace(/"/g, '&quot;')}">[${texte}]</a>`;
}
