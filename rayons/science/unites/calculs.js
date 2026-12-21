// SPDX-License-Identifier: LGPL-3.0-or-later
// Les calculs du livre « Le Système international » : préfixes, conversions, unités dérivées (le « Lego d'unités »),
// analyse des formules, et les réponses des hypothèses. Rien ici ne touche à la page : tests/science-unites-si-check.mjs
// importe ce fichier pour vérifier chaque nombre.
import { F } from './faits.js';

// ---------- Les préfixes (Brochure du SI, table 7 ; ronna, quetta, ronto, quecto depuis 2022) ----------
export const PREFIXES = [
  { nom: 'quetta', symbole: 'Q', p: 30 }, { nom: 'ronna', symbole: 'R', p: 27 }, { nom: 'yotta', symbole: 'Y', p: 24 },
  { nom: 'zetta', symbole: 'Z', p: 21 }, { nom: 'exa', symbole: 'E', p: 18 }, { nom: 'péta', symbole: 'P', p: 15 },
  { nom: 'téra', symbole: 'T', p: 12 }, { nom: 'giga', symbole: 'G', p: 9 }, { nom: 'méga', symbole: 'M', p: 6 },
  { nom: 'kilo', symbole: 'k', p: 3 }, { nom: 'hecto', symbole: 'h', p: 2 }, { nom: 'déca', symbole: 'da', p: 1 },
  { nom: '(rien)', symbole: '', p: 0 },
  { nom: 'déci', symbole: 'd', p: -1 }, { nom: 'centi', symbole: 'c', p: -2 }, { nom: 'milli', symbole: 'm', p: -3 },
  { nom: 'micro', symbole: 'µ', p: -6 }, { nom: 'nano', symbole: 'n', p: -9 }, { nom: 'pico', symbole: 'p', p: -12 },
  { nom: 'femto', symbole: 'f', p: -15 }, { nom: 'atto', symbole: 'a', p: -18 }, { nom: 'zepto', symbole: 'z', p: -21 },
  { nom: 'yocto', symbole: 'y', p: -24 }, { nom: 'ronto', symbole: 'r', p: -27 }, { nom: 'quecto', symbole: 'q', p: -30 },
];
/** Les noms anglais de la Brochure du SI (pour la vérification) */
export const NOMS_BIPM = { quetta: 'quetta', ronna: 'ronna', yotta: 'yotta', zetta: 'zetta', exa: 'exa', 'péta': 'peta', 'téra': 'tera', giga: 'giga', 'méga': 'mega', kilo: 'kilo', hecto: 'hecto', 'déca': 'deca', 'déci': 'deci', centi: 'centi', milli: 'milli', micro: 'micro', nano: 'nano', pico: 'pico', femto: 'femto', atto: 'atto', zepto: 'zepto', yocto: 'yocto', ronto: 'ronto', quecto: 'quecto' };
export const NOUVEAUX = ['quetta', 'ronna', 'ronto', 'quecto'];
export const prefixe = (nom) => PREFIXES.find((x) => x.nom === nom || x.symbole === nom);
/** Combien de fois la plus petite unité tient dans la grande : facteur('k', 'm') = 10^6 (1 km = 1 000 000 mm) */
export const facteur = (de, vers) => 10 ** (prefixe(de).p - prefixe(vers).p);

// ---------- Les 7 unités de base ----------
export const BASE = [
  { id: 's', nom: 'seconde', symbole: 's', mesure: 'le temps', icone: '⏱️', constante: 'cesium' },
  { id: 'm', nom: 'mètre', symbole: 'm', mesure: 'la longueur', icone: '📏', constante: 'lumiere' },
  { id: 'kg', nom: 'kilogramme', symbole: 'kg', mesure: 'la masse', icone: '⚖️', constante: 'planck' },
  { id: 'A', nom: 'ampère', symbole: 'A', mesure: 'le courant électrique', icone: '⚡', constante: 'charge' },
  { id: 'K', nom: 'kelvin', symbole: 'K', mesure: 'la température', icone: '🌡️', constante: 'boltzmann' },
  { id: 'mol', nom: 'mole', symbole: 'mol', mesure: 'la quantité de matière (un nombre de grains)', icone: '🧂', constante: 'avogadro' },
  { id: 'cd', nom: 'candela', symbole: 'cd', mesure: 'l\'intensité de la lumière', icone: '🕯️', constante: 'efficacite' },
];
/** Les 7 constantes de 2019 et les unités dont chacune a besoin (Brochure du SI, chapitre 2.3.1) */
export const CONSTANTES = {
  cesium: { nom: 'la fréquence du césium', symbole: 'ΔνCs', valeur: '9 192 631 770 Hz', besoin: [] },
  lumiere: { nom: 'la vitesse de la lumière', symbole: 'c', valeur: '299 792 458 m/s', besoin: ['s'] },
  planck: { nom: 'la constante de Planck', symbole: 'h', valeur: '6,626 070 15 × 10⁻³⁴ J s', besoin: ['s', 'm'] },
  charge: { nom: 'la charge d\'un électron', symbole: 'e', valeur: '1,602 176 634 × 10⁻¹⁹ C', besoin: ['s'] },
  boltzmann: { nom: 'la constante de Boltzmann', symbole: 'k', valeur: '1,380 649 × 10⁻²³ J/K', besoin: ['s', 'm', 'kg'] },
  avogadro: { nom: 'le nombre d\'Avogadro', symbole: 'NA', valeur: '6,022 140 76 × 10²³ par mole', besoin: [] },
  efficacite: { nom: 'l\'efficacité lumineuse', symbole: 'Kcd', valeur: '683 lm/W', besoin: ['s', 'm', 'kg'] },
};

