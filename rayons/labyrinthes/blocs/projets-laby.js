// SPDX-License-Identifier: LGPL-3.0-or-later
// « 💾 Mes projets » dans l'atelier à blocs des labyrinthes (commun/projets.js) : deux galeries, une par mode.
//   🔨 Fabriquer : atelier « labyrinthes-blocs »   données { v: 2, json, colonnes, lignes } (comme donnees.programme)
//   🐭 Sortir    : atelier « labyrinthes-souris »  données { v: 1, json, reglages }         (comme donnees['programme-souris'])
// La vignette d'un projet : le labyrinthe que fabrique son programme (hasard fixé), ou celui de la souris avec son trajet.
import { creerProjets } from '../../../commun/projets.js';
import { lancer, chapeaux } from './interprete.js';
import { estAJour, migrer } from './migrer.js';
import { sceneSouris, lancerSouris } from './interprete-souris.js';
import { REGLAGES_DEPART } from './atelier-souris.js';

const VIGNETTE_MAX_CASES = 12;
const VIGNETTE_ETAPES = 6000;
const VIGNETTE_CALME = 1500;
const T = 10; // une case de la vignette

/** Un petit labyrinthe en SVG (murs encore debout) ; trace : les cases parcourues (souris) */
export function svgLabyrinthe(lab, { trace = null, depart = null, sortie = null } = {}) {
  const W = lab.colonnes * T, H = lab.lignes * T;
  const traits = [];
  for (let i = 0; i < lab.n; i++) {
    const x = lab.x(i) * T, y = lab.y(i) * T;
    const est = lab.voisin(i, 'est'), sud = lab.voisin(i, 'sud');
    if (est !== null && !lab.ouvert(i, est)) traits.push(`M${x + T} ${y}v${T}`);
    if (sud !== null && !lab.ouvert(i, sud)) traits.push(`M${x} ${y + T}h${T}`);
  }
  const centre = (c) => `${lab.x(c) * T + T / 2} ${lab.y(c) * T + T / 2}`;
  const chemin = trace && trace.length > 1 ? `<path d="M${trace.map(centre).join('L')}" fill="none" stroke="#e07a2f" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" opacity=".85"/>` : '';
  const point = (c, couleur) => (c === null || c === undefined ? '' : `<circle cx="${lab.x(c) * T + T / 2}" cy="${lab.y(c) * T + T / 2}" r="${T / 3}" fill="${couleur}"/>`);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -2 ${W + 4} ${H + 4}" preserveAspectRatio="xMidYMid meet" role="img">`
    + `<rect x="0" y="0" width="${W}" height="${H}" fill="#fffaf0"/>${chemin}`
    + `<path d="${traits.join('')}" stroke="#5e3a1f" stroke-width="1.6" stroke-linecap="square" fill="none"/>`
    + `<rect x="0" y="0" width="${W}" height="${H}" fill="none" stroke="#5e3a1f" stroke-width="2.4"/>`
    + `${point(depart, '#2f8fd8')}${point(sortie, '#d4a514')}</svg>`;
}

/** Le programme d'un projet « Fabriquer », traduit si besoin dans les blocs d'aujourd'hui : { json, traduit } ou null */
export function programmeFabriquer(d) {
  if (!d || !d.json || typeof d.json !== 'object') return null;
  if (!chapeaux(d.json).length || estAJour(d.json)) return { json: d.json, traduit: null };
  const m = migrer(d.json);
  return m ? { json: m.json, traduit: m.perdus ? 'perdus' : 'ok' } : { json: null, traduit: 'non' };
}

function vignetteFabriquer(d) {
  const p = programmeFabriquer(d);
  if (!p || !p.json || !chapeaux(p.json).length) return null;
  const c = Math.min(VIGNETTE_MAX_CASES, Math.max(3, Number(d.colonnes) || 6));
  const l = Math.min(VIGNETTE_MAX_CASES, Math.max(3, Number(d.lignes) || 6));
  const r = lancer(p.json, c, l, 1, { max: VIGNETTE_ETAPES, maxSansChangement: VIGNETTE_CALME });
  return svgLabyrinthe(r.plateau.lab);
}

function vignetteSouris(d) {
  if (!d || !d.json) return null;
  const g = { ...REGLAGES_DEPART, ...(d.reglages || {}) };
  const taille = Math.min(VIGNETTE_MAX_CASES, Number(g.taille) || 7);
  const S = sceneSouris({ ...g, colonnes: taille, lignes: taille });
  const r = chapeaux(d.json).length ? lancerSouris(d.json, S, { max: VIGNETTE_ETAPES }) : null;
  return svgLabyrinthe(S.lab, { trace: r && r.souris ? r.souris.trace : null, depart: S.depart, sortie: S.sortie });
}

/** Les deux gestionnaires de projets de l'atelier. app : { atelier, souris } (la souris arrive plus tard) */
export function projetsLabyrinthes(app, livre, { videFabriquer, videSouris, ouvrirFabriquer, ouvrirSouris }) {
  const fabriquer = creerProjets({
    atelier: 'labyrinthes-blocs', titre: '🔨 Fabriquer un labyrinthe', livre,
    lire: () => app.atelier.donnees(),
    ouvrir: (d) => ouvrirFabriquer(d),
    vide: videFabriquer,
    vignette: vignetteFabriquer,
    sauverMaintenant: () => app.atelier && app.atelier.sauverMaintenant(),
  });
  const souris = creerProjets({
    atelier: 'labyrinthes-souris', titre: '🐭 Sortir du labyrinthe', livre,
    lire: () => app.souris.donnees(),
    ouvrir: (d) => ouvrirSouris(d),
    vide: videSouris,
    vignette: vignetteSouris,
    sauverMaintenant: () => app.souris && app.souris.sauverMaintenant(),
  });
  return { fabriquer, souris };
}
