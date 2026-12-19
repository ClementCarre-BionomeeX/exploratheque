// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « Plus vite, moins vite, à l'envers » : la vitesse d'un moteur suit la tension (modèle simple),
// allumer-éteindre très vite (MLI) et la tension moyenne, l'inertie qui lisse, un défi, puis le pont en H
// (quatre interrupteurs, la table de vérité, le court-circuit interdit) et les deux ensemble.
import { el, nombre, pourcent } from '../../../commun/outils.js';
import { appli, schema, securite, grands, graphe, s, mot, fixe, symboleMoteur, symbolePile } from '../moteurs/dessins.js';
import { F, V, src } from '../moteurs/faits.js';
import * as C from '../moteurs/calculs.js';

const TENSION = mot('tension', 'La « poussée » que la pile donne à l\'électricité. Elle se mesure en volts (V). Une pile AA : 1,5 V.');
const MLI = mot('MLI', 'Modulation de largeur d\'impulsion : allumer et éteindre très vite, en choisissant combien de temps on reste allumé. En anglais : PWM.');
const RAPPORT = mot('rapport cyclique', 'La part du temps où c\'est allumé, en pourcentage. 50 % = allumé la moitié du temps.');
const MOYENNE = mot('moyenne', 'Si on partageait équitablement : la moyenne de 6 et 0, c\'est 3. Sur un temps, c\'est la valeur « en moyenne » sur tout ce temps.');
const INERTIE = mot('inertie', 'Une chose qui tourne a du mal à s\'arrêter, et une chose arrêtée a du mal à démarrer. Comme un vélo lancé.');
const PONT = mot('pont en H', 'Quatre interrupteurs autour d\'un moteur, dessinés comme la lettre H. Il permet de faire tourner le moteur dans un sens ou dans l\'autre.');
const COURT = mot('court-circuit', 'Quand le + et le − de la pile sont reliés directement par un fil, sans rien au milieu : un énorme courant passe, tout chauffe.');
const BATTERIE = 4 * V.pile; // 4 piles AA = 6 V
const NB_PILES = 4;

/** Un disque qui tourne (le moteur avec un petit drapeau) ; renvoie { svg, regler(tpm) } */
function disque(W = 200) {
  const S = s('svg', { class: 'disque-rob', viewBox: `0 0 ${W} ${W}`, role: 'img', 'aria-label': 'l\'axe du moteur, vu du bout, avec un repère qui tourne' });
  const c = W / 2;
  const roue = s('g', {}, s('circle', { cx: c, cy: c, r: c - 10, fill: '#fff', stroke: '#4a4036', 'stroke-width': 3 }),
    s('path', { d: `M${c} ${c} L${c} 18 A ${c - 18} ${c - 18} 0 0 1 ${c + (c - 18) * Math.sin(0.6)} ${c - (c - 18) * Math.cos(0.6)} Z`, fill: '#e08a1a' }), s('circle', { cx: c, cy: c, r: 8, fill: '#333' }));
  S.append(roue);
  let angle = 0, tpm = 0, dernier = performance.now(), id;
  const boucle = (t) => { const dt = (t - dernier) / 1000; dernier = t; angle += (tpm / 60) * 360 * dt * 0.02; roue.setAttribute('transform', `rotate(${angle % 360} ${c} ${c})`); id = requestAnimationFrame(boucle); };
  id = requestAnimationFrame(boucle);
  return { svg: S, regler(v) { tpm = v; }, arreter() { cancelAnimationFrame(id); } };
}
// (le disque est ralenti 50 fois à l'écran : à quelques milliers de tours par minute, l'œil ne verrait qu'un flou)

