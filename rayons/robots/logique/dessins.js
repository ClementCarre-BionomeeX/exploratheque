// SPDX-License-Identifier: LGPL-3.0-or-later
// Les dessins du labo de logique (texte SVG, aucun document : importable dans Node).
//   gabarit(piece, boites)  → { w, h, entrees: [{ nom, y, largeur }], sorties: [{ nom, y, largeur }] } (repère de la pièce)
//   corps(piece, boites, valeurs) → texte SVG du corps de la pièce (sans les broches)
//   symbolePorte(type, { taille, valeurs }) → un <svg> autonome d'une porte (pour les textes des livres)
// Les portes ont la forme « en D » (ET), « en bouclier » (OU), le rond « ○ » = « et on retourne tout ».
// Chaque porte porte aussi son NOM écrit en français : un enfant n'a pas à retenir les formes.
import { PORTES, broches } from './moteur.js';

const f = (x) => +Number(x).toFixed(1);
export const COULEURS = { un: '#e8a400', zero: '#8d8577', bus: '#2f6db5' };

export function gabarit(p, boites = {}) {
  const b = broches(p, boites);
  const w1 = (n) => Math.max(1, Math.min(8, n || 1));
  const L = w1(p.largeur);
  if (PORTES[p.type]) {
    const deux = b.entrees.length === 2;
    return { w: 76, h: 52, entrees: deux ? [{ nom: 'A', y: 14 }, { nom: 'B', y: 38 }] : [{ nom: 'A', y: 26 }], sorties: [{ nom: 'S', y: 26 }] };
  }
  if (p.type === 'interrupteur') return L === 1 ? { w: 62, h: 46, entrees: [], sorties: [{ nom: 'S', y: 23 }] } : { w: 28 + 18 * L, h: 58, entrees: [], sorties: [{ nom: 'S', y: 29, largeur: L }] };
  if (p.type === 'horloge') return { w: 66, h: 46, entrees: [], sorties: [{ nom: 'S', y: 23 }] };
  if (p.type === 'lampe') return L === 1 ? { w: 58, h: 46, entrees: [{ nom: 'A', y: 23 }], sorties: [] } : { w: 28 + 18 * L, h: 58, entrees: [{ nom: 'A', y: 29, largeur: L }], sorties: [] };
  if (p.type === 'regrouper' || p.type === 'separer') {
    const h = 20 + 24 * L, fils = Array.from({ length: L }, (_, k) => ({ nom: String(k), y: h - 22 - 24 * k }));
    const bus = [{ nom: p.type === 'regrouper' ? 'S' : 'A', y: h / 2, largeur: L }];
    return p.type === 'regrouper' ? { w: 40, h, entrees: fils, sorties: bus } : { w: 40, h, entrees: bus, sorties: fils };
  }
  if (p.type === 'boite') {
    const lg = b.largeurs || {};
    const n = Math.max(b.entrees.length, b.sorties.length, 1);
    const h = 34 + 30 * n;
    const pos = (liste) => liste.map((nom, k) => ({ nom, y: 34 + 30 * k + (30 * (n - liste.length)) / 2 + 2, largeur: lg[nom] || 1 }));
    return { w: 132, h, entrees: pos(b.entrees), sorties: pos(b.sorties) };
  }
  return { w: 40, h: 40, entrees: [], sorties: [] };
}

/** La forme d'une porte, dessinée dans un rectangle w × h (entrées à gauche, sortie à droite) */
function formePorte(type, w, h, allume) {
  const rond = ['non', 'nonet', 'nonou'].includes(type);
  const xd = rond ? w - 12 : w - 4; // bout de la forme (avant le rond)
  const remplir = allume ? '#fff4cf' : '#fff';
  let d;
  if (type === 'non') d = `M8,6 L${xd},${h / 2} L8,${h - 6} Z`;
  else if (type === 'et' || type === 'nonet') d = `M8,4 H${f(xd - (h - 8) / 2)} A${f((h - 8) / 2)},${f((h - 8) / 2)} 0 0 1 ${f(xd - (h - 8) / 2)},${h - 4} H8 Z`;
  else d = `M6,4 Q${f(xd * 0.55)},4 ${xd},${h / 2} Q${f(xd * 0.55)},${h - 4} 6,${h - 4} Q18,${h / 2} 6,4 Z`; // ou, nonou, oux
  let s = `<path d="${d}" fill="${remplir}" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/>`;
  if (type === 'oux') s += `<path d="M1,4 Q13,${h / 2} 1,${h - 4}" fill="none" stroke="currentColor" stroke-width="2.4"/>`;
  if (rond) s += `<circle cx="${xd + 5}" cy="${h / 2}" r="5" fill="${remplir}" stroke="currentColor" stroke-width="2.2"/>`;
  return s;
}

