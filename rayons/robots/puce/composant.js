// SPDX-License-Identifier: LGPL-3.0-or-later
// Le « banc d'essai » de l'atelier « Construis tes composants » (planche 🔬 Dans la puce), SANS DOM.
//
// Une barre de CASES cases de cristal. Chaque case est « i » (pur), « n » (dopée N) ou « p » (dopée P).
// Des contacts métalliques touchent les deux bouts ; pour trois zones, un troisième contact touche la zone du milieu.
//
// Ce que le modèle fait honnêtement (et ce qu'il simplifie, dit dans les livres) :
//   - une zone dopée est une résistance (règle du modèle : R_N par case ; une case P freine plus, parce que les trous
//     avancent moins vite que les électrons — rapport des mobilités, sourcé) ;
//   - le silicium pur est presque un isolant (R_PUR par case, réglage du modèle) ;
//   - une jonction P|N suit la vraie loi des diodes (loi de Shockley : I = Is·(e^(V/VT) − 1)), en série avec les
//     résistances des zones ; Is est réglé pour que le courant atteigne 1 mA au « seuil » du matériau ;
//   - N|P|N ou P|N|P avec une base mince (au plus BASE_MAX cases) : un transistor, Ic = β·Ib, plafonné par le circuit ;
//     base épaisse : les électrons se perdent dans la base, c'est « deux diodes dos à dos », rien ne passe ;
//   - quatre zones ou plus : ça existe (thyristor), mais l'atelier ne le calcule pas, et le dit ;
//   - du silicium pur ENTRE une zone P et une zone N : ça existe aussi (diode PIN), l'atelier ne le calcule pas.
export const CASES = 10;
export const VT = 0.02585;        // volts : la « tension thermique » kT/q à 300 K (k, q : constantes physiques)
export const R_N = 20;            // ohms par case dopée N (réglage du modèle)
export const RAPPORT_MOBILITES = 2; // une case P freine 2 fois plus qu'une case N (sourcé : mobilités 1 000 contre 450, arrondi)
export const R_P = R_N * RAPPORT_MOBILITES;
export const R_PUR = 1e6;         // ohms par case de silicium pur (réglage du modèle : « presque » un isolant)
export const BETA = 100;          // gain du transistor : le courant du collecteur = 100 × le courant de base (réglage, dans la fourchette sourcée)
export const BASE_MAX = 2;        // une base de 1 ou 2 cases est « mince » ; au-delà, le transistor ne marche plus
export const V_SAT = 0.2;         // volts : ce qui reste aux bornes d'un transistor grand ouvert (réglage)
export const PILE_TRANSISTOR = 4.5; // volts : la pile plate du circuit du collecteur (sourcée dans la planche ⚡)
export const R_CHARGE = 220;      // ohms : la résistance de la LED témoin du collecteur
export const I_LUMIERE = 0.001;   // ampères : une LED « brille » à partir de 1 mA dans l'atelier

/** Les matériaux de la barre. seuil = tension où le courant d'une jonction atteint 1 mA (réglages, dans les fourchettes sourcées). */
export const MATERIAUX = {
  silicium: { nom: 'silicium', symbole: 'Si', seuil: 0.65, lumiere: null, teinte: '#9aa7b8' },
  rouge: { nom: 'arséniure-phosphure de gallium', symbole: 'GaAsP', seuil: 1.8, lumiere: 'rouge', teinte: '#c98f8f', couleur: '#e5322d' },
  bleu: { nom: 'nitrure de gallium-indium', symbole: 'InGaN', seuil: 3.0, lumiere: 'bleue', teinte: '#8fa3c9', couleur: '#2f6df0' },
};

/** Le courant de saturation Is d'une jonction : I(seuil) = 1 mA. */
export const courantSaturation = (seuil) => 1e-3 / Math.expm1(seuil / VT);

const R_CASE = { n: R_N, p: R_P, i: R_PUR };

/** Les zones : suites de cases de même sorte. [{ type, debut, fin, n }] */
export function zones(cases) {
  const z = [];
  cases.forEach((t, k) => {
    if (z.length && z[z.length - 1].type === t) { z[z.length - 1].fin = k; z[z.length - 1].n++; } else z.push({ type: t, debut: k, fin: k, n: 1 });
  });
  return z;
}

/**
 * Ce qu'on a construit. Renvoie { sorte, zones, dopees, Rserie, base?, materiau, … }.
 * sorte : 'vide' (que du pur) | 'resistance' | 'diode' | 'led' | 'npn' | 'pnp' | 'transistor-rate' | 'pin' | 'quatre'
 */