// ====================================================================
//  Page 1 : plus de piles, plus vite
// ====================================================================
function piles(app, livre) {
  app.vider(); app.titre('Une, deux, trois, quatre piles');
  const D = disque(); app.arret = D.arreter;
  const etat = { n: 1 };
  const sortie = el('div');
  const maj = () => {
    const u = etat.n * V.pile;
    D.regler(C.vitesseMoteur(u));
    sortie.replaceChildren(grands([['piles', etat.n], ['tension', `${fixe(u, 1)} V`], ['vitesse (modèle)', `${nombre(C.vitesseMoteur(u), 0)} tours/min`]]));
    livre.signaler('piles', { n: etat.n });
  };
  const r = el('input', { type: 'range', min: 0, max: NB_PILES, step: 1, value: 1, 'aria-label': 'nombre de piles', oninput: (e) => { etat.n = +e.target.value; maj(); } });
  app.corps.append(el('div', { class: 'disque-boite' }, D.svg), sortie, el('label', { class: 'curseur-rob' }, 'Piles :', r, ''),
    el('p', { class: 'etiquette' }, `Modèle simple : vitesse = ${nombre(C.VITESSE_PAR_VOLT, 0)} tours par minute pour chaque volt (un réglage typique de petit moteur de jouet, pas une mesure). Un vrai moteur ralentit quand il porte une charge. Le disque est dessiné 50 fois plus lent que le vrai.`));
  app.piles = { regler(n) { etat.n = n; r.value = n; maj(); } };
  maj();
}

// ====================================================================
//  Page 2 : allumer, éteindre… à la main
// ====================================================================
function aLaMain(app, livre) {
  app.vider(); app.titre('Le doigt sur l\'interrupteur');
  const D = disque(); app.arret = D.arreter;
  const etat = { allume: false, v: 0, dansZone: 0, gagne: false };
  const max = C.vitesseMoteur(BATTERIE);
  const jauge = el('div', { class: 'jauge-rob' }, el('div', { class: 'zone-cible' }), el('div', { class: 'aiguille-jauge' }));
  const texte = el('p', { class: 'q-rob', 'aria-live': 'polite' });
  const tic = () => {
    etat.v += ((etat.allume ? max : 0) - etat.v) / 45; // inertie : la vitesse suit lentement
    D.regler(etat.v);
    jauge.lastChild.style.left = `${(etat.v / max) * 100}%`;
    const r = etat.v / max;
    if (r > 0.4 && r < 0.6) etat.dansZone++; else etat.dansZone = 0;
    texte.textContent = `Vitesse : ${nombre(r * 100, 0)} % de la vitesse à fond.${etat.dansZone > 0 ? ' Tu es dans la zone verte !' : ''}`;
    if (etat.dansZone > 180 && !etat.gagne) { etat.gagne = true; livre.reussir('main'); livre.signaler('moitie'); }
    app.anim = requestAnimationFrame(tic);
  };
  const b = el('button', { class: 'principal gros-bouton-rob', onpointerdown: (e) => { e.preventDefault(); etat.allume = true; b.classList.add('appuye'); }, onpointerup: () => { etat.allume = false; b.classList.remove('appuye'); }, onpointerleave: () => { etat.allume = false; b.classList.remove('appuye'); }, oncontextmenu: (e) => e.preventDefault() }, '⚡ Appuie (garde le doigt)');
  app.corps.append(el('div', { class: 'disque-boite' }, D.svg), jauge, el('p', { class: 'etiquette' }, 'La zone verte : entre 40 % et 60 % de la vitesse à fond. Restes-y 3 secondes.'), el('div', { class: 'rangee' }, b), texte);
  app.main = { etat };
  tic();
}

