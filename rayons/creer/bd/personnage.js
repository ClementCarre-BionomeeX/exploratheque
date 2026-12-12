// SPDX-License-Identifier: LGPL-3.0-or-later
// La fabrique de personnages : un personnage est une petite fiche (forme de tête, yeux, cheveux, habits…)
// dessinée en SVG dans une boîte 100 × 160 (les pieds en bas).
//   import { PERSO_DEFAUT, CHOIX_PERSO, svgPersonnage, normaliserPerso } from './personnage.js';

export const LARGEUR_PERSO = 100;
export const HAUTEUR_PERSO = 160;

/** Les choix possibles pour chaque partie (clé → liste de { id, nom }) */
export const CHOIX_PERSO = {
  tete: [{ id: 'rond', nom: 'Ronde' }, { id: 'ovale', nom: 'Ovale' }, { id: 'carre', nom: 'Carrée' }],
  yeux: [{ id: 'ronds', nom: 'Ronds' }, { id: 'points', nom: 'Points' }, { id: 'grands', nom: 'Grands' }, { id: 'amande', nom: 'Amande' }],
  expression: [{ id: 'joyeux', nom: 'Joyeux', icone: '😄' }, { id: 'triste', nom: 'Triste', icone: '😢' }, { id: 'surpris', nom: 'Surpris', icone: '😮' },
    { id: 'fache', nom: 'Fâché', icone: '😠' }, { id: 'peur', nom: 'Peur', icone: '😨' }, { id: 'neutre', nom: 'Calme', icone: '🙂' }],
  cheveux: [{ id: 'courts', nom: 'Courts' }, { id: 'longs', nom: 'Longs' }, { id: 'boucles', nom: 'Bouclés' }, { id: 'couettes', nom: 'Couettes' },
    { id: 'herisses', nom: 'Hérissés' }, { id: 'chignon', nom: 'Chignon' }, { id: 'aucun', nom: 'Aucun' }],
  oreilles: [{ id: 'aucune', nom: 'Humain' }, { id: 'chat', nom: 'Chat' }, { id: 'lapin', nom: 'Lapin' }, { id: 'ours', nom: 'Ours' }],
  corps: [{ id: 'fin', nom: 'Fin' }, { id: 'moyen', nom: 'Moyen' }, { id: 'rond', nom: 'Rond' }],
  habits: [{ id: 'tshirt', nom: 'T-shirt' }, { id: 'robe', nom: 'Robe' }, { id: 'salopette', nom: 'Salopette' }, { id: 'cape', nom: 'Cape' }, { id: 'pull', nom: 'Pull rayé' }],
  accessoire: [{ id: 'aucun', nom: 'Rien' }, { id: 'chapeau', nom: 'Chapeau' }, { id: 'lunettes', nom: 'Lunettes' }, { id: 'couronne', nom: 'Couronne' }, { id: 'noeud', nom: 'Nœud' }],
};

/** Palettes proposées pour les couleurs */
export const COULEURS_PERSO = {
  peau: ['#ffe0c4', '#f6c69c', '#d9a06e', '#a86b42', '#6e4428', '#b8e0a0', '#c7c2f0', '#f4f4f4'],
  cheveux: ['#2b2620', '#6a4426', '#b5652e', '#e8c15a', '#f2f2f2', '#e8536a', '#2f86c4', '#7d4fb3'],
  yeux: ['#3a2a1a', '#2f86c4', '#3f8f4a', '#7d4fb3'],
  habits: ['#e8536a', '#f39c34', '#ffd84a', '#5bbf5f', '#2f86c4', '#7d4fb3', '#c2477f', '#fff8ea', '#3a3a52'],
};

export const PERSO_DEFAUT = Object.freeze({
  nom: 'Mon héros', tete: 'rond', peau: '#ffe0c4', yeux: 'ronds', couleurYeux: '#3a2a1a', expression: 'joyeux',
  cheveux: 'courts', couleurCheveux: '#6a4426', oreilles: 'aucune', corps: 'moyen',
  habits: 'tshirt', couleurHabits: '#2f86c4', couleurBas: '#3a3a52', accessoire: 'aucun',
});

