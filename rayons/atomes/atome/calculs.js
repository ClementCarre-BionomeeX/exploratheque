// SPDX-License-Identifier: LGPL-3.0-or-later
// Les calculs du livre « C'est quoi, un atome ? » : couches d'électrons, charge, mains libres, zoom, jeu des mains.
// Fonctions pures (sans page web) : tests/atomes-atome-check.mjs les vérifie une à une.
import { V } from './faits.js';
import { STABLES, LENTS } from './noyaux.js';

/** Le plus grand nombre de protons dans les applis : les couches simples (2, 8, 8, puis la 4e) marchent jusqu'au calcium */
export const Z_MAX = 20;

/** Places de chaque couche dans notre modèle simple : 2, puis 8, puis 8 (la 4e couche commence au potassium, n° 19) */
export const PLACES = [2, 8, 8, 8];

/** Les électrons rangés en couches : couches(11) → [2, 8, 1] */
export function couches(n) {
  const c = [];
  let reste = Math.max(0, Math.min(n, Z_MAX));
  for (const place of PLACES) { if (reste <= 0) break; c.push(Math.min(place, reste)); reste -= place; }
  return c;
}

/** Les électrons du dehors (la dernière couche) */
export function dehors(n) { const c = couches(n); return c.length ? c[c.length - 1] : 0; }

/** La couche du dehors est-elle pleine ? (2 pour la 1re couche, 8 pour les autres) */
export function coucheDehorsPleine(n) {
  const c = couches(n);
  if (!c.length) return false;
  return c[c.length - 1] === (c.length === 1 ? 2 : 8);
}

/**
 * Les « mains » d'un atome : combien d'électrons il lui manque pour remplir sa couche du dehors en les partageant.
 * Hydrogène : 1 (2 − 1). Gaz nobles : 0. Atomes à 1, 2 ou 3 électrons dehors (sodium, magnésium…) : null,
 * car ils préfèrent DONNER leurs électrons (voir la page « Donner au lieu de partager »).
 */
/** Combien d'électrons à donner ou à prendre pour avoir une couche du dehors pleine (« à un pas » = 1) */
export function pasCouchePleine(z) {
  if (coucheDehorsPleine(z)) return 0;
  const c = couches(z), d = dehors(z), plein = c.length === 1 ? 2 : 8;
  return Math.min(d, plein - d);
}

export function mains(z) {
  if (z === 1) return 1;
  if (coucheDehorsPleine(z)) return 0;
  const d = dehors(z);
  if (d < 4) return null;
  return 8 - d;
}

/** Charge d'un atome : protons − électrons (0 = neutre) */
export const charge = (p, e) => p - e;

/** « neutre », « ion positif (+1) », « ion négatif (−2) » */
export function nomCharge(p, e) {
  const q = charge(p, e);
  if (q === 0) return 'neutre';
  return q > 0 ? `ion positif (+${q})` : `ion négatif (−${-q})`;
}

/** Nombre de neutrons « en moyenne, à peu près » dans les atomes de la nature : masse atomique arrondie − protons */
export const neutronsCourants = (z, masse) => Math.round(masse) - z;

// ---------------------------------------------------------------- le zoom
/** Les fenêtres du zoom : largeur de la fenêtre en mètres, de 1 cm à 10 femtomètres (une étape = ×10) */
export const ZOOM_MIN = -2, ZOOM_MAX = -14;
export const largeurFenetre = (k) => 10 ** k;

/** La largeur de la fenêtre en mots : « 1 millimètre », « 1 millionième de millimètre (1 nanomètre) » */
export function nomLargeur(k) {
  const mm = -3 - k; // 10^-mm millimètre
  const NOMS = { 0: '1 millimètre', 1: '1 dixième de millimètre', 2: '1 centième de millimètre', 3: '1 millième de millimètre (1 micromètre)',
    4: '1 dix-millième de millimètre', 5: '1 cent-millième de millimètre', 6: '1 millionième de millimètre (1 nanomètre)',
    7: '1 dix-millionième de millimètre (100 picomètres)', 8: '1 cent-millionième de millimètre', 9: '1 milliardième de millimètre (1 picomètre)',
    10: '1 dix-milliardième de millimètre', 11: '1 cent-milliardième de millimètre (10 femtomètres)', '-1': '1 centimètre' };
  return NOMS[mm];
}

/** Combien de fois on a zoomé ×10 depuis le premier écran (1 cm) : zoom ×10, ×100… */
export const grossissement = (k) => 10 ** (ZOOM_MIN - k);