// ====================================================================
//  Page 3 et 4 : le signal MLI, sa moyenne, et la vitesse qui suit
// ====================================================================
function signal(app, livre, { avecFrequence = false } = {}) {
  app.vider(); app.titre(avecFrequence ? 'Lentement ou très vite ?' : 'Allumé, éteint : la tension moyenne');
  const etat = { r: 0.5, points: avecFrequence ? 25 : 100 };
  const periodes = 4;
  const G = graphe({ largeur: 560, hauteur: 260, x: { min: 0, max: periodes, titre: 'temps (en périodes : un « allumé + éteint » = 1)', format: (v) => nombre(v, 0) }, y: { min: 0, max: 6.5, titre: 'tension (volts)', format: (v) => nombre(v, 0) },
    aide: ['De gauche à droite, le temps qui passe. Une graduation = une période : un moment allumé suivi d\'un moment éteint.', `Les créneaux orange : la tension envoyée au moteur. En haut, ${fixe(BATTERIE, 0)} V (allumé) ; en bas, 0 V (éteint).`, 'La ligne verte en pointillés : la tension moyenne. C\'est comme si on étalait les créneaux pour faire une surface plate.', 'Touche le graphique pour lire la moyenne.'] });
  const G2 = avecFrequence ? graphe({ largeur: 560, hauteur: 220, x: { min: 0, max: 600, titre: 'temps (petits pas de calcul)', format: (v) => nombre(v, 0) }, y: { min: 0, max: 13000, titre: 'vitesse (tours/min)', format: (v) => nombre(v, 0) },
    aide: ['De gauche à droite, le temps. En hauteur, la vitesse du moteur (dans le modèle).', 'Si on allume et éteint lentement, la vitesse monte et descend en dents de scie : le moteur saccade.', 'Si on allume et éteint très vite, il n\'a pas le temps de ralentir : la courbe devient presque plate.'] }) : null;
  const sortie = el('div');
  function dessiner() {
    G.effacer();
    const u = BATTERIE, r = etat.r;
    let d = `M${G.X(0)},${G.Y(0)}`;
    for (let k = 0; k < periodes; k++) {
      d += ` L${G.X(k)},${G.Y(r > 0 ? u : 0)} L${G.X(k + r)},${G.Y(r > 0 ? u : 0)} L${G.X(k + r)},${G.Y(0)} L${G.X(k + 1)},${G.Y(0)}`;
    }
    G.couche.append(s('path', { d, class: 'creneaux-rob' }));
    const m = C.tensionMoyenne(u, r);
    G.couche.append(s('line', { x1: G.X(0), x2: G.X(periodes), y1: G.Y(m), y2: G.Y(m), class: 'marque-sci vert' }), s('text', { x: G.X(periodes) - 4, y: G.Y(m) - 6, 'text-anchor': 'end', class: 'etiquette-sci vert', texte: `moyenne : ${fixe(m, 1)} V` }),
      s('rect', { x: G.X(0), y: G.Y(6.5), width: G.X(periodes) - G.X(0), height: G.Y(0) - G.Y(6.5), class: 'zone-toucher-rob', onclick: () => G.lire(`Allumé <b>${pourcent(r, 0)}</b> du temps à ${fixe(u, 0)} V : en moyenne <b>${fixe(m, 1)} V</b> (${fixe(u, 0)} × ${nombre(r * 100, 0)} ÷ 100).`) }));
    sortie.replaceChildren(grands([['allumé', pourcent(r, 0)], ['tension moyenne', `${fixe(m, 1)} V`], ['vitesse (modèle)', `${nombre(C.vitesseMoteur(m), 0)} tours/min`]]));
    if (G2) {
      G2.effacer();
      const sig = C.signalMLI(u, r, Math.round(600 / etat.points), etat.points);
      const v = C.suiviInertie(sig, 60);
      G2.couche.append(s('path', { d: v.map((x, i) => `${i ? 'L' : 'M'}${G2.X(i)},${G2.Y(Math.min(x, 13000))}`).join(' '), class: 'courbe-vitesse-rob' }));
    }
    livre.signaler('mli', { r });
  }
  const r = el('input', { type: 'range', min: 0, max: 100, step: 5, value: 50, 'aria-label': 'part du temps allumé, en pourcentage', oninput: (e) => { etat.r = +e.target.value / 100; dessiner(); } });
  app.corps.append(G.boite, sortie, el('label', { class: 'curseur-rob' }, 'Allumé :', r, ''));
  if (G2) {
    const f = el('input', { type: 'range', min: 0, max: 3, step: 1, value: 0, 'aria-label': 'vitesse du clignotement', oninput: (e) => { etat.points = [200, 100, 25, 5][+e.target.value]; dessiner(); } });
    app.corps.append(G2.boite, el('label', { class: 'curseur-rob' }, 'Lent', f, 'Très vite'));
    app.frequence = { regler(k) { f.value = k; etat.points = [200, 100, 25, 5][k]; dessiner(); } };
    etat.points = 200;
  }
  app.signal = { regler(x) { etat.r = x; r.value = x * 100; dessiner(); } };
  dessiner();
}

