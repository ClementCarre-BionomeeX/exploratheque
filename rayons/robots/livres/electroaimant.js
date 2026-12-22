// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « L'aimant qu'on allume » : l'électroaimant. La grue à ferraille, la boussole d'Ørsted, la bobine et ses trombones
// (modèle jouet : champ ∝ tours × courant, jusqu'à la saturation), le clou de fer, l'histoire (Sturgeon, Henry), la sonnette.
import { el, nombre } from '../../../commun/outils.js';
import { appli, figure, schema, securite, essai, grands, graphe, s, mot, symbolePile, piece, parcourir, avantDeVoir } from '../moteurs/dessins.js';
import { F, src } from '../moteurs/faits.js';
import * as C from '../moteurs/calculs.js';
import { PANNEAUX_ROBOTS, GALERIE_CPU } from '../logique/telephone-cpu.js';

const BOBINE = mot('bobine', 'Du fil enroulé en spirale, tour après tour, comme du fil sur une bobine de couture.');
const COURANT = mot('courant', 'Les minuscules grains d\'électricité (les électrons) qui avancent tous ensemble dans le fil, comme de l\'eau dans un tuyau.');
const CHAMP = mot('champ magnétique', 'La zone invisible autour d\'un aimant où il peut attirer le fer ou faire tourner une boussole.');
const FER = mot('fer', 'Un métal que les aimants attirent. L\'acier (des clous, des trombones, des vis) contient surtout du fer.');
const SATURATION = mot('saturation', 'Le moment où le fer est « plein » : il ne peut plus devenir un aimant plus fort, même avec plus de courant.');
const MODELE = mot('modèle', 'Une recette simplifiée qui imite un morceau du monde. Elle oublie des détails exprès : elle est fausse, mais utile.');
const MODELES_LIVRE = 'livre.html?l=science/modeles';
const FICHE_FER = 'livre.html?l=atomes/element&z=26&cle=atomes/element-26';
const FICHE_CUIVRE = 'livre.html?l=atomes/element&z=29&cle=atomes/element-29';
const poidsFois = F.sturgeonPoids.v[1] * 1000 / F.sturgeonPoids.v[0]; // 4 kg ÷ 200 g

// ====================================================================
//  La grue à ferraille : un gros aimant qu'on allume et qu'on éteint
// ====================================================================
function grue(app, livre) {
  app.vider(); app.titre('La grue à ferraille');
  const W = 520, H = 300;
  const S = schema(s('svg', { class: 'dessin-rob', viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'une grue avec un gros aimant au-dessus d\'un tas d\'objets' }), W, H);
  const objets = [
    { x: 150, type: 'fer', nom: 'vis' }, { x: 205, type: 'bois', nom: 'cube en bois' }, { x: 255, type: 'fer', nom: 'boulon' },
    { x: 305, type: 'plastique', nom: 'bouchon' }, { x: 355, type: 'fer', nom: 'clou' }, { x: 410, type: 'fer', nom: 'casserole' },
  ];
  const sol = 270, aimantY = 70;
  S.append(s('line', { x1: 0, y1: sol + 1, x2: W, y2: sol + 1, stroke: '#7a5230', 'stroke-width': 4 }),
    s('line', { x1: 280, y1: 0, x2: 280, y2: aimantY - 22, stroke: '#4a4036', 'stroke-width': 3 }),
    s('rect', { x: 120, y: aimantY - 22, width: 320, height: 26, rx: 8, class: 'fer-rob' }));
  const lueur = s('rect', { x: 120, y: aimantY + 4, width: 320, height: 8, rx: 4, fill: '#ffd34d', opacity: 0 });
  S.append(lueur);
  const formes = objets.map((o) => {
    const g = s('g', { class: 'objet-grue' });
    const cls = `${o.type}-rob`;
    if (o.nom === 'casserole') g.append(s('rect', { x: -20, y: -18, width: 40, height: 18, rx: 4, class: cls }), s('rect', { x: 20, y: -13, width: 22, height: 5, class: cls }));
    else if (o.type === 'bois') g.append(s('rect', { x: -14, y: -28, width: 28, height: 28, class: cls }));
    else if (o.type === 'plastique') g.append(s('rect', { x: -12, y: -14, width: 24, height: 14, rx: 4, class: cls }));
    else g.append(s('rect', { x: -4, y: -30, width: 8, height: 30, class: cls }), s('rect', { x: -9, y: -32, width: 18, height: 6, class: cls }));
    g.append(s('text', { x: 0, y: 16, 'text-anchor': 'middle', class: 'etiq-rob petit', texte: o.nom }));
    S.append(g);
    return { o, g, y: sol, h: o.type === 'fer' ? (o.nom === 'casserole' ? 18 : 32) : 28 };
  });
  const etat = { allume: false };
  const placer = () => formes.forEach((f) => f.g.setAttribute('transform', `translate(${f.o.x} ${f.y})`));
  const bouger = () => {
    let encore = false;
    for (const f of formes) {
      const cible = etat.allume && f.o.type === 'fer' ? aimantY + 12 + f.h : sol;
      if (Math.abs(f.y - cible) > 0.5) { f.y += (cible - f.y) * (cible < f.y ? 0.25 : 0.18); encore = true; } else f.y = cible;
    }
    placer();
    if (encore) app.anim = requestAnimationFrame(bouger);
  };
  const bouton = el('button', { class: 'principal', onclick: () => basculer() }, '⚡ Allumer l\'aimant');
  function basculer(v = !etat.allume) {
    etat.allume = v;
    bouton.textContent = v ? '⭘ Éteindre l\'aimant' : '⚡ Allumer l\'aimant';
    lueur.setAttribute('opacity', v ? 0.8 : 0);
    cancelAnimationFrame(app.anim); bouger();
    livre.signaler(v ? 'allume' : 'eteint');
  }
  placer();
  app.corps.append(S, el('div', { class: 'rangee' }, bouton), figure('grue-aimant', 'Un vrai électroaimant de levage, accroché à une grue.'));
  app.grue = { basculer, etat, bouton };
}

