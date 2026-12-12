// SPDX-License-Identifier: LGPL-3.0-or-later
// Agrandir une image : toucher une photo l'ouvre en grand (avec son crédit) ;
// toucher à nouveau (l'image ou le fond) ou Échap la referme.
// Marche sur toutes les pages : un seul écouteur sur le document.
// Une image qui ne doit pas s'agrandir porte data-pas-zoom (ou est dans un bouton / un lien).

import { el } from './outils.js';

const TAILLE_MINI = 40; // les petites icônes ne s'ouvrent pas

function creditDe(img) {
  // le crédit est en général à côté de l'image : figcaption, ou un élément dont la classe parle de crédit
  const boite = img.closest('figure, .carte-appli, [class*="photo"], [class*="carte"], [class*="fiche"]') || img.parentElement;
  const c = boite && boite.querySelector('figcaption, [class*="credit"], .credit, small');
  return c ? c.innerHTML : (img.title || '');
}

let ouvert = null;
function fermer() { if (ouvert) { ouvert.remove(); ouvert = null; } }

function ouvrir(img) {
  fermer();
  const grande = el('img', { src: img.currentSrc || img.src, alt: img.alt || '', class: 'zoom-image-photo' });
  const credit = creditDe(img);
  ouvert = el('div', { class: 'zoom-image', role: 'dialog', 'aria-label': img.alt || 'Image agrandie', tabindex: '-1' },
    grande,
    img.alt && !credit.replace(/<[^>]*>/g, '').includes(img.alt) ? el('div', { class: 'zoom-image-legende' }, img.alt) : null,
    credit ? el('div', { class: 'zoom-image-credit', html: credit }) : null,
    el('div', { class: 'zoom-image-aide' }, 'Touche l\'image pour la refermer'));
  ouvert.addEventListener('click', (e) => { if (!e.target.closest('a')) fermer(); });
  document.body.append(ouvert);
  ouvert.focus();
}

document.addEventListener('click', (e) => {
  const img = e.target.closest('img');
  if (!img || ouvert?.contains(img)) return;
  if (img.closest('button, a, [data-pas-zoom], .blocklyDiv, .injectionDiv') || img.hasAttribute('data-pas-zoom')) return;
  const r = img.getBoundingClientRect();
  if (r.width < TAILLE_MINI && r.height < TAILLE_MINI) return;
  e.preventDefault();
  e.stopPropagation();
  ouvrir(img);
}, true);

document.addEventListener('keydown', (e) => { if (e.key === 'Escape') fermer(); });
