// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « Les muscles des robots » : les actionneurs. Le servomoteur (boucle fermée, impulsions de 1 à 2 ms toutes les 20 ms),
// le moteur pas à pas (200 pas de 1,8°), les vérins (air, huile), le haut-parleur, les muscles artificiels, et un quiz.
import { el, nombre, melanger } from '../../../commun/outils.js';
import { appli, figure, schema, securite, grands, graphe, s, mot, fixe, avantDeVoir } from '../moteurs/dessins.js';
import { F, V, src } from '../moteurs/faits.js';
import * as C from '../moteurs/calculs.js';
import { PANNEAUX_ROBOTS, GALERIE_CPU } from '../logique/telephone-cpu.js';

const ACTIONNEUR = mot('actionneur', 'Tout ce qui fait bouger quelque chose dans une machine : moteur, vérin, électroaimant… C\'est le muscle du robot.');
const BOUCLE = mot('boucle fermée', 'La machine vérifie elle-même le résultat (avec un capteur) et corrige jusqu\'à ce que ce soit bon. Comme toi quand tu remplis un verre en regardant le niveau.');
const IMPULSION = mot('impulsion', 'Un petit moment où le signal est allumé, puis il s\'éteint.');
const MS = mot('ms', 'Milliseconde : un millième de seconde. 1 000 ms = 1 seconde.');
const VERIN = mot('vérin', 'Un tube avec un piston dedans. Quand on pousse de l\'air ou de l\'huile dans le tube, le piston sort et pousse.');
const COURSE = 90; // degrés : le servo de 90° de la source (beaucoup de servos vont jusqu'à 180°)

// ====================================================================
//  Page 1 : la famille des muscles
// ====================================================================
const FAMILLE = [
  ['⚙️', 'Le moteur', 'Tourne sans fin, vite. Pour les roues, les hélices.'],
  ['🎯', 'Le servomoteur', 'Tourne jusqu\'à un angle précis, et y reste. Pour les bras, les directions.'],
  ['🪜', 'Le pas à pas', 'Tourne par petits crans, exactement comptés. Pour les imprimantes 3D.'],
  ['💉', 'Le vérin', 'Pousse tout droit, avec de l\'air ou de l\'huile. Pour les pelleteuses.'],
  ['🔊', 'Le haut-parleur', 'Vibre très vite : il fait bouger l\'air, et ça fait du son.'],
  ['🧲', 'L\'électroaimant', 'Attrape et lâche le fer. Pour les serrures, les grues.'],
];
function famille(app) {
  app.vider(); app.titre('La famille des muscles');
  app.corps.append(el('div', { class: 'cartes-rob' }, ...FAMILLE.map(([i, t, d]) => el('div', { class: 'carte-rob' }, el('div', { class: 'icone-rob' }, i), el('b', {}, t), el('p', {}, d)))));
}