const COULEUR = /^#[0-9a-f]{3}([0-9a-f]{3})?$/i;
/** Remet une fiche de personnage en état (valeurs inconnues → valeurs par défaut) */
export function normaliserPerso(p = {}) {
  const r = { ...PERSO_DEFAUT };
  for (const [cle, choix] of Object.entries(CHOIX_PERSO)) if (choix.some((c) => c.id === p[cle])) r[cle] = p[cle];
  for (const cle of ['peau', 'couleurYeux', 'couleurCheveux', 'couleurHabits', 'couleurBas']) if (COULEUR.test(p[cle] || '')) r[cle] = p[cle];
  if (typeof p.nom === 'string' && p.nom.trim()) r.nom = p.nom.trim().slice(0, 40);
  if (typeof p.id === 'string') r.id = p.id;
  return r;
}

const L = 'stroke="#2b2620" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"';
const fonce = (hex, f = 0.75) => {
  let h = hex.replace('#', ''); if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  const n = parseInt(h, 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.round(v * f));
  return `rgb(${c.join(',')})`;
};

// Le centre de la tête et sa taille
const CX = 50, CY = 42;
const formeTete = (t, peau) => {
  if (t === 'ovale') return `<ellipse cx="${CX}" cy="${CY}" rx="22" ry="27" fill="${peau}" ${L}/>`;
  if (t === 'carre') return `<rect x="${CX - 24}" y="${CY - 24}" width="48" height="50" rx="10" fill="${peau}" ${L}/>`;
  return `<circle cx="${CX}" cy="${CY}" r="25" fill="${peau}" ${L}/>`;
};

function oreilles(o, peau, cheveux) {
  if (o === 'chat') return `<polygon points="28,30 30,6 46,20" fill="${cheveux}" ${L}/><polygon points="72,30 70,6 54,20" fill="${cheveux}" ${L}/><polygon points="32,24 33,12 41,20" fill="#f2a1c4"/><polygon points="68,24 67,12 59,20" fill="#f2a1c4"/>`;
  if (o === 'lapin') return `<ellipse cx="38" cy="8" rx="7" ry="20" fill="${cheveux}" ${L}/><ellipse cx="62" cy="8" rx="7" ry="20" fill="${cheveux}" ${L}/><ellipse cx="38" cy="9" rx="3" ry="13" fill="#f2a1c4"/><ellipse cx="62" cy="9" rx="3" ry="13" fill="#f2a1c4"/>`;
  if (o === 'ours') return `<circle cx="30" cy="22" r="9" fill="${cheveux}" ${L}/><circle cx="70" cy="22" r="9" fill="${cheveux}" ${L}/><circle cx="30" cy="22" r="4" fill="${peau}"/><circle cx="70" cy="22" r="4" fill="${peau}"/>`;
  return `<ellipse cx="25" cy="${CY + 2}" rx="4" ry="6" fill="${peau}" ${L}/><ellipse cx="75" cy="${CY + 2}" rx="4" ry="6" fill="${peau}" ${L}/>`;
}

