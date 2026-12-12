// SPDX-License-Identifier: LGPL-3.0-or-later
// Les faits sourcés du livre « La forme des dés ».
// Chaque fait : v (la valeur, ou plusieurs, ou null), cite (la phrase exacte, présente dans le fichier brut), src (fichier de donnees/brut/).
// tests/probas-formes-check.mjs vérifie que chaque citation est dans son fichier, chaque valeur dans sa citation,
// et que l'adresse est la révision téléchargée.
export const REVISIONS = {
  'wikipedia-en-bipyramid.txt': 'https://en.wikipedia.org/w/index.php?oldid=1367553549',
  'wikipedia-en-dice.txt': 'https://en.wikipedia.org/w/index.php?oldid=1390922642',
  'wikipedia-en-euler-characteristic.txt': 'https://en.wikipedia.org/w/index.php?oldid=1368656473',
  'wikipedia-en-isohedral-figure.txt': 'https://en.wikipedia.org/w/index.php?oldid=1390792565',
  'wikipedia-en-platonic-solid.txt': 'https://en.wikipedia.org/w/index.php?oldid=1388340272',
  'wikipedia-en-prism-geometry.txt': 'https://en.wikipedia.org/w/index.php?oldid=1389041079',
  'wikipedia-en-rhombic-triacontahedron.txt': 'https://en.wikipedia.org/w/index.php?oldid=1383869267',
  'wikipedia-en-trapezohedron.txt': 'https://en.wikipedia.org/w/index.php?oldid=1383989010',
  'wikipedia-fr-bipyramide.txt': 'https://fr.wikipedia.org/w/index.php?oldid=215250481',
  'wikipedia-fr-de.txt': 'https://fr.wikipedia.org/w/index.php?oldid=240004511',
  'wikipedia-fr-solide-de-platon.txt': 'https://fr.wikipedia.org/w/index.php?oldid=239222941',
  'wikipedia-fr-trapezoedre.txt': 'https://fr.wikipedia.org/w/index.php?oldid=241033302',
  'wikipedia-fr-triacontaedre-rhombique.txt': 'https://fr.wikipedia.org/w/index.php?oldid=234520513',
};

