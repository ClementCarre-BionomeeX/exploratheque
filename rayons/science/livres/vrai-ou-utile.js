// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « Vrai ou utile ? » : un modèle n'est jamais vrai, il est plus ou moins utile selon la question.
// Trois Terres (plate, boule, aplatie), Newton et la relativité (la règle des vitesses, le GPS), les atomes,
// les critères d'un bon modèle et le jeu « quel modèle pour quelle tâche ? ».
// Suite du livre « Tous les modèles sont faux… » (livres/modeles.js) : on réutilise ses dessins et ses sources.
import { el, nombre } from '../../../commun/outils.js';
import { appli, graphe, s } from '../modeles/dessins.js';
import { F as FM, src as srcM } from '../modeles/faits.js';
import { F, src } from '../utile/faits.js';
import * as C from '../utile/calculs.js';

const mot = (m, def) => `<span class="mot" data-def="${def}">${m}</span>`;
const MODELE = mot('modèle', 'Une recette simplifiée qui imite un morceau du monde pour prédire ce qui va se passer. Elle oublie volontairement des détails.');
const RELATIVITE = mot('relativité', `La théorie d\'Albert Einstein, commencée en ${F.einstein.v}. Elle dit entre autres que le temps ne passe pas pareil pour tout le monde : une horloge qui file très vite, ou qui est loin de la Terre, n\'avance pas au même rythme que la tienne.`);
const LUMIERE = mot('vitesse de la lumière', 'La lumière parcourt environ 300 000 km en une seconde : sept fois et demie le tour de la Terre ! Rien ne va plus vite.');
const SATELLITE = mot('satellite', 'Une machine qui tourne autour de la Terre, très haut, sans tomber : elle va si vite que la Terre « se dérobe » sous elle.');
const LIVRE_MODELES = 'livre.html?l=science/modeles';
const ATELIER = 'livre.html?l=science/atelier-machines';
const VERS = (p) => `${LIVRE_MODELES}#p${p}`; // pages du livre « Tous les modèles sont faux… »

// ====================================================================
//  Page 1 : vrai ? utile ? (le plan du bus)
// ====================================================================
function planBus(app, livre) {
  app.vider(); app.titre('Le plan de la ligne de bus');
  const etat = { vue: 'plan', vus: new Set() };
  const S = s('svg', { class: 'dessin-sci vu-plan', viewBox: '0 0 400 230', role: 'img', 'aria-label': 'le plan d\'une ligne de bus, et les vraies rues de la ville' });
  const ARRETS = [['École', 40, 190], ['Piscine', 120, 190], ['Marché', 200, 110], ['Parc', 280, 110], ['Gare', 360, 40]];
  const VRAIS = [[30, 200], [150, 170], [175, 60], [215, 75], [372, 26]];
  function dessiner() {
    S.replaceChildren(s('rect', { x: 0, y: 0, width: 400, height: 230, class: etat.vue === 'plan' ? 'fond-carte' : 'fond-terrain' }));
    if (etat.vue === 'rues') {
      // les vraies rues : elles tournent, montent, font des détours
      S.append(s('path', { d: 'M30,200 C70,230 120,150 150,170 S160,80 175,60 C190,40 200,90 215,75 C260,20 300,120 340,60 S365,30 372,26', class: 'vu-rue' }));
      VRAIS.forEach(([x, y], i) => S.append(s('circle', { cx: x, cy: y, r: 7, class: 'vu-arret' }), s('text', { x: i === 4 ? x - 10 : x + 9, y: i === 4 ? y + 4 : y - 9, 'text-anchor': i === 4 ? 'end' : 'start', class: 'etiquette-sci', texte: ARRETS[i][0] })));
      S.append(s('text', { x: 200, y: 18, 'text-anchor': 'middle', class: 'etiquette-sci', texte: 'les vraies rues (vues d\'en haut)' }));
    } else {
      S.append(s('polyline', { points: ARRETS.map(([, x, y]) => `${x},${y}`).join(' '), class: 'vu-ligne' }));
      ARRETS.forEach(([n, x, y]) => S.append(s('circle', { cx: x, cy: y, r: 8, class: 'vu-arret' }), s('text', { x, y: y + 24, 'text-anchor': 'middle', class: 'etiquette-sci', texte: n })));
      S.append(s('text', { x: 200, y: 18, 'text-anchor': 'middle', class: 'etiquette-sci', texte: 'le plan affiché dans le bus' }));
    }
  }
  const reponse = el('div', { class: 'q-sci' }, 'Touche une question.');
  const QUESTIONS = [
    { id: 'vrai', t: '🤔 Ce plan est-il VRAI ?', vue: 'rues', r: '<b>Non !</b> Les rues ne sont pas droites, les arrêts ne sont pas à égale distance, la gare n\'est pas si loin. Le plan a tout simplifié. Il est <b>faux</b>… comme tous les modèles.' },
    { id: 'bus', t: '🚌 Est-il UTILE pour savoir où descendre ?', vue: 'plan', r: '<b>Oui, très !</b> Il dit dans quel ordre viennent les arrêts : c\'est tout ce qu\'il faut pour descendre au parc. Il est <b>utile</b> pour cette question.' },
    { id: 'pied', t: '🚶 Est-il UTILE pour savoir combien de temps marcher ?', vue: 'rues', r: '<b>Non.</b> Il ne montre ni les détours, ni les vraies distances. Pour marcher, il faut un autre modèle : un plan des rues. Le même modèle est <b>utile</b> pour une question et <b>inutile</b> pour une autre.' },
  ];
  const boutons = QUESTIONS.map((q) => el('button', { 'data-q': q.id, onclick: () => poser(q.id) }, q.t));
  function poser(id) {
    const q = QUESTIONS.find((x) => x.id === id);
    etat.vue = q.vue; etat.vus.add(id); dessiner();
    reponse.innerHTML = q.r;
    for (const b of boutons) b.classList.toggle('actif', b.dataset.q === id);
    if (etat.vus.size === QUESTIONS.length) { livre.signaler('deuxQuestions'); livre.reussir('bus'); }
  }
  app.corps.append(S, el('div', { class: 'rangee' }, el('button', { class: 'petit', onclick: () => { etat.vue = 'plan'; dessiner(); } }, '🗺️ Le plan'), el('button', { class: 'petit', onclick: () => { etat.vue = 'rues'; dessiner(); } }, '🏙️ Les vraies rues')),
    el('div', { class: 'vu-questions' }, ...boutons), reponse);
  dessiner();
  app.bus = { poser };
}