// ====================================================================
//  Le servo : un bras, sa cible, et son capteur
// ====================================================================
function brasServo(W = 300, H = 210) {
  const S = schema(s('svg', { class: 'dessin-rob servo-dessin', viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'un servomoteur vu de face avec son bras' }), W, H);
  const cx = W / 2, cy = H - 50;
  // le cadran de 0° à 90° (à gauche → en haut)
  for (let a = 0; a <= COURSE; a += 15) {
    const r = (Math.PI * (180 - a)) / 180;
    S.append(s('line', { x1: cx + 92 * Math.cos(r), y1: cy - 92 * Math.sin(r), x2: cx + 102 * Math.cos(r), y2: cy - 102 * Math.sin(r), stroke: '#999', 'stroke-width': 2 }));
    if (a % 45 === 0) S.append(s('text', { x: cx + 118 * Math.cos(r), y: cy - 118 * Math.sin(r) + 4, 'text-anchor': 'middle', class: 'etiq-rob petit', texte: `${a}°` }));
  }
  S.append(s('rect', { x: cx - 60, y: cy - 10, width: 120, height: 60, rx: 6, fill: '#2b2b2b' }), s('text', { x: cx, y: cy + 34, 'text-anchor': 'middle', fill: '#fff', 'font-size': 12, 'font-weight': 800, texte: 'servo' }));
  const cible = s('line', { x1: cx, y1: cy, x2: cx - 90, y2: cy, stroke: 'var(--bon)', 'stroke-width': 3, 'stroke-dasharray': '6 4' });
  const bras = s('g', {}, s('rect', { x: -8, y: -8, width: 86, height: 16, rx: 8, fill: '#f2f2f2', stroke: '#555', 'stroke-width': 2 }), s('circle', { r: 10, fill: '#ddd', stroke: '#555', 'stroke-width': 2 }));
  S.append(cible, bras);
  return {
    svg: S,
    poser(angle, angleCible) {
      bras.setAttribute('transform', `translate(${cx} ${cy}) rotate(${-(180 - angle)})`);
      const r = (Math.PI * (180 - angleCible)) / 180;
      cible.setAttribute('x2', cx + 90 * Math.cos(r)); cible.setAttribute('y2', cy - 90 * Math.sin(r));
    },
  };
}
function servoBoucle(app, livre) {
  app.vider(); app.titre('Dans le servo : une boucle fermée');
  const B = brasServo();
  const etat = { angle: 10, cible: 60 };
  const info = el('div', { 'aria-live': 'polite' });
  const tic = () => {
    const ecart = etat.cible - etat.angle;
    etat.angle += Math.sign(ecart) * Math.min(Math.abs(ecart), 1.2); // le moteur tourne vers la cible, puis s'arrête
    B.poser(etat.angle, etat.cible);
    info.replaceChildren(grands([['on veut', `${nombre(etat.cible, 0)}°`], ['le capteur mesure', `${nombre(etat.angle, 0)}°`], ['donc le moteur', Math.abs(ecart) < 0.5 ? '⏹ s\'arrête' : ecart > 0 ? '↺ tourne vers le haut' : '↻ tourne vers le bas']]));
    if (Math.abs(ecart) < 0.5 && !etat.signale) { etat.signale = true; livre.signaler('arrive'); }
    app.anim = requestAnimationFrame(tic);
  };
  const r = el('input', { type: 'range', min: 0, max: COURSE, step: 5, value: etat.cible, 'aria-label': 'angle voulu', oninput: (e) => { etat.cible = +e.target.value; etat.signale = false; } });
  const pousser = () => { etat.angle = Math.max(0, etat.angle - 35); etat.signale = false; livre.signaler('pousse'); };
  const boutonPousser = el('button', { onclick: pousser }, '👉 Pousser le bras avec le doigt');
  app.corps.append(B.svg, info, el('label', { class: 'curseur-rob' }, 'Angle voulu :', r, ''), el('div', { class: 'rangee' }, boutonPousser),
    figure('servo', 'Deux servomoteurs de modélisme : trois fils, un bras blanc sur le dessus.'));
  app.servo = { pousser, viser(a) { etat.cible = a; r.value = a; etat.signale = false; }, bouton: boutonPousser };
  tic();
}

