// SPDX-License-Identifier: LGPL-3.0-or-later
// La jonction PN animée (planche 🔬 Dans la puce) : une barre, zone P à gauche, zone N à droite, une pile réglable.
//
// Ce qui est calculé (composant.js) : le courant, par la loi des diodes (Shockley) avec une résistance en série.
// Ce qui est dessiné (simplifié, dit dans le livre) :
//   - la zone vide autour de la jonction : sa largeur suit la vraie règle des jonctions « abruptes »
//     (proportionnelle à la racine carrée de (V_barrière − V_jonction)), avec V_barrière = seuil + 0,1 V (réglage) ;
//   - dans la zone vide, seulement les atomes ajoutés, chargés et immobiles (− côté P, + côté N) ;
//   - quand le courant passe, des électrons arrivent par la droite, des trous par la gauche, et ils se rencontrent
//     près de la jonction : un petit éclair (de lumière colorée si le matériau en fait) ; le nombre d'éclairs suit le courant ;
//   - avec la lumière (photodiode), des paires électron-trou naissent dans la zone vide et sont poussées chacune de leur côté.
import { el, hasardGraine } from '../../../commun/outils.js';
import { s } from '../../science/modeles/dessins.js';
import { MATERIAUX, courantSaturation, courantDiode } from './composant.js';

const L = 600, H = 270, X0 = 50, X1 = 550, Y0 = 40, Y1 = 170, XJ = 300;
export const R_JONCTION = 100;   // ohms : la résistance en série (fils + zones dopées), réglage du modèle
export const W0 = 56;            // largeur de la zone vide sans pile (unités du dessin)
const PAS_ION = 28;

/** Largeur de la zone vide (unités du dessin) pour une tension de jonction vj (volts, + = sens passant). */
export function largeurZone(vj, seuil) {
  const vb = seuil + 0.1;
  return Math.min(X1 - X0 - 40, W0 * Math.sqrt(Math.max(0.03, (vb - vj) / vb)));
}