const FAITS = {
  // ---- Les solides de Platon ----
  cinqSolides: { v: [4, 6, 8, 12, 20], src: 'wikipedia-fr-solide-de-platon.txt', cite: 'En référence au nombre de faces (4, 6, 8, 12 et 20) qui les composent, ils sont nommés couramment tétraèdre (régulier), hexaèdre (régulier) ou cube, octaèdre (régulier), dodécaèdre (régulier) et icosaèdre (régulier)' },
  seulementCinq: { v: null, src: 'wikipedia-en-platonic-solid.txt', cite: 'There are only five such polyhedra: the regular tetrahedron (four triangular faces), the cube (six square faces), the regular octahedron (eight triangular faces), the regular dodecahedron (twelve pentagonal faces), and the regular icosahedron (twenty triangular faces).' },
  regulier: { v: null, src: 'wikipedia-en-platonic-solid.txt', cite: 'the faces are congruent (identical in shape and size) regular polygons (all angles congruent and all edges congruent), and the same number of faces meet at each vertex' },
  moins360: { v: 360, src: 'wikipedia-fr-solide-de-platon.txt', cite: 'À chaque sommet du solide, le total des angles entre les côtés adjacents relatifs aux faces adjacentes, doit être strictement inférieur à 360° (sinon, le solide ne peut pas être convexe).' },
  troisFaces: { v: null, src: 'wikipedia-fr-solide-de-platon.txt', cite: 'Chaque sommet du solide doit coïncider avec un sommet sur au moins trois faces, sinon ce n\'est qu\'un point de côté et non un sommet.' },
  triangles: { v: [60, 3, 4, 5], src: 'wikipedia-fr-solide-de-platon.txt', cite: 'chaque sommet d\'un triangle régulier a un angle de 60°, donc une forme doit avoir 3, 4 ou 5 triangles se rencontrant à un sommet' },
  carres: { v: 90, src: 'wikipedia-fr-solide-de-platon.txt', cite: 'chaque sommet d\'un carré a un angle de 90°, donc il existe seulement un arrangement possible avec trois faces à un sommet, le cube' },
  pentagones: { v: 108, src: 'wikipedia-fr-solide-de-platon.txt', cite: 'chaque sommet a un angle de 108° ; de nouveau, seulement un arrangement de trois faces à un sommet est possible, le dodécaèdre' },
  hexagones: { v: [120], src: 'wikipedia-fr-solide-de-platon.txt', cite: 'Les polygones réguliers de six côtés ou plus ont seulement des angles de 120° ou plus' },
  euclide: { v: null, src: 'wikipedia-en-platonic-solid.txt', cite: 'Euclid completely mathematically described the Platonic solids in the Elements, the last book (Book XIII) of which is devoted to their properties.' },
  euclide18: { v: 18, src: 'wikipedia-en-platonic-solid.txt', cite: 'In Proposition 18 he argues that there are no further convex regular polyhedra.' },
  euclideDate: { v: 300, src: 'wikipedia-fr-solide-de-platon.txt', cite: 'Euclide a donné une description mathématique complète des solides de Platon dans les Éléments (env. 300 av. J.-C.)' },
  theetete: { v: null, src: 'wikipedia-fr-solide-de-platon.txt', cite: 'Le mathématicien Théétète d\'Athènes (mort en 395 ou 360 av. J.-C.) a découvert les deux autres solides : l\'octaèdre et l\'icosaèdre ; surtout, il les a construits, le premier, tous les cinq.' },
  euler: { v: 2, src: 'wikipedia-fr-solide-de-platon.txt', cite: 'La clé est l\'observation d\'Euler que S−A+F=2, où S correspond au nombre de sommets, A au nombre d\'arêtes et F au nombre de faces' },
  platonDes: { v: null, src: 'wikipedia-en-platonic-solid.txt', cite: 'Platonic solids are often used to make dice, because dice of these shapes can be made fair.' },
  gygax: { v: [1974], src: 'wikipedia-fr-solide-de-platon.txt', cite: 'En découvrant du matériel pédagogique présentant des solides de Platon en plastique, Gary Gygax a l\'idée de mettre des numéros dessus et les utilise pour Donjons et Dragons (1974).' },
  // ---- Dés justes par symétrie ----
  justesSymetrie: { v: null, src: 'wikipedia-en-dice.txt', cite: '"Uniform fair dice" are dice where all faces have an equal probability of outcome due to the symmetry of the die as it is face-transitive.' },
  isoedre: { v: null, src: 'wikipedia-en-isohedral-figure.txt', cite: 'for any two faces A and B, there must be a symmetry of the entire figure by translations, rotations, and/or reflections that maps A onto B. For this reason, convex isohedral polyhedra are the shapes that will make fair dice.' },
  isoedrePair: { v: null, src: 'wikipedia-en-isohedral-figure.txt', cite: 'An isohedron has an even number of faces.' },
  familles: { v: null, src: 'wikipedia-en-isohedral-figure.txt', cite: 'The Catalan solids, the Platonic Solids, the bipyramids, the trapezohedra, and the scalenohedra are all isohedral.' },
  bipyramide2n: { v: [2, 3], src: 'wikipedia-en-bipyramid.txt', cite: 'An n-gonal bipyramid thus has 2n faces, 3n edges, and n + 2 vertices.' },
  octaedreBipyramide: { v: null, src: 'wikipedia-fr-bipyramide.txt', cite: 'Il existe un unique diamant qui soit un polyèdre régulier : l\'octaèdre régulier.' },
  bipyramideToutOrdre: { v: null, src: 'wikipedia-fr-bipyramide.txt', cite: 'Cependant, pour chaque ordre, il existe une infinité de diamants dont toutes les faces sont des triangles isocèles isométriques et la base un polygone régulier.' },
  bipyramideHaut: { v: [4, 8], src: 'wikipedia-en-dice.txt', cite: 'Bipyramids, the duals of the infinite set of prisms, with triangle faces: any multiple of 4 (so that a facet faces up), starting from 8' },
  trapezoedreHaut: { v: [4, 6], src: 'wikipedia-en-dice.txt', cite: 'Trapezohedra, the duals of the infinite set of antiprisms, with kite faces: any even number not divisible by 4 (so that a facet faces up), starting from 6' },
  trapezoedre2n: { v: [2], src: 'wikipedia-fr-trapezoedre.txt', cite: 'Ses 2n faces sont des deltoïdes isométriques (ou cerfs-volants).' },
  d10: { v: 10, src: 'wikipedia-fr-trapezoedre.txt', cite: 'Le trapézoèdre pentagonal - 10 faces en cerf-volant - dual : antiprisme pentagonal' },
  d10Courant: { v: 10, src: 'wikipedia-en-dice.txt', cite: 'The only other common non-cubical die is the 10-sided die, a pentagonal trapezohedron die, whose faces are ten kites' },
  d10Juste: { v: null, src: 'wikipedia-en-trapezohedron.txt', cite: 'Being convex and face-transitive, it makes fair dice.' },
  cubeTrapezoedre: { v: null, src: 'wikipedia-en-trapezohedron.txt', cite: 'They are cubes scaled in the direction of a body diagonal.' },
  d30: { v: 30, src: 'wikipedia-en-rhombic-triacontahedron.txt', cite: 'is a convex polyhedron with 30 rhombic faces' },
  d30Sommets: { v: [60, 32], src: 'wikipedia-en-rhombic-triacontahedron.txt', cite: 'It has 60 edges and 32 vertices of two types.' },
  d30De: { v: 30, src: 'wikipedia-fr-triacontaedre-rhombique.txt', cite: 'le triacontaèdre rhombique est utilisé comme dé à trente faces « d30 »' },
  d30Construction: { v: [32], src: 'wikipedia-en-rhombic-triacontahedron.txt', cite: 'All 32 points together are the vertices of a rhombic triacontahedron centered at the origin.' },
  rouleMal: { v: [10], src: 'wikipedia-fr-de.txt', cite: 'mais à part le dé à 10 faces, ils sont peu utilisés, à cause de leur rareté et aussi parce que la lecture du nombre devient difficile, les faces étant presque sur le même plan et la verticalité peu visible' },
  d2Piece: { v: [2, 1], src: 'wikipedia-fr-de.txt', cite: 'Il s’agit ni plus ni moins d’une pièce de monnaie possédant un 1 sur une face et un 2 sur l’autre.' },
  d4Lecture: { v: null, src: 'wikipedia-fr-de.txt', cite: 'Ces dés ne roulant quasiment pas, ils comportent trois nombres sur chaque face, chacun inscrit le long d’une arête' },
  // ---- Faces différentes : les dés longs ----
  desLongs: { v: null, src: 'wikipedia-en-dice.txt', cite: 'Long dice and teetotums can, in principle, be made with any number of faces, including odd numbers.' },
  boutsLongs: { v: null, src: 'wikipedia-en-dice.txt', cite: 'The two ends of the prism may be rounded or capped with a pyramid, designed so that the die cannot rest on those faces.' },
  facesLongs: { v: null, src: 'wikipedia-en-dice.txt', cite: 'All the rectangular faces are mutually face-transitive, so they are equally probable.' },
  areteImpaire: { v: null, src: 'wikipedia-en-dice.txt', cite: 'edge, for odd-numbered long dice' },
  daldos: { v: 4, src: 'wikipedia-en-dice.txt', cite: '4-sided long dice are easier to roll than tetrahedra and are used in the traditional board games dayakattai and daldøs.' },
  continuite: { v: null, src: 'wikipedia-en-dice.txt', cite: 'Discussion of dice that are fair "by symmetry" and "by continuity".' },
  d5Prisme: { v: 5, src: 'wikipedia-fr-de.txt', cite: '5 faces : prisme triangulaire.' },
};

/** Les faits, chacun avec son adresse (la révision téléchargée) */
export const F = Object.fromEntries(Object.entries(FAITS).map(([k, f]) => [k, { ...f, url: REVISIONS[f.src] }]));

/** Petit lien « source » vers la révision exacte, pour le texte des pages */
export function source(cle, texte = 'source') {
  const f = F[cle];
  return `<a class="source-fait" href="${f.url}" target="_blank" rel="noopener" title="${f.src.replace(/\.txt$/, '')}">${texte}</a>`;
}
