// SPDX-License-Identifier: LGPL-3.0-or-later
// Vignettes : une petite photo libre posée à côté du nom d'un être vivant, avec son crédit visible.
// Renvoie du HTML (texte), à glisser dans le texte d'une page ou dans une appli (el(..., { html })).
// Une vignette s'agrandit quand on la touche (commun/zoom-image.js), avec son crédit.
// p = { fichier (chemin depuis la racine du site), nom, latin, note, auteur, licence, url }
import { echapper } from './outils.js';

/** Une vignette ; { large: true } pour une photo un peu plus grande, { seule: false } dans une rangée */
export function vignette(p, { large = false, seule = true } = {}) {
  if (!p || !p.fichier) return '';
  const nom = p.nom ? `<b>${echapper(p.nom)}</b>` : '';
  const latin = p.latin && p.latin !== p.nom ? ` <i>${echapper(p.latin)}</i>` : '';
  const note = p.note ? `<span class="vignette-note">(${echapper(p.note)})</span>` : '';
  const alt = p.nom || p.latin || '';
  return `<figure class="vignette${large ? ' large' : ''}${seule ? ' seule' : ''}"><img src="${echapper(p.fichier)}" alt="${echapper(alt)}" loading="lazy">`
    + `<figcaption>${nom}${latin}${note}<span class="credit">📷 ${echapper(p.auteur || 'Wikimedia Commons')} · <a href="${echapper(p.url)}" target="_blank" rel="noopener">${echapper(p.licence || 'Commons')}</a></span></figcaption></figure>`;
}

/** Plusieurs vignettes côte à côte (une rangée qui passe à la ligne) */
export function vignettes(...ps) {
  const h = ps.flat().filter((p) => p && p.fichier).map((p) => vignette(p, { seule: false })).join('');
  return h ? `<div class="vignettes">${h}</div>` : '';
}
