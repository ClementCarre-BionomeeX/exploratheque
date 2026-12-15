// SPDX-License-Identifier: LGPL-3.0-or-later
// Les dessins animés du livre « Le transistor » (planche 🔬 Dans la puce).
//   creerNPN(parent, { quand })   : un transistor NPN (émetteur en bas, base fine au milieu, collecteur en haut),
//                                   le robinet = le courant de base ; la LED témoin du collecteur. Calcul : composant.js.
//   creerMOSFET(parent, { quand }) : un MOSFET à canal N : la grille isolée, le canal d'électrons qui apparaît.
// Les électrons dessinés sont des « paquets » : leur nombre suit le courant, ils ne sont pas comptés un par un.
import { el, hasardGraine } from '../../../commun/outils.js';
import { s } from '../../science/modeles/dessins.js';
import { analyser, courantCollecteur, BETA, R_CHARGE } from './composant.js';

export const TRANSISTOR_LIVRE = analyser('nnnnpnnnnn'.split(''));
export const IB_MAX = 150e-6; // le robinet va jusqu'à 150 µA

function animation(pas) {
  let anim = 0, dernier = 0, marche = true;
  const boucle = (t) => { if (!marche) return; if (t - dernier > 30) { pas(); dernier = t; } anim = requestAnimationFrame(boucle); };
  anim = requestAnimationFrame(boucle);
  return () => { marche = false; cancelAnimationFrame(anim); };
}

export function creerNPN(parent, { quand = () => {}, transistor = TRANSISTOR_LIVRE } = {}) {
  const hasard = hasardGraine(5);
  const etat = { Ib: 0, Ic: 0, A: transistor };
  const S = s('svg', { class: 'transistor-puce', viewBox: '0 0 520 330', role: 'img', 'aria-label': 'un transistor NPN : collecteur en haut, base fine au milieu, émetteur en bas ; une pile et une LED sur le collecteur, un robinet sur la base' });
  const X = 220, W = 120; // la barre verticale
  const zones = [['N', 'collecteur', 40, 120, 'zone-n'], ['P', 'base', 160, 26, 'zone-p'], ['N', 'émetteur', 186, 110, 'zone-n']];
  const fond = s('g', { class: 'jonction-puce' });
  for (const [t, nom, y, h, cl] of zones) {
    fond.append(s('rect', { x: X, y, width: W, height: h, class: cl, stroke: '#5a6a80', 'stroke-width': 2 }));
    fond.append(s('text', { x: X + W / 2, y: y + h / 2 + 6, 'text-anchor': 'middle', class: 'etiquette', texte: t }));
    fond.append(s('text', { x: X + W + 10, y: y + h / 2 + 6, class: 'etiquette', texte: nom }));
  }
  // le circuit du collecteur : pile + LED témoin, de l'émetteur au collecteur
  const led = s('circle', { cx: 460, cy: 150, r: 16, fill: '#5a1a18', stroke: '#333', 'stroke-width': 2 });
  fond.append(s('path', { d: `M${X + W / 2},40 V18 H460 V134 M460,166 V316 H${X + W / 2} V296`, class: 'fil' }),
    s('rect', { x: 440, y: 230, width: 40, height: 50, rx: 4, fill: '#f2c40f', stroke: '#5a4a00', 'stroke-width': 2 }),
    s('text', { x: 460, y: 260, 'text-anchor': 'middle', class: 'etiquette', texte: '4,5 V' }),
    s('text', { x: 486, y: 236, class: 'borne-puce plus', texte: '+' }), led,
    s('text', { x: 460, y: 196, 'text-anchor': 'middle', class: 'etiquette', texte: 'LED' }),
    s('rect', { x: 451, y: 56, width: 18, height: 44, fill: '#e8d3a8', stroke: '#a88a5a', 'stroke-width': 2 }),
    s('text', { x: 444, y: 84, 'text-anchor': 'end', class: 'etiquette', style: 'font-size:13px', texte: `${R_CHARGE} Ω` }));
  // la base : un fil vers la gauche et le robinet
  const robinet = s('g', { transform: 'translate(70 173)' });
  const poignee = s('rect', { x: -6, y: -34, width: 12, height: 34, rx: 4, fill: '#d0312d' });
  robinet.append(s('circle', { r: 18, fill: '#bbb', stroke: '#555', 'stroke-width': 2 }), poignee);
  fond.append(s('path', { d: `M${X},173 H88`, class: 'fil' }), robinet, s('text', { x: 70, y: 220, 'text-anchor': 'middle', class: 'etiquette', texte: 'robinet de base' }));
  const lectures = s('text', { x: 20, y: 30, class: 'etiquette' });
  const gE = s('g');
  S.append(fond, gE, lectures);
  const paquets = [];
  let attente = 0;
  const stop = animation(() => {
    // les électrons partent de l'émetteur (en bas), traversent la base fine ; 1 sur β ressort par la base
    attente += Math.min(12, etat.Ic / 0.0009) * 0.03 + (etat.A.sorte === 'transistor-rate' ? etat.Ib / 1e-5 * 0.03 : 0);
    while (attente >= 1) {
      attente--;
      const n = s('circle', { r: 6, class: 'electron-libre' });
      gE.append(n);
      const parBase = etat.A.sorte === 'transistor-rate' || hasard() < 0.08; // on en montre un peu plus que 1 sur 100 par la base, sinon on ne le verrait jamais
      paquets.push({ x: X + 20 + hasard() * (W - 40), y: 290, n, parBase });
    }
    for (let k = paquets.length - 1; k >= 0; k--) {
      const p = paquets[k];
      if (p.parBase && p.y <= 173) { p.x -= 6; } else p.y -= 5;
      p.n.setAttribute('cx', p.x.toFixed(1)); p.n.setAttribute('cy', p.y.toFixed(1));
      if (p.y < 44 || p.x < 90) { p.n.remove(); paquets.splice(k, 1); }
    }
  });
  function maj() {
    etat.Ic = courantCollecteur(etat.A, etat.Ib);
    poignee.setAttribute('transform', `rotate(${(etat.Ib / IB_MAX) * 90})`);
    const allume = etat.Ic >= 0.001;
    led.setAttribute('fill', allume ? '#e5322d' : '#5a1a18');
    led.style.filter = allume ? `drop-shadow(0 0 ${4 + etat.Ic * 1500}px #ff3b1f)` : '';
    lectures.textContent = `base : ${micro(etat.Ib)}  →  collecteur : ${milli(etat.Ic)}`;
    quand('calcul', { Ib: etat.Ib, Ic: etat.Ic, allume });
  }
  const boite = el('div', { class: 'boite-cristal' }, S);
  parent.append(boite);
  maj();
  return { boite, etat, base(Ib) { etat.Ib = Ib; maj(); }, detruire() { stop(); boite.remove(); } };
}