// ====================================================================
//  Page 5 : le défi des tensions
// ====================================================================
const DEFIS = [3, 1.5, 4.5]; // volts voulus, avec la batterie de 4 piles
function defi(app, livre) {
  app.vider(); app.titre('Défi : la bonne tension');
  const etat = { k: livre.lire('defiMLI', 0) % DEFIS.length, r: 50 };
  const q = el('p', { class: 'q-rob' });
  const res = el('div', { 'aria-live': 'polite' });
  const v = el('b', {}, '50 %');
  const r = el('input', { type: 'range', min: 0, max: 100, step: 5, value: 50, 'aria-label': 'part du temps allumé', oninput: (e) => { etat.r = +e.target.value; v.textContent = `${etat.r} %`; } });
  const poser = () => { q.innerHTML = `Ta batterie : ${NB_PILES} piles = <b>${fixe(BATTERIE, 0)} V</b>. Le moteur doit recevoir en moyenne <b>${fixe(DEFIS[etat.k], 1)} V</b>. Combien de temps allumé ?`; res.replaceChildren(); };
  function verifier() {
    const m = C.tensionMoyenne(BATTERIE, etat.r / 100);
    const ok = Math.abs(m - DEFIS[etat.k]) < 1e-9;
    res.replaceChildren(el('p', { class: `q-rob ${ok ? 'bon-rob' : ''}`, html: ok ? `🎉 Oui ! ${fixe(BATTERIE, 0)} V × ${etat.r} % = <b>${fixe(m, 1)} V</b>.` : `Ça donne ${fixe(m, 2)} V en moyenne. ${m > DEFIS[etat.k] ? 'Trop : allume moins longtemps.' : 'Pas assez : allume plus longtemps.'}` }));
    if (ok) { livre.reussir(`defiMLI-${etat.k}`); livre.signaler('defi', { k: etat.k }); etat.k = (etat.k + 1) % DEFIS.length; livre.garder('defiMLI', etat.k); setTimeout(poser, 1800); }
    return ok;
  }
  app.corps.append(q, el('label', { class: 'curseur-rob' }, 'Allumé :', r, v), el('div', { class: 'rangee' }, el('button', { class: 'principal', onclick: verifier }, 'Vérifier')), res);
  app.defi = { verifier, regler(p) { etat.r = p; r.value = p; v.textContent = `${p} %`; }, reponse: () => (DEFIS[etat.k] / BATTERIE) * 100 };
  poser();
}

