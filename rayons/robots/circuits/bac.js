// SPDX-License-Identifier: LGPL-3.0-or-later
// Le bac à sable des circuits : une grille de points ; on pose les pièces sur les traits entre deux points
// (toucher un outil, puis toucher un trait). Le courant est calculé par solveur.js et dessiné en points qui
// avancent ; un multimètre mesure une tension (entre deux points) ou un courant (dans une pièce).
//
// creerBac(zone, options) → bac
//   options : colonnes, lignes, outils (liste des pièces proposées), vue ('dessin' | 'schema'), circuit (pièces de départ),
//             fige (true : on ne peut que toucher les interrupteurs), quand(evenement, donnees), multimetre (true),
//             electrons (false : points = sens conventionnel ; true : on montre les électrons qui vont dans l'autre sens),
//             grand (true : plan de travail qui bouge et zoome — glisser = déplacer la vue, molette ou deux doigts = zoom,
//                    boutons ＋ − 🔍 ⛶ — et outil « ⬚ Choisir » pour choisir plusieurs pièces et les déplacer ensemble),
//             pleinEcran (élément à mettre en plein écran, sinon la boîte), agrandir() (repli si le plein écran manque)
// Une pièce du circuit : { type, de: [i, j], vers: [i, j], pile?, couleur?, R?, ferme?, … } ;
// l'inverseur : { type: 'inverseur', en: [i, j], axe: 'h' | 'v', ferme: 'haut' | 'bas' } (« haut » = gauche ou haut).
import { el } from '../../../commun/outils.js';
import { creerCamera } from '../../../commun/plan-zoom.js';
import { tiroirTelephone } from '../../../commun/tiroir-telephone.js';
import { symbole, dessin, NOMS } from './symboles.js';
import { resoudre } from './solveur.js';
import { PILES, VALEURS_R, SEUILS_LED, versSolveur, reaction, ohms, volts, amperes } from './pieces.js';

const NS = 'http://www.w3.org/2000/svg';
const PAS = 90, MARGE = 40;
const svg = (nom, attrs = {}) => { const n = document.createElementNS(NS, nom); for (const [k, v] of Object.entries(attrs)) if (v !== undefined && v !== null) n.setAttribute(k, v); return n; };
const cle = ([i, j]) => `${i},${j}`;
const cleArete = (p, q) => [cle(p), cle(q)].sort().join('|');
const XY = ([i, j]) => [MARGE + i * PAS, MARGE + j * PAS];

export const ICONES = { fil: '〰️', pile: '🔋', lampe: '💡', led: '🔴', resistance: '▭', interrupteur: '🔘', poussoir: '👆', inverseur: '🔀', moteur: '⚙️', buzzer: '🔔', diode: '▶', photoresistance: '🌗', potentiometre: '🎚️', amperemetre: 'Ⓐ' };

/** Les deux sorties d'un inverseur (en points de la grille) */
export function sortiesInverseur(p) {
  const [i, j] = p.en;
  return p.axe === 'v' ? [[i, j - 1], [i, j + 1]] : [[i - 1, j], [i + 1, j]];
}
/** Le calcul d'un circuit du bac (pur, testable) ; une pièce qui grille est marquée (p.grillee) et renvoyée dans grillees :
 *  il faut alors recalculer (elle ne conduit plus). */
export function calculerCircuit(pieces) {
  const pourSolveur = pieces.map((p) => (p.type === 'inverseur'
    ? { id: p.id, type: 'inverseur', a: cle(p.en), b: cle(sortiesInverseur(p)[0]), c: cle(sortiesInverseur(p)[1]), ferme: p.ferme }
    : versSolveur(p, cle(p.de), cle(p.vers))));
  let r;
  try { r = resoudre(pourSolveur); } catch (e) { r = { V: {}, I: {}, U: {}, passant: {}, courtCircuit: [] }; }
  const grillees = [];
  for (const p of pieces) {
    const re = reaction(p, r.U[p.id] || 0, r.I[p.id] || 0);
    if (re.grille && !p.grillee) { p.grillee = true; grillees.push(p); }
  }
  return { r, grillees };
}
export const I_VISIBLE = 1e-5; // ampères : en dessous, on ne dessine pas de points qui avancent
/** Les morceaux où le courant passe (pur, testable) : { de, vers, I, source, id } en points de la grille ; I > 0 de « de » vers « vers ». */
export function aretesCourant(pieces, I) {
  const out = [];
  for (const p of pieces) {
    const i = I[p.id] || 0;
    if (Math.abs(i) < I_VISIBLE) continue;
    if (p.type === 'inverseur') out.push({ de: p.en, vers: sortiesInverseur(p)[p.ferme === 'bas' ? 1 : 0], I: i, id: p.id });
    else out.push({ de: p.de, vers: p.vers, I: p.type === 'pile' ? -i : i, source: p.type === 'pile', id: p.id }); // dans la pile, le courant va du − au +
  }
  return out;
}