export function analyser(cases, materiau = 'silicium') {
  const Z = zones(cases);
  const dopees = Z.filter((z) => z.type !== 'i');
  // les zones dopées de même sorte séparées par du pur comptent comme une seule (le pur ajoute sa résistance)
  const suite = [];
  let pinEntre = false;
  for (let k = 0; k < Z.length; k++) {
    const z = Z[k];
    if (z.type === 'i') continue;
    const prec = suite[suite.length - 1];
    if (prec && prec.type === z.type) { prec.fin = z.fin; prec.n += z.n; continue; }
    if (prec && Z[k - 1].type === 'i') pinEntre = true;
    suite.push({ ...z });
  }
  const Rserie = cases.reduce((s, t) => s + R_CASE[t], 0);
  const M = MATERIAUX[materiau];
  const base = { zones: Z, suite, Rserie, materiau, purs: cases.filter((t) => t === 'i').length };
  if (!suite.length) return { ...base, sorte: 'vide' };
  if (suite.length === 1) return { ...base, sorte: 'resistance', dopage: suite[0].type };
  if (pinEntre) return { ...base, sorte: 'pin' };
  if (suite.length === 2) {
    const anodeAGauche = suite[0].type === 'p'; // l'anode (côté P) : le courant y entre quand ça passe
    return { ...base, sorte: M.lumiere ? 'led' : 'diode', anodeAGauche, Is: courantSaturation(M.seuil) };
  }
  if (suite.length === 3) {
    const npn = suite[1].type === 'p';
    const mince = suite[1].n <= BASE_MAX;
    // la base garde un contact : ses cases comptent dans le circuit de base, pas dans celui du collecteur
    return { ...base, sorte: mince ? (npn ? 'npn' : 'pnp') : 'transistor-rate', npn, largeurBase: suite[1].n, beta: mince ? BETA : 0, Is: courantSaturation(M.seuil) };
  }
  return { ...base, sorte: 'quatre' };
}

/** Diode en série avec R : le courant quand on applique V (volts, + à gauche). Résolu par dichotomie sur la tension de la jonction. */
export function courantDiode(V, Is, R, sensPassant = 1) {
  const v = V * sensPassant; // tension dans le sens passant
  const f = (vd) => Is * Math.expm1(vd / VT);
  // on cherche vd tel que vd + R·f(vd) = v ; la fonction est croissante
  let lo = Math.min(0, v) - 1, hi = Math.max(0, v) + 1;
  for (let k = 0; k < 200; k++) {
    const m = (lo + hi) / 2;
    if (m + R * f(m) > v) hi = m; else lo = m;
  }
  return sensPassant * f((lo + hi) / 2);
}

/** Composant à deux bouts : courant (ampères, compté de gauche à droite) quand le bout gauche est à V volts au-dessus du droit. */
export function courant(A, V) {
  switch (A.sorte) {
    case 'vide': case 'resistance': return V / A.Rserie;
    case 'diode': case 'led': return courantDiode(V, A.Is, A.Rserie, A.anodeAGauche ? 1 : -1);
    default: return 0; // transistor : se teste avec trois contacts ; « pin », « quatre » : non calculés
  }
}

/** Transistor : courant du collecteur pour un courant de base Ib (ampères), avec la pile du collecteur et la LED témoin. */
export function courantCollecteur(A, Ib) {
  if (!['npn', 'pnp', 'transistor-rate'].includes(A.sorte)) return 0;
  const plafond = (PILE_TRANSISTOR - V_SAT - MATERIAUX.rouge.seuil) / R_CHARGE; // la LED témoin et sa résistance limitent
  return Math.max(0, Math.min(A.beta * Ib, plafond));
}

/** La LED de la barre brille-t-elle ? (matériau qui fait de la lumière + courant direct d'au moins 1 mA) */
export const brille = (A, I) => A.sorte === 'led' && Math.abs(I) >= I_LUMIERE && Math.sign(I) === (A.anodeAGauche ? 1 : -1);

/** Le nom de ce qu'on a obtenu, pour la phrase du banc */
export const NOMS_SORTES = {
  vide: 'presque un isolant (que du silicium pur)',
  resistance: 'une résistance',
  diode: 'une diode',
  led: 'une LED',
  npn: 'un transistor NPN',
  pnp: 'un transistor PNP',
  'transistor-rate': 'deux diodes dos à dos (base trop épaisse)',
  pin: 'une diode « PIN » (pas calculée ici)',
  quatre: 'quatre couches ou plus (pas calculé ici)',
};

/** Les défis de l'atelier : verifier(etat) avec etat = { A, essais: {plus, moins}, base: {ferme, ouvert}, I } */
export const DEFIS = [
  { id: 'resistance', titre: 'Une résistance', but: 'Fabrique une barre qui laisse passer le courant dans les deux sens, puis essaie-la dans les deux sens.',
    verifier: (e) => e.A.sorte === 'resistance' && e.essais.plus && e.essais.moins },
  { id: 'meilleure', titre: 'La barre la plus conductrice', but: 'Fabrique la résistance qui laisse passer le plus de courant possible avec les 10 cases.',
    verifier: (e) => e.A.sorte === 'resistance' && e.A.dopage === 'n' && e.A.purs === 0 && e.essais.plus },
  { id: 'diode', titre: 'Une diode', but: 'Fabrique un composant qui laisse passer dans un sens et bloque dans l\'autre. Essaie les deux sens.',
    verifier: (e) => (e.A.sorte === 'diode' || e.A.sorte === 'led') && e.essais.passe && e.essais.bloque },
  { id: 'led', titre: 'Une LED rouge', but: 'Fabrique une diode qui fait de la lumière rouge, et allume-la.',
    verifier: (e) => e.A.sorte === 'led' && e.A.materiau === 'rouge' && e.essais.lumiere },
  { id: 'transistor', titre: 'Un transistor NPN', but: 'Fabrique un transistor NPN, puis ferme et ouvre son robinet (le courant de base).',
    verifier: (e) => e.A.sorte === 'npn' && e.base.ferme && e.base.ouvert },
];