// ====================================================================
//  Le signal du servo : la largeur de l'impulsion
// ====================================================================
function servoSignal(app, livre) {
  app.vider(); app.titre('Le signal du servo');
  const B = brasServo(260, 190);
  const etat = { imp: V.servoMilieu, angle: C.angleServo(V.servoMilieu, COURSE), defi: livre.lire('defiServo', null) };
  const T = V.servoPeriode;
  const G = graphe({ largeur: 560, hauteur: 220, x: { min: 0, max: 3 * T, titre: 'temps (millisecondes)', format: (v) => nombre(v, 0) }, y: { min: 0, max: 6, titre: 'tension (V)', format: (v) => nombre(v, 0) },
    aide: [`De gauche à droite, le temps : ${3 * T} millisecondes en tout (trois fois ${T} ms).`, 'En hauteur, la tension sur le fil de commande : en haut c\'est allumé, en bas éteint.', `Toutes les ${T} ms arrive une impulsion (un créneau). Sa largeur dit l'angle au servo.`, 'Touche un créneau pour lire sa largeur.'] });
  const sortie = el('div');
  function dessiner() {
    G.effacer();
    let d = `M${G.X(0)},${G.Y(0)}`;
    for (let k = 0; k < 3; k++) { const t0 = k * T; d += ` L${G.X(t0)},${G.Y(5)} L${G.X(t0 + etat.imp)},${G.Y(5)} L${G.X(t0 + etat.imp)},${G.Y(0)} L${G.X(t0 + T)},${G.Y(0)}`; }
    G.couche.append(s('path', { d, class: 'creneaux-rob' }));
    for (let k = 0; k < 3; k++) G.couche.append(s('rect', { x: G.X(k * T) - 6, y: G.Y(5.8), width: G.X(etat.imp) - G.X(0) + 12, height: G.Y(0) - G.Y(5.8), class: 'zone-toucher-rob', onclick: () => G.lire(`Ce créneau dure <b>${fixe(etat.imp, 1)} ms</b>, puis rien jusqu'à ${T} ms. Le servo comprend : <b>${nombre(C.angleServo(etat.imp, COURSE), 0)}°</b>.`) }));
    const a = C.angleServo(etat.imp, COURSE);
    sortie.replaceChildren(grands([['impulsion', `${fixe(etat.imp, 1)} ms`], ['toutes les', `${T} ms`], ['angle demandé', `${nombre(a, 0)}°`]]));
    livre.signaler('impulsion', { imp: etat.imp, angle: a });
  }
  const tic = () => { const c = C.angleServo(etat.imp, COURSE); etat.angle += (c - etat.angle) * 0.15; B.poser(etat.angle, c); app.anim = requestAnimationFrame(tic); };
  const r = el('input', { type: 'range', min: V.servoMin, max: V.servoMax, step: 0.1, value: etat.imp, 'aria-label': 'largeur de l\'impulsion en millisecondes', oninput: (e) => { etat.imp = +e.target.value; dessiner(); } });
  // Le défi, hypothèse d'abord : l'enfant calcule l'impulsion (une seule réponse), puis le servo montre où va SON bras.
  const DEFIS = [45, 90, 0, 27];
  let kDefi = livre.lire('kDefiServo', 0) % DEFIS.length;
  const manche = (k) => ({ question: `🎯 Défi : quelle impulsion pour mettre le bras à <b>${DEFIS[k]}°</b> ?`, reponse: C.impulsionPour(DEFIS[k], COURSE) });
  app.corps.append(B.svg, sortie, el('label', { class: 'curseur-rob' }, 'Impulsion :', r, ''), G.boite);
  app.signalServo = { regler(x) { etat.imp = x; r.value = x; dessiner(); }, cible: () => DEFIS[kDefi] };
  dessiner(); tic();
  const h = avantDeVoir(livre, {
    id: 'servo', memoire: false, rejouer: 'Défi suivant ▶', ...manche(kDefi),
    rappel: [`${fixe(V.servoMin, 1)} ms → 0°, ${fixe(V.servoMax, 1)} ms → ${COURSE}°, et ${fixe(V.servoMilieu, 1)} ms pour le milieu.`, 'Entre les deux, l\'angle grandit régulièrement avec la largeur de l\'impulsion.'],
    nombre: { min: V.servoMin, max: V.servoMax, pas: 0.1, depart: 1.7, unite: 'ms', format: (x) => fixe(x, 1) }, tolerance: 0.05,
    pourquoi: [
      { v: 'regle', t: `Je place l'angle entre 0° et ${COURSE}°, comme sur une règle`, juste: true },
      { v: 'milieu', t: 'Je pars du milieu et j\'ajoute ou j\'enlève un peu' },
    ],
    reveler: (v) => app.signalServo.regler(v),
    comparer: (v, vrai, { defaut }) => `${defaut} Avec ${fixe(v, 1)} ms, le bras va à <b>${nombre(C.angleServo(v, COURSE), 0)}°</b> (on voulait ${DEFIS[kDefi]}°).`,
    apres: (b) => { if (b.proche) livre.reussir(`servo-${DEFIS[kDefi]}`); livre.signaler('defiServo'); },
    recommencer: () => { kDefi = (kDefi + 1) % DEFIS.length; livre.garder('kDefiServo', kDefi); Object.assign(h.options, manche(kDefi)); h.bloquer(); },
  }, { bloques: [r] });
}

