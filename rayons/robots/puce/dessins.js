// SPDX-License-Identifier: LGPL-3.0-or-later
// Petits morceaux partagés par les livres de la planche « 🔬 Dans la puce : les semi-conducteurs ».
//   mot, MOTS, LIENS, photo(id, legende), couches(z) (le dessin des couches d'électrons), dessinCouches(...)
import { el } from '../../../commun/outils.js';
import { s } from '../../science/modeles/dessins.js';
import CREDITS from './images/credits.js';
import { appli as appliElec, pari as pariElec } from '../circuits/outils-livres.js';
import { placerHypothese } from '../../../commun/hypothese.js';
export { securite, modele, phrase } from '../circuits/outils-livres.js';
export { s };

/** <span class="mot"> : un mot expliqué dans une bulle */
export const mot = (m, def) => `<span class="mot" data-def="${def.replace(/"/g, '&quot;')}">${m}</span>`;

export const MOTS = {
  semi: mot('semi-conducteur', '« À moitié conducteur » : une matière qui conduit l\'électricité moins bien qu\'un métal, mais bien mieux qu\'un isolant. Et surtout, on peut régler combien elle conduit.'),
  cristal: mot('cristal', 'Une matière où les atomes sont rangés en ordre parfait, toujours de la même façon, comme les cases d\'un quadrillage.'),
  liaison: mot('liaison', 'Deux atomes voisins qui mettent chacun un électron en commun : ces deux électrons partagés les tiennent accrochés l\'un à l\'autre.'),
  couche: mot('couche', 'Dans le modèle de Bohr, les électrons d\'un atome se rangent en couches, comme des étages autour du noyau. La couche du dehors est celle qui compte pour s\'accrocher aux voisins.'),
  dopage: mot('dopage', 'Ajouter exprès quelques atomes d\'une autre sorte dans un cristal, pour changer la façon dont il conduit l\'électricité.'),
  trou: mot('trou', 'Une place où il MANQUE un électron dans les liaisons du cristal. Un électron voisin peut sauter dedans : alors c\'est le trou qui a bougé, comme une place vide dans une file.'),
  jonction: mot('jonction', 'L\'endroit où une zone N touche une zone P, dans le même cristal.'),
  zoneVide: mot('zone vide', 'Une mince couche autour de la jonction où les électrons libres et les trous se sont rencontrés et ont disparu. Il n\'y reste que les atomes ajoutés, chargés : rien pour porter le courant.'),
  transistor: mot('transistor', 'Un composant à trois pattes : un petit courant (ou une petite tension) sur une patte commande un gros courant entre les deux autres. Un robinet électrique.'),
  puce: mot('puce', 'Un petit carré de silicium (quelques millimètres) où l\'on a fabriqué d\'un coup des millions ou des milliards de transistors reliés entre eux.'),
  modele: mot('modèle', 'Une image simplifiée qui imite un morceau du monde pour comprendre ou prévoir. Elle oublie des détails exprès : elle est utile mais jamais tout à fait vraie.'),
  photon: mot('photon', 'Un tout petit grain de lumière.'),
};

const fiche = (z, nom) => `<a href="livre.html?l=atomes/element&z=${z}&cle=atomes/element-${z}">${nom}</a>`;
/** Liens vers les autres livres et rayons (on renvoie au lieu de recopier) */
export const LIENS = {
  silicium: fiche(14, 'la fiche du silicium'),
  phosphore: fiche(15, 'la fiche du phosphore'),
  bore: fiche(5, 'la fiche du bore'),
  carbone: fiche(6, 'la fiche du carbone'),
  germanium: fiche(32, 'la fiche du germanium'),
  gallium: fiche(31, 'la fiche du gallium'),
  arsenic: fiche(33, 'la fiche de l\'arsenic'),
  tableau: '<a href="livre.html?l=atomes/tableau#p4">le tableau des éléments (les colonnes)</a>',
  chimie: '<a href="gros-livres/atelier-chimie/#atomes">l\'Atelier de chimie</a>',
  cristaux: '<a href="gros-livres/atelier-chimie/#formes">« Formes et cristaux » dans l\'Atelier de chimie (le diamant)</a>',
  bohr: '<a href="livre.html?l=science/modeles#p12">le modèle de Bohr (les couches)</a>',
  modeles: '<a href="livre.html?l=science/modeles">« Tous les modèles sont faux »</a>',
  vraiUtile: '<a href="livre.html?l=science/vrai-ou-utile#p11">« Vrai ou utile ? »</a>',
  livre: (id, titre) => `<a href="livre.html?l=robots/${id}">« ${titre} »</a>`,
};

