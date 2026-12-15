// SPDX-License-Identifier: LGPL-3.0-or-later
// Les programmes de référence des défis de « Programmer mon processeur » (vague 5), écrits en blocs-lignes.
// Ils restent dans les tests (le site ne donne jamais la solution) : tests/robots-logique-check.mjs les fait juger et
// tourner sur le processeur en portes ; tests/robots-logique.cjs les pose bloc par bloc, au geste.
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { L } = await import(pathToFileURL(path.join(RACINE, 'rayons/robots/logique/assembleur.js')));

export const SOLUTIONS_BLOCS = {
  compter: [L.etiquette('boucle'), L.charger(13), L.ajouter(14), L.ranger(13), L.afficher(), L.enlever(15), L.siZero('fin'), L.aller('boucle'),
    L.etiquette('fin'), L.stop(), L.donnee(0, 13), L.donnee(1, 14), L.donnee(5, 15)],
  somme: [L.charger(14), L.ajouter(15), L.afficher(), L.stop(), L.donnee(30, 14), L.donnee(12, 15)],
  liste: [L.charger(13), L.ajouter(14), L.ajouter(15), L.afficher(), L.stop(), L.donnee(10, 13), L.donnee(20, 14), L.donnee(12, 15)],
  multiplier: [L.etiquette('boucle'), L.charger(15), L.siZero('fin'), L.enlever(11), L.ranger(15), L.charger(12), L.ajouter(14), L.ranger(12), L.aller('boucle'),
    L.etiquette('fin'), L.charger(12), L.afficher(), L.stop(), L.donnee(1, 11), L.donnee(0, 12), L.donnee(6, 14), L.donnee(4, 15)],
  rebours: [L.charger(15), L.etiquette('boucle'), L.afficher(), L.siZero('fin'), L.enlever(14), L.aller('boucle'), L.etiquette('fin'), L.stop(),
    L.donnee(1, 14), L.donnee(5, 15)],
};

/** Les défis de « Ma souris a un processeur » (le processeur labyrinthe, étape A) */
export const SOLUTIONS_SOURIS = {
  couloir: [L.etiquette('boucle'), L.fromage(), L.siZero('fin'), L.avancer(), L.aller('boucle'), L.etiquette('fin'), L.stop()],
  virage: [L.etiquette('boucle'), L.fromage(), L.siZero('fin'), L.regarder('devant'), L.siZero('avance'), L.droite(), L.etiquette('avance'), L.avancer(), L.aller('boucle'),
    L.etiquette('fin'), L.stop()],
  // la main droite sur le mur : 12 cases
  'main-droite': [L.etiquette('boucle'), L.fromage(), L.siZero('fin'), L.regarder('droite'), L.siZero('droite'), L.regarder('devant'), L.siZero('avance'), L.gauche(), L.aller('boucle'),
    L.etiquette('droite'), L.droite(), L.etiquette('avance'), L.avancer(), L.aller('boucle'), L.etiquette('fin'), L.stop()],
  // compter ses pas dans un couloir ou un virage : 13 instructions + 2 données = 15 cases
  compter: [L.etiquette('boucle'), L.fromage(), L.siZero('fin'), L.regarder('devant'), L.siZero('avance'), L.droite(), L.etiquette('avance'), L.avancer(),
    L.charger(14), L.ajouter(15), L.ranger(14), L.aller('boucle'), L.etiquette('fin'), L.charger(14), L.afficher(), L.stop(), L.donnee(0, 14), L.donnee(1, 15)],
};