// ====================================================================
//  Le moteur pas à pas
// ====================================================================
function pasAPas(app, livre) {
  app.vider(); app.titre('Le moteur pas à pas');
  const W = 320, H = 320, cx = W / 2, cy = H / 2;
  const S = schema(s('svg', { class: 'dessin-rob pas-dessin', viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'un moteur pas à pas vu du bout : quatre bobines autour d\'un axe à crans' }), W, H);
  const N = V.pasParTour;
  for (let k = 0; k < N; k++) { const a = (2 * Math.PI * k) / N; const l = k % 50 === 0 ? 14 : k % 10 === 0 ? 9 : 4; S.append(s('line', { x1: cx + (140 - l) * Math.sin(a), y1: cy - (140 - l) * Math.cos(a), x2: cx + 140 * Math.sin(a), y2: cy - 140 * Math.cos(a), stroke: '#888', 'stroke-width': k % 10 === 0 ? 1.6 : 0.8 })); }
  const bobines = ['A', 'B', 'C', 'D'].map((n, i) => {
    const a = (Math.PI / 2) * i;
    const g = s('g', { transform: `rotate(${(a * 180) / Math.PI} ${cx} ${cy})` }, s('rect', { x: cx - 18, y: cy - 118, width: 36, height: 44, rx: 6, class: 'bobine-pas' }));
    S.append(g, s('text', { x: cx + 96 * Math.sin(a), y: cy - 96 * Math.cos(a) + 5, 'text-anchor': 'middle', class: 'etiq-rob', texte: n })); return g;
  });
  const rotor = s('g', {}, s('circle', { cx, cy, r: 60, fill: '#d9dde2', stroke: '#555', 'stroke-width': 2 }), ...Array.from({ length: 12 }, (_, k) => s('rect', { x: cx - 4, y: cy - 66, width: 8, height: 10, fill: '#999', transform: `rotate(${k * 30} ${cx} ${cy})` })),
    s('line', { x1: cx, y1: cy, x2: cx, y2: cy - 56, stroke: 'var(--erreur)', 'stroke-width': 4, 'stroke-linecap': 'round' }));
  S.append(rotor, s('circle', { cx, cy, r: 8, fill: '#333' }));
  const etat = { pas: 0, affiche: 0, cible: 0 };
  const sortie = el('div', { 'aria-live': 'polite' });
  const DEFIS = [90, 180, 9, 45];
  let kDefi = livre.lire('kDefiPas', 0) % DEFIS.length;
  function maj() {
    const angle = etat.pas * C.anglePas();
    sortie.replaceChildren(grands([['pas faits', etat.pas], ['un pas', `${fixe(C.anglePas(), 1)}°`], ['angle', `${fixe(angle, 1)}°`]]));
    bobines.forEach((b, i) => b.firstChild.classList.toggle('allumee', ((etat.pas % 4) + 4) % 4 === i));
  }
  const tic = () => { etat.affiche += (etat.pas - etat.affiche) * 0.35; rotor.setAttribute('transform', `rotate(${etat.affiche * C.anglePas()} ${cx} ${cy})`); app.anim = requestAnimationFrame(tic); };
  const avancer = (n) => { etat.pas += n; maj(); };
  const commandes = el('div', { class: 'rangee' }, el('button', { class: 'principal', onclick: () => avancer(1) }, '+1 pas'), el('button', { onclick: () => avancer(10) }, '+10 pas'), el('button', { onclick: () => avancer(-1) }, '−1 pas'), el('button', { class: 'petit', onclick: () => { etat.pas = 0; maj(); } }, 'Zéro'));
  app.corps.append(S, sortie, commandes,
    el('p', { class: 'etiquette' }, `Dessin simplifié : 4 bobines et un rotor à 12 crans. Dans un vrai moteur de ${N} pas, les crans sont bien plus fins. La bobine allumée (orange) tire le cran le plus proche.`),
    figure('pas-a-pas', 'Un petit moteur pas à pas (avec un réducteur) et sa carte de commande.'));
  app.pas = { avancer, regler(n) { etat.pas = n; maj(); }, cible: () => DEFIS[kDefi] };
  maj(); tic();
  // Le défi, hypothèse d'abord : combien de pas ? (une seule réponse) puis le moteur fait TES pas
  const boutons = [...commandes.querySelectorAll('button')];
  const manche = (k) => ({ question: `🎯 Défi : combien de pas pour tourner d'exactement <b>${DEFIS[k]}°</b> depuis zéro ?`, reponse: C.pasPour(DEFIS[k]) });
  const h = avantDeVoir(livre, {
    id: 'pas', memoire: false, rejouer: 'Défi suivant ▶', ...manche(kDefi),
    rappel: [`Un pas : ${fixe(C.anglePas(), 1)}°.`, `${V.pasParTour} pas font un tour complet (360°).`],
    nombre: { min: 0, max: V.pasParTour, pas: 1, depart: 20, unite: 'pas' }, tolerance: 0,
    pourquoi: [
      { v: 'diviser', t: `Je divise l'angle par ${fixe(C.anglePas(), 1)}°`, juste: true },
      { v: 'part', t: `Je prends la bonne part des ${V.pasParTour} pas d'un tour`, retour: `Bonne idée aussi : 90°, c'est un quart de tour, donc un quart des ${V.pasParTour} pas.` },
    ],
    reveler: (v) => { etat.pas = 0; app.pas.regler(v); },
    comparer: (v, vrai, { defaut }) => `${defaut} ${v} pas × ${fixe(C.anglePas(), 1)}° = <b>${fixe(v * C.anglePas(), 1)}°</b> (on voulait ${DEFIS[kDefi]}°).`,
    apres: (b) => { if (b.proche) livre.reussir(`pas-${DEFIS[kDefi]}`); livre.signaler('defiPas'); },
    recommencer: () => { kDefi = (kDefi + 1) % DEFIS.length; livre.garder('kDefiPas', kDefi); Object.assign(h.options, manche(kDefi)); h.bloquer(); },
  }, { bloques: boutons });
}

