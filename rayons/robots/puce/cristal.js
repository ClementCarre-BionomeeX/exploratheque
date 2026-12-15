// SPDX-License-Identifier: LGPL-3.0-or-later
// Le cristal animé (planche 🔬 Dans la puce) : des atomes rangés en quadrillage, chacun relié à ses 4 voisins
// par des liaisons de 2 électrons partagés (le dessin « à plat » des livres de physique : le vrai cristal est en 3D).
//
// Ce que l'animation montre (modèle simplifié, dit dans les livres) :
//   - la chaleur ou la lumière arrache parfois un électron d'une liaison : un électron libre ET un trou apparaissent ;
//   - un électron libre qui passe sur un trou le rebouche : les deux disparaissent ;
//   - un atome de phosphore (5 électrons dehors) donne un électron libre ; un atome de bore (3) laisse un trou ;
//   - un trou se déplace quand un électron d'une liaison voisine saute dedans ;
//   - avec la pile, les électrons vont vers le + (à gauche) et les trous vers le − (à droite) ; ce qui sort d'un côté
//     revient par l'autre (le fil de la pile ferme la boucle) : on compte ce qui passe = le courant.
// Les vitesses et les taux sont des réglages d'animation, pas des mesures.
import { el, hasardGraine } from '../../../commun/outils.js';
import { s } from '../../science/modeles/dessins.js';

const D = 64;   // écart entre deux atomes (unités du dessin)
const M = 30;   // marge en haut et en bas
const MX = 50;  // marge à gauche et à droite (la place des bornes de la pile)
export const REGLAGES = {
  agitation: 1.4,     // pas au hasard d'un électron libre, par image
  derive: 0.9,        // poussée de la pile sur un électron, par image
  sautTrou: 0.10,     // chance qu'un trou saute à une liaison voisine, par image
  biaisTrou: 0.75,    // avec la pile, part des sauts de trou dirigés vers le −
  creation: 0.012,    // chance par image (à chaleur 1) qu'une liaison perde un électron
  rebouche: 13,       // distance où un électron libre rebouche un trou
};

