// SPDX-License-Identifier: LGPL-3.0-or-later
// Petits morceaux d'interface partagés par les livres de la planche « Les abysses ».
import { el } from '../../../commun/outils.js';
import { espece, lienFiche, nb } from './abysses-calculs.js';
import { PHOTOS_LIVRES, FAITS } from './donnees.js';
import { VIGNETTES } from './vignettes.js';
import { vignette, vignettes } from '../../../commun/vignette.js';

/** Une photo avec sa ligne de crédit visible */
export function photo(p, { classe = '' } = {}) {
  if (!p || !p.fichier) return el('div', { class: 'aby-sans-photo' }, 'pas de photo libre trouvée');
  return el('figure', { class: `aby-photo ${classe}` },
    el('img', { src: p.fichier, alt: p.alt || '', loading: 'lazy' }),
    el('figcaption', {}, '📷 ', p.auteur, ' — ', el('a', { href: p.url, target: '_blank', rel: 'noopener' }, p.licence)));
}
export const photoEspece = (id, o) => { const e = espece(id); return photo(e && e.photo && { ...e.photo, alt: e.nomFr }, o); };
export const photoLivre = (id, o) => { const p = PHOTOS_LIVRES.find((x) => x.id === id); return photo(p && { ...p.photo, alt: p.nomFr }, o); };

/** Profondeur d'une espèce, en mots */
export function texteProfondeur(e) {
  const p = e.profondeur_m;
  if (!p) return 'profondeur : on ne sait pas encore';
  if (p.min === p.max) return `vue vers ${nb(p.min)} m`;
  return `de ${nb(p.min)} à ${nb(p.max)} m`;
}
/** Petite carte d'une espèce : photo, nom, profondeur, lien vers sa fiche */
export function carteEspece(id, { faits = 1, photo: avecPhoto = true } = {}) {
  const e = espece(id);
  if (!e) return el('div', {}, id);
  return el('div', { class: 'aby-carte' },
    avecPhoto ? photoEspece(id, { classe: 'petite' }) : null,
    el('div', { class: 'aby-carte-texte' },
      el('b', {}, e.nomFr), ' ', el('i', {}, e.nomLatin),
      el('div', { class: 'etiquette' }, '↕ ', texteProfondeur(e), e.taille_m ? ` · ${e.taille_m < 1 ? nb(e.taille_m * 100, 1) + ' cm' : nb(e.taille_m, 1) + ' m'}` : ''),
      ...e.faits.slice(0, faits).map((f) => el('div', { class: 'aby-fait' }, f.texte)),
      el('a', { class: 'aby-lien-fiche', href: lienFiche(id) }, '📇 Sa fiche')));
}

/** Ligne « source » d'un ou plusieurs faits, pour le bas d'une appli */
export function sources(...ids) {
  const s = [...new Set(ids.map((i) => FAITS[i].source))];
  return el('details', { class: 'aby-sources' }, el('summary', {}, 'D\'où viennent ces nombres ?'),
    el('ul', {}, ...s.map((x) => el('li', {}, x))));
}

/** Boutons à choix (un seul actif) */
export function choix(options, valeur, quandChange, { classe = '' } = {}) {
  const boite = el('div', { class: `rangee aby-choix ${classe}` });
  const boutons = options.map((o) => el('button', {
    class: 'petit', 'data-v': o.v, 'aria-pressed': String(o.v === valeur), title: o.titre || '',
    style: o.couleur ? { '--pastille': o.couleur } : null,
    onclick: () => { boite.poser(o.v); quandChange(o.v); },
  }, o.couleur ? el('i', { class: 'aby-pastille' }) : null, o.texte));
  boite.append(...boutons);
  boite.poser = (v) => boutons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === String(v))));
  return boite;
}

/** Une étiquette de nombre (grande) */
export const gros = (txt) => el('span', { class: 'grand-nombre' }, txt);

/** Données d'une vignette : une espèce de la planche (sa photo) ou une vignette de vignettes.js */
export function donneesVignette(id) {
  if (typeof id === 'object') { const base = donneesVignette(id.id); return base && { ...base, ...id }; } // { id, nom, note } : même photo, autre légende
  if (VIGNETTES[id]) return VIGNETTES[id];
  const e = espece(id);
  if (!e || !e.photo) return null;
  return { fichier: e.photo.fichier, nom: e.nomFr, latin: e.nomLatin, note: '', auteur: e.photo.auteur, licence: e.photo.licence, url: e.photo.url };
}
/** HTML : une petite photo à droite du texte (un id) ou une rangée (plusieurs ids) */
export const vig = (...ids) => (ids.length === 1 ? vignette(donneesVignette(ids[0])) : vignettes(...ids.map(donneesVignette)));
export const vigRangee = (...ids) => vignettes(...ids.map(donneesVignette));

/** Hypothèse d'abord (règle du 19/12) : voile une partie de l'appli tant que l'hypothèse n'est pas verrouillée
 * (la réponse ne doit pas se lire avant). `oui` = false enlève le voile. */
export function voiler(noeud, oui = true) { if (noeud) noeud.classList.toggle('aby-voile', !!oui); }