// ====================================================================
//  Les vérins
// ====================================================================
function verins(app, livre) {
  app.vider(); app.titre('Les vérins : pousser tout droit');
  const W = 520, H = 220;
  const S = schema(s('svg', { class: 'dessin-rob', viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'un vérin : un tube, un piston et une tige qui sort' }), W, H);
  const fluide = s('rect', { x: 62, y: 72, width: 40, height: 76, class: 'fluide-air' });
  const piston = s('g', {}, s('rect', { x: 0, y: 70, width: 14, height: 80, fill: '#666' }), s('rect', { x: 14, y: 100, width: 230, height: 20, fill: '#bbb', stroke: '#666' }), s('rect', { x: 244, y: 88, width: 22, height: 44, rx: 4, fill: '#666' }));
  S.append(s('rect', { x: 60, y: 66, width: 220, height: 88, rx: 6, fill: 'none', stroke: '#333', 'stroke-width': 4 }), fluide, piston,
    s('path', { d: 'M20 110 H60', class: 'fil-rob tuyau-rob' }), s('text', { x: 30, y: 95, class: 'etiq-rob petit', texte: 'tuyau' }), s('text', { x: 170, y: 52, 'text-anchor': 'middle', class: 'etiq-rob', texte: 'tube' }), s('text', { x: 170, y: 180, 'text-anchor': 'middle', class: 'etiq-rob petit', texte: 'piston + tige' }));
  const etat = { sortie: 0, cible: 0, huile: false };
  const tic = () => {
    etat.sortie += (etat.cible - etat.sortie) * (etat.huile ? 0.06 : 0.18);
    const x = 62 + etat.sortie * 160;
    piston.setAttribute('transform', `translate(${x} 0)`);
    fluide.setAttribute('width', Math.max(2, x - 62));
    app.anim = requestAnimationFrame(tic);
  };
  const info = el('p', { class: 'q-rob' });
  const photoVerin = el('div', { class: 'photo-verin' }); // la photo suit le choix Air / Huile
  const btnAir = el('button', { 'data-fluide': 'air', onclick: () => choisir(false) }, 'Air'), btnHuile = el('button', { 'data-fluide': 'huile', onclick: () => choisir(true) }, 'Huile');
  const choisir = (huile) => {
    btnAir.setAttribute('aria-pressed', String(!huile)); btnHuile.setAttribute('aria-pressed', String(huile));
    photoVerin.replaceChildren(huile ? figure('pelleteuse', 'Une pelleteuse : les tubes brillants sur son bras sont des vérins hydrauliques, poussés par de l\'huile.') : figure('verin', 'Un petit vérin pneumatique, tenu dans la main.'));
    etat.huile = huile; fluide.setAttribute('class', huile ? 'fluide-huile' : 'fluide-air'); info.innerHTML = huile ? '<b>Hydraulique</b> (huile) : plus lent, mais énormément de force. Les pelleteuses en sont pleines.' : '<b>Pneumatique</b> (air comprimé) : rapide et léger, pour les machines d\'usine qui trient ou serrent.'; };
  app.corps.append(S, el('div', { class: 'rangee' }, el('button', { class: 'principal', onclick: () => { etat.cible = etat.cible ? 0 : 1; livre.signaler('verin'); } }, '💨 Pousser / tirer'), btnAir, btnHuile), info, photoVerin);
  app.verin = { pousser() { etat.cible = 1; livre.signaler('verin'); }, choisir };
  choisir(false); tic();
}

// ====================================================================
//  Le haut-parleur
// ====================================================================
function hautParleur(app, livre) {
  app.vider(); app.titre('Le haut-parleur : un muscle qui vibre');
  const W = 420, H = 240;
  const S = schema(s('svg', { class: 'dessin-rob', viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'un haut-parleur coupé en deux : un aimant, une bobine et une membrane en cône' }), W, H);
  S.append(s('rect', { x: 40, y: 80, width: 60, height: 80, class: 'nord-rob' }), s('text', { x: 70, y: 176, 'text-anchor': 'middle', class: 'etiq-rob petit', texte: 'aimant fixe' }));
  const mobile = s('g', {}, s('rect', { x: 104, y: 98, width: 26, height: 44, fill: 'none', stroke: '#c27a2e', 'stroke-width': 5 }), s('path', { d: 'M130 100 L260 30 L270 30 L270 210 L260 210 L130 140 Z', fill: '#e8dcc4', stroke: '#7a6a50', 'stroke-width': 2 }));
  S.append(mobile, s('text', { x: 117, y: 92, 'text-anchor': 'middle', class: 'etiq-rob petit', texte: 'bobine' }), s('text', { x: 300, y: 124, class: 'etiq-rob petit', texte: 'membrane' }));
  const ondes = s('g'); S.append(ondes);
  const etat = { f: 2, t0: performance.now(), son: false };
  const freqSon = () => 110 * 2 ** (etat.f - 1); // 110, 220, 440, 880 Hz pour f = 1..4
  const tic = (t) => {
    const x = Math.sin(((t - etat.t0) / 1000) * 2 * Math.PI * etat.f) * 8;
    mobile.setAttribute('transform', `translate(${x} 0)`);
    ondes.replaceChildren(...[0, 1, 2].map((k) => s('path', { d: `M${300 + k * 30 + x} 70 Q ${330 + k * 30 + x} 120 ${300 + k * 30 + x} 170`, fill: 'none', stroke: '#9ab', 'stroke-width': 2 })));
    app.anim = requestAnimationFrame(tic);
  };
  const info = el('p', { class: 'q-rob' });
  let ctx = null;
  function jouer() {
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.value = freqSon(); g.gain.value = 0.05; // tout doucement
      o.connect(g).connect(ctx.destination); o.start(); o.stop(ctx.currentTime + 0.6);
      app.son = o;
    } catch (e) { info.textContent = 'Le son ne marche pas sur cet appareil, mais le dessin bouge quand même.'; }
    livre.signaler('son');
  }
  const r = el('input', { type: 'range', min: 1, max: 4, step: 1, value: etat.f, 'aria-label': 'vitesse de la vibration', oninput: (e) => { etat.f = +e.target.value; maj(); } });
  const maj = () => { info.innerHTML = `Ici la membrane vibre au ralenti. Le son joué : <b>${nombre(freqSon(), 0)}</b> allers-retours par seconde. Plus c'est rapide, plus le son est aigu.`; };
  app.corps.append(S, el('label', { class: 'curseur-rob' }, 'Grave', r, 'Aigu'), el('div', { class: 'rangee' }, el('button', { class: 'principal', onclick: jouer }, '🔈 Écouter (doucement)')), info,
    figure('haut-parleur', 'Un vrai haut-parleur coupé en deux : l\'aimant en bas, le cône (la membrane) au-dessus.'));
  app.hp = { jouer };
  maj(); app.anim = requestAnimationFrame(tic);
}

