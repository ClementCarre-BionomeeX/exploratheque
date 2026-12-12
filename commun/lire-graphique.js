// SPDX-License-Identifier: LGPL-3.0-or-later
// « Comment lire ce graphique » : une petite boîte pas à pas, posée juste avant un graphique, un schéma à l'échelle ou une jauge.
// Ouverte la première fois qu'on la rencontre (souvenir gardé dans ce navigateur), puis repliée mais toujours là.
// Et lisible() : toucher une barre / une case / un point écrit sa valeur en phrase dans une zone de lecture.
import { el } from './outils.js';

const CLE = (id) => `lire-graphique-${id}`;
function dejaVu(id) { try { return localStorage.getItem(CLE(id)) === '1'; } catch (e) { return false; } }
function marquerVu(id) { try { localStorage.setItem(CLE(id), '1'); } catch (e) { /* mémoire indisponible */ } }

/** id : nom unique du graphique ; titre : « ces barres », « la colonne »… ; etapes : phrases (HTML permis) dans l'ordre de lecture */
export function commentLire(id, titre, etapes) {
  const ouvert = !dejaVu(id);
  const d = el('details', { class: 'lire-graphique', 'data-lire': id },
    el('summary', {}, `📖 Comment lire ${titre}`),
    el('ol', {}, ...etapes.map((t) => el('li', { html: t }))));
  if (ouvert) d.open = true;
  d.addEventListener('toggle', () => { if (!d.open) marquerVu(id); });
  return d;
}

/** Une zone où s'écrit la phrase de la valeur touchée */
export function zoneLecture(texteDepart = 'Touche une barre pour lire sa valeur en phrase.') {
  return el('p', { class: 'lecture-valeur', 'aria-live': 'polite' }, `👆 ${texteDepart}`);
}

/** Rend un élément touchable : il écrit phrase (texte ou fonction → HTML) dans la zone de lecture */
export function lisible(elt, phrase, zone) {
  elt.classList.add('lisible');
  elt.setAttribute('role', 'button');
  elt.setAttribute('tabindex', '0');
  const lire = (e) => {
    if (e) e.stopPropagation();
    zone.innerHTML = `👉 ${typeof phrase === 'function' ? phrase() : phrase}`;
    zone.parentElement?.querySelectorAll('.lisible.lu').forEach((x) => x.classList.remove('lu'));
    elt.classList.add('lu');
  };
  elt.addEventListener('click', lire);
  elt.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); lire(e); } });
  return elt;
}
