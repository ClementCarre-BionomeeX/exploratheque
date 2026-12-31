// SPDX-License-Identifier: LGPL-3.0-or-later
// Planches « Faire bouger » et « À fabriquer » : les petits outils de dessin partagés par les dix livres.
//   appli(zone)            une appli vide (titre + corps) qu'on remplit à chaque page
//   figure(id, legende)    une photo de Commons avec son crédit sous l'image
//   schema(svg, w, h)      marque « schéma » dans le coin d'un dessin
//   securite(html)         encadré calme « ⚠️ À savoir »
//   pari, graphe, s, fixe  repris de la planche « Mesurer et modéliser » (mêmes règles de lecture des graphiques)
//   mot(m, def)            un mot expliqué (bulle)
//   etapes(liste, livre)   une liste à cocher (fiches à fabriquer), gardée dans la mémoire du livre
//   avantDeVoir(livre, options, { bloques, flous })  « hypothèse d'abord » : place « 🔬 Mon hypothèse » dans le texte
//                          (<div data-hypothese="id">) ; les commandes de l'appli qui montreraient la réponse restent
//                          bloquées (et les dessins floutés) jusqu'au verrou
import { el } from '../../../commun/outils.js';
import { placerHypothese } from '../../../commun/hypothese.js';
import { s, pari, graphe, fixe } from '../../science/modeles/dessins.js';
import CREDITS from './images/credits.js';

export { s, pari, graphe, fixe };

/**
 * Hypothèse d'abord (règle du 19/12) : « 🔬 Mon hypothèse » dans <div data-hypothese="id"> de la page de gauche.
 * `bloques` : boutons ou curseurs de l'appli désactivés jusqu'au verrou (ils montreraient la réponse) ;
 * `flous` : éléments floutés jusqu'au verrou ; `quandLibre()` : appelé au verrou (pour une commande qui n'est pas un bouton). Ils se libèrent au verrou (ou au retour sur la page, la manche étant remontrée).
 * Renvoie le composant (h.parier(v) pour les tests, h.etat).
 */
export function avantDeVoir(livre, options, { bloques = [], flous = [], quandLibre = null } = {}) {
  const b = bloques.filter(Boolean), f = flous.filter(Boolean);
  const liberer = () => {
    for (const x of b) { x.disabled = false; x.classList.remove('attend-hyp-rob'); x.removeAttribute('title'); }
    for (const x of f) x.classList.remove('flou-hyp-rob');
    if (quandLibre) quandLibre();
  };
  const bloquer = () => {
    for (const x of b) { x.disabled = true; x.classList.add('attend-hyp-rob'); x.title = 'Verrouille d\'abord ton hypothèse (page de gauche)'; }
    for (const x of f) x.classList.add('flou-hyp-rob');
  };
  bloquer();
  const h = placerHypothese(livre, { ...options, reveler: (v, x) => { liberer(); return options.reveler ? options.reveler(v, x) : undefined; } });
  const montrer = h.montrer;
  h.montrer = () => { montrer(); liberer(); };
  h.liberer = liberer;
  h.bloquer = bloquer; // pour une nouvelle manche (rejouer)
  if (livre.app) { livre.app.hyp = h; livre.app.hyps = { ...(livre.app.hyps || {}), [options.id]: h }; } // pour les tests
  return h;
}

export const mot = (m, def) => `<span class="mot" data-def="${def.replace(/"/g, '&quot;')}">${m}</span>`;

export function appli(zone) {
  const titre = el('h3', { class: 'titre-appli' });
  const corps = el('div', { class: 'corps-rob' });
  zone.append(titre, corps);
  return {
    zone, corps,
    titre(t) { titre.textContent = t; },
    vider() {
      clearInterval(this.minuteur); clearTimeout(this.attente); cancelAnimationFrame(this.anim);
      if (this.arret) { this.arret(); this.arret = null; }
      if (this.son) { try { this.son.stop(); } catch (e) { /* déjà arrêté */ } this.son = null; }
      corps.replaceChildren();
    },
  };
}

/** Une photo de la planche, avec son crédit (le zoom le reprend) */
export function figure(id, legende, { classe = '' } = {}) {
  const c = CREDITS[id];
  return el('figure', { class: `figure-rob ${classe}` },
    el('img', { src: `rayons/robots/moteurs/images/${c.fichier}`, alt: legende.replace(/<[^>]*>/g, ''), loading: 'lazy' }),
    el('figcaption', { html: `${legende} <small class="credit">Photo : ${c.auteur}, ${c.licence}, <a href="${c.page}" target="_blank" rel="noopener">Wikimedia Commons</a></small>` }));
}

/** Photo de la planche des cristaux : rien ('') tant que l'image n'est pas encore dans images/credits.js.
 * (Commons refusait les téléchargements depuis le serveur le 31/12 : les photos seront ajoutées ensuite.) */