// ---------- Le Lego d'unités : une unité = des puissances de m, kg, s, A, K ----------
export const BRIQUES = ['m', 'kg', 's', 'A'];
const u = (m = 0, kg = 0, s = 0, A = 0) => ({ m, kg, s, A });
export const DERIVEES = {
  hertz: { symbole: 'Hz', dim: u(0, 0, -1), mesure: 'la fréquence (combien de fois par seconde)' },
  newton: { symbole: 'N', dim: u(1, 1, -2), mesure: 'la force (pousser, tirer, peser)' },
  joule: { symbole: 'J', dim: u(2, 1, -2), mesure: 'l\'énergie' },
  watt: { symbole: 'W', dim: u(2, 1, -3), mesure: 'la puissance (de l\'énergie par seconde)' },
  pascal: { symbole: 'Pa', dim: u(-1, 1, -2), mesure: 'la pression (une force sur une surface)' },
  volt: { symbole: 'V', dim: u(2, 1, -3, -1), mesure: 'la tension électrique (la « poussée »)' },
  ohm: { symbole: 'Ω', dim: u(2, 1, -3, -2), mesure: 'la résistance électrique' },
};
export const DIMS = { m: u(1), kg: u(0, 1), s: u(0, 0, 1), A: u(0, 0, 0, 1), 'm/s': u(1, 0, -1), 'm/s²': u(1, 0, -2), 'm²': u(2), un: u() };
export const fois = (a, b) => u(a.m + b.m, a.kg + b.kg, a.s + b.s, a.A + b.A);
export const divise = (a, b) => u(a.m - b.m, a.kg - b.kg, a.s - b.s, a.A - b.A);
export const puissance = (a, k) => u(a.m * k, a.kg * k, a.s * k, a.A * k);
export const memeDim = (a, b) => BRIQUES.every((k) => (a[k] || 0) === (b[k] || 0));
const EXPOSANTS = { '-3': '⁻³', '-2': '⁻²', '-1': '⁻¹', 2: '²', 3: '³' };
/** « kg·m²/s² » : en haut les puissances positives, en bas les négatives */
export function ecrireDim(d) {
  const haut = [], bas = [];
  for (const k of ['kg', 'm', 's', 'A']) {
    const e = d[k] || 0;
    if (!e) continue;
    (e > 0 ? haut : bas).push(`${k}${EXPOSANTS[Math.abs(e)] || ''}`);
  }
  if (!haut.length && !bas.length) return 'sans unité';
  return `${haut.length ? haut.join('·') : '1'}${bas.length ? `/${bas.length > 1 ? `(${bas.join('·')})` : bas[0]}` : ''}`;
}
/** Le nom de l'unité d'une dimension, si elle en a un */
export function nomDim(d) {
  if (memeDim(d, DIMS.m)) return 'm (des mètres)';
  if (memeDim(d, DIMS.s)) return 's (des secondes)';
  const x = Object.entries(DERIVEES).find(([, v]) => memeDim(d, v.dim));
  return x ? `${x[1].symbole} (des ${x[0]}s)` : ecrireDim(d);
}

