// SPDX-License-Identifier: LGPL-3.0-or-later
// Vignettes des espèces des fiches (photo de especes.json) et des vignettes de « Tout le vivant » (commun/vignettes.js),
// à poser à côté des noms dans les textes. Un id inconnu ne donne rien (pas d'erreur).
import { vignette, vignettes } from '../../../commun/vignette.js';
import { VIGNETTES } from './vignettes.js';
import { chargerEspeces } from './especes.js';

const PAR_ID = new Map((await chargerEspeces()).map((e) => [e.id, e]));

export function donneesVignette(id) {
  if (typeof id === 'object') { const b = donneesVignette(id.id); return b && { ...b, ...id }; }
  if (VIGNETTES[id]) return VIGNETTES[id];
  const e = PAR_ID.get(id);
  if (!e || !e.photo) return null;
  return { fichier: `rayons/vivant/${e.photo.fichier}`, nom: e.nomFr, latin: e.nomLatin, note: '', auteur: e.photo.auteur, licence: e.photo.licence, url: e.photo.url };
}
export const vig = (...ids) => (ids.length === 1 ? vignette(donneesVignette(ids[0])) : vignettes(...ids.map(donneesVignette)));
export const vigRangee = (...ids) => vignettes(...ids.map(donneesVignette));
