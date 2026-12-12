// SPDX-License-Identifier: LGPL-3.0-or-later
// Le badge de licence : un petit dessin (SVG autonome) qui dit qui a créé une œuvre et ce qu'on a le droit d'en faire.
// Fabriqué dans le livre « Choisis la licence de ton œuvre », réutilisable dans l'atelier de bande dessinée.
//
// CONTRAT POUR L'ATELIER BD (rayons/creer/bd/) :
//
//   import { elementBadge, badgeSVG, validerBadge, dernierBadge, RATIO_BADGE } from '../droits/badge.js';
//
//   // 1. L'élément de planche (JSON, se range dans page.elements[] du format BD) :
//   const el = elementBadge({ licence: 'by-sa', auteur: 'Sacha', annee: 2026, titre: 'Mon dragon' });
//   // → { type: 'badge', licence: 'CC BY-SA', version: '4.0', cle: 'by-sa', auteur: 'Sacha', annee: 2026,
//   //     titre: 'Mon dragon', url: 'https://creativecommons.org/licenses/by-sa/4.0/deed.fr', w: 48, h: 18 }
//   //   x, y, w, h (en mm sur la feuille A4) : ajoutés par l'atelier (w et h ont des valeurs par défaut, h = w / RATIO_BADGE).
//   //   « licence » accepte en entrée la clé ('by-sa'), le nom court ('CC BY-SA') ou le code ('CC BY-SA 4.0').
//   //   Clés possibles : cc0, by, by-sa, by-nd, by-nc, by-nc-sa, by-nc-nd, tous-droits.
//
//   // 2. Le dessin : une chaîne SVG autonome (xmlns, pas d'image ni de lien externe, pas de script),
//   //    viewBox 0 0 240 90 ; à mettre dans un <g> (après DOMParser) ou en <img src="data:image/svg+xml,…">.
//   const svg = badgeSVG(el);              // ou badgeSVG(el, { largeur: 200 }) pour fixer width/height
//   const url = badgeDataURL(el);          // « data:image/svg+xml;charset=utf-8,… »
//
//   // 3. Vérifier/normaliser un élément venu d'un document : validerBadge(el) → { ok, erreurs[], badge }
//
//   // 4. Le dernier badge fabriqué par l'enfant (gardé sur l'appareil, rien n'est envoyé) :
//   const b = dernierBadge();              // élément badge ou null  (clé localStorage « exploratheque.creer.droits.badge »)
//
// Les petits dessins (pictogrammes) sont dessinés pour ce site : ils ne reprennent pas les logos de Creative Commons
// (marques déposées que l'on ne peut pas modifier, voir donnees/SOURCES.md). Les noms « CC BY-SA »… sont écrits en clair.

import { LICENCES, PHRASES } from './licences.js';

export const RATIO_BADGE = 240 / 90;
export const LARGEUR_BADGE_MM = 48;
const CLE_STOCKAGE = 'exploratheque.creer.droits.badge';