// ====================================================================
//  Pages 2-4 : trois Terres
// ====================================================================
const TERRES = [
  { id: 'plate', t: 'Terre plate', icone: '🟫' },
  { id: 'boule', t: 'Terre en boule', icone: '🌍' },
  { id: 'aplatie', t: 'Terre un peu aplatie', icone: '🥚' },
];
function petiteTerre(id) {
  const S = s('svg', { viewBox: '0 0 80 56', class: 'vu-mini', 'aria-hidden': 'true' });
  if (id === 'plate') S.append(s('rect', { x: 6, y: 22, width: 68, height: 12, rx: 2, class: 'vu-sol' }));
  else if (id === 'boule') S.append(s('circle', { cx: 40, cy: 28, r: 24, class: 'vu-mer' }));
  else S.append(s('ellipse', { cx: 40, cy: 28, rx: 27, ry: 20, class: 'vu-mer' })); // aplatissement exagéré pour qu'on le voie
  return S;
}
function troisTerres(app, livre, tache) {
  app.vider(); app.titre('Trois modèles de la Terre');
  const etat = { tache, d: tache === 'jardin' ? 20 : 15, h: 1.6 };
  const cartes = el('div', { class: 'vu-terres' });
  const zone = el('div', { class: 'vu-zone-terre' });
  const verdict = el('div', { class: 'vu-verdicts' });
  const onglets = el('div', { class: 'rangee' },
    ...[['jardin', '🏡 Le plan du jardin'], ['horizon', '🌊 Voir loin sur la mer'], ['gps', '🛰️ L\'altitude du GPS']].map(([id, t]) =>
      el('button', { class: `petit${id === tache ? ' actif' : ''}`, 'data-tache': id, onclick: () => choisir(id) }, t)));
  function choisir(id) {
    etat.tache = id; if (id === 'jardin') etat.d = 20; if (id === 'horizon') etat.d = 15;
    for (const b of onglets.children) b.classList.toggle('actif', b.dataset.tache === id);
    construire();
  }
  /** Un verdict par modèle : ok = suffit, trop = marche mais plus compliqué que nécessaire */
  function verdicts(liste) {
    verdict.replaceChildren(...liste.map(([id, ok, texte]) => {
      const m = TERRES.find((x) => x.id === id);
      return el('div', { class: `vu-verdict ${ok}` }, el('b', {}, `${m.icone} ${m.t} : `, ok === 'ok' ? '✔ suffit' : ok === 'trop' ? '✔ marche (plus compliqué que nécessaire)' : '✘ ne suffit pas'), el('span', { html: ` ${texte}` }));
    }));
  }
  function construire() {
    cartes.replaceChildren(...TERRES.map((m) => el('div', { class: 'vu-terre' }, petiteTerre(m.id), el('small', {}, `${m.icone} ${m.t}`))));
    zone.replaceChildren();
    if (etat.tache === 'jardin') jardin();
    else if (etat.tache === 'horizon') horizon();
    else gps();
  }
  // --- le jardin : de combien le sol descend sous une planche plate ---
  function jardin() {
    const dessin = s('svg', { viewBox: '0 0 400 120', class: 'dessin-sci', role: 'img', 'aria-label': 'une planche plate posée sur le sol courbé de la Terre' });
    const lecture = el('div', { class: 'grands-sci' });
    const curseur = el('input', { type: 'range', min: 0, max: 100, step: 1, value: 0, 'aria-label': 'longueur du terrain', oninput: (e) => { etat.d = 20 * 500 ** (+e.target.value / 100); maj(); } });
    function maj() {
      const b = C.bosse(etat.d);
      const vu = Math.min(70, 4 + Math.log10(1 + b * 1e4) * 14); // le creux est EXAGÉRÉ pour qu'on le voie (échelle « ×10 »)
      dessin.replaceChildren(s('path', { d: `M20,40 Q200,${40 + 2 * vu} 380,40 L380,118 L20,118 Z`, class: 'vu-sol' }),
        s('rect', { x: 20, y: 30, width: 360, height: 8, class: 'vu-planche-r' }),
        s('text', { x: 200, y: 22, 'text-anchor': 'middle', class: 'etiquette-sci', texte: 'une planche parfaitement plate (le creux est exagéré)' }));
      const mm = b * 1000;
      lecture.innerHTML = `<div>longueur du terrain<b>${etat.d < 1000 ? `${nombre(etat.d, 0)} m` : `${nombre(etat.d / 1000, 1)} km`}</b></div><div>au bout, le sol est plus bas de<b>${mm < 10 ? `${C.deuxChiffres(mm)} mm` : mm < 1000 ? `${nombre(mm / 10, 0)} cm` : `${nombre(b, 1)} m`}</b></div>`;
      const plateOk = b < 0.01; // moins d'un centimètre : invisible pour un plan dessiné à la main
      verdicts([['plate', plateOk ? 'ok' : 'non', plateOk ? 'la Terre plate se trompe de moins d\'un centimètre : personne ne le verra sur ton plan.' : 'sur une si grande distance, la courbe de la Terre se voit sur le plan.'],
        ['boule', plateOk ? 'trop' : 'ok', 'elle donne le creux exact, mais il faut des calculs pour rien.'],
        ['aplatie', 'trop', 'encore plus de calculs, pour la même chose.']]);
      livre.signaler('jardin', { d: etat.d, b });
    }
    zone.append(dessin, el('label', { class: 'rangee' }, 'Longueur :', curseur), lecture);
    app.terre = { ...app.terre, longueur(m) { etat.d = m; curseur.value = 100 * Math.log(m / 20) / Math.log(500); maj(); } };
    maj();
  }
  // --- l'horizon : le bateau dont le bas se cache derrière la courbe de la mer ---
  function horizon() {
    const dessin = s('svg', { viewBox: '0 0 400 170', class: 'dessin-sci', role: 'img', 'aria-label': 'un bateau au loin sur la mer, dont le bas est caché par la courbe de la Terre' });
    const lecture = el('div', { class: 'grands-sci' });
    const curseur = el('input', { type: 'range', min: 1, max: 30, step: 1, value: etat.d, 'aria-label': 'distance du bateau en kilomètres', oninput: (e) => { etat.d = +e.target.value; maj(); } });
    const yeux = el('div', { class: 'rangee' }, 'Tes yeux sont à :',
      ...[[1.6, '1,6 m (debout sur la plage)'], [10, '10 m (en haut d\'un phare)']].map(([h, t]) => el('button', { class: `petit${h === etat.h ? ' actif' : ''}`, 'data-h': h, onclick: (e) => { etat.h = h; for (const b of e.target.parentNode.querySelectorAll('button')) b.classList.toggle('actif', +b.dataset.h === h); maj(); } }, t)));
    function maj() {
      const cacheM = C.cache(etat.d, etat.h), hor = C.horizonKm(etat.h);
      const BATEAU = 30; // m : la hauteur du bateau dessiné (réglage du dessin)
      // ce que tu vois : l'horizon est une ligne ; tout ce qui est plus bas que « caché » passe derrière la mer
      const HOR = 112, H = 90, xB = 250; // 30 m = 90 px (le bateau est grossi)
      const cachePx = (Math.min(BATEAU, cacheM) / BATEAU) * H, base = HOR + cachePx;
      const bateau = s('g', {},
        s('path', { d: `M${xB - 30},${base - 0.25 * H} L${xB + 30},${base - 0.25 * H} L${xB + 20},${base} L${xB - 20},${base} Z`, class: 'vu-bateau' }),
        s('line', { x1: xB, y1: base - 0.25 * H, x2: xB, y2: base - H, class: 'vu-mat' }),
        s('path', { d: `M${xB + 3},${base - H + 5} L${xB + 32},${base - 0.3 * H} L${xB + 3},${base - 0.3 * H} Z`, class: 'vu-voile' }));
      dessin.replaceChildren(s('rect', { x: 0, y: 0, width: 400, height: 170, class: 'vu-ciel' }), bateau,
        s('rect', { x: 0, y: HOR, width: 400, height: 170 - HOR, class: 'vu-mer' }),
        cachePx > 0 ? s('rect', { x: xB - 32, y: HOR, width: 64, height: cachePx, class: 'vu-bateau-cache' }) : null,
        s('text', { x: 8, y: 18, class: 'etiquette-sci', texte: `👀 ce que tu vois, le bateau à ${nombre(etat.d, 0)} km (grossi)` }),
        s('text', { x: 8, y: HOR - 4, class: 'etiquette-sci', texte: 'horizon' }),
        cachePx > 0 ? s('text', { x: xB + 40, y: HOR + Math.min(cachePx, 40) / 2 + 10, class: 'etiquette-sci', texte: `caché : ${nombre(cacheM, cacheM < 10 ? 1 : 0)} m` }) : null);
      lecture.innerHTML = `<div>distance du bateau<b>${nombre(etat.d, 0)} km</b></div><div>ton horizon est à<b>${nombre(hor, 1)} km</b></div><div>caché derrière la mer<b>${cacheM < 0.05 ? 'rien' : `${nombre(cacheM, cacheM < 10 ? 1 : 0)} m`}</b></div>`;
      verdicts([['plate', 'non', `elle dit qu'on verrait <b>tout</b> le bateau, même très loin. Faux : ${cacheM < 0.05 ? 'ici il est encore avant l\'horizon, mais plus loin' : `ici, ${nombre(cacheM, cacheM < 10 ? 1 : 0)} m sont cachés, et`} le bas disparaît en premier.`],
        ['boule', 'ok', 'elle prédit l\'horizon et la partie cachée.'],
        ['aplatie', 'trop', 'presque le même résultat, avec plus de calculs.']]);
      livre.signaler('horizon', { d: etat.d, h: etat.h, cacheM });
    }
    zone.append(dessin, el('label', { class: 'rangee' }, 'Le bateau est à :', curseur), yeux, lecture,
      el('p', { class: 'etiquette' }, 'Le bateau mesure 30 m de haut, du bas de la coque au haut du mât. La partie en pointillés est cachée derrière la courbe de la mer.'));
    app.terre = { ...app.terre, bateau(d, h) { etat.d = d; etat.h = h; curseur.value = d; for (const b of yeux.querySelectorAll('button')) b.classList.toggle('actif', +b.dataset.h === h); maj(); } };
    maj();
  }
  // --- le GPS : la boule se trompe sur l'altitude ---
  function gps() {
    const dessin = s('svg', { viewBox: '0 0 400 228', class: 'dessin-sci', role: 'img', 'aria-label': 'la Terre en boule et la Terre aplatie, l\'une sur l\'autre' });
    const EX = 60; // l'écart est exagéré 60 fois pour qu'on le voie
    const rx = 90 * (1 + EX * (C.erreurBouleEquateur() / 6371)), ry = 90 * (1 - EX * (C.erreurBoulePoles() / 6371));
    dessin.append(s('circle', { cx: 200, cy: 105, r: 90, class: 'vu-boule-trait' }), s('ellipse', { cx: 200, cy: 105, rx, ry, class: 'vu-aplatie-trait' }),
      s('text', { x: 200, y: 105 - ry + 18, 'text-anchor': 'middle', class: 'etiquette-sci', texte: 'pôle Nord' }),
      s('text', { x: 200 + rx + 4, y: 100, class: 'etiquette-sci', texte: 'équateur' }),
      s('text', { x: 8, y: 222, class: 'etiquette-sci bleu', texte: '— la boule' }), s('text', { x: 100, y: 222, class: 'etiquette-sci vert', texte: '— la Terre aplatie (écart exagéré 60 fois)' }));
    const t = el('table', { class: 'vu-table' },
      el('tr', {}, el('th', {}, ''), el('th', {}, 'au pôle'), el('th', {}, 'à l\'équateur')),
      el('tr', {}, el('th', {}, '🥚 aplatie (celle du GPS)'), el('td', {}, `${nombre(F.wgs84b.v / 1000, 0)} km`), el('td', {}, `${nombre(F.wgs84a.v[1] / 1000, 0)} km`)),
      el('tr', {}, el('th', {}, '🌍 boule'), el('td', {}, `${nombre(F.rayonMoyen.v, 0)} km`), el('td', {}, `${nombre(F.rayonMoyen.v, 0)} km`)),
      el('tr', {}, el('th', {}, 'la boule se trompe de'), el('td', { class: 'vu-gros' }, `${nombre(C.erreurBoulePoles(), 0)} km`), el('td', { class: 'vu-gros' }, `${nombre(C.erreurBouleEquateur(), 0)} km`)));
    zone.append(dessin, el('p', { class: 'etiquette' }, 'Distance du centre de la Terre jusqu\'au sol :'), t);
    verdicts([['plate', 'non', 'un GPS travaille sur toute la Terre : impossible avec une Terre plate.'],
      ['boule', 'non', `elle place le sol jusqu'à ${nombre(C.erreurBoulePoles(), 0)} km trop haut ou trop bas. Ton GPS te mettrait dans le ciel ou sous terre !`],
      ['aplatie', 'ok', 'c\'est celle du GPS (son nom : WGS 84).']]);
    livre.signaler('gps');
  }
  app.corps.append(cartes, onglets, zone, verdict);
  app.terre = { choisir };
  construire();
}

