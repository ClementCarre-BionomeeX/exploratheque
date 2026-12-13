// SPDX-License-Identifier: LGPL-3.0-or-later
// Les listes des jeux du livre « Les matériaux des Anciens ». Chaque entrée renvoie à un fait de faits.js ;
// tests/atomes-anciens-check.mjs vérifie qu'elles sont d'accord avec les sources et avec elements.json.

/** Les sept métaux de l'Antiquité, leur planète chez les alchimistes, et comment on les obtenait */
export const METAUX = [
  { z: 79, nom: 'or', anglais: 'Gold', planete: 'le Soleil', planeteAnglais: 'the Sun', symbole: '☉', obtenu: 'natif', comment: 'On le trouve tout pur, en pépites ou en paillettes.' },
  { z: 47, nom: 'argent', anglais: 'Silver', planete: 'la Lune', planeteAnglais: 'the Moon', symbole: '☽', obtenu: 'natif', comment: 'On le trouve souvent tout pur, lui aussi.' },
  { z: 29, nom: 'cuivre', anglais: 'Copper', planete: 'Vénus', planeteAnglais: 'Venus', symbole: '♀', obtenu: 'natif', comment: 'D\'abord ramassé pur, puis sorti de pierres au feu de charbon de bois, vers 900 °C.' },
  { z: 50, nom: 'étain', anglais: 'Tin', planete: 'Jupiter', planeteAnglais: 'Jupiter', symbole: '♃', obtenu: 'feu', comment: 'Sa pierre contient de l\'oxygène ; le feu de charbon de bois le lui enlève, vers 900 °C.' },
  { z: 82, nom: 'plomb', anglais: 'Lead', planete: 'Saturne', planeteAnglais: 'Saturn', symbole: '♄', obtenu: 'feu', comment: 'On grille sa pierre, puis le feu de charbon de bois libère le métal, vers 900 °C.' },
  { z: 26, nom: 'fer', anglais: 'Iron', planete: 'Mars', planeteAnglais: 'Mars', symbole: '♂', obtenu: 'feu', comment: 'Comme l\'étain : le charbon de bois arrache l\'oxygène de sa pierre, vers 900 °C.' },
  { z: 80, nom: 'mercure', anglais: 'Quicksilver', planete: 'Mercure', planeteAnglais: 'Mercury', symbole: '☿', obtenu: 'feu', comment: 'Il suffit de chauffer sa pierre rouge, vers 500 °C. C\'est le seul métal liquide.' },
];

/**
 * L'échelle « qui s'accroche le plus à l'oxygène » : dans l'ordre de la série de réactivité (Wikipédia),
 * du plus accroché au moins accroché, avec la façon de l'extraire donnée par le même tableau.
 */
export const ECHELLE = [
  { z: 19, outil: 'electricite' }, { z: 11, outil: 'electricite' }, { z: 20, outil: 'electricite' },
  { z: 12, outil: 'electricite' }, { z: 13, outil: 'electricite' },
  { z: 30, outil: 'charbon' }, { z: 26, outil: 'charbon' }, { z: 50, outil: 'charbon' }, { z: 82, outil: 'charbon' },
  { z: 29, outil: 'chaleur' }, { z: 80, outil: 'chaleur' }, { z: 47, outil: 'chaleur' }, { z: 79, outil: 'chaleur' },
];
export const OUTILS = {
  electricite: { nom: 'l\'électricité', icone: '⚡', couleur: '#2f6db5' },
  charbon: { nom: 'le feu de charbon', icone: '🔥', couleur: '#c0502a' },
  chaleur: { nom: 'un peu de chaleur, ou rien', icone: '🪨', couleur: '#d4a017' },
};

/** Le jeu de Lavoisier : des « substances simples » de sa liste de 1789. verdict : element | casse | pasMatiere */
export const LAVOISIER = [
  { nom: 'l\'or', anglais: 'gold', verdict: 'element', z: 79 },
  { nom: 'le soufre', anglais: 'sulphur', verdict: 'element', z: 16 },
  { nom: 'la lumière', anglais: 'light', verdict: 'pasMatiere' },
  { nom: 'la chaux', anglais: 'lime', verdict: 'casse', z: 20, annee: 1808, outil: 'electricite', qui: 'Davy, avec la pile électrique' },
  { nom: 'le mercure', anglais: 'mercury', verdict: 'element', z: 80 },
  { nom: 'le « calorique » (la matière de la chaleur)', anglais: 'caloric', verdict: 'pasMatiere' },
  { nom: 'la magnésie', anglais: 'magnesia', verdict: 'casse', z: 12, annee: 1808, outil: 'electricite', qui: 'Davy, avec la pile électrique' },
  { nom: 'le charbon', anglais: 'charcoal', verdict: 'element', z: 6 },
  { nom: 'la terre d\'alun (l\'argile)', anglais: 'argill (clay or earth of alum)', verdict: 'casse', z: 13, annee: 1825, outil: 'chimie', qui: 'Ørsted, avec du potassium… que Davy avait obtenu grâce à l\'électricité' },
  { nom: 'la baryte', anglais: 'barytes', verdict: 'casse', z: 56, annee: 1808, outil: 'electricite', qui: 'Davy, avec la pile électrique' },
];

