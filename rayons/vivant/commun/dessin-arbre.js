// SPDX-License-Identifier: LGPL-3.0-or-later
// Dessine un arbre (cladogramme) en SVG : les feuilles alignées à droite, des branches « en équerre ».
// Un nœud : { id, nom, enfants?: [...], espece?: {...}, invisible?: bool, gris?: bool }
import { svg } from './dessins.js';
import { estTelephone } from '../../../commun/telephone.js';

/**
 * @returns {{ racine: SVGElement, surligner(ids: string[], ancetre?: string): void, choisir(ids: string[]): void, noeuds: Map }}
 */
export function dessinerArbre(racine, { dx: dxVoulu = 72, dy = 26, largeurFeuille = 178, clicFeuille = null, clicNoeud = null, largeur = null, marge = 14 } = {}) {
  const noeuds = new Map();
  // Sur téléphone (commun/telephone.js) : une étiquette d'espèce est une cible pour un doigt, 44 px de haut
  const hf = estTelephone() ? 44 : 22;
  if (estTelephone()) dy = Math.max(dy, 48);
  let ligne = 0; let profMax = 0;
  (function placer(n, parent, prof) {
    const info = { n, parent, prof, enfants: [] };
    noeuds.set(n.id, info);
    if (parent) noeuds.get(parent.id).enfants.push(info);
    profMax = Math.max(profMax, prof);
    if (n.enfants && n.enfants.length) {
      for (const e of n.enfants) placer(e, n, prof + 1);
      info.y = (info.enfants[0].y + info.enfants[info.enfants.length - 1].y) / 2;
    } else { info.y = 16 + ligne * dy; ligne += 1; info.feuille = true; }
  }(racine, null, 0));
  const decal = racine.invisible ? -1 : 0;
  // si une largeur est donnée, on resserre les niveaux pour que tout tienne
  const niveaux = Math.max(1, profMax + decal);
  const dx = largeur ? Math.max(28, Math.min(dxVoulu, (largeur - largeurFeuille - marge - 12) / niveaux)) : dxVoulu;
  const xFeuilles = marge + niveaux * dx;
  for (const info of noeuds.values()) info.x = info.feuille ? xFeuilles : marge + (info.prof + decal) * dx;
  const L = xFeuilles + largeurFeuille + 6; const H = 16 + ligne * dy;
  const s = svg('svg', { viewBox: `0 0 ${L} ${H}`, width: L, height: H, class: 'vv-arbre-svg', role: 'img', 'aria-label': 'Arbre du vivant', 'data-tel-taille-libre': '' }); // (sur téléphone couché : pas réduit à la hauteur de l'écran, il défile dans sa zone)
  const gBranches = svg('g'); const gNoeuds = svg('g'); const gFeuilles = svg('g');
  s.append(gBranches, gNoeuds, gFeuilles);
  for (const info of noeuds.values()) {
    if (info.parent && !info.parent.invisible) {
      const p = noeuds.get(info.parent.id);
      info.trait = svg('path', { class: 'branche', d: `M${p.x},${p.y} V${info.y} H${info.x}` });
      gBranches.append(info.trait);
    }
    if (info.n.invisible) continue;
    if (info.feuille) {
      const g = svg('g', { class: `espece${info.n.gris ? ' gris' : ''}`, 'data-id': info.n.id, transform: `translate(${info.x},${info.y - hf / 2})`, tabindex: info.n.gris ? undefined : 0 });
      g.append(svg('rect', { x: 0, y: 0, width: largeurFeuille, height: hf, rx: 11, ...(info.n.gris ? { fill: '#f1ece0', 'stroke-dasharray': '3 3' } : {}) }));
      g.append(svg('text', { x: 10, y: hf / 2 + 4.5, ...(info.n.gris ? { fill: '#8a7d6a', 'font-style': 'italic' } : {}) }, info.n.nom));
      const t = svg('title'); t.textContent = info.n.titre || info.n.nom; g.append(t);
      if (clicFeuille && !info.n.gris) {
        g.addEventListener('click', () => clicFeuille(info.n));
        g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); clicFeuille(info.n); } });
      }
      gFeuilles.append(g);
      info.el = g;
    } else {
      const g = svg('g', { class: 'noeud', 'data-id': info.n.id, transform: `translate(${info.x},${info.y})` });
      g.append(svg('circle', { r: 6 }));
      if (info.n.nom) g.append(svg('text', { x: -4, y: -8, 'text-anchor': 'end', 'font-size': 11 }, info.n.court || info.n.nom));
      const t = svg('title'); t.textContent = `${info.n.nom}${info.n.explication ? ` : ${info.n.explication}` : ''}`; g.append(t);
      if (clicNoeud) { g.style.cursor = 'pointer'; g.addEventListener('click', () => clicNoeud(info.n)); }
      gNoeuds.append(g);
      info.el = g;
    }
  }
  const api = {
    racine: s, noeuds,
    /** Met en rouge les chemins des feuilles ids jusqu'à l'ancêtre */
    surligner(ids = [], ancetre = null) {
      for (const info of noeuds.values()) { info.trait?.classList.remove('chemin'); info.el?.classList.remove('ancetre'); }
      for (const id of ids) {
        for (let i = noeuds.get(id); i && i.n.id !== ancetre && i.parent; i = noeuds.get(i.parent.id)) i.trait?.classList.add('chemin');
      }
      if (ancetre) noeuds.get(ancetre)?.el?.classList.add('ancetre');
    },
    choisir(ids = []) {
      for (const info of noeuds.values()) if (info.feuille) info.el?.classList.toggle('choisie', ids.includes(info.n.id));
    },
    /** Fait défiler pour voir une feuille */
    voir(id, conteneur) {
      const i = noeuds.get(id);
      if (i && conteneur) conteneur.scrollTo({ top: Math.max(0, i.y - conteneur.clientHeight / 2), left: Math.max(0, i.x - conteneur.clientWidth + largeurFeuille + 20), behavior: 'smooth' });
    },
  };
  return api;
}