// ====================================================================
//  La boussole d'Ørsted : un fil parcouru par un courant fait tourner l'aiguille
// ====================================================================
function boussole(app, livre) {
  app.vider(); app.titre(`L'expérience d'Ørsted (${F.oersted.v})`);
  const W = 520, H = 280;
  const S = schema(s('svg', { class: 'dessin-rob', viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'une boussole posée sous un fil relié à une pile' }), W, H);
  // la boucle : pile (en bas à droite) → interrupteur → fil à gauche → au-dessus de la boussole → retour au − de la pile
  const fil = s('path', { d: 'M60 120 H460 V230 H384', class: 'fil-rob' });
  const fil2 = s('path', { d: 'M60 120 V230 H140', class: 'fil-rob' });
  const fil3 = s('path', { d: 'M180 230 H376', class: 'fil-rob' });
  const pile = symbolePile(380, 230, { etiquette: 'pile' });
  S.append(fil, fil2, fil3, pile);
  const lame = s('line', { x1: 140, y1: 230, x2: 176, y2: 212, stroke: '#4a4036', 'stroke-width': 3, 'stroke-linecap': 'round' });
  const inter = piece(s('g', {}, s('circle', { cx: 140, cy: 230, r: 3.5, fill: '#4a4036' }), s('circle', { cx: 180, cy: 230, r: 3.5, fill: '#4a4036' }), lame,
    s('text', { x: 160, y: 258, 'text-anchor': 'middle', class: 'etiq-rob petit', texte: 'interrupteur' })), 'interrupteur', '140,230 180,230');
  S.append(s('circle', { cx: 260, cy: 160, r: 52, fill: '#fff', stroke: '#4a4036', 'stroke-width': 3 }),
    s('text', { x: 260, y: 122, 'text-anchor': 'middle', class: 'etiq-rob', texte: 'N' }));
  const aiguille = s('g', {}, s('polygon', { points: '260,118 252,160 268,160', class: 'nord-rob' }), s('polygon', { points: '260,202 252,160 268,160', fill: '#bbb' }));
  S.append(aiguille, s('circle', { cx: 260, cy: 160, r: 4, fill: '#333' }), inter,
    s('text', { x: 260, y: 108, 'text-anchor': 'middle', class: 'etiq-rob petit', texte: 'le fil passe au-dessus de la boussole' }));
  const etat = { allume: false, sens: 1, angle: 0 };
  const cible = () => (etat.allume ? 70 * etat.sens : 0);
  const tourner = () => {
    const c = cible();
    etat.angle += (c - etat.angle) * 0.12;
    aiguille.setAttribute('transform', `rotate(${etat.angle} 260 160)`);
    if (Math.abs(c - etat.angle) > 0.3) app.anim = requestAnimationFrame(tourner);
  };
  const majFil = () => {
    for (const f of [fil, fil2, fil3]) { f.classList.toggle('courant', etat.allume); f.classList.toggle('envers', etat.sens < 0); }
    parcourir(inter, etat.allume); parcourir(pile, etat.allume);
  };
  const b1 = el('button', { class: 'principal', onclick: () => fermer() }, '⚡ Fermer l\'interrupteur');
  const b2 = el('button', { onclick: () => retourner() }, '🔄 Retourner la pile');
  function fermer(v = !etat.allume) {
    etat.allume = v; b1.textContent = v ? '⭘ Ouvrir l\'interrupteur' : '⚡ Fermer l\'interrupteur';
    lame.setAttribute('x2', v ? 180 : 176); lame.setAttribute('y2', v ? 230 : 212); majFil(); cancelAnimationFrame(app.anim); tourner();
    if (v) livre.signaler('devie', { sens: etat.sens });
  }
  function retourner() { etat.sens = -etat.sens; majFil(); cancelAnimationFrame(app.anim); tourner(); if (etat.allume) livre.signaler('inverse'); }
  app.corps.append(S, el('div', { class: 'rangee' }, b1, b2),
    el('p', { class: 'q-rob' }, 'Le fil n\'est pas un aimant, il n\'y a pas de fer. Pourtant l\'aiguille bouge quand le courant passe !'),
    figure('oersted', 'Hans Christian Ørsted, physicien danois.'));
  app.boussole = { fermer, retourner, etat, bouton: b2 };
}