// ---------- Cette formule donne-t-elle des mètres ? ----------
// Chaque formule : ses morceaux (une grandeur et son unité), et comment on les assemble.
export const FORMULES = [
  { id: 'vt', formule: 'distance = vitesse × durée', calcul: 'm/s × s', dim: fois(DIMS['m/s'], DIMS.s) },
  { id: 'v-sur-t', formule: 'distance = vitesse ÷ durée', calcul: '(m/s) ÷ s', dim: divise(DIMS['m/s'], DIMS.s) },
  { id: 'gt2', formule: 'hauteur de chute = ½ × g × durée²', calcul: 'm/s² × s²', dim: fois(DIMS['m/s²'], puissance(DIMS.s, 2)) },
  { id: 'gt', formule: 'hauteur de chute = g × durée', calcul: 'm/s² × s', dim: fois(DIMS['m/s²'], DIMS.s) },
  { id: 'pendule', formule: 'longueur du pendule = 2π × √(longueur ÷ g)', calcul: '√(m ÷ m/s²) = √(s²)', dim: puissance(divise(DIMS.m, DIMS['m/s²']), 0.5) },
  { id: 'aire', formule: 'distance = longueur × largeur', calcul: 'm × m', dim: fois(DIMS.m, DIMS.m) },
];
export const donneDesMetres = (f) => memeDim(f.dim, DIMS.m);

// ---------- L'échelle des tailles (en mètres) ----------
export const TAILLES = [
  { id: 'atome', nom: 'un atome', icone: '⚛️', m: F.atome.v * 1e-12, dit: `environ ${F.atome.v} picomètres`, fait: 'atome' },
  { id: 'globule', nom: 'un globule rouge', icone: '🔴', m: 7e-6, dit: `de ${String(F.globule.v[0]).replace('.', ',')} à ${String(F.globule.v[1]).replace('.', ',')} micromètres`, fait: 'globule' },
  { id: 'cheveu', nom: 'l\'épaisseur d\'un cheveu', icone: '💇', m: 1e-4, dit: `de ${String(F.cheveu.v[0]).replace('.', ',')} à ${String(F.cheveu.v[1]).replace('.', ',')} millimètre`, fait: 'cheveu' },
  { id: 'sable', nom: 'un grain de sable', icone: '🏖️', m: 1e-3, dit: `de ${String(F.sable.v[0]).replace('.', ',')} à ${F.sable.v[1]} millimètres`, fait: 'sable' },
  { id: 'eiffel', nom: 'la tour Eiffel', icone: '🗼', m: F.eiffel.v, dit: `${F.eiffel.v} mètres de haut`, fait: 'eiffel' },
  { id: 'everest', nom: 'l\'Everest', icone: '🏔️', m: F.everest.v, dit: `${String(F.everest.v).replace('.', ',').replace('8848', '8 848')} mètres de haut`, fait: 'everest' },
  { id: 'terre', nom: 'le tour de la Terre', icone: '🌍', m: F.tourTerre.v * 1000, dit: `environ ${nombreFr(F.tourTerre.v)} kilomètres`, fait: 'tourTerre' },
  { id: 'lune', nom: 'la Terre à la Lune', icone: '🌙', m: F.luneSecondes.v[0] * 1000, dit: `${nombreFr(F.luneSecondes.v[0])} kilomètres`, fait: 'luneSecondes' },
];
/** Les « marches » de l'échelle : une graduation tous les 1 000 (pm, nm, µm, mm, m, km, Mm) — et le cm pour se repérer */
export const MARCHES = [
  { p: -12, t: '1 pm' }, { p: -9, t: '1 nm' }, { p: -6, t: '1 µm' }, { p: -3, t: '1 mm' }, { p: 0, t: '1 m' }, { p: 3, t: '1 km' }, { p: 6, t: '1 Mm' }, { p: 9, t: '1 Gm' },
];
/** La marche la plus proche d'une taille (en mètres), au sens des ordres de grandeur : 1 µm, 1 mm… */
export const marcheDe = (m) => MARCHES.reduce((a, b) => (Math.abs(Math.log10(m) - b.p) < Math.abs(Math.log10(m) - a.p) ? b : a));

