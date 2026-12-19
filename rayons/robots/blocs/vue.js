// SPDX-License-Identifier: LGPL-3.0-or-later
// Le dessin de la grille du bac à sable (SVG) : sol, murs en briques, étoiles, le chemin déjà fait et le robot
// avec une flèche pour le sens où il regarde.
//   const v = vueGrille();  v.svg (à poser dans la page) ;  v.dessiner(etat)
const NS = 'http://www.w3.org/2000/svg';
const T = 40; // taille d'une case (unités du dessin)
function s(nom, attrs = {}, ...enfants) {
  const n = document.createElementNS(NS, nom);
  for (const [k, v] of Object.entries(attrs)) if (v !== undefined && v !== null) n.setAttribute(k, v);
  for (const e of enfants) if (e) n.append(typeof e === 'string' ? document.createTextNode(e) : e);
  return n;
}
const ANGLE = { est: 0, sud: 90, ouest: 180, nord: 270 };

export function vueGrille() {
  const svg = s('svg', { class: 'pb-grille', role: 'img', 'aria-label': 'La grille du robot' });
  function dessiner(e) {
    const g = e.g;
    svg.setAttribute('viewBox', `-4 -4 ${g.w * T + 8} ${g.h * T + 8}`);
    svg.replaceChildren();
    svg.append(s('rect', { x: -4, y: -4, width: g.w * T + 8, height: g.h * T + 8, rx: 6, class: 'pb-cadre' }));
    for (let y = 0; y < g.h; y++) {
      for (let x = 0; x < g.w; x++) {
        const mur = g.murs.has(`${x},${y}`);
        svg.append(s('rect', { x: x * T, y: y * T, width: T, height: T, class: mur ? 'pb-mur' : 'pb-sol' }));
        if (mur) {
          // trois rangées de briques
          for (let r = 1; r < 3; r++) svg.append(s('line', { x1: x * T, y1: y * T + r * T / 3, x2: x * T + T, y2: y * T + r * T / 3, class: 'pb-joint' }));
          for (let r = 0; r < 3; r++) { const d = r % 2 ? T / 4 : T * 3 / 4; svg.append(s('line', { x1: x * T + d, y1: y * T + r * T / 3, x2: x * T + d, y2: y * T + (r + 1) * T / 3, class: 'pb-joint' })); }
        }
      }
    }
    // le chemin déjà fait
    if (e.chemin.length > 1) svg.append(s('polyline', { points: e.chemin.map(([x, y]) => `${x * T + T / 2},${y * T + T / 2}`).join(' '), class: 'pb-chemin' }));
    for (const k of e.etoiles) {
      const [x, y] = k.split(',').map(Number);
      svg.append(s('text', { x: x * T + T / 2, y: y * T + T / 2 + 1, class: 'pb-etoile' }, '⭐'));
    }
    // le robot : un corps rond, deux yeux, et une flèche devant
    const r = s('g', { class: `pb-robot${e.erreur ? ' pb-oups' : ''}`, transform: `translate(${e.x * T + T / 2} ${e.y * T + T / 2}) rotate(${ANGLE[e.sens]})` },
      s('rect', { x: -13, y: -13, width: 26, height: 26, rx: 7, class: 'pb-corps' }),
      s('path', { d: 'M 13 -8 L 21 0 L 13 8 Z', class: 'pb-fleche' }),
      s('circle', { cx: 5, cy: -6, r: 3.2, class: 'pb-oeil' }),
      s('circle', { cx: 5, cy: 6, r: 3.2, class: 'pb-oeil' }));
    svg.append(r);
    svg.dataset.sens = e.sens;
    svg.dataset.x = e.x; svg.dataset.y = e.y;
  }
  return { svg, dessiner };
}
