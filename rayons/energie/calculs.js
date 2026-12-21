// SPDX-License-Identifier: LGPL-3.0-or-later
// Rayon ⚡ L'énergie : tous les calculs de physique, sans dessin (vérifiés par tests/energie-check.mjs).
import { F } from './faits.js';

export const G = F.gravite.v;                       // 9,80665 m/s²
export const KCAL = F.kcal.v;                       // 4 184 J
export const KWH = F.kwh.v;                         // 3,6 millions de J
export const EV = F.ev.v;                           // 1,602 × 10⁻¹⁹ J
export const NA = F.avogadro.v;                     // 6,022 × 10²³
export const EAU = F.eau.v;                         // 4 184 J pour 1 kg d'eau et 1 °C
export const ZERO_C = F.kelvin.v;                   // 273,15

/** Énergie de hauteur : masse (kg) × g × hauteur (m) */
export const hauteur = (m, h) => m * G * h;
/** Énergie de mouvement : ½ × masse × vitesse² */
export const mouvement = (m, v) => 0.5 * m * v * v;
/** La vitesse en bas d'une chute de h mètres (sans frottement) : toute la hauteur devient mouvement */
export const vitesseChute = (h) => Math.sqrt(2 * G * h);
/** Watts × secondes = joules */
export const energie = (watts, secondes) => watts * secondes;
export const versKwh = (j) => j / KWH;
export const versKcal = (j) => j / KCAL;
/** kJ/mol → énergie pour UN atome (en J) puis en eV */
export const kjMolVersJ = (kjmol) => (kjmol * 1000) / NA;
export const kjMolVersEv = (kjmol) => kjMolVersJ(kjmol) / EV;
/** Chauffer de l'eau : masse (kg) × 4 184 × écart (°C) */
export const chaufferEau = (kg, deltaT) => kg * EAU * deltaT;
/** Rendement : utile ÷ reçu */
export const rendement = (utile, recu) => utile / recu;
/** Celsius → kelvin */
export const kelvin = (c) => c + ZERO_C;
/** Rendement maximal de Carnot (températures en °C) : 1 − T froid ÷ T chaud, en kelvins */
export const carnot = (chaudC, froidC) => Math.max(0, 1 - kelvin(froidC) / kelvin(chaudC));

/** Une chaîne de convertisseurs : l'énergie au départ, chaque maillon garde `r` (0 à 1) ; renvoie les étapes */
export function chaine(depart, rendements) {
  const etapes = [];
  let e = depart;
  for (const r of rendements) { const sortie = e * r; etapes.push({ entree: e, sortie, perte: e - sortie }); e = sortie; }
  return { etapes, fin: e, pertes: depart - e, total: rendements.reduce((a, r) => a * r, 1) };
}
/** Ce qu'il faut au départ pour obtenir `but` au bout de la chaîne */
export const departPour = (but, rendements) => but / rendements.reduce((a, r) => a * r, 1);

// ---------- La rampe (un arc de cercle) : hauteur ↔ vitesse, et un peu de chaleur par frottement ----------
/**
 * État : { a (angle, rad, 0 = en bas), w (vitesse angulaire) }. R : rayon (m), m : masse (kg), frottement : c (1/s).
 * Équation : a'' = −(g/R) sin a − c a'. La chaleur produite est ce qui manque : E0 − hauteur − mouvement.
 */
