// SPDX-License-Identifier: LGPL-3.0-or-later
// Petits panneaux : la pile, la liste « à visiter » (ou la série), le compteur magique.
//   creerPile({ titre, nom })     → { el, montrer(cases) }   le haut de la pile est en haut
//   creerListe({ titre, nom })    → { el, montrer(cases) }
//   creerCompteur()               → { el, montrer(lab) }     passages / cases − 1

import { el } from '../../../commun/outils.js';
import { analyser } from './modele.js';

export function creerPile({ titre = 'La pile', nom = String, vide = 'vide' } = {}) {
  const corps = el('div', { class: 'pile-corps' });
  const boite = el('div', { class: 'panneau pile' }, el('div', { class: 'panneau-titre' }, titre), corps);
  return {
    el: boite,
    montrer(cases) {
      boite.dataset.taille = cases.length;
      if (!cases.length) { corps.replaceChildren(el('div', { class: 'pile-vide' }, vide)); return; }
      const montres = cases.slice(-8).reverse();
      const lignes = montres.map((c, k) => el('div', { class: `pile-case${k === 0 ? ' haut' : ''}` }, nom(c), k === 0 ? el('small', {}, ' ← haut') : null));
      if (cases.length > 8) lignes.push(el('div', { class: 'pile-plus' }, `… et ${cases.length - 8} dessous`));
      corps.replaceChildren(...lignes);
    },
  };
}

export function creerListe({ titre = 'À visiter', nom = String, vide = 'vide', rangs = false } = {}) {
  const corps = el('div', { class: 'liste-corps' });
  const boite = el('div', { class: 'panneau liste' }, el('div', { class: 'panneau-titre' }, titre), corps);
  return {
    el: boite,
    montrer(cases) {
      boite.dataset.taille = cases.length;
      if (!cases.length) { corps.replaceChildren(el('span', { class: 'pile-vide' }, vide)); return; }
      corps.replaceChildren(...cases.map((c, k) => el('span', { class: 'liste-case' }, rangs ? el('small', {}, `${k + 1}. `) : null, nom(c))));
    },
  };
}

export function creerCompteur({ titre = 'Compteur magique' } = {}) {
  const corps = el('div', { class: 'compteur-corps' });
  const boite = el('div', { class: 'panneau compteur' }, el('div', { class: 'panneau-titre' }, titre), corps);
  return {
    el: boite,
    montrer(lab) {
      const a = analyser(lab);
      const etat = a.passages === a.cible ? 'juste' : a.passages > a.cible ? 'trop' : 'manque';
      boite.dataset.etat = etat;
      corps.innerHTML = `<div class="compteur-ligne"><span>Passages</span><b>${a.passages}</b></div>`
        + `<div class="compteur-ligne"><span>Cases − 1</span><b>${a.cible}</b></div>`
        + `<div class="compteur-verdict">${etat === 'juste' ? '= pile ce qu\'il faut' : etat === 'trop' ? `${a.passages - a.cible} de trop` : `il en manque ${a.cible - a.passages}`}</div>`;
    },
  };
}