export function creerCristal(parent, { colonnes = 8, lignes = 5, outils = [], chaleur = 0, pile = false, graine = 7, quand = () => {} } = {}) {
  const W = MX * 2 + (colonnes - 1) * D, H = M * 2 + (lignes - 1) * D;
  const hasard = hasardGraine(graine);
  const atomes = Array.from({ length: lignes }, () => Array(colonnes).fill('Si'));
  const pos = (c, l) => [MX + c * D, M + l * D];
  // liaisons : 'h' entre (c,l) et (c+1,l), c de -1 à colonnes-1 ; 'v' entre (c,l) et (c,l+1), l de -1 à lignes-1
  const liaisons = [];
  const idL = new Map();
  for (let l = 0; l < lignes; l++) for (let c = -1; c < colonnes; c++) { idL.set(`h${c},${l}`, liaisons.length); liaisons.push({ sens: 'h', c, l, x: MX + c * D + D / 2, y: M + l * D, n: 2 }); }
  for (let c = 0; c < colonnes; c++) for (let l = -1; l < lignes; l++) { idL.set(`v${c},${l}`, liaisons.length); liaisons.push({ sens: 'v', c, l, x: MX + c * D, y: M + l * D + D / 2, n: 2 }); }
  const dansGrille = (c, l) => c >= 0 && c < colonnes && l >= 0 && l < lignes;
  const liaisonsDe = (c, l) => [idL.get(`h${c - 1},${l}`), idL.get(`h${c},${l}`), idL.get(`v${c},${l - 1}`), idL.get(`v${c},${l}`)];
  const atomesDe = (b) => (b.sens === 'h' ? [[b.c, b.l], [b.c + 1, b.l]] : [[b.c, b.l], [b.c, b.l + 1]]).filter(([c, l]) => dansGrille(c, l));
  const voisines = (i) => { const r = new Set(); for (const [c, l] of atomesDe(liaisons[i])) for (const j of liaisonsDe(c, l)) if (j !== i) r.add(j); return [...r]; };
  const V = liaisons.map((_, i) => voisines(i));

  const etat = { chaleur, pile, outil: outils[0] || null, electrons: [], passes: 0, historique: [], t: 0, enMarche: true };

  // ---------- le dessin ----------
  const S = s('svg', { class: 'cristal-puce', viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'un cristal vu à plat : des atomes reliés à leurs 4 voisins par des paires d\'électrons' });
  const gLiaisons = s('g'), gAtomes = s('g'), gLibres = s('g'), gPile = s('g');
  S.append(gLiaisons, gAtomes, gLibres, gPile);
  const points = liaisons.map((b) => {
    const dx = b.sens === 'h' ? 0 : 5, dy = b.sens === 'h' ? 5 : 0;
    const trait = b.sens === 'h' ? s('line', { x1: b.x - D / 2 + 17, y1: b.y, x2: b.x + D / 2 - 17, y2: b.y, class: 'liaison-puce' }) : s('line', { x1: b.x, y1: b.y - D / 2 + 17, x2: b.x, y2: b.y + D / 2 - 17, class: 'liaison-puce' });
    const p1 = s('circle', { cx: b.x - dx, cy: b.y - dy, r: 4.2, class: 'electron-lie' });
    const p2 = s('circle', { cx: b.x + dx, cy: b.y + dy, r: 4.2, class: 'electron-lie' });
    gLiaisons.append(trait, p1, p2);
    return { p2 };
  });
  const cercles = [];
  for (let l = 0; l < lignes; l++) for (let c = 0; c < colonnes; c++) {
    const [x, y] = pos(c, l);
    const g = s('g', { class: 'atome-puce', 'data-atome': `${c},${l}`, tabindex: outils.length ? 0 : null, role: outils.length ? 'button' : null, 'aria-label': `atome ${c + 1}, ${l + 1}` });
    const rond = s('circle', { cx: x, cy: y, r: 16 });
    const nom = s('text', { x, y: y + 5, 'text-anchor': 'middle', texte: 'Si' });
    const charge = s('text', { x: x + 13, y: y - 10, 'text-anchor': 'middle', class: 'charge-puce' });
    g.append(rond, nom, charge);
    if (outils.length) g.addEventListener('click', () => doper(c, l, etat.outil));
    gAtomes.append(g);
    cercles.push({ c, l, g, nom, charge });
  }
  function dessinerAtomes() {
    for (const a of cercles) {
      const t = atomes[a.l][a.c];
      a.g.setAttribute('class', `atome-puce ${t}`);
      a.nom.textContent = t;
      a.charge.textContent = t === 'P' ? '+' : t === 'B' ? '−' : '';
    }
  }
  function dessinerLiaisons() { liaisons.forEach((b, i) => points[i].p2.setAttribute('class', b.n === 2 ? 'electron-lie' : 'trou-puce')); }
  const pileG = s('g', { class: 'pile-puce' });
  pileG.append(s('text', { x: 2, y: H / 2 + 9, class: 'borne-puce plus', texte: '+' }), s('text', { x: W - 2, y: H / 2 + 6, 'text-anchor': 'end', class: 'borne-puce moins', texte: '−' }));
  gPile.append(pileG);

  // ---------- les règles ----------
  function nouvelElectron(x, y) { const n = s('circle', { r: 5.5, class: 'electron-libre' }); gLibres.append(n); etat.electrons.push({ x, y, n }); }
  function enleverElectron(k) { etat.electrons[k].n.remove(); etat.electrons.splice(k, 1); }
  const trous = () => liaisons.reduce((t, b, i) => (b.n < 2 ? t.concat(i) : t), []);
  function plusProche(liste, x, y, coord) { let m = -1, dm = Infinity; liste.forEach((e, k) => { const [ex, ey] = coord(e); const d = (ex - x) ** 2 + (ey - y) ** 2; if (d < dm) { dm = d; m = k; } }); return m; }

  /** Change l'atome (c,l) en 'Si', 'P' ou 'B'. Les électrons sont comptés juste : ajouter du phosphore donne un électron de plus. */
  function doper(c, l, type) {
    if (!type || !dansGrille(c, l)) return;
    const avant = atomes[l][c];
    if (avant === type) return;
    const [x, y] = pos(c, l);
    // on enlève d'abord l'ancien dopant (son électron en trop, ou son trou)
    if (avant === 'P') retirerUn(x, y, 'electron');
    if (avant === 'B') retirerUn(x, y, 'trou');
    atomes[l][c] = type;
    if (type === 'P') nouvelElectron(x + 10, y - 12);
    if (type === 'B') {
      const pleines = liaisonsDe(c, l).filter((i) => liaisons[i].n === 2);
      if (pleines.length) liaisons[pleines[0]].n = 1; else nouvelElectron(x, y); // (rare) toutes vides : il manque déjà assez
    }
    dessinerAtomes(); dessinerLiaisons();
    quand('dope', { c, l, type, compte: compter() });
  }
  /** Retirer un électron du cristal (si on enlève un phosphore) : un électron libre s'il y en a, sinon on crée un trou. Et l'inverse pour un trou. */
  function retirerUn(x, y, quoi) {
    if (quoi === 'electron') {
      const k = plusProche(etat.electrons, x, y, (e) => [e.x, e.y]);
      if (k >= 0) enleverElectron(k); else { const p = liaisons.findIndex((b) => b.n === 2); if (p >= 0) liaisons[p].n = 1; }
    } else {
      const T = trous();
      const k = plusProche(T, x, y, (i) => [liaisons[i].x, liaisons[i].y]);
      if (k >= 0) liaisons[T[k]].n = 2; else nouvelElectron(x, y);
    }
  }

  function pas() {
    etat.t++;
    const R = REGLAGES;
    // 1. la chaleur arrache des électrons
    if (etat.chaleur > 0 && hasard() < R.creation * etat.chaleur * liaisons.length / 10) {
      const i = Math.floor(hasard() * liaisons.length);
      const b = liaisons[i];
      if (b.n === 2 && atomesDe(b).length === 2) {
        // l'électron arraché part au milieu d'une case voisine (pas sur son trou, sinon il le rebouche aussitôt)
        const sg = hasard() < 0.5 ? -1 : 1;
        const x = b.sens === 'h' ? b.x : b.x + sg * D / 2, y = b.sens === 'h' ? b.y + sg * D / 2 : b.y;
        b.n = 1; nouvelElectron(Math.min(W - 10, Math.max(10, x)), Math.min(H - 10, Math.max(10, y)));
      }
    }
    // 2. les électrons libres bougent
    for (const e of etat.electrons) {
      e.x += (hasard() - 0.5) * 2 * R.agitation * 2.2;
      e.y += (hasard() - 0.5) * 2 * R.agitation * 2.2;
      if (etat.pile) e.x -= R.derive;
      if (e.y < 8) e.y = 16 - e.y; if (e.y > H - 8) e.y = 2 * (H - 8) - e.y;
      if (etat.pile) {
        if (e.x < 2) { e.x += W - 4; etat.passes++; } else if (e.x > W - 2) { e.x -= W - 4; etat.passes--; }
      } else { if (e.x < 8) e.x = 16 - e.x; if (e.x > W - 8) e.x = 2 * (W - 8) - e.x; }
    }
    // 3. les trous sautent (un électron d'une liaison voisine vient le reboucher)
    for (const i of trous()) {
      if (hasard() > R.sautTrou) continue;
      let choix = V[i].filter((j) => liaisons[j].n === 2);
      if (!choix.length) continue;
      const b = liaisons[i];
      if (etat.pile && hasard() < R.biaisTrou) {
        const droite = choix.filter((j) => liaisons[j].x > b.x + 1);
        if (droite.length) choix = droite;
        else if (b.x > W - D) { // au bord droit : le trou sort et revient à gauche (le fil ferme la boucle)
          const gauche = liaisons.filter((x) => x.sens === 'h' && x.c === -1 && x.l === b.l)[0];
          if (gauche && gauche.n === 2) { b.n = 2; gauche.n = 1; etat.passes++; continue; }
        }
      }
      const j = choix[Math.floor(hasard() * choix.length)];
      b.n = 2; liaisons[j].n = 1;
    }
    // 4. un électron libre sur un trou : il le rebouche
    for (let k = etat.electrons.length - 1; k >= 0; k--) {
      const e = etat.electrons[k];
      const i = liaisons.findIndex((b) => b.n < 2 && Math.abs(b.x - e.x) < R.rebouche && Math.abs(b.y - e.y) < R.rebouche);
      if (i >= 0) { liaisons[i].n = 2; enleverElectron(k); quand('rebouche', {}); }
    }
    etat.historique.push(etat.passes);
    if (etat.historique.length > 300) etat.historique.shift();
  }
  function dessiner() {
    for (const e of etat.electrons) { e.n.setAttribute('cx', e.x.toFixed(1)); e.n.setAttribute('cy', e.y.toFixed(1)); }
    dessinerLiaisons();
    pileG.style.display = etat.pile ? '' : 'none';
  }
  let anim = 0, dernier = 0;
  function boucle(t) {
    if (!etat.enMarche) return;
    if (t - dernier > 30) { pas(); dessiner(); dernier = t; quand('image', compter()); }
    anim = requestAnimationFrame(boucle);
  }

  /** Combien d'électrons libres, de trous, et le courant (charges passées pendant les 300 dernières images ≈ 9 s) */
  function compter() {
    const h = etat.historique;
    return { electrons: etat.electrons.length, trous: trous().length, passes: etat.passes, courant: h.length > 1 ? h[h.length - 1] - h[0] : 0 };
  }

  const boite = el('div', { class: 'boite-cristal' }, S);
  parent.append(boite);
  dessinerAtomes(); dessinerLiaisons(); dessiner();
  anim = requestAnimationFrame(boucle);
  return {
    boite, svg: S, etat, doper, compter,
    outil(o) { etat.outil = o; },
    chaleur(x) { etat.chaleur = x; },
    pile(oui) { etat.pile = oui; etat.historique = []; dessiner(); },
    /** avance de n images d'un coup (tests, ou « Montre-moi » qui veut un résultat tout de suite) */
    avancer(n) { for (let k = 0; k < n; k++) pas(); dessiner(); return compter(); },
    atome: (c, l) => atomes[l][c],
    detruire() { etat.enMarche = false; cancelAnimationFrame(anim); boite.remove(); },
  };
}
