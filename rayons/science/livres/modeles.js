// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « Tous les modèles sont faux, certains sont utiles » : le pendule (droite ou racine ?), la règle et le serpent,
// les scarabées qui doublent, la carte et la colline, et les modèles de l'atome (Dalton, Thomson, Rutherford, Bohr, le nuage).
import { el, nombre, hasardGraine } from '../../../commun/outils.js';
import { appli, graphe, s, fixe, virgule, pari, figure } from '../modeles/dessins.js';
import { hypothese } from '../../../commun/hypothese.js';
import { F, V, src } from '../modeles/faits.js';
import * as C from '../modeles/calculs.js';

const mot = (m, def) => `<span class="mot" data-def="${def}">${m}</span>`;
const MODELE = mot('modèle', 'Une recette simplifiée qui imite un morceau du monde pour prédire ce qui va se passer. Elle oublie volontairement des détails.');
const PERIODE = mot('période', 'Le temps d\'un aller-retour complet du pendule : il part d\'un côté, va de l\'autre, et revient.');
const RACINE = mot('racine carrée', 'La racine carrée de 9, c\'est 3, parce que 3 × 3 = 9. Celle de 4, c\'est 2. Elle grandit de moins en moins vite : pour la doubler, il faut multiplier par 4.');
const ATELIER = 'gros-livres/atelier-chimie/';
const LEGO = `${ATELIER}#atomes`;
const CITATION_ATELIER = 'Les électrons ne tournent pas vraiment sur des cercles comme des planètes : chacun forme plutôt un nuage flou autour du noyau, plus épais là où on a le plus de chances de le trouver. Les cercles de nos dessins sont une image simple et pratique.';
const ficheH = 'livre.html?l=atomes/element&z=1&cle=atomes/element-1';
const ficheOr = 'livre.html?l=atomes/element&z=79&cle=atomes/element-79';

// ====================================================================
//  Page 1 : qu'est-ce qu'un modèle ?
// ====================================================================
function exemples(app) {
  app.vider(); app.titre('Trois modèles que tu connais déjà');
  const cartes = [
    ['🗺️', 'Une carte', 'Elle oublie les arbres, les voitures, la couleur des maisons. Elle garde les routes : c\'est pour ça qu\'on trouve son chemin.'],
    ['🌍', 'Un globe', 'Une boule pas plus grosse qu\'un ballon. Il oublie les montagnes (la Terre a l\'air lisse), mais il montre bien où sont les pays.'],
    ['🎲', 'La recette des dés', '« Chaque face a autant de chances. » Elle oublie la façon dont tu lances. Elle prédit pourtant très bien ce qui arrive sur beaucoup de lancers.'],
  ];
  app.corps.append(...cartes.map(([i, t, d]) => el('div', { class: 'carte-appli carte-exemple' }, el('div', { class: 'icone-sci' }, i), el('div', {}, el('b', {}, t), el('p', {}, d)))),
    el('blockquote', { class: 'citation-sci' }, '« Tous les modèles sont faux, mais certains sont utiles. »', el('small', {}, 'George Box, statisticien, 1987 (en anglais : « all models are wrong, but some are useful »)')));
}

