// SPDX-License-Identifier: LGPL-3.0-or-later
// Outils partagés par les livres de la planche « 🧑‍🎨 Créer un personnage » (préfixe CSS cp-) :
//   - dessinerFormes(o, { silhouette }) : un personnage assemblé à partir de formes simples (rond, carré, triangle),
//     dessiné en couleurs ou rempli de noir (le « test de la silhouette ») ;
//   - lectureFormes(o) : ce que ces formes et ces couleurs font penser (doux, solide, vif…) ;
//   - dessinerPose({ expression, posture, couleur }) : un petit personnage dont on choisit le visage ET la posture ;
//   - choisirFiche(livre) : la fiche personnage partagée (rayons/creer/histoire/commun.js) sur laquelle on travaille.
// La fiche elle-même (CLE_FICHES, lireFiches, garderFiches, ficheVersPersoBD) vit dans histoire/commun.js : on la réutilise.
import { lireFiches } from '../histoire/commun.js';

const TRAIT = '#2b2620';
const NOIR = '#111';

// ---------- Le personnage en formes ----------
export const FORMES = [['rond', '⚪ Rond'], ['carre', '🟧 Carré'], ['triangle', '🔺 Triangle']];
export const HAUTS = [['aucun', 'Rien'], ['oreilles-rondes', '🐻 Oreilles rondes'], ['oreilles-pointues', '🦊 Oreilles pointues'], ['oreilles-longues', '🐰 Grandes oreilles'],
  ['chapeau', '🧙 Chapeau pointu'], ['antenne', '📡 Antenne'], ['meche', '💇 Mèche en pics']];
export const TAILLES = [['petit', 'Petit'], ['moyen', 'Moyen'], ['grand', 'Grand']];
export const COULEURS_FORMES = ['#e8536a', '#f39c34', '#ffd84a', '#5bbf5f', '#2f86c4', '#7d4fb3', '#8a5a33', '#9aa0aa', '#3a3a52'];
export const FORMES_DEFAUT = { tete: 'rond', corps: 'rond', haut: 'aucun', taille: 'moyen', couleur: '#f39c34', couleur2: '#fff8ea', queue: false, expression: 'content' };

/** Ce que chaque couleur fait souvent penser (dans nos pays : ça change selon les cultures) */
export const SENS_COULEURS = {
  '#e8536a': 'le rouge : l\'énergie, l\'envie, parfois la colère',
  '#f39c34': 'l\'orange : la joie, la chaleur, l\'amitié',
  '#ffd84a': 'le jaune : la gaieté, le soleil, l\'idée qui jaillit',
  '#5bbf5f': 'le vert : la nature, le calme, la croissance',
  '#2f86c4': 'le bleu : le calme, la confiance, le sérieux',
  '#7d4fb3': 'le violet : le mystère, la magie, le rêve',
  '#8a5a33': 'le brun : la terre, la simplicité, le solide',
  '#9aa0aa': 'le gris : la discrétion, l\'âge, la machine',
  '#3a3a52': 'les couleurs sombres : le secret, la nuit, l\'inquiétude',
};
export const SENS_FORMES = {
  rond: { mot: 'doux', phrase: 'Le rond n\'a pas de coin : il fait penser à quelqu\'un de doux, gentil, rassurant.' },
  carre: { mot: 'solide', phrase: 'Le carré tient bien debout : il fait penser à quelqu\'un de solide, fiable, têtu peut-être.' },
  triangle: { mot: 'vif', phrase: 'Le triangle a des pointes : il fait penser à quelqu\'un de vif, rapide, malin… ou un peu piquant.' },
};

