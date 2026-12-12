// SPDX-License-Identifier: LGPL-3.0-or-later
// Les calculs des planches « Faire bouger » et « À fabriquer » : engrenages, MLI (moyenne d'un signal tout ou rien),
// moteur pas à pas, servo, pont en H, modèle « trombones » de l'électroaimant, LED et sa résistance, rotor du moteur.
// Aucun nombre inventé : les valeurs physiques viennent de faits.js (V) ; les réglages des modèles jouets sont
// nommés ici et présentés comme tels dans les livres. Vérifié par tests/robots-moteurs-check.mjs.
import { V } from './faits.js';

// ---------------------------------------------------------------- Engrenages
/** Deux roues dentées : la menante (celle du moteur) a dentsA dents, la menée dentsB.
 *  vitesse = combien de tours fait la menée pendant que la menante fait 1 tour ; force = combien de fois la menée tourne plus fort. */
export function paire(dentsA, dentsB) {
  return { vitesse: dentsA / dentsB, force: dentsB / dentsA, inverse: true };
}

/** Un train : liste de roues sur des axes différents, chacune engrène la suivante (pas d'axes doubles).
 *  Seules la première et la dernière comptent pour la vitesse ; le sens change à chaque contact. */
export function train(dents) {
  const contacts = dents.length - 1;
  return { vitesse: dents[0] / dents[dents.length - 1], force: dents[dents.length - 1] / dents[0], memeSens: contacts % 2 === 0, contacts };
}

/** Un réducteur à étages : [[menante, menée], …], la menée d'un étage est sur le même axe que la menante du suivant. */
export function etages(paires) {
  let vitesse = 1;
  for (const [a, b] of paires) vitesse *= a / b;
  return { vitesse, force: 1 / vitesse, memeSens: paires.length % 2 === 0 };
}

/** Tours par minute à la sortie */
export const toursSortie = (toursEntree, rapportVitesse) => toursEntree * rapportVitesse;

/** Le défi des engrenages : trouver une paire parmi les roues proposées qui donne exactement le rapport demandé */
export const ROUES = [8, 12, 16, 20, 24, 36, 40, 48];
export function solutionsDefi(vitesseVoulue, roues = ROUES) {
  const s = [];
  for (const a of roues) for (const b of roues) if (Math.abs(a / b - vitesseVoulue) < 1e-9) s.push([a, b]);
  return s;
}

// ---------------------------------------------------------------- MLI (allumé / éteint très vite)
/** Tension moyenne d'un signal qui vaut `tension` pendant `rapport` (entre 0 et 1) de chaque période, 0 sinon */
export const tensionMoyenne = (tension, rapport) => tension * rapport;

/** Moyenne mesurée sur un signal échantillonné : vérifie la formule sur un vrai signal carré */
export function signalMLI(tension, rapport, periodes = 4, points = 100) {
  const t = [];
  for (let i = 0; i < periodes * points; i++) t.push((i % points) < Math.round(rapport * points) ? tension : 0);
  return t;
}
export const moyenne = (t) => t.reduce((a, b) => a + b, 0) / t.length;

// Modèle simple du moteur à courant continu sans charge : la vitesse est proportionnelle à la tension (le texte le dit).
// VITESSE_PAR_VOLT est un réglage de jouet (un petit moteur de jouet tourne à quelques milliers de tours par minute).
export const VITESSE_PAR_VOLT = 2000; // tours par minute par volt, réglage du modèle
export const vitesseMoteur = (tensionMoy) => VITESSE_PAR_VOLT * tensionMoy;

/** Le moteur a de l'inertie : sa vitesse suit lentement la tension (filtre du premier ordre). Renvoie la vitesse au fil du temps. */
export function suiviInertie(signal, constante = 60) {
  let v = 0; const r = [];
  for (const u of signal) { v += (VITESSE_PAR_VOLT * u - v) / constante; r.push(v); }
  return r;
}

// ---------------------------------------------------------------- Pont en H
// Disposition de Wikipédia : S1 en haut à gauche, S2 en bas à gauche, S3 en haut à droite, S4 en bas à droite ; le moteur au milieu.
/** etat = { S1, S2, S3, S4 } (true = fermé, le courant passe). */
export function pontH({ S1, S2, S3, S4 }) {
  if ((S1 && S2) || (S3 && S4)) return 'court-circuit';
  if (S1 && S4 && !S2 && !S3) return 'avant';
  if (S2 && S3 && !S1 && !S4) return 'arriere';
  if ((S1 && S3) || (S2 && S4)) return 'frein'; // les deux bornes du moteur reliées : il freine
  return 'libre';
}
/** La table de vérité complète : 16 lignes */
export function tableVerite() {
  const t = [];
  for (let n = 0; n < 16; n++) {
    const e = { S1: !!(n & 8), S2: !!(n & 4), S3: !!(n & 2), S4: !!(n & 1) };
    t.push({ ...e, resultat: pontH(e) });
  }
  return t;
}