// ====================================================================
//  La bobine et ses trombones (modèle jouet)
// ====================================================================
function bobine(app, livre, { avecClouChoix = true } = {}) {
  app.vider(); app.titre('L\'atelier de la bobine');
  const etat = livre.lire('bobine', { tours: 20, piles: 1, clou: true });
  const W = 520, H = 300;
  const S = schema(s('svg', { class: 'dessin-rob', viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'une bobine de fil reliée à des piles, avec des trombones accrochés dessous' }), W, H);
  const zone = s('g'); S.append(zone);
  const sortie = el('div');
  const info = el('p', { class: 'q-rob' });
  function dessiner() {
    zone.replaceChildren();
    const n = C.trombones(etat.tours, etat.piles, etat.clou);
    // le clou (ou rien)
    if (etat.clou) zone.append(s('rect', { x: 150, y: 74, width: 220, height: 16, rx: 3, class: 'fer-rob' }), s('polygon', { points: '370,74 392,82 370,90', class: 'fer-rob' }), s('rect', { x: 140, y: 68, width: 12, height: 28, rx: 2, class: 'fer-rob' }));
    // les tours de fil (un trait par tour, au plus 60 dessinés)
    const dessines = Math.min(etat.tours, 60);
    const allume = etat.piles > 0 && etat.tours > 0;
    const spires = piece(s('g'), 'bobine', '170,98 350,98', allume);
    for (let k = 0; k < dessines; k++) {
      const x = 170 + (k + 0.5) * (180 / Math.max(dessines, 1));
      spires.append(s('ellipse', { cx: x, cy: 82, rx: 3.2, ry: 17, class: 'cuivre-rob' }));
    }
    zone.append(spires);
    if (etat.tours > 60) zone.append(s('text', { x: 260, y: 50, 'text-anchor': 'middle', class: 'etiq-rob petit', texte: `(${etat.tours} tours : on n'en dessine que 60)` }));
    // fils vers les piles
    zone.append(s('path', { d: 'M170 98 V250 H226', class: `fil-rob${allume ? ' courant' : ''}` }), s('path', { d: 'M350 98 V250 H294', class: `fil-rob${allume ? ' courant envers' : ''}` }));
    const boitier = piece(s('g'), 'piles', '226,250 294,250', allume, true); // le boîtier de piles : le courant le traverse
    for (let p = 0; p < 3; p++) {
      const x = 236 + p * 24;
      boitier.append(s('rect', { x: x - 10, y: 236, width: 20, height: 30, rx: 3, fill: p < etat.piles ? '#e2b13c' : '#eee', stroke: p < etat.piles ? '#8a6a10' : '#bbb', 'stroke-width': 1.5 }));
    }
    zone.append(boitier);
    zone.append(s('text', { x: 260, y: 286, 'text-anchor': 'middle', class: 'etiq-rob petit', texte: etat.piles ? `${etat.piles} pile${etat.piles > 1 ? 's' : ''}` : 'aucune pile' }));
    // les trombones accrochés en chaîne sous le clou
    for (let k = 0; k < n; k++) {
      const x = 196 + (k % 6) * 26, y = 104 + Math.floor(k / 6) * 34;
      zone.append(s('rect', { x: x - 5, y, width: 10, height: 28, rx: 5, fill: 'none', stroke: '#5a6670', 'stroke-width': 2.2 }), s('rect', { x: x - 2.5, y: y + 4, width: 5, height: 18, rx: 2.5, fill: 'none', stroke: '#5a6670', 'stroke-width': 1.6 }));
    }
    sortie.replaceChildren(grands([['tours de fil', etat.tours], ['piles', etat.piles], ['clou de fer', etat.clou ? 'oui' : 'non'], ['trombones soulevés', n]]));
    info.innerHTML = n >= C.MODELE_TROMBONES.saturation && etat.clou
      ? `Le clou porte <b>${n}</b> trombones… et plus jamais davantage : il est « plein ». C'est la ${SATURATION}.`
      : n === 0 ? 'Rien ne colle : l\'aimant est trop faible (ou éteint).' : `${n} trombone${n > 1 ? 's' : ''} : plus de tours ou plus de piles, et ça monte.`;
    livre.garder('bobine', etat);
    livre.signaler('bobine', { n, ...etat });
  }
  const champ = (texte, min, max, pas, cle) => {
    const v = el('b', {}, etat[cle]);
    const r = el('input', { type: 'range', min, max, step: pas, value: etat[cle], 'aria-label': texte, oninput: (e) => { etat[cle] = +e.target.value; v.textContent = etat[cle]; dessiner(); } });
    return { boite: el('label', { class: 'curseur-rob' }, texte, r, v), entree: r, regler(x) { etat[cle] = x; r.value = x; v.textContent = x; } };
  };
  const cTours = champ('Tours de fil :', 0, 200, 5, 'tours');
  const cPiles = champ('Piles :', 0, 3, 1, 'piles');
  const bClou = el('button', { 'aria-pressed': String(etat.clou), onclick: () => { etat.clou = !etat.clou; bClou.setAttribute('aria-pressed', String(etat.clou)); bClou.textContent = etat.clou ? '🔩 Enlever le clou' : '🔩 Remettre le clou'; dessiner(); } }, etat.clou ? '🔩 Enlever le clou' : '🔩 Remettre le clou');
  app.corps.append(S, sortie, cTours.boite, cPiles.boite, avecClouChoix ? el('div', { class: 'rangee' }, bClou) : '', info,
    el('p', { class: 'etiquette' }, 'Attention : c\'est un modèle jouet. Il suit les vraies règles (plus de tours × plus de courant = plus fort, jusqu\'à un plafond), mais le nombre exact de trombones dépend de ton fil, de ton clou et de tes piles.'));
  app.bobine = {
    etat, dessiner,
    commandes: [cTours.entree, cPiles.entree, bClou], // ce qui montrerait la réponse avant l'hypothèse
    regler({ tours, piles, clou }) { if (tours !== undefined) cTours.regler(tours); if (piles !== undefined) cPiles.regler(piles); if (clou !== undefined) { etat.clou = clou; bClou.setAttribute('aria-pressed', String(clou)); bClou.textContent = clou ? '🔩 Enlever le clou' : '🔩 Remettre le clou'; } dessiner(); },
  };
  dessiner();
}