/** Une photo de la planche, avec son crédit (Wikimedia Commons) */
export function photo(id, legende) {
  const f = el('figure', { class: 'figure-sci' }, el('img', { loading: 'lazy' }), el('figcaption'));
  changerPhoto(f, id, legende);
  return f;
}

/** Change la photo d'une figure faite par photo() : image, légende et crédit suivent ensemble (ex. la carte choisie). */
export function changerPhoto(figure, id, legende) {
  const c = CREDITS[id];
  if (!c) throw new Error(`photo inconnue : ${id}`);
  figure.dataset.photo = id;
  const img = figure.querySelector('img');
  img.src = cheminPhoto(id);
  img.alt = legende.replace(/<[^>]*>/g, '');
  figure.querySelector('figcaption').innerHTML = `${legende} <small class="credit">Photo : ${c.auteur}, ${c.licence}, <a href="${c.page}" target="_blank" rel="noopener">Wikimedia Commons</a></small>`;
}

/** L'adresse du fichier d'une photo de la planche (pour une vignette) */
export const cheminPhoto = (id) => `rayons/robots/puce/images/${CREDITS[id].fichier}`;

/** Les couches d'électrons de Bohr pour les petits atomes (jusqu'à 18 électrons) : 2, puis 8, puis 8. */
export function couches(z) {
  if (z < 1 || z > 18) throw new Error('couches : seulement jusqu\'à 18');
  const c = [];
  let reste = z;
  for (const place of [2, 8, 8]) { if (reste <= 0) break; c.push(Math.min(place, reste)); reste -= place; }
  return c;
}

/** Le dessin d'un atome en couches (modèle de Bohr) : noyau, cercles, électrons ; la couche du dehors en couleur. */
export function dessinCouches(z, symbole, { taille = 200 } = {}) {
  const C = couches(z);
  const S = s('svg', { class: 'couches-puce', viewBox: '-100 -100 200 200', width: taille, height: taille, role: 'img', 'aria-label': `l'atome ${symbole} en couches : ${C.join(', ')} électrons` });
  S.append(s('circle', { r: 16, class: 'noyau-puce' }), s('text', { y: 5, 'text-anchor': 'middle', class: 'sym-puce', texte: symbole }));
  C.forEach((n, k) => {
    const r = 28 + k * 24, dehors = k === C.length - 1;
    S.append(s('circle', { r, class: 'orbite-puce' }));
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 2 * Math.PI - Math.PI / 2;
      S.append(s('circle', { cx: (r * Math.cos(a)).toFixed(1), cy: (r * Math.sin(a)).toFixed(1), r: dehors ? 7 : 5, class: dehors ? 'electron-puce dehors' : 'electron-puce' }));
    }
  });
  return S;
}

/** Une appli vide (titre + corps) ; vider() arrête aussi le cristal ou l'animation en cours (app.arreter). */
export function appli(zone) {
  const a = appliElec(zone);
  const avant = a.vider.bind(a);
  a.vider = function vider() {
    if (this.cristal) { this.cristal.detruire(); this.cristal = null; }
    this.hyp = null; // l'hypothèse de la page (voir hypothesePage) : chaque page pose la sienne
    if (this.arreter) { this.arreter(); this.arreter = null; }
    avant();
  };
  return a;
}

