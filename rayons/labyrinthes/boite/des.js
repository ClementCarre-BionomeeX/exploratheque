// SPDX-License-Identifier: LGPL-3.0-or-later
// Les dés : pile ou face, dé des directions, dé à N faces, case au hasard, mur au hasard.
//
//   tirerDe(demande, aleatoire)  → une valeur (utilisé par le moteur pour « Regarder »)
//   creerDe({ de, titre, faces, parmi, nom, surLancer }) → un widget { el, lancer(), montrer(v), activer(oui) }
//
// Les sortes de dés (champ « de ») :
//   'piece'     valeurs 'pile' | 'face'
//   'direction' valeurs 'nord' | 'est' | 'sud' | 'ouest'
//   'nombre'    valeurs 1…faces          (faces = nombre ou fonction)
//   'case'      valeurs 0…faces−1 (une case) ou un élément de parmi
//   'mur'       un élément de parmi (une clé de mur « a-b »)

import { el } from '../../../commun/outils.js';
import { DIRECTION } from './modele.js';

export const SORTES = {
  piece: { titre: 'Pile ou face', valeurs: ['pile', 'face'], nom: (v) => (v === 'pile' ? 'Pile' : 'Face'), symbole: (v) => (v === 'pile' ? 'P' : 'F') },
  direction: { titre: 'Dé des directions', valeurs: ['nord', 'est', 'sud', 'ouest'], nom: (v) => v, symbole: (v) => DIRECTION[v].fleche },
  nombre: { titre: 'Dé', nom: (v) => String(v), symbole: (v) => String(v) },
  case: { titre: 'Case au hasard', nom: (v) => String(v), symbole: (v) => String(v) },
  mur: { titre: 'Mur au hasard', nom: (v) => String(v), symbole: () => '▮' },
};

/** Les faces possibles d'une demande de dé { de, faces?, parmi? } */
export function facesDe(d) {
  if (d.parmi) return d.parmi;
  const s = SORTES[d.de];
  if (s && s.valeurs) return s.valeurs;
  const n = typeof d.faces === 'function' ? d.faces() : (d.faces || 6);
  if (d.de === 'nombre') return Array.from({ length: n }, (_, i) => i + 1);
  return Array.from({ length: n }, (_, i) => i);
}

export function tirerDe(d, aleatoire = Math.random) {
  const f = facesDe(d);
  return f[Math.floor(aleatoire() * f.length)];
}

export function nomValeur(de, v) { return (SORTES[de] || SORTES.nombre).nom(v); }

/**
 * Un dé à toucher.
 * options : de (sorte), titre, faces / parmi (nombre, tableau ou fonction), nom(v) / symbole(v),
 *           surLancer(valeur, entree) où entree = { type: 'de', de, valeur, faces } est prête pour le journal.
 */
export function creerDe(options) {
  const sorte = SORTES[options.de] || SORTES.nombre;
  const nom = options.nom || sorte.nom;
  const symbole = options.symbole || sorte.symbole;
  const face = el('div', { class: 'de-face', 'aria-live': 'polite' }, '?');
  const legende = el('div', { class: 'de-legende' }, '');
  const bouton = el('button', { class: 'de-lancer', onclick: () => w.lancer() }, '🎲 Lancer');
  const titre = el('div', { class: 'de-titre' }, options.titre || sorte.titre);
  const boite = el('div', { class: `de de-${options.de}` }, titre, face, legende, bouton);
  let anim = null;
  const w = {
    el: boite,
    valeur: null,
    faces() {
      const parmi = typeof options.parmi === 'function' ? options.parmi() : options.parmi;
      const faces = typeof options.faces === 'function' ? options.faces() : options.faces;
      return facesDe({ de: options.de, parmi, faces });
    },
    lancer() {
      const f = w.faces();
      if (!f.length) return null;
      const v = f[Math.floor((options.aleatoire || Math.random)() * f.length)];
      w.montrer(v, true);
      if (options.surLancer) options.surLancer(v, { type: 'de', de: options.de, valeur: v, faces: f.length });
      return v;
    },
    /** Affiche une valeur (anime = petite animation de lancer) */
    montrer(v, anime = false) {
      w.valeur = v;
      boite.dataset.valeur = v === null || v === undefined ? '' : String(v);
      clearInterval(anim);
      const fin = () => {
        face.textContent = v === null || v === undefined ? '?' : symbole(v);
        legende.textContent = v === null || v === undefined ? '' : nom(v);
        boite.classList.toggle('vide', v === null || v === undefined);
      };
      if (!anime) return fin();
      const f = w.faces(); let k = 0;
      boite.classList.add('roule');
      anim = setInterval(() => {
        face.textContent = symbole(f[(k++) % f.length]);
        if (k > 6) { clearInterval(anim); boite.classList.remove('roule'); fin(); }
      }, 45);
    },
    activer(oui) { bouton.disabled = !oui; boite.classList.toggle('inactif', !oui); },
    cacherBouton(oui) { bouton.classList.toggle('cache', oui); },
  };
  w.montrer(null);
  return w;
}