const texte = (x, y, t, { taille = 12, poids = 800, ancre = 'middle', couleur = 'currentColor', classe = '' } = {}) =>
  `<text x="${f(x)}" y="${f(y)}" text-anchor="${ancre}" font-size="${taille}" font-weight="${poids}" fill="${couleur}"${classe ? ` class="${classe}"` : ''}>${t}</text>`;

/** Le corps d'une pièce. valeurs : { sortie: nombre, entree: nombre, v } pour les allumer. */
export function corps(p, boites = {}, val = {}) {
  const g = gabarit(p, boites);
  const { w, h } = g;
  const L = Math.max(1, Math.min(8, p.largeur || 1));
  if (PORTES[p.type]) {
    return formePorte(p.type, w, h, val.sortie === 1) + texte(w / 2 - 6, h + 14, PORTES[p.type].nom, { taille: 11 });
  }
  if (p.type === 'interrupteur') {
    const v = p.v || 0;
    const nom = texte(4, -6, p.nom || '', { ancre: 'start', taille: 14 });
    if (L === 1) {
      return `<rect x="2" y="2" width="${w - 4}" height="${h - 4}" rx="10" fill="${v ? '#ffe9a6' : '#eee8dc'}" stroke="currentColor" stroke-width="2"/>`
        + `<rect x="10" y="12" width="${w - 20}" height="22" rx="11" fill="${v ? COULEURS.un : '#bdb4a4'}"/>`
        + `<circle cx="${v ? w - 21 : 21}" cy="23" r="9" fill="#fff" stroke="#555" stroke-width="1.2"/>`
        + texte(v ? 22 : w - 22, 28, v ? '1' : '0', { taille: 13, couleur: v ? '#5a3c00' : '#444' }) + nom;
    }
    let s = `<rect x="2" y="2" width="${w - 4}" height="${h - 4}" rx="10" fill="#eee8dc" stroke="currentColor" stroke-width="2"/>`;
    for (let k = 0; k < L; k++) { // le bit le plus grand à gauche, comme quand on écrit un nombre
      const bitN = L - 1 - k, b = (v >> bitN) & 1, x = 12 + 18 * k;
      s += `<rect x="${x}" y="8" width="15" height="22" rx="4" fill="${b ? COULEURS.un : '#c9c0b0'}" stroke="#555" stroke-width="1" data-bit="${bitN}"/>`
        + texte(x + 7.5, 24, String(b), { taille: 11, couleur: '#222' });
    }
    return s + texte(w / 2, h - 10, `= ${v}`, { taille: 13 }) + nom;
  }
  if (p.type === 'horloge') {
    const v = p.v || 0;
    return `<rect x="2" y="2" width="${w - 4}" height="${h - 4}" rx="10" fill="${v ? '#ffe9a6' : '#e3ecf7'}" stroke="currentColor" stroke-width="2"/>`
      + `<path d="M10,32 h9 v-18 h11 v18 h11 v-18 h11" fill="none" stroke="${v ? COULEURS.un : '#2f6db5'}" stroke-width="3"/>`
      + texte(4, -6, 'H ⏱️', { ancre: 'start', taille: 14 });
  }
  if (p.type === 'lampe') {
    const v = val.entree || 0;
    const nom = texte(4, -6, p.nom || '', { ancre: 'start', taille: 14 });
    if (L === 1) {
      return (v ? `<circle cx="${w / 2 + 4}" cy="23" r="24" fill="#ffd84a" opacity=".45" class="lueur-logique"/>` : '')
        + `<circle cx="${w / 2 + 4}" cy="23" r="16" fill="${v ? '#ffcf1f' : '#d8d2c4'}" stroke="currentColor" stroke-width="2.2"/>`
        + texte(w / 2 + 4, 28, String(v), { taille: 13, couleur: v ? '#5a3c00' : '#555' }) + nom;
    }
    let s = `<rect x="2" y="2" width="${w - 4}" height="${h - 4}" rx="10" fill="#f6f1e6" stroke="currentColor" stroke-width="2"/>`;
    for (let k = 0; k < L; k++) {
      const bitN = L - 1 - k, b = (v >> bitN) & 1, x = 19.5 + 18 * k;
      s += `<circle cx="${x}" cy="18" r="7.5" fill="${b ? '#ffcf1f' : '#d8d2c4'}" stroke="#555" stroke-width="1"/>`;
    }
    return s + texte(w / 2, h - 10, `= ${v}`, { taille: 13 }) + nom;
  }
  if (p.type === 'regrouper' || p.type === 'separer') {
    let s = `<rect x="6" y="2" width="${w - 12}" height="${h - 4}" rx="6" fill="#dbe8f7" stroke="${COULEURS.bus}" stroke-width="2.2"/>`;
    for (const b of (p.type === 'regrouper' ? g.entrees : g.sorties)) s += texte(w / 2, b.y + 4, String(2 ** Number(b.nom)), { taille: 10, poids: 700, couleur: '#1d4c85' });
    return s + texte(w / 2, -6, p.type === 'regrouper' ? 'regrouper' : 'séparer', { taille: 10, poids: 700 });
  }
  if (p.type === 'boite') {
    const d = boites[p.boite];
    let s = `<rect x="2" y="2" width="${w - 4}" height="${h - 4}" rx="10" fill="${d ? (d.scellee ? '#efe6f7' : '#e9f3e6') : '#f8dcd8'}" stroke="currentColor" stroke-width="2.4"/>`
      + `<rect x="2" y="2" width="${w - 4}" height="24" rx="10" fill="${d && d.scellee ? '#7d4fb3' : '#2e7b55'}"/>`
      + texte(w / 2, 19, `${d && d.scellee ? '🔒 ' : ''}${(d && d.icone) || '📦'} ${p.boite}`, { taille: p.boite.length > 10 ? 10 : 12, couleur: '#fff' });
    for (const b of g.entrees) s += texte(12, b.y + 4, b.largeur > 1 ? `${b.nom}⁽${b.largeur}⁾` : b.nom, { ancre: 'start', taille: 11, poids: 700 });
    for (const b of g.sorties) s += texte(w - 12, b.y + 4, b.largeur > 1 ? `${b.nom}⁽${b.largeur}⁾` : b.nom, { ancre: 'end', taille: 11, poids: 700 });
    if (!d) s += texte(w / 2, h - 8, 'boîte perdue', { taille: 10, couleur: '#c0392b' });
    return s;
  }
  return '';
}

/** Un <svg> autonome d'une porte, avec des petits fils, pour les textes des livres */
export function symbolePorte(type, { taille = 110, etiquettes = true } = {}) {
  const w = 76, h = 52, deux = PORTES[type].entrees.length === 2;
  const fil = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="currentColor" stroke-width="2.4"/>`;
  const ent = deux ? fil(-16, 14, 8, 14) + fil(-16, 38, 8, 38) : fil(-16, 26, 8, 26);
  const et = etiquettes ? (deux ? texte(-20, 18, 'A', { ancre: 'end', taille: 12 }) + texte(-20, 42, 'B', { ancre: 'end', taille: 12 }) : texte(-20, 30, 'A', { ancre: 'end', taille: 12 })) + texte(w + 20, 30, 'S', { ancre: 'start', taille: 12 }) : '';
  return `<svg class="symbole-logique" viewBox="-34 -6 ${w + 70} ${h + 26}" width="${taille}" role="img" aria-label="porte ${PORTES[type].nom}">${ent}${fil(w, 26, w + 16, 26)}${formePorte(type, w, h, false)}${texte(w / 2 - 6, h + 16, PORTES[type].nom, { taille: 11 })}${et}</svg>`;
}