// ---------------------------------------------------------------- Servo et pas à pas
/** Angle d'un servo selon la largeur de l'impulsion (ms) : 1,0 ms → 0°, 2,0 ms → toute la course (source : 90° pour un servo de 90°). */
export function angleServo(impulsion, course = 90) {
  const r = (impulsion - V.servoMin) / (V.servoMax - V.servoMin);
  return Math.max(0, Math.min(1, r)) * course;
}
export const impulsionPour = (angle, course = 90) => V.servoMin + (angle / course) * (V.servoMax - V.servoMin);
/** Part du temps où le fil de commande du servo est allumé */
export const rapportServo = (impulsion) => impulsion / V.servoPeriode;

export const anglePas = (pasParTour = V.pasParTour) => 360 / pasParTour;
export const pasPour = (angle, pasParTour = V.pasParTour) => Math.round(angle / anglePas(pasParTour));
/** Une imprimante : courroie qui avance de `mmParTour` mm à chaque tour du moteur */
export const mmParPas = (mmParTour, pasParTour = V.pasParTour) => mmParTour / pasParTour;

// ---------------------------------------------------------------- Électroaimant : le modèle des trombones
// Modèle jouet : le champ est proportionnel à N × I (source), jusqu'à la saturation (source) ; un clou de fer le renforce.
// Les trois réglages ci-dessous sont des choix du modèle (pas des mesures), annoncés comme tels dans le livre.
export const MODELE_TROMBONES = {
  parToursParPile: 0.05,  // trombones par tour de fil et par pile, avec le clou
  sansClou: 0.1,          // sans clou de fer, le même fil attire 10 fois moins (réglage)
  saturation: 12,         // le clou ne peut pas porter plus de trombones, quoi qu'on fasse
};
export function trombones(tours, piles, avecClou = true) {
  if (piles <= 0 || tours <= 0) return 0;
  const M = MODELE_TROMBONES;
  const brut = M.parToursParPile * tours * piles * (avecClou ? 1 : M.sansClou);
  return Math.floor(avecClou ? Math.min(brut, M.saturation) : brut);
}

// ---------------------------------------------------------------- LED et résistance
/** Résistance (ohms) pour que passe `courantMA` mA dans une LED qui « prend » `tensionLED` volts, avec `tensionPile` volts. */
export const resistanceLED = (tensionPile, tensionLED, courantMA) => (tensionPile - tensionLED) / (courantMA / 1000);
/** Courant (mA) avec une résistance donnée (modèle à seuil : la LED prend toujours sa tension, ou rien si la pile est trop faible). */
export function courantLED(tensionPile, tensionLED, ohms) {
  if (tensionPile <= tensionLED) return 0;
  return ((tensionPile - tensionLED) / ohms) * 1000;
}
/** Les valeurs de résistances qu'on trouve dans les boîtes (série E12 entre 10 et 1000 Ω) */
export const E12 = [10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82, 100, 120, 150, 180, 220, 270, 330, 390, 470, 560, 680, 820, 1000];
/** La plus petite résistance de la boîte qui ne laisse pas passer plus que `courantMA` */
export function resistanceBoite(tensionPile, tensionLED, courantMA) {
  const r = resistanceLED(tensionPile, tensionLED, courantMA);
  return E12.find((x) => x >= r - 1e-9);
}

// ---------------------------------------------------------------- Le rotor du moteur à une bobine
// Une bobine (un aimant qu'on allume) entre les deux pôles d'un aimant fixe. Son pôle nord est attiré par le sud de l'aimant fixe.
// Avec un courant fixe, la bobine s'arrête à 180° (pile en face : nord contre sud) : position d'équilibre.
// La force qui fait tourner vaut −sin(angle) × sens du courant. Le collecteur inverse le courant à chaque demi-tour.
export const SENS = { avec: 1 };
export function courantBobine(angle, avecCollecteur, sensPile = 1) {
  if (!avecCollecteur) return sensPile;
  // collecteur : le courant change de sens quand la bobine passe les positions « droites » (0 et 180°)
  const a = ((angle % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
  return (a < Math.PI ? 1 : -1) * sensPile;
}
export function couple(angle, courant) { return courant * Math.sin(angle); }

/** Fait avancer le rotor de dt (s). frottement : ralentit. Renvoie le nouvel état. Modèle jouet. */
export function pasRotor({ angle, vitesse }, { avecCollecteur, sensPile = 1, allume = true, dt = 1 / 60, force = 40, frottement = 2.2 }) {
  const i = allume ? courantBobine(angle, avecCollecteur, sensPile) : 0;
  const acc = force * couple(angle, i) - frottement * vitesse;
  const v = vitesse + acc * dt;
  return { angle: angle + v * dt, vitesse: v, courant: i };
}
/** Simule `secondes` et renvoie le nombre de tours faits (pour vérifier : sans collecteur, il ne fait pas de tour complet) */
export function toursApres(secondes, avecCollecteur, depart = 0.3) {
  let e = { angle: depart, vitesse: 0 };
  for (let k = 0; k < secondes * 60; k++) e = pasRotor(e, { avecCollecteur });
  return e.angle / (2 * Math.PI);
}

// ---------------------------------------------------------------- Engrenages à imprimer
// Le module m (source : m = p ÷ π, p = pas circulaire = π × diamètre ÷ nombre de dents) donne : diamètre primitif = m × dents.
export const diametrePrimitif = (module, dents) => module * dents;
/** Distance entre les deux axes de deux roues qui s'engrènent (mm) */
export const entraxe = (module, dentsA, dentsB) => (module * (dentsA + dentsB)) / 2;