// ====================================================================
//  Pages 6 à 9 : le pont en H
// ====================================================================
const NOMS_RES = { avant: '↻ Le moteur tourne en avant', arriere: '↺ Le moteur tourne en arrière', frein: '⏹ Le moteur freine (ses deux fils sont reliés)', libre: '… Le moteur est libre (rien ne le pousse)', 'court-circuit': '🔥 COURT-CIRCUIT ! La pile est reliée à elle-même' };
function pont(app, livre, { table = false, joystick = false } = {}) {
  app.vider(); app.titre(joystick ? 'Le pont en H + la MLI' : 'Le pont en H');
  const W = 520, H = 330;
  const S = schema(s('svg', { class: 'dessin-rob', viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'un pont en H : quatre interrupteurs et un moteur au milieu' }), W, H);
  const etat = { S1: false, S2: false, S3: false, S4: false };
  const vues = new Set(livre.lire('pontVues', []));
  // positions : S1 haut gauche, S2 bas gauche, S3 haut droite, S4 bas droite
  const P = { S1: [140, 110], S2: [140, 230], S3: [380, 110], S4: [380, 230] };
  const fils = s('g'); const inter = s('g'); const centre = s('g');
  S.append(s('text', { x: 260, y: 26, 'text-anchor': 'middle', class: 'etiq-rob', texte: `+ de la batterie (${fixe(BATTERIE, 0)} V)` }), s('text', { x: 260, y: 318, 'text-anchor': 'middle', class: 'etiq-rob', texte: '− de la batterie' }), fils, centre, inter);
  const res = el('p', { class: 'q-rob res-pont', 'aria-live': 'polite' });
  const tableBoite = el('div');
  const resultat = () => C.pontH(etat);
  function dessiner() {
    const r = resultat();
    const actif = (chemin) => ((r === 'avant' && chemin === 'av') || (r === 'arriere' && chemin === 'ar') || (r === 'court-circuit' && chemin === 'cc'));
    // la batterie à gauche (+ en haut) : chaque chemin du courant part de son + et revient à son −
    fils.replaceChildren(
      s('path', { d: 'M60 40 H380 M60 300 H380 M60 40 V166 M60 174 V300', class: 'fil-rob' }),
      s('path', { d: 'M140 40 V90 M140 130 V210 M140 250 V300 M380 40 V90 M380 130 V210 M380 250 V300', class: 'fil-rob' }),
      s('path', { d: 'M140 170 H232 M288 170 H380', class: 'fil-rob' }),
      symbolePile(60, 170, { horizontal: false, courant: r === 'avant' || r === 'arriere' || r === 'court-circuit' }),
      s('text', { x: 60, y: 214, 'text-anchor': 'middle', class: 'etiq-rob petit', texte: 'batterie' }));
    // le chemin du courant
    const chemins = { av: ['M60 166 V40 H140 V170 H380 V300 H60 V174'], ar: ['M60 166 V40 H380 V170 H140 V300 H60 V174'],
      cc: [etat.S1 && etat.S2 && 'M60 166 V40 H140 V300 H60 V174', etat.S3 && etat.S4 && 'M60 166 V40 H380 V300 H60 V174'].filter(Boolean) };
    for (const k of ['av', 'ar', 'cc']) if (actif(k)) for (const d of chemins[k]) fils.append(s('path', { d, class: `fil-rob courant${k === 'cc' ? ' danger-rob' : ''}` }));
    centre.replaceChildren(symboleMoteur(260, 170, 26));
    if (r === 'avant' || r === 'arriere') centre.append(s('path', { d: r === 'avant' ? 'M240 130 A 34 34 0 0 1 284 134 l -2 -10 M284 134 l -10 2' : 'M280 130 A 34 34 0 0 0 236 134 l 2 -10 M236 134 l 10 2', fill: 'none', stroke: 'var(--bon)', 'stroke-width': 4, 'stroke-linecap': 'round' }));
    if (r === 'court-circuit') centre.append(s('text', { x: 260, y: 120, 'text-anchor': 'middle', class: 'danger-texte', texte: '🔥 court-circuit !' }));
    inter.replaceChildren(...Object.entries(P).map(([n, [x, y]]) => {
      const ferme = etat[n];
      const g = s('g', { class: `inter-pont${ferme ? ' ferme' : ''}`, 'data-s': n, role: 'button', tabindex: 0, 'aria-label': `interrupteur ${n} ${ferme ? 'fermé' : 'ouvert'}`, onclick: () => basculer(n), onkeydown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); basculer(n); } } },
        s('rect', { x: x - 36, y: y - 26, width: 72, height: 52, rx: 10, class: 'fond-inter' }),
        s('circle', { cx: x, cy: y - 20, r: 4, fill: '#333' }), s('circle', { cx: x, cy: y + 20, r: 4, fill: '#333' }),
        s('line', { x1: x, y1: y + 20, x2: ferme ? x : x + 16, y2: y - 18, stroke: '#333', 'stroke-width': 4, 'stroke-linecap': 'round' }),
        s('text', { x: x - 30, y: y + 5, class: 'etiq-rob', texte: n }));
      return g;
    }));
    res.textContent = NOMS_RES[r];
    res.classList.toggle('danger-rob', r === 'court-circuit');
    const cle = ['S1', 'S2', 'S3', 'S4'].map((n) => (etat[n] ? 1 : 0)).join('');
    vues.add(cle); livre.garder('pontVues', [...vues]);
    if (table) dessinerTable();
    livre.signaler(r === 'court-circuit' ? 'court' : r, { ...etat });
    if (r === 'avant' || r === 'arriere') { const deja = livre.lire('sens', []); if (!deja.includes(r)) livre.garder('sens', [...deja, r]); if (livre.lire('sens', []).length === 2) { livre.reussir('pont'); livre.signaler('deuxSens'); } }
  }
  function basculer(n, v = !etat[n]) { etat[n] = v; dessiner(); }
  function dessinerTable() {
    const T = C.tableVerite();
    const t = el('table', { class: 'table-rob' }, el('tr', {}, ...['S1', 'S2', 'S3', 'S4', 'le moteur…'].map((x) => el('th', {}, x))));
    for (const l of T) {
      const cle = ['S1', 'S2', 'S3', 'S4'].map((n) => (l[n] ? 1 : 0)).join('');
      const vu = vues.has(cle);
      t.append(el('tr', { class: vu ? 'vue' : '' }, ...['S1', 'S2', 'S3', 'S4'].map((n) => el('td', {}, l[n] ? 'fermé' : '·')), el('td', { class: vu ? l.resultat : '' }, vu ? NOMS_RES[l.resultat].replace(/^\S+ /, '') : '?')));
    }
    tableBoite.replaceChildren(el('p', { class: 'etiquette' }, `Lignes découvertes : ${[...vues].length} sur 16. Chaque fois que tu essaies une position, sa ligne se remplit.`), t);
  }
  const commandes = el('div', { class: 'rangee' }, el('button', { class: 'petit', onclick: () => { for (const n of Object.keys(etat)) etat[n] = false; dessiner(); } }, 'Tout ouvrir'));
  app.corps.append(S, res, commandes);
  if (table) app.corps.append(tableBoite);
  app.pont = {
    etat, resultat, basculer,
    poser(e) { Object.assign(etat, { S1: false, S2: false, S3: false, S4: false }, e); dessiner(); },
    toutDecouvrir() { for (const l of C.tableVerite()) vues.add(['S1', 'S2', 'S3', 'S4'].map((n) => (l[n] ? 1 : 0)).join('')); livre.garder('pontVues', [...vues]); dessiner(); },
  };
  if (joystick) {
    const D = disque(150); app.arret = D.arreter;
    const sortie = el('div');
    const j = el('input', { type: 'range', min: -100, max: 100, step: 10, value: 0, 'aria-label': 'manette : en arrière à gauche, en avant à droite', oninput: (e) => regler(+e.target.value) });
    function regler(p) {
      j.value = p;
      app.pont.poser(p > 0 ? { S1: true, S4: true } : p < 0 ? { S2: true, S3: true } : {});
      const u = C.tensionMoyenne(BATTERIE, Math.abs(p) / 100);
      D.regler(Math.sign(p) * C.vitesseMoteur(u));
      sortie.replaceChildren(grands([['sens', p > 0 ? 'en avant' : p < 0 ? 'en arrière' : 'arrêt'], ['allumé', `${Math.abs(p)} %`], ['tension moyenne', `${fixe(u, 1)} V`]]));
    }
    app.corps.prepend(el('div', { class: 'disque-boite' }, D.svg));
    app.corps.append(el('label', { class: 'curseur-rob' }, '◀ arrière', j, 'avant ▶'), sortie);
    app.manette = { regler };
    regler(0);
  }
  dessiner();
}