export const photoPiezo = (id, legende) => (CREDITS[id] ? figure(id, legende) : '');

/** Petite marque « schéma » en bas à droite d'un dessin (un dessin simplifié, pas une photo) */
export function schema(svg, w, h) {
  svg.append(s('text', { x: w - 6, y: h - 6, 'text-anchor': 'end', class: 'marque-schema', texte: 'schéma' }));
  return svg;
}

export const securite = (html) => `<div class="securite-rob"><b>⚠️ À savoir</b> ${html}</div>`;
export const essai = (html) => `<div class="essai-rob">🧪 ${html}</div>`;

/** Grands nombres affichés côte à côte : [['étiquette', 'valeur'], …] */
export function grands(paires) {
  return el('div', { class: 'grands-rob' }, ...paires.map(([e, v]) => el('div', {}, e, el('b', { html: String(v) }))));
}

/** Liste d'étapes à cocher, gardée dans la mémoire du livre sous `cle` */
export function etapes(liste, livre, cle, quandTout) {
  const faits = new Set(livre.lire(cle, []));
  const ol = el('ol', { class: 'etapes-rob' });
  liste.forEach((t, i) => {
    const li = el('li', { class: faits.has(i) ? 'fait' : '' },
      el('button', { class: 'coche-rob', 'aria-pressed': String(faits.has(i)), 'aria-label': `étape ${i + 1} faite`, onclick: (e) => {
        if (faits.has(i)) faits.delete(i); else faits.add(i);
        e.currentTarget.setAttribute('aria-pressed', String(faits.has(i)));
        li.classList.toggle('fait', faits.has(i));
        livre.garder(cle, [...faits]);
        if (faits.size === liste.length && quandTout) quandTout();
      } }, '✓'),
      el('div', { html: t }));
    ol.append(li);
  });
  return ol;
}

/** Bouton « imprimer la fiche » (les fiches à fabriquer s'emportent à l'atelier) */
export const boutonImprimer = () => el('button', { class: 'petit imprimer-rob', onclick: () => window.print() }, '🖨️ Imprimer la fiche');

// ---------- Les pièces d'un dessin de circuit ----------
// Règle du rayon : ce qui est allumé (fil « courant ») forme toujours une boucle fermée qui passe par une pile.
// Une pièce dit où sont ses deux bornes (dans son propre repère) et si le courant la traverse en ce moment ;
// tests/chemins-courant.cjs s'en sert pour vérifier que rien d'allumé ne s'arrête en plein chemin.
/** Marque g comme une pièce (nom, bornes « x1,y1 x2,y2 », traversée ou pas, pile = source) ; renvoie g */
export function piece(g, nom, bornes, courant = false, source = false) {
  g.setAttribute('data-composant', nom); g.setAttribute('data-bornes', bornes);
  if (source) g.setAttribute('data-source', '');
  return parcourir(g, courant);
}
/** Le courant traverse (ou plus) la pièce g */
export function parcourir(g, courant) { g.setAttribute('data-aretes', courant ? g.getAttribute('data-bornes') : ''); return g; }

// ---------- Symboles électroniques simples (dessinés ici, en attendant le module partagé du rayon) ----------
/** Une pile verticale ou horizontale au point (x, y) : grand trait = +, petit trait = − */
export function symbolePile(x, y, { horizontal = true, etiquette = '', courant = false } = {}) {
  // horizontale : + à gauche ; verticale : + en haut (les signes restent droits, lisibles)
  const g = piece(s('g', { class: 'symbole-rob', transform: `translate(${x} ${y})` }), 'pile', horizontal ? '-4,0 4,0' : '0,-4 0,4', courant, true);
  if (horizontal) g.append(s('line', { x1: -4, y1: -16, x2: -4, y2: 16, class: 'plus' }), s('line', { x1: 4, y1: -9, x2: 4, y2: 9, class: 'moins' }),
    s('text', { x: -12, y: -18, class: 'signe', texte: '+' }), s('text', { x: 8, y: -12, class: 'signe', texte: '−' }));
  else g.append(s('line', { x1: -16, y1: -4, x2: 16, y2: -4, class: 'plus' }), s('line', { x1: -9, y1: 4, x2: 9, y2: 4, class: 'moins' }),
    s('text', { x: 18, y: -6, class: 'signe', texte: '+' }), s('text', { x: 12, y: 14, class: 'signe', texte: '−' }));
  if (etiquette) g.append(s('text', { x: 0, y: 32, 'text-anchor': 'middle', class: 'etiq-symbole', texte: etiquette }));
  return g;
}
/** Un moteur : un rond avec un M */
export function symboleMoteur(x, y, r = 18) {
  return s('g', { class: 'symbole-rob' }, s('circle', { cx: x, cy: y, r, class: 'corps-symbole' }), s('text', { x, y: y + 6, 'text-anchor': 'middle', class: 'lettre-symbole', texte: 'M' }));
}