// ---------- Conversions, hypothèse d'abord ----------
export const CONVERSIONS = [
  { id: 'km-mm', question: '1 km, c\'est combien de millimètres ?', reponse: facteur('k', 'm'), unite: 'mm', rappel: 'kilo = 1 000 ; milli = un millième.', marches: ['k', '', 'm'] },
  { id: 'kg-g', question: '2,5 kg, c\'est combien de grammes ?', reponse: 2.5 * facteur('k', ''), unite: 'g', rappel: 'kilo = 1 000.', marches: ['k', ''] },
  { id: 'mm-um', question: 'Un cheveu de 0,1 mm, c\'est combien de micromètres ?', reponse: 0.1 * facteur('m', 'µ'), unite: 'µm', rappel: 'milli = un millième ; micro = un millionième.', marches: ['m', 'µ'] },
  { id: 'h-s', question: '1 heure, c\'est combien de secondes ?', reponse: 60 * 60, unite: 's', rappel: '1 heure = 60 minutes ; 1 minute = 60 secondes (ici, pas de préfixe : on compte par 60 !).', marches: [] },
  { id: 'Gm-km', question: 'La lumière parcourt environ 0,3 Gm (gigamètre) en une seconde. Combien de kilomètres ?', reponse: 0.3 * facteur('G', 'k'), unite: 'km', rappel: 'giga = un milliard ; kilo = 1 000.', marches: ['G', 'M', 'k'] },
];

// ---------- Les unités qui résistent (non SI) ----------
export const ANCIENNES = [
  { id: 'pouce', nom: 'pouce', symbole: 'in', si: F.pouce.v / 1000, siUnite: 'm', dit: '1 pouce = 25,4 mm exactement', fait: 'pouce', ou: 'la diagonale des écrans' },
  { id: 'mile', nom: 'mile', symbole: 'mi', si: F.mile.v, siUnite: 'm', dit: '1 mile = 1 609,344 m exactement', fait: 'mile', ou: 'les routes des États-Unis et du Royaume-Uni' },
  { id: 'livre', nom: 'livre anglaise', symbole: 'lb', si: F.livreAnglaise.v, siUnite: 'kg', dit: '1 livre = 0,453 592 37 kg exactement', fait: 'livreAnglaise', ou: 'les recettes et les balances américaines' },
  { id: 'noeud', nom: 'nœud', symbole: 'kn', si: F.noeud.v / 3600, siUnite: 'm/s', dit: '1 nœud = 1 852 m par heure', fait: 'noeud', ou: 'la vitesse des bateaux et des avions' },
  { id: 'cv', nom: 'cheval-vapeur', symbole: 'ch', si: F.chevalVapeur.v, siUnite: 'W', dit: '1 cheval-vapeur ≈ 735,5 W', fait: 'chevalVapeur', ou: 'la puissance des moteurs de voiture' },
  { id: 'cal', nom: 'calorie', symbole: 'cal', si: F.calorie.v, siUnite: 'J', dit: '1 calorie = 4,184 J exactement', fait: 'calorie', ou: 'les étiquettes des aliments (en kilocalories)' },
  { id: 'kwh', nom: 'kilowattheure', symbole: 'kWh', si: F.kWh.v[1] * 1e6, siUnite: 'J', dit: '1 kWh = 3,6 MJ', fait: 'kWh', ou: 'les factures d\'électricité' },
  { id: 'al', nom: 'année-lumière', symbole: 'al', si: F.anneeLumiere.v * 1000, siUnite: 'm', dit: '1 année-lumière ≈ 9 461 milliards de km', fait: 'anneeLumiere', ou: 'les distances des étoiles' },
];

// ---------- Les réponses des hypothèses ----------
export const R = {
  // 10 livres de Toulon revendues comme 10 livres de Marseille : les grammes en trop
  livres: Math.round(10 * (F.livres.v[2] - F.livres.v[0])),
  // le pôle Nord à l'équateur, en km : 10 millions de mètres
  quart: 10000000 / 1000,
  jour: 24 * 60 * 60,
  // 50 µg dans 1 kg : 1 kg = 1 000 000 000 µg
  grandK: 1e9 / F.derive50.v,
  // en une seconde, la lumière parcourt (km)
  lumiereKm: F.lumiere.v / 1000,
  // la Terre (5,97 × 10²⁴ kg, arrondi 6 × 10²⁴ kg) en ronnagrammes : 6 × 10²⁷ g ÷ 10²⁷
  terreRonna: (6e24 * 1000) / 1e27,
  // 20 °C en kelvins
  kelvin20: 20 + F.kelvinCelsius.v,
  // un écran de 10 pouces : diagonale en cm
  ecran10: (10 * F.pouce.v) / 10,
  // Mars Climate Orbiter : la poussée lue est trop petite de ce facteur
  mco: F.mcoFacteur.v,
};

/** Un nombre à la française : 1 609,344 ; 40 000 */
export function nombreFr(x, decimales) {
  const s = decimales === undefined ? String(x) : x.toFixed(decimales);
  const [e, d] = s.split('.');
  return e.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + (d ? `,${d}` : '');
}
