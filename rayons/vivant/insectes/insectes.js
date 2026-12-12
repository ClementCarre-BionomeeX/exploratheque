// SPDX-License-Identifier: LGPL-3.0-or-later
// Outils partagés de la planche Insectes : les faits sourcés (donnees/faits.json), les photos (donnees/photos.json),
// une photo avec son crédit, une valeur avec sa source.
import { el, nombre, echapper } from '../../../commun/outils.js';

async function charger(nom) {
  const r = await fetch(new URL(`./donnees/${nom}`, import.meta.url));
  if (!r.ok) throw new Error(`Données introuvables : ${nom}`);
  return r.json();
}

/** Les faits : { cle: { v, u, cite, src, url, … } } — chaque valeur vient d'une citation d'un fichier de donnees/brut/ */
export const F = await charger('faits.json');
/** Les photos : { nom: { fichier, auteur, licence, url, sujet } } */
export const PHOTOS = await charger('photos.json');

/** Valeur d'un fait (nombre ou [min, max]) */
export function v(cle) {
  const f = F[cle];
  if (!f) throw new Error(`Fait inconnu : ${cle}`);
  return f.v;
}

/** Valeur d'un fait écrite à la française : « 1 141 », « 3 à 4 » */
export function n(cle, decimales = 1) {
  const x = v(cle);
  return Array.isArray(x) ? `${nombre(x[0], decimales)} à ${nombre(x[1], decimales)}` : nombre(x, decimales);
}

/** Petit lien vers la source d'un fait (s'ouvre dans un nouvel onglet) */
export function src(cle) {
  const f = F[cle];
  return `<a class="source-ins" href="${f.url}" target="_blank" rel="noopener" title="${echapper(f.cite)}">[${f.court}]</a>`;
}

/** Une photo avec son crédit visible */
export function photo(nom, legende = '', { classe = '' } = {}) {
  const p = PHOTOS[nom];
  if (!p) throw new Error(`Photo inconnue : ${nom}`);
  return el('figure', { class: `photo-ins ${classe}` },
    el('img', { src: new URL(`./images/${p.fichier}`, import.meta.url).href, alt: legende || p.sujet, loading: 'lazy' }),
    el('figcaption', {}, legende ? el('span', { html: legende }) : null,
      el('small', {}, 'Photo : ', el('a', { href: p.url, target: '_blank', rel: 'noopener' }, `${p.auteur || 'Wikimedia Commons'}`), ` (${p.licence})`)));
}

/** La même chose en HTML (pour les textes de la page de gauche) */
export function photoHTML(nom, legende = '') { return photo(nom, legende).outerHTML; }

/** Une rangée de petites photos créditées pour la page de gauche : chaque bête nommée dans le texte a sa photo.
 *  liste = [[nom de photo, légende], …] */
export function vignettes(liste) {
  // écrit en texte (pas avec le DOM) : les textes sont aussi lus par les tests dans Node
  return `<div class="vignettes-ins">${liste.map(([nom, legende]) => {
    const p = PHOTOS[nom];
    if (!p) throw new Error(`Photo inconnue : ${nom}`);
    const src = new URL(`./images/${p.fichier}`, import.meta.url).href;
    return `<figure class="photo-ins"><img src="${src}" alt="${echapper(legende.replace(/<[^>]+>/g, ''))}" loading="lazy"><figcaption><span>${legende}</span>`
      + `<small>Photo : <a href="${p.url}" target="_blank" rel="noopener">${echapper(p.auteur || 'Wikimedia Commons')}</a> (${echapper(p.licence)})</small></figcaption></figure>`;
  }).join('')}</div>`;
}

/** Une appli simple : un titre, une zone, une ligne d'info. Les livres remplissent app.corps. */
export function appliSimple(zone, classe = '') {
  zone.classList.add('appli-ins');
  if (classe) zone.classList.add(classe);
  const titre = el('div', { class: 'titre-appli' });
  const corps = el('div', { class: 'corps-ins' });
  const info = el('div', { class: 'info-ins', 'aria-live': 'polite' });
  zone.append(titre, corps, info);
  return {
    zone, corps,
    titre(t) { titre.innerHTML = t; },
    info(t) { info.innerHTML = t; },
    vider() { corps.replaceChildren(); info.innerHTML = ''; },
  };
}

/** Lien vers la fiche d'une espèce (rayon Vivant, planche « Tout le vivant ») */
export function fiche(id, texte) {
  return `<a href="livre.html?l=vivant/espece&id=${id}&cle=vivant/espece-${id}">${texte}</a>`;
}

export const NS = 'http://www.w3.org/2000/svg';
/** Crée un élément SVG : svg('circle', {cx: 1, …}, enfants…) */
export function svg(balise, attributs = {}, ...enfants) {
  const n = document.createElementNS(NS, balise);
  for (const [cle, val] of Object.entries(attributs)) {
    if (val === undefined || val === null || val === false) continue;
    if (cle.startsWith('on') && typeof val === 'function') n.addEventListener(cle.slice(2), val);
    else if (cle === 'texte') n.textContent = val;
    else n.setAttribute(cle, val);
  }
  for (const e of enfants.flat()) if (e) n.append(e instanceof Node ? e : document.createTextNode(String(e)));
  return n;
}