// ====================================================================
//  Pages 5-7 : la règle des vitesses (Newton contre la relativité)
// ====================================================================
const POUR_CENT = (beta) => C.retard(beta) * 100;
function vitesses(app, livre, { defi = false, etapes = false } = {}) {
  app.vider(); app.titre('La règle des vitesses : Newton ou la relativité ?');
  const etat = { beta: livre.lire('beta', C.VITESSES[2].beta), etape: 0, gagne: false };
  const curseur = el('input', { type: 'range', min: 0, max: 1000, step: 1, value: C.curseurDeBeta(etat.beta), class: 'vu-curseur', 'aria-label': 'vitesse',
    oninput: (e) => { regler(C.betaDuCurseur(+e.target.value), false); } });
  const boutons = el('div', { class: 'vu-arrets' }, ...C.VITESSES.map((v) => el('button', { class: 'petit', 'data-v': v.id, title: v.nom, onclick: () => regler(v.beta) }, `${v.icone} ${v.court}`)));
  const panneau = el('div', { class: 'vu-panneau' });
  const defiBoite = defi ? el('div', { class: 'encadre defi' }) : null;
  const G = graphe({ largeur: 560, hauteur: 300, x: { min: 0, max: 100, titre: 'vitesse (en % de la vitesse de la lumière)', format: (v) => `${nombre(v, 0)} %` }, y: { min: 0, max: 100, titre: 'retard de l\'horloge (%)', format: (v) => `${nombre(v, 0)} %` },
    aide: [
      'De gauche à droite : la vitesse. Tout à gauche (0 %), on est immobile. Tout à droite (100 %), on irait aussi vite que la lumière.',
      'De bas en haut : le retard de l\'horloge du voyageur, selon la relativité. 0 % : elle avance comme la tienne (c\'est ce que dit Newton). 50 % : elle avance deux fois moins vite.',
      'La ligne grise tout en bas, c\'est Newton : pour lui, jamais de retard. La courbe bleue, c\'est la relativité. L\'écart entre les deux = l\'erreur de Newton.',
      'Toutes nos machines (même la sonde Parker, la plus rapide) sont collées contre le 0 tout à gauche : à cet endroit, les deux courbes sont l\'une sur l\'autre.',
      'Le point rouge, c\'est la vitesse choisie avec le curseur. Touche la courbe pour lire une valeur.'] });
  function dessiner() {
    G.effacer();
    // Newton : toujours 0
    G.couche.append(s('line', { x1: G.X(0), x2: G.X(100), y1: G.Y(0), y2: G.Y(0), class: 'vu-newton' }));
    // la relativité : un quart de cercle !
    let d = '';
    for (let k = 0; k <= 400; k++) { const x = (100 * k) / 400; d += `${k ? 'L' : 'M'}${G.X(x)},${G.Y(POUR_CENT(x / 100))}`; }
    G.couche.append(s('path', { d, class: 'courbe-bleue vu-courbe', onclick: (e) => lireCourbe(e) }));
    // la zone de nos machines
    const xm = G.X(0.5);
    G.couche.append(s('rect', { x: G.X(0) - 2, y: G.Y(0) - 26, width: xm - G.X(0) + 4, height: 30, class: `vu-zone-machines${etat.etape === 4 ? ' brille' : ''}` }),
      s('text', { x: G.X(0) + 8, y: G.Y(0) - 32, class: 'etiquette-sci', texte: '← toutes nos machines sont collées ici' }));
    const lhc = C.VITESSES.find((v) => v.id === 'lhc');
    G.couche.append(s('circle', { cx: G.X(lhc.beta * 100), cy: G.Y(POUR_CENT(lhc.beta)), r: 5, class: 'point-gris' }),
      s('text', { x: G.X(lhc.beta * 100) - 8, y: G.Y(POUR_CENT(lhc.beta)) + 16, 'text-anchor': 'end', class: 'etiquette-sci', texte: '⚛️ les protons' }));
    if (etat.etape === 1) G.couche.append(s('line', { x1: G.X(0), x2: G.X(100), y1: G.Y(0) + 2, y2: G.Y(0) + 2, class: 'vu-surligne' }));
    if (etat.etape === 2) G.couche.append(s('line', { x1: G.X(0) - 2, x2: G.X(0) - 2, y1: G.Y(0), y2: G.Y(100), class: 'vu-surligne' }));
    if (etat.etape === 3) G.couche.append(s('path', { d, class: 'vu-surligne' }));
    // le point choisi
    const x = etat.beta * 100, y = POUR_CENT(etat.beta);
    G.couche.append(s('line', { x1: G.X(x), x2: G.X(x), y1: G.Y(0), y2: G.Y(y), class: 'repere-sci' }), s('circle', { cx: G.X(x), cy: G.Y(y), r: 7, class: 'vu-point' }));
  }
  function lireCourbe(e) {
    const r = G.S.getBoundingClientRect();
    const xv = Math.max(0, Math.min(100, ((e.clientX - r.left) / r.width * 560 - 58) / (560 - 58 - 14) * 100));
    G.lire(`À <b>${nombre(xv, 0)} %</b> de la vitesse de la lumière, l'horloge du voyageur prend <b>${C.pourcentLisible(POUR_CENT(xv / 100))}</b> de retard. Newton dit : 0 %.`);
  }
  function majPanneau() {
    const b = etat.beta, p = POUR_CENT(b), k = C.versKmh(b * 1 * F.c.v);
    const proche = C.VITESSES.find((v) => Math.abs(v.beta / b - 1) < 1e-9); // un bouton touché (pas le curseur)
    const lignes = [
      `<div class="vu-vitesse">${proche ? `${proche.icone} ${proche.nom} : ` : ''}<b>${C.vitesseLisible(k)}</b> <small>(${C.pourcentLisible(b * 100)} de la vitesse de la lumière)</small></div>`,
      `<div class="vu-deux"><div class="vu-newton-boite"><b>🍎 Newton dit :</b> l'horloge du voyageur avance exactement comme la tienne. Retard : 0.</div>
       <div class="vu-relat-boite"><b>⏱️ La relativité dit :</b> ${p < 1 ? `elle prend <b>${C.dureeLisible(C.retardParJour(b))}</b> de retard par jour.` : `pendant que ta montre fait une journée, la sienne n'avance que de <b>${C.dureeLisible(C.JOUR / C.gamma(b))}</b>.`}</div></div>`,
      `<div class="vu-ecart">Écart entre les deux recettes : <b>${C.pourcentLisible(p)}</b></div>`,
      p < 1 ? `<div class="etiquette">Pour que l'horloge prenne <b>1 seconde</b> de retard, il faudrait voyager à cette vitesse pendant <b>${C.anneesLisibles(C.anneesPourUneSeconde(b))}</b>.</div>`
        : `<div class="etiquette">Quand ta montre avance d'<b>1 heure</b>, celle du voyageur n'avance que de <b>${C.dureeLisible(C.secondesPourUneHeure(b))}</b>.</div>`,
    ];
    panneau.innerHTML = lignes.join('');
    for (const x of boutons.children) x.classList.toggle('actif', proche?.id === x.dataset.v);
    if (defi) {
      const ok = p >= 9 && p <= 11;
      defiBoite.innerHTML = ok || etat.gagne ? `🎉 Trouvé ! Vers <b>${nombre(b * 100, 0)} %</b> de la vitesse de la lumière, Newton se trompe d'environ 10 %. C'est plus de ${nombre(b * F.c.v / 1000, 0)} km par seconde : aucune machine humaine n'en approche.`
        : 'À toi : bouge le curseur pour que <b>Newton se trompe d\'environ 10 %</b> (entre 9 et 11 %).';
      if (ok && !etat.gagne) { etat.gagne = true; livre.reussir('dix'); livre.signaler('dix', { beta: b }); }
    }
  }
  function regler(beta, bougerCurseur = true) {
    etat.beta = beta; livre.garder('beta', beta);
    if (bougerCurseur) curseur.value = C.curseurDeBeta(beta);
    majPanneau(); dessiner(); livre.signaler('vitesse', { beta });
  }
  function etape(n) {
    etat.etape = n; dessiner();
    const textes = ['',
      'Étape 1 — <b>la ligne du bas</b> : la vitesse. Elle va de 0 (immobile) à 100 % (la vitesse de la lumière).',
      'Étape 2 — <b>la ligne de gauche</b> : le retard de l\'horloge. 0 % : pas de retard. 100 % : l\'horloge serait arrêtée.',
      'Étape 3 — <b>la courbe bleue</b> : la relativité. Elle reste collée au sol longtemps, puis monte d\'un coup près de la vitesse de la lumière. Newton, lui, reste au sol (ligne grise).',
      'Étape 4 — <b>nos machines</b> : vélo, voiture, avion, fusée, même la sonde Parker… tout est dans le petit cadre tout à gauche. Là, les deux recettes sont d\'accord.'];
    G.lire(textes[n]);
    livre.signaler(`etape${n}`);
  }
  app.corps.append(el('div', { class: 'vu-reglage' }, el('label', { class: 'rangee' }, '🐢', curseur, '⚡'), boutons), panneau, ...(defiBoite ? [defiBoite] : []), G.boite);
  regler(etat.beta);
  if (etapes) G.boite.querySelector('details')?.setAttribute('open', '');
  app.vitesses = { regler, etape, etat };
}

