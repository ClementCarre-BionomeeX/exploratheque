// SPDX-License-Identifier: LGPL-3.0-or-later
// Le bac à sable des circuits : une grille de points ; on pose les pièces sur les traits entre deux points
// (toucher un outil, puis toucher un trait). Le courant est calculé par solveur.js et dessiné en points qui
// avancent ; un multimètre mesure une tension (entre deux points) ou un courant (dans une pièce).
//
// creerBac(zone, options) → bac
//   options : colonnes, lignes, outils (liste des pièces proposées), vue ('dessin' | 'schema'), circuit (pièces de départ),
//             fige (true : on ne peut que toucher les interrupteurs), quand(evenement, donnees), multimetre (true),
//             electrons (false : points = sens conventionnel ; true : on montre les électrons qui vont dans l'autre sens)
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
  const outils = o.fige ? [] : [...(o.outils || ['fil', 'pile', 'lampe']), 'toucher', 'retourner', 'enlever'];
  const nomOutil = { toucher: '✋ Toucher', retourner: '🔄 Retourner', enlever: '🗑️ Enlever', mesureV: '📏 Tension', mesureA: '🌊 Courant' };
  const palette = el('div', { class: 'palette-bac' }, ...outils.map((t) => (boutons[t] = el('button', { class: 'petit', 'data-outil': t, onclick: () => choisirOutil(t) }, nomOutil[t] || `${ICONES[t] || ''} ${NOMS[t] || t}`))));
  const mesures = o.multimetre === false ? null : el('div', { class: 'rangee' },
    (boutons.mesureV = el('button', { class: 'petit', 'data-outil': 'mesureV', onclick: () => choisirOutil('mesureV') }, nomOutil.mesureV)),
    (boutons.mesureA = el('button', { class: 'petit', 'data-outil': 'mesureA', onclick: () => choisirOutil('mesureA') }, nomOutil.mesureA)), ecran);
  if (o.fige && mesures) boutons.toucher = null;
  const bVue = el('button', { class: 'petit', onclick: () => changerVue(etat.vue === 'dessin' ? 'schema' : 'dessin') });
  const bElec = el('button', { class: 'petit', onclick: () => { etat.electrons = !etat.electrons; majBoutons(); } });
  const bVider = o.fige ? null : el('button', { class: 'petit', onclick: () => { etat.pieces = []; etat.sondes = []; etat.mesure = null; calculer(); } }, '🧹 Tout enlever');
  const barre = o.barre === false ? null : el('div', { class: 'rangee barre-bac' }, bVue, o.electrons === undefined ? null : bElec, bVider);
  const boite = el('div', { class: `boite-bac${o.petit ? ' petit-bac' : ''}` }, o.fige ? null : palette, o.fige ? null : reglage, el('div', { class: 'cadre-bac' }, S), info, mesures, barre);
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
    if (p.type === 'inverseur' && !sortiesInverseur(p).every(dansGrille)) return null;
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
    if (etat.outil === 'toucher' || o.fige) { if (ici) toucherPiece(ici.id); return; }
    if (etat.outil === 'enlever') { if (ici) { etat.pieces = etat.pieces.filter((x) => x !== ici); calculer(); quand('enleve', ici); } return; }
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
    for (const p of etat.pieces) {
      const U = r.U[p.id] || 0, I = r.I[p.id] || 0, re = etat.secret ? { allume: 0 } : reaction(p, U, I);
      if (p.type === 'inverseur') { couchePieces.append(dessinInverseur(p)); continue; }
      const [x1, y1] = XY(p.de), [x2, y2] = XY(p.vers);
      const angle = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
      const g = svg('g', { transform: `translate(${x1},${y1}) rotate(${angle})`, class: `piece-bac piece-${p.type}${p.type === 'pile' && r.courtCircuit.includes(p.id) ? ' chaude' : ''}`, 'data-id': p.id });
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
  function dessinInverseur(p) {
    const [cx, cy] = XY(p.en);
    const [h, b] = sortiesInverseur(p).map(XY);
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
      if (Math.abs(I) < 1e-5) continue;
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
    const aides = { toucher: 'Touche un interrupteur pour l\'ouvrir ou le fermer, une pièce grillée pour la changer.', retourner: 'Touche une pile, une LED ou une diode pour la mettre dans l\'autre sens.', enlever: 'Touche une pièce pour l\'enlever.', inverseur: 'Touche un POINT : l\'inverseur se pose dessus (touche encore pour le tourner).', mesureV: 'Touche deux points.', mesureA: 'Touche une pièce.' };
    if (aides[etat.outil]) reglage.append(el('small', {}, aides[etat.outil]));
    else if (!o.fige) reglage.append(el('small', {}, 'Touche un trait entre deux points pour poser la pièce.'));
  }
  function changerVue(v) { etat.vue = v; majBoutons(); dessinerPieces(); quand('vue', v); }

  // ---------- départ ----------
  for (const p of o.circuit || []) ajouter({ ...p });
  if (o.fige) etat.outil = 'toucher';
  majBoutons(); majReglage(); calculer();

  return {
    boite, S, etat,
    get pieces() { return etat.pieces; },
    get resultat() { return etat.resultat; },
    bilan,
    charger(circuit) { etat.pieces = []; etat.n = 0; for (const p of circuit) ajouter({ ...p }); etat.sondes = []; etat.mesure = null; dessinerSondes(); calculer(); },
    poser(p) { ajouter({ ...p }); calculer(); },
    outil: choisirOutil, vue: changerVue, toucherPiece, retourner, mesurerI,
    mesurerV(a, b) { choisirOutil('mesureV'); etat.sondes = [cle(a), cle(b)]; dessinerSondes(); majMesure(); return etat.mesure.U; },
    reveler() { etat.secret = false; calculer(); },
    electrons(v) { etat.electrons = v; majBoutons(); },
    trouver(type) { return etat.pieces.filter((p) => p.type === type); },
    detruire() { cancelAnimationFrame(etat.anim); for (const p of etat.pieces) clearTimeout(p.minuteur); boite.remove(); },
  };
}
