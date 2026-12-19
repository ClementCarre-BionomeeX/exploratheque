// SPDX-License-Identifier: LGPL-3.0-or-later
// Petits morceaux partagés par les livres de la planche « L'électricité ».
import { el } from '../../../commun/outils.js';
import { appli as appliSci, pari, s } from '../../science/modeles/dessins.js';
import { placerHypothese, hypothese, noterHypothese } from '../../../commun/hypothese.js';

export { pari, s, placerHypothese, hypothese, noterHypothese };

/** Une appli vide (titre + corps) qu'on remplit à chaque page ; vider() arrête aussi le bac à sable en cours
 *  et les gestes à retardement lancés par plusTard (un « Montre-moi » en plusieurs temps ne déborde pas sur la page suivante). */
export function appli(zone) {
  const a = appliSci(zone);
  a.corps.classList.add('corps-elec');
  const viderSci = a.vider.bind(a);
  const attentes = new Set();
  a.plusTard = (f, ms) => { const t = setTimeout(() => { attentes.delete(t); f(); }, ms); attentes.add(t); };
  a.vider = function vider() { for (const t of attentes) clearTimeout(t); attentes.clear(); if (this.bac) { this.bac.detruire(); this.bac = null; } liberer(this.corps); this.hyp = null; viderSci(); };
  return a;
}

// ---------- « Hypothèse d'abord » (règle de Clément du 19/12) ----------
const MESSAGE_ATTENTE = '🔬 Fais d\'abord ton hypothèse (page de gauche), puis l\'appli s\'ouvre.';
/** Bloque une zone de l'appli (on ne peut ni toucher ni voir le résultat) tant que l'hypothèse n'est pas verrouillée.
 *  flou : cache aussi ce qui s'y voit (une réponse visible). Renvoie la fonction qui la libère. */
export function attendre(zone, { flou = false, message = MESSAGE_ATTENTE } = {}) {
  zone.classList.add('avant-hyp-elec');
  zone.classList.toggle('flou-hyp-elec', flou);
  zone.dataset.attente = message;
  zone.inert = true;
  return () => liberer(zone);
}
function liberer(zone) {
  zone.classList.remove('avant-hyp-elec', 'flou-hyp-elec');
  delete zone.dataset.attente;
  zone.inert = false;
}

/**
 * Une hypothèse dans la page de gauche (<div data-hypothese="id">) qui garde l'appli bloquée jusqu'au verrou.
 * options : celles de « Mon hypothèse » (commun/hypothese.js) ; reveler(pari, x) montre le résultat dans l'appli.
 * zone (défaut app.corps) : ce qui reste bloqué avant le verrou (null : rien) ; flou : le cacher aussi.
 * Renvoie le composant ; app.hyp.montrer() est le « Montre-moi » (réponse montrée, rien de noté, appli libérée).
 */
export function hypotheseAvant(app, livre, options, { zone = app.corps, flou = false } = {}) {
  const liberer_ = zone ? attendre(zone, { flou }) : () => {};
  const h = placerHypothese(livre, { rejouer: false, ...options, reveler: async (v, x) => { liberer_(); return options.reveler ? options.reveler(v, x) : undefined; } });
  const montrer = h.montrer;
  h.montrer = () => {
    if (h.etat === 'question') { montrer(); livre.signaler(`hypothese-${options.id}`, { montre: true }); }
    liberer_();
  };
  app.hyp = h;
  return h;
}

/** <span class="mot"> : un mot expliqué dans une bulle */
export const mot = (m, def) => `<span class="mot" data-def="${def.replace(/"/g, '&quot;')}">${m}</span>`;
/** Encadré sécurité (calme, factuel) */
export const securite = (html) => `<div class="securite-elec">${html}</div>`;
/** Encadré « c'est un modèle » */
export const modele = (html) => `<div class="modele-elec">${html}</div>`;
/** Une phrase dans l'appli */
export const phrase = (html, classe = 'q-sci') => el('div', { class: classe, html });

/** Les mots qui reviennent dans plusieurs livres */
export const MOTS = {
  electron: mot('électron', 'Un grain minuscule, plus petit qu\'un atome, qui porte une charge « moins ». Dans un fil de métal, certains électrons peuvent se promener d\'atome en atome.'),
  electrons: mot('électrons', 'Des grains minuscules, plus petits que des atomes, qui portent une charge « moins ». Dans un fil de métal, certains peuvent se promener d\'atome en atome.'),
  courant: mot('courant', 'Des électrons qui avancent tous ensemble dans le même sens, dans un fil. On le mesure en ampères (A).'),
  tension: mot('tension', 'La « poussée » que donne la pile pour faire avancer le courant. On la mesure en volts (V).'),
  circuit: mot('circuit', 'Un chemin fermé, une boucle, par où le courant peut partir de la pile et y revenir.'),
  conducteur: mot('conducteur', 'Une matière qui laisse bien passer le courant : les métaux, comme le cuivre des fils.'),
  isolant: mot('isolant', 'Une matière qui ne laisse presque pas passer le courant : le plastique, le verre, le caoutchouc, le papier.'),
  resistance: mot('résistance', 'Une pièce qui freine le courant (et le mot veut aussi dire « à quel point ça freine »). On la mesure en ohms (Ω).'),
  led: mot('LED', 'Une petite lumière électronique (en anglais <i>light-emitting diode</i>, diode qui fait de la lumière). Elle ne laisse passer le courant que dans un sens.'),
  modele: mot('modèle', 'Une image simplifiée qui imite un morceau du monde pour comprendre ou prévoir. Elle oublie des détails exprès : elle est utile mais jamais tout à fait vraie.'),
  multimetre: mot('multimètre', 'Un appareil de mesure avec deux fils (un rouge, un noir) : il mesure une tension en volts, un courant en ampères…'),
  schema: mot('schéma', 'Un dessin simplifié où chaque pièce est remplacée par un petit symbole, et les fils par des traits droits.'),
};

/** Liens vers les autres livres et rayons (on ne recopie pas : on renvoie) */
export const LIENS = {
  modeles: '<a href="livre.html?l=science/modeles">« Tous les modèles sont faux »</a>',
  mesurer: '<a href="livre.html?l=science/mesurer">« Mesurer, c\'est se tromper un peu »</a>',
  cuivre: '<a href="livre.html?l=atomes/element&z=29&cle=atomes/element-29">la fiche du cuivre</a>',
  atelier: '<a href="gros-livres/atelier-chimie/">l\'Atelier de chimie</a>',
  livre: (id, titre) => `<a href="livre.html?l=robots/${id}">« ${titre} »</a>`,
};

/** Le rappel de sécurité de base, répété dans chaque livre */
export const SECURITE_BASE = securite('On joue avec des <b>petites piles</b> seulement (1,5 V, 4,5 V, 9 V), et avec un adulte. <b>Jamais la prise du mur</b> : elle pousse bien trop fort. On ne relie <b>jamais</b> les deux bouts d\'une pile par un simple fil (c\'est un court-circuit : la pile chauffe).');
