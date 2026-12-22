// SPDX-License-Identifier: LGPL-3.0-or-later
// Le « labo » des livres Sentir / Cerveau : un terrain vu de dessus, le robot, un tableau de bord de ses capteurs,
// et des commandes (conduire à la main, lancer un cerveau, recommencer).
//
//   const L = creerLabo(app, { monde, depart, voir, tableau, cerveau, duree, conduite, toucher })
//   L.t (le terrain), L.robot, L.recommencer(), L.lancer(), L.pause(), L.toutDeSuite(), L.conduire(vg, vd)
//   tableau : liste parmi 'choc', 'lumiere', 'ultrason', 'ligne', 'encodeurs', 'distance'
//   toucher : 'lampe' (toucher le terrain y pose la lampe), 'obstacle' (y pose la boîte), 'robot', ou une fonction
import { el, nombre, hasardGraine } from '../../../commun/outils.js';
import * as R from './robot.js';
import { terrain, moteurAnim, jauge, fixe } from './dessin.js';

export function creerLabo(app, { monde: defMonde, depart = { x: 30, y: 40, cap: 0 }, voir = {}, tableau = [], cerveau = null, duree = 30, conduite = false, toucher = null, apres = null, fin = null, arret = null, graine = 1, vitesse = 1 } = {}) {
  const L = { cerveau, duree, vitesse, arret };
  const monde = R.creerMonde(defMonde);
  let manuel = { vg: 0, vd: 0 };
  const bord = el('div', { class: 'tableau-rob' });
  const surToucher = toucher ? (p, phase) => {
    if (typeof toucher === 'function') { toucher(p, phase, L); L.t.dessiner(); majTableau(); return; }
    if (toucher === 'lampe' && monde.lumieres.length) { monde.lumieres[0].x = p[0]; monde.lumieres[0].y = p[1]; }
    if (toucher === 'obstacle' && monde.obstacles.length) { monde.obstacles[0].x = p[0]; monde.obstacles[0].y = p[1]; }
    if (toucher === 'robot' && phase === 'debut') { L.robot.x = p[0]; L.robot.y = p[1]; L.robot.trace = [p.slice()]; }
    L.t.dessiner(); majTableau();
  } : null;
  L.robot = R.creerRobot(depart, graine);
  L.t = terrain({ monde, robot: L.robot, voir, surToucher });
  L.monde = monde;

  // Le tableau de bord lit les capteurs avec son propre hasard : sinon chaque affichage décale le bruit que reçoit le
  // cerveau, et le robot ne fait plus ce que le livre a calculé d'avance (même graine = mêmes mesures).
  const hasardTableau = hasardGraine(graine + 1000);
  function majTableau() {
    const r = L.robot, hasardRobot = r.hasard;
    r.hasard = hasardTableau;
    const c = R.capteurs(r, monde);
    r.hasard = hasardRobot;
    L.derniers = c;
    const cases = [];
    for (const k of tableau) {
      if (k === 'choc') cases.push(el('div', { class: `capteur-rob${c.choc ? ' allume' : ''}` }, '🛡️ pare-chocs', el('b', {}, c.choc ? `touché à ${c.choc}` : 'rien')));
      if (k === 'lumiere') cases.push(jauge('💡 œil gauche', c.lumiere.gauche, 100), jauge('💡 œil droit', c.lumiere.droite, 100));
      if (k === 'ultrason') cases.push(el('div', { class: 'capteur-rob' }, '🦇 ultrason', el('b', {}, c.ultrason.distance === null ? 'pas d\'écho' : `${fixe(c.ultrason.distance, 1)} cm`),
        c.ultrason.temps === null ? null : el('small', {}, `écho revenu en ${fixe(c.ultrason.temps * 1000, 2)} ms`)));
      if (k === 'ligne') cases.push(el('div', { class: 'capteur-rob' }, '⚫ ligne gauche', el('b', {}, c.ligne.gauche)), el('div', { class: 'capteur-rob' }, '⚫ ligne droite', el('b', {}, c.ligne.droite)));
      if (k === 'encodeurs') cases.push(el('div', { class: 'capteur-rob' }, '⚙️ crans roue gauche', el('b', {}, nombre(c.encodeurs.gauche))), el('div', { class: 'capteur-rob' }, '⚙️ crans roue droite', el('b', {}, nombre(c.encodeurs.droite))));
      if (k === 'distance') cases.push(el('div', { class: 'capteur-rob' }, '📏 chemin parcouru (vrai)', el('b', {}, `${fixe((r.distG + r.distD) / 2, 1)} cm`)));
      if (k === 'temps') cases.push(el('div', { class: 'capteur-rob' }, '⏱️ temps', el('b', {}, `${fixe(r.temps, 1)} s`)));
    }
    bord.replaceChildren(...cases);
  }
  L.majTableau = majTableau;
  const cerveauActif = (c, r) => (L.cerveau ? L.cerveau(c, r) : manuel);
  const nouvelleAnim = () => moteurAnim(L.t, cerveauActif, { duree: L.duree, vitesse: L.vitesse, apres: (r) => { majTableau(); if (apres) apres(r, L); }, fin: (r) => { majBoutons(); if (fin) fin(r, L); }, arret: (r) => (L.arret ? L.arret(r, L) : false) });
  L.anim = nouvelleAnim();

  L.recommencer = (nouveauDepart = depart) => {
    L.anim.arreter();
    depart = nouveauDepart;
    L.robot = R.creerRobot(depart, graine); L.t.robot = L.robot;
    manuel = { vg: 0, vd: 0 };
    L.anim = nouvelleAnim();
    L.t.dessiner(); majTableau(); majBoutons();
  };
  L.lancer = () => { if (L.robot.temps >= L.duree - 1e-9) L.recommencer(); L.anim.lancer(); majBoutons(); };
  L.pause = () => { L.anim.arreter(); majBoutons(); };
  L.toutDeSuite = () => { L.anim.toutDeSuite(); majBoutons(); };
  L.conduire = (vg, vd) => { L.cerveau = null; manuel = { vg, vd }; if (!L.anim.marche) { L.duree = Math.max(L.duree, L.robot.temps + 600); L.anim = nouvelleAnim(); L.anim.lancer(); } };

  const btnLancer = el('button', { class: 'vert', onclick: () => (L.anim.marche ? L.pause() : L.lancer()) }, '▶ Lancer');
  const btnZero = el('button', { onclick: () => L.recommencer() }, '⏹ Recommencer');
  function majBoutons() { btnLancer.textContent = L.anim.marche ? '⏸ Pause' : '▶ Lancer'; }
  const V = R.VITESSES.moyen;
  const conduire = conduite ? el('div', { class: 'commandes-rob conduite-rob' }, el('span', { class: 'etiquette' }, 'Conduire :'),
    el('button', { title: 'Avancer', onclick: () => L.conduire(V, V) }, '⬆️'),
    el('button', { title: 'Tourner à gauche sur place', onclick: () => L.conduire(-V / 2, V / 2) }, '↺'),
    el('button', { title: 'Tourner à droite sur place', onclick: () => L.conduire(V / 2, -V / 2) }, '↻'),
    el('button', { title: 'Reculer', onclick: () => L.conduire(-V, -V) }, '⬇️'),
    el('button', { title: 'Arrêter les moteurs', onclick: () => L.conduire(0, 0) }, '⏹️')) : null;
  L.commandes = el('div', { class: 'commandes-rob' }, btnLancer, btnZero);
  L.el = el('div', { class: 'labo-rob' }, L.t.svg, conduire, L.commandes, bord);
  L.btnLancer = btnLancer;
  L.majBoutons = majBoutons;
  majTableau();
  return L;
}
