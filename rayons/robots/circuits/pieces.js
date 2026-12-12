// SPDX-License-Identifier: LGPL-3.0-or-later
// Les pièces du labo et leurs réglages de modèle. Les valeurs « sourcées » viennent de faits.js ;
// les autres sont des RÉGLAGES DU MODÈLE (choisis pour que le jeu ressemble au vrai), et les livres le disent.
import { F } from './faits.js';

/** Les piles proposées : tension sourcée, résistance interne = réglage du modèle (une vraie pile a quelques dixièmes d'ohm). */
export const PILES = {
  aa: { nom: 'pile ronde 1,5 V', E: F.pileAA.v, r: 0.2 },
  plate: { nom: 'pile plate 4,5 V', E: F.pilePlate.v, r: 0.6 },
  neuf: { nom: 'pile carrée 9 V', E: F.pile9V.v, r: 1.5 },
};

/** Tension de seuil des LED par couleur (réglage du modèle, choisi DANS la fourchette sourcée de faits.js : F.ledRouge…). */
export const SEUILS_LED = { rouge: 1.8, orange: 2.05, jaune: 2.15, verte: 2.2, bleue: 3.0 };
export const LED = {
  Ron: 10,                 // ohms : la pente de la LED allumée (réglage du modèle)
  Inormal: F.ledCourant.v / 1000, // ampères : le courant habituel d'une petite LED (sourcé : 20 mA)
  Igrille: 0.05,           // ampères : dans le labo, une LED grille au-delà de 50 mA (choix du jeu)
};
export const LAMPE = { R: 15, Unom: 4.5, Ugrille: 7.2 }; // une petite lampe faite pour une pile plate (réglage du modèle)
export const MOTEUR = { R: 10, Unom: 4.5 };              // un petit moteur de jouet (réglage du modèle)
export const BUZZER = { R: 150, Umin: 1.5 };             // sonne à partir de 1,5 V (réglage du modèle)
export const PHOTO = { Rlumiere: 1000, Rnoir: 100000 };  // photorésistance : 1 kΩ au soleil, 100 kΩ dans le noir (réglage du modèle)
export const POTENTIOMETRE = { Rmax: 10000 };
export const VALEURS_R = [10, 100, 220, 330, 470, 1000, 4700, 10000]; // les résistances de la boîte

/** « 4,7 kΩ », « 220 Ω » */
export function ohms(R) {
  const v = (x) => String(+x.toFixed(2)).replace('.', ',');
  if (R >= 1e6) return `${v(R / 1e6)} MΩ`;
  if (R >= 1000) return `${v(R / 1000)} kΩ`;
  return `${v(R)} Ω`;
}
/** « 1,5 V », « 0,02 V » */
export function volts(U, d = 2) {
  const a = Math.abs(U) < 5e-4 ? 0 : U;
  return `${String(+a.toFixed(d)).replace('.', ',')} V`;
}
/** « 20 mA », « 1,2 A », « 0 A » */
export function amperes(I) {
  const a = Math.abs(I);
  if (a < 1e-5) return '0 A';
  if (a < 1) return `${String(+(I * 1000).toFixed(a < 0.01 ? 2 : 1)).replace('.', ',')} mA`;
  return `${String(+I.toFixed(2)).replace('.', ',')} A`;
}

/** Transforme une pièce du labo en pièce pour le calculateur (solveur.js) */
export function versSolveur(p, a, b, c) {
  const base = { id: p.id, a, b, c };
  switch (p.type) {
    case 'pile': { const P = PILES[p.pile || 'aa']; return { ...base, type: 'pile', E: P.E, r: P.r }; }
    case 'led': return { ...base, type: 'led', seuil: SEUILS_LED[p.couleur || 'rouge'], Ron: LED.Ron, grillee: p.grillee };
    case 'diode': return { ...base, type: 'diode', seuil: 0.7, Ron: 1 };
    case 'resistance': return { ...base, type: 'resistance', R: p.R || 220 };
    case 'lampe': return { ...base, type: 'lampe', R: LAMPE.R, grillee: p.grillee };
    case 'moteur': return { ...base, type: 'moteur', R: MOTEUR.R };
    case 'buzzer': return { ...base, type: 'buzzer', R: BUZZER.R };
    case 'photoresistance': { const l = p.lumiere ?? 1; return { ...base, type: 'photoresistance', R: PHOTO.Rnoir * Math.pow(PHOTO.Rlumiere / PHOTO.Rnoir, l) }; }
    case 'potentiometre': return { ...base, type: 'potentiometre', R: Math.max(1, (p.position ?? 0.5) * POTENTIOMETRE.Rmax) };
    case 'amperemetre': return { ...base, type: 'amperemetre', R: 0.01 };
    default: return { ...base, type: p.type, ferme: p.ferme };
  }
}

/** Comment la pièce réagit (0 = rien, 1 = à fond) et si elle grille, d'après sa tension U et son courant I */
export function reaction(p, U, I) {
  switch (p.type) {
    case 'lampe': return { allume: Math.min(1, (U / LAMPE.Unom) ** 2), grille: Math.abs(U) > LAMPE.Ugrille };
    case 'led': return { allume: I > 1e-5 ? Math.min(1, 0.25 + 0.75 * I / LED.Inormal) : 0, grille: I > LED.Igrille };
    case 'moteur': return { allume: Math.min(1.5, Math.abs(U) / MOTEUR.Unom), sens: Math.sign(U) };
    case 'buzzer': return { allume: Math.abs(U) >= BUZZER.Umin ? 1 : 0 };
    default: return { allume: 0 };
  }
}