// ====================================================================
//  Page 8 : le GPS a besoin de la relativité
// ====================================================================
function gpsHorloges(app, livre) {
  app.vider(); app.titre('Les horloges du GPS');
  const etat = { jours: 1, corrige: false };
  const S = s('svg', { viewBox: '0 0 400 200', class: 'dessin-sci', role: 'img', 'aria-label': 'la Terre, un satellite GPS sur son orbite, une horloge en bas et une en haut' });
  const RT = 22, RO = RT * F.gpsRayon.v[1] / F.rayonMoyen.v; // l'orbite est à l'échelle de la Terre
  S.append(s('circle', { cx: 110, cy: 100, r: RT, class: 'vu-mer' }), s('circle', { cx: 110, cy: 100, r: RO, class: 'orbite' }),
    s('text', { x: 110, y: 105, 'text-anchor': 'middle', class: 'etiquette-sci', texte: 'Terre' }),
    s('text', { x: 110 + RO * 0.7 - 11, y: 100 - RO * 0.7 + 8, class: 'vu-sat', texte: '🛰️' }),
    s('text', { x: 230, y: 50, class: 'etiquette-sci', texte: `en haut : à ${nombre(F.gpsRayon.v[0], 0)} km` }),
    s('text', { x: 230, y: 66, class: 'etiquette-sci', texte: `vitesse : ${C.vitesseLisible(C.versKmh(C.vitesseOrbite()))}` }),
    s('text', { x: 230, y: 150, class: 'etiquette-sci', texte: 'en bas : ton téléphone' }),
    s('text', { x: 230, y: 166, class: 'etiquette-sci', texte: '(Terre et orbite à l\'échelle)' }));
  const barres = el('div', { class: 'vu-barres' },
    el('div', { class: 'vu-barre-l' }, el('span', {}, '🏃 La vitesse ralentit l\'horloge'), el('i', { class: 'moins', style: `width:${(F.gpsVitesse.v / F.gpsHauteur.v) * 100}%` }), el('b', {}, `− ${nombre(F.gpsVitesse.v, 1)}`)),
    el('div', { class: 'vu-barre-l' }, el('span', {}, '⛰️ La hauteur l\'accélère'), el('i', { class: 'plus', style: 'width:100%' }), el('b', {}, `+ ${nombre(F.gpsHauteur.v, 1)}`)),
    el('div', { class: 'vu-barre-l' }, el('span', {}, '= En tout, elle avance de'), el('i', { class: 'total', style: `width:${(F.gpsTotal.v / F.gpsHauteur.v) * 100}%` }), el('b', {}, `+ ${nombre(F.gpsTotal.v, 1)}`)),
    el('p', { class: 'etiquette', html: `En millionièmes de seconde par jour ${src('gpsTotal')}. Notre propre calcul (vitesse de ${nombre(C.vitesseOrbite() / 1000, 2)} km/s, rayons de la Terre et de l'orbite) donne − ${nombre(C.gpsEffetVitesse(), 1)}, + ${nombre(C.gpsEffetHauteur(), 1)}, en tout + ${nombre(C.gpsTotal(), 1)} : presque pareil !` }));
  const carte = s('svg', { viewBox: '0 0 400 120', class: 'dessin-sci vu-carte-gps', role: 'img', 'aria-label': 'où le GPS croit que tu es' });
  const lecture = el('div', { class: 'grands-sci' });
  const curseur = el('input', { type: 'range', min: 0, max: 7, step: 1, value: etat.jours, 'aria-label': 'nombre de jours', oninput: (e) => { etat.jours = +e.target.value; maj(); } });
  const bascule = el('button', { class: 'vert', onclick: () => { etat.corrige = !etat.corrige; maj(); } });
  function maj() {
    const km = etat.corrige ? 0 : etat.jours * F.gpsKm.v;
    const ECH = 340 / (7 * F.gpsKm.v); // px par km
    carte.replaceChildren(s('rect', { x: 0, y: 0, width: 400, height: 120, class: 'fond-terrain' }),
      ...[0, 20, 40, 60, 80].map((k) => s('g', {}, s('line', { x1: 30 + k * ECH, x2: 30 + k * ECH, y1: 92, y2: 100, class: 'axe-noir' }), s('text', { x: 30 + k * ECH, y: 114, 'text-anchor': 'middle', class: 'etiquette-sci', texte: `${k} km` }))),
      s('line', { x1: 30, x2: 30 + 80 * ECH, y1: 96, y2: 96, class: 'axe-noir' }),
      s('text', { x: 30, y: 60, 'text-anchor': 'middle', class: 'vu-emoji', texte: '🏠' }),
      s('text', { x: 30, y: 30, 'text-anchor': 'middle', class: 'etiquette-sci', texte: 'tu es ici' }),
      s('circle', { cx: 30 + km * ECH, cy: 52, r: 9, class: 'vu-point' }),
      km ? s('text', { x: Math.min(330, Math.max(110, 30 + km * ECH)), y: 30, 'text-anchor': 'middle', class: 'etiquette-sci rouge', texte: 'le GPS croit que tu es là' }) : s('text', { x: 60, y: 56, class: 'etiquette-sci vert', texte: '✔ le GPS te trouve au bon endroit' }));
    lecture.innerHTML = `<div>jours sans correction<b>${etat.corrige ? '—' : etat.jours}</b></div><div>erreur du GPS<b>${etat.corrige ? 'corrigée ✔' : `${nombre(km, 0)} km`}</b></div>`;
    bascule.textContent = etat.corrige ? '✘ Enlever la relativité' : '✔ Corriger avec la relativité';
    livre.signaler('gpsJours', { jours: etat.jours, corrige: etat.corrige });
  }
  app.corps.append(S, barres, el('div', { class: 'carte-appli' }, el('b', {}, 'Et si on oubliait la relativité ?'), el('label', { class: 'rangee' }, 'Jours :', curseur), carte, lecture, bascule));
  maj();
  app.gps = { jours(n) { etat.jours = n; etat.corrige = false; curseur.value = n; maj(); }, corriger() { etat.corrige = true; maj(); } };
}

