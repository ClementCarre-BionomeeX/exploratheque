// SPDX-License-Identifier: LGPL-3.0-or-later
// Les faits sourcés du livre « Fractions et pourcentages ».
// Chaque fait : v (la valeur, ou plusieurs, ou null), cite (la phrase exacte, présente dans le fichier brut), src (fichier de donnees/brut/).
// tests/probabilites-fractions-check.mjs vérifie que chaque citation est dans son fichier, chaque valeur dans sa citation,
// et que l'adresse est la révision téléchargée.
export const REVISIONS = {
  'wikipedia-en-fraction.txt': 'https://en.wikipedia.org/w/index.php?oldid=1390763097',
  'wikipedia-en-percentage.txt': 'https://en.wikipedia.org/w/index.php?oldid=1359144253',
  'wikipedia-en-replication-crisis.txt': 'https://en.wikipedia.org/w/index.php?oldid=1390374381',
  'wikipedia-fr-fraction-egyptienne.txt': 'https://fr.wikipedia.org/w/index.php?oldid=241854940',
  'wikipedia-fr-fraction-mathematiques.txt': 'https://fr.wikipedia.org/w/index.php?oldid=234483211',
  'wikipedia-fr-nombre-decimal.txt': 'https://fr.wikipedia.org/w/index.php?oldid=242405577',
  'wikipedia-fr-pourcentage.txt': 'https://fr.wikipedia.org/w/index.php?oldid=241014377',
};

