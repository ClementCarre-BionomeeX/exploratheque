// SPDX-License-Identifier: LGPL-3.0-or-later
// Les espèces du rayon Vivant (lues dans rayons/vivant/donnees/especes.json) et de petits outils d'affichage.
import { el, nombre } from '../../../commun/outils.js';
import { NOEUDS, chemin, ancetreCommun } from './arbre.js';

let promesse = null;
/** Toutes les espèces (tableau, dans l'ordre de especes.json) */
export function chargerEspeces() {
  if (!promesse) promesse = fetch(new URL('../donnees/especes.json', import.meta.url)).then((r) => r.json());
  return promesse;
}

export const PLANCHES = {
  abysses: { nom: 'Abysses', icone: '🌊', couleur: '#1b4a70' },
  insectes: { nom: 'Insectes', icone: '🪲', couleur: '#6b4a1a' },
  champignons: { nom: 'Champignons', icone: '🍄', couleur: '#7a3a30' },
  reperes: { nom: 'Repères', icone: '📏', couleur: '#2f6a5a' },
};

/** Adresse de la fiche d'une espèce (une progression par espèce) */
export const adresseFiche = (id) => `livre.html?l=vivant/espece&id=${encodeURIComponent(id)}&cle=vivant/espece-${encodeURIComponent(id)}`;
export const adresseLivre = (l) => `livre.html?l=${l}`;
/** Adresse d'une image du rayon, depuis la page livre.html (à la racine du site) */
export const adresseImage = (fichier) => new URL(`../${fichier}`, import.meta.url).href;

/** Nombre lisible avec 2 ou 3 chiffres significatifs : 0,153 → « 0,15 », 1 234 → « 1 234 » */
export function joli(x) {
  if (x === null || x === undefined || Number.isNaN(x)) return '?';
  const a = Math.abs(x);
  if (a >= 100) return nombre(Math.round(x));
  if (a >= 10) return nombre(x, 1);
  if (a >= 1) return nombre(x, 2);
  if (a === 0) return '0';
  const d = Math.min(8, 1 - Math.floor(Math.log10(a)));
  return nombre(x, d);
}

/** Une longueur en mètres, dans l'unité la plus parlante : « 18 cm », « 4,2 m », « 10 µm » */
export function longueur(m) {
  if (m === null || m === undefined) return '?';
  if (m >= 1000) return `${joli(m / 1000)} km`;
  if (m >= 1) return `${joli(m)} m`;
  if (m >= 0.01) return `${joli(m * 100)} cm`;
  if (m >= 0.001) return `${joli(m * 1000)} mm`;
  return `${joli(m * 1e6)} µm`;
}

/** Une masse en kg : « 160 g », « 495 kg », « 150 tonnes » */
export function masse(kg) {
  if (kg === null || kg === undefined) return '?';
  if (kg >= 1000) return `${joli(kg / 1000)} tonne${kg >= 2000 ? 's' : ''}`;
  if (kg >= 1) return `${joli(kg)} kg`;
  if (kg >= 0.001) return `${joli(kg * 1000)} g`;
  return `${joli(kg * 1e6)} mg`;
}

export function profondeurTexte(p) {
  if (!p) return null;
  if (p.min === p.max) return `vers ${nombre(p.max)} m de profondeur`;
  return `de ${nombre(p.min)} à ${nombre(p.max)} m de profondeur`;
}

const voyelle = /^[aeiouyéèêâîôûœhAEIOUYÉÈÊÂÎÔÛŒH]/;
const minuscule = (e) => e.nomFr.charAt(0).toLowerCase() + e.nomFr.slice(1);
/** genre : « f » (féminin), « pl » (pluriel), sinon masculin singulier (voir donnees/genres.json) */
export const pluriel = (e) => e.genre === 'pl';
/** « le goliath », « la baudroie », « l'amanite », « les poissons-lanternes » */
export function le(e) {
  const n = minuscule(e);
  if (pluriel(e)) return `les ${n}`;
  if (voyelle.test(n)) return `l'${n}`;
  return `${e.genre === 'f' ? 'la' : 'le'} ${n}`;
}
export const Le = (e) => { const t = le(e); return t.charAt(0).toUpperCase() + t.slice(1); };
/** « du goliath », « de la baudroie », « de l'amanite », « des poissons-lanternes » */
export function du(e) {
  const n = minuscule(e);
  if (pluriel(e)) return `des ${n}`;
  if (voyelle.test(n)) return `de l'${n}`;
  return e.genre === 'f' ? `de la ${n}` : `du ${n}`;
}
/** « est » ou « sont » */
export const est = (e) => (pluriel(e) ? 'sont' : 'est');

/** Lien vers une source { nom, url } */
export function lienSource(s, { court = false } = {}) {
  if (!s) return '';
  const nom = court ? s.nom.replace(/^Wikipédia \((\w+)\), /, 'Wikipédia $1 : ') : s.nom;
  return s.url ? `<a href="${s.url}" target="_blank" rel="noopener">${nom}</a>` : nom;
}

/** La photo avec sa ligne de crédit (toujours visible) */
export function photo(e, { petite = false } = {}) {
  if (!e.photo) {
    return el('figure', { class: `vv-photo vv-sans-photo${petite ? ' petite' : ''}` }, el('div', { class: 'vv-vide' }, PLANCHES[e.planche]?.icone || '🌿'), petite ? null : el('figcaption', {}, 'Pas encore de photo libre.'));
  }
  const img = el('img', { src: adresseImage(e.photo.fichier), alt: `${e.nomFr} (${e.nomLatin})`, loading: 'lazy', decoding: 'async' });
  if (petite) return el('figure', { class: 'vv-photo petite' }, img);
  return el('figure', { class: 'vv-photo' }, img,
    el('figcaption', {}, 'Photo : ', el('a', { href: e.photo.url, target: '_blank', rel: 'noopener' }, e.photo.auteur || 'Wikimedia Commons'), ` — ${e.photo.licence}, Wikimedia Commons`));
}

/** Le chemin dans l'arbre, du vivant jusqu'à la branche : [{id, nom}] */
export function placeDansArbre(e) { return chemin(e.branche).map((id) => NOEUDS.get(id)); }

/** Ancêtre commun le plus proche de deux espèces (nœud de l'arbre) */
export function cousinage(a, b) { return NOEUDS.get(ancetreCommun(a.branche, b.branche)); }

/** Pastille de planche */
export function pastille(e) {
  const p = PLANCHES[e.planche];
  return el('span', { class: 'vv-pastille', style: { '--c': p.couleur } }, `${p.icone} ${p.nom}`);
}

/** Recherche sans accents ni majuscules */
export const simplifier = (t) => String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