// ====================================================================
//  Pages 2-4 : le pendule
// ====================================================================
const LONGUEUR_TEST = 2; // m : la corde du préau, qu'on ne mesure pas avant de prédire
function pendule(app, livre, { avecModeles = false, avecLoi = false } = {}) {
  app.vider(); app.titre(avecLoi ? 'La vraie loi du pendule' : 'Le pendule : longueur et période');
  const a = hasardGraine(17);
  const points = livre.lire('pendule', []);
  const etat = { L: 0.5, angle: 0.2, t0: performance.now() };
  // le pendule qui se balance
  const S = s('svg', { class: 'dessin-sci pendule-sci', viewBox: '0 0 240 230', role: 'img', 'aria-label': 'un pendule : une petite masse au bout d\'une ficelle' });
  const fil = s('line', { x1: 120, y1: 12, x2: 120, y2: 100, class: 'fil-sci' });
  const masse = s('circle', { cx: 120, cy: 100, r: 11, class: 'masse-sci' });
  S.append(s('rect', { x: 70, y: 4, width: 100, height: 8, class: 'support-sci' }), fil, masse);
  const balancer = () => {
    const t = (performance.now() - etat.t0) / 1000;
    const th = etat.angle * Math.cos((2 * Math.PI * t) / C.periode(etat.L));
    const lpx = 20 + etat.L * 190;
    const x = 120 + lpx * Math.sin(th), y = 12 + lpx * Math.cos(th);
    fil.setAttribute('x2', x); fil.setAttribute('y2', y); masse.setAttribute('cx', x); masse.setAttribute('cy', y);
    app.anim = requestAnimationFrame(balancer);
  };
  const etiquetteL = el('b');
  const curseur = el('input', { type: 'range', min: 0.1, max: 1, step: 0.05, value: etat.L, oninput: (e) => { etat.L = +e.target.value; etiquetteL.textContent = `${nombre(etat.L * 100, 0)} cm`; etat.t0 = performance.now(); } });
  etiquetteL.textContent = `${nombre(etat.L * 100, 0)} cm`;
  // le graphique
  const G = graphe({ largeur: 560, hauteur: 300, x: { min: 0, max: avecModeles || avecLoi ? 2.2 : 1.1, titre: 'longueur de la ficelle (mètres)', format: (v) => virgule(v, 1) }, y: { min: 0, max: avecModeles || avecLoi ? 3.6 : 2.2, titre: 'période (secondes)', format: (v) => virgule(v, 1) },
    aide: ['Un point = une mesure : sa place de gauche à droite dit la longueur de la ficelle, sa hauteur dit la période mesurée.', 'Plus un point est haut, plus le pendule est lent.', avecModeles ? 'Les courbes sont les deux recettes : la règle droite (orange) et la racine (bleue). Elles passent au plus près de tes points.' : 'Regarde si les points sont alignés comme sur une règle, ou s\'ils se courbent.', 'Touche un point pour lire sa mesure.'] });
  const info = el('div', { class: 'q-sci' });
  const zonePari = el('div');
  function dessiner() {
    G.effacer();
    const droite = C.ajusterDroite(points), racine = C.ajusterRacine(points);
    if ((avecModeles || avecLoi) && points.length >= 2) {
      const courbe = (f, classe) => { let d = ''; for (let L = 0; L <= 2.2; L += 0.02) { const v = f(L); if (v <= 3.6) d += `${d ? 'L' : 'M'}${G.X(L)},${G.Y(v)}`; } G.couche.append(s('path', { d, class: classe })); };
      if (avecModeles) { courbe(droite.f, 'courbe-orange'); courbe(racine.f, 'courbe-bleue'); }
      if (avecLoi) courbe((L) => C.periode(L), 'courbe-verte');
    }
    points.forEach((p, i) => G.couche.append(s('circle', { cx: G.X(p.L), cy: G.Y(p.T), r: 6, class: p.sien ? 'point-sien' : 'point-gris', onclick: () => G.lire(`Ficelle de <b>${nombre(p.L * 100, 0)} cm</b> : période mesurée <b>${fixe(p.T, 2)} s</b>${p.sien ? ' (ta propre mesure)' : ''}.`) })));
    if (etat.revele) G.couche.append(s('circle', { cx: G.X(LONGUEUR_TEST), cy: G.Y(etat.revele), r: 8, class: 'point-vrai' }), s('text', { x: G.X(LONGUEUR_TEST) - 8, y: G.Y(etat.revele) - 12, 'text-anchor': 'end', class: 'etiquette-sci vert', texte: `corde de 2 m : ${fixe(etat.revele, 2)} s` }));
    if (avecModeles && points.length >= 2) G.couche.append(s('line', { x1: G.X(LONGUEUR_TEST), x2: G.X(LONGUEUR_TEST), y1: G.Y(0), y2: G.Y(3.6), class: 'repere-sci' }));
  }
  function mesurer(L = etat.L) {
    const T = C.mesurePeriode(L, a);
    points.push({ L, T }); livre.garder('pendule', points.slice(-30));
    G.lire(`Ficelle de <b>${nombre(L * 100, 0)} cm</b> : 10 allers-retours en ${fixe(T * 10, 1)} s, donc une période de <b>${fixe(T, 2)} s</b>.`);
    dessiner(); livre.signaler('mesure', { n: points.length });
    if (avecModeles) majPari();
  }
  // ajouter sa propre mesure
  const champL = el('input', { type: 'number', min: 5, max: 300, step: 1, placeholder: 'cm', 'aria-label': 'longueur en centimètres' });
  const champT = el('input', { type: 'number', min: 1, max: 60, step: 0.1, placeholder: 's', 'aria-label': 'durée de 10 allers-retours en secondes' });
  const sienne = el('details', { class: 'aide-lire' }, el('summary', {}, '📓 Ajouter ma propre mesure (une ficelle et une clé)'),
    el('p', {}, 'Accroche une clé au bout d\'une ficelle, fais-la balancer doucement, et chronomètre 10 allers-retours. Note-le dans ton carnet, puis ici :'),
    el('div', { class: 'rangee' }, 'Longueur :', champL, 'cm — 10 allers-retours en', champT, 's',
      el('button', { class: 'petit', onclick: () => {
        const L = +champL.value / 100, T10 = +champT.value;
        if (!(L >= 0.05 && L <= 3 && T10 >= 1 && T10 <= 60)) { G.lire('Vérifie tes nombres : une longueur entre 5 et 300 cm, une durée entre 1 et 60 s.'); return; }
        points.push({ L, T: T10 / 10, sien: true }); livre.garder('pendule', points.slice(-30));
        G.lire(`Ta mesure : <b>${nombre(L * 100, 0)} cm</b>, période <b>${fixe(T10 / 10, 2)} s</b>. Elle est en rouge sur le graphique.`); dessiner();
      } }, 'Ajouter')));
  function majPari() {
    zonePari.replaceChildren();
    if (points.length < 3) { info.textContent = `Mesure au moins 3 longueurs différentes (tu en as ${points.length}).`; return; }
    const d = C.ajusterDroite(points).f(LONGUEUR_TEST), r = C.ajusterRacine(points).f(LONGUEUR_TEST);
    info.innerHTML = `Pour la corde de 2 m du préau : la règle droite prédit <b>${fixe(d, 2)} s</b>, la racine prédit <b>${fixe(r, 2)} s</b>.`;
    zonePari.append(pari('Quelle recette va gagner ?', [{ v: 'droite', t: '📏 La règle droite' }, { v: 'racine', t: '🌱 La racine' }], (choix) => reveler(choix),
      { livre, id: 'pendule', // la réponse sort de la mesure : reveler() renvoie la recette gagnante
        rappel: 'Regarde tes points : sont-ils alignés comme sur une règle, ou se courbent-ils de plus en plus doucement ? La corde de 2 m est bien plus loin que tes mesures.',
        pourquoi: [
          { v: 'alignes', t: 'Mes points sont presque alignés', retour: 'Sur un petit morceau, une courbe ressemble à une droite… mais loin de tes mesures, l\'écart grandit.' },
          { v: 'courbe', t: 'Mes points se courbent : ils montent de moins en moins vite', juste: true },
          { v: 'simple', t: 'La recette la plus simple gagne toujours' },
        ],
        comparer: (choix, gagnant, { defaut }) => `${defaut} Une recette qui colle bien à tes mesures peut se tromper beaucoup <b>loin</b> de tes mesures : c'est là qu'on voit si elle a compris la forme.` }));
  }
  function reveler(choix) {
    const vrai = C.mesurePeriode(LONGUEUR_TEST, a);
    etat.revele = vrai; dessiner();
    const d = C.ajusterDroite(points).f(LONGUEUR_TEST), r = C.ajusterRacine(points).f(LONGUEUR_TEST);
    const gagnant = C.ecartRelatif(r, vrai) < C.ecartRelatif(d, vrai) ? 'racine' : 'droite';
    info.innerHTML = `On mesure la corde de 2 m : <b>${fixe(vrai, 2)} s</b>. La règle droite se trompe de ${nombre(C.ecartRelatif(d, vrai) * 100, 0)} %, la racine de ${nombre(C.ecartRelatif(r, vrai) * 100, 0)} %.`;
    if (choix === gagnant) livre.reussir('pendule');
    livre.signaler('revele', { gagnant, choix });
    return gagnant;
  }
  const commandes = el('div', { class: 'pendule-commandes' },
    el('label', { class: 'rangee' }, 'Longueur :', curseur, etiquetteL),
    el('div', { class: 'rangee' }, el('button', { class: 'principal', onclick: () => mesurer() }, '⏱ Chronométrer 10 allers-retours'), el('button', { class: 'petit', onclick: () => { points.length = 0; livre.garder('pendule', []); etat.revele = 0; dessiner(); if (avecModeles) majPari(); G.lire(''); } }, 'Effacer')),
    el('p', { class: 'etiquette' }, 'On chronomètre 10 allers-retours et on divise par 10 : l\'erreur de la main est divisée par 10 aussi.'));
  app.corps.append(el('div', { class: 'pendule-haut' }, S, commandes), G.boite, info, zonePari, sienne);
  if (avecLoi) {
    const sortie = el('div', { class: 'grands-sci' });
    const calc = el('input', { type: 'range', min: 0.1, max: 2, step: 0.05, value: 1, oninput: (e) => maj(+e.target.value) });
    const maj = (L) => { sortie.innerHTML = `<div>longueur<b>${nombre(L * 100, 0)} cm</b></div><div>la loi prédit<b>${fixe(C.periode(L), 2)} s</b></div>`; };
    maj(1);
    app.corps.append(el('div', { class: 'carte-appli' }, el('b', {}, 'Calculatrice de la loi T ≈ 2π√(L ÷ g)'), el('label', { class: 'rangee' }, 'Longueur :', calc), sortie));
  }
  app.pendule = { mesurer, reveler, points, regler(L) { etat.L = L; curseur.value = L; etiquetteL.textContent = `${nombre(L * 100, 0)} cm`; }, majPari };
  dessiner(); balancer();
  if (avecModeles) majPari();
}

// ====================================================================
//  Page 5 : la règle et le serpent
// ====================================================================
function serpent(app, livre) {
  app.vider(); app.titre('La règle et le serpent');
  const etat = { graine: 1, revele: false, score: livre.lire('serpent', { regle: 0, serpent: 0 }) };
  const G = graphe({ largeur: 560, hauteur: 320, x: { min: 0, max: 9, titre: 'jour', format: (v) => nombre(v, 0) }, y: { min: 0, max: 24, titre: 'hauteur du haricot (cm)', format: (v) => nombre(v, 0) },
    aide: ['Les points noirs : la hauteur du haricot mesurée chaque jour, du jour 1 au jour 6.', 'La ligne orange : la règle (une droite qui passe au milieu des points).', 'La courbe violette : le serpent, qui passe exactement par chaque point.', 'Les points verts (jours 7 et 8) n\'apparaissent qu\'à la fin : ce sont les mesures qu\'il fallait prédire.', 'Quand le serpent sort du graphique, une flèche ▲ ou ▼ le dit, avec sa valeur.'] });
  const info = el('div', { class: 'q-sci' });
  const zonePari = el('div');
  const scores = el('div', { class: 'grands-sci' });
  let d;
  function dessiner() {
    G.effacer();
    const trace = (f, classe, x0, x1) => {
      let chemin = '', dehors = null;
      for (let x = x0; x <= x1 + 1e-9; x += 0.02) { const y = f(x); if (y >= 0 && y <= 24) chemin += `${chemin && !dehors ? 'L' : 'M'}${G.X(x)},${G.Y(y)}`, dehors = null; else dehors = y; }
      G.couche.append(s('path', { d: chemin, class: classe }));
    };
    trace(d.regle, 'courbe-orange', 0.5, 8.5);
    trace(d.serpent, 'courbe-violette', 0.5, 8.5);
    for (const p of d.connus) G.couche.append(s('circle', { cx: G.X(p.x), cy: G.Y(p.y), r: 6, class: 'point-noir', onclick: () => G.lire(`Jour ${p.x} : le haricot mesure <b>${virgule(p.y, 1)} cm</b>.`) }));
    if (etat.revele) for (const p of d.suivants) {
      G.couche.append(s('circle', { cx: G.X(p.x), cy: G.Y(p.y), r: 7, class: 'point-vrai', onclick: () => G.lire(`Jour ${p.x} : vraie hauteur <b>${virgule(p.y, 1)} cm</b>. La règle avait dit ${virgule(d.regle(p.x), 1)} cm, le serpent ${virgule(d.serpent(p.x), 1)} cm.`) }));
      const ys = d.serpent(p.x);
      if (ys > 24 || ys < 0) G.couche.append(s('text', { x: G.X(p.x), y: ys > 24 ? G.Y(24) + 14 : G.Y(0) - 6, 'text-anchor': 'middle', class: 'etiquette-sci violet', texte: `${ys > 24 ? '▲' : '▼'} serpent : ${virgule(ys, 0)}` }));
    }
    scores.innerHTML = `<div>la règle a gagné<b>${etat.score.regle} fois</b></div><div>le serpent a gagné<b>${etat.score.serpent} fois</b></div>`;
  }
  function nouveau(g = etat.graine + 1) {
    etat.graine = g; etat.revele = false; d = C.duel(g);
    info.innerHTML = `Sur les 6 jours connus, la règle se trompe en moyenne de ${virgule(d.erreurConnusRegle, 1)} cm. Le serpent : de ${virgule(d.erreurConnusSerpent, 1)} cm (il passe pile par chaque point !).`;
    zonePari.replaceChildren(pari('Qui prédira le mieux les jours 7 et 8 ?', [{ v: 'regle', t: '📏 La règle' }, { v: 'serpent', t: '🐍 Le serpent' }], reveler,
      { livre, id: `serpent-${g}`, reponse: () => (d.erreurRegle < d.erreurSerpent ? 'regle' : 'serpent'),
        rappel: 'Le serpent passe pile par chaque point mesuré, même par les petites erreurs de mesure. La règle passe au milieu.',
        pourquoi: [
          { v: 'pile', t: 'Le serpent colle à tous les points : il est le plus juste', retour: 'Coller à tous les points, c\'est aussi coller aux erreurs de mesure : après le dernier point, le serpent part n\'importe où.' },
          { v: 'tendance', t: 'La règle suit la tendance sans suivre les petites erreurs', juste: true },
        ] }));
    dessiner();
  }
  function reveler(choix) {
    etat.revele = true;
    const gagnant = d.erreurRegle < d.erreurSerpent ? 'regle' : 'serpent';
    etat.score[gagnant]++; livre.garder('serpent', etat.score);
    info.innerHTML = `Jours 7 et 8 : la règle se trompe en moyenne de <b>${virgule(d.erreurRegle, 1)} cm</b>, le serpent de <b>${virgule(d.erreurSerpent, 1)} cm</b>.`;
    if (choix === gagnant && gagnant === 'regle') livre.reussir('serpent');
    dessiner(); livre.signaler('serpent', { gagnant });
  }
  app.corps.append(G.boite, info, zonePari, el('div', { class: 'rangee' }, el('button', { onclick: () => nouveau() }, '🌱 Un autre haricot')), scores);
  nouveau(1);
  app.serpent = { reveler, nouveau };
}