// ====================================================================
//  Page 9 : alors, Newton avait tort ?
// ====================================================================
function duel(app) {
  app.vider(); app.titre('Newton ou la relativité : qui est le plus utile ?');
  const LIGNES = [
    ['Explique la chute d\'une pomme, un ballon, un vélo', '✔', '✔'],
    ['Explique les horloges du GPS', '✘', '✔'],
    ['Explique les protons du grand accélérateur', '✘', '✔'],
    ['Se calcule avec une feuille et un crayon', '✔', '✘ (souvent très dur)'],
    ['Donne une image simple dans la tête (« pousse plus fort, ça accélère plus »)', '✔', '✘'],
    ['Utile pour réparer une voiture', '✔✔', '✔ (mais quelle galère !)'],
  ];
  app.corps.append(el('table', { class: 'vu-table vu-duel' },
    el('tr', {}, el('th', {}, ''), el('th', {}, '🍎 Newton'), el('th', {}, '⏱️ Relativité')),
    ...LIGNES.map(([q, n, r]) => el('tr', {}, el('th', {}, q), el('td', {}, n), el('td', {}, r)))),
  el('div', { class: 'q-sci' }, 'Aucune colonne n\'est « vraie ». La relativité explique plus de choses. Newton est plus simple, et il suffit pour tout ce qui va moins vite qu\'une fusée.'));
}

// ====================================================================
//  Page 10 : les atomes (renvoi au livre des modèles)
// ====================================================================
function atomes(app) {
  app.vider(); app.titre('Trois modèles de l\'atome, trois usages');
  const M = [
    { icone: '⚪', nom: 'Dalton', an: FM.daltonAn.v, utile: 'Compter les atomes d\'une molécule : l\'eau, c\'est 2 hydrogènes et 1 oxygène.', pas: 'Expliquer l\'électricité ou les couleurs.', page: 9 },
    { icone: '🪜', nom: 'Bohr', an: FM.bohr1913.v, utile: 'Comprendre pourquoi chaque métal colore la flamme (et les feux d\'artifice) à sa façon : les électrons sautent d\'un barreau à l\'autre.', pas: 'Calculer précisément les atomes plus gros que l\'hydrogène (même l\'hélium).', page: 12 },
    { icone: '☁️', nom: 'Le nuage', an: FM.schrodinger.v, utile: 'Les calculs les plus fins de la chimie.', pas: 'Se faire une image simple : il est très dur à imaginer.', page: 13 },
  ];
  app.corps.append(...M.map((m) => el('div', { class: 'carte-appli vu-atome' },
    el('div', { class: 'icone-sci' }, m.icone),
    el('div', {}, el('b', {}, `${m.nom} (${m.an})`),
      el('p', {}, '✔ Utile pour : ', m.utile), el('p', {}, '✘ Pas utile pour : ', m.pas),
      el('a', { class: 'bouton petit', href: VERS(m.page) }, '📖 Revoir ce modèle')))));
}