export default {
  titre: 'Plus vite, moins vite, à l\'envers',
  sousTitre: 'commander un moteur avec des interrupteurs',
  monter(zone) { return appli(zone); },
  actions: {},
  pages: [
    {
      chapitre: 'Vitesse',
      titre: 'Plus de piles, plus vite',
      texte: `<p>On peut changer la vitesse d'un petit moteur en changeant la ${TENSION} qu'on lui donne ${src('vitesseTension')}. Une pile : il tourne doucement. Quatre piles en file : il fonce.</p>
        <p>À droite, un ${mot('modèle', 'Une recette simplifiée qui imite le monde. Elle oublie des détails exprès.')} simple : la vitesse est proportionnelle à la tension. Deux fois plus de volts, deux fois plus vite.</p>
        <button class="montre" data-action="une">1 pile</button> <button class="montre" data-action="quatre">4 piles</button>
        <p>Mais un robot n'a qu'<b>une</b> batterie, toujours la même. Comment le faire aller à moitié vite ?</p>
        ${securite(`On reste avec des piles : jamais la prise du mur (${F.secteur230.v[0]} V) ${src('secteur230')}.`)}`,
      entree: (app, livre) => piles(app, livre),
      actions: { une: (app) => app.piles.regler(1), quatre: (app) => app.piles.regler(4) },
    },
    {
      titre: 'Allumer, éteindre… à la main',
      texte: `<p>Une idée : allumer, éteindre, allumer, éteindre… Le moteur n'a pas le temps de s'arrêter ni de foncer : il a de l'${INERTIE}.</p>
        <p>Essaie ! Garde la vitesse dans la zone verte (environ la moitié) pendant 3 secondes, en appuyant et en relâchant le bouton.</p>
        <div data-quand="moitie" class="cache"><p>🎉 Bravo ! Tu as fait aller le moteur à moitié vite avec une batterie pleine. Tu étais allumé à peu près la moitié du temps.</p></div>`,
      entree: (app, livre) => aLaMain(app, livre),
    },
    {
      chapitre: 'La MLI',
      titre: 'La tension moyenne',
      texte: `<p>Les robots font exactement ça, mais avec une puce électronique : c'est la ${MLI}.</p>
        <p>La part du temps où c'est allumé s'appelle le ${RAPPORT}. Il se compte en pourcentage : 100 %, c'est tout le temps allumé ${src('rapportCyclique')} ; 50 %, la moitié du temps ${src('mliMoitie')}.</p>
        <p>Le moteur ne « sent » que la ${MOYENNE} ${src('mliMoyenne')}. Avec ${NB_PILES} piles (${fixe(BATTERIE, 0)} V), allumé la moitié du temps, c'est comme ${fixe(C.tensionMoyenne(BATTERIE, 0.5), 0)} V.</p>
        <p class="etiquette">La recette : tension moyenne = tension de la batterie × part du temps allumé.</p>
        <button class="montre" data-action="quart">Allumé 25 %</button> <button class="montre" data-action="trois">Allumé 75 %</button>`,
      entree: (app, livre) => signal(app, livre),
      actions: { quart: (app) => app.signal.regler(0.25), trois: (app) => app.signal.regler(0.75) },
    },
    {
      titre: 'Très, très vite',
      texte: `<p>Si on allume et éteint trop lentement, le moteur <b>saccade</b> : il accélère, ralentit, accélère…</p>
        <p>Pour un moteur, on clignote entre quelques milliers et quelques dizaines de milliers de fois par seconde ${src('mliMoteurKHz')} ! Ton doigt ne pourrait jamais. Le moteur, lui, n'a plus du tout le temps de ralentir : sa vitesse devient lisse.</p>
        <p>Regarde le deuxième graphique en poussant le curseur de « Lent » vers « Très vite ».</p>
        <button class="montre" data-action="lent">Lent</button> <button class="montre" data-action="vite">Très vite</button>`,
      entree: (app, livre) => signal(app, livre, { avecFrequence: true }),
      actions: { lent: (app) => app.frequence.regler(0), vite: (app) => app.frequence.regler(3) },
    },
    {
      titre: 'Défi : la bonne tension',
      texte: `<p>À toi de jouer à la puce électronique ! On veut une certaine tension moyenne avec une batterie de ${fixe(BATTERIE, 0)} V.</p>
        <p>Indice : ${fixe(DEFIS[0], 0)} V, c'est la moitié de ${fixe(BATTERIE, 0)} V.</p>
        <button class="montre" data-action="aide">Montre-moi la réponse</button>
        <div data-quand="defi" class="cache"><p>Bien joué ! Un nouveau défi arrive.</p></div>`,
      entree: (app, livre) => defi(app, livre),
      actions: { aide: (app) => { app.defi.regler(app.defi.reponse()); app.defi.verifier(); } },
    },
    {
      chapitre: 'Le sens',
      titre: 'Le pont en H',
      texte: `<p>Pour qu'un moteur tourne à l'envers, il faut que le courant le traverse dans l'autre sens. Un robot ne peut pas retourner sa pile… alors on met <b>quatre interrupteurs</b> autour du moteur.</p>
        <p>Dessinés, ils forment la lettre <b>H</b>, avec le moteur sur la barre du milieu ${src('pontHNom')} : c'est le ${PONT}. On en met dans les robots pour aller en avant ou en arrière ${src('pontH')}.</p>
        <p>Touche les interrupteurs. Trouve comment faire tourner le moteur dans <b>les deux sens</b>.</p>
        <button class="montre" data-action="avant">Montre-moi en avant</button> <button class="montre" data-action="arriere">En arrière</button>
        <div data-quand="deuxSens" class="cache"><p>🎉 Tu as trouvé les deux sens : S1 + S4 fait passer le courant dans un sens, S2 + S3 dans l'autre ${src('pontHSens')}.</p></div>`,
      entree: (app, livre) => pont(app, livre),
      actions: { avant: (app) => app.pont.poser({ S1: true, S4: true }), arriere: (app) => app.pont.poser({ S2: true, S3: true }) },
    },
    {
      titre: 'La position interdite',
      texte: `<p>Attention, il y a un piège ! Si on ferme <b>S1 et S2</b> en même temps (ou S3 et S4), le + de la batterie est relié directement au − : c'est un ${COURT} ${src('pontHCourt')}.</p>
        <p>Le courant ne passe même plus par le moteur. Il est énorme, et la batterie chauffe très vite.</p>
        <button class="montre" data-action="court">Montre-moi (sans danger, c'est un dessin)</button>
        ${securite(`Dans la vraie vie, un fil entre le + et le − d'une pile la fait chauffer ${src('courtCircuitChaud')}. Une batterie au lithium peut même s'enflammer ${src('lithiumCourt')}. Les puces « pilotes de moteur » sont fabriquées pour que cette position soit impossible.`)}`,
      entree: (app, livre) => pont(app, livre),
      actions: { court: (app) => app.pont.poser({ S1: true, S2: true }) },
    },
    {
      titre: 'La table de vérité',
      texte: `<p>Avec quatre interrupteurs, chacun ouvert ou fermé, combien de positions ? 2 × 2 × 2 × 2 = <b>${2 ** 4}</b>.</p>
        <p>Les ingénieurs les rangent dans une <b>table de vérité</b> : une ligne par position, et ce que fait le moteur. Remplis-la en essayant les positions à droite !</p>
        <p>Combien de lignes sont des courts-circuits ? Devine avant de tout découvrir.</p>
        <button class="montre" data-action="tout">Découvre toute la table</button>
        <p class="etiquette">Réponse quand la table est pleine : ${C.tableVerite().filter((l) => l.resultat === 'court-circuit').length} courts-circuits, ${C.tableVerite().filter((l) => l.resultat === 'avant' || l.resultat === 'arriere').length} lignes qui font tourner, ${C.tableVerite().filter((l) => l.resultat === 'frein').length} qui freinent.</p>`,
      entree: (app, livre) => pont(app, livre, { table: true }),
      actions: { tout: (app) => app.pont.toutDecouvrir() },
    },
    {
      chapitre: 'Ensemble',
      titre: 'Une manette : le pont en H et la MLI',
      texte: `<p>Mettons tout ensemble ! Le pont en H choisit le <b>sens</b>, la MLI choisit la <b>vitesse</b> : on allume et on éteint très vite les interrupteurs du pont.</p>
        <p>Pousse la manette : vers la droite, S1 et S4 ; vers la gauche, S2 et S3. Plus tu pousses loin, plus c'est allumé longtemps.</p>
        <button class="montre" data-action="doux">Doucement en avant</button> <button class="montre" data-action="recul">À fond en arrière</button>
        <p>Dans les robots, une petite puce appelée <b>pilote de moteur</b> contient le pont en H. Le « cerveau » du robot lui dit seulement : « sens, et combien de pour cent ». La suite : <a href="livre.html?l=robots/actionneurs">les muscles des robots</a>.</p>`,
      entree: (app, livre) => pont(app, livre, { joystick: true }),
      actions: { doux: (app) => app.manette.regler(30), recul: (app) => app.manette.regler(-100) },
    },
  ],
};
