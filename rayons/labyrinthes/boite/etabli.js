// SPDX-License-Identifier: LGPL-3.0-or-later
// L'établi : le plateau + seulement les widgets dont une méthode a besoin.
//
//   const e = creerEtabli({
//     des: [{ de: 'piece' }, { de: 'nombre', titre: 'Dé de la série', faces: (plateau) => plateau.liste.length }],
//     pile: { titre: 'La pile' } | false,
//     liste: { titre: 'La série', rangs: true } | false,
//     compteur: true | false,
//     surMur(a, b), surCase(i), surDe(valeur, entree, sorte),
//   });
//   zone.append(e.el);
//   e.montrer(plateau, decor);       // plateau + panneaux
//   e.barre                          // rangée où ajouter ses boutons
//   e.des.piece                      // le widget du dé (voir des.js)

import { el } from '../../../commun/outils.js';
import { nomCase } from './modele.js';
import { creerDessin } from './dessin.js';
import { creerDe } from './des.js';
import { creerPile, creerListe, creerCompteur } from './listes.js';

export function creerEtabli(cfg = {}) {
  let plateau = null;
  const nom = (c) => (plateau ? nomCase(plateau.lab, c) : String(c));
  const dessin = creerDessin({ surMur: cfg.surMur, surCase: cfg.surCase });
  const des = {};
  for (const d of cfg.des || []) {
    const nomDe = d.nom || (d.de === 'case' ? (v) => nom(v) : d.de === 'mur' ? (v) => String(v).split('-').map((x) => nom(Number(x))).join(' | ') : null);
    des[d.cle || d.de] = creerDe({
      ...d,
      nom: nomDe || undefined,
      symbole: d.symbole || (d.de === 'case' ? nomDe : undefined),
      // faces / parmi peuvent dépendre du plateau affiché : (plateau) => …
      faces: typeof d.faces === 'function' ? () => d.faces(plateau) : d.faces,
      parmi: typeof d.parmi === 'function' ? () => d.parmi(plateau) : d.parmi,
      surLancer: (v, entree) => cfg.surDe && cfg.surDe(v, entree, d.cle || d.de),
    });
  }
  const pile = cfg.pile ? creerPile({ ...cfg.pile, nom }) : null;
  const liste = cfg.liste ? creerListe({ ...cfg.liste, nom }) : null;
  const compteur = cfg.compteur ? creerCompteur(cfg.compteur === true ? {} : cfg.compteur) : null;
  const titre = el('div', { class: 'etabli-titre' }, cfg.titre || '');
  const info = el('div', { class: 'etabli-info' });
  const cote = el('div', { class: 'etabli-cote' },
    ...Object.values(des).map((w) => w.el), pile && pile.el, liste && liste.el, compteur && compteur.el);
  const barre = el('div', { class: 'etabli-barre rangee' });
  const racine = el('div', { class: 'etabli' },
    el('div', { class: 'etabli-haut' }, titre, info),
    el('div', { class: 'etabli-corps' }, dessin.el, cote),
    barre);
  return {
    el: racine, dessin, des, pile, liste, compteur, barre, cote,
    titre(t) { titre.textContent = t; },
    info(html) { info.innerHTML = html || ''; },
    montrer(p, decor = {}) {
      plateau = p;
      dessin.dessiner(p, decor);
      if (pile) pile.montrer(p.pile);
      if (liste) liste.montrer(p.liste);
      if (compteur) compteur.montrer(p.lab);
    },
    get plateau() { return plateau; },
  };
}