/** Les choses qu'on croise en zoomant (tailles des sources, en mètres ; « dessin » = taille prise pour le dessin) */
export const CHOSES = [
  { id: 'grain', nom: 'un grain de sable', min: V.sableMin, max: V.sableMax, dessin: 1e-3 },
  { id: 'cheveu', nom: 'un cheveu', min: V.cheveuMin, max: V.cheveuMax, dessin: 8e-5 },
  { id: 'bacterie', nom: 'une bactérie', min: V.bacterieMin, max: V.bacterieMax, dessin: 2e-6 },
  { id: 'adn', nom: 'le fil d\'ADN', min: V.adnMin, max: V.adnMax, dessin: 2.4e-9 },
  { id: 'atome', nom: 'un atome', min: V.atome, max: V.atome, dessin: V.atome },
  { id: 'noyau', nom: 'le noyau de l\'atome', min: V.atome / V.noyauFoisMax, max: V.atome / V.noyauFoisMin, dessin: V.atome / 40000 },
];

/** Chaque taille dessinée est bien dans la fourchette de sa source */
export const dessinsDansLesSources = () => CHOSES.every((c) => c.dessin >= c.min && c.dessin <= c.max);

/** Ce qui « remplit » à peu près la fenêtre k (la chose dont la taille dessinée est entre 1/10 et 1 fois la fenêtre) */
export function choseDeLaFenetre(k) {
  const W = largeurFenetre(k);
  return CHOSES.find((c) => c.dessin <= W * 1.0001 && c.dessin > W / 10) || null;
}

/** Nombre de zooms ×10 pour passer d'une taille à une autre (arrondi) */
export const zoomsEntre = (grand, petit) => Math.round(Math.log10(grand / petit));

/** Combien d'atomes côte à côte sur une longueur (en mètres) */
export const atomesSur = (longueur) => longueur / V.atome;

/** Si l'atome était grand comme un terrain de foot (100 m), le noyau mesurerait… (en mm) */
export const TERRAIN = 100;
export const noyauSiTerrain = () => ({ min: (TERRAIN / V.noyauFoisMax) * 1000, max: (TERRAIN / V.noyauFoisMin) * 1000 });

// ---------------------------------------------------------------- le jeu « qui se tient la main »
/** Les niveaux : des atomes à relier ; chaque atome doit tenir toutes ses mains */
export const NIVEAUX = [
  { id: 'h2', nom: 'Deux hydrogènes', atomes: [1, 1], formule: 'H₂', molecule: 'le dihydrogène', dit: 'Chaque hydrogène a 1 main : ils se la donnent.' },
  { id: 'eau', nom: 'L\'eau', atomes: [8, 1, 1], formule: 'H₂O', molecule: 'l\'eau', dit: 'Dans une goutte d\'eau, il y a deux fois plus d\'atomes d\'hydrogène que d\'oxygène.', fait: 'goutteEau' },
  { id: 'ammoniac', nom: 'L\'ammoniac', atomes: [7, 1, 1, 1], formule: 'NH₃', molecule: 'l\'ammoniac', dit: 'Un gaz sans couleur, à l\'odeur qui pique le nez.', fait: 'ammoniacOdeur' },
  { id: 'methane', nom: 'Le méthane', atomes: [6, 1, 1, 1, 1], formule: 'CH₄', molecule: 'le méthane', dit: 'Le gaz principal du gaz naturel, celui des cuisinières.', fait: 'methane' },
  { id: 'o2', nom: 'Deux oxygènes', atomes: [8, 8], formule: 'O₂', molecule: 'le dioxygène', dit: 'L\'oxygène de l\'air que tu respires : environ 21 % de l\'air.', fait: 'air' },
  { id: 'co2', nom: 'Un carbone, deux oxygènes', atomes: [6, 8, 8], formule: 'CO₂', molecule: 'le dioxyde de carbone', dit: 'Le gaz des bulles des boissons gazeuses.', fait: 'co2Boissons' },
  { id: 'n2', nom: 'Deux azotes', atomes: [7, 7], formule: 'N₂', molecule: 'le diazote', dit: 'Le gaz le plus courant de l\'air : environ 78 % de l\'air.', fait: 'air' },
  { id: 'hcl', nom: 'Hydrogène et chlore', atomes: [17, 1], formule: 'HCl', molecule: 'le chlorure d\'hydrogène', dit: 'D\'habitude, c\'est un gaz.', fait: 'gazCovalents' },
];

/** Nombre total de mains d'une liste d'atomes */
export const totalMains = (zs) => zs.reduce((a, z) => a + (mains(z) || 0), 0);

/**
 * Où en est un niveau : liens = [{a, b, n}] (n = 1, 2 ou 3 paires partagées entre les atomes a et b).
 * Renvoie { libres: [mains libres par atome], fini: tout est tenu et tout est relié }.
 */
export function etatJeu(zs, liens) {
  const libres = zs.map((z) => mains(z) || 0);
  for (const l of liens) { libres[l.a] -= l.n; libres[l.b] -= l.n; }
  // tout relié ? (un seul morceau)
  const vus = new Set([0]); let change = true;
  while (change) {
    change = false;
    for (const l of liens) if (l.n > 0 && vus.has(l.a) !== vus.has(l.b)) { vus.add(l.a); vus.add(l.b); change = true; }
  }
  return { libres, relie: vus.size === zs.length, fini: libres.every((x) => x === 0) && vus.size === zs.length };
}