// ====================================================================
//  La courbe : trombones selon les tours (avec 2 piles et le clou)
// ====================================================================
function courbe(app, livre) {
  app.vider(); app.titre('Plus de tours… jusqu\'au plafond');
  const piles = 2;
  const G = graphe({ largeur: 560, hauteur: 300, x: { min: 0, max: 200, titre: 'tours de fil', format: (v) => nombre(v, 0) }, y: { min: 0, max: 14, titre: 'trombones soulevés', format: (v) => nombre(v, 0) },
    aide: [`Chaque point est une bobine du modèle avec ${piles} piles et un clou.`, 'De gauche à droite : de plus en plus de tours de fil.', 'Plus un point est haut, plus la bobine soulève de trombones.', 'Au début, les points montent comme un escalier régulier. Puis ils s\'arrêtent sur une ligne plate : c\'est le plafond, la saturation.', 'Touche un point pour lire sa valeur.'] });
  const lire = (t) => { const n = C.trombones(t, piles, true); G.lire(`<b>${t} tours</b> avec ${piles} piles : <b>${n}</b> trombone${n > 1 ? 's' : ''}.`); };
  for (let t = 0; t <= 200; t += 10) G.couche.append(s('circle', { cx: G.X(t), cy: G.Y(C.trombones(t, piles, true)), r: 6, class: 'point-bleu', onclick: () => lire(t) }));
  app.courbe = { lire };
  const plafond = C.MODELE_TROMBONES.saturation;
  G.couche.append(s('line', { x1: G.X(0), x2: G.X(200), y1: G.Y(plafond), y2: G.Y(plafond), class: 'marque-sci orange' }), s('text', { x: G.X(10), y: G.Y(plafond) - 8, class: 'etiquette-sci orange', texte: `plafond : ${plafond} trombones (saturation)` }));
  app.corps.append(G.boite);
  // hypothèse d'abord : le graphique reste flou tant que l'enfant n'a pas estimé le nombre à 200 tours
  avantDeVoir(livre, {
    id: 'plafond', question: 'Avec 2 piles et le clou, combien de trombones avec <b>200 tours</b> ?',
    rappel: [`Le modèle, avec 2 piles et le clou : 60 tours soulèvent ${C.trombones(60, piles, true)} trombones.`, 'La règle : la force dépend du nombre de tours × le courant.'],
    nombre: { min: 0, max: 40, pas: 1, depart: 10, unite: 'trombones' }, tolerance: 1,
    pourquoi: [
      { v: 'regle', t: '200 tours, c\'est plus de 3 fois 60 : plus de 3 fois plus de trombones', retour: 'C\'est bien la règle… tant que le fer suit. Ici il ne suit plus : il est « plein ».' },
      { v: 'limite', t: 'Le fer ne peut pas devenir un aimant de plus en plus fort sans fin', juste: true },
      { v: 'pareil', t: 'Les tours ne changent rien' },
    ],
    reponse: C.trombones(200, piles, true),
    expliquer: () => `La règle « tours × courant » aurait donné ${nombre(C.MODELE_TROMBONES.parToursParPile * 200 * piles, 0)} trombones, mais le clou plafonne à <b>${plafond}</b> : c'est la saturation.`,
  }, { flous: [G.boite] });
}