export function creerBac(zone, o = {}) {
  const C = o.colonnes || 6, Lg = o.lignes || 4;
  const etat = {
    pieces: [], outil: o.fige ? 'toucher' : (o.outils || ['fil'])[0], vue: o.vue || 'dessin', electrons: !!o.electrons,
    reglages: { pile: 'aa', couleur: 'rouge', R: 220 }, secret: !!o.secret, sondes: [], mesure: null, resultat: null, n: 0, phase: 0,
    choix: new Set(), decalage: null, aGlisse: false,
  };
  const quand = o.quand || (() => {});
  const largeur = 2 * MARGE + (C - 1) * PAS, hauteur = 2 * MARGE + (Lg - 1) * PAS;
  const S = svg('svg', { class: 'bac-circuits', viewBox: `0 0 ${largeur} ${hauteur}`, role: 'img', 'aria-label': 'le plan de travail des circuits' });
  const couchePoints = svg('g'), coucheZones = svg('g'), couchePieces = svg('g'), coucheCourant = svg('g', { class: 'courant' }), coucheSondes = svg('g');
  S.append(couchePoints, couchePieces, coucheCourant, coucheZones, coucheSondes);
  const ecran = el('div', { class: 'multimetre', 'aria-live': 'polite' });
  const info = el('div', { class: 'info-bac' });
  const reglage = el('div', { class: 'rangee reglage-bac' });
  const boutons = {};
  const outils = o.fige ? [] : [...(o.outils || ['fil', 'pile', 'lampe']), 'toucher', 'retourner', 'enlever', ...(o.grand ? ['choisir'] : [])];
  const nomOutil = { toucher: '✋ Toucher', retourner: '🔄 Retourner', enlever: '🗑️ Enlever', choisir: '⬚ Choisir et déplacer', mesureV: '📏 Tension', mesureA: '🌊 Courant' };
  const palette = el('div', { class: 'palette-bac' }, ...outils.map((t) => (boutons[t] = el('button', { class: 'petit', 'data-outil': t, onclick: () => choisirOutil(t) }, nomOutil[t] || `${ICONES[t] || ''} ${NOMS[t] || t}`))));
  const mesures = o.multimetre === false ? null : el('div', { class: 'rangee' },
    (boutons.mesureV = el('button', { class: 'petit', 'data-outil': 'mesureV', onclick: () => choisirOutil('mesureV') }, nomOutil.mesureV)),
    (boutons.mesureA = el('button', { class: 'petit', 'data-outil': 'mesureA', onclick: () => choisirOutil('mesureA') }, nomOutil.mesureA)), ecran);
  if (o.fige && mesures) boutons.toucher = null;
  const bVue = el('button', { class: 'petit', onclick: () => changerVue(etat.vue === 'dessin' ? 'schema' : 'dessin') });
  const bElec = el('button', { class: 'petit', onclick: () => { etat.electrons = !etat.electrons; majBoutons(); } });
  const bVider = o.fige ? null : el('button', { class: 'petit', onclick: () => { etat.pieces = []; etat.choix.clear(); etat.sondes = []; etat.mesure = null; calculer(); } }, '🧹 Tout enlever');
  const barre = o.barre === false ? null : el('div', { class: 'rangee barre-bac' }, bVue, o.electrons === undefined ? null : bElec, bVider);
  const camera = o.grand ? el('div', { class: 'camera-bac' }) : null;
  const boite = el('div', { class: `boite-bac${o.petit ? ' petit-bac' : ''}${o.grand ? ' grand-bac' : ''}` }, o.fige ? null : palette, o.fige ? null : reglage, el('div', { class: 'cadre-bac' }, S, camera), info, mesures, barre);
  zone.append(boite);
  // Sur téléphone (commun/tiroir-telephone.js) : la palette dans un tiroir « 🧰 Outils » ; toucher le plan pose sur le trait le plus proche
  if (!o.fige) {
    tiroirTelephone({
      palette, nom: 'Outils', plan: S, compter: () => etat.pieces.length,
      poser: (b, x, y) => {
        const m = S.getScreenCTM(); if (!m) return false;
        const pt = new DOMPoint(x, y).matrixTransform(m.inverse());
        let mieux = null;
        for (let i = 0; i < C; i++) for (let j = 0; j < Lg; j++) for (const [di, dj] of [[1, 0], [0, 1]]) {
          if (i + di >= C || j + dj >= Lg) continue;
          const [x1, y1] = XY([i, j]), [x2, y2] = XY([i + di, j + dj]);
          const dist = Math.hypot(pt.x - (x1 + x2) / 2, pt.y - (y1 + y2) / 2);
          if (!mieux || dist < mieux.dist) mieux = { dist, a: [i, j], b: [i + di, j + dj] };
        }
        if (mieux) toucherArete(mieux.a, mieux.b);
        return !!mieux;
      },
      annuler: () => choisirOutil('toucher'),
    });
  }

  // ---------- la grille ----------
  for (let i = 0; i < C; i++) for (let j = 0; j < Lg; j++) {
    const [x, y] = XY([i, j]);
    couchePoints.append(svg('circle', { cx: x, cy: y, r: 5, class: 'point-bac' }));
    const zp = svg('circle', { cx: x, cy: y, r: 16, class: 'zone-point', 'data-point': cle([i, j]) });
    zp.addEventListener('click', () => toucherPoint([i, j]));
    coucheZones.append(zp);
    for (const [di, dj] of [[1, 0], [0, 1]]) {
      if (i + di >= C || j + dj >= Lg) continue;
      const [x2, y2] = XY([i + di, j + dj]);
      const za = svg('rect', { x: Math.min(x, x2) - (dj ? 14 : -18), y: Math.min(y, y2) - (di ? 14 : -18), width: di ? PAS - 36 : 28, height: dj ? PAS - 36 : 28, class: 'zone-arete', 'data-arete': cleArete([i, j], [i + di, j + dj]) });
      za.addEventListener('click', () => toucherArete([i, j], [i + di, j + dj]));
      coucheZones.prepend(za);
    }
  }

  // ---------- les pièces ----------
  const aretesDe = (p) => (p.type === 'inverseur' ? sortiesInverseur(p).map((q) => cleArete(p.en, q)) : [cleArete(p.de, p.vers)]);
  const dansGrille = ([i, j]) => i >= 0 && j >= 0 && i < C && j < Lg;
  function ajouter(p) {
    p.id = p.id || `p${++etat.n}`;
    if (p.type === 'inverseur' ? !dansGrille(p.en) || !sortiesInverseur(p).every(dansGrille) : !dansGrille(p.de) || !dansGrille(p.vers)) return null;
    const prises = new Set(aretesDe(p));
    etat.pieces = etat.pieces.filter((q) => !aretesDe(q).some((a) => prises.has(a)));
    etat.pieces.push(p);
    return p;
  }
  function nouvellePiece(type, de, vers) {
    const p = { type, de, vers };
    if (type === 'pile') p.pile = etat.reglages.pile;
    if (type === 'led') p.couleur = etat.reglages.couleur;
    if (type === 'resistance') p.R = etat.reglages.R;
    if (type === 'interrupteur') p.ferme = false;
    if (type === 'photoresistance') p.lumiere = 1;
    if (type === 'potentiometre') p.position = 0.5;
    return p;
  }
  function pieceSur(p, q) { const k = cleArete(p, q); return etat.pieces.find((x) => aretesDe(x).includes(k)); }

  function toucherArete(p, q) {
    const ici = pieceSur(p, q);
    if (etat.outil === 'mesureA') { if (ici) mesurerI(ici.id); return; }
    if (etat.outil === 'mesureV') return;
    if (etat.outil === 'choisir') { if (ici) { if (etat.choix.has(ici.id)) etat.choix.delete(ici.id); else etat.choix.add(ici.id); } else etat.choix.clear(); majChoix(); return; }
    if (etat.outil === 'toucher' || o.fige) { if (ici) toucherPiece(ici.id); return; }
    if (etat.outil === 'enlever') { if (ici) { etat.pieces = etat.pieces.filter((x) => x !== ici); etat.choix.delete(ici.id); calculer(); quand('enleve', ici); } return; }
    if (etat.outil === 'retourner') { if (ici) retourner(ici.id); return; }
    if (etat.outil === 'inverseur') return;
    if (ici && ici.type === etat.outil && ici.type !== 'fil' && ici.type !== 'inverseur') { retourner(ici.id); return; } // re-toucher = retourner
    ajouter(nouvellePiece(etat.outil, p, q));
    calculer();
    quand('pose', { type: etat.outil });
  }
  function toucherPoint(pt) {
    if (etat.outil === 'mesureV') {
      etat.sondes = etat.sondes.length >= 2 ? [cle(pt)] : [...etat.sondes, cle(pt)];
      majMesure(); dessinerSondes();
      return;
    }
    if (etat.outil === 'inverseur') {
      const deja = etat.pieces.find((x) => x.type === 'inverseur' && cle(x.en) === cle(pt));
      if (deja) { deja.axe = deja.axe === 'h' ? 'v' : 'h'; if (!sortiesInverseur(deja).every(dansGrille)) deja.axe = deja.axe === 'h' ? 'v' : 'h'; etat.pieces = etat.pieces.filter((x) => x === deja || !aretesDe(x).some((a) => aretesDe(deja).includes(a))); }
      else if (!ajouter({ type: 'inverseur', en: pt, axe: dansGrille([pt[0] - 1, pt[1]]) && dansGrille([pt[0] + 1, pt[1]]) ? 'h' : 'v', ferme: 'haut' })) return;
      calculer(); quand('pose', { type: 'inverseur' });
      return;
    }
    if (etat.outil === 'toucher' || o.fige) {
      const inv = etat.pieces.find((x) => x.type === 'inverseur' && cle(x.en) === cle(pt));
      if (inv) toucherPiece(inv.id);
    }
  }
  function toucherPiece(id) {
    const p = etat.pieces.find((x) => x.id === id);
    if (!p) return;
    if (p.type === 'interrupteur') p.ferme = !p.ferme;
    else if (p.type === 'poussoir') { p.ferme = true; calculer(); clearTimeout(p.minuteur); p.minuteur = setTimeout(() => { p.ferme = false; calculer(); }, 900); }
    else if (p.type === 'inverseur') p.ferme = p.ferme === 'bas' ? 'haut' : 'bas';
    else if (p.type === 'photoresistance') p.lumiere = p.lumiere > 0.5 ? 0 : 1;
    else if (p.type === 'potentiometre') p.position = Math.round(((p.position ?? 0.5) + 0.25) * 4) % 5 / 4;
    else if (p.grillee) { p.grillee = false; info.textContent = 'Pièce changée : une neuve à la place de la grillée.'; }
    calculer();
    quand('touche', p);
  }
  function retourner(id) {
    const p = etat.pieces.find((x) => x.id === id);
    if (!p || p.type === 'inverseur') return;
    [p.de, p.vers] = [p.vers, p.de];
    calculer(); quand('retourne', p);
  }

  // ---------- le calcul ----------
  function calculer() {
    const { r, grillees } = calculerCircuit(etat.pieces);
    if (grillees.length) { calculer(); quand('grille', grillees); return; }
    etat.resultat = r;
    dessinerPieces();
    majMesure();
    const cc = r.courtCircuit.length > 0 && !etat.secret;
    info.className = `info-bac${cc ? ' alerte' : ''}`;
    if (cc) info.innerHTML = '⚠️ <b>Court-circuit !</b> Le courant fait le tour sans rien traverser : la pile se vide et chauffe. Dans la vraie vie, on débranche tout de suite.';
    else if (!info.textContent.startsWith('Pièce changée')) info.textContent = '';
    quand('change', bilan());
  }
  function bilan() {
    const r = etat.resultat || { I: {}, U: {}, courtCircuit: [] };
    return {
      courtCircuit: r.courtCircuit.length > 0,
      pieces: etat.pieces.map((p) => ({ id: p.id, type: p.type, I: r.I[p.id] || 0, U: r.U[p.id] || 0, grillee: !!p.grillee, ...reaction(p, r.U[p.id] || 0, r.I[p.id] || 0), couleur: p.couleur, ferme: p.ferme })),
    };
  }

  // ---------- le dessin ----------
  function dessinerPieces() {
    couchePieces.replaceChildren();
    const r = etat.resultat;
    S.classList.toggle('deplace-non', !!(etat.decalage && !etat.decalage.ok));
    for (const p of etat.pieces) {
      const U = r.U[p.id] || 0, I = r.I[p.id] || 0, re = etat.secret ? { allume: 0 } : reaction(p, U, I);
      const choisie = etat.choix.has(p.id) ? ' choisie' : '';
      const d = choisie && etat.decalage ? etat.decalage : [0, 0];
      const XYd = (pt) => XY([pt[0] + d[0], pt[1] + d[1]]);
      if (p.type === 'inverseur') { const gi = dessinInverseur(p, XYd); gi.classList.toggle('choisie', !!choisie); couchePieces.append(gi); continue; }
      const [x1, y1] = XYd(p.de), [x2, y2] = XYd(p.vers);
      const angle = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
      const g = svg('g', { transform: `translate(${x1},${y1}) rotate(${angle})`, class: `piece-bac piece-${p.type}${p.type === 'pile' && r.courtCircuit.includes(p.id) ? ' chaude' : ''}${choisie}`, 'data-id': p.id });
      const opts = { L: PAS, allume: re.allume, ferme: p.ferme, couleur: p.couleur, grillee: p.grillee, anneaux: p.type === 'resistance' ? anneaux(p.R) : undefined };
      g.innerHTML = (etat.vue === 'dessin' ? dessin(p.type, opts) : symbole(p.type, opts));
      couchePieces.append(g);
      const etiq = etiquette(p);
      if (etiq) {
        const vertical = Math.abs(x2 - x1) < 1;
        const t = svg('text', { x: (x1 + x2) / 2 + (vertical ? 22 : 0), y: (y1 + y2) / 2 + (vertical ? 4 : 32), class: 'etiquette-bac', 'text-anchor': vertical ? 'start' : 'middle' });
        t.textContent = etiq; couchePieces.append(t);
      }
    }
  }
  function etiquette(p) {
    if (p.type === 'pile') return `${PILES[p.pile || 'aa'].E.toString().replace('.', ',')} V`;
    if (p.type === 'resistance') return ohms(p.R);
    if (p.type === 'photoresistance') return p.lumiere > 0.5 ? '☀️' : '🌑';
    if (p.type === 'potentiometre') return ohms(Math.max(1, (p.position ?? 0.5) * 10000));
    return '';
  }
  function dessinInverseur(p, XYd = XY) {
    const [cx, cy] = XYd(p.en);
    const [h, b] = sortiesInverseur(p).map(XYd);
    const vers = p.ferme === 'bas' ? b : h;
    const g = svg('g', { class: 'piece-bac piece-inverseur', 'data-id': p.id });
    const pt = (x, y, f) => [cx + (x - cx) * f, cy + (y - cy) * f];
    const [hx, hy] = pt(...h, 0.45), [bx, by] = pt(...b, 0.45);
    const [vx, vy] = pt(...vers, 0.45);
    g.innerHTML = `<line x1="${hx}" y1="${hy}" x2="${h[0]}" y2="${h[1]}" class="trait-inv"/><line x1="${bx}" y1="${by}" x2="${b[0]}" y2="${b[1]}" class="trait-inv"/>`
      + `<circle cx="${cx}" cy="${cy}" r="6" class="pivot-inv"/><circle cx="${hx}" cy="${hy}" r="4" class="contact-inv"/><circle cx="${bx}" cy="${by}" r="4" class="contact-inv"/>`
      + `<line x1="${cx}" y1="${cy}" x2="${vx}" y2="${vy}" class="lame-inv"/>`;
    return g;
  }
  function anneaux(R) { // deux chiffres puis le nombre de zéros (code des couleurs)
    const e = Math.floor(Math.log10(R)) - 1;
    const d = Math.round(R / 10 ** e);
    return [Math.floor(d / 10), d % 10, Math.max(0, e)];
  }

  // le courant : des points qui avancent le long de chaque pièce traversée
  // (pendant un déplacement, le courant attend partout : une boucle à moitié déplacée ne s'arrête pas en plein chemin)
  function segments() {
    if (etat.decalage && etat.choix.size) return [];
    return aretesCourant(etat.pieces, etat.resultat.I).map((sg) => ({ ...sg, de: XY(sg.de), vers: XY(sg.vers) }));
  }
  let derniere = performance.now();
  function animer(t) {
    const dt = Math.min(0.1, (t - derniere) / 1000); derniere = t;
    etat.phase += dt;
    coucheCourant.replaceChildren();
    const segs = etat.resultat && !etat.secret ? segments() : [];
    // pour le test des chemins du courant (tests/chemins-courant.cjs) : les morceaux parcourus, en pixels du dessin
    const chemins = JSON.stringify(segs.map((sg) => ({ a: sg.de, b: sg.vers, source: !!sg.source, nom: sg.id })));
    if (coucheCourant.getAttribute('data-chemins') !== chemins) coucheCourant.setAttribute('data-chemins', chemins);
    for (const sg of segs) {
      const v = 14 + 30 * Math.log10(1 + Math.abs(sg.I) / 1e-4); // vitesse d'affichage : plus de courant = plus vite (échelle tassée)
      const sens = Math.sign(sg.I) * (etat.electrons ? -1 : 1);
      const [x1, y1] = sg.de, [x2, y2] = sg.vers;
      const L = Math.hypot(x2 - x1, y2 - y1), n = Math.round(L / 22);
      for (let k = 0; k < n; k++) {
        let f = ((k / n) + sens * etat.phase * v / L) % 1; if (f < 0) f += 1;
        coucheCourant.append(svg('circle', { cx: x1 + (x2 - x1) * f, cy: y1 + (y2 - y1) * f, r: 3.2, class: etat.electrons ? 'grain electron' : 'grain' }));
      }
    }
    etat.anim = requestAnimationFrame(animer);
  }
  etat.anim = requestAnimationFrame(animer);

  // ---------- le multimètre ----------
  function mesurerI(id) { etat.mesure = { type: 'A', id }; etat.sondes = []; dessinerSondes(); majMesure(); }
  function majMesure() {
    if (!mesures) return;
    const r = etat.resultat;
    if (etat.outil === 'mesureV' || (etat.mesure && etat.mesure.type === 'V')) {
      if (etat.sondes.length < 2) { ecran.innerHTML = `<b>— V</b><small>${etat.sondes.length ? 'touche le 2ᵉ point (fil noir)' : 'touche un 1ᵉʳ point (fil rouge)'}</small>`; return; }
      const [a, b] = etat.sondes;
      const U = r && a in r.V && b in r.V ? r.V[a] - r.V[b] : 0;
      etat.mesure = { type: 'V', a, b, U };
      ecran.innerHTML = `<b>${volts(U)}</b><small>entre le point rouge et le point noir</small>`;
      quand('mesure', { type: 'V', U });
    } else if (etat.mesure && etat.mesure.type === 'A') {
      const p = etat.pieces.find((x) => x.id === etat.mesure.id);
      if (!p) { ecran.innerHTML = '<b>— A</b>'; return; }
      const I = Math.abs(r.I[p.id] || 0);
      etat.mesure.I = I;
      ecran.innerHTML = `<b>${amperes(I)}</b><small>dans : ${NOMS[p.type]}</small>`;
      quand('mesure', { type: 'A', I, piece: p.type });
    } else if (etat.outil === 'mesureA') ecran.innerHTML = '<b>— A</b><small>touche une pièce</small>';
    else ecran.innerHTML = '<b>— —</b><small>multimètre : choisis Tension ou Courant</small>';
  }
  function dessinerSondes() {
    coucheSondes.replaceChildren();
    etat.sondes.forEach((k, n) => {
      const [x, y] = XY(k.split(',').map(Number));
      coucheSondes.append(svg('circle', { cx: x, cy: y, r: 9, class: n ? 'sonde noire' : 'sonde rouge' }));
    });
  }

  // ---------- outils, réglages, vue ----------
  function choisirOutil(t) {
    if (t !== 'choisir' && etat.choix.size) { etat.choix.clear(); if (etat.resultat) dessinerPieces(); }
    etat.outil = t;
    if (t !== 'mesureV') { etat.sondes = []; dessinerSondes(); }
    if (t === 'mesureV') etat.mesure = { type: 'V' };
    majBoutons(); majReglage(); majMesure();
    S.classList.toggle('mode-points', t === 'mesureV' || t === 'inverseur' || (t === 'toucher' && etat.pieces.some((p) => p.type === 'inverseur')));
  }
  function majBoutons() {
    for (const [t, b] of Object.entries(boutons)) if (b) b.setAttribute('aria-pressed', String(etat.outil === t));
    bVue.textContent = etat.vue === 'dessin' ? '📐 Voir le schéma' : '🖍️ Voir le dessin';
    bElec.textContent = etat.electrons ? '➡️ Montrer le sens du courant' : '🔵 Montrer les électrons';
  }
  function majReglage() {
    reglage.replaceChildren();
    const choix = (titre, valeurs, cleR, fmt) => {
      const s = el('select', { 'aria-label': titre, onchange: (e) => { etat.reglages[cleR] = cleR === 'R' ? +e.target.value : e.target.value; } },
        ...valeurs.map((v) => el('option', { value: v, selected: String(etat.reglages[cleR]) === String(v) }, fmt(v))));
      reglage.append(el('label', { class: 'rangee' }, titre, s));
    };
    if (etat.outil === 'pile') choix('Quelle pile ?', Object.keys(PILES), 'pile', (k) => PILES[k].nom);
    if (etat.outil === 'led') choix('Couleur :', Object.keys(SEUILS_LED), 'couleur', (k) => k);
    if (etat.outil === 'resistance') choix('Valeur :', VALEURS_R, 'R', ohms);
    if (etat.outil === 'choisir') {
      const n = etat.choix.size;
      reglage.append(el('small', {}, n ? `${n} pièce${n > 1 ? 's' : ''} choisie${n > 1 ? 's' : ''} : fais-les glisser pour les déplacer ensemble.` : 'Touche des pièces, ou glisse sur un endroit vide pour entourer plusieurs pièces.'),
        el('button', { class: 'petit bouton-camera', 'data-choix': 'tout', onclick: () => { etat.choix = new Set(etat.pieces.map((p) => p.id)); majChoix(); } }, '⬚ Tout choisir'),
        n ? el('button', { class: 'petit bouton-camera', 'data-choix': 'rien', onclick: () => { etat.choix.clear(); majChoix(); } }, '✖ Ne rien choisir') : null,
        n ? el('button', { class: 'petit bouton-camera', 'data-choix': 'enlever', onclick: enleverChoix }, `🗑️ Enlever ${n > 1 ? `les ${n}` : 'la pièce'}`) : null);
      return;
    }
    const aides = { toucher: 'Touche un interrupteur pour l\'ouvrir ou le fermer, une pièce grillée pour la changer.', retourner: 'Touche une pile, une LED ou une diode pour la mettre dans l\'autre sens.', enlever: 'Touche une pièce pour l\'enlever.', inverseur: 'Touche un POINT : l\'inverseur se pose dessus (touche encore pour le tourner).', mesureV: 'Touche deux points.', mesureA: 'Touche une pièce.' };
    if (aides[etat.outil]) reglage.append(el('small', {}, aides[etat.outil]));
    else if (!o.fige) reglage.append(el('small', {}, 'Touche un trait entre deux points pour poser la pièce.'));
  }
  function changerVue(v) { etat.vue = v; majBoutons(); dessinerPieces(); quand('vue', v); }

  // ---------- plusieurs pièces à la fois (outil « ⬚ Choisir et déplacer ») ----------
  const pointsDe = (p) => (p.type === 'inverseur' ? [p.en, ...sortiesInverseur(p)] : [p.de, p.vers]);
  const decaler = ([i, j], [di, dj]) => [i + di, j + dj];
  function majChoix() {
    for (const id of [...etat.choix]) if (!etat.pieces.some((p) => p.id === id)) etat.choix.delete(id);
    if (etat.resultat) dessinerPieces();
    majReglage();
  }
  /** Déplace les pièces choisies de (di, dj) cases. Les pièces restées en place qui les touchaient sont rattachées
   *  par des fils neufs (chemin libre le plus court), pour que le circuit reste le même. Renvoie false si impossible. */
  function deplacerChoix(di, dj, essai = false) {
    const choisies = etat.pieces.filter((p) => etat.choix.has(p.id));
    if (!choisies.length || (!di && !dj)) return false;
    const autres = etat.pieces.filter((p) => !etat.choix.has(p.id));
    const bouge = choisies.map((p) => (p.type === 'inverseur' ? { ...p, en: decaler(p.en, [di, dj]) } : { ...p, de: decaler(p.de, [di, dj]), vers: decaler(p.vers, [di, dj]) }));
    if (!bouge.every((p) => pointsDe(p).every(dansGrille))) return false;
    const prises = new Set(autres.flatMap(aretesDe));
    if (bouge.some((p) => aretesDe(p).some((a) => prises.has(a)))) return false;
    // les points d'où partent les pièces choisies et où une pièce restée en place est branchée
    const branches = new Set(autres.flatMap(pointsDe).map(cle));
    const aRattacher = [...new Set(choisies.flatMap(pointsDe).map(cle))].filter((k) => branches.has(k));
    // pièces encore branchées au reste : elles ne doivent pas atterrir sur un autre point branché (ça changerait le circuit) ;
    // pièces libres : les poser contre d'autres pièces, c'est justement les brancher.
    if (aRattacher.length && bouge.some((p) => pointsDe(p).some((q) => branches.has(cle(q))))) return false;
    const pieces = [...autres, ...bouge];
    const neufs = [];
    for (const k of aRattacher) {
      const depart = k.split(',').map(Number), arrivee = decaler(depart, [di, dj]);
      const chemin = cheminLibre(depart, arrivee, [...pieces, ...neufs]);
      if (!chemin) return false;
      for (let n = 0; n < chemin.length - 1; n++) neufs.push({ type: 'fil', de: chemin[n], vers: chemin[n + 1] });
    }
    if (essai) return true;
    for (const p of neufs) p.id = `p${++etat.n}`;
    for (const p of choisies) Object.assign(p, bouge.find((b) => b.id === p.id));
    etat.pieces = [...autres, ...choisies, ...neufs];
    etat.sondes = []; dessinerSondes();
    calculer(); quand('deplace', { n: choisies.length, fils: neufs.length });
    return true;
  }
  /** Le plus court chemin de traits libres entre deux points, sans passer par un point déjà branché (sinon on relierait d'autres pièces). */
  function cheminLibre(a, b, pieces) {
    const occupes = new Set(pieces.flatMap(pointsDe).map(cle)), prises = new Set(pieces.flatMap(aretesDe));
    const venu = new Map([[cle(a), null]]), file = [a];
    while (file.length) {
      const p = file.shift();
      if (cle(p) === cle(b)) { const out = [b]; let k = venu.get(cle(b)); while (k) { out.unshift(k); k = venu.get(cle(k)); } return out; }
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const q = [p[0] + di, p[1] + dj];
        if (!dansGrille(q) || venu.has(cle(q)) || prises.has(cleArete(p, q))) continue;
        if (cle(q) !== cle(b) && occupes.has(cle(q))) continue;
        venu.set(cle(q), p); file.push(q);
      }
    }
    return null;
  }
  function enleverChoix() {
    const n = etat.choix.size;
    etat.pieces = etat.pieces.filter((p) => !etat.choix.has(p.id));
    etat.choix.clear(); calculer(); majReglage(); quand('enleve', { n });
  }
  function choisirDansRectangle([x1, y1], [x2, y2], ajouter) {
    const [a, b] = [Math.min(x1, x2), Math.max(x1, x2)], [c, d] = [Math.min(y1, y2), Math.max(y1, y2)];
    if (!ajouter) etat.choix.clear();
    for (const p of etat.pieces) {
      const pts = p.type === 'inverseur' ? [p.en] : [p.de, p.vers];
      const [x, y] = pts.map(XY).reduce(([sx, sy], [px, py]) => [sx + px / pts.length, sy + py / pts.length], [0, 0]);
      if (x >= a && x <= b && y >= c && y <= d) etat.choix.add(p.id);
    }
    majChoix();
  }

  // ---------- la vue qui bouge et qui zoome (grand plan de travail) : commun/plan-zoom.js ----------
  let cam = null;
  function installerCamera() {
    S.classList.add('grand');
    const coucheRect = svg('g'); S.append(coucheRect);
    const bornes = () => [0, 0, largeur, hauteur];
    const kPour = ([, , w, h]) => Math.max(w / (S.clientWidth || 1), h / (S.clientHeight || 1));
    function contenu() {
      const pts = etat.pieces.flatMap(pointsDe).map(XY);
      if (!pts.length) return null;
      const xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]);
      const x1 = Math.min(...xs) - PAS * 0.7, y1 = Math.min(...ys) - PAS * 0.7;
      return [x1, y1, Math.max(...xs) + PAS * 0.7 - x1, Math.max(...ys) + PAS * 0.7 - y1];
    }
    let rect = null;
    function finRect() { if (rect) { rect.remove(); rect = null; } }
    const pieceSous = (t) => { const k = t && t.dataset && t.dataset.arete; return k ? etat.pieces.find((p) => aretesDe(p).includes(k)) : null; };
    cam = creerCamera(S, {
      bornes,
      kMax: () => kPour(bornes()) * 1.15,
      contenu,
      // au départ : la taille de l'ancien plan (7 × 5 points), ou tout le circuit s'il y en a un
      depart: () => (etat.pieces.length ? contenu() : [0, 0, 2 * MARGE + 6 * PAS, 2 * MARGE + 4 * PAS]),
      pince: () => { if (etat.decalage) { etat.decalage = null; dessinerPieces(); } finRect(); },
      // avec « ⬚ Choisir » : glisser depuis une pièce = déplacer les pièces choisies ; glisser ailleurs = rectangle de choix
      glisser(debut) {
        if (etat.outil !== 'choisir') return null;
        const piece = pieceSous(debut.cible);
        if (piece) {
          if (!etat.choix.has(piece.id)) { etat.choix.clear(); etat.choix.add(piece.id); majReglage(); }
          return {
            bouger(e, [sx, sy]) {
              const di = Math.round((sx - debut.svg0[0]) / PAS), dj = Math.round((sy - debut.svg0[1]) / PAS);
              if (!etat.decalage || etat.decalage[0] !== di || etat.decalage[1] !== dj) {
                etat.decalage = Object.assign([di, dj], { ok: (!di && !dj) || deplacerChoix(di, dj, true) });
                dessinerPieces();
              }
            },
            finir(e, annule) {
              if (!etat.decalage) return;
              const [di, dj] = etat.decalage; const ok = etat.decalage.ok;
              etat.decalage = null;
              if (!annule && ok && (di || dj) && !deplacerChoix(di, dj)) info.textContent = 'Pas de place pour que les fils suivent : essaie un autre endroit.';
              else if (!annule && !ok) info.textContent = 'Il y a déjà une pièce là, ou on sort du plan de travail.';
              dessinerPieces();
            },
          };
        }
        rect = svg('rect', { class: 'rect-choix' }); coucheRect.append(rect);
        let fin = null;
        return {
          bouger(e, [sx, sy]) {
            const [ox, oy] = debut.svg0;
            for (const [k, v] of Object.entries({ x: Math.min(sx, ox), y: Math.min(sy, oy), width: Math.abs(sx - ox), height: Math.abs(sy - oy) })) rect.setAttribute(k, v);
            fin = [sx, sy];
          },
          finir(e, annule) { if (!annule && fin) choisirDansRectangle(debut.svg0, fin, debut.shift); finRect(); },
        };
      },
    });
    camera.append(...cam.boutons({ cible: o.pleinEcran || boite, agrandir: o.agrandir }).childNodes);
  }

  // ---------- départ ----------
  for (const p of o.circuit || []) ajouter({ ...p });
  if (o.fige) etat.outil = 'toucher';
  if (o.grand) installerCamera();
  majBoutons(); majReglage(); calculer();

  return {
    boite, S, etat,
    get pieces() { return etat.pieces; },
    get camera() { return cam; },
    get resultat() { return etat.resultat; },
    bilan,
    charger(circuit) { etat.pieces = []; etat.n = 0; etat.choix.clear(); for (const p of circuit) ajouter({ ...p }); etat.sondes = []; etat.mesure = null; dessinerSondes(); calculer(); },
    /** Le circuit à garder (sans les numéros ni les minuteurs) : se recharge avec charger(), quelle que soit la taille du plan. */
    plan() { return etat.pieces.map(({ id, minuteur, ...p }) => (p.type === 'poussoir' ? { ...p, ferme: false } : p)); },
    choisir(ids) { etat.choix = new Set(ids); majChoix(); }, deplacerChoix, enleverChoix,
    get choix() { return [...etat.choix]; },
    taille: { colonnes: C, lignes: Lg },
    poser(p) { ajouter({ ...p }); calculer(); },
    outil: choisirOutil, vue: changerVue, toucherPiece, retourner, mesurerI,
    mesurerV(a, b) { choisirOutil('mesureV'); etat.sondes = [cle(a), cle(b)]; dessinerSondes(); majMesure(); return etat.mesure.U; },
    reveler() { etat.secret = false; calculer(); },
    electrons(v) { etat.electrons = v; majBoutons(); },
    trouver(type) { return etat.pieces.filter((p) => p.type === type); },
    detruire() { cancelAnimationFrame(etat.anim); for (const p of etat.pieces) clearTimeout(p.minuteur); if (cam) cam.detruire(); boite.remove(); },
  };
}