/** Peut-on ajouter une paire entre a et b ? (chacun a une main libre, et au plus 3 paires entre deux atomes) */
export function peutLier(zs, liens, a, b) {
  if (a === b) return false;
  const { libres } = etatJeu(zs, liens);
  const deja = liens.find((l) => (l.a === a && l.b === b) || (l.a === b && l.b === a));
  return libres[a] > 0 && libres[b] > 0 && (!deja || deja.n < 3);
}

/** Ajoute (ou enlève, signe −1) une paire entre a et b ; renvoie la nouvelle liste */
export function lier(liens, a, b, signe = 1) {
  const l = liens.map((x) => ({ ...x }));
  const deja = l.find((x) => (x.a === a && x.b === b) || (x.a === b && x.b === a));
  if (deja) deja.n += signe; else if (signe > 0) l.push({ a, b, n: 1 });
  return l.filter((x) => x.n > 0);
}

/** Cherche une solution (petit essai de toutes les façons) ; renvoie la liste des liens ou null */
export function resoudre(zs) {
  const paires = [];
  for (let a = 0; a < zs.length; a++) for (let b = a + 1; b < zs.length; b++) paires.push([a, b]);
  const essayer = (i, liens) => {
    const e = etatJeu(zs, liens);
    if (e.libres.some((x) => x < 0)) return null;
    if (e.fini) return liens;
    if (i >= paires.length) return null;
    for (let n = 3; n >= 0; n--) {
      const [a, b] = paires[i];
      const r = essayer(i + 1, n ? [...liens, { a, b, n }] : liens);
      if (r) return r;
    }
    return null;
  };
  return essayer(0, []);
}

// ---------------------------------------------------------------- combien de neutrons ?
export { STABLES, LENTS };
/** Les nombres de neutrons des noyaux stables d'un élément (liste vide : aucun noyau stable) */
export const neutronsStables = (z) => STABLES.filter(([p]) => p === z).map(([, n]) => n);
/** … et des noyaux radioactifs très lents (plus de 100 millions d'années) */
export const neutronsLents = (z) => LENTS.filter(([p]) => p === z).map(([, n]) => n);
/** Les éléments qui ont au moins un noyau stable : ceux du défi « ton hypothèse » */
export const ELEMENTS_STABLES = [...new Set(STABLES.map(([z]) => z))].sort((a, b) => a - b);
/** La distance (en neutrons) au noyau stable le plus proche */
export const ecartStable = (z, n) => Math.min(...neutronsStables(z).map((x) => Math.abs(x - n)));
/** Avis du constructeur sur le nombre de neutrons : 'nature' (stable), 'un-peu' (1 ou 2 de trop ou de moins), 'bien' (plus loin), 'aucun' (pas de noyau stable) */
export const UN_PEU = 2;
export function avisNeutrons(z, n) {
  if (!neutronsStables(z).length) return { avis: 'aucun' };
  const e = ecartStable(z, n);
  const proche = neutronsStables(z).reduce((a, x) => (Math.abs(x - n) < Math.abs(a - n) ? x : a));
  return { avis: e === 0 ? 'nature' : e <= UN_PEU ? 'un-peu' : 'bien', sens: n > proche ? 'trop' : 'peu', proche };
}
/** Les deux règles du livre : « autant que de protons » (petits atomes) et « environ 1,5 fois » (gros atomes) */
export const REGLE_GROS = 1.5;
export const REGLES = {
  egal: { nom: 'autant de neutrons que de protons', calcul: (z) => z },
  gros: { nom: 'environ 1,5 fois plus de neutrons que de protons', calcul: (z) => Math.round(REGLE_GROS * z) },
};
/** Ce qu'on dit après une hypothèse : la valeur de la nature la plus proche, l'écart, et la règle qui marchait le mieux ici */
export function jugerHypothese(z, estime) {
  const vrais = neutronsStables(z);
  const proche = vrais.reduce((a, x) => (Math.abs(x - estime) < Math.abs(a - estime) ? x : a));
  const ecart = Math.abs(proche - estime);
  const distance = (k) => Math.min(...vrais.map((x) => Math.abs(x - REGLES[k].calcul(z))));
  const meilleure = distance('egal') <= distance('gros') ? 'egal' : 'gros';
  // « tout près » : dans la liste, ou à moins d'un dixième du nombre de protons (au moins 1)
  const tolerance = Math.max(1, Math.round(z / 10));
  return { vrais, proche, ecart, meilleure, distances: { egal: distance('egal'), gros: distance('gros') }, pres: ecart <= tolerance, juste: ecart === 0 };
}