const FAITS = {
  // ---- Ce qu'est une fraction ----
  fractus: { v: null, src: 'wikipedia-en-fraction.txt', cite: 'A fraction (from Latin: fractus, "broken") represents a part of a whole' },
  numerateur: { v: null, src: 'wikipedia-fr-fraction-mathematiques.txt', cite: 'Le nombre du haut, noté n, s\'appelle le numérateur.' },
  denominateur: { v: null, src: 'wikipedia-fr-fraction-mathematiques.txt', cite: 'Le nombre du bas, noté d, s\'appelle le dénominateur.' },
  partage: { v: null, src: 'wikipedia-fr-fraction-mathematiques.txt', cite: 'le dénominateur de la fraction représente le nombre de parts (nécessairement égales) faites dans cette entité, tandis que son numérateur représente le nombre de parts prises ou mobilisées' },
  tarte: { v: [3, 7], src: 'wikipedia-fr-fraction-mathematiques.txt', cite: 'Si on mange les 3/7 d\'une tarte, le numérateur 3 indique le nombre de parts que l\'on mange alors que 7 indique le nombre total de parts' },
  rectangle: { v: [3, 4], src: 'wikipedia-fr-fraction-mathematiques.txt', cite: 'pour représenter la fraction  3⁄4, le dénominateur étant 4, on divise le rectangle en 4 parties égales, puis, le numérateur étant 3, on colore seulement trois des quatre parties' },
  equivalente: { v: null, src: 'wikipedia-fr-fraction-mathematiques.txt', cite: 'Si on multiplie, ou divise, le numérateur et le dénominateur d\'une fraction par un même nombre, on obtient une fraction équivalente.' },
  simplifier: { v: null, src: 'wikipedia-fr-fraction-mathematiques.txt', cite: 'Certaines fractions peuvent être simplifiées, c\'est-à-dire que n et d peuvent être divisés par un même nombre.' },
  divise: { v: [3, 7], src: 'wikipedia-fr-fraction-mathematiques.txt', cite: 'Exemple : 3/7 signifie que l\'on divise 3 par 7' },
  // ---- Le pourcentage ----
  perCentum: { v: 100, src: 'wikipedia-en-percentage.txt', cite: 'a percentage, percent, or per cent (from Latin  per centum \'by a hundred\') is a number or ratio expressed as a fraction of 100' },
  quaranteCinq: { v: [45, 100, 45], src: 'wikipedia-en-percentage.txt', cite: 'For example, 45% (read as "forty-five percent") is equal to the fraction ⁠45/100⁠, or 0.45.' },
  perCento: { v: null, src: 'wikipedia-fr-pourcentage.txt', cite: 'La notation des pourcentages semble tirer son origine de l\'italien. Dans les textes du Moyen Âge, on peut voir des notations comme « per cento ».' },
  signe1425: { v: 1425, src: 'wikipedia-fr-pourcentage.txt', cite: 'la première trace d\'un symbole voisin de celui utilisé actuellement, se trouve dans un manuscrit italien anonyme écrit vers 1425 sous la forme p.oo. Le p s\'est ensuite perdu et la barre est devenue oblique.' },
  deuxRonds: { v: null, src: 'wikipedia-en-percentage.txt', cite: 'The "cento" was contracted to two circles separated by a horizontal line, from which the modern "%" symbol is derived.' },
  plusDe100: { v: [100], src: 'wikipedia-fr-pourcentage.txt', cite: 'Quand on compare une valeur particulière à une valeur de référence, il est possible d\'obtenir des pourcentages dépassant 100 %.' },
  prix160: { v: [30, 48, 160], src: 'wikipedia-fr-pourcentage.txt', cite: 'Si le coût d\'un produit passe de 30 euros à 48 euros et si on considère que le premier prix est une valeur de référence, le second prix représente 160 %  du premier prix' },
  // ---- Le nombre à virgule ----
  virgule: { v: [10], src: 'wikipedia-fr-nombre-decimal.txt', cite: 'L’écriture d’un nombre décimal s’interprète comme le quotient du nombre obtenu en supprimant la virgule par autant de facteurs 10 qu’il y a de chiffres après la virgule.' },
  // ---- Une très vieille idée ----
  egyptiens: { v: null, src: 'wikipedia-fr-fraction-egyptienne.txt', cite: 'une fraction de numérateur égal à un et de dénominateur entier strictement positif' },
  egyptiensSomme: { v: [2, 3, 3, 4], src: 'wikipedia-fr-fraction-egyptienne.txt', cite: 'Les anciens Égyptiens exprimaient toutes les fractions de valeur inférieure à 1 comme somme de fractions unitaires toutes distinctes. Les fractions  2/3 et 3/4 étaient, elles, parfois utilisées directement.' },
  rhind: { v: [1650], src: 'wikipedia-fr-fraction-egyptienne.txt', cite: 'Le papyrus Rhind (vers 1650 av. J.-C.), qui est conservé au British Museum de Londres' },
  inde: { v: [400], src: 'wikipedia-en-fraction.txt', cite: 'A modern expression of fractions known as bhinna seems to have originated in India. They were first described in the Bakhshali manuscript (c. AD 400)' },
  sansBarre: { v: null, src: 'wikipedia-en-fraction.txt', cite: 'Their works form fractions by placing the numerators (Sanskrit: amsa) over the denominators (cheda), but without a bar between them.' },
  alHassar: { v: [1200], src: 'wikipedia-en-fraction.txt', cite: 'The horizontal fraction bar is first attested in the work of Al-Hassār (fl. 1200), a Muslim mathematician from Fez, Morocco' },
  // ---- Le 36 % du livre « Comment être sûr ? » ----
  etudes36: { v: [97, 36], src: 'wikipedia-en-replication-crisis.txt', cite: 'Of 97 original studies with significant effects, 36% replicated successfully' },
};

export const F = Object.fromEntries(Object.entries(FAITS).map(([k, f]) => [k, { ...f, url: REVISIONS[f.src] }]));

/** Petit lien « 📖 source » vers la révision lue */
export function source(cle, texte = 'source') {
  const f = F[cle];
  return `<a class="source-fait" href="${f.url}" target="_blank" rel="noopener" title="${f.src.replace(/\.txt$/, '')}">${texte}</a>`;
}