// ====================================================================
//  Page 6 : les scarabées qui doublent
// ====================================================================
function scarabees(app, livre) {
  app.vider(); app.titre('Les scarabées de la boîte');
  const N = 20, compte = C.comptages(N);
  const etat = { vus: 4, choisi: null };
  const G = graphe({ largeur: 560, hauteur: 320, x: { min: 0, max: N, titre: 'génération', format: (v) => nombre(v, 0) }, y: { min: 0, max: 1400, titre: 'nombre de scarabées', format: (v) => nombre(v, 0) },
    aide: ['Une génération, c\'est le temps que les petits deviennent grands et aient à leur tour des petits.', 'Les ronds marron : les scarabées comptés dans la boîte.', 'La courbe rouge : la recette « ×2 à chaque génération ».', 'La courbe verte : la recette « ×2, mais la nourriture manque ».', 'Quand la recette ×2 sort du graphique, une flèche ▲ dit son nombre.', 'Touche une colonne pour lire ses nombres.'] });
  const info = el('div', { class: 'q-sci' });
  function dessiner() {
    G.effacer();
    const courbe = (f, classe) => { let d = ''; for (let g = 0; g <= N; g++) { const v = f(g); if (v <= 1400) d += `${d ? 'L' : 'M'}${G.X(g)},${G.Y(v)}`; } G.couche.append(s('path', { d, class: classe })); };
    courbe(C.modeleDouble, 'courbe-rouge');
    if (etat.vus > 8) courbe(C.modeleLimite, 'courbe-verte');
    for (let g = 0; g <= N; g++) {
      const z = s('rect', { x: G.X(g) - 9, y: G.Y(1400), width: 18, height: G.Y(0) - G.Y(1400), class: `zone-gen${etat.choisi === g ? ' choisie' : ''}`, 'data-g': g, onclick: () => toucher(g) });
      G.couche.append(z);
      if (g <= etat.vus) G.couche.append(s('circle', { cx: G.X(g), cy: G.Y(compte[g]), r: 5, class: 'point-marron' }));
      const dbl = C.modeleDouble(g);
      if (dbl > 1400 && g <= etat.vus && [10, 13, 16, 20].includes(g)) G.couche.append(s('text', { x: G.X(g), y: G.Y(1400) + 12 + (g % 2 || g === N ? 14 : 0), 'text-anchor': g === N ? 'end' : 'middle', class: 'etiquette-sci rouge', texte: `▲ ×2 dit ${nombre(dbl, 0)}` }));
    }
  }
  function toucher(g) {
    etat.choisi = g; dessiner();
    G.lire(`Génération ${g} : ${g <= etat.vus ? `on compte <b>${nombre(compte[g], 0)}</b> scarabées` : 'pas encore comptée'} ; la recette ×2 dit <b>${nombre(C.modeleDouble(g), 0)}</b> ; la recette « nourriture » dit ${nombre(C.modeleLimite(g), 0)}.`);

  }
  function juger(g) {
    const bonne = C.premiereGrosseErreur(compte);
    if (g === bonne) { info.innerHTML = `🎉 Oui ! À la génération ${g}, la recette ×2 dit ${nombre(C.modeleDouble(g), 0)} mais on en compte ${nombre(compte[g], 0)} : plus du double. Avant, elle était très bonne !`; livre.reussir('scarabees'); }
    else if (g < bonne) info.innerHTML = `Génération ${g} : ×2 dit ${nombre(C.modeleDouble(g), 0)}, on compte ${nombre(compte[g], 0)}. Pas encore le double : regarde plus loin.`;
    else info.innerHTML = `Génération ${g} : c'est bien plus que le double… mais ça commence avant. Regarde plus tôt.`;
    livre.signaler('defi', { g, bonne });
  }
  const avancer = (k) => { etat.vus = Math.min(N, etat.vus + k); dessiner(); info.innerHTML = etat.vus >= N ? 'Toutes les générations sont comptées.' : `Comptées jusqu'à la génération ${etat.vus}.`; livre.signaler('avance', { vus: etat.vus }); if (etat.vus >= N) { boutons.forEach((b) => { b.disabled = true; }); } };
  // Le défi : prédire AVANT de compter la suite (plus de « touche jusqu'à trouver »)
  const bonne = C.premiereGrosseErreur(compte);
  const prediction = hypothese({
    livre, id: 'scarabees', memoire: false, rejouer: false,
    question: '🎯 À partir de quelle génération la recette ×2 annoncera-t-elle <b>plus du double</b> de ce qu\'on compte ?',
    rappel: ['Au début, chaque génération double : la recette ×2 marche très bien.', `La boîte n'a pas de place ni de nourriture pour des milliers de scarabées : environ ${nombre(Math.round(C.modeleLimite(N) / 100) * 100, 0)} au plus.`],
    nombre: { min: etat.vus + 1, max: N, pas: 1, depart: Math.min(N, etat.vus + 6), unite: '' , format: (v) => `génération ${nombre(v, 0)}` },
    tolerance: 1,
    pourquoi: [
      { v: 'nourriture', t: 'Quand la boîte est presque pleine, ils ne peuvent plus doubler', juste: true },
      { v: 'jamais', t: 'Ça double toujours, la recette ne se trompera jamais', retour: 'Rien ne double pour toujours dans une boîte : la nourriture et la place finissent par manquer.' },
    ],
    reponse: bonne,
    reveler: () => { avancer(N); etat.choisi = bonne; dessiner(); },
    comparer: (pari, vrai, { defaut }) => `${defaut} À la génération ${vrai}, la recette ×2 dit ${nombre(C.modeleDouble(vrai), 0)} mais on en compte ${nombre(compte[vrai], 0)}. Avant, elle était très bonne !`,
    apres: (b) => { if (b.proche) livre.reussir('scarabees'); livre.signaler('defi', { g: b.pari, bonne }); },
  });
  const boutons = [el('button', { class: 'principal', onclick: () => avancer(1) }, '+1 génération'), el('button', { onclick: () => avancer(N) }, 'Jusqu\'au bout')];
  app.corps.append(prediction.el, el('div', { class: 'rangee' }, ...boutons), G.boite, info);
  dessiner();
  app.scarabees = { avancer, toucher, compte, prediction, bonne };
}