// ====================================================================
//  Page 11 : les critères d'un modèle utile
// ====================================================================
function criteres(app, livre) {
  app.vider(); app.titre('Quatre questions pour juger un modèle');
  const CRITERES = [
    { icone: '🔎', t: 'Explique-t-il ce qu\'on voit ?', ex: 'La Terre en boule explique pourquoi le bas des bateaux disparaît en premier. La Terre plate, non.' },
    { icone: '🔮', t: 'Prédit-il quelque chose de nouveau ?', ex: `La relativité a prédit que les horloges du GPS avanceraient : on les règle avant même de lancer les satellites ${src('gpsAvantLancement')}.` },
    { icone: '✂️', t: 'Est-il simple ?', ex: 'Newton tient en quelques lignes et donne une image dans la tête. La relativité demande des années d\'études.' },
    { icone: '🎯', t: 'Est-il adapté à MA question ?', ex: 'Pour le plan du jardin : Terre plate. Pour le GPS : Terre aplatie et relativité. Ce n\'est pas le modèle qui est bon ou mauvais, c\'est le couple modèle + question.' },
  ];
  const vus = new Set();
  const cartes = CRITERES.map((c, i) => {
    const ex = el('p', { class: 'cache', html: c.ex });
    const b = el('button', { class: 'vu-critere', 'data-i': i, onclick: () => { ex.classList.toggle('cache'); vus.add(i); if (vus.size === 4) livre.signaler('criteres'); } }, el('span', { class: 'icone-sci' }, c.icone), el('b', {}, c.t));
    return el('div', { class: 'carte-appli' }, b, ex);
  });
  app.corps.append(el('p', { class: 'etiquette' }, 'Touche une question pour voir un exemple du livre.'), ...cartes);
  app.criteres = { tout() { for (const c of cartes) c.querySelector('button').click(); } };
}

// ====================================================================
//  Page 12 : le jeu de tri « quel modèle pour quelle tâche ? »
// ====================================================================
function tri(app, livre) {
  app.vider(); app.titre('Quel modèle pour quelle tâche ?');
  const etat = { i: 0, points: 0, reponses: [] };
  const MAX = C.TACHES.length * C.POINTS.bon;
  const zone = el('div', { class: 'vu-tri' });
  const score = el('div', { class: 'grands-sci' });
  const TEXTE = {
    bon: '🎉 Oui ! C\'est le modèle <b>le plus simple qui suffit</b>.',
    tropComplique: '👍 Ça marcherait… mais c\'est <b>plus compliqué que nécessaire</b>. Un modèle plus simple suffit.',
    insuffisant: '✘ Ce modèle est <b>trop simple</b> pour cette question : il se tromperait.',
  };
  function montrer() {
    score.innerHTML = `<div>tâche<b>${Math.min(etat.i + 1, C.TACHES.length)} / ${C.TACHES.length}</b></div><div>points<b>${etat.points} / ${MAX}</b></div>`;
    if (etat.i >= C.TACHES.length) {
      const reussi = etat.points >= MAX - 4;
      zone.replaceChildren(el('div', { class: `q-sci ${reussi ? 'vu-bravo' : ''}`, html: reussi ? `🏆 Bravo : ${etat.points} points sur ${MAX} ! Tu sais choisir un modèle <b>utile</b>.` : `${etat.points} points sur ${MAX}. Relis les explications et réessaie : il faut ${MAX - 4} points.` }),
        el('button', { class: 'principal', onclick: recommencer }, '↺ Recommencer'));
      if (reussi) livre.reussir('tri');
      livre.signaler('triFini', { points: etat.points, reussi });
      return;
    }
    const t = C.TACHES[etat.i];
    const retour = el('div', { class: 'q-sci cache' });
    const suivant = el('button', { class: 'principal cache', onclick: () => { etat.i++; montrer(); } }, 'Tâche suivante ▶');
    const choix = C.FAMILLES[t.f].map((m) => el('button', { class: 'pari-sci', 'data-modele': m.id, onclick: () => {
      const j = C.juger(t, m.id);
      etat.points += C.POINTS[j]; etat.reponses.push({ tache: t.id, choix: m.id, j });
      for (const b of choix) { b.disabled = true; b.classList.toggle('vu-bon', b.dataset.modele === t.bon); b.setAttribute('aria-pressed', String(b === choix.find((x) => x.dataset.modele === m.id))); }
      retour.innerHTML = `${TEXTE[j]} ${t.pourquoi}`; retour.classList.remove('cache'); suivant.classList.remove('cache');
      score.innerHTML = `<div>tâche<b>${etat.i + 1} / ${C.TACHES.length}</b></div><div>points<b>${etat.points} / ${MAX}</b></div>`;
      livre.signaler('choix', { j });
    } }, m.t));
    zone.replaceChildren(el('div', { class: 'vu-tache' }, el('small', {}, 'La tâche :'), el('b', {}, t.t)), el('div', { class: 'rangee' }, ...choix), retour, suivant);
  }
  function recommencer() { etat.i = 0; etat.points = 0; etat.reponses = []; montrer(); }
  app.corps.append(score, zone);
  montrer();
  app.tri = {
    etat,
    /** Répond juste à la tâche en cours (pour « Montre-moi ») */
    exemple() { const t = C.TACHES[etat.i]; if (t) zone.querySelector(`button[data-modele="${t.bon}"]`)?.click(); },
    toutBien() { recommencer(); for (const t of C.TACHES) { zone.querySelector(`button[data-modele="${t.bon}"]`).click(); etat.i++; montrer(); } },
    recommencer,
  };
}

// ====================================================================
//  Pages 13-14 : l'atelier des machines et le bilan
// ====================================================================
function bilan(app) {
  app.vider(); app.titre('Le tableau des modèles');
  const L = [
    ['🟫 Terre plate', 'le plan d\'un jardin, d\'une ville', 'voir loin, voyager loin'],
    ['🌍 Terre en boule', 'l\'horizon, les grands voyages', 'l\'altitude précise d\'un GPS'],
    ['🥚 Terre aplatie', 'le GPS', 'les bosses de quelques dizaines de mètres'],
    ['🍎 Newton', 'les vélos, les voitures, les ponts, les fusées', 'les horloges du GPS, les protons'],
    ['⏱️ Relativité', 'le GPS, les protons', 'réparer une voiture simplement'],
    ['🪜 Bohr', 'les couleurs des flammes', 'les calculs précis des gros atomes'],
  ];
  app.corps.append(el('table', { class: 'vu-table vu-duel' },
    el('tr', {}, el('th', {}, 'modèle'), el('th', {}, '✔ utile pour'), el('th', {}, '✘ pas utile pour')),
    ...L.map(([m, u, p]) => el('tr', {}, el('th', {}, m), el('td', {}, u), el('td', {}, p)))),
  el('div', { class: 'q-sci' }, 'La colonne « vrai » n\'existe pas : on ne demande pas à un modèle s\'il est vrai, mais à quoi il sert.'));
}

