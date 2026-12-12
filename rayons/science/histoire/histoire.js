// SPDX-License-Identifier: LGPL-3.0-or-later
// Outils partagés de la planche Histoire (rayon « Faire de la science ») :
// les faits sourcés (donnees/faits.json), les photos (donnees/photos.json), une photo créditée, une source cliquable,
// une petite appli à cases (titre, corps, message), des cartes à trier, une frise.
// Les textes des livres n'écrivent jamais un nombre historique à la main : ils passent par n(), an() ou v().
import { el, nombre, echapper } from '../../../commun/outils.js';

async function charger(nom) {
  const r = await fetch(new URL(`./donnees/${nom}`, import.meta.url));
  if (!r.ok) throw new Error(`Données introuvables : ${nom}`);
  return r.json();
}

/** Les faits : { cle: { v, cite, src, url, court } } — chaque valeur vient d'une citation d'un fichier de donnees/brut/ */
export const F = await charger('faits.json');
/** Les photos : { nom: { fichier, auteur, licence, url, sujet } } */
export const PHOTOS = await charger('photos.json');

/** Valeur d'un fait (nombre, ou une liste de nombres : k = rang dans la liste) */
export function v(cle, k) {
  const f = F[cle];
  if (!f) throw new Error(`Fait inconnu : ${cle}`);
  return k === undefined ? f.v : f.v[k];
}
/** Nombre d'un fait écrit à la française : « 3 000 », « 2,5 » */
export function n(cle, k, decimales = 2) { return nombre(v(cle, k), decimales); }
/** Une année : jamais d'espace (« 1803 », pas « 1 803 ») */
export function an(cle, k) { return String(v(cle, k)); }

/** Petit lien vers la source d'un fait (la citation exacte s'affiche au survol, la page de la révision s'ouvre au toucher) */
export function src(cle) {
  const f = F[cle];
  if (!f) throw new Error(`Fait inconnu : ${cle}`);
  return `<a class="hi-source" href="${f.url}" target="_blank" rel="noopener" title="${echapper(f.cite)}">[${echapper(f.court)}]</a>`;
}

function adresseImage(p) { return new URL(`./images/${p.fichier}`, import.meta.url).href; }

/** Une photo (portrait…) avec son crédit visible dessous (le zoom de commun/zoom-image.js reprend ce crédit) */
export function photoHTML(nom, legende = '', classe = '') {
  const p = PHOTOS[nom];
  if (!p) throw new Error(`Photo inconnue : ${nom}`);
  return `<figure class="hi-photo ${classe}"><img src="${adresseImage(p)}" alt="${echapper((legende || p.sujet).replace(/<[^>]+>/g, ''))}" loading="lazy">`
    + `<figcaption>${legende ? `<span>${legende}</span>` : ''}<small>Image : <a href="${p.url}" target="_blank" rel="noopener">${echapper(p.auteur || 'Wikimedia Commons')}</a> (${echapper(p.licence)}), Wikimedia Commons</small></figcaption></figure>`;
}
export function photo(nom, legende = '', classe = '') {
  const d = el('div', { html: photoHTML(nom, legende, classe) });
  return d.firstElementChild;
}

/** Appli simple : un titre, un corps qu'on vide à chaque scène, une ligne de message */
export function appliSimple(zone, classe = '') {
  zone.classList.add('hi-appli');
  if (classe) zone.classList.add(classe);
  const titre = el('h3', { class: 'hi-titre' });
  const corps = el('div', { class: 'hi-corps' });
  const info = el('div', { class: 'hi-info', 'aria-live': 'polite' });
  zone.append(titre, corps, info);
  return {
    zone, corps,
    titre(t) { titre.innerHTML = t; },
    info(t, ton = '') { info.innerHTML = t; info.className = `hi-info ${ton}`; },
    vider() { corps.replaceChildren(); info.innerHTML = ''; info.className = 'hi-info'; },
  };
}

/** Élément SVG */
export function svg(balise, attributs = {}, ...enfants) {
  const n = document.createElementNS('http://www.w3.org/2000/svg', balise);
  for (const [k, x] of Object.entries(attributs)) {
    if (x === undefined || x === null) continue;
    if (k === 'texte') n.textContent = x;
    else if (k.startsWith('on') && typeof x === 'function') n.addEventListener(k.slice(2), x);
    else n.setAttribute(k, x);
  }
  for (const e of enfants.flat()) if (e) n.append(e);
  return n;
}