/** Une réglette : étiquette, curseur, valeur lue ; change(v) à chaque mouvement */
export function reglette(titre, { min, max, pas, valeur, format = (v) => v, change }) {
  const lu = el('b');
  const r = el('input', { type: 'range', min, max, step: pas, value: valeur, 'aria-label': titre });
  const maj = () => { lu.textContent = format(+r.value); change(+r.value); };
  r.addEventListener('input', maj);
  lu.textContent = format(valeur);
  return { boite: el('label', { class: 'reglette-puce' }, titre, r, lu), entree: r, mettre(v) { r.value = v; maj(); } };
}

/** Des compteurs côte à côte : compteurs({ electrons: 'électrons libres', … }) → { boite, maj({electrons: 3}) } */
export function compteurs(noms) {
  const cases = {};
  const boite = el('div', { class: 'compteurs-puce' }, ...Object.entries(noms).map(([k, n]) => el('div', {}, `${n} : `, cases[k] = el('b', {}, '0'))));
  return { boite, maj(v) { for (const [k, x] of Object.entries(v)) if (cases[k]) cases[k].textContent = String(x); } };
}

/** Le petit morceau du tableau des éléments : colonnes 13, 14, 15, lignes 2 à 4 */
export const MINI_TABLEAU = [
  [{ z: 5, s: 'B' }, { z: 6, s: 'C' }, { z: 7, s: 'N' }],
  [{ z: 13, s: 'Al' }, { z: 14, s: 'Si' }, { z: 15, s: 'P' }],
  [{ z: 31, s: 'Ga' }, { z: 32, s: 'Ge' }, { z: 33, s: 'As' }],
];
export function miniTableau({ colonnes = [14] } = {}) {
  const b = el('div', { class: 'tableau-mini', style: { gridTemplateColumns: 'repeat(3, 1fr)' }, role: 'img', 'aria-label': 'un morceau du tableau des éléments : colonnes 13, 14 et 15' });
  for (const c of [13, 14, 15]) b.append(el('div', { class: 'titre-col' }, `colonne ${c}`));
  for (const ligne of MINI_TABLEAU) ligne.forEach((e, k) => b.append(el('div', { class: colonnes.includes(13 + k) ? `col${13 + k}` : '', 'data-z': e.z }, el('small', {}, String(e.z)), el('br'), e.s)));
  return b;
}

// ---------------------------------------------------------------------------------------------------------
// « Hypothèse d'abord » (règle de Clément du 19/12, ECRIRE-UN-LIVRE.md) : la question se verrouille AVANT de voir.

/** Bloque (ou débloque) des morceaux de l'appli qui donneraient la réponse : boutons, réglettes, dessins */
export function bloquer(liste, oui = true) {
  for (const x of liste.filter(Boolean)) {
    if ('disabled' in x) x.disabled = oui;
    x.classList.toggle('hyp-bloque-puce', oui);
  }
}

/**
 * « 🔬 Mon hypothèse » dans la page de gauche (<div data-hypothese="id">) : `bloques` restent bloqués jusqu'au verrou,
 * puis options.reveler montre le résultat. app.hyp = h (les « Montre-moi » de la page attendent le verrou, voir apresHypothese).
 */
export function hypothesePage(app, livre, options, bloques = []) {
  bloquer(bloques);
  const reveler = options.reveler;
  const h = placerHypothese(livre, { ...options, reveler: (v, x) => { bloquer(bloques, false); return reveler ? reveler(v, x) : undefined; } });
  h.el.hypothese = h;
  app.hyp = h;
  return h;
}

/** Le pari de la planche (science/modeles/dessins.js) en « Mon hypothèse » dans l'appli, avec les mêmes `bloques` */
export function pari(app, livre, question, choix, quand, hyp, bloques = []) {
  bloquer(bloques);
  const boite = pariElec(question, choix, (v, x) => { bloquer(bloques, false); return quand(v, x); }, { livre, ...hyp });
  app.hyp = boite.hypothese;
  return boite;
}

/** Un « Montre-moi » qui donnerait la réponse attend le verrou de l'hypothèse de la page */
export function apresHypothese(app, livre, f) {
  if (app.hyp && app.hyp.etat === 'question') { livre.dire('🔬 D\'abord ton hypothèse : verrouille-la, puis je te montre.', 'attention'); return; }
  f();
}
