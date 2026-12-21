// SPDX-License-Identifier: LGPL-3.0-or-later
// Étapes sans navigateur de specs/labyrinthes/bizarre-1-automate-regle.feature : l'automate cellulaire
// (rayons/labyrinthes/boite/cellules.js).
import { Given, When, Then } from '@cucumber/cucumber';
import { imp, verifier, egal } from './monde.mjs';

const C = await imp('rayons/labyrinthes/boite/cellules.js');
const REGLE = Object.fromEntries(Object.values(C.REGLES).map((r) => [r.nom, r]));
const regle = (nom) => { if (!REGLE[nom]) throw new Error(`règle inconnue : « ${nom} »`); return REGLE[nom]; };
/** « C2 » → l'indice de la cellule (colonne en lettre, ligne en chiffre, 1 en haut) */
const indice = (g, nom) => g.index(nom.charCodeAt(0) - 65, Number(nom.slice(1)) - 1);

Given(/^une grille de cellules (\d+) × (\d+) avec des murs en (.+)$/, function (c, l, liste) {
  const g = new C.Cellules(+c, +l);
  for (const nom of liste.split(/, | et /)) g.mur[indice(g, nom.trim())] = 1;
  this.v.grille = g;
});
When(/^l'automate fait une génération avec la règle « (.+) »$/, function (nom) { this.v.grille = C.generation(this.v.grille, regle(nom)).grille; });
Then(/^la cellule ([A-Z]\d+) est (un mur|du sol)$/, function (nom, quoi) {
  egal(this.v.grille.mur[indice(this.v.grille, nom)], quoi === 'un mur' ? 1 : 0, `la cellule ${nom}`);
});
Then(/^la règle « (.+) » s'écrit « (.+) »$/, function (nom, ecrit) { egal(C.nomRegle(regle(nom)), ecrit, 'le nom de la règle'); });

When('ce labyrinthe est redessiné en cellules', function () { this.v.grille = C.versCellules(this.v.lab); });
Then(/^la grille de cellules fait (\d+) × (\d+)$/, function (c, l) { egal([this.v.grille.colonnes, this.v.grille.lignes], [+c, +l], 'la taille'); });
Then(/^elle a (\d+) cellules de sol : (\d+) cases et (\d+) passages$/, function (n, cases, passages) {
  egal(this.v.grille.nbSol, +n, 'le sol');
  egal([this.v.lab.n, this.v.lab.nbPassages], [+cases, +passages], 'les cases et les passages du labyrinthe');
});
Then(/^la mesure de cette grille trouve (\d+) morceaux? et (\d+) boucles?$/, function (m, b) {
  const r = C.mesurer(this.v.grille);
  egal([r.morceaux, r.nbBoucles], [+m, +b], 'la mesure');
});

/** Les mêmes graines que le livre (automateStats) : 101, 102, … sur une grille 31 × 31 */
When(/^l'automate pousse jusqu'au bout, avec la règle « (.+) », sur (\d+) graines différentes$/, function (nom, n) {
  this.v.pousses = [];
  for (let g = 1; g <= +n; g++) {
    const r = C.pousser(C.semer(31, 31, 100 + g, 'carre'), regle(nom), 120);
    this.v.pousses.push(r.images[r.images.length - 1].grille);
  }
});
Then(/^aucun des (\d+) labyrinthes n'est tout relié et sans boucle$/, function (n) {
  egal(this.v.pousses.length, +n, 'le nombre de labyrinthes');
  egal(this.v.pousses.map((g) => C.mesurer(g)).filter((m) => m.relie && m.nbBoucles === 0).length, 0, 'les labyrinthes parfaits');
});
const CHOIX = { 'la tresse': 'tresse', 'couper les boucles': 'couper' };
When(/^chaque labyrinthe est réparé avec le choix « (.+) »$/, function (choix) {
  verifier(CHOIX[choix], `choix inconnu : « ${choix} »`);
  this.v.repares = this.v.pousses.map((g) => { const t = C.toutReparer(g, CHOIX[choix]); return { avant: C.mesurer(t.etapes[2]), apres: C.mesurer(t.etapes[4]) }; });
});
Then(/^les (\d+) labyrinthes réparés sont tout reliés, avec un chemin de l'entrée à la sortie$/, function (n) {
  egal(this.v.repares.filter((r) => r.apres.relie && r.apres.chemin && r.apres.chemin.length > 10).length, +n, 'les labyrinthes reliés avec un chemin');
});
Then(/^chaque labyrinthe réparé a au plus (\d+) (culs-de-sac|boucles), alors qu'il en avait au moins (\d+) avant ce choix$/, function (max, quoi, min) {
  const val = (m) => (quoi === 'boucles' ? m.nbBoucles : m.culsDeSac.length);
  egal(this.v.repares.filter((r) => val(r.apres) > +max).length, 0, `les labyrinthes réparés qui ont plus de ${max} ${quoi}`);
  egal(this.v.repares.filter((r) => val(r.avant) < +min).length, 0, `les labyrinthes qui avaient moins de ${min} ${quoi} avant`);
});
Then(/^chaque labyrinthe réparé a au moins (\d+) (culs-de-sac|boucles)$/, function (min, quoi) {
  const val = (m) => (quoi === 'boucles' ? m.nbBoucles : m.culsDeSac.length);
  egal(this.v.repares.filter((r) => val(r.apres) < +min).length, 0, `les labyrinthes réparés qui ont moins de ${min} ${quoi}`);
});
