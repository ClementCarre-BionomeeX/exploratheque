// SPDX-License-Identifier: LGPL-3.0-or-later
// Outils partagés par les livres de la planche « Champignons ».
// Règle de la planche : partout où l'on montre des champignons, on rappelle qu'on n'y goûte jamais.
import { el } from '../../../commun/outils.js';
import { vignette, vignettes } from '../../../commun/vignette.js';
import { VIGNETTES } from './vignettes.js';

export const SECURITE = 'On ne goûte jamais un champignon cueilli, on ne le touche pas avec la bouche.';

/** Rappel à glisser dans les textes des pages */
export const RAPPEL = `<div class="ch-rappel">🖐️ <b>${SECURITE}</b></div>`;

/** Bandeau toujours visible en haut de l'appli */
export function bandeauSecurite() {
  return el('div', { class: 'ch-securite', role: 'note' },
    el('span', { class: 'ch-main', 'aria-hidden': 'true' }, '🖐️'),
    el('span', {}, el('b', {}, SECURITE), ' Si quelqu\'un en a mangé : préviens tout de suite un adulte → centre antipoison ou ', el('b', {}, '15'), ' (', el('b', {}, '112'), ' partout en Europe).'));
}

let credits = null;
/** Les crédits des photos (images/credits.json, écrit par donnees/photos.py) */
export async function chargerCredits() {
  if (credits) return credits;
  try {
    const r = await fetch(new URL('./images/credits.json', import.meta.url));
    credits = await r.json();
  } catch (e) { credits = {}; }
  return credits;
}
export const urlImage = (fichier) => new URL(`./images/${fichier}`, import.meta.url).href;

/** Une photo avec sa petite ligne de crédit (auteur, licence, lien) */
export function photo(id, legende, { classe = '' } = {}) {
  const c = (credits || {})[id];
  if (!c) return el('figure', { class: `ch-photo ${classe}` }, el('figcaption', {}, legende));
  return el('figure', { class: `ch-photo ${classe}` },
    el('img', { src: urlImage(c.fichier), alt: legende, loading: 'lazy' }),
    el('figcaption', {}, legende,
      el('small', { class: 'ch-credit' }, 'Photo : ', c.auteur, ' — ', c.licence, ' — ', el('a', { href: c.url, target: '_blank', rel: 'noopener' }, 'Wikimedia Commons'))));
}

/** Prépare la page de droite : titre + bandeau de sécurité + scène. Renvoie { titre(t), scene, info(html), outils, vider() } */
export async function preparer(zone, { classe = '' } = {}) {
  await chargerCredits();
  zone.classList.add('ch-appli');
  if (classe) zone.classList.add(classe);
  const titre = el('h3', { class: 'titre-appli' });
  const scene = el('div', { class: 'ch-scene' });
  const outils = el('div', { class: 'ch-outils rangee' });
  const info = el('div', { class: 'ch-info', 'aria-live': 'polite' });
  zone.append(bandeauSecurite(), titre, scene, outils, info);
  return {
    zone, scene, outils,
    titre(t) { titre.textContent = t; },
    info(html) { info.innerHTML = html || ''; },
    vider() { scene.replaceChildren(); outils.replaceChildren(); info.innerHTML = ''; },
  };
}

/** Bouton d'outil */
export function bouton(texte, onclick, { classe = '', titre } = {}) {
  return el('button', { class: classe, onclick, title: titre }, texte);
}

/** Lien vers un autre livre (même dossier livre.html) */
export function lien(chemin, texte) { return `<a href="livre.html?l=${chemin}">${texte}</a>`; }

/** Élément SVG */
export function svg(balise, attributs = {}, ...enfants) {
  const n = document.createElementNS('http://www.w3.org/2000/svg', balise);
  for (const [k, v] of Object.entries(attributs)) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith('on') && typeof v === 'function') n.addEventListener(k.slice(2), v);
    else n.setAttribute(k, v);
  }
  for (const e of enfants.flat()) if (e !== null && e !== undefined && e !== false) n.append(e instanceof Node ? e : document.createTextNode(String(e)));
  return n;
}

/** Vignettes (petites photos à côté des noms, champignons/vignettes.js) : un id → à droite du texte ; plusieurs → une rangée.
 *  Un id peut être { id, nom, note } pour changer la légende. */
const donneesVignette = (id) => (typeof id === 'object' ? (VIGNETTES[id.id] && { ...VIGNETTES[id.id], ...id }) : VIGNETTES[id]);
export const vig = (...ids) => (ids.length === 1 ? vignette(donneesVignette(ids[0])) : vignettes(...ids.map(donneesVignette)));
export const vigRangee = (...ids) => vignettes(...ids.map(donneesVignette));