// ====================================================================
//  Le quiz : quel muscle pour quel travail ?
// ====================================================================
const QUIZ = [
  ['Le bras d\'un robot doit se mettre à 45° et y rester.', 'servo', 'Le servo vise un angle et le garde : son capteur corrige s\'il bouge.'],
  ['L\'imprimante 3D doit avancer sa buse d\'une distance exacte.', 'pas', 'Le pas à pas compte ses crans : pas besoin de capteur pour savoir où il est.'],
  ['Les roues d\'un robot qui roule vite.', 'moteur', 'Le moteur tourne sans fin et vite ; le réducteur lui donne la force.'],
  ['Le bras d\'une pelleteuse soulève de la terre très lourde.', 'verin', 'Le vérin à huile pousse tout droit, avec énormément de force.'],
  ['Le robot doit dire « bonjour ».', 'hp', 'Un son, c\'est de l\'air qui vibre : il faut une membrane qui va et vient.'],
  ['Une grue doit attraper des boîtes de conserve en fer, puis les lâcher.', 'aimant', 'Allumé, il attrape le fer ; éteint, il lâche.'],
];
const REPONSES = { servo: '🎯 servo', pas: '🪜 pas à pas', moteur: '⚙️ moteur + réducteur', verin: '💉 vérin hydraulique', hp: '🔊 haut-parleur', aimant: '🧲 électroaimant' };
function quiz(app, livre) {
  app.vider(); app.titre('Quel muscle pour quel travail ?');
  const etat = { ordre: melanger(QUIZ.map((_, i) => i)), k: 0, bons: 0 };
  const zone = el('div');
  function poser() {
    if (etat.k >= QUIZ.length) {
      zone.replaceChildren(el('p', { class: 'q-rob bon-rob' }, `Fini ! ${etat.bons} bonne${etat.bons > 1 ? 's' : ''} réponse${etat.bons > 1 ? 's' : ''} sur ${QUIZ.length}.`), el('button', { onclick: () => { etat.ordre = melanger(etat.ordre); etat.k = 0; etat.bons = 0; poser(); } }, 'Recommencer'));
      if (etat.bons === QUIZ.length) livre.reussir('quiz');
      livre.signaler('quizFini', { bons: etat.bons });
      return;
    }
    const [q, bonne, raison] = QUIZ[etat.ordre[etat.k]];
    const msg = el('p', { 'aria-live': 'polite' });
    const suite = () => { etat.k++; app.attente = setTimeout(poser, 2600); };
    zone.replaceChildren(el('p', { class: 'q-rob' }, `${etat.k + 1}/${QUIZ.length} — ${q}`),
      el('div', { class: 'rangee' }, ...Object.entries(REPONSES).map(([cle, t]) => el('button', { 'data-rep': cle, onclick: (e) => {
        const ok = cle === bonne; if (ok) etat.bons++;
        for (const b of zone.querySelectorAll('[data-rep]')) b.disabled = true;
        e.currentTarget.setAttribute('aria-pressed', 'true');
        msg.innerHTML = ok ? `✅ Oui : ${raison}` : `Ton choix : ${REPONSES[cle]}. Plutôt : <b>${REPONSES[bonne]}</b>. ${raison}`;
        suite();
      } }, t))), msg);
    app.quiz.montrer = () => { // « Montre-moi » : la réponse montrée, pas comptée
      for (const b of zone.querySelectorAll('[data-rep]')) b.disabled = true;
      msg.innerHTML = `👀 La réponse : <b>${REPONSES[bonne]}</b>. ${raison}`;
      suite();
    };
  }
  app.corps.append(zone);
  app.quiz = { repondreBien() { if (etat.k >= QUIZ.length) return; const [, b] = QUIZ[etat.ordre[etat.k]]; zone.querySelector(`[data-rep=${b}]`).click(); }, etat };
  poser();
}