function cheveuxArriere(c, col) {
  if (c === 'longs') return `<path d="M24 36 Q22 12 50 12 Q78 12 76 36 L80 78 Q66 70 62 60 L38 60 Q34 70 20 78 Z" fill="${col}" ${L}/>`;
  if (c === 'couettes') return `<ellipse cx="18" cy="${CY + 4}" rx="9" ry="16" fill="${col}" ${L}/><ellipse cx="82" cy="${CY + 4}" rx="9" ry="16" fill="${col}" ${L}/>`;
  if (c === 'chignon') return `<circle cx="${CX}" cy="12" r="11" fill="${col}" ${L}/>`;
  if (c === 'boucles') return `<g fill="${col}" ${L}>${[[26, 30], [74, 30], [24, 46], [76, 46], [28, 60], [72, 60]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9"/>`).join('')}</g>`;
  return '';
}
function cheveuxAvant(c, col) {
  if (c === 'aucun') return '';
  if (c === 'herisses') return `<path d="M26 34 L22 14 L34 24 L36 6 L46 20 L52 2 L58 20 L66 6 L68 24 L80 14 L74 34 Q50 24 26 34 Z" fill="${col}" ${L}/>`;
  if (c === 'boucles') return `<g fill="${col}" ${L}>${[[30, 22], [42, 16], [56, 15], [69, 21], [36, 28], [62, 27]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9"/>`).join('')}</g>`;
  if (c === 'longs' || c === 'couettes' || c === 'chignon') return `<path d="M25 38 Q24 14 50 14 Q76 14 75 38 Q64 26 50 28 Q36 26 25 38 Z" fill="${col}" ${L}/>`;
  return `<path d="M25 36 Q24 14 50 14 Q76 14 75 36 Q70 28 62 30 Q56 22 48 28 Q38 24 25 36 Z" fill="${col}" ${L}/>`;
}

function yeux(type, couleur, expr) {
  const ex = 11, ey = CY - 2;
  const unOeil = (x) => {
    if (expr === 'joyeux' && type !== 'grands') return `<path d="M${x - 5} ${ey + 1} Q${x} ${ey - 5} ${x + 5} ${ey + 1}" fill="none" ${L} stroke-width="2.6"/>`;
    const grand = type === 'grands' || expr === 'surpris' || expr === 'peur';
    if (type === 'points' && !grand) return `<circle cx="${x}" cy="${ey}" r="2.6" fill="#2b2620"/>`;
    const r = grand ? 7 : type === 'amande' ? 5 : 5.5;
    const ry = type === 'amande' && !grand ? 3.6 : r;
    const pup = expr === 'peur' ? 1.8 : grand ? 3.6 : 3;
    return `<ellipse cx="${x}" cy="${ey}" rx="${r}" ry="${ry}" fill="#fff" ${L} stroke-width="1.6"/><circle cx="${x + 0.6}" cy="${ey + 0.4}" r="${pup}" fill="${couleur}"/><circle cx="${x + 1.6}" cy="${ey - 1.2}" r="1.1" fill="#fff"/>`;
  };
  return unOeil(CX - ex) + unOeil(CX + ex);
}

function sourcils(expr, col) {
  const y = CY - 12, s = `fill="none" stroke="${col === '#f2f2f2' ? '#888' : fonce(col, 0.8)}" stroke-width="2.6" stroke-linecap="round"`;
  if (expr === 'fache') return `<path d="M33 ${y - 3} L45 ${y + 2}" ${s}/><path d="M67 ${y - 3} L55 ${y + 2}" ${s}/>`;
  if (expr === 'triste' || expr === 'peur') return `<path d="M33 ${y + 2} L45 ${y - 3}" ${s}/><path d="M67 ${y + 2} L55 ${y - 3}" ${s}/>`;
  if (expr === 'surpris') return `<path d="M33 ${y - 4} Q39 ${y - 9} 45 ${y - 4}" ${s}/><path d="M55 ${y - 4} Q61 ${y - 9} 67 ${y - 4}" ${s}/>`;
  return `<path d="M34 ${y - 1} Q39 ${y - 4} 44 ${y - 1}" ${s}/><path d="M56 ${y - 1} Q61 ${y - 4} 66 ${y - 1}" ${s}/>`;
}

function bouche(expr) {
  const y = CY + 12;
  if (expr === 'joyeux') return `<path d="M40 ${y - 2} Q50 ${y + 12} 60 ${y - 2} Z" fill="#a8323a" ${L} stroke-width="1.8"/><path d="M44 ${y + 3} Q50 ${y + 8} 56 ${y + 3}" fill="#f07a8a"/>`;
  if (expr === 'triste') return `<path d="M41 ${y + 5} Q50 ${y - 4} 59 ${y + 5}" fill="none" ${L}/>`;
  if (expr === 'surpris') return `<ellipse cx="50" cy="${y + 2}" rx="5" ry="7" fill="#a8323a" ${L} stroke-width="1.8"/>`;
  if (expr === 'fache') return `<path d="M40 ${y + 4} Q50 ${y - 3} 60 ${y + 4} Z" fill="#a8323a" ${L} stroke-width="1.8"/><path d="M42 ${y + 2} h16" stroke="#fff" stroke-width="2"/>`;
  if (expr === 'peur') return `<path d="M40 ${y + 3} l4 -3 l4 3 l4 -3 l4 3 l4 -3" fill="none" ${L} stroke-width="2"/>`;
  return `<path d="M43 ${y + 1} Q50 ${y + 4} 57 ${y + 1}" fill="none" ${L}/>`;
}

function extrasVisage(expr) {
  if (expr === 'triste') return `<path d="M${CX + 14} ${CY + 3} q-3 6 0 8 q3 -2 0 -8 Z" fill="#7fc1ea" stroke="#3f7fb8" stroke-width="1"/>`;
  if (expr === 'peur') return `<path d="M76 20 q-4 7 0 10 q4 -3 0 -10 Z" fill="#9ed8f2" stroke="#3f7fb8" stroke-width="1.2"/>`;
  if (expr === 'fache') return `<g stroke="#e8536a" stroke-width="2" stroke-linecap="round"><path d="M74 14 l6 -2 M76 18 l7 0 M74 22 l6 2"/></g>`;
  if (expr === 'joyeux') return `<circle cx="34" cy="${CY + 8}" r="4" fill="#f4a0a8" opacity=".6"/><circle cx="66" cy="${CY + 8}" r="4" fill="#f4a0a8" opacity=".6"/>`;
  return '';
}

function corps(p) {
  const larg = p.corps === 'fin' ? 15 : p.corps === 'rond' ? 24 : 19;
  const g = CX - larg, d = CX + larg;
  const haut = 68, taille = 112, bas = 156;
  const h = p.couleurHabits, b = p.couleurBas, peau = p.peau;
  const bras = (side) => {
    const x = side < 0 ? g : d, mx = x + side * 10;
    return `<path d="M${x} ${haut + 6} Q${mx} ${haut + 22} ${mx - side * 2} ${taille - 4}" fill="none" stroke="#2b2620" stroke-width="10" stroke-linecap="round"/>
<path d="M${x} ${haut + 6} Q${mx} ${haut + 22} ${mx - side * 2} ${taille - 4}" fill="none" stroke="${p.habits === 'tshirt' || p.habits === 'robe' ? peau : h}" stroke-width="6.5" stroke-linecap="round"/>
<circle cx="${mx - side * 2}" cy="${taille - 2}" r="5" fill="${peau}" ${L} stroke-width="1.8"/>`;
  };
  const jambes = `<rect x="${CX - 12}" y="${taille}" width="9" height="${bas - taille - 4}" fill="${p.habits === 'robe' ? peau : b}" ${L} stroke-width="1.8"/>
<rect x="${CX + 3}" y="${taille}" width="9" height="${bas - taille - 4}" fill="${p.habits === 'robe' ? peau : b}" ${L} stroke-width="1.8"/>
<ellipse cx="${CX - 9}" cy="${bas - 2}" rx="9" ry="4.5" fill="#3a2a1a" ${L} stroke-width="1.6"/><ellipse cx="${CX + 9}" cy="${bas - 2}" rx="9" ry="4.5" fill="#3a2a1a" ${L} stroke-width="1.6"/>`;
  let tronc;
  if (p.habits === 'robe') tronc = `<path d="M${g + 2} ${haut} Q${CX} ${haut - 6} ${d - 2} ${haut} L${d + 10} ${taille + 14} Q${CX} ${taille + 20} ${g - 10} ${taille + 14} Z" fill="${h}" ${L}/><path d="M${g + 4} ${taille - 18} H${d - 4}" stroke="${fonce(h)}" stroke-width="3"/>`;
  else if (p.habits === 'salopette') tronc = `<path d="M${g} ${haut + 4} Q${CX} ${haut - 6} ${d} ${haut + 4} L${d} ${taille + 2} H${g} Z" fill="#fff8ea" ${L}/><path d="M${g + 3} ${haut + 22} H${d - 3} V${taille + 4} H${g + 3} Z" fill="${h}" ${L}/><path d="M${g + 4} ${haut + 2} L${g + 7} ${haut + 22} M${d - 4} ${haut + 2} L${d - 7} ${haut + 22}" stroke="${h}" stroke-width="4"/><rect x="${CX - 6}" y="${haut + 28}" width="12" height="9" fill="${fonce(h)}" rx="2"/>`;
  else if (p.habits === 'pull') tronc = `<path d="M${g} ${haut + 4} Q${CX} ${haut - 6} ${d} ${haut + 4} L${d} ${taille + 2} H${g} Z" fill="${h}" ${L}/>${[0, 1, 2].map((i) => `<rect x="${g + 1}" y="${haut + 12 + i * 12}" width="${2 * larg - 2}" height="5" fill="#fff8ea" opacity=".85"/>`).join('')}`;
  else tronc = `<path d="M${g} ${haut + 4} Q${CX} ${haut - 6} ${d} ${haut + 4} L${d} ${taille + 2} H${g} Z" fill="${h}" ${L}/>`;
  const cape = p.habits === 'cape' ? `<path d="M${g + 2} ${haut} L${g - 14} ${bas - 6} Q${CX} ${bas + 2} ${d + 14} ${bas - 6} L${d - 2} ${haut} Z" fill="${fonce(h, 0.85)}" ${L}/>` : '';
  if (p.habits === 'cape') tronc = `<path d="M${g} ${haut + 4} Q${CX} ${haut - 6} ${d} ${haut + 4} L${d} ${taille + 2} H${g} Z" fill="#fff8ea" ${L}/><circle cx="${CX}" cy="${haut + 4}" r="4" fill="#ffd84a" ${L} stroke-width="1.5"/>`;
  return { arriere: cape, avant: jambes + bras(-1) + bras(1) + tronc + `<rect x="${CX - 5}" y="${haut - 6}" width="10" height="8" fill="${peau}" ${L} stroke-width="1.6"/>` };
}

function accessoire(a) {
  if (a === 'chapeau') return `<ellipse cx="${CX}" cy="18" rx="34" ry="7" fill="#3a3a52" ${L}/><path d="M32 18 V2 Q50 -4 68 2 V18 Z" fill="#3a3a52" ${L}/><rect x="32" y="10" width="36" height="5" fill="#e8536a"/>`;
  if (a === 'lunettes') return `<g fill="#ffffff55" ${L}><circle cx="${CX - 11}" cy="${CY - 2}" r="8"/><circle cx="${CX + 11}" cy="${CY - 2}" r="8"/></g><path d="M${CX - 3} ${CY - 2} h6" ${L}/>`;
  if (a === 'couronne') return `<path d="M32 20 L34 2 L42 12 L50 0 L58 12 L66 2 L68 20 Z" fill="#ffd84a" ${L}/><circle cx="50" cy="13" r="2.5" fill="#e8536a"/>`;
  if (a === 'noeud') return `<path d="M64 16 L54 10 L54 22 Z M64 16 L74 10 L74 22 Z" fill="#e8536a" ${L}/><circle cx="64" cy="16" r="3" fill="#c2324a"/>`;
  return '';
}

/** Le dessin d'un personnage (fiche normalisée ou non) ; expression peut être remplacée pour une case. */
export function svgPersonnage(fiche, { expression } = {}) {
  const p = normaliserPerso(fiche);
  if (expression && CHOIX_PERSO.expression.some((e) => e.id === expression)) p.expression = expression;
  const c = corps(p);
  return `<g class="perso">${c.arriere}${cheveuxArriere(p.cheveux, p.couleurCheveux)}${c.avant}
${oreilles(p.oreilles, p.peau, p.oreilles === 'aucune' ? p.peau : p.couleurCheveux)}${formeTete(p.tete, p.peau)}
${cheveuxAvant(p.cheveux, p.couleurCheveux)}${sourcils(p.expression, p.couleurCheveux)}${yeux(p.yeux, p.couleurYeux, p.expression)}
${p.oreilles === 'chat' || p.oreilles === 'lapin' || p.oreilles === 'ours' ? `<ellipse cx="${CX}" cy="${CY + 6}" rx="3" ry="2.2" fill="#2b2620"/>` : ''}
${bouche(p.expression)}${extrasVisage(p.expression)}${accessoire(p.accessoire)}</g>`;
}
