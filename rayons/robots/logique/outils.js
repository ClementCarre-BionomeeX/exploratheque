// SPDX-License-Identifier: LGPL-3.0-or-later
// Petits morceaux partagés par les livres de la planche « Comment pense un ordinateur ».
import { appli as appliSci } from '../../science/modeles/dessins.js';
import { charger } from './bibliotheque.js';
import { fermerFenetres, monterNiveau } from './jeu.js';
import { niveau as trouverNiveau, NIVEAUX } from './niveaux.js';
import { boiteUsine, boiteLabyrinthe, boiteDe, boiteLabyrinthe2 } from './solutions.js';
import { el } from '../../../commun/outils.js';
import { creerPlan } from './plan.js';
import { creerChrono } from './chrono.js';

/** Une appli vide qu'on remplit à chaque page ; vider() arrête aussi le plan ou le niveau en cours. */
export function appli(zone) {
  const a = appliSci(zone);
  a.corps.classList.add('corps-logique');
  const viderSci = a.vider.bind(a);
  a.vider = function vider() {
    for (const k of ['plan', 'niveau', 'transistors', 'cpu']) if (this[k]) { this[k].detruire(); this[k] = null; }
    fermerFenetres();
    viderSci();
  };
  a.etat = charger();
  return a;
}

/** <span class="mot"> : un mot expliqué dans une bulle */
export const mot = (m, def) => `<span class="mot" data-def="${def.replace(/"/g, '&quot;')}">${m}</span>`;
export const modele = (html) => `<div class="modele-elec">${html}</div>`;

export const MOTS = {
  transistor: mot('transistor', 'Un interrupteur minuscule, sans pièce qui bouge, que l\'électricité ouvre et ferme toute seule. Il y en a des milliards dans une puce.'),
  bit: mot('bit', 'Un chiffre qui ne peut valoir que 0 ou 1 : éteint ou allumé. C\'est le plus petit morceau d\'information.'),
  table: mot('table de vérité', 'Un tableau qui donne la sortie d\'une porte pour TOUTES les façons de régler ses entrées.'),
  porte: mot('porte logique', 'Un petit circuit qui regarde ses entrées (0 ou 1) et décide de sa sortie (0 ou 1) selon une règle toujours la même.'),
  chronogramme: mot('chronogramme', 'Un dessin qui montre comment des fils passent de 0 à 1 au fil du temps (le temps avance vers la droite).'),
  horloge: mot('horloge', 'Un fil qui passe tout seul de 0 à 1 puis de 1 à 0, encore et encore, très régulièrement : le chef d\'orchestre de l\'ordinateur.'),
  bus: mot('bus', 'Plusieurs fils rangés ensemble, qui portent un nombre écrit en 0 et en 1 (4 fils : de 0 à 15 ; 8 fils : de 0 à 255).'),
  octet: mot('octet', 'Un paquet de 8 bits : de quoi écrire un nombre de 0 à 255.'),
};

/** Liens vers les autres livres (on ne recopie pas : on renvoie) */
export const LIENS = {
  livre: (id, titre) => `<a href="livre.html?l=robots/${id}">« ${titre} »</a>`,
  atelier: '<a href="livre.html?l=robots/labo-logique">l\'atelier « Le labo de logique »</a>',
  // la planche « Dans la puce : les semi-conducteurs » : le livre du transistor
  semi: '<a href="livre.html?l=robots/transistor">« Le transistor, un robinet à électrons »</a>',
  circuits: '<a href="livre.html?l=robots/labo-circuits">« Le labo des circuits »</a>',
};

/**
 * Une page de livre qui joue un niveau de l'arbre. Dans un livre, toutes les portes de base sont permises (le livre
 * les explique) ; s'il manque une boîte d'un niveau d'avant, un bandeau dit laquelle et où la fabriquer.
 */
export function niveauDansLivre(app, livre, id, { hauteur = 'min(50vh, 460px)' } = {}) {
  app.vider();
  app.etat = charger();
  const n = trouverNiveau(id);
  app.titre(`${n.icone} ${n.titre}`);
  const manque = n.apres.map(trouverNiveau).filter((x) => x.donne && x.donne.boite && !app.etat.boites[x.donne.boite]);
  if (manque.length) {
    app.corps.append(el('div', { class: 'bulle-logique erreur', html: `🔒 Il te faut d'abord ${manque.map((x) => `ta boîte <b>${x.donne.boite}</b> (${LIENS.livre(x.livre, x.titre)})`).join(' et ')}. Tu peux aussi tout débloquer dans le mode libre de ${LIENS.atelier}.` }));
  }
  app.niveau = monterNiveau(app.corps, n, { livre, etat: app.etat, hauteur, toutesPortes: true });
  return app.niveau;
}