function visageSimple(expression, cx, cy, s = 1) {
  const e = 9 * s, y = cy - 3 * s, ys = cy + 10 * s;
  const yeux = {
    content: `<circle cx="${cx - e}" cy="${y}" r="${3 * s}"/><circle cx="${cx + e}" cy="${y}" r="${3 * s}"/>`,
    triste: `<circle cx="${cx - e}" cy="${y + 2 * s}" r="${2.6 * s}"/><circle cx="${cx + e}" cy="${y + 2 * s}" r="${2.6 * s}"/><path d="M${cx - e - 5 * s} ${y - 6 * s} l${9 * s} ${3 * s} M${cx + e + 5 * s} ${y - 6 * s} l${-9 * s} ${3 * s}" stroke="${TRAIT}" stroke-width="${2 * s}" fill="none"/>`,
    fache: `<circle cx="${cx - e}" cy="${y + 1 * s}" r="${2.6 * s}"/><circle cx="${cx + e}" cy="${y + 1 * s}" r="${2.6 * s}"/><path d="M${cx - e - 6 * s} ${y - 8 * s} l${10 * s} ${5 * s} M${cx + e + 6 * s} ${y - 8 * s} l${-10 * s} ${5 * s}" stroke="${TRAIT}" stroke-width="${2.6 * s}" fill="none"/>`,
    peur: `<circle cx="${cx - e}" cy="${y}" r="${4.4 * s}" fill="#fff" stroke="${TRAIT}" stroke-width="${1.4 * s}"/><circle cx="${cx + e}" cy="${y}" r="${4.4 * s}" fill="#fff" stroke="${TRAIT}" stroke-width="${1.4 * s}"/><circle cx="${cx - e}" cy="${y}" r="${1.7 * s}"/><circle cx="${cx + e}" cy="${y}" r="${1.7 * s}"/>`,
    surpris: `<circle cx="${cx - e}" cy="${y}" r="${3.8 * s}"/><circle cx="${cx + e}" cy="${y}" r="${3.8 * s}"/><path d="M${cx - e - 5 * s} ${y - 9 * s} q${5 * s} ${-4 * s} ${10 * s} 0 M${cx + e - 5 * s} ${y - 9 * s} q${5 * s} ${-4 * s} ${10 * s} 0" stroke="${TRAIT}" stroke-width="${1.8 * s}" fill="none"/>`,
    neutre: `<circle cx="${cx - e}" cy="${y}" r="${2.8 * s}"/><circle cx="${cx + e}" cy="${y}" r="${2.8 * s}"/>`,
    fier: `<path d="M${cx - e - 4 * s} ${y} q${4 * s} ${-4 * s} ${8 * s} 0 M${cx + e - 4 * s} ${y} q${4 * s} ${-4 * s} ${8 * s} 0" stroke="${TRAIT}" stroke-width="${2.2 * s}" fill="none"/>`,
    gene: `<circle cx="${cx - e + 2.5 * s}" cy="${y + 1 * s}" r="${2.6 * s}"/><circle cx="${cx + e + 2.5 * s}" cy="${y + 1 * s}" r="${2.6 * s}"/><circle cx="${cx - e - 2 * s}" cy="${y + 8 * s}" r="${4 * s}" fill="#f28a8a" opacity=".7"/><circle cx="${cx + e + 2 * s}" cy="${y + 8 * s}" r="${4 * s}" fill="#f28a8a" opacity=".7"/>`,
  }[expression] || '';
  const bouche = {
    content: `<path d="M${cx - 8 * s} ${ys - 2 * s} q${8 * s} ${9 * s} ${16 * s} 0" stroke="${TRAIT}" stroke-width="${2.2 * s}" fill="#e8736b" stroke-linejoin="round"/>`,
    triste: `<path d="M${cx - 7 * s} ${ys + 4 * s} q${7 * s} ${-7 * s} ${14 * s} 0" stroke="${TRAIT}" stroke-width="${2.2 * s}" fill="none"/>`,
    fache: `<path d="M${cx - 8 * s} ${ys + 3 * s} q${8 * s} ${-5 * s} ${16 * s} 0" stroke="${TRAIT}" stroke-width="${2.6 * s}" fill="none"/>`,
    peur: `<path d="M${cx - 8 * s} ${ys + 2 * s} l${4 * s} ${-3 * s} l${4 * s} ${3 * s} l${4 * s} ${-3 * s} l${4 * s} ${3 * s}" stroke="${TRAIT}" stroke-width="${2 * s}" fill="none"/>`,
    surpris: `<ellipse cx="${cx}" cy="${ys + 1 * s}" rx="${4 * s}" ry="${5.5 * s}" fill="#7a2f2a"/>`,
    neutre: `<path d="M${cx - 6 * s} ${ys} h${12 * s}" stroke="${TRAIT}" stroke-width="${2.2 * s}"/>`,
    fier: `<path d="M${cx - 8 * s} ${ys} q${10 * s} ${7 * s} ${16 * s} ${-3 * s}" stroke="${TRAIT}" stroke-width="${2.4 * s}" fill="none"/>`,
    gene: `<path d="M${cx - 4 * s} ${ys + 1 * s} q${3 * s} ${-2 * s} ${6 * s} 0 q${2 * s} ${2 * s} ${3 * s} 0" stroke="${TRAIT}" stroke-width="${2 * s}" fill="none"/>`,
  }[expression] || '';
  return `<g fill="${TRAIT}">${yeux}</g>${bouche}`;
}