export default {
  titre: 'Vrai ou utile ?',
  sousTitre: 'choisir le bon modèle pour la bonne question',
  monter(zone) { return appli(zone); },
  pages: [
    {
      chapitre: 'Comprendre', titre: 'Deux questions différentes',
      texte: `<p>Dans le livre <a href="${LIVRE_MODELES}">Tous les modèles sont faux…</a>, on a vu la phrase de George Box : <b>« Tous les modèles sont faux, mais certains sont utiles. »</b> ${srcM('boxLong')}</p>
        <p>Ici, on va regarder de près <b>deux questions</b> qu'on mélange souvent :</p>
        <ul><li>Est-ce que ce ${MODELE} est <b>vrai</b> ?</li><li>Est-ce que ce modèle est <b>utile</b> ?</li></ul>
        <p>À droite, le plan d'une ligne de bus. Pose-lui les trois questions.</p>
        <button class="montre" data-action="tout">Montre-moi les trois réponses</button>
        <div data-quand="deuxQuestions" class="cache"><div class="encadre retiens">« Vrai ? » : la réponse est toujours <b>non</b>, car un modèle oublie des choses exprès. « Utile ? » : <b>ça dépend de la question</b> qu'on lui pose.</div></div>`,
      entree(app, livre) { planBus(app, livre); },
      actions: { tout(app) { for (const q of ['vrai', 'bus', 'pied']) app.bus.poser(q); } },
    },
    {
      chapitre: 'Trois Terres', titre: 'La Terre plate… pour ton jardin',
      texte: `<p>Tu sais que la Terre est une boule. Pourtant, quand tu dessines le plan de ton jardin, tu le dessines <b>à plat</b> sur une feuille. Tu as tort ?</p>
        <p>À droite : une planche parfaitement plate posée sur le sol. Comme la Terre est ronde, le sol descend un tout petit peu sous la planche.</p>
        <button class="montre" data-action="jardin">Montre-moi un jardin de 20 m</button>
        <p>🤔 Pousse le curseur. À partir de quelle longueur la Terre plate commence-t-elle à se tromper de plus d'un centimètre ?</p>
        <button class="montre" data-action="ville">Montre-moi une ville de 10 km</button>
        <p>Les géomètres le disent : pour mesurer de petites surfaces, une ville par exemple, un modèle <b>plat</b> suffit ${src('terrePlate')} ${src('terreVille', 'ville')}.</p>
        <div data-quand="jardin" class="cache"><p>La Terre plate est <b>fausse</b>… et pourtant <b>utile</b> pour ton jardin : c'est le modèle le plus simple qui marche.</p></div>`,
      entree(app, livre) { troisTerres(app, livre, 'jardin'); },
      actions: { jardin(app) { app.terre.choisir('jardin'); app.terre.longueur(20); }, ville(app) { app.terre.choisir('jardin'); app.terre.longueur(10000); } },
    },
    {
      chapitre: 'Trois Terres', titre: 'La boule, pour voir loin',
      texte: `<p>Sur la plage, regarde un bateau qui s'éloigne. La Terre plate prédit qu'on le verra <b>en entier</b>, de plus en plus petit.</p>
        <p>Mais en vrai, le <b>bas</b> du bateau disparaît d'abord, caché par la courbe de la mer : la Terre en boule l'explique ${src('horizonCache')}.</p>
        <p>Un exemple de Wikipédia : tes yeux à 10 m au-dessus de la mer, un bateau à 20 km ${src('horizonBateau')} : les 6 m du bas sont cachés ${src('horizonSix')}.</p>
        <button class="montre" data-action="exemple">Montre-moi cet exemple</button>
        <button class="montre" data-action="plage">Montre-moi depuis la plage</button>
        <p><small>En vrai, l'air courbe un peu la lumière : on voit parfois un peu plus loin ${src('horizonAir', 'air')}. Encore un détail que notre modèle oublie !</small></p>`,
      entree(app, livre) { troisTerres(app, livre, 'horizon'); },
      actions: { exemple(app) { app.terre.choisir('horizon'); app.terre.bateau(20, 10); }, plage(app) { app.terre.choisir('horizon'); app.terre.bateau(15, 1.6); } },
    },
    {
      chapitre: 'Trois Terres', titre: 'La boule un peu aplatie, pour le GPS',
      texte: `<p>La Terre n'est pas une boule parfaite : elle est un peu <b>aplatie</b> aux pôles. Entre le pôle et l'équateur, la distance au centre change de ${nombre(F.rayons21.v, 0)} km ${src('rayons21')}.</p>
        <p>Ça paraît petit à côté de ${nombre(F.rayonMoyen.v, 0)} km. Mais un GPS qui doit dire à quelle hauteur tu es ne peut pas se tromper de ${nombre(C.erreurBoulePoles(), 0)} km !</p>
        <button class="montre" data-action="gps">Montre-moi</button>
        <p>Le GPS utilise donc une Terre aplatie, appelée WGS 84 ${src('wgs84Gps')}.</p>
        <p>Et cette Terre aplatie, est-elle <b>vraie</b> ? Non plus ! Le pôle Nord et le pôle Sud ne sont même pas pareils : ${nombre(F.poire.v, 0)} m de différence ${src('poire')}. Chaque modèle est plus <b>précis</b> que le précédent, aucun n'est <b>vrai</b>.</p>`,
      entree(app, livre) { troisTerres(app, livre, 'gps'); },
      actions: { gps(app) { app.terre.choisir('gps'); } },
    },
    {
      chapitre: 'Newton et Einstein', titre: 'Newton, le modèle de tous les jours',
      texte: `<p>Isaac Newton a écrit des lois pour le mouvement : par exemple, plus on pousse fort, plus ça <b>accélère</b> ${src('newtonForce')}.</p>
        <p>Avec ça, tu comprends pourquoi un vélo chargé freine moins vite, où retombe un ballon, comment construire un pont ou lancer une fusée.</p>
        <p>Mais en ${F.einstein.v}, Albert Einstein a montré que Newton se trompe ${src('einstein')} : c'est la ${RELATIVITE}. Elle dit qu'une horloge qui file vite <b>prend du retard</b> ${src('horlogeLente')}.</p>
        <p>À droite, la <b>règle des vitesses</b>. On compare ce que disent les deux recettes pour une horloge emportée par un voyageur.</p>
        <button class="montre" data-action="voiture">Montre-moi une voiture</button>
        <div data-quand="vitesse" class="cache"><p>🤔 Newton se trompe… de combien ? Regarde le nombre de zéros ! Pour réparer une voiture, cette erreur ne compte pas du tout.</p></div>`,
      entree(app, livre) { vitesses(app, livre); },
      actions: { voiture(app) { app.vitesses.regler(C.VITESSES[2].beta); } },
    },
    {
      chapitre: 'Newton et Einstein', titre: 'Plus vite, toujours plus vite',
      texte: `<p>Essaie les boutons, du vélo jusqu'aux protons. Pour les protons du grand accélérateur, qui vont presque à la ${LUMIERE}, le temps est ralenti environ ${nombre(F.lhc.v[0], 0)} fois ${src('lhc')} : là, Newton se trompe complètement.</p>
        <button class="montre" data-action="avion">Montre-moi un avion</button>
        <button class="montre" data-action="protons">Montre-moi les protons</button>
        <p>Même en avion, on a pu mesurer cet effet, avec des horloges atomiques, en ${F.hafele.v} ${src('hafele')} !</p>
        <div class="encadre defi">À toi : trouve la vitesse où <b>Newton se trompe d'environ 10 %</b>.</div>
        <div data-quand="dix" class="cache"><p>Bravo ! Il faut aller à presque la moitié de la vitesse de la lumière. Les savants le disent : Newton marche très bien tant que la vitesse reste loin de celle de la lumière ${src('newtonEn')}.</p></div>`,
      entree(app, livre) { vitesses(app, livre, { defi: true }); },
      actions: { avion(app) { app.vitesses.regler(C.VITESSES[3].beta); }, protons(app) { app.vitesses.regler(C.VITESSES[8].beta); } },
    },
    {
      chapitre: 'Newton et Einstein', titre: 'Lire le graphique pas à pas',
      texte: `<p>Sous la règle, un graphique résume tout. On le lit en quatre étapes :</p>
        <button class="montre" data-action="e1">Étape 1 : la ligne du bas</button>
        <button class="montre" data-action="e2">Étape 2 : la ligne de gauche</button>
        <button class="montre" data-action="e3">Étape 3 : la courbe</button>
        <button class="montre" data-action="e4">Étape 4 : nos machines</button>
        <div data-quand="etape4" class="cache"><p>Tu vois le problème ? Toutes nos machines sont <b>écrasées contre le 0</b>. Sur ce graphique, on ne peut même pas les séparer : la sonde Parker, la plus rapide, n'est qu'à ${C.pourcentLisible(C.VITESSES[7].beta * 100)} de la vitesse de la lumière.</p>
        <p>C'est pour ça que la règle en haut affiche les <b>nombres</b> : sur le dessin, l'erreur de Newton est trop petite pour se voir.</p></div>`,
      entree(app, livre) { vitesses(app, livre, { etapes: true }); },
      actions: { e1(app) { app.vitesses.etape(1); }, e2(app) { app.vitesses.etape(2); }, e3(app) { app.vitesses.etape(3); }, e4(app) { app.vitesses.etape(4); } },
    },
    {
      chapitre: 'Newton et Einstein', titre: 'Le GPS a besoin d\'Einstein',
      texte: `<p>Le GPS de ton téléphone écoute des ${SATELLITE}s, très haut, qui donnent l'heure très précisément. En mesurant le temps que met le signal, il calcule où tu es.</p>
        <p>Mais les horloges des satellites ne vont pas au même rythme que sur Terre : elles avancent de ${nombre(F.gps38.v, 0)} millionièmes de seconde par jour ${src('gps38')}.</p>
        <p>Ça paraît minuscule. Mais le signal va à la vitesse de la lumière : sans correction, l'erreur grandirait d'environ ${nombre(F.gpsKm.v, 0)} km chaque jour ${src('gpsKm')} !</p>
        <button class="montre" data-action="semaine">Montre-moi une semaine sans relativité</button>
        <button class="montre" data-action="corriger">Montre-moi avec la relativité</button>
        <p>Le GPS corrige ce décalage ${src('gpsCorrige')} : ici, Newton ne suffit plus.</p>`,
      entree(app, livre) { gpsHorloges(app, livre); },
      actions: { semaine(app) { app.gps.jours(7); }, corriger(app) { app.gps.corriger(); } },
    },
    {
      chapitre: 'Newton et Einstein', titre: 'Alors, Newton avait tort ?',
      texte: `<p>Newton est <b>faux</b> : la relativité explique plus de choses. Mais la relativité n'est pas « vraie » non plus : c'est un modèle, peut-être remplacé un jour.</p>
        <p>Pour réparer une voiture, qui prendrait la relativité ? Elle ne donne aucune image simple dans la tête : on ne « sent » pas un temps qui ralentit. Newton, si : « je pousse, ça accélère ».</p>
        <p>Wikipédia le dit très bien : la mécanique de Newton, <b>« tout en étant plus simple, […] fournit des résultats très voisins »</b> de ceux de la relativité, pour les vitesses faibles ${src('newtonSimple')}.</p>
        <div class="encadre retiens">La relativité est <b>plus juste</b>. Newton est <b>plus simple</b>. Le plus utile dépend de ce que tu veux faire.</div>`,
      entree(app) { duel(app); },
    },
    {
      chapitre: 'Les atomes', titre: 'Et les atomes ?',
      texte: `<p>Tu as déjà vu les modèles de l'atome dans <a href="${VERS(8)}">Tous les modèles sont faux…</a> : Dalton, Thomson, Rutherford, Bohr, le nuage.</p>
        <p>Le nuage est le meilleur aujourd'hui. Mais les barreaux de Bohr suffisent pour comprendre les couleurs des feux d'artifice : la couleur d'une flamme vient des « sauts » des électrons ${src('flammeFr')}, et chaque élément a la sienne ${src('flammeElement', 'élément')}.</p>
        <p>Bohr ne marche pourtant pas pour l'hélium ${srcM('bohrHelium')}. Pour les calculs fins, on prend le nuage.</p>
        <p><a class="bouton" href="${VERS(14)}">📖 Relire « Alors, Bohr avait tort ? »</a></p>`,
      entree(app) { atomes(app); },
    },
    {
      chapitre: 'Un bon modèle', titre: 'Qu\'est-ce qu\'un modèle utile ?',
      texte: `<p>Les scientifiques jugent un modèle avec quatre questions. Aucune ne demande « est-il vrai ? ».</p>
        <ol><li>Explique-t-il <b>ce qu'on voit</b> ?</li><li>Prédit-il quelque chose de <b>nouveau</b> ?</li><li>Est-il <b>simple</b> ?</li><li>Est-il <b>adapté à la question</b> ?</li></ol>
        <button class="montre" data-action="exemples">Montre-moi des exemples</button>
        <div data-quand="criteres" class="cache"><p>Souvent, il faut choisir : plus précis <b>ou</b> plus simple. Le bon choix dépend de la question.</p></div>`,
      entree(app, livre) { criteres(app, livre); },
      actions: { exemples(app) { app.criteres.tout(); } },
    },
    {
      chapitre: 'Un bon modèle', titre: 'Jeu : quel modèle pour quelle tâche ?',
      texte: `<p>À toi ! Pour chaque tâche, choisis le modèle <b>le plus simple qui suffit</b>.</p>
        <ul><li>Le bon : 2 points.</li><li>Un modèle qui marche mais plus compliqué que nécessaire : 1 point.</li><li>Un modèle trop simple, qui se tromperait : 0 point.</li></ul>
        <button class="montre" data-action="exemple">Montre-moi la première réponse</button>
        <div data-quand="triFini" class="cache"><p>Tu as remarqué ? Choisir un modèle trop compliqué, ce n'est pas « faux », mais c'est <b>moins utile</b> : plus long, plus difficile, et ça n'aide pas à comprendre.</p></div>`,
      entree(app, livre) { tri(app, livre); },
      actions: { exemple(app) { if (app.tri.etat.i > 0) app.tri.recommencer(); app.tri.exemple(); } },
    },
    {
      chapitre: 'À retenir', titre: 'Dans l\'atelier des machines aussi',
      texte: `<p>Dans <a href="${ATELIER}">L'atelier des machines mystères</a>, tu cherches la règle cachée d'une machine.</p>
        <div class="encadre">🔬 <b>Mode scientifique</b> : là aussi, la règle que tu trouves n'est jamais « vraie ». Elle est <b>utile pour l'instant</b> : elle marche sur tous tes essais… jusqu'au prochain essai qui la contredira peut-être. Un vrai scientifique dit « mon modèle marche pour l'instant », jamais « j'ai trouvé la vérité ».</div>
        <div class="encadre">🧪 <b>Plan d'expérience</b> : tu écris ton idée, tu prépares tous tes tests et ce que ton idée prédit, puis tu lances tout. Si ton idée résiste à tous tes tests, ça ne prouve pas qu'elle est vraie : ça la rend <b>utile pour l'instant</b>. <a href="${ATELIER}#plan">Ouvrir le plan d'expérience</a></div>
        <p><a class="bouton" href="${ATELIER}">🧪 Ouvrir l'atelier des machines</a></p>`,
      entree(app) { bilan(app); },
    },
    {
      chapitre: 'À retenir', titre: 'Ce qu\'on a appris',
      texte: `<div class="encadre retiens"><ul>
        <li>Un modèle n'est jamais <b>vrai</b> : il oublie des choses exprès.</li>
        <li>La bonne question : est-il <b>utile</b> pour ce que je veux faire ?</li>
        <li>Plusieurs modèles expliquent les mêmes choses ; certains en expliquent <b>plus</b> (la boule, la relativité, le nuage).</li>
        <li>Le plus précis n'est pas toujours le plus utile : Newton, plus simple, suffit pour réparer une voiture.</li>
        <li>Un bon modèle explique, prédit, reste simple, et répond à <b>ta</b> question.</li></ul></div>
        <p>Pour revoir comment on fabrique et teste un modèle : <a href="${LIVRE_MODELES}">Tous les modèles sont faux…</a></p>`,
      entree(app) { bilan(app); },
    },
  ],
};