// ====================================================================
//  Page 7 : la carte et la colline
// ====================================================================
function colline(app, livre) {
  app.vider(); app.titre('Deux chemins pour aller au village');
  const etat = { vue: 'carte' };
  const S = s('svg', { class: 'dessin-sci graphe-sci carte-colline', viewBox: '0 0 560 300', role: 'img', 'aria-label': 'deux villages, une colline entre eux, deux chemins' });
  const info = el('div', { class: 'q-sci' });
  function dessiner() {
    S.replaceChildren();
    S.append(s('rect', { x: 0, y: 0, width: 560, height: 300, class: etat.vue === 'carte' ? 'fond-carte' : 'fond-terrain' }));
    if (etat.vue === 'carte') for (let i = 0; i <= 560; i += 40) S.append(s('line', { x1: i, x2: i, y1: 0, y2: 300, class: 'quadrillage' }), s('line', { x1: 0, x2: 560, y1: i, y2: i, class: 'quadrillage' }));
    else for (let k = 5; k >= 1; k--) S.append(s('ellipse', { cx: 280, cy: 150, rx: 40 + k * 26, ry: 22 + k * 17, class: `courbe-niveau n${k}` }));
    if (etat.vue !== 'carte') S.append(s('text', { x: 280, y: 155, 'text-anchor': 'middle', class: 'etiquette-sci', texte: '⛰️ colline : 400 m de montée' }));
    S.append(s('path', { d: 'M80,150 L480,150', class: 'chemin-droit' }), s('path', { d: 'M80,150 C120,20 440,20 480,150', class: 'chemin-tour' }),
      s('text', { x: 280, y: 140, 'text-anchor': 'middle', class: 'etiquette-sci orange', texte: `tout droit : ${C.ROUTES.colline.km} km` }),
      s('text', { x: 280, y: 44, 'text-anchor': 'middle', class: 'etiquette-sci bleu', texte: `par le tour : ${C.ROUTES.tour.km} km, tout plat` }),
      s('circle', { cx: 80, cy: 150, r: 12, class: 'village' }), s('text', { x: 80, y: 182, 'text-anchor': 'middle', class: 'etiquette-sci', texte: '🏠 départ' }),
      s('circle', { cx: 480, cy: 150, r: 12, class: 'village' }), s('text', { x: 480, y: 182, 'text-anchor': 'middle', class: 'etiquette-sci', texte: '🏠 arrivée' }));
  }
  const tCol = C.minutesMarche(C.ROUTES.colline.km, C.ROUTES.colline.montee), tTour = C.minutesMarche(C.ROUTES.tour.km, C.ROUTES.tour.montee);
  function reveler(choix) {
    etat.vue = 'terrain'; dessiner();
    info.innerHTML = `Sur le terrain, il y a une colline ! Avec la recette des randonneurs : tout droit = ${nombre(C.ROUTES.colline.km * 12, 0)} min de marche + ${nombre(C.ROUTES.colline.montee / 10, 0)} min de montée = <b>${nombre(tCol, 0)} min</b>. Par le tour : <b>${nombre(tTour, 0)} min</b>.`;
    btnTerrain.disabled = false;
    if (choix === 'tour') livre.reussir('colline');
    livre.signaler('colline', { choix });
  }
  const btnTerrain = el('button', { class: 'petit', disabled: true, onclick: () => { etat.vue = 'terrain'; dessiner(); } }, '⛰️ Le terrain');
  app.corps.append(S, el('div', { class: 'rangee' }, el('button', { class: 'petit', onclick: () => { etat.vue = 'carte'; dessiner(); } }, '🗺️ La carte'), btnTerrain),
    pari('À pied, quel chemin est le plus rapide ?', [{ v: 'droit', t: 'Tout droit (le plus court)' }, { v: 'tour', t: 'Par le tour' }], reveler,
      { livre, id: 'colline', reponse: 'tour',
        rappel: 'La recette des randonneurs : 12 minutes par kilomètre, plus 1 minute pour chaque 10 m de montée. La carte quadrillée ne montre que les distances.',
        pourquoi: [
          { v: 'court', t: 'Le chemin le plus court est le plus rapide', retour: 'Sur une carte plate, oui. Mais la carte ne dit pas tout du terrain : les montées comptent aussi.' },
          { v: 'cache', t: 'La carte ne montre peut-être pas tout (les montées)', juste: true },
        ] }), info);
  dessiner();
  app.colline = { reveler };
}

// ====================================================================
//  Les modèles de l'atome
// ====================================================================
const MODELES_ATOME = [
  { id: 'dalton', nom: 'Dalton', an: F.daltonAn.v, titre: 'La petite boule pleine', explique: 'Pourquoi les éléments se combinent toujours en mêmes proportions.', pas: 'L\'électricité : on trouve des morceaux plus petits que l\'atome.' },
  { id: 'thomson', nom: 'Thomson', an: F.thomsonModele.v, titre: 'La boule avec des grains', explique: 'L\'électron, découvert par Thomson : il est DANS l\'atome.', pas: 'Les particules qui rebondissent sur une feuille d\'or.' },
  { id: 'rutherford', nom: 'Rutherford', an: F.rutherford1911.v, titre: 'Le noyau minuscule', explique: 'Le rebond : toute la charge + est dans un noyau minuscule.', pas: 'Pourquoi les électrons ne tombent pas sur le noyau, et les couleurs de la lumière.' },
  { id: 'bohr', nom: 'Bohr', an: F.bohr1913.v, titre: 'Les couches (les barreaux)', explique: 'Les couleurs de l\'hydrogène, et les couches de l\'atelier de chimie.', pas: 'L\'hélium et les gros atomes.' },
  { id: 'nuage', nom: 'Schrödinger', an: F.schrodinger.v, titre: 'Le nuage', explique: 'Beaucoup de couleurs que Bohr ne savait pas expliquer.', pas: 'C\'est dur à imaginer… c\'est notre meilleure carte aujourd\'hui.' },
];
/** Petit dessin d'un modèle d'atome (SVG) */
function dessinAtome(id, taille = 120) {
  const S = s('svg', { class: 'atome-mini', viewBox: '-60 -60 120 120', width: taille, height: taille, role: 'img', 'aria-label': `dessin du modèle de ${id}` });
  if (id === 'dalton') S.append(s('circle', { r: 40, class: 'boule-dalton' }), s('circle', { r: 40, cx: -10, cy: -12, class: 'reflet' }));
  if (id === 'thomson') { S.append(s('circle', { r: 46, class: 'pate-thomson' })); [[-20, -18], [15, -25], [25, 8], [-5, 5], [-28, 18], [8, 30]].forEach(([x, y]) => S.append(s('circle', { cx: x, cy: y, r: 5, class: 'electron' }))); }
  if (id === 'rutherford') { S.append(s('circle', { r: 46, class: 'vide-atome' }), s('circle', { r: 3, class: 'noyau' })); [[-30, -20], [25, -28], [34, 20], [-18, 32]].forEach(([x, y]) => S.append(s('circle', { cx: x, cy: y, r: 4, class: 'electron' }))); }
  if (id === 'bohr') { for (const r of [18, 34, 50]) S.append(s('circle', { r, class: 'orbite' })); S.append(s('circle', { r: 6, class: 'noyau' })); [[18, 0], [-18, 0], [0, 34], [0, -34], [34, 0], [-24, 24]].forEach(([x, y]) => S.append(s('circle', { cx: x, cy: y, r: 4, class: 'electron' }))); }
  if (id === 'nuage') { const a = hasardGraine(3); for (let i = 0; i < 260; i++) { const p = pointNuage(a); S.append(s('circle', { cx: p.x * 14, cy: p.y * 14, r: 1.3, class: 'point-nuage' })); } S.append(s('circle', { r: 3, class: 'noyau' })); }
  return S;
}
/** Un point « où on trouve l'électron » de l'hydrogène (le plus bas barreau), vu à plat. Distances en rayons de Bohr. */
function pointNuage(a) {
  const r = -(Math.log(Math.max(a(), 1e-9)) + Math.log(Math.max(a(), 1e-9)) + Math.log(Math.max(a(), 1e-9))) / 2;
  const cost = 2 * a() - 1, phi = 2 * Math.PI * a(), sint = Math.sqrt(1 - cost * cost);
  return { x: r * sint * Math.cos(phi), y: r * sint * Math.sin(phi) };
}

