// SPDX-License-Identifier: LGPL-3.0-or-later
// Le moteur à chaleur dessiné : une source chaude (rouge), une source froide (bleue), et entre les deux une roue
// qui tourne d'autant plus vite que le rendement maximal de Carnot (1 − T froid ÷ T chaud, en kelvins) est grand.
// Si les deux sources ont la même température, la roue ne tourne pas du tout.
import { el } from '../../commun/outils.js';
import { s, grands, nb } from './commun.js';
import * as C from './calculs.js';

/** Renvoie { el, regler(chaud, froid), curseurs, etat() } ; l'animation s'arrête avec app.vider() */
export function moteurChaleur(app, { chaud = 20, froid = 20, min = -50, max = 1000, quand = null } = {}) {
  const W = 440, H = 200;
  const S = s('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'Une source chaude, un moteur avec une roue, une source froide' });
  const rChaud = s('rect', { x: 10, y: 30, width: 110, height: 140, rx: 10 }), rFroid = s('rect', { x: W - 120, y: 30, width: 110, height: 140, rx: 10 });
  const tChaud = s('text', { x: 65, y: 105, 'text-anchor': 'middle', class: 'etiq-en blanc grand' }), tFroid = s('text', { x: W - 65, y: 105, 'text-anchor': 'middle', class: 'etiq-en blanc grand' });
  const roue = s('g');
  for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3; roue.append(s('line', { x1: 0, y1: 0, x2: 38 * Math.cos(a), y2: 38 * Math.sin(a), stroke: '#5a3a1a', 'stroke-width': 5 })); }
  roue.append(s('circle', { r: 40, fill: 'none', stroke: '#5a3a1a', 'stroke-width': 6 }), s('circle', { r: 7, fill: '#5a3a1a' }));
  const flecheIn = s('path', { d: 'M125 100 H170', stroke: '#d0402a', 'stroke-width': 10, 'marker-end': '' }), flecheOut = s('path', { d: 'M270 100 H315', stroke: '#e08a6a', 'stroke-width': 6 });
  S.append(rChaud, rFroid, tChaud, tFroid, flecheIn, flecheOut, s('g', { transform: `translate(${W / 2} 100)` }, roue),
    s('text', { x: 65, y: 22, 'text-anchor': 'middle', class: 'etiq-en', texte: 'source chaude' }), s('text', { x: W - 65, y: 22, 'text-anchor': 'middle', class: 'etiq-en', texte: 'source froide' }),
    s('text', { x: W / 2, y: 190, 'text-anchor': 'middle', class: 'etiq-en petit', texte: 'le moteur (dessin)' }));
  const sortie = el('div');
  const etat = { chaud, froid, angle: 0 };
  const couleur = (t) => { const x = Math.max(0, Math.min(1, (t + 50) / 600)); return `hsl(${220 - 220 * x}, 70%, ${45 + 5 * x}%)`; };
  function maj() {
    if (etat.froid > etat.chaud) etat.froid = etat.chaud;
    const r = C.carnot(etat.chaud, etat.froid);
    rChaud.setAttribute('fill', couleur(etat.chaud)); rFroid.setAttribute('fill', couleur(etat.froid));
    tChaud.textContent = `${nb(etat.chaud)} °C`; tFroid.textContent = `${nb(etat.froid)} °C`;
    flecheIn.setAttribute('stroke-width', r > 0 ? 10 : 2); flecheOut.setAttribute('stroke-width', r > 0 ? 10 * (1 - r) : 2);
    sortie.replaceChildren(grands([['chaud', `${nb(etat.chaud)} °C = ${nb(C.kelvin(etat.chaud), 2)} K`], ['froid', `${nb(etat.froid)} °C = ${nb(C.kelvin(etat.froid), 2)} K`], ['rendement maximal', `${nb(r * 100, 1)} %`]]));
    if (quand) quand(r);
  }
  const cC = el('input', { type: 'range', min, max, step: 1, value: chaud, 'aria-label': 'Température de la source chaude' });
  const cF = el('input', { type: 'range', min, max, step: 1, value: froid, 'aria-label': 'Température de la source froide' });
  cC.addEventListener('input', () => { etat.chaud = Number(cC.value); if (etat.froid > etat.chaud) { etat.froid = etat.chaud; cF.value = etat.froid; } maj(); });
  cF.addEventListener('input', () => { etat.froid = Math.min(Number(cF.value), etat.chaud); cF.value = etat.froid; maj(); });
  let dernier = performance.now();
  const boucle = (t) => {
    const dt = Math.min(0.05, (t - dernier) / 1000); dernier = t;
    etat.angle += 360 * 1.5 * C.carnot(etat.chaud, etat.froid) * dt;
    roue.setAttribute('transform', `rotate(${etat.angle.toFixed(1)})`);
    app.anim = requestAnimationFrame(boucle);
  };
  app.anim = requestAnimationFrame(boucle);
  maj();
  return {
    el: el('div', {}, S, sortie, el('label', { class: 'curseur-en' }, '🔥 Chaud : ', cC), el('label', { class: 'curseur-en' }, '❄️ Froid : ', cF)),
    curseurs: [cC, cF],
    regler(ch, fr) { etat.chaud = ch; etat.froid = fr; cC.value = ch; cF.value = fr; maj(); },
    etat: () => ({ chaud: etat.chaud, froid: etat.froid, rendement: C.carnot(etat.chaud, etat.froid) }),
  };
}
