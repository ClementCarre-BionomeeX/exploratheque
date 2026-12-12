// SPDX-License-Identifier: LGPL-3.0-or-later
// =====================================================================
//  Grille de tous les cas pour deux dés
// =====================================================================
//   Une ligne par face du dé A, une colonne par face du dé B ;
//   chaque case montre ce que donne la règle pour ces deux faces.
//
//   (aide « ❓ Comment lire cette grille » sous la grille ; aideNoms: ['dé rouge', 'dé bleu'], aideCouleurs: 'phrase')
//   const g = creerGrille(zone, { deA: 6, deB: 6, regle: 'somme', titre,
//                                  etiquette(v), couleur(v) → css, surClic({a, b, valeur}) });
//   g.changer({ deA, deB, regle })   change les dés ou la règle
//   g.allumer([a, b])                fait briller la case d'un lancer
//   g.surligner(test)                entoure les cases dont la valeur vérifie test(v) (null = rien)
//   g.compter(test)                  nombre de cases qui vérifient test(v)
// =====================================================================
import { el } from '../../../commun/outils.js';
import { faces, nomDe, regleDe } from './des.js';
import { couleurValeur } from './ui.js';
import { aideLecture, changerAide } from '../../graphiques/lecture.js';

export function creerGrille(zone, options) {
  const o = { deA: 6, deB: 6, regle: 'somme', ...options };
  let cellules = [];
  let surligne = null;
  const racine = el('div', { class: 'grille-des' });
  const aide = aideLecture([], { titre: 'Comment lire cette grille' });
  zone.append(racine, aide);

  function construire() {
    const fa = faces(o.deA), fb = faces(o.deB);
    const r = regleDe(o.regle);
    const valeurs = [];
    for (const a of fa) for (const b of fb) valeurs.push(r.calcul([a, b]));
    const min = Math.min(...valeurs), max = Math.max(...valeurs);
    const taille = Math.max(fa.length, fb.length);
    const tableau = el('table', { class: `grille-table t${taille > 12 ? 'xs' : taille > 8 ? 's' : 'm'}` });
    const tete = el('tr', {}, el('th', { class: 'coin' }, el('span', { class: 'coin-a' }, o.nomA || nomDe(o.deA)), el('span', { class: 'coin-b' }, o.nomB || nomDe(o.deB))));
    fb.forEach((b) => tete.append(el('th', { class: 'face-b' }, String(b))));
    tableau.append(tete);
    cellules = [];
    fa.forEach((a, i) => {
      const ligne = el('tr', {}, el('th', { class: 'face-a' }, String(a)));
      fb.forEach((b, j) => {
        const v = r.calcul([a, b]);
        const td = el('td', {
          'data-v': String(v),
          style: { background: o.couleur ? o.couleur(v) : couleurValeur(v, min, max) },
          onclick: () => o.surClic && o.surClic({ a, b, valeur: v, i, j }),
        }, o.etiquette ? o.etiquette(v) : String(v));
        cellules.push({ a, b, i, j, v, td });
        ligne.append(td);
      });
      tableau.append(ligne);
    });
    racine.replaceChildren(o.titre ? el('div', { class: 'etiquette grille-titre' }, o.titre) : '', tableau);
    const [nomA, nomB] = o.aideNoms || [`1er dé (${nomDe(o.deA)})`, `2e dé (${nomDe(o.deB)})`];
    changerAide(aide, [
      `<b>Chaque ligne</b> est une face du <b style="color:#8f2f2a">${nomA}</b> : son nombre est écrit à gauche, sur fond rose.`,
      `<b>Chaque colonne</b> est une face du <b style="color:#1d4c85">${nomB}</b> : son nombre est écrit en haut, sur fond bleu.`,
      `La <b>case</b> où une ligne croise une colonne montre ce que donnent ces deux faces ensemble${o.regle === 'somme' ? ' (ici, leur somme)' : ''}.`,
      `Il y a ${fa.length} × ${fb.length} = <b>${fa.length * fb.length} cases</b>, et elles ont <b>toutes la même chance</b> : compter des cases, c'est compter des chances.`,
      o.aideCouleurs || 'Les couleurs des cases aident seulement l\'œil : même couleur = même résultat.',
    ]);
    appliquerSurlignage();
  }

  function appliquerSurlignage() {
    for (const c of cellules) {
      const oui = !!(surligne && surligne(c.v));
      c.td.classList.toggle('surligne', oui);
      c.td.classList.toggle('eteint', !!surligne && !oui);
    }
  }

  const api = {
    racine,
    changer(nouv) { Object.assign(o, nouv); construire(); },
    /** Fait briller la case du lancer. tirage = [a, b] ou index {i, j} */
    allumer(valeurs, index) {
      for (const c of cellules) c.td.classList.remove('allume');
      let cible = index ? cellules.find((c) => c.i === index.i && c.j === index.j) : null;
      if (!cible) cible = cellules.find((c) => c.a === valeurs[0] && c.b === valeurs[1]);
      if (cible) { void cible.td.offsetWidth; cible.td.classList.add('allume'); }
    },
    surligner(test) { surligne = test; appliquerSurlignage(); },
    compter(test) { return cellules.filter((c) => test(c.v)).length; },
    get total() { return cellules.length; },
    aide,
  };
  construire();
  return api;
}