/** « Quand a-t-on su ? » : an négatif = avant Jésus-Christ */
export const EVENEMENTS = [
  { texte: 'Premier bronze : cuivre + étain', an: -3500, fait: 'bronzeAn', icone: '🔔' },
  { texte: 'Empédocle propose les 4 éléments', an: -450, fait: 'empedocle', icone: '🔥' },
  { texte: 'Le béton romain à la chaux est partout', an: -150, fait: 'betonRomain', icone: '🏛️' },
  { texte: 'Lavoisier publie sa liste de substances simples', an: 1789, fait: 'lavoisier1789', icone: '📜' },
  { texte: 'Volta empile cuivre et zinc : la pile électrique', an: 1800, fait: 'volta', icone: '🔋' },
  { texte: 'Davy sort le calcium de la chaux', an: 1808, fait: 'davyCalcium', icone: '⚡' },
  { texte: 'Hall et Héroult : l\'aluminium devient bon marché', an: 1886, fait: 'hallHeroult', icone: '🥫' },
];

/** « L'élément caché » : matériau ancien → l'élément caché dedans. mot : le nom anglais (ou latin) dans la source. */
export const CACHES = [
  { nom: 'L\'alun', icone: '💎', z: 13, choix: [13, 20, 26, 29], fait: 'oersted', mot: 'alumin' },
  { nom: 'La chaux', icone: '🧱', z: 20, choix: [11, 20, 6, 82], fait: 'chauxCaO', mot: 'calcium' },
  { nom: 'Le natron', icone: '🧂', z: 11, choix: [19, 11, 16, 13], fait: 'natronNa', mot: 'natron' },
  { nom: 'L\'ocre rouge ou jaune', icone: '🟫', z: 26, choix: [29, 79, 26, 20], fait: 'ocre', mot: 'iron' },
  { nom: 'Le bleu égyptien', icone: '🟦', z: 29, choix: [27, 29, 47, 11], fait: 'bleuEgyptien', mot: 'copper' },
  { nom: 'Le charbon de bois', icone: '🪵', z: 6, choix: [6, 16, 26, 14], fait: 'charbonDeBois', mot: 'carbon' },
  { nom: 'Le laiton', icone: '🎺', z: 30, choix: [50, 30, 82, 47], fait: 'laiton', mot: 'zinc' },
  { nom: 'Le bronze', icone: '🔔', z: 50, choix: [30, 26, 50, 13], fait: 'bronzeRecette', mot: 'tin' },
];

/** « Que pouvait fabriquer un artisan romain ? » */
export const ARTISAN = [
  { nom: 'Une statue en bronze', icone: '🗿', ok: true, fait: 'bronzeAn', pourquoi: 'Le bronze (cuivre + étain) existe depuis environ 3 500 ans avant J.-C.' },
  { nom: 'Une cuillère en aluminium', icone: '🥄', ok: false, fait: 'oersted', pourquoi: 'Le métal aluminium n\'a été obtenu qu\'en 1825. Le Romain avait l\'alun, pas le métal.' },
  { nom: 'Un mur collé au mortier de chaux', icone: '🧱', ok: true, fait: 'betonRomain', pourquoi: 'Le béton romain à la chaux était partout dès 150 avant J.-C.' },
  { nom: 'Un vase en verre', icone: '🏺', ok: true, fait: 'natronVerre', pourquoi: 'Les Romains fondaient du sable avec du natron et de la chaux.' },
  { nom: 'Un bout de calcium pur', icone: '🪨', ok: false, fait: 'davyCalcium', pourquoi: 'Il faut l\'électricité : Davy l\'a fait en 1808. Le Romain avait la chaux, pas le métal.' },
  { nom: 'Une tunique teinte, la couleur fixée à l\'alun', icone: '👕', ok: true, fait: 'alunMordant', pourquoi: 'L\'alun sert à fixer les teintures depuis l\'Antiquité.' },
  { nom: 'Un clou en fer', icone: '🔩', ok: true, fait: 'ferCharbon', pourquoi: 'On sortait le fer de sa pierre dans un feu de charbon de bois.' },
  { nom: 'Une pile électrique', icone: '🔋', ok: false, fait: 'volta', pourquoi: 'La première pile est celle de Volta, en 1800.' },
  { nom: 'Une boucle en laiton doré', icone: '🎺', ok: true, fait: 'laitonRomain', pourquoi: 'À l\'époque romaine, on fabriquait le laiton avec du cuivre et un minerai de zinc.' },
  { nom: 'Un morceau de sodium pur', icone: '🧪', ok: false, fait: 'davy', pourquoi: 'Davy l\'a sorti de la soude avec l\'électricité, en 1807.' },
  { nom: 'Une cruche en terre cuite', icone: '🫙', ok: true, fait: 'poterie', pourquoi: 'De l\'argile modelée puis cuite à haute température : c\'est la poterie.' },
  { nom: 'Une peinture bleu égyptien', icone: '🎨', ok: true, fait: 'bleuEgyptien', pourquoi: 'Le premier pigment fabriqué, avec du sable, de la chaux et du cuivre.' },
];

/** 1 gramme ÷ 29 picogrammes, arrondi en milliards (vérifié par le test) */
export const MILLIARDS_PAR_GRAMME = 34;