// ====================================================================
//  L'histoire : Sturgeon et Henry
// ====================================================================
function histoire(app) {
  app.vider(); app.titre('Les premiers électroaimants');
  app.corps.append(el('div', { class: 'figures-rob' },
    figure('sturgeon', `L'électroaimant de William Sturgeon (${F.sturgeon.v}) : un fer à cheval et quelques tours de fil nu.`),
    figure('henry', `Un électroaimant de Joseph Henry : des milliers de tours de fil isolé.`)),
  grands([['aimant de Sturgeon', `${F.sturgeonPoids.v[0]} g`], ['il soulève', `${F.sturgeonPoids.v[1]} kg`], ['soit son poids', `× ${nombre(poidsFois, 0)}`], ['aimant de Henry', `${F.henry.v[1]} kg`]]));
}

// ====================================================================
//  La sonnette : un électroaimant qui s'éteint tout seul
// ====================================================================
function sonnette(app, livre) {
  app.vider(); app.titre('La sonnette électrique');
  const W = 520, H = 320;
  const S = schema(s('svg', { class: 'dessin-rob', viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'une sonnette : un électroaimant, un marteau sur une lame de fer, une cloche' }), W, H);
  S.append(s('circle', { cx: 90, cy: 70, r: 44, fill: '#e8c547', stroke: '#8a6a10', 'stroke-width': 3 }),
    s('text', { x: 90, y: 30, 'text-anchor': 'middle', class: 'etiq-rob petit', texte: 'cloche' }),
    s('rect', { x: 150, y: 150, width: 60, height: 70, rx: 4, class: 'fer-rob' }), s('text', { x: 180, y: 238, 'text-anchor': 'middle', class: 'etiq-rob petit', texte: 'électroaimant' }));
  for (let k = 0; k < 9; k++) S.append(s('line', { x1: 146, x2: 214, y1: 156 + k * 7, y2: 160 + k * 7, class: 'cuivre-rob' }));
  const lame = s('g', {}, s('rect', { x: 236, y: 120, width: 8, height: 150, class: 'fer-rob' }), s('line', { x1: 240, y1: 124, x2: 150, y2: 84, stroke: '#4a4036', 'stroke-width': 4 }), s('circle', { cx: 146, cy: 82, r: 10, fill: '#4a4036' }));
  const contact = s('circle', { cx: 252, cy: 150, r: 6, fill: '#c27a2e' });
  S.append(s('path', { d: 'M76 280 H40 V185 H146', class: 'fil-rob' }), s('path', { d: 'M214 185 H226 V262 H236', class: 'fil-rob' }),
    s('path', { d: 'M84 280 H330 V150 H252', class: 'fil-rob' }), symbolePile(80, 280, { etiquette: 'pile' }),
    lame, contact, s('text', { x: 262, y: 142, class: 'etiq-rob petit', texte: 'contact' }), s('text', { x: 250, y: 300, class: 'etiq-rob petit', texte: 'lame de fer (ressort)' }));
  const etat = { appuye: false, attire: false, coups: 0, t: 0 };
  const statut = el('p', { class: 'q-rob', 'aria-live': 'polite' });
  const tic = () => {
    etat.t++;
    if (etat.appuye && etat.t % 6 === 0) {
      etat.attire = !etat.attire; // contact fermé → aimant allumé → lame attirée → contact ouvert → aimant éteint → lame revient
      if (etat.attire) { etat.coups++; livre.signaler('ding', { coups: etat.coups }); }
    } else if (!etat.appuye) etat.attire = false;
    lame.setAttribute('transform', etat.attire ? 'rotate(-7 240 270)' : '');
    contact.setAttribute('fill', etat.attire ? '#ddd' : '#c27a2e');
    statut.innerHTML = !etat.appuye ? 'Bouton relâché : rien ne passe.' : etat.attire
      ? '🔔 Le marteau frappe… mais la lame a quitté le contact : le courant est coupé, l\'aimant s\'éteint, le ressort ramène la lame.'
      : 'La lame touche le contact : le courant passe, l\'aimant s\'allume et va tirer la lame.';
    app.anim = requestAnimationFrame(tic);
  };
  const b = el('button', { class: 'principal', onpointerdown: () => { etat.appuye = true; }, onpointerup: () => { etat.appuye = false; }, onpointerleave: () => { etat.appuye = false; }, onclick: () => {} }, '🔔 Appuie et garde le doigt');
  const b2 = el('button', { onclick: () => { etat.appuye = !etat.appuye; b2.setAttribute('aria-pressed', String(etat.appuye)); } }, 'Bouton bloqué (sans doigt)');
  app.corps.append(S, el('div', { class: 'rangee' }, b, b2), statut);
  app.sonnette = { etat, appuyer(v) { etat.appuye = v; b2.setAttribute('aria-pressed', String(v)); } };
  tic();
}

