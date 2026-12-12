// SPDX-License-Identifier: LGPL-3.0-or-later
// Faire tourner une MÉTHODE (un algorithme de fabrication) pas à pas.
//
// Une méthode est un objet :
//   {
//     id: 'arbre-binaire', nom: 'L\'arbre binaire',
//     des: ['piece'],                  // les dés dont elle a besoin (voir des.js)
//     preparer(plateau) { … },         // met le plateau dans l'état de départ
//     *etapes(plateau) { … },          // l'algorithme de référence, étape par étape (voir plus bas)
//     appliquer(plateau, action) { … } // ses gestes à elle (renvoie true si elle a traité l'action)
//     decrire(lab, action) { … }       // phrase pour ses gestes à elle (sinon null)
//   }
//
// etapes() est un GÉNÉRATEUR. Il lit le plateau et « yield » une étape à la fois :
//   - une action : yield { type: 'casser', a, b, texte: 'Pourquoi on fait ça.' }
//     → le moteur l'applique au plateau avant de reprendre le générateur ;
//   - un dé :      const v = yield { type: 'de', de: 'piece', texte: 'On lance la pièce.' }
//     → le moteur renvoie la valeur tirée (au hasard pour « Regarder », celle de l'enfant pour le juge).
//   Une action peut porter facultatif: true (ex. reculer jusqu'au bout quand tout est visité) :
//   le juge accepte qu'on s'arrête avant.

import { Plateau, appliquerBase, decrireBase } from './modele.js';
import { tirerDe } from './des.js';

export function nouveauPlateau(methode, colonnes, lignes) {
  const p = new Plateau(colonnes, lignes);
  if (methode.preparer) methode.preparer(p);
  return p;
}

export function appliquer(methode, p, action) {
  if (methode.appliquer && methode.appliquer(p, action)) return;
  appliquerBase(p, action);
}

export function decrire(methode, lab, action) {
  return (methode.decrire && methode.decrire(lab, action)) || decrireBase(lab, action);
}

/**
 * Déroule toute la méthode avec un hasard donné et renvoie le « film » :
 * [{ plateau, etape, valeur }] — la première image est le départ (etape = null).
 * aleatoire : fonction () => nombre dans [0, 1[ (Math.random ou hasardGraine(…)).
 */
export function derouler(methode, colonnes, lignes, aleatoire = Math.random, max = 5000) {
  const p = nouveauPlateau(methode, colonnes, lignes);
  const images = [{ plateau: p.copie(), etape: null }];
  const gen = methode.etapes(p);
  let r = gen.next();
  while (!r.done && images.length < max) {
    const e = r.value;
    if (e.type === 'de') {
      const v = tirerDe(e, aleatoire);
      images.push({ plateau: p.copie(), etape: e, valeur: v });
      r = gen.next(v);
    } else {
      appliquer(methode, p, e);
      images.push({ plateau: p.copie(), etape: e });
      r = gen.next();
    }
  }
  p.fini = true; p.courante = null;
  return { images, plateau: p };
}
