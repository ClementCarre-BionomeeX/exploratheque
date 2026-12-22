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
//   - glisser le fond : se déplacer ; deux doigts ou la molette : zoomer ; 🔍 Tout voir : tout le montage à l'écran ;
//     ⛶ Plein écran. La vue (déplacer, zoomer, plein écran) vient de commun/plan-zoom.js, comme le labo des circuits.
//
// creerPlan(zone, o) → plan
//   o.schema        le montage de départ (les pièces « fixe: true » ne bougent pas et ne s'enlèvent pas)
//   o.boites        la bibliothèque { NOM: définition }
//   o.reserve       ce qu'on peut poser : ['non', 'et', …, 'interrupteur', 'lampe', 'horloge', 'regrouper4', 'boite:NOM']
//   o.lectureSeule  on regarde (et on bascule les interrupteurs) sans rien changer
//   o.rapide        boîtes rapides (par défaut : oui)
//   o.quand(ev, d)  'change' (le montage a changé), 'valeurs' (les 0/1 ont changé), 'tic', 'ouvrir' (d = pièce)
//   o.hauteur       hauteur CSS du plan (par défaut « min(58vh, 560px) »)
//   o.pleinEcran    élément à mettre en plein écran (sinon la boîte) ; o.agrandir() : repli sans plein écran
//   o.ralenti       (ms) au ralenti : quand on touche un interrupteur ou l'horloge, on montre les temps de porte un par
//                   un (un toutes les o.ralenti ms) au lieu de tout stabiliser d'un coup ; quand(« pas », { k }) à
//                   chacun, quand(« calme », { pas }) à la fin. Sert à voir la retenue voyager dans l'additionneur.
import { el } from '../../../commun/outils.js';
import { creerCamera } from '../../../commun/plan-zoom.js';
import { tiroirTelephone } from '../../../commun/tiroir-telephone.js';
import { compiler, PORTES, copier } from './moteur.js';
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
  interrupteur2: '🔘 Bus de 2', lampe2: '💡 Bus de 2', regrouper2: '⇉ Regrouper 2', separer2: '⇇ Séparer 2',
  interrupteur6: '🔘 Bus de 6', lampe6: '💡 Bus de 6', regrouper6: '⇉ Regrouper 6', separer6: '⇇ Séparer 6',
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
  let sim = null, choix = null, brocheChoisie = null, oscille = null, marche = null;
  let plusieurs = false; // outil « ⬚ Choisir plusieurs » (comme le labo des circuits) : choix = { pieces: Set }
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
  const bPlusieurs = el('button', { class: 'petit', 'data-plusieurs': '1', onclick: () => { plusieurs = !plusieurs; choix = plusieurs ? { pieces: new Set() } : null; dessiner(); if (plusieurs) dire('Touche des pièces, ou glisse sur un endroit vide pour en entourer plusieurs ; puis glisse-les ensemble, ou 🗑️.', ''); } }, '⬚ Choisir plusieurs');
  const bVider = el('button', { class: 'petit', onclick: () => vider() }, '🧹 Tout enlever');
  const outils = el('div', { class: 'rangee outils-logique' }, lecture ? null : bEnlever, bOuvrir, lecture ? null : bPlusieurs, lecture ? null : bVider);
  // l'horloge
  const bTic = el('button', { class: 'petit', onclick: () => tic() }, '⏭️ Un tic');
  const bMarche = el('button', { class: 'petit', onclick: () => basculerMarche() }, '▶ Marche');
  const vitesse = el('input', { type: 'range', min: 1, max: 10, value: 2, 'aria-label': 'vitesse de l\'horloge', oninput: () => { if (marche) { basculerMarche(); basculerMarche(); } majHorloge(); } });
  const lVitesse = el('small');
  const barreHorloge = el('div', { class: 'rangee horloge-logique' }, bTic, bMarche, el('label', { class: 'rangee' }, '🐢', vitesse, '🐇'), lVitesse);
  let cadrePlan = null;
  const boite = el('div', { class: 'boite-logique' }, lecture ? null : reserve, outils, barreHorloge, (cadrePlan = el('div', { class: 'cadre-logique' }, svg)), info);
  zone.append(boite);

  // ---------- la réserve ----------
  /** La réserve : les pièces sur une rangée (qui passe à la ligne), les boîtes sur une rangée qui défile de côté
   *  (au-delà de quelques boîtes, sinon la réserve pousserait le plan hors de l'écran), les plus récentes d'abord */
  function majReserve(liste) {
    const bouton = (cle) => {
      const nom = cle.startsWith('boite:') ? `${(boites[cle.slice(6)] || {}).icone || '📦'} ${cle.slice(6)}` : NOMS_RESERVE[cle] || cle;
      return el('button', { class: `petit${PORTES[cle] ? ' porte-reserve' : ''}`, 'data-reserve': cle, onclick: () => poserNouvelle(cle) }, nom);
    };
    const pieces = (liste || []).filter((c) => !c.startsWith('boite:')), lesBoites = (liste || []).filter((c) => c.startsWith('boite:'));
    const enRangee = lesBoites.length > 6;
    reserve.replaceChildren(...pieces.map(bouton), ...(enRangee ? [] : lesBoites.map(bouton)));
    if (enRangee) reserve.append(el('div', { class: 'rangee-boites', 'aria-label': `tes ${lesBoites.length} boîtes (fais défiler de côté)` }, el('span', { class: 'titre-boites' }, `📦 ${lesBoites.length} boîtes ↔`), ...lesBoites.slice().reverse().map(bouton)));
  }
  majReserve(o.reserve);
  // Sur téléphone (commun/tiroir-telephone.js) : la réserve dans un tiroir « 🧰 Pièces » ; la pièce choisie se pose où l'on touche le plan
  if (!lecture) {
    tiroirTelephone({
      palette: reserve, nom: 'Pièces', plan: svg, compter: () => schema.pieces.length, retenir: true,
      poser: (b, x, y) => (b.dataset.reserve ? !!poserNouvelle(b.dataset.reserve, camera.versSvg(x, y)) : false),
    });
  }

  // ---------- géométrie ----------
  const piece = (id) => schema.pieces.find((p) => p.id === id);
  function brochePos(p, br, sens) {
    const g = gabarit(p, boites);
    const b = (sens === 'e' ? g.entrees : g.sorties).find((x) => x.nom === br);
    if (!b) return null;
    return [p.x + (sens === 'e' ? 0 : g.w), p.y + b.y, b.largeur || 1];
  }
  const largeur = (id, br, sens) => { const p = piece(id); return p ? (brochePos(p, br, sens) || [0, 0, 1])[2] : 1; };

  // ---------- la vue (déplacer, zoomer) : commun/plan-zoom.js ----------
  function cadre() {
    if (!schema.pieces.length) return { x0: 0, y0: 0, x1: 800, y1: 400 };
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const p of schema.pieces) { const g = gabarit(p, boites); x0 = Math.min(x0, p.x - 20); y0 = Math.min(y0, p.y - 26); x1 = Math.max(x1, p.x + g.w + 20); y1 = Math.max(y1, p.y + g.h + 26); }
    return { x0, y0, x1, y1 };
  }
  const contenu = () => { const c = cadre(); return [c.x0 - 20, c.y0 - 20, c.x1 - c.x0 + 40, c.y1 - c.y0 + 40]; };
  const camera = creerCamera(svg, { kMin: 0.3, kMax: () => 4, contenu, glisser: (d) => glisser(d), toucher: (e, d) => toucher(e, d), pince: () => coucheFil.replaceChildren() });
  cadrePlan.classList.add('grand-bac');
  cadrePlan.append(camera.boutons({ cible: o.pleinEcran || boite, agrandir: o.agrandir }));
  const toutVoir = () => camera.toutVoir();
  const zoomer = (f) => camera.zoomer(f);
  /** Le milieu de la vue, en coordonnées du plan */
  function milieu() { const r = svg.getBoundingClientRect(); return camera.versSvg(r.left + r.width / 2, r.top + r.height / 2); }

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
      const gp = S('g', { class: `piece-logique piece-${p.type}${p.fixe ? ' fixe' : ''}${choix && (choix.piece === p.id || (choix.pieces && choix.pieces.has(p.id))) ? ' choisie' : ''}`, 'data-piece': p.id, transform: `translate(${p.x},${p.y})` });
      gp.innerHTML = `<rect class="zone-piece" x="-4" y="-4" width="${g.w + 8}" height="${g.h + 8}" rx="10"/>${corps(p, boites, val)}`;
      for (const [liste, sens] of [[g.entrees, 'e'], [g.sorties, 's']]) {
        for (const b of liste) {
          const x = sens === 'e' ? 0 : g.w;
          const v = sim ? (sens === 'e' ? lireEntree(p.id, b.nom) : sim.lire(p.id, b.nom)) : 0;
          const cle = `${p.id}|${b.nom}|${sens}`;
          const c = S('g', { class: `broche-logique${b.largeur > 1 ? ' bus' : v ? ' un' : ''}${brocheChoisie === cle ? ' choisie' : ''}`, 'data-broche': cle });
          c.append(S('circle', { cx: x, cy: b.y, r: 14, class: 'zone-broche' }), S('circle', { cx: x, cy: b.y, r: b.largeur > 1 ? 7.5 : 6, class: 'rond-broche' }));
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
    const nb = choix && choix.pieces ? [...choix.pieces].filter((id) => !(piece(id) || {}).fixe).length : 0;
    bEnlever.disabled = lecture || !choix || (p && p.fixe) || (choix.pieces && !nb);
    bEnlever.textContent = choix && choix.pieces ? `🗑️ Enlever les ${nb}` : '🗑️ Enlever';
    bPlusieurs.setAttribute('aria-pressed', String(plusieurs));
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
  /** Au ralenti : un temps de porte toutes les o.ralenti ms, jusqu'au calme (au plus 60, sinon on stabilise d'un coup) */
  function ralentir() {
    clearInterval(oscille);
    let k = 0;
    dessiner();
    oscille = setInterval(() => {
      if (!sim) return;
      const c = sim.pas();
      if (c) k++;
      dessiner();
      if (c) { quand('pas', { k }); return; }
      clearInterval(oscille); oscille = null;
      if (k >= 60) { calmer(); return; }
      quand('calme', { pas: k });
      quand('valeurs', { sim });
    }, o.ralenti);
    return { stable: true, pas: 0 };
  }
  /** On stabilise ; si ça oscille, on montre les changements pas à pas (ça clignote) jusqu'au calme */
  function calmer(lent = false) {
    if (lent && o.ralenti) return ralentir();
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
    const [mx, my] = milieu();
    const x0 = caler(mx - w / 2), y0 = caler(my - h / 2);
    const libre = (x, y) => schema.pieces.every((p) => { const g = gabarit(p, boites); return x + w + 24 < p.x || x > p.x + g.w + 24 || y + h + 30 < p.y || y > p.y + g.h + 30; });
    for (let r = 0; r < 30; r++) for (let k = 0; k < Math.max(1, r * 8); k++) {
      const a = (k / Math.max(1, r * 8)) * 2 * Math.PI;
      const x = caler(x0 + Math.cos(a) * r * 40), y = caler(y0 + Math.sin(a) * r * 30);
      if (libre(x, y)) return [x, y];
    }
    return [x0, y0];
  }
  function poserNouvelle(cle, ou = null) {
    if (lecture) return null;
    const p = { id: nouvelId(), ...pieceDe(cle) };
    if (p.type === 'interrupteur' || p.type === 'lampe') p.nom = nomLibre(p.type === 'interrupteur' ? 'ABCDEFGHIJKLMNOP' : 'STUVWXYZ', p.type);
    const g = gabarit(p, boites);
    // (ou : le point du plan touché, sur téléphone ; la pièce y est centrée)
    [p.x, p.y] = ou ? [caler(ou[0] - g.w / 2), caler(ou[1] - g.h / 2)] : placeLibre(g.w, g.h);
    schema.pieces.push(p);
    choix = { piece: p.id };
    recompiler();
    // si le plan est sorti de l'écran (grande réserve au-dessus), on le ramène pour voir la pièce arriver
    const r = svg.getBoundingClientRect();
    if (svg.scrollIntoView && (r.bottom > innerHeight || r.top < 0)) svg.scrollIntoView({ block: 'nearest' });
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
    if (choix.pieces) {
      const ids = new Set([...choix.pieces].filter((id) => !(piece(id) || {}).fixe));
      schema.pieces = schema.pieces.filter((x) => !ids.has(x.id));
      schema.fils = schema.fils.filter((f) => !ids.has(f.de[0]) && !ids.has(f.vers[0]));
      choix = null; recompiler(); quand('enleve', { n: ids.size }); return;
    }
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
      calmer(true);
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
    calmer(true);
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

  // ---------- les gestes (la caméra décide : glissé, toucher, pince) ----------
  /** La broche la plus proche d'un point du plan (les zones de toucher de broches voisines se chevauchent) */
  function brocheProche([x, y], rayon = 16) {
    let mieux = null, dmin = rayon;
    for (const p of schema.pieces) {
      const g = gabarit(p, boites);
      for (const [liste, sens] of [[g.entrees, 'e'], [g.sorties, 's']]) for (const b of liste) {
        const d = Math.hypot(p.x + (sens === 'e' ? 0 : g.w) - x, p.y + b.y - y);
        if (d < dmin) { dmin = d; mieux = `${p.id}|${b.nom}|${sens}`; }
      }
    }
    return mieux;
  }
  function cibleDe(t, pt) {
    const br = t.closest && t.closest('[data-broche]');
    if (br) return { type: 'broche', cle: (pt && brocheProche(pt)) || br.getAttribute('data-broche') };
    const pc = t.closest && t.closest('[data-piece]');
    if (pc) return { type: 'piece', id: pc.getAttribute('data-piece'), el: t };
    const fl = t.closest && t.closest('[data-fil]');
    if (fl) return { type: 'fil', k: +fl.getAttribute('data-fil') };
    return { type: 'fond' };
  }
  /** Un glissé qui part d'une pièce (la déplacer) ou d'une broche (tirer un fil) ; sinon la vue bouge */
  function glisser(debut) {
    if (lecture) return null;
    let c = cibleDe(debut.cible, debut.svg0);
    // au doigt, le navigateur « aimante » le toucher vers une broche voisine : sur une pièce étroite vue de loin
    // (séparer, regrouper), glisser depuis son corps tirerait un fil. Un fil ne part que d'une vraie broche, tout près.
    if (c.type === 'broche' && !brocheProche(debut.svg0, 16)) {
      const pc = debut.cible.closest && debut.cible.closest('[data-piece]');
      if (pc) c = { type: 'piece', id: pc.getAttribute('data-piece'), el: debut.cible };
    }
    if (plusieurs) return glisserPlusieurs(c, debut);
    if (c.type === 'piece') {
      const p = piece(c.id);
      if (!p || p.fixe) return null;
      const dx = debut.svg0[0] - p.x, dy = debut.svg0[1] - p.y;
      return { bouger(e, [mx, my]) { p.x = caler(mx - dx); p.y = caler(my - dy); dessiner(); }, finir() { quand('bouge', p); } };
    }
    if (c.type === 'broche') {
      const [id, br, sens] = c.cle.split('|');
      const pp = brochePos(piece(id), br, sens);
      return {
        bouger(e, [mx, my]) { coucheFil.replaceChildren(S('path', { d: sens === 's' ? cheminFil(pp[0], pp[1], mx, my) : cheminFil(mx, my, pp[0], pp[1]), class: 'fil-en-cours' })); },
        finir(e, annule) {
          coucheFil.replaceChildren();
          if (annule) return;
          const ici = brocheProche(camera.versSvg(e.clientX, e.clientY), 24);
          if (ici && ici !== c.cle) relier(c.cle, ici);
          brocheChoisie = null; dessiner();
        },
      };
    }
    return null;
  }
  /** Avec « ⬚ Choisir plusieurs » : glisser une pièce choisie = déplacer tout le groupe ; glisser le fond = entourer */
  function glisserPlusieurs(c, debut) {
    if (!choix || !choix.pieces) choix = { pieces: new Set() };
    if (c.type === 'piece') {
      if (!choix.pieces.has(c.id)) { choix.pieces = new Set([c.id]); }
      const groupe = [...choix.pieces].map(piece).filter((x) => x && !x.fixe);
      const depart = groupe.map((x) => [x.x, x.y]);
      return {
        bouger(e, [mx, my]) { const dx = caler(mx - debut.svg0[0]), dy = caler(my - debut.svg0[1]); groupe.forEach((x, k) => { x.x = depart[k][0] + dx; x.y = depart[k][1] + dy; }); dessiner(); },
        finir() { quand('bouge', { n: groupe.length }); },
      };
    }
    const rect = S('rect', { class: 'rect-choix' });
    coucheFil.append(rect);
    let fin = null;
    return {
      bouger(e, [mx, my]) { const [ox, oy] = debut.svg0; fin = [mx, my]; for (const [k, v] of Object.entries({ x: Math.min(mx, ox), y: Math.min(my, oy), width: Math.abs(mx - ox), height: Math.abs(my - oy) })) rect.setAttribute(k, v); },
      finir(e, annule) {
        rect.remove();
        if (annule || !fin) return;
        const [x0, x1] = [Math.min(debut.svg0[0], fin[0]), Math.max(debut.svg0[0], fin[0])], [y0, y1] = [Math.min(debut.svg0[1], fin[1]), Math.max(debut.svg0[1], fin[1])];
        if (!debut.shift) choix.pieces = new Set();
        for (const p of schema.pieces) { const g = gabarit(p, boites); const cx = p.x + g.w / 2, cy = p.y + g.h / 2; if (cx >= x0 && cx <= x1 && cy >= y0 && cy <= y1) choix.pieces.add(p.id); }
        dessiner();
      },
    };
  }
  /** Un toucher sans glissé */
  function toucher(e, debut) {
    const c = cibleDe(debut.cible, debut.svg0);
    if (plusieurs && c.type === 'piece') { if (!choix || !choix.pieces) choix = { pieces: new Set() }; if (choix.pieces.has(c.id)) choix.pieces.delete(c.id); else choix.pieces.add(c.id); dessiner(); return; }
    if (c.type === 'broche' && !lecture) {
      if (brocheChoisie && brocheChoisie !== c.cle) { const a = brocheChoisie; brocheChoisie = null; if (!relier(a, c.cle)) dessiner(); }
      else { brocheChoisie = brocheChoisie === c.cle ? null : c.cle; dessiner(); if (brocheChoisie) dire('Broche choisie : touche maintenant l\'autre bout du fil.', ''); }
      return;
    }
    if (c.type === 'piece') { const p = piece(c.id); if (p) toucherPiece(p, c.el); return; }
    if (c.type === 'fil') { choix = { fil: c.k }; brocheChoisie = null; dessiner(); return; }
    choix = null; brocheChoisie = null; dessiner();
  }

  // ---------- départ ----------
  recompiler();

  return {
    boite, svg,
    get schema() { return schema; },
    get sim() { return sim; },
    get camera() { return camera; },
    /** Vrai pendant qu'on montre les temps de porte au ralenti (ou que ça oscille) */
    get enCours() { return !!oscille; },
    poser: poserNouvelle, relier, enlever, tic, toutVoir, zoomer, dire, vider,
    reserve: majReserve,
    /** Remet un montage (ex. le travail gardé) */
    charger(sch) { schema.pieces = copier(sch.pieces); schema.fils = copier(sch.fils); n = schema.pieces.reduce((m, p) => Math.max(m, +(/\d+$/.exec(p.id) || [0])[0]), 0); choix = null; recompiler(); toutVoir(); },
    basculer(id, v) { const p = piece(id); if (!p) return; if (v === undefined) toucherPiece(p); else { p.v = v; sim.regler(id, v); calmer(true); quand('bascule', p); } },
    horloge(v) { const hs = schema.pieces.filter((p) => p.type === 'horloge'); if (hs.length && (hs[0].v || 0) !== v) tic(); },
    choisir(c) { choix = c; dessiner(); },
    /** Restabilise et redessine (après avoir rempli une mémoire par sim.remplirMemoire, par exemple) */
    rafraichir() { calmer(); },
    plusieurs(v = true) { plusieurs = v; choix = v ? { pieces: new Set() } : null; dessiner(); },
    get choix() { return choix && choix.pieces ? [...choix.pieces] : choix; },
    /** Coordonnées écran d'une broche (pour les tests de gestes) */
    ecranBroche(id, br, sens) { const p = piece(id); const pp = brochePos(p, br, sens); const m = svg.getScreenCTM(); const pt = svg.createSVGPoint(); pt.x = pp[0]; pt.y = pp[1]; const q = pt.matrixTransform(m); return [q.x, q.y]; },
    ecranPiece(id) { const p = piece(id); const g = gabarit(p, boites); const m = svg.getScreenCTM(); const pt = svg.createSVGPoint(); pt.x = p.x + g.w / 2; pt.y = p.y + g.h / 2; const q = pt.matrixTransform(m); return [q.x, q.y]; },
    detruire() { clearInterval(oscille); clearInterval(marche); camera.detruire(); boite.remove(); },
  };
}