export function creerMOSFET(parent, { quand = () => {} } = {}) {
  const hasard = hasardGraine(9);
  const etat = { grille: false };
  const S = s('svg', { class: 'transistor-puce', viewBox: '0 0 520 300', role: 'img', 'aria-label': 'un MOSFET : deux zones N dans du silicium P, une grille posée sur une couche isolante' });
  const g = s('g', { class: 'jonction-puce' });
  g.append(s('rect', { x: 40, y: 120, width: 440, height: 150, class: 'zone-p', stroke: '#5a6a80', 'stroke-width': 2 }),
    s('text', { x: 260, y: 255, 'text-anchor': 'middle', class: 'etiquette', texte: 'silicium P' }),
    s('rect', { x: 70, y: 120, width: 120, height: 60, rx: 10, class: 'zone-n', stroke: '#5a6a80', 'stroke-width': 2 }),
    s('rect', { x: 330, y: 120, width: 120, height: 60, rx: 10, class: 'zone-n', stroke: '#5a6a80', 'stroke-width': 2 }),
    s('text', { x: 130, y: 157, 'text-anchor': 'middle', class: 'etiquette', texte: 'N (source)' }),
    s('text', { x: 390, y: 157, 'text-anchor': 'middle', class: 'etiquette', texte: 'N (drain)' }),
    s('rect', { x: 180, y: 108, width: 160, height: 12, fill: '#cfe3f5', stroke: '#5a6a80' }),
    s('text', { x: 350, y: 118, class: 'etiquette', style: 'font-size:12px', texte: 'isolant' }));
  const grille = s('rect', { x: 180, y: 70, width: 160, height: 38, fill: '#999', stroke: '#444', 'stroke-width': 2 });
  const texteGrille = s('text', { x: 260, y: 95, 'text-anchor': 'middle', class: 'etiquette', texte: 'grille' });
  const canal = s('rect', { x: 186, y: 122, width: 148, height: 14, fill: '#ffcf33', opacity: 0 });
  const led = s('circle', { cx: 210, cy: 26, r: 14, fill: '#5a1a18', stroke: '#333', 'stroke-width': 2 });
  g.append(s('path', { d: 'M130,120 V26 H196 M224,26 H290 M330,26 H390 V120', class: 'fil' }), led, grille, texteGrille, canal,
    s('rect', { x: 290, y: 12, width: 40, height: 28, rx: 4, fill: '#f2c40f', stroke: '#5a4a00', 'stroke-width': 2 }), s('text', { x: 310, y: 31, 'text-anchor': 'middle', class: 'etiquette', style: 'font-size:12px', texte: 'pile' }),
    s('text', { x: 210, y: 58, 'text-anchor': 'middle', class: 'etiquette', style: 'font-size:12px', texte: 'LED' }));
  const gE = s('g');
  S.append(g, gE);
  const points = [];
  const stop = animation(() => {
    if (etat.grille && hasard() < 0.5) { const n = s('circle', { r: 5, class: 'electron-libre' }); gE.append(n); points.push({ x: 190, y: 129 + (hasard() - 0.5) * 6, n }); }
    for (let k = points.length - 1; k >= 0; k--) { const p = points[k]; p.x += 5; p.n.setAttribute('cx', p.x); p.n.setAttribute('cy', p.y); if (p.x > 332) { p.n.remove(); points.splice(k, 1); } }
  });
  function maj() {
    if (!etat.grille) { for (const p of points) p.n.remove(); points.length = 0; }
    canal.setAttribute('opacity', etat.grille ? 0.9 : 0);
    grille.setAttribute('fill', etat.grille ? '#d0312d' : '#999');
    texteGrille.textContent = etat.grille ? 'grille : + (tension)' : 'grille : rien';
    led.setAttribute('fill', etat.grille ? '#e5322d' : '#5a1a18');
    quand('grille', { oui: etat.grille });
  }
  const boite = el('div', { class: 'boite-cristal' }, S);
  parent.append(boite);
  maj();
  return { boite, etat, grille(oui) { etat.grille = oui; maj(); }, detruire() { stop(); boite.remove(); } };
}

export const micro = (I) => `${Math.round(I * 1e6)} µA`;
export const milli = (I) => `${String(+(I * 1000).toFixed(I < 0.01 ? 1 : 0)).replace('.', ',')} mA`;
export { BETA };