function frise(app, livre, choisi = null) {
  app.vider(); app.titre('Cinq cartes de l\'atome');
  const fiche = el('div', { class: 'carte-appli fiche-modele' });
  const boutons = MODELES_ATOME.map((m) => el('button', { class: 'modele-btn', 'data-modele': m.id, onclick: () => montrer(m.id) }, dessinAtome(m.id, 64), el('span', {}, `${m.nom}`), el('small', {}, m.an)));
  function montrer(id) {
    const m = MODELES_ATOME.find((x) => x.id === id);
    boutons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.modele === id)));
    fiche.replaceChildren(el('div', { class: 'fiche-haut' }, dessinAtome(id, 110), el('div', {}, el('h4', {}, `${m.titre}`), el('div', { class: 'etiquette' }, `${m.nom}, ${m.an}`))),
      el('p', {}, el('b', {}, '✔ Ce qu\'il explique : '), m.explique), el('p', {}, el('b', {}, '✘ Ce qu\'il n\'explique pas : '), m.pas));
    livre.signaler('modele', { id });
  }
  app.corps.append(el('div', { class: 'frise-modeles' }, ...boutons), fiche,
    el('div', { class: 'rangee' }, el('a', { class: 'bouton', href: LEGO }, '⚛️ Ouvrir le Lego d\'atomes'), el('a', { class: 'bouton', href: ficheH }, '🧪 La fiche de l\'hydrogène')));
  montrer(choisi || 'dalton');
  app.frise = { montrer };
}

function dalton(app) {
  app.vider(); app.titre('Dalton : la petite boule pleine');
  app.corps.append(el('div', { class: 'deux-sci' }, el('div', { class: 'carte-appli centre' }, dessinAtome('dalton', 150), el('p', { class: 'etiquette' }, 'Le modèle : une petite boule pleine, impossible à casser. Chaque élément a la sienne, avec son poids.')),
    figure('dalton-symboles', 'Les symboles des éléments dessinés par John Dalton lui-même : un rond pour chaque sorte d\'atome.')));
}
function thomson(app) {
  app.vider(); app.titre('Thomson : la boule avec des grains');
  app.corps.append(el('div', { class: 'deux-sci' }, el('div', { class: 'carte-appli centre' }, dessinAtome('thomson', 150), el('p', { class: 'etiquette' }, 'Le modèle : une boule de charge + (en rose), avec les électrons (−, en bleu) piqués dedans.')),
    figure('thomson', 'J. J. Thomson, qui a découvert l\'électron.')));
}

// ---------- Rutherford : tirer sur la feuille d'or ----------
function rutherford(app, livre) {
  app.vider(); app.titre('Tire sur la feuille d\'or !');
  const etat = { modele: 'thomson', tirs: { thomson: [], rutherford: [] }, a: hasardGraine(29) };
  const W = 560, H = 300, xF = 300, nAtomes = 6, pasA = H / nAtomes; // la feuille : un rang d'atomes vus de côté
  const S = s('svg', { class: 'dessin-sci graphe-sci tir-sci', viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'des particules tirées depuis la gauche traversent une feuille d\'or faite d\'atomes' });
  const compteurs = el('div', { class: 'grands-sci' });
  const info = el('div', { class: 'q-sci' });
  const boutonsModele = ['thomson', 'rutherford'].map((m) => el('button', { class: 'petit', 'aria-pressed': String(m === etat.modele), onclick: () => { etat.modele = m; boutonsModele.forEach((b, i) => b.setAttribute('aria-pressed', String(['thomson', 'rutherford'][i] === m))); dessiner(); } }, m === 'thomson' ? 'Si l\'atome est de Thomson' : 'Si l\'atome est de Rutherford'));
  function fond() {
    S.replaceChildren(s('rect', { x: 0, y: 0, width: W, height: H, class: 'fond-tir' }));
    S.append(s("rect", { x: 8, y: 10, width: 34, height: H - 20, rx: 4, class: "canon" }), s("text", { x: 25, y: H / 2, "text-anchor": "middle", class: "etiquette-sci", transform: `rotate(-90 25 ${H / 2})`, texte: "source des particules" }));
    for (let k = 0; k < nAtomes; k++) {
      const cy = pasA * (k + 0.5);
      if (etat.modele === 'thomson') S.append(s('circle', { cx: xF, cy, r: pasA / 2 - 1, class: 'pate-thomson' }));
      else S.append(s('circle', { cx: xF, cy, r: pasA / 2 - 1, class: 'vide-atome' }), s('circle', { cx: xF, cy, r: 2.2, class: 'noyau' }));
    }
    S.append(s('text', { x: xF, y: 12, 'text-anchor': 'middle', class: 'etiquette-sci', texte: 'feuille d\'or (des atomes)' }));
  }
  function trajet(t) {
    const y0 = H / 2 + t.b * H; // hauteur d'arrivée sur la feuille
    const L = 260, ang = t.angle;
    const x2 = xF + L * Math.cos(ang), y2 = y0 + L * Math.sin(ang);
    return { d: `M42,${y0} L${xF},${y0} L${x2},${y2}`, arriere: Math.abs(ang) > Math.PI / 2 };
  }
  function dessiner() {
    fond();
    const liste = etat.tirs[etat.modele];
    for (const t of liste.slice(-120)) { const p = trajet(t); S.append(s('path', { d: p.d, class: p.arriere ? 'trace-retour' : 'trace-tir' })); }
    const n = liste.length, arr = liste.filter((t) => Math.abs(t.angle) > Math.PI / 2).length, peu = liste.filter((t) => Math.abs(t.angle) < 0.1).length;
    compteurs.innerHTML = `<div>tirs<b>${n}</b></div><div>presque tout droit<b>${peu}</b></div><div>renvoyés en arrière<b>${arr}</b></div>`;
    if (etat.modele === 'rutherford') S.append(s('text', { x: W - 8, y: H - 8, 'text-anchor': 'end', class: 'etiquette-sci', texte: 'noyaux dessinés bien trop gros : en vrai, invisibles' }));
  }
  function tirer(k = 1) {
    const liste = etat.tirs[etat.modele];
    for (let i = 0; i < k; i++) {
      const y = (etat.a() - 0.5) * 0.98; // hauteur d'arrivée (fraction de la hauteur)
      const yPx = H / 2 + y * H, kA = Math.min(nAtomes - 1, Math.max(0, Math.floor(yPx / pasA)));
      const b = (yPx - pasA * (kA + 0.5)) / pasA; // distance au centre de l'atome le plus proche (en diamètres d'atome)
      liste.push({ b: y, angle: C.deviation(b, etat.modele) });
    }
    dessiner();
    const arr = liste.filter((t) => Math.abs(t.angle) > Math.PI / 2).length;
    if (etat.modele === 'rutherford' && arr) { info.innerHTML = `Certaines particules <b>reviennent</b> ! Rutherford a dit que c'était la chose la plus incroyable de sa vie ${src('rutherfordIncroyable')}.`; livre.reussir('rutherford'); }
    else if (etat.modele === 'thomson' && liste.length >= 20) info.innerHTML = 'Avec l\'atome de Thomson, la charge est étalée partout : elle pousse trop doucement. Tout passe presque tout droit.';
    livre.signaler('tir', { modele: etat.modele, arriere: arr, n: liste.length });
  }
  app.corps.append(el('div', { class: 'rangee' }, ...boutonsModele), S, el('div', { class: 'rangee' }, el('button', { class: 'principal', onclick: () => tirer(1) }, '➶ Tirer une particule'), el('button', { onclick: () => tirer(50) }, 'Tirer 50 particules')), compteurs, info,
    figure('geiger-marsden', 'À gauche, ce qu\'on attendait avec l\'atome de Thomson ; à droite, ce qu\'on a vu (en anglais).'));
  dessiner();
  app.rutherford = { tirer, choisir(m) { boutonsModele[m === 'thomson' ? 0 : 1].click(); }, etat };
}