/** Pictogrammes (viewBox 0 0 24 24), dessinés en traits, couleur via currentColor ou « c » */
export const PICTOS = {
  // une étiquette avec un nom : « dis mon nom »
  by: (c) => `<path d="M3 7h13l5 5-5 5H3z" fill="none" stroke="${c}" stroke-width="2" stroke-linejoin="round"/><circle cx="16.5" cy="12" r="1.4" fill="${c}"/><path d="M6 10.5h6M6 13.5h4" stroke="${c}" stroke-width="2" stroke-linecap="round"/>`,
  // deux flèches qui tournent : « partage pareil »
  sa: (c) => `<path d="M5 12a7 7 0 0 1 12-5" fill="none" stroke="${c}" stroke-width="2.2" stroke-linecap="round"/><path d="M17 3v4h-4" fill="none" stroke="${c}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M19 12a7 7 0 0 1-12 5" fill="none" stroke="${c}" stroke-width="2.2" stroke-linecap="round"/><path d="M7 21v-4h4" fill="none" stroke="${c}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`,
  // une pièce barrée : « pas pour gagner de l'argent »
  nc: (c) => `<circle cx="12" cy="12" r="8" fill="none" stroke="${c}" stroke-width="2"/><path d="M14.8 8.6a4 4 0 1 0 0 6.8M7.5 11h5M7.5 13.2h5" fill="none" stroke="${c}" stroke-width="1.7" stroke-linecap="round"/><path d="M4 20 20 4" stroke="${c}" stroke-width="2.4" stroke-linecap="round"/>`,
  // un crayon barré : « ne change rien »
  nd: (c) => `<path d="M5 19l1-4 9-9 3 3-9 9z" fill="none" stroke="${c}" stroke-width="2" stroke-linejoin="round"/><path d="M13 8l3 3" stroke="${c}" stroke-width="2"/><path d="M4 4l16 16" stroke="${c}" stroke-width="2.4" stroke-linecap="round"/>`,
  // un paquet cadeau : « je donne tout »
  cc0: (c) => `<rect x="4" y="10" width="16" height="10" rx="1.5" fill="none" stroke="${c}" stroke-width="2"/><rect x="3" y="7" width="18" height="4" rx="1" fill="none" stroke="${c}" stroke-width="2"/><path d="M12 7v13" stroke="${c}" stroke-width="2"/><path d="M12 7c-2-4-6-3-4 0M12 7c2-4 6-3 4 0" fill="none" stroke="${c}" stroke-width="1.8"/>`,
  // un cadenas : « il faut me demander »
  'tous-droits': (c) => `<rect x="5" y="10.5" width="14" height="10" rx="2" fill="none" stroke="${c}" stroke-width="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" fill="none" stroke="${c}" stroke-width="2"/><circle cx="12" cy="15.5" r="1.6" fill="${c}"/>`,
};
/** Un pictogramme seul, en SVG autonome (pour les boutons et les cartes du livre) */
export function pictoSVG(cle, { couleur = 'currentColor', taille = 24 } = {}) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="${taille}" height="${taille}" aria-hidden="true">${PICTOS[cle](couleur)}</svg>`;
}

/** Couleur du badge selon la licence (plus c'est libre, plus c'est vert) */
export const COULEURS = { cc0: '#2e8b57', by: '#2f7d5b', 'by-sa': '#2f6db5', 'by-nd': '#6b3fa0', 'by-nc': '#b06a10', 'by-nc-sa': '#a0522d', 'by-nc-nd': '#8a3a3a', 'tous-droits': '#5e3a1f' };

const echapper = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const couper = (t, n) => { const s = String(t ?? '').trim(); return s.length > n ? `${s.slice(0, n - 1)}…` : s; };

/** Trouve la clé d'une licence à partir de 'by-sa', 'CC BY-SA', 'CC BY-SA 4.0', '©'… */
export function cleLicence(v) {
  if (!v) return null;
  const s = String(v).trim();
  if (LICENCES[s]) return s;
  for (const [k, L] of Object.entries(LICENCES)) if (s === L.court || s === L.code) return k;
  const m = /^CC\s+([A-Z-]+)(\s+\d\.\d)?$/i.exec(s);
  if (m && LICENCES[m[1].toLowerCase()]) return m[1].toLowerCase();
  if (/^cc0/i.test(s)) return 'cc0';
  return null;
}

/** L'élément de planche BD (JSON) */
export function elementBadge({ licence, auteur = '', annee = new Date().getFullYear(), titre = '', x, y, w = LARGEUR_BADGE_MM } = {}) {
  const cle = cleLicence(licence) || 'tous-droits';
  const L = LICENCES[cle];
  const el = {
    type: 'badge', licence: L.court, version: cle === 'tous-droits' ? null : L.code.split(' ').pop(), cle,
    auteur: couper(auteur, 40), annee: Number(annee) || null, titre: couper(titre, 60), url: L.url,
    w, h: Math.round((w / RATIO_BADGE) * 10) / 10,
  };
  if (x !== undefined) el.x = x;
  if (y !== undefined) el.y = y;
  return el;
}

/** Vérifie et normalise un élément badge venu d'un document */
export function validerBadge(el) {
  const erreurs = [];
  if (!el || typeof el !== 'object') return { ok: false, erreurs: ['pas un objet'], badge: null };
  if (el.type !== 'badge') erreurs.push('type différent de « badge »');
  const cle = cleLicence(el.cle || el.licence);
  if (!cle) erreurs.push(`licence inconnue : ${el.licence}`);
  for (const k of ['x', 'y', 'w', 'h']) if (el[k] !== undefined && !Number.isFinite(el[k])) erreurs.push(`${k} n'est pas un nombre`);
  return { ok: !erreurs.length, erreurs, badge: erreurs.length ? null : { ...el, ...elementBadge({ ...el, licence: cle }), ...(el.h !== undefined ? { h: el.h } : {}) } };
}