export function creerJonction(parent, { materiau = 'silicium', quand = () => {}, graine = 3 } = {}) {
  const hasard = hasardGraine(graine);
  const etat = { V: 0, materiau, I: 0, vj: 0, w: W0, lumiere: false, eclairs: 0, photo: 0, enMarche: true, formation: 1 };
  const S = s('svg', { class: 'jonction-puce', viewBox: `0 0 ${L} ${H}`, role: 'img', 'aria-label': 'une barre de silicium : zone P à gauche, zone N à droite, la zone vide au milieu, et une pile' });
  const fond = s('g'), gIons = s('g'), gPorteurs = s('g'), gMobiles = s('g'), gPile = s('g'), gTextes = s('g');
  S.append(fond, gIons, gPorteurs, gMobiles, gPile, gTextes);
  const zoneP = s('rect', { x: X0, y: Y0, width: XJ - X0, height: Y1 - Y0, class: 'zone-p' });
  const zoneN = s('rect', { x: XJ, y: Y0, width: X1 - XJ, height: Y1 - Y0, class: 'zone-n' });
  const zoneV = s('rect', { y: Y0, height: Y1 - Y0, class: 'zone-vide' });
  const lueur = s('rect', { y: Y0, height: Y1 - Y0, fill: 'none', opacity: 0 });
  fond.append(zoneP, zoneN, zoneV, lueur, s('line', { x1: XJ, x2: XJ, y1: Y0 - 6, y2: Y1 + 6, stroke: '#555', 'stroke-width': 1.5, 'stroke-dasharray': '3 3' }),
    s('text', { x: (X0 + XJ) / 2, y: Y0 - 12, 'text-anchor': 'middle', class: 'etiquette', texte: 'zone P (bore)' }),
    s('text', { x: (XJ + X1) / 2, y: Y0 - 12, 'text-anchor': 'middle', class: 'etiquette', texte: 'zone N (phosphore)' }));
  // les atomes ajoutés (immobiles) et leur porteur (mobile) quand ils sont hors de la zone vide
  const sites = [];
  for (let x = X0 + PAS_ION / 2; x < X1; x += PAS_ION) for (let y = Y0 + 18; y < Y1; y += 32) {
    const cote = x < XJ ? 'p' : 'n';
    const ion = s('text', { x, y: y + 5, 'text-anchor': 'middle', class: cote === 'p' ? 'ion-moins' : 'ion-plus', texte: cote === 'p' ? '−' : '+' });
    const porteur = s('circle', { r: 6, class: cote === 'p' ? 'trou-puce' : 'electron-libre' });
    gIons.append(ion); gPorteurs.append(porteur);
    sites.push({ x, y, cote, ion, porteur, dx: 0, dy: 0 });
  }
  // la pile et les fils
  const pileTexte = s('text', { x: L / 2, y: H - 14, 'text-anchor': 'middle', class: 'etiquette' });
  const bornes = [s('text', { x: X0 - 4, y: H - 40, 'text-anchor': 'middle', class: 'borne-puce' }), s('text', { x: X1 + 4, y: H - 40, 'text-anchor': 'middle', class: 'borne-puce' })];
  gPile.append(s('path', { d: `M${X0},${(Y0 + Y1) / 2} H${X0 - 30} V${H - 60} H${L / 2 - 30} M${L / 2 + 30},${H - 60} H${X1 + 30} V${(Y0 + Y1) / 2} H${X1}`, class: 'fil' }),
    s('rect', { x: L / 2 - 30, y: H - 76, width: 60, height: 32, rx: 5, fill: '#f2c40f', stroke: '#5a4a00', 'stroke-width': 2 }), pileTexte, ...bornes);
  const texteI = s('text', { x: L / 2, y: Y1 + 19, 'text-anchor': 'middle', class: 'etiquette' });
  gTextes.append(texteI);

  const mobiles = []; // { x, y, vx, sorte: 'e' | 't', cible, n, flashe }
  function nouveauMobile(sorte, x, y, vx, cible) {
    const n = s('circle', { r: 6, class: sorte === 'e' ? 'electron-libre' : 'trou-puce' });
    gMobiles.append(n); mobiles.push({ sorte, x, y, vx, cible, n });
  }
  function eclair(x, y) {
    const M = MATERIAUX[etat.materiau];
    const f = s('circle', { cx: x, cy: y, r: 4, class: 'flash', fill: M.lumiere ? M.couleur : '#ffe14d', opacity: M.lumiere ? 0.95 : 0.45 });
    gMobiles.append(f);
    f.animate([{ r: 4, opacity: 0.9 }, { r: M.lumiere ? 22 : 10, opacity: 0 }], { duration: 500 }).onfinish = () => f.remove();
    etat.eclairs++;
  }

  function calculer() {
    const M = MATERIAUX[etat.materiau];
    etat.I = courantDiode(etat.V, courantSaturation(M.seuil), R_JONCTION, 1);
    etat.vj = etat.V - R_JONCTION * etat.I;
    etat.w = largeurZone(etat.vj, M.seuil) * etat.formation;
    zoneV.setAttribute('x', XJ - etat.w / 2); zoneV.setAttribute('width', etat.w);
    const brille = M.lumiere && etat.I >= 0.001;
    lueur.setAttribute('x', XJ - 30); lueur.setAttribute('width', 60);
    lueur.setAttribute('fill', M.lumiere ? M.couleur : 'none'); lueur.setAttribute('opacity', brille ? Math.min(0.55, 0.15 + etat.I / 0.03) : 0);
    for (const t of sites) {
      const dedans = Math.abs(t.x - XJ) < etat.w / 2;
      t.porteur.style.display = dedans ? 'none' : '';
    }
    const signe = etat.V > 0 ? ['+', '−'] : etat.V < 0 ? ['−', '+'] : ['', ''];
    bornes[0].textContent = signe[0]; bornes[1].textContent = signe[1];
    bornes[0].setAttribute('class', `borne-puce ${signe[0] === '+' ? 'plus' : 'moins'}`); bornes[1].setAttribute('class', `borne-puce ${signe[1] === '+' ? 'plus' : 'moins'}`);
    pileTexte.textContent = etat.V === 0 ? 'pile débranchée' : `pile : ${String(Math.abs(etat.V).toFixed(1)).replace('.', ',')} V ${etat.V > 0 ? '(+ du côté P : sens passant)' : '(+ du côté N : à l\'envers)'}`;
    const affiche = etat.I + (etat.lumiere ? -etat.photo : 0);   // avec le petit courant fait par la lumière
    texteI.textContent = `courant : ${texteCourant(affiche)}`;
    quand('calcul', { V: etat.V, I: etat.I, affiche, w: etat.w, brille });
  }

  let anim = 0, dernier = 0, attente = 0;
  function pas() {
    // les porteurs tremblotent sur place
    for (const t of sites) if (t.porteur.style.display !== 'none') {
      t.dx = Math.max(-6, Math.min(6, t.dx + (hasard() - 0.5) * 3)); t.dy = Math.max(-6, Math.min(6, t.dy + (hasard() - 0.5) * 3));
      t.porteur.setAttribute('cx', (t.x + t.dx).toFixed(1)); t.porteur.setAttribute('cy', (t.y - 9 + t.dy).toFixed(1));
    }
    // le courant : des paires qui se rencontrent près de la jonction (le nombre suit le courant)
    const parSeconde = etat.I > 5e-5 ? Math.min(14, 1 + etat.I / 0.0015) : 0;
    attente += parSeconde * 0.03;
    while (attente >= 1) {
      attente--;
      const y = Y0 + 12 + hasard() * (Y1 - Y0 - 24), cible = XJ - 12 + hasard() * 18;
      nouveauMobile('e', X1 - 4, y, -7, cible); nouveauMobile('t', X0 + 4, y, 5.5, cible);
    }
    // la lumière (photodiode) : une paire naît dans la zone vide ; l'électron file vers N, le trou vers P
    if (etat.lumiere && hasard() < 0.25) {
      const x = XJ - etat.w / 2 + hasard() * etat.w, y = Y0 + 12 + hasard() * (Y1 - Y0 - 24);
      eclairPhoton(x, y);
      nouveauMobile('e', x, y, 6, X1 + 20); nouveauMobile('t', x, y, -5, X0 - 20);
    }
    for (let k = mobiles.length - 1; k >= 0; k--) {
      const m = mobiles[k];
      m.x += m.vx; m.y += (hasard() - 0.5) * 2;
      m.n.setAttribute('cx', m.x.toFixed(1)); m.n.setAttribute('cy', m.y.toFixed(1));
      const arrive = m.vx < 0 ? m.x <= m.cible : m.x >= m.cible;
      if (arrive) {
        if (m.cible > X0 && m.cible < X1 && m.sorte === 'e') eclair(m.x, m.y);
        m.n.remove(); mobiles.splice(k, 1);
      }
    }
  }
  function eclairPhoton(x, y) {
    const f = s('path', { d: `M${x - 26},${y - 40} l8,10 l-8,6 l8,10 l-8,6 l${10},10`, stroke: '#e0a800', 'stroke-width': 2.5, fill: 'none' });
    gMobiles.append(f);
    f.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 500 }).onfinish = () => f.remove();
  }
  function boucle(t) {
    if (!etat.enMarche) return;
    if (t - dernier > 30) { pas(); dernier = t; }
    anim = requestAnimationFrame(boucle);
  }
  const boite = el('div', { class: 'boite-cristal' }, S);
  parent.append(boite);
  calculer();
  anim = requestAnimationFrame(boucle);
  return {
    boite, svg: S, etat,
    tension(V) { etat.V = V; calculer(); },
    materiau(m) { etat.materiau = m; calculer(); },
    eclairer(oui) { etat.lumiere = oui; etat.photo = oui ? 2e-5 : 0; calculer(); quand('lumiere', { oui }); },
    /** La zone vide se forme : elle part de zéro et s'élargit, avec des éclairs là où électrons et trous se rencontrent */
    former() {
      let k = 0;
      etat.formation = 0; calculer();
      const id = setInterval(() => {
        k++; etat.formation = Math.min(1, k / 20);
        if (k <= 20) for (let j = 0; j < 2; j++) eclair(XJ + (hasard() - 0.5) * W0 * etat.formation, Y0 + 12 + hasard() * (Y1 - Y0 - 24));
        calculer();
        if (k >= 20) { clearInterval(id); quand('forme', {}); }
      }, 90);
      etat.minuteur = id;
    },
    detruire() { etat.enMarche = false; cancelAnimationFrame(anim); clearInterval(etat.minuteur); boite.remove(); },
  };
}

/** « 12 mA », « 0,3 mA », « presque rien », avec le sens */
export function texteCourant(I) {
  const a = Math.abs(I);
  if (a < 1e-6) return 'presque rien (moins d\'un millième de milliampère)';
  const mA = a * 1000;
  const t = mA >= 10 ? Math.round(mA) : mA >= 1 ? mA.toFixed(1) : mA >= 0.01 ? mA.toFixed(2) : mA.toFixed(3);
  return `${String(t).replace('.', ',')} mA${I < 0 ? ' (dans l\'autre sens)' : ''}`;
}