export default {
  telephonePanneaux: PANNEAUX_ROBOTS, telephonePanneauxSiBesoin: true, telephoneGalerie: GALERIE_CPU, // sur téléphone : en panneaux là où l'appli ne tient pas sans eux (logique/telephone-cpu.js)
  titre: 'L\'aimant qu\'on allume',
  sousTitre: 'l\'électroaimant, premier muscle des machines',
  monter(zone) { return appli(zone); },
  pages: [
    {
      chapitre: 'Découvrir',
      titre: 'Un aimant qu\'on peut éteindre',
      texte: `<p>Un aimant de frigo attire toujours. Tu ne peux pas lui dire « lâche ! ».</p>
        <p>Un <b>électroaimant</b>, lui, est un aimant qu'on <b>allume</b> et qu'on <b>éteint</b> avec de l'électricité. Allumé, il attire le ${FER}. Éteint, il lâche tout ${src('eteint')}.</p>
        <p>À droite, une grue de ferraille au-dessus de six objets. Avant d'allumer, une hypothèse :</p>
        <div data-hypothese="grue"></div>
        <div data-quand="hypothese-grue" class="cache"><button class="montre" data-action="allumer">Montre-moi encore</button></div>
        <div data-quand="allume" class="cache"><p>Seuls les objets en fer montent. Le bois et le plastique restent par terre : l'aimant ne les attire pas.</p></div>
        <div data-quand="eteint" class="cache"><p>Éteint, tout retombe d'un coup. C'est exactement ce que font les grues des casses de voitures ${src('ferraille')}.</p></div>`,
      entree: (app, livre) => {
        grue(app, livre);
        avantDeVoir(livre, {
          id: 'grue', question: 'Combien des six objets vont monter quand on allume l\'aimant ?',
          rappel: ['Allumé, l\'électroaimant attire le fer (l\'acier est surtout du fer).', 'Les six objets : une vis, un cube en bois, un boulon, un bouchon en plastique, un clou et une casserole en fer.'],
          nombre: { min: 0, max: 6, pas: 1, depart: 3, unite: 'objets' }, tolerance: 0,
          pourquoi: [
            { v: 'fer', t: 'Seuls les objets en fer montent', juste: true },
            { v: 'lourd', t: 'Un aimant si gros soulève tout', retour: 'Un aimant n\'attire pas le bois ni le plastique, même un aimant géant.' },
            { v: 'metal', t: 'Les petits objets montent, pas les gros' },
          ],
          reponse: 4, reveler: () => app.grue.basculer(true),
          expliquer: () => 'La vis, le boulon, le clou et la casserole montent ; le cube en bois et le bouchon restent par terre.',
        }, { bloques: [app.grue.bouton] });
      },
      actions: { allumer: (app) => app.grue.basculer(true) },
    },
    {
      titre: 'Une boussole qui devient folle',
      texte: `<p>En ${F.oersted.v}, le Danois Hans Christian Ørsted pose une boussole près d'un fil électrique. Quand le ${COURANT} passe, l'aiguille <b>tourne</b> ${src('oersted')} !</p>
        <p>C'est une découverte énorme : <b>l'électricité qui avance dans un fil fabrique un petit aimant autour du fil</b>. On appelle ça un ${CHAMP}.</p>
        <p>Ferme l'interrupteur à droite pour voir l'aiguille tourner. Puis une hypothèse : et si on retourne la pile ?</p>
        <button class="montre" data-action="fermer">Montre-moi le courant</button>
        <div data-hypothese="boussole"></div>
        <div data-quand="hypothese-boussole" class="cache"><button class="montre" data-action="retourner">Retourne encore la pile</button></div>
        <div data-quand="inverse" class="cache"><p>L'aiguille part <b>de l'autre côté</b>. Le courant a changé de sens, le petit aimant autour du fil aussi. Retiens bien ça : c'est le secret du moteur (livre suivant).</p></div>`,
      entree: (app, livre) => {
        boussole(app, livre);
        avantDeVoir(livre, {
          id: 'boussole', question: 'Le courant passe, l\'aiguille a tourné. Si on retourne la pile, l\'aiguille…',
          rappel: 'Le courant qui avance dans le fil fabrique un petit aimant autour du fil. Retourner la pile fait passer le courant dans l\'autre sens.',
          choix: [{ v: 'autre', t: 'part de l\'autre côté', icone: '↩️' }, { v: 'meme', t: 'tourne du même côté', icone: '↪️' }, { v: 'rien', t: 'ne bouge plus', icone: '⏸️' }],
          pourquoi: [
            { v: 'sens', t: 'Le courant change de sens, son petit aimant aussi', juste: true },
            { v: 'pile', t: 'Une pile pousse pareil dans les deux sens', retour: 'Elle pousse aussi fort, oui… mais dans l\'autre sens : c\'est le sens qui compte pour l\'aiguille.' },
          ],
          reponse: 'autre',
          reveler: () => { if (!app.boussole.etat.allume) app.boussole.fermer(true); app.boussole.retourner(); },
        }, { bloques: [app.boussole.bouton] });
      },
      actions: { fermer: (app) => app.boussole.fermer(true), retourner: (app) => { if (!app.boussole.etat.allume) app.boussole.fermer(true); app.boussole.retourner(); } },
    },
    {
      chapitre: 'La bobine',
      titre: 'Enrouler le fil',
      texte: `<p>Autour d'un seul fil, l'aimant est très faible. L'astuce : <b>enrouler le fil</b> en ${BOBINE}. Chaque tour ajoute son petit aimant aux autres.</p>
        <p>Une règle des physiciens : la force de l'aimant dépend du <b>nombre de tours × le courant</b> ${src('produitNI', 'source')}. Deux fois plus de tours, ou deux fois plus de courant : environ deux fois plus fort.</p>
        <p>À droite, un ${MODELE} jouet : des trombones à soulever. Avec 20 tours et une pile, le clou en porte ${C.trombones(20, 1, true)}. Et avec 100 tours ?</p>
        <div data-hypothese="tours"></div>
        <div data-quand="hypothese-tours" class="cache"><p>Essaie aussi :</p>
        <button class="montre" data-action="peu">20 tours, 1 pile</button> <button class="montre" data-action="beaucoup">100 tours, 1 pile</button> <button class="montre" data-action="deux">100 tours, 2 piles</button></div>
        <p class="etiquette">Pourquoi « jouet » ? Un modèle oublie des détails exprès. Voir le livre <a href="${MODELES_LIVRE}">Tous les modèles sont faux</a>.</p>`,
      entree: (app, livre) => {
        bobine(app, livre);
        app.bobine.regler({ tours: 20, piles: 1, clou: true });
        avantDeVoir(livre, {
          id: 'tours', question: 'Avec <b>100 tours</b> de fil (et toujours 1 pile, avec le clou), combien de trombones ?',
          rappel: [`20 tours, 1 pile : ${C.trombones(20, 1, true)} trombone.`, 'La force dépend du nombre de tours × le courant.'],
          nombre: { min: 0, max: 20, pas: 1, depart: 2, unite: 'trombones' }, tolerance: 1,
          pourquoi: [
            { v: 'fois5', t: '100 tours, c\'est 5 fois 20 tours : 5 fois plus fort', juste: true },
            { v: 'un', t: 'Une seule pile, donc toujours pareil', retour: 'La pile est la même, mais chaque tour ajoute son petit aimant : les tours comptent aussi.' },
            { v: 'plus', t: 'Un peu plus, sans savoir combien' },
          ],
          reponse: C.trombones(100, 1, true), reveler: () => app.bobine.regler({ tours: 100, piles: 1, clou: true }),
        }, { bloques: app.bobine.commandes });
      },
      actions: {
        peu: (app) => app.bobine.regler({ tours: 20, piles: 1, clou: true }),
        beaucoup: (app) => app.bobine.regler({ tours: 100, piles: 1, clou: true }),
        deux: (app) => app.bobine.regler({ tours: 100, piles: 2, clou: true }),
      },
    },
    {
      titre: 'Le clou de fer, un amplificateur',
      texte: `<p>Dans presque tous les électroaimants, le fil est enroulé autour d'un morceau de fer : un clou, une vis, un fer à cheval.</p>
        <p>Pourquoi ? Le fer « attrape » le champ magnétique et le concentre : l'aimant devient bien plus fort ${src('coeurFer')}. Le fer devient lui-même un aimant… tant que le courant passe.</p>
        <p>Une hypothèse : on garde 100 tours et 1 pile, et on enlève le clou.</p>
        <div data-hypothese="clou"></div>
        <div data-quand="hypothese-clou" class="cache"><p>Le fer du clou devient lui-même un aimant : il renforce énormément la bobine.</p></div>
        <p class="etiquette">Le fer, c'est l'élément n° 26 : <a href="${FICHE_FER}">sa fiche</a>. Le fil est en cuivre : <a href="${FICHE_CUIVRE}">fiche du cuivre</a>, un des métaux qui conduisent le mieux l'électricité.</p>`,
      entree: (app, livre) => {
        bobine(app, livre);
        app.bobine.regler({ tours: 100, piles: 1, clou: true });
        const avec = C.trombones(100, 1, true), sans = C.trombones(100, 1, false);
        avantDeVoir(livre, {
          id: 'clou', question: `Avec le clou, ${avec} trombones. Et si on enlève le clou ?`,
          rappel: 'Le fer « attrape » le champ magnétique et le concentre.',
          choix: [{ v: 'plus', t: 'Plus de trombones', icone: '⬆️' }, { v: 'pareil', t: 'Pareil', icone: '⏸️' }, { v: 'moins', t: 'Moins', icone: '⬇️' }],
          pourquoi: [
            { v: 'fer', t: 'Sans le fer, le champ n\'est plus concentré', juste: true },
            { v: 'fil', t: 'C\'est le fil qui fait l\'aimant, pas le clou', retour: 'C\'est vrai que le fil fait l\'aimant… mais le fer le rend bien plus fort.' },
            { v: 'leger', t: 'Sans le clou, la bobine est plus légère : elle porte plus', retour: 'Le poids de la bobine ne change pas ce qu\'elle attire : c\'est le fer qui renforce l\'aimant.' },
          ],
          reponse: 'moins', reveler: () => app.bobine.regler({ clou: false }),
          expliquer: () => `Sans le clou : <b>${sans}</b> trombone${sans > 1 ? 's' : ''} seulement, au lieu de ${avec}.`,
          apres: (b) => { if (b.pari === 'moins') livre.reussir('clou'); },
        }, { bloques: app.bobine.commandes });
      },
    },
    {
      titre: 'Un plafond : la saturation',
      texte: `<p>Alors, avec 1 000 tours et 10 piles, on soulève une voiture ?</p>
        <p>Le graphique de droite montre notre modèle avec 2 piles, pour 0 à 200 tours. Il est caché : d'abord une hypothèse.</p>
        <div data-hypothese="plafond"></div>
        <div data-quand="hypothese-plafond" class="cache">
        <p>Le fer a une limite. Quand tous ses petits aimants intérieurs sont alignés, il est « plein » : ajouter du courant ne le rend presque plus fort ${src('saturation')}. On appelle ça la ${SATURATION}.</p>
        <p>Sur le graphique, les points montent, puis restent sur une ligne plate.</p>
        <button class="montre" data-action="lire">Lis-moi le point à 150 tours</button></div>`,
      entree: (app, livre) => courbe(app, livre),
      actions: { lire: (app) => app.courbe.lire(150) },
    },
    {
      chapitre: 'Histoire',
      titre: 'Sturgeon et Henry',
      texte: `<p>Le premier électroaimant est fabriqué par l'Anglais William Sturgeon en ${F.sturgeon.v} ${src('sturgeon')}. Un fer à cheval avec environ ${F.sturgeonTours.v} tours de fil de cuivre nu ${src('sturgeonTours')}.</p>
        <p>Il pèse environ ${F.sturgeonPoids.v[0]} grammes et soulève environ ${F.sturgeonPoids.v[1]} kilos ${src('sturgeonPoids')} : à peu près <b>${nombre(poidsFois, 0)} fois son poids</b> (${F.sturgeonPoids.v[1]} kg = ${nombre(F.sturgeonPoids.v[1] * 1000, 0)} g, et ${nombre(F.sturgeonPoids.v[1] * 1000, 0)} ÷ ${F.sturgeonPoids.v[0]} = ${nombre(poidsFois, 0)}).</p>
        <p>Son problème : le fil nu ne peut faire qu'une couche, sinon les tours se touchent. L'Américain Joseph Henry, à partir de ${F.henryDebut.v} ${src('henryDebut')}, entoure son fil de soie : il peut faire des milliers de tours, en plusieurs couches. Un de ses aimants porte ${F.henry.v[1]} kg ${src('henry')}, le poids d'une petite voiture !</p>
        <p>C'est pour ça que le fil des bobines d'aujourd'hui est recouvert d'un vernis : le courant doit faire tous les tours, pas couper au plus court.</p>`,
      entree: (app) => histoire(app),
    },
    {
      chapitre: 'Partout',
      titre: 'La sonnette qui s\'éteint toute seule',
      texte: `<p>Les électroaimants sont cachés partout : sonnettes, haut-parleurs, serrures électriques, moteurs…</p>
        <p>La sonnette d'autrefois est très maligne. Le courant passe par la lame de fer elle-même. L'aimant attire la lame → la lame quitte le contact → le courant est coupé → l'aimant s'éteint → le ressort ramène la lame → le courant repasse… et ça recommence très vite : <i>drrrring</i> !</p>
        <p>Henry a aussi inventé le <b>relais</b> vers ${F.relaisHenry.v} ${src('relaisHenry')} : un petit électroaimant qui ferme un autre interrupteur. Un petit courant en commande un gros.</p>
        <button class="montre" data-action="sonner">Fais sonner</button>
        <div data-quand="ding" class="cache"><p>Ding ! Chaque coup, c'est l'aimant qui s'allume et s'éteint tout seul.</p></div>`,
      entree: (app, livre) => sonnette(app, livre),
      sortie: (app) => app.vider(),
      actions: { sonner: (app) => app.sonnette.appuyer(true) },
    },
    {
      titre: 'À toi de jouer',
      texte: `<p>Un électroaimant, ça se fabrique à la maison avec un clou, du fil et une pile. La fiche <a href="livre.html?l=robots/fabriquer-electroaimant">Fabriquer un électroaimant</a> explique tout, pas à pas.</p>
        ${securite(`Une bobine branchée sur une pile, c'est presque un court-circuit : le fil et la pile <b>chauffent</b> vite ${src('courtCircuitChaud')}. On ne laisse le courant que quelques secondes, avec une seule petite pile, et jamais sur une prise du mur. Lis d'abord <a href="livre.html?l=robots/securite">la sécurité</a>.`)}
        <p>Un inconvénient à retenir : l'électroaimant a besoin de courant <b>tout le temps</b> pour rester aimanté ${src('avantage')}. Il vide la pile.</p>
        <p>Le livre suivant fait <b>tourner</b> des électroaimants : <a href="livre.html?l=robots/moteur">Comment tourne un moteur</a>.</p>`,
      entree: (app, livre) => bobine(app, livre),
    },
  ],
};
