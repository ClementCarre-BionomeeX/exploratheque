// SPDX-License-Identifier: LGPL-3.0-or-later
// Rayon ⚡ L'énergie : des boîtes de petites billes dessinées (un modèle, pas une photo des atomes).
//   agitation(app, { n, temperature })  des billes qui bougent d'autant plus vite que c'est chaud (vitesse ∝ √T en kelvins ;
//                                       `vitesse` : une autre loi, pour un dessin qui exagère, à dire à l'enfant)
//   boiteDeux(app, { n, … })            la boîte à deux compartiments de l'entropie (calculs.boite : une bille au hasard
//                                       passe de l'autre côté à chaque pas)
import { el } from '../../commun/outils.js';
import { s } from './commun.js';
import { boite } from './calculs.js';

/** Billes agitées. `vitesse(kelvins)` donne les pixels par seconde (défaut : 9 × √T). Renvoie { el, regler(kelvins), arreter() } ; l'animation s'arrête avec app.vider() */
export function agitation(app, { n = 24, temperature = 293, W = 320, H = 200, couleur = '#c4621a', etiquette = '', vitesse = (k) => 9 * Math.sqrt(k) } = {}) {
  const S = s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'agitation-en', role: 'img', 'aria-label': 'Des atomes dessinés comme des billes qui s\'agitent' });
  S.append(s('rect', { x: 1, y: 1, width: W - 2, height: H - 2, rx: 10, fill: '#fffaf2', stroke: '#b9a37c', 'stroke-width': 2 }));
  if (etiquette) S.append(s('text', { x: 10, y: 20, class: 'etiq-en', texte: etiquette }));
  const billes = Array.from({ length: n }, (_, i) => {
    const a = (i * 2.399963) % (2 * Math.PI);
    return { x: 20 + ((i * 53) % (W - 40)), y: 30 + ((i * 37) % (H - 50)), dx: Math.cos(a), dy: Math.sin(a), c: s('circle', { r: 7, fill: couleur, stroke: '#5a2a08', 'stroke-width': 1 }) };
  });
  for (const b of billes) S.append(b.c);
  let T = temperature, dernier = performance.now(), id = 0;
  const boucle = (t) => {
    const dt = Math.min(0.05, (t - dernier) / 1000); dernier = t;
    const v = vitesse(T); // pixels par seconde (≈ 150 à 20 °C)
    for (const b of billes) {
      b.x += b.dx * v * dt; b.y += b.dy * v * dt;
      if (b.x < 9) { b.x = 9; b.dx = Math.abs(b.dx); } if (b.x > W - 9) { b.x = W - 9; b.dx = -Math.abs(b.dx); }
      if (b.y < 9) { b.y = 9; b.dy = Math.abs(b.dy); } if (b.y > H - 9) { b.y = H - 9; b.dy = -Math.abs(b.dy); }
      b.c.setAttribute('cx', b.x.toFixed(1)); b.c.setAttribute('cy', b.y.toFixed(1));
    }
    id = requestAnimationFrame(boucle);
  };
  id = requestAnimationFrame(boucle);
  const ancien = app.arret;
  app.arret = () => { cancelAnimationFrame(id); if (ancien) ancien(); };
  return { el: S, regler(k) { T = Math.max(0, k); }, get temperature() { return T; }, arreter() { cancelAnimationFrame(id); } };
}

/**
 * La boîte à deux compartiments : n billes, toutes à gauche au départ. Chaque « pas », une bille prise au hasard
 * passe de l'autre côté. Renvoie { el, boite, lancer(pasParSeconde), arreter(), quand(fn) } ; fn(boite) après chaque image.
 */
export function boiteDeux(app, { n = 10, W = 420, H = 190, alea = Math.random } = {}) {
  const B = boite(n, alea);
  // basculer(i) change de côté la bille i sans compter d'échange (pour rejouer un film à l'envers)
  const S = s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'boite-en', role: 'img', 'aria-label': `Une boîte à deux compartiments avec ${n} billes` });
  S.append(s('rect', { x: 2, y: 2, width: W - 4, height: H - 4, rx: 8, fill: '#fffaf2', stroke: '#8a6a3a', 'stroke-width': 3 }),
    s('line', { x1: W / 2, y1: 2, x2: W / 2, y2: H / 2 - 22, stroke: '#8a6a3a', 'stroke-width': 5 }),
    s('line', { x1: W / 2, y1: H / 2 + 22, x2: W / 2, y2: H - 2, stroke: '#8a6a3a', 'stroke-width': 5 }),
    s('text', { x: W / 4, y: H - 10, 'text-anchor': 'middle', class: 'etiq-en petit', texte: 'gauche' }),
    s('text', { x: (3 * W) / 4, y: H - 10, 'text-anchor': 'middle', class: 'etiq-en petit', texte: 'droite' }));
  const r = n > 40 ? 4 : n > 12 ? 6 : 10;
  // chaque bille a sa place « au repos » dans chaque moitié (grille), et glisse vers elle
  const cols = Math.ceil(Math.sqrt(n * 1.6));
  const place = (i, gauche) => {
    const c = i % cols, l = Math.floor(i / cols), lignes = Math.ceil(n / cols);
    const x0 = gauche ? 18 : W / 2 + 18, larg = W / 2 - 36;
    return { x: x0 + (cols > 1 ? (c * larg) / (cols - 1) : larg / 2), y: 22 + (lignes > 1 ? (l * (H - 62)) / (lignes - 1) : (H - 62) / 2) };
  };
  const billes = Array.from({ length: n }, (_, i) => { const p = place(i, true); const c = s('circle', { r, cx: p.x, cy: p.y, fill: i % 2 ? '#c4621a' : '#e08a3a', stroke: '#5a2a08', 'stroke-width': 1 }); S.append(c); return { c, ...p }; });
  const compteur = el('div', { class: 'grands-en' });
  let quand = null, id = 0, vitesse = 0, reste = 0, dernier = performance.now();
  const majCompteur = () => compteur.replaceChildren(...[['à gauche', B.nG], ['à droite', n - B.nG], ['échanges', B.pas.toLocaleString('fr-FR')]].map(([e, v]) => el('div', {}, e, el('b', {}, String(v)))));
  const placer = () => billes.forEach((b, i) => { const p = place(i, B.gauche[i]); b.c.setAttribute('cx', p.x.toFixed(1)); b.c.setAttribute('cy', p.y.toFixed(1)); });
  const boucle = (t) => {
    const dt = Math.min(0.1, (t - dernier) / 1000); dernier = t;
    reste += vitesse * dt;
    const k = Math.floor(reste); reste -= k;
    for (let j = 0; j < k; j++) { B.bouger(); if (quand) quand(B, true); }
    if (k) { placer(); majCompteur(); }
    id = requestAnimationFrame(boucle);
  };
  majCompteur();
  const ancien = app.arret;
  app.arret = () => { cancelAnimationFrame(id); if (ancien) ancien(); };
  return {
    el: el('div', {}, S, compteur), boite: B,
    lancer(v) { vitesse = v; dernier = performance.now(); cancelAnimationFrame(id); id = requestAnimationFrame(boucle); },
    arreter() { vitesse = 0; cancelAnimationFrame(id); },
    basculer(i, dessiner = true) { B.basculer(i); if (dessiner) { placer(); majCompteur(); } },
    sauter(k) { for (let j = 0; j < k; j++) { B.bouger(); if (quand) quand(B, false); } placer(); majCompteur(); },
    quand(f) { quand = f; },
  };
}