/**
 * Un plan de travail avec son chronogramme vivant : chaque tic d'horloge ou chaque interrupteur touché ajoute un instant.
 * signaux : [{ nom, largeur }] (les noms des interrupteurs, « H » pour l'horloge, les noms des lampes).
 */
export function planAvecChrono(app, schema, { signaux, hauteur = 'min(36vh, 320px)', reserve, quand, lectureSeule = false, boites } = {}) {
  const zonePlan = el('div'), zoneChrono = el('div');
  app.corps.append(zonePlan, zoneChrono);
  // signaux peut être une fonction (plan libre) : le chronogramme est refait quand le montage change
  const lesSignaux = () => (typeof signaux === 'function' ? signaux() : signaux);
  let chrono = null;
  const refaire = () => { zoneChrono.replaceChildren(); chrono = creerChrono(zoneChrono, { signaux: lesSignaux() }); app.chrono = chrono; };
  const instant = () => {
    const v = {};
    for (const p of app.plan.schema.pieces) {
      if (p.type === 'interrupteur') v[p.nom] = p.v || 0;
      if (p.type === 'horloge') v.H = p.v || 0;
      if (p.type === 'lampe') v[p.nom] = app.plan.sim.lampe(p.id);
    }
    return v;
  };
  app.plan = null;
  app.plan = creerPlan(zonePlan, { schema, hauteur, reserve, lectureSeule, boites, agrandir: undefined, quand: (ev, d) => {
    if (app.plan && (ev === 'tic' || ev === 'bascule')) chrono.ajouter(instant(), ev === 'tic' ? (d.H ? '⏫' : '⏬') : '');
    if (app.plan && ev === 'change') { if (typeof signaux === 'function') refaire(); else chrono.effacer(); chrono.ajouter(instant()); }
    if (quand) quand(ev, d);
  } });
  refaire();
  chrono.ajouter(instant());
  return app.plan;
}

/**
 * Les boîtes du joueur, complétées par les boîtes d'usine (scellées 🔒) qui lui manquent : pour les pages où l'on
 * ESSAIE une boîte (l'UAL, l'accumulateur…) même sans l'avoir encore fabriquée. La bibliothèque n'est pas touchée.
 */
export function boitesCompletes(etat) {
  const b = { ...etat.boites };
  for (const n of NIVEAUX) if (n.donne && n.donne.boite && !b[n.donne.boite]) { const u = boiteUsine(n.id); if (u) b[n.donne.boite] = u; }
  b.LABYRINTHE = boiteLabyrinthe();
  b['DÉ'] = boiteDe(); b['LABYRINTHE-2'] = boiteLabyrinthe2();
  return b;
}

/**
 * Un plan tout prêt pour essayer une boîte : un interrupteur par entrée (à gauche), la boîte au milieu, une lampe par
 * sortie (à droite), tout branché. horloge : ajoute l'horloge (pour les boîtes à mémoire). Renvoie le plan
 * (interrupteurs : ids « e-NOM », lampes : « s-NOM », boîte : « b »).
 */
export function planBoite(app, nom, { boites, horloge = false, hauteur = 'min(48vh, 440px)', quand, ralenti } = {}) {
  const d = boites[nom];
  const lg = d.largeurs || {};
  const pieces = [], fils = [];
  d.entrees.forEach((e, k) => { pieces.push({ id: `e-${e}`, type: 'interrupteur', nom: e, largeur: lg[e] || 1, x: 20, y: 30 + k * 90, fixe: true }); fils.push({ de: [`e-${e}`, 'S'], vers: ['b', e] }); });
  if (horloge) pieces.push({ id: 'h', type: 'horloge', nom: 'H', x: 20, y: 30 + d.entrees.length * 90, fixe: true });
  pieces.push({ id: 'b', type: 'boite', boite: nom, x: 280, y: 30, fixe: true });
  // les lampes un peu plus bas : les boutons de la vue (＋ − Tout voir) sont en haut à droite du plan
  d.sorties.forEach((s, k) => { pieces.push({ id: `s-${s}`, type: 'lampe', nom: s, largeur: lg[s] || 1, x: 500, y: 130 + k * 90, fixe: true }); fils.push({ de: ['b', s], vers: [`s-${s}`, 'A'] }); });
  app.plan = creerPlan(app.corps, { schema: { pieces, fils }, boites, lectureSeule: true, hauteur, quand, ralenti });
  return app.plan;
}