/** Le dessin du badge (chaîne SVG autonome, viewBox 0 0 240 90) */
export function badgeSVG(el, { largeur } = {}) {
  const cle = cleLicence(el.cle || el.licence) || 'tous-droits';
  const L = LICENCES[cle];
  const c = COULEURS[cle];
  const pictos = cle === 'cc0' || cle === 'tous-droits' ? [cle] : L.elements;
  const taillePicto = pictos.length > 2 ? 18 : 24;
  const ecart = taillePicto + 3;
  const debut = 34 - ((pictos.length - 1) * ecart) / 2;
  const icones = pictos.map((p, i) => `<g transform="translate(${debut + i * ecart - taillePicto / 2} ${60 - taillePicto / 2}) scale(${taillePicto / 24})">${PICTOS[p]('#fff')}</g>`).join('');
  const auteur = el.auteur ? `de ${couper(el.auteur, 28)}` : 'Œuvre';
  const annee = el.annee ? String(el.annee) : '';
  const titre = el.titre ? couper(el.titre, 34) : '';
  // texte trop long pour la place (environ 158 unités) : on le serre
  const serrer = (t, taille) => (t.length * taille * 0.56 > 158 ? ' textLength="158" lengthAdjust="spacingAndGlyphs"' : '');
  const dim = largeur ? ` width="${largeur}" height="${Math.round(largeur / RATIO_BADGE)}"` : '';
  const ligneAuteur = annee ? `${auteur} · ${annee}` : auteur;
  const lignes = [
    titre ? `<text x="153" y="26" font-size="13" font-style="italic" text-anchor="middle" fill="#2b2620"${serrer(titre, 13)}>${echapper(titre)}</text>` : '',
    `<text x="153" y="${titre ? 47 : 38}" font-size="15" font-weight="700" text-anchor="middle" fill="#2b2620"${serrer(ligneAuteur, 15)}>${echapper(ligneAuteur)}</text>`,
    `<text x="153" y="${titre ? 72 : 68}" font-size="${cle === 'tous-droits' ? 15 : 18}" font-weight="800" text-anchor="middle" fill="${c}">${echapper(cle === 'tous-droits' ? '© demande-moi' : L.court)}</text>`,
  ].join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 90"${dim} font-family="Nunito, 'Segoe UI', sans-serif" role="img" aria-label="${echapper(`${L.court} ${ligneAuteur}`)}">`
    + `<rect x="2" y="2" width="236" height="86" rx="14" fill="#fffdf6" stroke="${c}" stroke-width="4"/>`
    + `<path d="M2 16a14 14 0 0 1 14-14h52v86H16a14 14 0 0 1-14-14z" fill="${c}"/>`
    + `<text x="35" y="24" font-size="${cle === 'tous-droits' ? 22 : 17}" font-weight="800" text-anchor="middle" fill="#fff">${cle === 'tous-droits' ? '©' : cle === 'cc0' ? 'CC0' : 'CC'}</text>`
    + icones + lignes + '</svg>';
}
export function badgeDataURL(el) { return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(badgeSVG(el))}`; }

/** La phrase en mots simples qui va avec le badge */
export function phraseBadge(el) { return PHRASES[cleLicence(el.cle || el.licence) || 'tous-droits']; }

/** Garde / relit le dernier badge fabriqué (sur l'appareil seulement) */
export function garderBadge(el) { try { localStorage.setItem(CLE_STOCKAGE, JSON.stringify(el)); } catch { /* stockage indisponible */ } }
export function dernierBadge() {
  try { const v = validerBadge(JSON.parse(localStorage.getItem(CLE_STOCKAGE))); return v.ok ? v.badge : null; } catch { return null; }
}
