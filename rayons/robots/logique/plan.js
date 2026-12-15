// SPDX-License-Identifier: LGPL-3.0-or-later
// Le plan de travail du labo de logique : on pose des portes et des boîtes, on tire des fils, on bascule les
// interrupteurs, l'horloge bat ; les fils à 1 sont jaunes, les fils à 0 gris, les bus sont épais avec leur nombre.
//
// GESTES (au doigt comme à la souris) :
//   - toucher un bouton de la réserve : la pièce arrive au milieu de la vue (puis on la glisse où on veut) ;
//   - glisser une pièce : la déplacer ; la toucher : la choisir (🗑️ Enlever, 🔍 Ouvrir) ; toucher un interrupteur : 0 ↔ 1
//     (pour un bus : toucher un chiffre) ;
//   - tirer un fil : glisser d'une broche (rond) à une autre ; ou toucher une broche puis l'autre ;
//   - toucher un fil : le choisir (🗑️ pour l'enlever) ;
//   - glisser le fond : se déplacer ; deux doigts ou la molette : zoomer ; ⊡ Tout voir : tout le montage à l'écran.
// Le déplacement et le zoom sont écrits ici en attendant le plan commun de la branche labo-grand (choix C-L3).
//
// creerPlan(zone, o) → plan
//   o.schema        le montage de départ (les pièces « fixe: true » ne bougent pas et ne s'enlèvent pas)
//   o.boites        la bibliothèque { NOM: définition }
//   o.reserve       ce qu'on peut poser : ['non', 'et', …, 'interrupteur', 'lampe', 'horloge', 'regrouper4', 'boite:NOM']
//   o.lectureSeule  on regarde (et on bascule les interrupteurs) sans rien changer
//   o.rapide        boîtes rapides (par défaut : oui)
//   o.quand(ev, d)  'change' (le montage a changé), 'valeurs' (les 0/1 ont changé), 'tic', 'ouvrir' (d = pièce)
//   o.hauteur       hauteur CSS du plan (par défaut « min(58vh, 560px) »)
import { el } from '../../../commun/outils.js';
import { compiler, broches, PORTES, copier } from './moteur.js';
import { gabarit, corps, COULEURS } from './dessins.js';

const NS = 'http://www.w3.org/2000/svg';
const S = (nom, attrs = {}) => { const n = document.createElementNS(NS, nom); for (const [k, v] of Object.entries(attrs)) if (v !== undefined && v !== null) n.setAttribute(k, v); return n; };
const GRILLE = 10;
const caler = (x) => Math.round(x / GRILLE) * GRILLE;

export const NOMS_RESERVE = {
  non: 'NON', et: 'ET', ou: 'OU', nonet: 'NON-ET', nonou: 'NON-OU', oux: 'OU-X',
  interrupteur: '🔘 Interrupteur', lampe: '💡 Lampe', horloge: '⏱️ Horloge',
  interrupteur4: '🔘 Bus de 4', interrupteur8: '🔘 Bus de 8', lampe4: '💡 Bus de 4', lampe8: '💡 Bus de 8',
  regrouper4: '⇉ Regrouper 4', separer4: '⇇ Séparer 4', regrouper8: '⇉ Regrouper 8', separer8: '⇇ Séparer 8',
};
/** Une entrée de la réserve → une nouvelle pièce */
function pieceDe(cle) {
  if (cle.startsWith('boite:')) return { type: 'boite', boite: cle.slice(6) };
  const m = /^(interrupteur|lampe|regrouper|separer)(\d)$/.exec(cle);
  if (m) return { type: m[1], largeur: +m[2] };
  return { type: cle };
}