export function rampe({ R = 4, m = 30, a0 = 1.2, frottement = 0 } = {}) {
  let a = a0, w = 0, t = 0;
  const f = (aa, ww) => [ww, -(G / R) * Math.sin(aa) - frottement * ww];
  const Eh = () => m * G * R * (1 - Math.cos(a));
  const Em = () => 0.5 * m * (R * w) ** 2;
  const E0 = m * G * R * (1 - Math.cos(a0));
  return {
    pas(dt) { // Runge-Kutta d'ordre 4
      const [k1a, k1w] = f(a, w);
      const [k2a, k2w] = f(a + (dt / 2) * k1a, w + (dt / 2) * k1w);
      const [k3a, k3w] = f(a + (dt / 2) * k2a, w + (dt / 2) * k2w);
      const [k4a, k4w] = f(a + dt * k3a, w + dt * k3w);
      a += (dt / 6) * (k1a + 2 * k2a + 2 * k3a + k4a); w += (dt / 6) * (k1w + 2 * k2w + 2 * k3w + k4w); t += dt;
    },
    get a() { return a; }, get t() { return t; },
    get hauteur() { return R * (1 - Math.cos(a)); },
    energies() { const h = Eh(), mv = Em(); return { hauteur: h, mouvement: mv, chaleur: Math.max(0, E0 - h - mv), total: E0 }; },
  };
}

// ---------- Compter les façons (entropie) ----------
/** Nombre de façons de choisir k parmi n (exact, BigInt) */
export function combinaisons(n, k) {
  if (k < 0 || k > n) return 0n;
  k = Math.min(k, n - k);
  let r = 1n;
  for (let i = 1; i <= k; i++) r = (r * BigInt(n - k + i)) / BigInt(i);
  return r;
}
/** Toutes les façons de ranger n particules à gauche ou à droite : 2ⁿ */
export const toutesFacons = (n) => 2n ** BigInt(n);
/** Probabilité d'avoir exactement k particules à gauche (chacune a une chance sur deux) */
export const probaGauche = (n, k) => Number(combinaisons(n, k)) / Math.pow(2, n);
/** Un grand entier écrit « 1,01 × 10²⁹ » : sa mantisse et son exposant */
export function ordre(big) {
  const t = big.toString();
  return { mantisse: Number(`${t[0]}.${t.slice(1, 4)}`), exposant: t.length - 1 };
}
/**
 * La boîte à deux compartiments (modèle des urnes d'Ehrenfest) : à chaque pas, une particule prise au hasard passe de l'autre côté.
 * Le temps moyen pour revenir à « toutes à gauche » est 2ⁿ pas (théorème de Kac : 1 ÷ la probabilité de cet état).
 */
export function boite(n, alea = Math.random) {
  const gauche = new Array(n).fill(true);
  let nG = n, pas = 0;
  return {
    get nG() { return nG; }, get pas() { return pas; }, gauche,
    bouger() { const i = Math.floor(alea() * n); gauche[i] = !gauche[i]; nG += gauche[i] ? 1 : -1; pas++; return i; },
    /** change de côté la bille i (pour rejouer un film à l'envers) */
    basculer(i) { gauche[i] = !gauche[i]; nG += gauche[i] ? 1 : -1; },
  };
}
export const retourMoyen = (n) => 2 ** n;

/** Deux blocs qui échangent des grains d'énergie au hasard (un modèle très simple de la chaleur) */
export function deuxBlocs(nA, nB, eA, eB, alea = Math.random) {
  // chaque bloc a nA (nB) atomes ; les grains vont d'un atome à un voisin au hasard, y compris d'un bloc à l'autre
  const atomes = [...new Array(nA).fill(0), ...new Array(nB).fill(0)];
  for (let k = 0; k < eA; k++) atomes[Math.floor(alea() * nA)]++;
  for (let k = 0; k < eB; k++) atomes[nA + Math.floor(alea() * nB)]++;
  return {
    atomes,
    get eA() { return atomes.slice(0, nA).reduce((a, b) => a + b, 0); },
    get eB() { return atomes.slice(nA).reduce((a, b) => a + b, 0); },
    pas() {
      const i = Math.floor(alea() * atomes.length);
      if (!atomes[i]) return;
      const j = Math.floor(alea() * atomes.length);
      atomes[i]--; atomes[j]++;
    },
  };
}
/** Le mélange de deux eaux : température finale (masses en kg, températures en °C) */
export const melange = (m1, t1, m2, t2) => (m1 * t1 + m2 * t2) / (m1 + m2);
