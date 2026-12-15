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
  function sortiesInverseur(p) {
    const [i, j] = p.en;
    return p.axe === 'v' ? [[i, j - 1], [i, j + 1]] : [[i - 1, j], [i + 1, j]];
  }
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
    const pourSolveur = etat.pieces.map((p) => (p.type === 'inverseur'
      ? { id: p.id, type: 'inverseur', a: cle(p.en), b: cle(sortiesInverseur(p)[0]), c: cle(sortiesInverseur(p)[1]), ferme: p.ferme }
      : versSolveur(p, cle(p.de), cle(p.vers))));
    let r;
    try { r = resoudre(pourSolveur); } catch (e) { r = { V: {}, I: {}, U: {}, passant: {}, courtCircuit: [] }; }
    // une pièce qui grille ne conduit plus : on refait le calcul sans elle
    const grillees = [];
    for (const p of etat.pieces) {
      const re = reaction(p, r.U[p.id] || 0, r.I[p.id] || 0);
      if (re.grille && !p.grillee) { p.grillee = true; grillees.push(p); }
    }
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
  function segments() {
    const r = etat.resultat;
    const out = [];
    for (const p of etat.pieces) {
      const I = r.I[p.id] || 0;
      if (Math.abs(I) < 1e-5 || (etat.decalage && etat.choix.has(p.id))) continue; // pendant un déplacement, le courant attend
      if (p.type === 'inverseur') {
        const s = sortiesInverseur(p)[p.ferme === 'bas' ? 1 : 0];
        out.push({ de: XY(p.en), vers: XY(s), I });
      } else out.push({ de: XY(p.de), vers: XY(p.vers), I: p.type === 'pile' ? -I : I }); // dans la pile, le courant va du − au +
    }
    return out;
  }
  let derniere = performance.now();
  function animer(t) {
    const dt = Math.min(0.1, (t - derniere) / 1000); derniere = t;
    etat.phase += dt;
    coucheCourant.replaceChildren();
    if (etat.resultat && !etat.secret) {
      for (const sg of segments()) {
        const v = 14 + 30 * Math.log10(1 + Math.abs(sg.I) / 1e-4); // vitesse d'affichage : plus de courant = plus vite (échelle tassée)
        const sens = Math.sign(sg.I) * (etat.electrons ? -1 : 1);
        const [x1, y1] = sg.de, [x2, y2] = sg.vers;
        const L = Math.hypot(x2 - x1, y2 - y1), n = Math.round(L / 22);
        for (let k = 0; k < n; k++) {
          let f = ((k / n) + sens * etat.phase * v / L) % 1; if (f < 0) f += 1;
          coucheCourant.append(svg('circle', { cx: x1 + (x2 - x1) * f, cy: y1 + (y2 - y1) * f, r: 3.2, class: etat.electrons ? 'grain electron' : 'grain' }));
        }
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

  // ---------- la vue qui bouge et qui zoome (grand plan de travail) ----------
  const cam = { x: 0, y: 0, k: 1, pret: false };
  let observateur = null, surPleinEcran = null;
  const boutonsCam = {};
  function installerCamera() {
    S.classList.add('grand');
    S.setAttribute('preserveAspectRatio', 'xMinYMin meet');
    const coucheRect = svg('g'); S.append(coucheRect);
    const taille = () => [S.clientWidth || 1, S.clientHeight || 1];
    const kPour = ([, , w, h]) => { const [cw, ch] = taille(); return Math.max(w / cw, h / ch); };
    const kMax = () => kPour([0, 0, largeur, hauteur]) * 1.15, kMin = 0.3;
    const borner = () => {
      const [cw, ch] = taille();
      cam.k = Math.min(kMax(), Math.max(kMin, cam.k));
      const w = cw * cam.k, h = ch * cam.k;
      // le centre de la vue reste sur le plan de travail
      cam.x = Math.min(largeur - w / 2, Math.max(-w / 2, cam.x));
      cam.y = Math.min(hauteur - h / 2, Math.max(-h / 2, cam.y));
      S.setAttribute('viewBox', `${cam.x} ${cam.y} ${w} ${h}`);
    };
    const voir = (r) => {
      const [cw, ch] = taille();
      cam.k = Math.min(kMax(), Math.max(kMin, kPour(r)));
      cam.x = r[0] + r[2] / 2 - cw * cam.k / 2; cam.y = r[1] + r[3] / 2 - ch * cam.k / 2;
      borner();
    };
    const versSvg = (cx, cy) => { const m = S.getScreenCTM(); if (!m) return [0, 0]; const p = new DOMPoint(cx, cy).matrixTransform(m.inverse()); return [p.x, p.y]; };
    function zoomer(f, cx, cy) { // f > 1 : on s'approche ; (cx, cy) : le point de l'écran qui ne bouge pas
      if (cx === undefined) { const r = S.getBoundingClientRect(); cx = r.left + r.width / 2; cy = r.top + r.height / 2; }
      const [sx, sy] = versSvg(cx, cy), k = cam.k;
      cam.k = Math.min(kMax(), Math.max(kMin, k / f));
      cam.x = sx - (sx - cam.x) * cam.k / k; cam.y = sy - (sy - cam.y) * cam.k / k;
      borner();
    }
    function toutVoir() {
      const pts = etat.pieces.flatMap(pointsDe).map(XY);
      if (!pts.length) { voir([0, 0, largeur, hauteur]); return; }
      const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
      const x1 = Math.min(...xs) - PAS * 0.7, y1 = Math.min(...ys) - PAS * 0.7;
      voir([x1, y1, Math.max(...xs) + PAS * 0.7 - x1, Math.max(...ys) + PAS * 0.7 - y1]);
    }
    // au départ : la taille de l'ancien plan (7 × 5 points), ou tout le circuit s'il y en a un
    const depart = () => (etat.pieces.length ? toutVoir() : voir([0, 0, 2 * MARGE + 6 * PAS, 2 * MARGE + 4 * PAS]));
    observateur = new ResizeObserver(() => {
      if (!S.clientWidth) return;
      if (!cam.pret) { cam.pret = true; depart(); return; }
      borner();
    });
    observateur.observe(S);

    // les gestes : un doigt (ou la souris) qui glisse = déplacer la vue ; deux doigts = zoom ; la molette = zoom autour de la flèche.
    // Avec « ⬚ Choisir » : glisser depuis une pièce = déplacer les pièces choisies ; glisser ailleurs = rectangle de choix.
    const doigts = new Map();
    let geste = null, rect = null;
    const SEUIL = 8;
    const pieceSous = (t) => { const k = t && t.dataset && t.dataset.arete; return k ? etat.pieces.find((p) => aretesDe(p).includes(k)) : null; };
    function finRect() { if (rect) { rect.remove(); rect = null; } }
    S.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      doigts.set(e.pointerId, [e.clientX, e.clientY]);
      if (doigts.size === 1) {
        etat.aGlisse = false;
        geste = { type: 'peut-etre', id: e.pointerId, x0: e.clientX, y0: e.clientY, cam0: { ...cam }, svg0: versSvg(e.clientX, e.clientY), piece: pieceSous(e.target), shift: e.shiftKey };
      } else if (doigts.size === 2) {
        const [[ax, ay], [bx, by]] = [...doigts.values()];
        const m = [(ax + bx) / 2, (ay + by) / 2];
        if (etat.decalage) { etat.decalage = null; dessinerPieces(); }
        finRect();
        etat.aGlisse = true;
        geste = { type: 'pince', d0: Math.hypot(bx - ax, by - ay) || 1, m0: m, cam0: { ...cam }, s0: versSvg(...m) };
      }
    });
    S.addEventListener('pointermove', (e) => {
      if (!doigts.has(e.pointerId)) return;
      doigts.set(e.pointerId, [e.clientX, e.clientY]);
      if (!geste) return;
      if (geste.type === 'pince' && doigts.size >= 2) {
        const [[ax, ay], [bx, by]] = [...doigts.values()];
        const m = [(ax + bx) / 2, (ay + by) / 2], d = Math.hypot(bx - ax, by - ay) || 1;
        const { cam0, s0, m0 } = geste;
        cam.k = Math.min(kMax(), Math.max(kMin, cam0.k * geste.d0 / d));
        const px = (s0[0] - cam0.x) / cam0.k + (m[0] - m0[0]), py = (s0[1] - cam0.y) / cam0.k + (m[1] - m0[1]);
        cam.x = s0[0] - px * cam.k; cam.y = s0[1] - py * cam.k;
        borner();
        return;
      }
      if (e.pointerId !== geste.id) return;
      const dx = e.clientX - geste.x0, dy = e.clientY - geste.y0;
      if (geste.type === 'peut-etre') {
        if (Math.hypot(dx, dy) < SEUIL) return;
        etat.aGlisse = true;
        try { S.setPointerCapture(e.pointerId); } catch (x) { /* déjà relâché */ }
        if (etat.outil === 'choisir' && geste.piece) {
          if (!etat.choix.has(geste.piece.id)) { etat.choix.clear(); etat.choix.add(geste.piece.id); majReglage(); }
          geste.type = 'deplace';
        } else if (etat.outil === 'choisir') {
          geste.type = 'rectangle';
          rect = svg('rect', { class: 'rect-choix' }); coucheRect.append(rect);
        } else geste.type = 'vue';
      }
      if (geste.type === 'vue') {
        cam.x = geste.cam0.x - dx * cam.k; cam.y = geste.cam0.y - dy * cam.k; borner();
      } else if (geste.type === 'deplace') {
        const [sx, sy] = versSvg(e.clientX, e.clientY);
        const di = Math.round((sx - geste.svg0[0]) / PAS), dj = Math.round((sy - geste.svg0[1]) / PAS);
        if (!etat.decalage || etat.decalage[0] !== di || etat.decalage[1] !== dj) {
          etat.decalage = Object.assign([di, dj], { ok: (!di && !dj) || deplacerChoix(di, dj, true) });
          dessinerPieces();
        }
      } else if (geste.type === 'rectangle') {
        const [sx, sy] = versSvg(e.clientX, e.clientY), [ox, oy] = geste.svg0;
        for (const [k, v] of Object.entries({ x: Math.min(sx, ox), y: Math.min(sy, oy), width: Math.abs(sx - ox), height: Math.abs(sy - oy) })) rect.setAttribute(k, v);
        geste.svg1 = [sx, sy];
      }
    });
    const fin = (e) => {
      if (!doigts.has(e.pointerId)) return;
      doigts.delete(e.pointerId);
      if (!geste) return;
      if (geste.type === 'pince') { if (!doigts.size) geste = null; return; }
      if (e.pointerId !== geste.id) return;
      const annule = e.type === 'pointercancel';
      if (geste.type === 'deplace' && etat.decalage) {
        const [di, dj] = etat.decalage; const ok = etat.decalage.ok;
        etat.decalage = null;
        if (!annule && ok && (di || dj) && !deplacerChoix(di, dj)) info.textContent = 'Pas de place pour que les fils suivent : essaie un autre endroit.';
        else if (!annule && !ok) info.textContent = 'Il y a déjà une pièce là, ou on sort du plan de travail.';
        dessinerPieces();
      } else if (geste.type === 'rectangle') {
        if (!annule && geste.svg1) choisirDansRectangle(geste.svg0, geste.svg1, geste.shift);
        finRect();
      }
      geste = null;
    };
    S.addEventListener('pointerup', fin);
    S.addEventListener('pointercancel', fin);
    // après un glissé, le « clic » qui suit ne pose pas de pièce
    S.addEventListener('click', (e) => { if (etat.aGlisse) { e.stopPropagation(); e.preventDefault(); etat.aGlisse = false; } }, true);
    S.addEventListener('wheel', (e) => {
      e.preventDefault();
      const d = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
      zoomer(Math.exp(-d * (e.ctrlKey ? 0.01 : 0.0015)), e.clientX, e.clientY);
    }, { passive: false });

    // les boutons de la vue
    const cible = o.pleinEcran || boite;
    const enPleinEcran = () => document.fullscreenElement === cible;
    function pleinEcran() {
      if (enPleinEcran()) { document.exitFullscreen(); return; }
      if (cible.requestFullscreen && document.fullscreenEnabled) cible.requestFullscreen().catch(() => o.agrandir && o.agrandir());
      else if (o.agrandir) o.agrandir();
    }
    const bouton = (nom, texte, aria, faire) => (boutonsCam[nom] = el('button', { class: 'petit bouton-camera', 'data-camera': nom, title: aria, 'aria-label': aria, onclick: faire }, texte));
    camera.append(
      bouton('plus', '＋', 'Zoomer (s\'approcher)', () => zoomer(1.4)),
      bouton('moins', '−', 'Dézoomer (voir plus loin)', () => zoomer(1 / 1.4)),
      bouton('tout', '🔍 Tout voir', 'Voir tout le circuit', toutVoir),
      bouton('plein', '⛶ Plein écran', 'Plein écran', pleinEcran));
    surPleinEcran = () => { boutonsCam.plein.textContent = enPleinEcran() ? '↙ Sortir du plein écran' : '⛶ Plein écran'; cible.classList.toggle('plein-ecran-bac', enPleinEcran()); };
    document.addEventListener('fullscreenchange', surPleinEcran);
    Object.assign(cam, { zoomer, toutVoir, voir, versSvg });
  }

  // ---------- départ ----------
  for (const p of o.circuit || []) ajouter({ ...p });
  if (o.fige) etat.outil = 'toucher';
  if (o.grand) installerCamera();
  majBoutons(); majReglage(); calculer();

  return {
    boite, S, etat,
    get pieces() { return etat.pieces; },
    get resultat() { return etat.resultat; },
    bilan,
    charger(circuit) { etat.pieces = []; etat.n = 0; etat.choix.clear(); for (const p of circuit) ajouter({ ...p }); etat.sondes = []; etat.mesure = null; dessinerSondes(); calculer(); },
    /** Le circuit à garder (sans les numéros ni les minuteurs) : se recharge avec charger(), quelle que soit la taille du plan. */
    plan() { return etat.pieces.map(({ id, minuteur, ...p }) => (p.type === 'poussoir' ? { ...p, ferme: false } : p)); },
    camera: cam,
    choisir(ids) { etat.choix = new Set(ids); majChoix(); }, deplacerChoix, enleverChoix,
    get choix() { return [...etat.choix]; },
    taille: { colonnes: C, lignes: Lg },
    poser(p) { ajouter({ ...p }); calculer(); },
    outil: choisirOutil, vue: changerVue, toucherPiece, retourner, mesurerI,
    mesurerV(a, b) { choisirOutil('mesureV'); etat.sondes = [cle(a), cle(b)]; dessinerSondes(); majMesure(); return etat.mesure.U; },
    reveler() { etat.secret = false; calculer(); },
    electrons(v) { etat.electrons = v; majBoutons(); },
    trouver(type) { return etat.pieces.filter((p) => p.type === type); },
    detruire() { cancelAnimationFrame(etat.anim); for (const p of etat.pieces) clearTimeout(p.minuteur); if (observateur) observateur.disconnect(); if (surPleinEcran) document.removeEventListener('fullscreenchange', surPleinEcran); boite.remove(); },
  };
}