// ---------- Bohr : les barreaux et les couleurs ----------
const couleurDe = (nm) => (nm > 620 ? '#e8322a' : nm > 470 ? '#22b5d8' : nm > 425 ? '#3b49e0' : '#7a3ad8');
function bohr(app, livre) {
  app.vider(); app.titre('Bohr : l\'électron saute de barreau en barreau');
  const etat = { n: 3, vus: new Set() };
  const S = s('svg', { class: 'dessin-sci graphe-sci bohr-sci', viewBox: '-150 -150 300 300', role: 'img', 'aria-label': 'l\'atome d\'hydrogène de Bohr : un noyau, des cercles (les barreaux), un électron' });
  const rayon = (n) => 14 + n * n * 3.4;
  const spectre = s('svg', { class: 'dessin-sci graphe-sci spectre-sci', viewBox: '0 0 560 70', role: 'img', 'aria-label': 'les couleurs émises, rangées de 380 à 700 nanomètres' });
  const info = el('div', { class: 'q-sci' });
  function dessiner(saut = null) {
    S.replaceChildren();
    for (let n = 1; n <= 6; n++) S.append(s('circle', { r: rayon(n), class: n === 2 ? 'orbite arrivee' : 'orbite' }), ...(n > 1 ? [s('text', { x: -3, y: -rayon(n) - 3, class: 'grad', texte: n })] : []));
    S.append(s('circle', { r: 6, class: 'noyau' }));
    const r = rayon(saut ? 2 : etat.n);
    S.append(s('circle', { cx: r, cy: 0, r: 6, class: 'electron' }));
    if (saut) S.append(s('path', { d: `M${rayon(saut.de)},0 L${rayon(2)},0`, class: 'saut-sci', stroke: couleurDe(saut.nm) }), s('text', { x: 0, y: 140, 'text-anchor': 'middle', class: 'etiquette-sci', fill: couleurDe(saut.nm), texte: `✨ lumière de ${nombre(saut.nm, 0)} nm` }));
    spectre.replaceChildren();
    for (let x = 0; x < 560; x += 4) spectre.append(s('rect', { x, y: 6, width: 4, height: 34, fill: '#1a1a24' }));
    const X = (nm) => ((nm - 380) / 320) * 560;
    for (const n of etat.vus) { const nm = C.balmer(n); spectre.append(s('rect', { x: X(nm) - 2, y: 6, width: 4, height: 34, fill: couleurDe(nm) })); }
    for (const nm of [400, 500, 600, 700]) spectre.append(s('text', { x: Math.min(552, X(nm)), y: 56, 'text-anchor': 'middle', class: 'grad', texte: `${nm}` }));
    spectre.append(s('text', { x: 280, y: 68, 'text-anchor': 'middle', class: 'grad', texte: 'longueur d\'onde de la lumière (nanomètres) : du violet à gauche au rouge à droite' }));
  }
  function sauter(n = etat.n) {
    const nm = C.balmer(n);
    etat.vus.add(n); dessiner({ de: n, nm });
    info.innerHTML = `L'électron tombe du barreau ${n} au barreau 2 : il envoie une lumière de <b>${nombre(nm, 0)} nanomètres</b>. ${etat.vus.size === 4 ? '🎉 Les 4 couleurs de l\'hydrogène ! Compare avec la vraie photo dessous.' : `Couleurs trouvées : ${etat.vus.size} sur 4.`}`;
    if (etat.vus.size === 4) livre.reussir('bohr');
    livre.signaler('saut', { n, vus: etat.vus.size });
  }
  const choix = [3, 4, 5, 6].map((n) => el('button', { onclick: () => { etat.n = n; dessiner(); sauter(n); } }, `du barreau ${n} au 2`));
  app.corps.append(el('div', { class: 'deux-sci' }, S, el('div', {}, el('div', { class: 'rangee' }, ...choix), info)), el('div', { class: 'boite-graphe-sci' }, spectre),
    figure('spectre-hydrogene', 'La vraie lumière de l\'hydrogène, passée dans un prisme : quatre traits de couleur.'),
    el('div', { class: 'rangee' }, el('a', { class: 'bouton', href: LEGO }, '⚛️ Ouvrir le Lego d\'atomes'), el('a', { class: 'bouton', href: ficheH }, '🧪 La fiche de l\'hydrogène')));
  dessiner();
  app.bohr = { sauter, etat };
}

// ---------- Le nuage : où est l'électron ? ----------
function nuage(app, livre) {
  app.vider(); app.titre('Où est l\'électron ? On regarde, on note, on recommence');
  const a = hasardGraine(41);
  const S = s('svg', { class: 'dessin-sci nuage-sci', viewBox: '-150 -150 300 300', role: 'img', 'aria-label': 'chaque point : un endroit où on a trouvé l\'électron' });
  S.append(s('circle', { r: 4, class: 'noyau' }), s('circle', { r: 1 * 34, class: 'orbite bohr-trace' }));
  const compte = el('div', { class: 'grands-sci' });
  let n = 0, dedans = 0;
  function regarder(k = 1) {
    for (let i = 0; i < k; i++) { const p = pointNuage(a); n++; if (Math.hypot(p.x, p.y) < 1.5) dedans++; S.append(s('circle', { cx: p.x * 34, cy: p.y * 34, r: 1.6, class: 'point-nuage' })); }
    compte.innerHTML = `<div>regards<b>${n}</b></div>`;
    livre.signaler('nuage', { n });
  }
  app.corps.append(el('div', { class: 'deux-sci' }, S, el('div', {}, el('div', { class: 'rangee' }, el('button', { class: 'principal', onclick: () => regarder(1) }, '👁️ Regarder une fois'), el('button', { onclick: () => regarder(200) }, 'Regarder 200 fois')), compte,
    el('p', { class: 'etiquette' }, 'Le cercle pointillé : le barreau 1 de Bohr. Le nuage est le plus épais tout autour.'))),
    figure('nuages-hydrogene', 'Les nuages de l\'électron de l\'hydrogène, calculés avec l\'équation de Schrödinger : plus c\'est clair, plus on a de chances de l\'y trouver.'));
  app.nuage = { regarder };
}

// ====================================================================
//  Le livre
// ====================================================================
const p0 = C.periode(1);
const d1 = C.duel(1);
let regleGagne = 0; for (let g = 1; g <= 1000; g++) { const d = C.duel(g); if (d.erreurRegle < d.erreurSerpent) regleGagne++; }
export const STATS = { regleGagne };