export default {
  telephonePanneaux: PANNEAUX_ROBOTS, telephonePanneauxSiBesoin: true, telephoneGalerie: GALERIE_CPU, // sur téléphone : en panneaux là où l'appli ne tient pas sans eux (logique/telephone-cpu.js)
  titre: 'Les muscles des robots',
  sousTitre: 'servos, pas à pas, vérins et haut-parleurs',
  monter(zone) { return appli(zone); },
  pages: [
    {
      chapitre: 'Découvrir',
      titre: 'Les muscles des robots',
      texte: `<p>Toi, tu bouges grâce à tes muscles. Un robot bouge grâce à ses ${ACTIONNEUR}s.</p>
        <p>Il y en a de toutes sortes, chacun pour un travail. Tu connais déjà le moteur (il tourne sans fin) et l'électroaimant (il attrape le fer). Ce livre présente les autres.</p>
        <p>Et une bonne nouvelle : presque tous sont faits avec la même idée… <b>des aimants et des bobines</b> !</p>`,
      entree: (app) => famille(app),
    },
    {
      chapitre: 'Servo',
      titre: 'Le servomoteur sait où il est',
      texte: `<p>Un moteur normal tourne, tourne… mais ne sait pas <b>où</b> il en est. Pour un bras de robot, ce serait la catastrophe !</p>
        <p>Le <b>servomoteur</b> cache dans sa boîte : un petit moteur, un réducteur (des engrenages, voir <a href="livre.html?l=robots/engrenages">Engrenages</a>) et un <b>capteur</b> qui mesure l'angle du bras. C'est une ${BOUCLE} ${src('servoBoucle')}.</p>
        <p>Il compare sans arrêt : « on veut 60°, je suis à 40° → je tourne ». Arrivé, il s'arrête. Et si on pousse le bras ?</p>
        <div data-hypothese="pousse"></div>
        <div data-quand="hypothese-pousse" class="cache"><button class="montre" data-action="pousser">Pousse encore le bras</button></div>
        <div data-quand="pousse" class="cache"><p>Il revient tout seul ! Le capteur a vu l'écart, le moteur a corrigé. C'est pour ça que les servos tiennent bien une position.</p></div>`,
      entree: (app, livre) => {
        servoBoucle(app, livre);
        avantDeVoir(livre, {
          id: 'pousse', question: 'Le bras est arrivé à son angle. On le pousse avec le doigt, puis on lâche. Le bras…',
          rappel: 'Le servo compare sans arrêt l\'angle voulu et l\'angle mesuré par son capteur.',
          choix: [{ v: 'reste', t: 'reste là où on l\'a poussé', icone: '✋' }, { v: 'revient', t: 'revient tout seul à son angle', icone: '↩️' }, { v: 'tombe', t: 'tombe tout en bas', icone: '⬇️' }],
          pourquoi: [
            { v: 'capteur', t: 'Le capteur voit l\'écart, et le moteur corrige', juste: true },
            { v: 'moteur', t: 'Un moteur ne sait pas où il est', retour: 'Un moteur seul, non… mais le servo a un capteur d\'angle : lui, il sait.' },
          ],
          reponse: 'revient', reveler: () => app.servo.pousser(),
        }, { bloques: [app.servo.bouton] });
      },
      actions: { pousser: (app) => app.servo.pousser() },
    },
    {
      titre: 'Le langage du servo',
      texte: `<p>Comment dire au servo quel angle on veut ? Avec un seul fil, et des ${IMPULSION}s !</p>
        <p>Toutes les ${F.servo20.v} ${MS}, le cerveau du robot envoie une impulsion ${src('servo20')} (ça fait ${F.servo50.v} impulsions par seconde ${src('servo50')}). Sa <b>largeur</b> dit l'angle : de ${fixe(V.servoMin, 1)} ms à ${fixe(V.servoMax, 1)} ms, et ${fixe(V.servoMilieu, 1)} ms pour le milieu ${src('servoImpulsion')}.</p>
        <p>Pour un servo de ${COURSE}°, ${fixe(V.servoMin, 1)} ms veut dire 0° et ${fixe(V.servoMax, 1)} ms veut dire ${COURSE}° ${src('servoAngles')}. (Beaucoup de servos vont plus loin, jusqu'à ${F.servoCourse.v[1]}° ${src('servoCourse')}.)</p>
        <p>Tu reconnais ? C'est encore de l'allumé-éteint, comme la MLI du livre <a href="livre.html?l=robots/vitesse-sens">Plus vite, moins vite</a>.</p>
        <p>À toi : calcule l'impulsion, verrouille, et le servo te montre où va le bras. Le curseur se libère après.</p>
        <div data-hypothese="servo"></div>
        <div data-quand="hypothese-servo" class="cache"><button class="montre" data-action="milieu">${fixe(V.servoMilieu, 1)} ms</button> <button class="montre" data-action="max">${fixe(V.servoMax, 1)} ms</button></div>`,
      entree: (app, livre) => servoSignal(app, livre),
      actions: { milieu: (app) => app.signalServo.regler(V.servoMilieu), max: (app) => app.signalServo.regler(V.servoMax) },
    },
    {
      chapitre: 'Pas à pas',
      titre: 'Le moteur pas à pas compte ses pas',
      texte: `<p>Le moteur <b>pas à pas</b> avance par petits crans tous égaux ${src('pasDef')}. Plusieurs bobines autour de l'axe s'allument chacune à son tour, et tirent l'axe d'un cran à chaque fois.</p>
        <p>Beaucoup font ${V.pasParTour} pas par tour, soit ${fixe(C.anglePas(), 1)}° par pas ${src('pas200')} (360 ÷ ${V.pasParTour} = ${fixe(C.anglePas(), 1)}).</p>
        <p>Son super-pouvoir : pas besoin de capteur ! Il suffit de compter les pas pour savoir où il est ${src('pasSansCapteur')}. C'est pour ça qu'il y en a dans les imprimantes 3D ${src('pasImprimante3D')}.</p>
        <div data-hypothese="pas"></div>
        <div data-quand="hypothese-pas" class="cache"><button class="montre" data-action="quart">Montre-moi un quart de tour</button></div>
        <div data-quand="defiPas" class="cache"><p>Un quart de tour, c'est 90°, donc 90 ÷ ${fixe(C.anglePas(), 1)} = <b>${C.pasPour(90)}</b> pas.</p></div>`,
      entree: (app, livre) => pasAPas(app, livre),
      actions: { quart: (app) => app.pas.regler(C.pasPour(90)) },
    },
    {
      chapitre: 'Vérins',
      titre: 'Les vérins poussent tout droit',
      texte: `<p>Pour pousser en ligne droite, il y a le ${VERIN}.</p>
        <p>Le <b>vérin pneumatique</b> marche à l'air comprimé ${src('pneumatique')}. Le <b>vérin hydraulique</b> marche à l'huile : il est très fort, c'est lui qui lève les bras des pelleteuses ${src('hydraulique')}.</p>
        <p>Tu peux en fabriquer un avec deux seringues et un petit tuyau remplis d'eau : appuie sur l'une, le piston de l'autre sort !</p>
        <button class="montre" data-action="pousser">Montre-moi</button>`,
      entree: (app, livre) => verins(app, livre),
      actions: { pousser: (app) => app.verin.pousser() },
    },
    {
      chapitre: 'Son',
      titre: 'Le haut-parleur, un muscle qui vibre',
      texte: `<p>Un haut-parleur, c'est un moteur qui va et vient au lieu de tourner ! Une bobine collée à une membrane, devant un aimant. Le courant change de sens très vite, la bobine est poussée et tirée, elle va et vient ${src('bobineMobile')}.</p>
        <p>La membrane pousse l'air, et l'air pousse ton tympan : tu entends un son. Ce haut-parleur à bobine mobile a été inventé en ${F.hautParleur.v} ${src('hautParleur')}.</p>
        <button class="montre" data-action="jouer">Fais-moi écouter</button>`,
      entree: (app, livre) => hautParleur(app, livre),
      actions: { jouer: (app) => app.hp.jouer() },
    },
    {
      chapitre: 'Quiz',
      titre: 'Quel muscle pour quel travail ?',
      texte: `<p>Les chercheurs inventent aussi des <b>muscles artificiels</b> : des matériaux qui se contractent ou se gonflent quand on leur donne du courant, de la pression ou de la chaleur ${src('muscles')}. Ils sont encore rares dans les robots.</p>
        <p>À toi : pour chaque travail, choisis le bon muscle. Une seule réponse par question, puis la raison.</p>
        <button class="montre" data-action="aide">Montre-moi une réponse</button>
        <p>Pour fabriquer ton propre robot, va voir <a href="livre.html?l=robots/aller-plus-loin">Pour aller plus loin</a>.</p>`,
      entree: (app, livre) => quiz(app, livre),
      actions: { aide: (app) => app.quiz.montrer() },
    },
  ],
};