export function creerPlan(zone, o = {}) {
  const boites = o.boites || {};
  const schema = o.schema ? copier(o.schema) : { pieces: [], fils: [] };
  const quand = o.quand || (() => {});
  const lecture = !!o.lectureSeule;
  let sim = null, choix = null, filEnCours = null, brocheChoisie = null, oscille = null, marche = null;
  const vue = { cx: 400, cy: 200, z: 1 };
  let n = schema.pieces.reduce((m, p) => Math.max(m, +(/\d+$/.exec(p.id) || [0])[0]), 0);

  // ---------- la boîte du plan ----------
  const svg = S('svg', { class: 'plan-logique', role: 'application', 'aria-label': 'le plan de travail de logique' });
  svg.style.height = o.hauteur || 'min(58vh, 560px)';
  const fond = S('rect', { class: 'fond-logique', x: -1e5, y: -1e5, width: 2e5, height: 2e5 });
  const coucheFils = S('g'), couchePieces = S('g'), coucheFil = S('g');
  svg.append(fond, coucheFils, couchePieces, coucheFil);
  const info = el('div', { class: 'info-logique', 'aria-live': 'polite' });
  const reserve = el('div', { class: 'reserve-logique' });
  const bEnlever = el('button', { class: 'petit', disabled: true, onclick: () => enleverChoix() }, '🗑️ Enlever');
  const bOuvrir = el('button', { class: 'petit', disabled: true, onclick: () => ouvrirChoix() }, '🔍 Ouvrir');
  const bVoir = el('button', { class: 'petit', onclick: () => toutVoir(), title: 'Voir tout le montage' }, '⊡ Tout voir');
  const bPlus = el('button', { class: 'petit', onclick: () => zoomer(1.25), 'aria-label': 'zoomer' }, '➕');
  const bMoins = el('button', { class: 'petit', onclick: () => zoomer(0.8), 'aria-label': 'dézoomer' }, '➖');
  const bVider = el('button', { class: 'petit', onclick: () => vider() }, '🧹 Tout enlever');
  const outils = el('div', { class: 'rangee outils-logique' }, lecture ? null : bEnlever, bOuvrir, bVoir, bPlus, bMoins, lecture ? null : bVider);
  // l'horloge
  const bTic = el('button', { class: 'petit', onclick: () => tic() }, '⏭️ Un tic');
  const bMarche = el('button', { class: 'petit', onclick: () => basculerMarche() }, '▶ Marche');
  const vitesse = el('input', { type: 'range', min: 1, max: 10, value: 2, 'aria-label': 'vitesse de l\'horloge', oninput: () => { if (marche) { basculerMarche(); basculerMarche(); } majHorloge(); } });
  const lVitesse = el('small');
  const barreHorloge = el('div', { class: 'rangee horloge-logique' }, bTic, bMarche, el('label', { class: 'rangee' }, '🐢', vitesse, '🐇'), lVitesse);
  const boite = el('div', { class: 'boite-logique' }, lecture ? null : reserve, outils, barreHorloge, el('div', { class: 'cadre-logique' }, svg), info);
  zone.append(boite);

  // ---------- la réserve ----------
  function majReserve(liste) {
    reserve.replaceChildren(...(liste || []).map((cle) => {
      const nom = cle.startsWith('boite:') ? `${(boites[cle.slice(6)] || {}).icone || '📦'} ${cle.slice(6)}` : NOMS_RESERVE[cle] || cle;
      return el('button', { class: `petit${PORTES[cle] ? ' porte-reserve' : ''}`, 'data-reserve': cle, onclick: () => poserNouvelle(cle) }, nom);
    }));
  }
  majReserve(o.reserve);

  // ---------- géométrie ----------
  const piece = (id) => schema.pieces.find((p) => p.id === id);
  function brochePos(p, br, sens) {
    const g = gabarit(p, boites);
    const b = (sens === 'e' ? g.entrees : g.sorties).find((x) => x.nom === br);
    if (!b) return null;
    return [p.x + (sens === 'e' ? 0 : g.w), p.y + b.y, b.largeur || 1];
  }
  const largeur = (id, br, sens) => { const p = piece(id); return p ? (brochePos(p, br, sens) || [0, 0, 1])[2] : 1; };

  // ---------- la vue (déplacer, zoomer) ----------
  function taille() { const r = svg.getBoundingClientRect(); return [Math.max(50, r.width), Math.max(50, r.height)]; }
  function majVue() {
    const [W, H] = taille();
    svg.setAttribute('viewBox', `${vue.cx - W / 2 / vue.z} ${vue.cy - H / 2 / vue.z} ${W / vue.z} ${H / vue.z}`);
  }
  function versMonde(cx, cy) {
    const r = svg.getBoundingClientRect();
    const [W, H] = taille();
    return [vue.cx + (cx - r.left - W / 2) / vue.z, vue.cy + (cy - r.top - H / 2) / vue.z];
  }
  function zoomer(k, autour) {
    const z = Math.max(0.25, Math.min(3, vue.z * k));
    if (autour) { const [mx, my] = autour; vue.cx = mx - (mx - vue.cx) * (vue.z / z); vue.cy = my - (my - vue.cy) * (vue.z / z); }
    vue.z = z; majVue();
  }
  function cadre() {
    if (!schema.pieces.length) return { x0: 0, y0: 0, x1: 800, y1: 400 };
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const p of schema.pieces) { const g = gabarit(p, boites); x0 = Math.min(x0, p.x - 20); y0 = Math.min(y0, p.y - 26); x1 = Math.max(x1, p.x + g.w + 20); y1 = Math.max(y1, p.y + g.h + 26); }
    return { x0, y0, x1, y1 };
  }
  function toutVoir() {
    const c = cadre(), [W, H] = taille();
    vue.cx = (c.x0 + c.x1) / 2; vue.cy = (c.y0 + c.y1) / 2;
    vue.z = Math.max(0.25, Math.min(1.6, Math.min(W / (c.x1 - c.x0 + 40), H / (c.y1 - c.y0 + 40))));
    majVue();
  }
  const surRedim = () => majVue();
  window.addEventListener('resize', surRedim);
  const obs = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => majVue()) : null;
  if (obs) obs.observe(svg);

  // ---------- le dessin ----------
  function cheminFil(x1, y1, x2, y2) {
    const dx = Math.max(30, Math.abs(x2 - x1) / 2);
    return `M${x1},${y1} C${x1 + dx},${y1} ${x2 - dx},${y2} ${x2},${y2}`;
  }
  function dessiner() {
    const vals = sim ? sim.valeursFils() : [];
    coucheFils.replaceChildren();
    schema.fils.forEach((fl, k) => {
      const a = piece(fl.de[0]), b = piece(fl.vers[0]);
      if (!a || !b) return;
      const pa = brochePos(a, fl.de[1], 's'), pb = brochePos(b, fl.vers[1], 'e');
      if (!pa || !pb) return;
      const d = cheminFil(pa[0], pa[1], pb[0], pb[1]);
      const bus = pa[2] > 1, v = vals[k] || 0;
      const g = S('g', { class: `fil-logique${bus ? ' bus' : v ? ' un' : ' zero'}${choix && choix.fil === k ? ' choisi' : ''}`, 'data-fil': k });
      g.append(S('path', { d, class: 'zone-fil' }), S('path', { d, class: 'trait-fil' }));
      if (bus) {
        const t = S('text', { x: (pa[0] + pb[0]) / 2, y: (pa[1] + pb[1]) / 2 - 8, class: 'valeur-bus', 'text-anchor': 'middle' });
        t.textContent = String(v);
        g.append(t);
      }
      coucheFils.append(g);
    });
    couchePieces.replaceChildren();
    for (const p of schema.pieces) {
      const g = gabarit(p, boites);
      const val = { sortie: sim ? sim.lire(p.id, 'S') : 0, entree: sim && p.type === 'lampe' ? sim.lampe(p.id) : 0 };
      const gp = S('g', { class: `piece-logique piece-${p.type}${p.fixe ? ' fixe' : ''}${choix && choix.piece === p.id ? ' choisie' : ''}`, 'data-piece': p.id, transform: `translate(${p.x},${p.y})` });
      gp.innerHTML = `<rect class="zone-piece" x="-4" y="-4" width="${g.w + 8}" height="${g.h + 8}" rx="10"/>${corps(p, boites, val)}`;
      for (const [liste, sens] of [[g.entrees, 'e'], [g.sorties, 's']]) {
        for (const b of liste) {
          const x = sens === 'e' ? 0 : g.w;
          const v = sim ? (sens === 'e' ? lireEntree(p.id, b.nom) : sim.lire(p.id, b.nom)) : 0;
          const cle = `${p.id}|${b.nom}|${sens}`;
          const c = S('g', { class: `broche-logique${b.largeur > 1 ? ' bus' : v ? ' un' : ''}${brocheChoisie === cle ? ' choisie' : ''}`, 'data-broche': cle });
          c.append(S('circle', { cx: x, cy: b.y, r: 17, class: 'zone-broche' }), S('circle', { cx: x, cy: b.y, r: b.largeur > 1 ? 7.5 : 6, class: 'rond-broche' }));
          gp.append(c);
        }
      }
      couchePieces.append(gp);
    }
    majOutils();
  }
  function lireEntree(id, br) { return sim ? sim.lire(id, br) : 0; }
  function majOutils() {
    const p = choix && choix.piece ? piece(choix.piece) : null;
    bEnlever.disabled = lecture || !choix || (p && p.fixe);
    bOuvrir.disabled = !p || !(p.type === 'boite' || PORTES[p.type]);
    const aHorloge = schema.pieces.some((x) => x.type === 'horloge');
    barreHorloge.classList.toggle('cache', !aHorloge);
    if (!aHorloge && marche) basculerMarche();
  }

  // ---------- le calcul ----------
  function recompiler() {
    sim = compiler(schema, boites, { rapide: o.rapide !== false });
    for (const p of schema.pieces) if (p.type === 'horloge') sim.horloge(p.v || 0);
    calmer();
    quand('change', { schema });
  }
  /** On stabilise ; si ça oscille, on montre les changements pas à pas (ça clignote) jusqu'au calme */
  function calmer() {
    const r = sim.stabiliser();
    clearInterval(oscille); oscille = null;
    if (!r.stable) {
      info.className = 'info-logique alerte';
      info.innerHTML = '⚠️ <b>Ton circuit n\'arrête pas de changer</b> : il oscille (une boucle qui se contredit, comme une porte NON branchée sur elle-même). Regarde les fils clignoter !';
      oscille = setInterval(() => { if (!sim) return; const c = sim.pas(); dessiner(); if (!c) { clearInterval(oscille); oscille = null; info.textContent = ''; info.className = 'info-logique'; } }, 300);
    } else if (info.classList.contains('alerte')) { info.textContent = ''; info.className = 'info-logique'; }
    dessiner();
    quand('valeurs', { sim });
    return r;
  }

  // ---------- les gestes sur le montage ----------
  function nouvelId() { return `p${++n}`; }
  function placeLibre(w, h) {
    // au milieu de la vue, puis en escargot jusqu'à une place libre
    const [W, H] = taille();
    const x0 = caler(vue.cx - w / 2), y0 = caler(vue.cy - h / 2);
    const libre = (x, y) => schema.pieces.every((p) => { const g = gabarit(p, boites); return x + w + 24 < p.x || x > p.x + g.w + 24 || y + h + 30 < p.y || y > p.y + g.h + 30; });
    for (let r = 0; r < 30; r++) for (let k = 0; k < Math.max(1, r * 8); k++) {
      const a = (k / Math.max(1, r * 8)) * 2 * Math.PI;
      const x = caler(x0 + Math.cos(a) * r * 40), y = caler(y0 + Math.sin(a) * r * 30);
      if (libre(x, y)) return [x, y];
    }
    void W; void H;
    return [x0, y0];
  }
  function poserNouvelle(cle) {
    if (lecture) return null;
    const p = { id: nouvelId(), ...pieceDe(cle) };
    if (p.type === 'interrupteur' || p.type === 'lampe') p.nom = nomLibre(p.type === 'interrupteur' ? 'ABCDEFGHIJKLMNOP' : 'STUVWXYZ', p.type);
    const g = gabarit(p, boites);
    [p.x, p.y] = placeLibre(g.w, g.h);
    schema.pieces.push(p);
    choix = { piece: p.id };
    recompiler();
    quand('pose', p);
    return p;
  }
  function nomLibre(lettres, type) {
    const pris = new Set(schema.pieces.filter((p) => p.type === type).map((p) => p.nom));
    for (const l of lettres) if (!pris.has(l)) return l;
    let k = 1; while (pris.has(`${lettres[0]}${k}`)) k++; return `${lettres[0]}${k}`;
  }
  function relier(a, b) {
    // a et b : « id|broche|e » ou « id|broche|s » ; on accepte les deux sens
    let [ida, bra, sa] = a.split('|'), [idb, brb, sb] = b.split('|');
    if (sa === sb) { dire(sa === 'e' ? 'Un fil va d\'une SORTIE (à droite d\'une pièce) vers une ENTRÉE (à gauche). Là, ce sont deux entrées.' : 'Deux sorties ne se branchent pas ensemble : qui croire si l\'une dit 1 et l\'autre 0 ? Relie une sortie à une entrée.'); return false; }
    if (sa === 'e') [ida, bra, sa, idb, brb, sb] = [idb, brb, sb, ida, bra, sa];
    const la = largeur(ida, bra, 's'), lb = largeur(idb, brb, 'e');
    if (la !== lb) { dire(`Ce fil porte ${la === 1 ? 'un seul fil' : `un bus de ${la} fils`}, mais l'entrée attend ${lb === 1 ? 'un seul fil' : `un bus de ${lb} fils`}. Il faut la même largeur des deux côtés (les pièces « regrouper » et « séparer » font passer de l'un à l'autre).`); return false; }
    schema.fils = schema.fils.filter((f) => !(f.vers[0] === idb && f.vers[1] === brb));
    schema.fils.push({ de: [ida, bra], vers: [idb, brb] });
    recompiler();
    quand('relie', { de: [ida, bra], vers: [idb, brb] });
    return true;
  }
  function dire(html, ton = 'attention') { info.className = `info-logique ${ton}`; info.innerHTML = html; clearTimeout(info.minuteur); info.minuteur = setTimeout(() => { if (!info.classList.contains('alerte')) { info.textContent = ''; info.className = 'info-logique'; } }, 6000); }
  function enlever(id) {
    const p = piece(id);
    if (!p || p.fixe || lecture) return;
    schema.pieces = schema.pieces.filter((x) => x !== p);
    schema.fils = schema.fils.filter((f) => f.de[0] !== id && f.vers[0] !== id);
    choix = null; recompiler(); quand('enleve', p);
  }
  function enleverChoix() {
    if (!choix) return;
    if (choix.fil !== undefined) { schema.fils.splice(choix.fil, 1); choix = null; recompiler(); quand('enleve', { fil: true }); } else enlever(choix.piece);
  }
  function ouvrirChoix() { const p = choix && piece(choix.piece); if (p) quand('ouvrir', p); }
  function vider() { schema.pieces = schema.pieces.filter((p) => p.fixe); schema.fils = []; choix = null; recompiler(); }
  function toucherPiece(p, cible) {
    if (p.type === 'interrupteur') {
      const L = Math.max(1, p.largeur || 1);
      const bitEl = cible && cible.closest && cible.closest('[data-bit]');
      if (L === 1) p.v = p.v ? 0 : 1;
      else if (bitEl) p.v = (p.v || 0) ^ (1 << Number(bitEl.getAttribute('data-bit')));
      else p.v = ((p.v || 0) + 1) % (1 << L);
      sim.regler(p.id, p.v);
      calmer();
      quand('bascule', p);
      return;
    }
    if (p.type === 'horloge') { tic(); return; }
    choix = { piece: p.id }; dessiner();
    quand('choisit', p);
  }

  // ---------- l'horloge ----------
  function tic() {
    const hs = schema.pieces.filter((p) => p.type === 'horloge');
    if (!hs.length) return;
    const v = hs[0].v ? 0 : 1;
    for (const h of hs) h.v = v;
    sim.horloge(v);
    calmer();
    quand('tic', { H: v });
  }
  function majHorloge() {
    const k = +vitesse.value;
    lVitesse.textContent = `${k} changement${k > 1 ? 's' : ''} par seconde`;
    bMarche.textContent = marche ? '⏸ Pause' : '▶ Marche';
  }
  function basculerMarche() {
    if (marche) { clearInterval(marche); marche = null; } else marche = setInterval(tic, 1000 / +vitesse.value);
    majHorloge();
  }
  majHorloge();

  // ---------- les pointeurs ----------
  const doigts = new Map();
  let geste = null;
  function cibleDe(e) {
    const t = e.target;
    const br = t.closest && t.closest('[data-broche]');
    if (br) return { type: 'broche', cle: br.getAttribute('data-broche') };
    const pc = t.closest && t.closest('[data-piece]');
    if (pc) return { type: 'piece', id: pc.getAttribute('data-piece'), el: t };
    const fl = t.closest && t.closest('[data-fil]');
    if (fl) return { type: 'fil', k: +fl.getAttribute('data-fil') };
    return { type: 'fond' };
  }
  svg.addEventListener('pointerdown', (e) => {
    doigts.set(e.pointerId, [e.clientX, e.clientY]);
    try { svg.setPointerCapture(e.pointerId); } catch { /* */ }
    if (doigts.size === 2) { // deux doigts : zoom
      const [[x1, y1], [x2, y2]] = [...doigts.values()];
      geste = { type: 'pince', d: Math.hypot(x2 - x1, y2 - y1), z: vue.z, centre: versMonde((x1 + x2) / 2, (y1 + y2) / 2) };
      coucheFil.replaceChildren();
      return;
    }
    const c = cibleDe(e);
    const [mx, my] = versMonde(e.clientX, e.clientY);
    geste = { ...c, x0: e.clientX, y0: e.clientY, bouge: false, mx, my, cx: vue.cx, cy: vue.cy };
    if (c.type === 'piece') { const p = piece(c.id); geste.dx = mx - p.x; geste.dy = my - p.y; }
    e.preventDefault();
  });
  svg.addEventListener('pointermove', (e) => {
    if (!doigts.has(e.pointerId)) return;
    doigts.set(e.pointerId, [e.clientX, e.clientY]);
    if (!geste) return;
    if (geste.type === 'pince' && doigts.size >= 2) {
      const [[x1, y1], [x2, y2]] = [...doigts.values()];
      const d = Math.hypot(x2 - x1, y2 - y1);
      vue.z = Math.max(0.25, Math.min(3, geste.z * d / geste.d));
      const [W, H] = taille(), r = svg.getBoundingClientRect();
      const mxC = (x1 + x2) / 2 - r.left - W / 2, myC = (y1 + y2) / 2 - r.top - H / 2;
      vue.cx = geste.centre[0] - mxC / vue.z; vue.cy = geste.centre[1] - myC / vue.z;
      majVue();
      return;
    }
    const dist = Math.hypot(e.clientX - geste.x0, e.clientY - geste.y0);
    if (!geste.bouge && dist < 7) return;
    geste.bouge = true;
    const [mx, my] = versMonde(e.clientX, e.clientY);
    if (geste.type === 'piece' && !lecture) {
      const p = piece(geste.id);
      if (p && !p.fixe) { p.x = caler(mx - geste.dx); p.y = caler(my - geste.dy); dessiner(); }
    } else if (geste.type === 'broche' && !lecture) {
      const [id, br, sens] = geste.cle.split('|');
      const pp = brochePos(piece(id), br, sens);
      coucheFil.replaceChildren(S('path', { d: sens === 's' ? cheminFil(pp[0], pp[1], mx, my) : cheminFil(mx, my, pp[0], pp[1]), class: 'fil-en-cours' }));
    } else if (geste.type === 'fond' || (geste.type === 'piece' && lecture) || geste.type === 'fil') {
      vue.cx = geste.cx - (e.clientX - geste.x0) / vue.z; vue.cy = geste.cy - (e.clientY - geste.y0) / vue.z; majVue();
    }
  });
  function fin(e) {
    if (!doigts.has(e.pointerId)) return;
    doigts.delete(e.pointerId);
    const g = geste;
    if (!g) return;
    if (g.type === 'pince') { if (!doigts.size) geste = null; return; }
    geste = null;
    coucheFil.replaceChildren();
    if (e.type === 'pointercancel') return;
    if (g.type === 'broche' && !lecture) {
      if (g.bouge) {
        const sous = document.elementFromPoint(e.clientX, e.clientY);
        const br = sous && sous.closest && sous.closest('[data-broche]');
        if (br && br.getAttribute('data-broche') !== g.cle) relier(g.cle, br.getAttribute('data-broche'));
        brocheChoisie = null; dessiner();
      } else if (brocheChoisie && brocheChoisie !== g.cle) { const a = brocheChoisie; brocheChoisie = null; if (!relier(a, g.cle)) dessiner(); }
      else { brocheChoisie = brocheChoisie === g.cle ? null : g.cle; dessiner(); if (brocheChoisie) dire('Broche choisie : touche maintenant l\'autre bout du fil.', ''); }
      return;
    }
    if (g.bouge) { if (g.type === 'piece') quand('bouge', piece(g.id)); return; }
    if (g.type === 'piece') { const p = piece(g.id); if (p) toucherPiece(p, g.el); return; }
    if (g.type === 'fil') { choix = { fil: g.k }; brocheChoisie = null; dessiner(); return; }
    choix = null; brocheChoisie = null; dessiner();
  }
  svg.addEventListener('pointerup', fin);
  svg.addEventListener('pointercancel', fin);
  svg.addEventListener('wheel', (e) => { e.preventDefault(); zoomer(e.deltaY < 0 ? 1.12 : 1 / 1.12, versMonde(e.clientX, e.clientY)); }, { passive: false });

  // ---------- départ ----------
  recompiler();
  requestAnimationFrame(() => toutVoir());
  toutVoir();

  return {
    boite, svg,
    get schema() { return schema; },
    get sim() { return sim; },
    get vue() { return vue; },
    poser: poserNouvelle, relier, enlever, tic, toutVoir, zoomer, dire, vider,
    reserve: majReserve,
    /** Remet un montage (ex. le travail gardé) */
    charger(sch) { schema.pieces = copier(sch.pieces); schema.fils = copier(sch.fils); n = schema.pieces.reduce((m, p) => Math.max(m, +(/\d+$/.exec(p.id) || [0])[0]), 0); choix = null; recompiler(); toutVoir(); },
    basculer(id, v) { const p = piece(id); if (!p) return; if (v === undefined) toucherPiece(p); else { p.v = v; sim.regler(id, v); calmer(); quand('bascule', p); } },
    horloge(v) { const hs = schema.pieces.filter((p) => p.type === 'horloge'); if (hs.length && (hs[0].v || 0) !== v) tic(); },
    choisir(c) { choix = c; dessiner(); },
    /** Coordonnées écran d'une broche (pour les tests de gestes) */
    ecranBroche(id, br, sens) { const p = piece(id); const pp = brochePos(p, br, sens); const m = svg.getScreenCTM(); const pt = svg.createSVGPoint(); pt.x = pp[0]; pt.y = pp[1]; const q = pt.matrixTransform(m); return [q.x, q.y]; },
    ecranPiece(id) { const p = piece(id); const g = gabarit(p, boites); const m = svg.getScreenCTM(); const pt = svg.createSVGPoint(); pt.x = p.x + g.w / 2; pt.y = p.y + g.h / 2; const q = pt.matrixTransform(m); return [q.x, q.y]; },
    detruire() { clearInterval(oscille); clearInterval(marche); window.removeEventListener('resize', surRedim); if (obs) obs.disconnect(); boite.remove(); },
  };
}