export default {
  titre: 'Tous les modèles sont faux…',
  sousTitre: '… certains sont utiles',
  monter(zone) { return appli(zone); },
  pages: [
    {
      chapitre: 'Comprendre', titre: 'Un modèle, c\'est quoi ?',
      texte: `<p>Un ${MODELE}, c'est une <b>recette simplifiée</b> qui imite un morceau du monde, pour <b>prédire</b> ce qui va se passer.</p>
        <p>Simplifiée, ça veut dire qu'elle <b>oublie</b> des choses exprès. Une carte qui n'oublierait rien serait aussi grande que le pays ! L'écrivain Lewis Carroll a imaginé une telle carte, « un kilomètre pour un kilomètre » : impossible de s'en servir ${src('carroll')}.</p>
        <p>Le statisticien George Box l'a dit en une phrase, dans un livre de ${F.boxLivre.v} ${src('boxLivre')} : <b>« Tous les modèles sont faux, mais certains sont utiles. »</b> ${src('boxLong')} (il avait déjà écrit « tous les modèles sont faux » en ${F.box.v} ${src('box')}).</p>
        <p>Faux, parce qu'ils oublient des choses. Utiles, s'ils prédisent bien ce qu'on veut savoir. Dans ce livre, on va <b>fabriquer</b> des modèles et les <b>tester</b>.</p>`,
      entree(app) { exemples(app); },
    },
    {
      chapitre: 'Le pendule', titre: 'Mesurer un pendule',
      texte: `<p>Un pendule, c'est une petite masse au bout d'une ficelle, qui se balance. Le temps d'un aller-retour s'appelle sa ${PERIODE}.</p>
        <p>🤔 Si la ficelle est plus longue, le pendule va-t-il plus vite ou plus lentement ?</p>
        <p>À droite, choisis une longueur, chronomètre, et recommence avec d'autres longueurs. Chaque mesure devient un point du graphique.</p>
        <p><b>Comment lire :</b> plus le point est à droite, plus la ficelle est longue ; plus il est haut, plus le pendule est lent.</p>
        <button class="montre" data-action="cinq">Montre-moi 5 longueurs</button>
        <div data-quand="mesure" class="cache"><p>Plus la ficelle est longue, plus le pendule est lent. Mais regarde bien : les points montent-ils comme une <b>règle droite</b>, ou se <b>courbent</b>-ils ?</p></div>
        <p>Tu peux aussi mesurer un vrai pendule à la maison (une clé au bout d'une ficelle) et ajouter ta mesure, en dessous du graphique.</p>`,
      entree(app, livre) { pendule(app, livre); },
      actions: { cinq(app) { for (const L of [0.2, 0.4, 0.6, 0.8, 1]) { app.pendule.regler(L); app.pendule.mesurer(L); } } },
    },
    {
      chapitre: 'Le pendule', titre: 'Deux recettes, un pari',
      texte: `<p>Voici deux recettes pour prédire la période à partir de la longueur :</p>
        <ul><li>📏 <b>La règle droite</b> : « deux fois plus long, deux fois plus lent ».</li>
        <li>🌱 <b>La racine</b> : « il faut une ficelle <b>quatre</b> fois plus longue pour être deux fois plus lent ». Les mathématiciens disent que la période suit la ${RACINE} de la longueur.</li></ul>
        <p>L'appli règle chaque recette pour qu'elle passe au plus près de tes points.</p>
        <div class="encadre defi">À toi : le préau a une corde de 2 m, bien plus longue que tout ce que tu as mesuré. Parie sur la recette qui prédira le mieux sa période, puis on la mesure.</div>
        <button class="montre" data-action="preparer">Montre-moi (mesure 5 longueurs)</button>
        <div data-quand="revele" class="cache"><p>Les deux recettes étaient presque d'accord sur tes points… mais loin de tes points, elles se séparent. C'est là qu'on voit laquelle est la bonne : <b>un modèle se juge sur ce qu'il prédit de nouveau</b>, pas sur ce qu'on lui a déjà montré.</p></div>`,
      entree(app, livre) { pendule(app, livre, { avecModeles: true }); },
      actions: { preparer(app) { for (const L of [0.2, 0.4, 0.6, 0.8, 1]) app.pendule.mesurer(L); } },
    },
    {
      chapitre: 'Le pendule', titre: 'Bonus : la vraie loi',
      texte: `<p>Galilée a étudié les pendules à partir de ${F.penduleGalileeAn.v} environ ${src('penduleGalileeAn')}. Il a trouvé que la période ne dépend pas du poids de la masse, et qu'elle suit la <b>racine</b> de la longueur ${src('penduleGalilee')}.</p>
        <p>Aujourd'hui, on l'écrit : <b>T ≈ 2π √(L ÷ g)</b> ${src('penduleFormule')}</p>
        <ul><li>T : la période (en secondes) ; L : la longueur (en mètres) ;</li>
        <li>g : la force de la pesanteur, environ ${virgule(V.g, 2)} sur Terre ${src('g')} ; π ≈ 3,14.</li></ul>
        <p>Pour 1 mètre : 2 × 3,14 × √(1 ÷ 9,81) ≈ <b>${fixe(p0, 2)} s</b>. La courbe verte, c'est cette loi.</p>
        <p>Grâce à ce modèle, Christiaan Huygens a construit la première horloge à pendule en ${F.huygens.v} ${src('huygens')}.</p>
        <div class="encadre attention">Même cette loi est un modèle avec une limite ! Le « ≈ » veut dire « presque » : elle marche pour les <b>petits</b> balancements. Lâché de 23°, le pendule est déjà 1 % plus lent que la loi ${src('penduleAmplitude')}.</div>`,
      entree(app, livre) { pendule(app, livre, { avecLoi: true }); },
    },
    {
      chapitre: 'Trop coller', titre: 'La règle et le serpent',
      texte: `<p>On mesure un haricot pendant 6 jours (les mesures sont un peu tremblantes, comme toujours). Deux modèles :</p>
        <ul><li>📏 <b>la règle</b> : une droite qui passe <b>au milieu</b> des points, sans les toucher tous ;</li>
        <li>🐍 <b>le serpent</b> : une courbe qui passe <b>exactement</b> par chaque point. Zéro erreur !</li></ul>
        <p>🤔 Lequel prédira le mieux les jours 7 et 8 ?</p>
        <div data-quand="serpent" class="cache"><p>Le serpent a appris par cœur les tremblements de la mesure, comme s'ils étaient importants. Sur les nouveaux jours, il part n'importe où. Les savants appellent ça le ${mot('surapprentissage', 'Quand un modèle colle tellement aux mesures qu\'il apprend aussi leurs erreurs. Il « récite » au lieu de comprendre, et prédit mal la suite.')} : le modèle « récite par cœur » au lieu d'apprendre la tendance ${src('surapprentissage')}.</p>
        <p>Essaie d'autres haricots : sur 1 000 haricots tirés au hasard, la règle gagne ${nombre(regleGagne, 0)} fois.</p>
        <div class="encadre retiens">Un modèle qui colle parfaitement aux mesures n'est pas forcément bon : les mesures contiennent aussi des erreurs. Un bon modèle est simple, et prédit bien ce qu'il n'a jamais vu.</div></div>`,
      entree(app, livre) { serpent(app, livre); },
    },
    {
      chapitre: 'Une limite', titre: 'Les scarabées qui doublent',
      texte: `<p>Dans une boîte, 2 scarabées. À chaque génération, il y en a deux fois plus. Recette : <b>« ×2 à chaque génération »</b>.</p>
        <p>🤔 Combien après 20 générations ? 2 × 2 × 2… (20 fois ×2) = <b>${nombre(C.modeleDouble(20), 0)}</b> !</p>
        <p>Mais la boîte n'a à manger que pour 1 000 scarabées environ. Que va-t-il se passer ?</p>
        <button class="montre" data-action="avancer">Montre-moi les générations</button>
        <div data-quand="avance" class="cache"><p>Au début, la recette ×2 marche très bien. Puis la nourriture manque : la population s'arrête vers 1 000. La recette ×2 a une <b>limite</b> : elle oublie la nourriture.</p>
        <p>Une meilleure recette, « ×2 mais de moins en moins quand la nourriture manque », a été inventée par Pierre-François Verhulst en ${F.verhulst.v} pour les populations ${src('verhulst')} (courbe verte).</p>
        <div class="encadre defi">À toi : touche « 🎯 Défi », puis la <b>première</b> génération où la recette ×2 annonce plus du double de ce qu'on compte.</div>
        <p>Compter des bêtes qu'on ne voit pas toutes : c'est aussi un modèle, dans <a href="livre.html?l=vivant/compter-insectes">Compter ce qu'on ne peut pas compter</a>.</p></div>`,
      entree(app, livre) { scarabees(app, livre); },
      actions: { avancer(app) { app.scarabees.avancer(20); } },
    },
    {
      chapitre: 'Une limite', titre: 'La carte n\'est pas le terrain',
      texte: `<p>Dans le rayon des villes, les cartes sont des points et des traits sur un quadrillage (<a href="livre.html?l=villes/chemin-court">Le chemin le plus court</a>). C'est un modèle : il oublie les collines !</p>
        <p>🤔 À droite, deux chemins. Sur la carte, tout droit est plus court. À pied, lequel est le plus rapide ?</p>
        <div data-quand="colline" class="cache"><p>Les randonneurs ont une recette, la <b>règle de Naismith</b> (${F.naismithAn.v}) : <b>1 heure pour 5 km</b>, plus <b>1 heure pour chaque 600 m de montée</b> ${src('naismith')}. C'est un autre modèle… qui oublie la boue, la fatigue et les pauses !</p>
        <p>Le savant Alfred Korzybski l'a dit en ${F.korzybski.v} : <b>« la carte n'est pas le territoire »</b> ${src('korzybski')}.</p>
        <p>La météo aussi est un modèle : un ordinateur imite l'air et les nuages pour prédire demain. C'est pour ça qu'elle se trompe parfois… et qu'elle est quand même bien utile.</p></div>`,
      entree(app, livre) { colline(app, livre); },
    },
    {
      chapitre: 'L\'atome', titre: 'Une chose que personne ne voit',
      texte: `<p>Voici le plus bel exemple de modèle : <b>l'atome</b>.</p>
        <p>Dans l'<a href="${LEGO}">atelier de chimie</a>, tu as construit des atomes : un noyau au milieu, des électrons rangés sur des cercles. Mais l'atelier le dit lui-même :</p>
        <blockquote class="citation-sci">« ${CITATION_ATELIER} »</blockquote>
        <p>Une <b>image simple et pratique</b> : c'est exactement un modèle ! Personne ne peut regarder à l'intérieur d'un atome comme on regarde dans une boîte. Alors les savants ont dessiné des <b>cartes</b> successives, chacune meilleure que la précédente.</p>
        <p>À droite, les cinq cartes. Touche-les : ce que chacune explique, et ce qu'elle n'explique pas.</p>
        <div data-quand="modele" class="cache"><p>Chaque carte a été remplacée quand une <b>expérience</b> a montré quelque chose qu'elle ne savait pas expliquer. Voyons-les une par une.</p></div>`,
      entree(app, livre) { frise(app, livre); },
    },
    {
      chapitre: 'L\'atome', titre: 'Dalton : la petite boule',
      texte: `<p>Le mot « atome » vient du grec <i>atomos</i> : « qu'on ne peut pas couper » ${src('atomosGrec')}.</p>
        <p>Le chimiste anglais John Dalton remarque que les éléments se combinent toujours par paquets de poids bien précis. Pour lui, ce sont des atomes, des briques qu'on ne peut pas casser ${src('daltonIndivisible')}. Il publie son idée en ${F.daltonAn.v} ${src('daltonAn')}.</p>
        <p>L'idée d'atome est bien plus ancienne : le Grec Démocrite en parlait déjà, sans pouvoir la tester. Elle est racontée, avec les matériaux qu'on utilisait avant de connaître les éléments, dans <a href="livre.html?l=atomes/materiaux-anciens#p9">Les matériaux des Anciens</a>.</p>
        <p><b>Le modèle :</b> chaque élément a sa petite boule pleine, avec son poids.</p>
        <p>✔ <b>Il explique</b> pourquoi l'eau a toujours la même recette.</p>
        <p>✘ <b>Il n'explique pas</b> l'électricité. Et bientôt on va découvrir des morceaux plus petits que l'atome…</p>`,
      entree(app) { dalton(app); },
    },
    {
      chapitre: 'L\'atome', titre: 'Thomson : la boule avec des grains',
      texte: `<p>À la fin des années 1890, le physicien J. J. Thomson découvre l'<b>électron</b>, une toute petite particule de charge − ${src('thomsonElectron')}. Elle sort des atomes : l'atome n'est donc <b>pas</b> incassable !</p>
        <p>En ${F.thomsonModele.v}, il propose une nouvelle carte ${src('thomsonModele')} : une boule de charge +, avec les électrons (−) répartis dedans.</p>
        <p>On l'appelle souvent le « pudding aux raisins »… mais Thomson n'a jamais utilisé ce nom : il vient des livres qui racontaient la science ${src('thomsonPudding')}.</p>
        <p>✔ <b>Il explique</b> d'où viennent les électrons.</p>
        <p>✘ <b>Il n'explique pas</b>… une expérience étonnante. Page suivante !</p>`,
      entree(app) { thomson(app); },
    },
    {
      chapitre: 'L\'atome', titre: 'Rutherford : tirer sur l\'or',
      texte: `<p>En ${F.geiger1909.v[0]}, Hans Geiger et Ernest Marsden, dans le laboratoire d'Ernest Rutherford, tirent de minuscules particules sur une <a href="${ficheOr}">feuille d'or</a> très fine. Geiger compte les petits éclairs dans le noir, au microscope, des heures durant ${src('geigerNoir')}.</p>
        <p>🤔 Avec l'atome de Thomson, la charge est étalée : elle pousse tout doucement. Que vont faire les particules ?</p>
        <p>À droite, c'est <b>toi</b> qui tires. Essaie d'abord avec l'atome de Thomson, puis avec celui de Rutherford.</p>
        <button class="montre" data-action="tirer">Montre-moi 50 tirs sur chaque atome</button>
        <div data-quand="tir" class="cache"><p>Avec Thomson, tout devrait passer tout droit ${src('thomsonPrevoit')}. Mais en vrai, certaines particules étaient déviées de plus de 90° : elles revenaient en arrière ${src('geiger1909')} !</p>
        <p>Rutherford l'explique en ${F.rutherford1911.v} ${src('rutherford1911')} : toute la charge + est serrée dans un <b>noyau minuscule</b>, au moins ${nombre(F.noyau.v, 0)} fois plus petit que l'atome ${src('noyau')}. Presque tout passe à travers le vide ; mais une particule qui arrive pile sur un noyau rebondit.</p>
        <p>✘ <b>Il n'explique pas</b> pourquoi les électrons, qui tournent, ne tombent pas sur le noyau : d'après la physique de l'époque, ils devraient ${src('larmor')}.</p></div>`,
      entree(app, livre) { rutherford(app, livre); },
      actions: { tirer(app) { app.rutherford.choisir('thomson'); app.rutherford.tirer(50); app.rutherford.choisir('rutherford'); app.rutherford.tirer(50); } },
    },
    {
      chapitre: 'L\'atome', titre: 'Bohr : les barreaux',
      texte: `<p>En ${F.bohr1913.v}, le physicien Niels Bohr publie une idée hardie ${src('bohr1913')} : l'électron ne peut se tenir que sur certains cercles, comme sur les <b>barreaux</b> d'une échelle, jamais entre deux ${src('bohrBarreaux')}.</p>
        <p>Quand il <b>tombe</b> d'un barreau à un barreau plus bas, il envoie un petit éclair de lumière, d'une couleur bien précise.</p>
        <p>Or, la lumière de l'<a href="${ficheH}">hydrogène</a> n'a que <b>4 couleurs</b> visibles : ${F.balmerRaies.v.join(', ')} nanomètres ${src('balmerRaies')}. Johann Balmer avait trouvé une formule pour les calculer dès ${F.balmer1885.v} ${src('balmer1885')}, sans savoir pourquoi. Le modèle de Bohr l'explique : c'est son grand succès ${src('bohrSpectre')}.</p>
        <div class="encadre defi">À toi : fais sauter l'électron pour retrouver les 4 couleurs.</div>
        <div data-quand="saut" class="cache"><p>✔ <b>Il explique aussi</b> les <b>couches</b> de l'atelier de chimie : 2 électrons sur la première, 8 sur la suivante… Et donc les attaches entre atomes que tu as construites dans le Lego d'atomes : chaque atome cherche à remplir sa dernière couche.</p>
        <p>✘ <b>Il n'explique pas tout</b> : il ne marche même pas pour l'hélium, le 2<sup>e</sup> atome ${src('bohrHelium')} !</p>
        <p>Et pourtant, on l'apprend toujours aux élèves pour commencer ${src('bohrEnseigne')} : simple, et juste pour beaucoup de choses.</p></div>`,
      entree(app, livre) { bohr(app, livre); },
      actions: {},
    },
    {
      chapitre: 'L\'atome', titre: 'Le nuage',
      texte: `<p>En ${F.schrodinger.v}, Erwin Schrödinger écrit une équation pour l'électron de l'hydrogène ${src('schrodinger')}. Plus de cercles : la carte donne seulement la <b>chance</b> de trouver l'électron à chaque endroit ${src('nuage')}.</p>
        <p>C'est comme les dés ! On ne peut pas dire où sera l'électron quand on regarde. Mais si on regarde des centaines de fois et qu'on note chaque endroit, un <b>nuage</b> apparaît : épais là où l'électron est souvent, léger ailleurs. <a href="livre.html?l=probabilites/somme-deux-des#p6">Un lancer est imprévisible, beaucoup de lancers sont prévisibles.</a></p>
        <button class="montre" data-action="regarder">Montre-moi 200 regards</button>
        <p>✔ Ce modèle explique beaucoup de couleurs que Bohr ne savait pas expliquer ${src('schrodingerMieux')}.</p>
        <p>✘ Mais il est très difficile à imaginer : même les savants ont eu du mal ${src('schrodingerMieux')}.</p>`,
      entree(app, livre) { nuage(app, livre); },
      actions: { regarder(app) { app.nuage.regarder(200); } },
    },
    {
      chapitre: 'L\'atome', titre: 'Alors, Bohr avait tort ?',
      texte: `<p>Oui et non ! Le nuage est une meilleure carte. Mais les cercles de Bohr sont <b>plus simples</b>, et suffisent pour comprendre les couches, les attaches entre atomes, les couleurs de l'hydrogène.</p>
        <p>C'est pour ça que l'atelier de chimie les utilise : <b>faux, mais utile</b>. Exactement la phrase de George Box.</p>
        <div class="encadre retiens">On choisit le modèle selon la question : les cercles pour construire des molécules, le nuage pour les questions plus fines. Aucun n'est « la réalité » : ce sont des cartes, de plus en plus précises.</div>
        <p><a class="bouton" href="${LEGO}">⚛️ Retourner au Lego d'atomes</a></p>`,
      entree(app, livre) { frise(app, livre, 'bohr'); },
    },
    {
      chapitre: 'À retenir', titre: 'Ce qu\'on a appris',
      texte: `<div class="encadre retiens"><ul>
        <li>Un modèle est une recette simplifiée qui <b>prédit</b>. Il oublie des choses exprès.</li>
        <li>On le juge sur ce qu'il prédit de <b>nouveau</b> (la corde de 2 m, les jours 7 et 8).</li>
        <li>Coller parfaitement aux mesures, ce n'est pas forcément bien (le serpent).</li>
        <li>Chaque modèle a ses <b>limites</b> (×2 sans nourriture, la carte sans collines, Bohr et l'hélium).</li>
        <li>Quand une expérience surprend, on change de modèle : c'est comme ça que la science avance.</li></ul></div>
        <p>Et nos intuitions ? Elles aussi sont des modèles… souvent faux ! Voir <a href="livre.html?l=science/intuitions">Quand l'intuition se trompe</a>.</p>
        <p>Un modèle faux peut-il être le bon choix ? Voir <a href="livre.html?l=science/vrai-ou-utile">Vrai ou utile ?</a> (la Terre plate, Newton et Einstein).</p>`,
      entree(app) { exemples(app); },
    },
  ],
};
export const PAGE_ATOME = 8; // « Une chose que personne ne voit » : livre.html?l=science/modeles#p8