/** Un personnage en formes simples (viewBox 0 0 200 260, pieds en bas). silhouette = tout en noir, sans visage. */
export function dessinerFormes(o = {}, { silhouette = false, titre = '' } = {}) {
  const p = { ...FORMES_DEFAUT, ...o };
  const c1 = silhouette ? NOIR : p.couleur, c2 = silhouette ? NOIR : p.couleur2;
  const tr = `stroke="${silhouette ? NOIR : TRAIT}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
  const sol = 250;
  const hc = { petit: 62, moyen: 88, grand: 118 }[p.taille] || 88;   // hauteur du corps
  const lc = { petit: 92, moyen: 80, grand: 66 }[p.taille] || 80;    // largeur du corps
  const jambes = { petit: 14, moyen: 22, grand: 30 }[p.taille] || 22;
  const basCorps = sol - jambes, hautCorps = basCorps - hc;
  const rt = 34;                                                     // « rayon » de la tête
  const cyT = hautCorps - rt + 6;
  const t = [];
  // queue (derrière)
  if (p.queue) t.push(`<path d="M${100 + lc / 2 - 8} ${basCorps - 16} q40 -4 38 -44" fill="none" stroke="${c1}" stroke-width="12" stroke-linecap="round"/>`);
  // jambes et bras
  t.push(`<path d="M${100 - lc / 5} ${basCorps - 4} V${sol} M${100 + lc / 5} ${basCorps - 4} V${sol}" stroke="${silhouette ? NOIR : TRAIT}" stroke-width="9" stroke-linecap="round"/>`);
  const yb = hautCorps + hc * 0.3;
  const xb = p.corps === 'triangle' ? lc / 2 + 6 : p.corps === 'rond' ? lc / 2 - 2 : lc / 2;
  t.push(`<path d="M${100 - xb + 4} ${yb} q-22 14 -20 38 M${100 + xb - 4} ${yb} q22 14 20 38" stroke="${silhouette ? NOIR : TRAIT}" stroke-width="8" stroke-linecap="round" fill="none"/>`);
  // corps
  if (p.corps === 'rond') t.push(`<ellipse cx="100" cy="${(hautCorps + basCorps) / 2}" rx="${lc / 2 + 4}" ry="${hc / 2}" fill="${c1}" ${tr}/><ellipse cx="100" cy="${(hautCorps + basCorps) / 2 + hc * 0.1}" rx="${lc / 3.4}" ry="${hc / 3.2}" fill="${c2}"/>`);
  else if (p.corps === 'carre') t.push(`<rect x="${100 - lc / 2}" y="${hautCorps}" width="${lc}" height="${hc}" rx="6" fill="${c1}" ${tr}/><rect x="${100 - lc / 4}" y="${hautCorps + hc * 0.25}" width="${lc / 2}" height="${hc * 0.5}" rx="3" fill="${c2}"/>`);
  else t.push(`<path d="M${100 - lc / 2 - 8} ${hautCorps} L${100 + lc / 2 + 8} ${hautCorps} L100 ${basCorps + 2} Z" fill="${c1}" ${tr}/><path d="M${100 - lc / 5} ${hautCorps + 8} L${100 + lc / 5} ${hautCorps + 8} L100 ${hautCorps + hc * 0.55} Z" fill="${c2}"/>`);
  // ce qui dépasse en haut (derrière la tête pour les oreilles)
  const yH = cyT - rt;
  if (p.haut === 'oreilles-rondes') t.push(`<circle cx="${100 - rt + 4}" cy="${yH + 8}" r="13" fill="${c1}" ${tr}/><circle cx="${100 + rt - 4}" cy="${yH + 8}" r="13" fill="${c1}" ${tr}/>`);
  if (p.haut === 'oreilles-pointues') t.push(`<path d="M${100 - rt} ${yH + 22} L${100 - rt + 4} ${yH - 22} L${100 - 6} ${yH + 8} Z M${100 + rt} ${yH + 22} L${100 + rt - 4} ${yH - 22} L${100 + 6} ${yH + 8} Z" fill="${c1}" ${tr}/>`);
  if (p.haut === 'oreilles-longues') t.push(`<ellipse cx="${100 - 15}" cy="${yH - 18}" rx="10" ry="30" fill="${c1}" ${tr}/><ellipse cx="${100 + 15}" cy="${yH - 18}" rx="10" ry="30" fill="${c1}" ${tr}/>`);
  if (p.haut === 'antenne') t.push(`<path d="M100 ${yH + 4} V${yH - 26}" stroke="${silhouette ? NOIR : TRAIT}" stroke-width="4"/><circle cx="100" cy="${yH - 30}" r="8" fill="${silhouette ? NOIR : '#e8536a'}" ${tr}/>`);
  // tête
  if (p.tete === 'rond') t.push(`<circle cx="100" cy="${cyT}" r="${rt}" fill="${c1}" ${tr}/>`);
  else if (p.tete === 'carre') t.push(`<rect x="${100 - rt}" y="${cyT - rt}" width="${2 * rt}" height="${2 * rt}" rx="6" fill="${c1}" ${tr}/>`);
  else t.push(`<path d="M${100 - rt - 6} ${cyT - rt + 2} L${100 + rt + 6} ${cyT - rt + 2} L100 ${cyT + rt + 6} Z" fill="${c1}" ${tr}/>`);
  if (p.haut === 'chapeau') t.push(`<path d="M${100 - rt - 10} ${yH + 6} h${2 * rt + 20} M${100 - rt + 6} ${yH + 6} L${100 + 10} ${yH - 52} L${100 + rt - 6} ${yH + 6} Z" fill="${c2 === NOIR ? NOIR : '#7d4fb3'}" stroke="${silhouette ? NOIR : TRAIT}" stroke-width="4" stroke-linejoin="round"/>`);
  if (p.haut === 'meche') t.push(`<path d="M${100 - rt + 2} ${yH + 12} l6 -24 l8 16 l8 -22 l8 18 l8 -20 l6 18 l8 -14 l4 26 Z" fill="${silhouette ? NOIR : '#3a3a52'}" ${tr}/>`);
  if (!silhouette) t.push(visageSimple(p.expression, 100, p.tete === 'triangle' ? cyT - 8 : cyT, 1));
  return `<svg class="cp-formes${silhouette ? ' silhouette' : ''}" viewBox="0 -30 200 290" role="img" aria-label="${titre || (silhouette ? 'silhouette' : 'personnage')}" xmlns="http://www.w3.org/2000/svg">${titre ? `<title>${titre}</title>` : ''}${t.join('')}</svg>`;
}

/** Ce que les formes et la couleur font penser : { mots: ['doux', …], phrases: [...] } */
export function lectureFormes(o = {}) {
  const p = { ...FORMES_DEFAUT, ...o };
  const compte = { rond: 0, carre: 0, triangle: 0 };
  compte[p.tete]++; compte[p.corps] += 2;                   // le corps compte plus : c'est la plus grande forme
  if (['oreilles-pointues', 'chapeau', 'meche'].includes(p.haut)) compte.triangle++;
  if (p.haut === 'oreilles-rondes') compte.rond++;
  const tri = Object.entries(compte).sort((a, b) => b[1] - a[1]);
  const principale = tri[0][0];
  const seconde = tri[1][1] > 0 ? tri[1][0] : null;
  const mots = [SENS_FORMES[principale].mot];
  if (seconde) mots.push(SENS_FORMES[seconde].mot);
  const taille = { petit: 'Petit : on a envie de le protéger, ou il surprend par son courage.', moyen: '', grand: 'Grand : il impressionne, on le remarque de loin.' }[p.taille];
  return { principale, seconde, mots, phrases: [SENS_FORMES[principale].phrase, seconde ? `Avec un peu de ${({ rond: 'rond', carre: 'carré', triangle: 'triangle' })[seconde]} : ${SENS_FORMES[seconde].mot} aussi.` : '', taille, SENS_COULEURS[p.couleur] ? `Couleur : ${SENS_COULEURS[p.couleur]}.` : ''].filter(Boolean) };
}

// ---------- Visage et posture ----------
export const EXPRESSIONS = [['content', '😊 Content'], ['triste', '😢 Triste'], ['fache', '😠 Fâché'], ['peur', '😨 A peur'], ['surpris', '😮 Surpris'], ['fier', '😌 Fier'], ['gene', '😳 Gêné'], ['neutre', '😐 Calme']];
export const POSTURES = [['droit', '🧍 Debout tranquille'], ['bondit', '🙌 Bondit, bras en l\'air'], ['abattu', '😞 Épaules tombantes'], ['croise', '🙅 Bras croisés'],
  ['fier', '💪 Mains sur les hanches'], ['timide', '🙈 Mains dans le dos, tête penchée'], ['recroqueville', '🫣 Se fait tout petit']];

const POSES = {
  droit: { tete: [0, 0, 0], bras: 'M80 132 Q68 160 72 186 M120 132 Q132 160 128 186', jambes: 'M92 190 L90 246 M108 190 L110 246', dy: 0 },
  bondit: { tete: [0, -2, 0], bras: 'M80 132 L58 94 M120 132 L142 94', jambes: 'M92 190 L78 222 L90 238 M108 190 L116 244', dy: -10 },
  abattu: { tete: [0, 14, 0], bras: 'M82 136 Q76 172 82 204 M118 136 Q124 172 118 204', jambes: 'M92 190 L92 246 M108 190 L108 246', dy: 0 },
  croise: { tete: [0, 0, 0], bras: 'M80 134 Q96 166 124 152 M120 134 Q104 170 76 156', jambes: 'M92 190 L86 246 M108 190 L114 246', dy: 0 },
  fier: { tete: [0, -5, 0], bras: 'M80 132 L58 160 L84 178 M120 132 L142 160 L116 178', jambes: 'M92 190 L80 246 M108 190 L120 246', dy: 0 },
  timide: { tete: [-4, 4, -14], bras: 'M82 134 Q78 160 94 178 M118 134 Q122 160 106 178', jambes: 'M94 190 L99 246 M106 190 L101 246', dy: 0, brasDerriere: true },
  recroqueville: { tete: [0, 12, 0], bras: 'M80 134 Q66 166 100 174 M120 134 Q134 166 100 174', jambes: 'M92 190 Q74 214 92 244 M108 190 Q126 214 108 244', dy: 0 },
};

/** Un petit personnage dont on choisit l'expression et la posture (viewBox 0 0 200 260) */
export function dessinerPose({ expression = 'neutre', posture = 'droit', couleur = '#2f86c4', peau = '#ffd9b5', titre = '' } = {}) {
  const P = POSES[posture] || POSES.droit;
  const [dx, dy, rot] = P.tete;
  const bras = `<path d="${P.bras}" stroke="${TRAIT}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
  const corps = `<rect x="76" y="124" width="48" height="72" rx="18" fill="${couleur}" stroke="${TRAIT}" stroke-width="3"/>`;
  const tete = `<g transform="translate(${dx} ${dy}) rotate(${rot} 100 86)"><circle cx="100" cy="86" r="34" fill="${peau}" stroke="${TRAIT}" stroke-width="3"/>`
    + `<path d="M68 78 q4 -36 32 -36 q28 0 32 36 q-14 -18 -32 -16 q-18 -2 -32 16 Z" fill="#6a4426" stroke="${TRAIT}" stroke-width="3" stroke-linejoin="round"/>${visageSimple(expression, 100, 90, 1.05)}</g>`;
  const jambes = `<path d="${P.jambes}" stroke="${TRAIT}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
  const contenu = P.brasDerriere ? bras + jambes + corps + tete : jambes + corps + bras + tete;
  return `<svg class="cp-pose" viewBox="0 0 200 260" role="img" aria-label="${titre || 'personnage'}" xmlns="http://www.w3.org/2000/svg"><g transform="translate(0 ${P.dy})">${contenu}</g><ellipse cx="100" cy="252" rx="40" ry="5" fill="#000" opacity=".12"/></svg>`;
}

// ---------- La fiche partagée ----------
/** La fiche à compléter : celle choisie dans ce livre, sinon la plus récente qui n'est pas un exemple (ou null) */
export function ficheDeTravail(id) {
  const fiches = lireFiches().filter((f) => !f.exemple);
  return fiches.find((f) => f.id === id) || fiches[fiches.length - 1] || null;
}