/**
 * Trier des cartes dans des bacs : on touche une carte, puis un bac (tout au doigt, pas de glisser obligatoire).
 * cartes = [{ id, t, bac, pourquoi }], bacs = [{ id, t }]. quandFini(nbJustes, total) est appelé quand toutes sont rangées.
 */
export function trier(zone, { cartes, bacs, quandFini, quandRange }) {
  let choisie = null;
  const place = {};
  const tas = el('div', { class: 'hi-tas' });
  const lesBacs = el('div', { class: 'hi-bacs' });
  const boutons = new Map();
  const explication = el('div', { class: 'hi-pourquoi', 'aria-live': 'polite' });
  const choisir = (c, b) => {
    choisie = c;
    for (const x of boutons.values()) x.classList.toggle('choisie', x === b);
    explication.innerHTML = '👉 Maintenant, touche le bac où tu la ranges.';
  };
  for (const c of cartes) {
    const b = el('button', { class: 'hi-carte', 'data-carte': c.id, onclick: () => { if (!(c.id in place)) choisir(c, b); } }, c.t);
    boutons.set(c.id, b);
    tas.append(b);
  }
  for (const bac of bacs) {
    const contenu = el('div', { class: 'hi-bac-contenu' });
    const boite = el('button', { class: 'hi-bac', 'data-bac': bac.id, onclick: () => {
      if (!choisie) { explication.innerHTML = 'Touche d\'abord une carte.'; return; }
      const c = choisie; choisie = null;
      place[c.id] = bac.id;
      const juste = c.bac === bac.id || (Array.isArray(c.bac) && c.bac.includes(bac.id));
      const b = boutons.get(c.id);
      b.classList.remove('choisie');
      b.classList.add(juste ? 'juste' : 'fausse');
      b.disabled = true;
      contenu.append(el('div', { class: `hi-rangee ${juste ? 'juste' : 'fausse'}` }, juste ? '✓ ' : '✗ ', c.t));
      explication.innerHTML = `${juste ? '✓ Oui.' : `✗ Pas tout à fait : elle va plutôt dans « ${bacs.find((x) => x.id === (Array.isArray(c.bac) ? c.bac[0] : c.bac)).t} ».`} ${c.pourquoi || ''}`;
      if (quandRange) quandRange(c, juste);
      if (Object.keys(place).length === cartes.length && quandFini) {
        const justes = cartes.filter((x) => x.bac === place[x.id] || (Array.isArray(x.bac) && x.bac.includes(place[x.id]))).length;
        quandFini(justes, cartes.length);
      }
    } }, el('b', {}, bac.t), contenu);
    lesBacs.append(boite);
  }
  zone.append(tas, lesBacs, explication);
  return { place };
}

/** Petite frise : [[année, texte], …] dessinée de gauche à droite (les années sont espacées selon leur écart réel) */
export function frise(evenements, { titre = '' } = {}) {
  const ans = evenements.map((e) => e[0]);
  const min = Math.min(...ans), max = Math.max(...ans);
  const boite = el('div', { class: 'hi-frise' });
  if (titre) boite.append(el('div', { class: 'hi-frise-titre' }, titre));
  const ligne = el('ol', { class: 'hi-frise-liste' });
  for (const [a, t] of evenements) {
    ligne.append(el('li', { style: { '--pos': max === min ? '0' : String((a - min) / (max - min)) } },
      el('b', {}, String(a)), el('span', { html: t })));
  }
  boite.append(ligne);
  return boite;
}

/** Une question à choix : options = [{ id, t, juste, pourquoi }] ; quand(option) est appelé au choix */
export function question(zone, { intitule, options, quand, multiple = false }) {
  const boite = el('div', { class: 'hi-question' });
  boite.append(el('div', { class: 'hi-intitule', html: intitule }));
  const rangee = el('div', { class: 'hi-options' });
  const retour = el('div', { class: 'hi-pourquoi', 'aria-live': 'polite' });
  for (const o of options) {
    const b = el('button', { class: 'hi-option', 'data-option': o.id, onclick: () => {
      if (!multiple) for (const x of rangee.children) x.classList.remove('juste', 'fausse', 'choisie');
      b.classList.add(o.juste === undefined ? 'choisie' : o.juste ? 'juste' : 'fausse');
      retour.innerHTML = o.pourquoi || '';
      if (quand) quand(o);
    } }, el('span', { html: o.t }));
    rangee.append(b);
  }
  boite.append(rangee, retour);
  zone.append(boite);
  return boite;
}
