// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « Quand l'intuition se trompe » : chaque casse-tête = parier → tester → expliquer → pourquoi notre cerveau se trompe.
// Lourd et léger, l'expérience de pensée de Galilée, la feuille et le livre, la ficelle autour de la Terre,
// les scarabées dorés (taux de base), les champions du premier tour (retour vers la moyenne).
import { el, nombre, pourcent, fractionHTML } from '../../../commun/outils.js';
import { appli, graphe, s, fixe, virgule, pari } from '../modeles/dessins.js';
import { F, V, src } from '../modeles/faits.js';
import * as C from '../modeles/calculs.js';
import { noterHypothese } from '../../../commun/hypothese.js';

const mot = (m, def) => `<span class="mot" data-def="${def}">${m}</span>`;
const INTUITION = mot('intuition', 'Ce que ton cerveau devine tout de suite, sans calculer. C\'est très utile pour aller vite… mais ça se trompe parfois.');
const cerveau = (t) => `<div class="encadre cerveau-sci"><b>🧠 Pourquoi notre cerveau se trompe :</b> ${t}</div>`;
const H_CHUTE = 10, H_TABLE = 1.5;

// ---------- Les paris de l'enfant (gardés) ----------
function noterPari(livre, id, bon) { const p = livre.lire('paris', {}); p[id] = bon; livre.garder('paris', p); }
const CASSE_TETES = [
  ['lourd', 'Lourd ou léger ?'], ['galilee', 'Les deux pierres attachées'], ['feuille', 'La feuille et le livre'],
  ['ficelle', 'La ficelle autour de la Terre'], ['dores', 'Les scarabées dorés'], ['champions', 'Les champions du premier tour'],
];
function tableau(app, livre) {
  app.vider(); app.titre('Tes paris');
  const p = livre.lire('paris', {});
  app.corps.append(el('div', { class: 'carte-appli' }, el('ul', { class: 'liste-paris' }, ...CASSE_TETES.map(([id, t]) => el('li', {}, id in p ? (p[id] ? '✔️ ' : '💡 ') : '⬜ ', t, id in p ? el('small', {}, p[id] ? ' (bien parié)' : ' (tu as appris quelque chose)') : el('small', {}, ' (pas encore joué)'))))),
    el('p', { class: 'etiquette' }, '💡 = ton intuition s\'est trompée. C\'est le meilleur moment : c\'est là qu\'on apprend !'));
}

// ---------- Une course de chute ----------
/** Deux (ou trois) objets lâchés ensemble de h mètres ; animation au ralenti ×(ralenti) */
function course(app, objets, h, { ralenti = 3, quand } = {}) {
  const W = 120 * objets.length + 40, Hpx = 300, haut = 46, bas = 270;
  const S = s('svg', { class: 'dessin-sci graphe-sci course-sci', viewBox: `0 0 ${W} ${Hpx}`, role: 'img', 'aria-label': 'des objets lâchés en même temps tombent jusqu\'au sol' });
  S.append(s('line', { x1: 10, x2: W - 10, y1: bas + 12, y2: bas + 12, class: 'sol-sci' }), s('text', { x: 12, y: 16, class: 'grad', texte: `lâchés de ${nombre(h, 1)} m (au ralenti)` }));
  const durees = objets.map((o) => C.chuteAvecAir(C.OBJETS[o], h));
  const formes = objets.map((o, i) => {
    const x = 70 + i * 120;
    const f = o === 'fer' || o === 'bois' ? s('circle', { cx: x, cy: haut, r: 14, class: `boule-${o}` })
      : o === 'boulette' ? s('circle', { cx: x, cy: haut, r: 9, class: 'boulette' })
        : s('rect', { x: x - 30, y: haut - (o === 'feuille' ? 1 : 9), width: 60, height: o === 'feuille' ? 3 : 18, class: o === 'feuille' ? 'feuille' : 'livre-objet' });
    S.append(f, s('text', { x, y: bas + 28, 'text-anchor': 'middle', class: 'grad', texte: C.OBJETS[o].nom }));
    return f;
  });
  const resultat = el('div', { class: 'grands-sci' });
  function lancer() {
    cancelAnimationFrame(app.anim);
    const t0 = performance.now();
    const pos = (o, t) => { // position (m) au temps t, recalculée pas à pas (même calcul que chuteAvecAir)
      const k = C.OBJETS[o].surface ? (0.5 * 1.2 * C.OBJETS[o].cx * C.OBJETS[o].surface) / C.OBJETS[o].masse : 0;
      let y = 0, v = 0; const dt = 0.002;
      for (let u = 0; u < t && y < h; u += dt) { v += (V.g - k * v * v) * dt; y += v * dt; }
      return Math.min(y, h);
    };
    const pas = () => {
      const t = (performance.now() - t0) / 1000 / ralenti;
      objets.forEach((o, i) => {
        const y = haut + (bas - haut) * (pos(o, t) / h);
        const f = formes[i];
        if (f.tagName === 'circle') f.setAttribute('cy', y); else f.setAttribute('y', y - (o === 'feuille' ? 1 : 9));
      });
      if (t < Math.max(...durees)) app.anim = requestAnimationFrame(pas);
      else montrer();
    };
    pas();
  }
  function montrer() {
    resultat.innerHTML = objets.map((o, i) => `<div>${C.OBJETS[o].nom}<b>${fixe(durees[i], 2)} s</b></div>`).join('');
    if (quand) quand(durees);
  }
  return { S, resultat, lancer, montrer, durees };
}

// ---------- 1. Lourd ou léger ----------
function lourd(app, livre) {
  app.vider(); app.titre('Lourd ou léger : qui touche le sol en premier ?');
  const info = el('div', { class: 'q-sci' });
  let fini = null;
  const relancer = el('button', { disabled: true, onclick: () => c.lancer() }, '↻ Relancer');
  const c = course(app, ['fer', 'bois'], H_CHUTE, { quand: (d) => {
    if (fini) { fini(); fini = null; }
    relancer.disabled = false;
    info.innerHTML = `Écart : <b>${fixe(Math.abs(d[1] - d[0]), 2)} s</b> seulement, alors que la boule de fer est ${nombre(C.OBJETS.fer.masse / C.OBJETS.bois.masse, 0)} fois plus lourde ! Sans air, l'écart serait exactement zéro.`;
    livre.signaler('course', { d });
  } });
  const boite = pari('Deux boules de même taille, une en fer (lourde), une en bois (légère), lâchées ensemble de 10 m :', [{ v: 'fer', t: 'Le fer arrive bien avant' }, { v: 'ensemble', t: 'Presque ensemble' }, { v: 'bois', t: 'Le bois arrive avant' }],
    (v) => { noterPari(livre, 'lourd', v === 'ensemble'); return new Promise((ok) => { fini = ok; c.lancer(); }); },
    { livre, id: 'lourd', reponse: 'ensemble',
      rappel: `La boule de fer est ${nombre(C.OBJETS.fer.masse / C.OBJETS.bois.masse, 0)} fois plus lourde. Les deux ont la même taille, donc l'air les freine pareil.`,
      pourquoi: [
        { v: 'lourd', t: 'Plus c\'est lourd, plus ça tombe vite', retour: 'C\'est ce que pensait Aristote… et c\'est ce que la course dément : 10 fois plus lourd, et presque le même temps.' },
        { v: 'pareil', t: 'Sans l\'air, tout tombe à la même vitesse', juste: true },
        { v: 'air', t: 'L\'air freine un peu plus le bois, plus léger', retour: 'Bien vu : c\'est pour ça que le bois arrive un tout petit peu après, quelques centièmes de seconde.' },
      ] });
  app.corps.append(boite, c.S, el('div', { class: 'rangee' }, relancer), c.resultat, info);
  app.lourd = c;
}

// ---------- 2. Les deux pierres attachées ----------
function galilee(app, livre) {
  app.vider(); app.titre('Les deux pierres attachées');
  const [grande, petite] = F.salviati.v;
  const S = s('svg', { class: 'dessin-sci graphe-sci', viewBox: '0 0 520 220', role: 'img', 'aria-label': 'une grande pierre et une petite pierre attachées par une corde' });
  S.append(s('ellipse', { cx: 140, cy: 120, rx: 60, ry: 46, class: 'pierre' }), s('text', { x: 140, y: 125, 'text-anchor': 'middle', class: 'titre-axe', texte: `vitesse ${grande}` }),
    s('path', { d: 'M200,120 C260,60 300,180 360,120', class: 'corde' }),
    s('ellipse', { cx: 390, cy: 120, rx: 32, ry: 25, class: 'pierre' }), s('text', { x: 390, y: 125, 'text-anchor': 'middle', class: 'titre-axe', texte: `vitesse ${petite}` }));
  const raisons = el('div', { class: 'raisons-sci' });
  const r1 = `<b>Raison 1 :</b> la petite pierre, plus lente (${petite}), <b>freine</b> la grande (${grande}). Ensemble, elles vont <b>moins vite que ${grande}</b>.`;
  const r2 = `<b>Raison 2 :</b> attachées, elles forment une pierre <b>plus lourde</b> que la grande toute seule. Si « plus lourd = plus rapide », elles vont <b>plus vite que ${grande}</b>.`;
  const montrer = (k) => {
    raisons.innerHTML = (k >= 1 ? `<div class="carte-appli">${r1}</div>` : '') + (k >= 2 ? `<div class="carte-appli">${r2}</div><div class="carte-appli fin">🤯 Moins vite <b>et</b> plus vite que ${grande} en même temps : impossible ! L'idée de départ (« plus lourd = plus rapide ») est donc fausse. Toutes tombent à la même vitesse (si l'air ne les gêne pas).</div>` : '');
    if (k >= 2) livre.signaler('contradiction', {});
  };
  const boite = pari(`Si « plus lourd = plus rapide », que fait la paire attachée ?`, [{ v: 'moins', t: `Moins vite que ${grande}` }, { v: 'plus', t: `Plus vite que ${grande}` }],
    (v) => { noterPari(livre, 'galilee', true); montrer(1); return new Promise((ok) => setTimeout(() => { montrer(2); ok(); }, 600)); },
    { livre, id: 'galilee', reponse: (v) => v,
      pourquoi: [{ v: 'freine', t: 'La petite pierre, plus lente, freine la grande' }, { v: 'lourde', t: 'Attachées, elles font une pierre plus lourde' }],
      comparer: (v) => `Ton hypothèse : <b>${v === 'moins' ? 'moins vite' : 'plus vite'}</b>. Elle se défend très bien… et l'autre réponse aussi ! Deux raisonnements justes qui donnent deux réponses opposées : c'est l'idée de départ, « plus lourd = plus rapide », qui est fausse. C'est le raisonnement de Galilée.` });
  app.corps.append(S, boite, raisons);
  app.galilee = { montrer };
}

// ---------- 3. La feuille et le livre ----------
function feuille(app, livre) {
  app.vider(); app.titre('La feuille et le livre');
  const zone = el('div');
  const info = el('div', { class: 'q-sci' });
  const essais = [
    { id: 'plate', objets: ['livre', 'feuille'], q: 'Un livre et une feuille à plat, lâchés ensemble :', choix: [{ v: 'livre', t: 'Le livre d\'abord' }, { v: 'ensemble', t: 'Ensemble' }], bon: 'livre' },
    { id: 'boulette', objets: ['livre', 'boulette'], q: 'Et si on froisse la même feuille en boulette ?', choix: [{ v: 'livre', t: 'Le livre bien avant' }, { v: 'ensemble', t: 'Presque ensemble' }], bon: 'ensemble' },
    { id: 'dessus', objets: ['livre', 'surLivre'], q: 'Et si on pose la feuille à plat SUR le livre ?', choix: [{ v: 'livre', t: 'La feuille reste en arrière' }, { v: 'ensemble', t: 'Ils tombent ensemble' }], bon: 'ensemble' },
  ];
  let k = 0, bons = 0;
  function etape() {
    const e = essais[k];
    const c = course(app, e.objets, H_TABLE, { ralenti: 4, quand: (d) => {
      if (c.quandFinPari) c.quandFinPari();
      info.innerHTML = `${C.OBJETS[e.objets[0]].nom} : ${fixe(d[0], 2)} s ; ${C.OBJETS[e.objets[1]].nom} : ${fixe(d[1], 2)} s. ${k < essais.length - 1 ? '' : 'Sur le livre, la feuille ne touche plus l\'air : le livre lui ouvre le chemin !'}`;
      livre.signaler('feuille', { k });
      if (k < essais.length - 1) zone.append(el('button', { class: 'principal', onclick: () => { k++; etape(); } }, 'Expérience suivante ▶'));
      else { noterPari(livre, 'feuille', bons === essais.length); livre.signaler('feuille-fin', { bons }); }
    } });
    let fini = null;
    const quandFin = () => { if (fini) { fini(); fini = null; } };
    zone.replaceChildren(pari(e.q, e.choix, (v) => { if (v === e.bon) bons++; return new Promise((ok) => { fini = ok; c.lancer(); }); },
      { livre, id: `feuille-${e.id}`, reponse: e.bon,
        rappel: k === 0 ? 'L\'air freine ce qui tombe, surtout les objets larges et légers.' : null,
        pourquoi: [
          { v: 'poids', t: 'Le livre est plus lourd', retour: k === 0 ? 'Le poids n\'est pas la raison : c\'est l\'air qui freine la feuille. Regarde la suite : la même feuille, froissée…' : 'Le poids n\'a pas changé… et pourtant le résultat, si : c\'est l\'air qui compte.' },
          { v: 'air', t: 'L\'air freine la feuille, large et légère', juste: e.id === 'plate' },
          { v: 'forme', t: 'Froissée, elle a moins d\'air à pousser', juste: e.id === 'boulette' },
          { v: 'abri', t: 'Le livre pousse l\'air devant elle', juste: e.id === 'dessus' },
        ] }), c.S, c.resultat);
    c.quandFinPari = quandFin;
    info.textContent = '';
  }
  app.corps.append(zone, info);
  etape();
  app.feuille = { suivant() { if (k < essais.length - 1) { k++; etape(); } } };
}

// ---------- 4. La ficelle autour de la Terre ----------
const RONDS = [
  { id: 'gobelet', nom: 'un gobelet', rayon: 0.04 },
  { id: 'table', nom: 'une table ronde', rayon: 0.6 },
  { id: 'terre', nom: 'la Terre', rayon: (V.terreKm * 1000) / (2 * Math.PI) },
];
const ECART_FICELLE = 0.1; // on écarte la ficelle de 10 cm tout autour
function ficelle(app, livre) {
  app.vider(); app.titre('La ficelle autour de la Terre');
  const etat = { rond: 'terre', revele: false };
  const S = s('svg', { class: 'dessin-sci graphe-sci', viewBox: '0 0 360 260', role: 'img', 'aria-label': 'un rond entouré d\'une ficelle collée, et d\'une ficelle écartée de 10 cm' });
  const info = el('div', { class: 'q-sci' });
  function dessiner() {
    const r = RONDS.find((x) => x.id === etat.rond);
    S.replaceChildren(s('circle', { cx: 180, cy: 130, r: 90, class: `rond-${r.id}` }), s('circle', { cx: 180, cy: 130, r: 90, class: 'ficelle-collee' }), s('circle', { cx: 180, cy: 130, r: 104, class: 'ficelle-ecartee' }),
      s('text', { x: 180, y: 134, 'text-anchor': 'middle', class: 'titre-axe', texte: r.nom }), s('text', { x: 180, y: 252, 'text-anchor': 'middle', class: 'grad', texte: 'ficelle écartée de 10 cm partout (l\'écart est exagéré sur le dessin)' }));
    const plus = C.ficelleEnPlus(r.rayon, ECART_FICELLE);
    if (etat.revele) info.innerHTML = `Autour de ${r.nom} (tour : ${r.id === 'terre' ? `environ ${nombre(V.terreKm, 0)} km` : `${nombre(2 * Math.PI * r.rayon * 100, 0)} cm`}) : il faut <b>${nombre(plus * 100, 1)} cm</b> de ficelle en plus. Toujours pareil !`;
  }
  const boutons = RONDS.map((r) => el('button', { class: 'petit', onclick: () => { etat.rond = r.id; dessiner(); livre.signaler('rond', { id: r.id }); } }, r.nom));
  app.corps.append(pari(`On serre une ficelle autour de la Terre (environ ${nombre(V.terreKm, 0)} km de tour). Puis on veut l'écarter de 10 cm du sol, partout. Combien de ficelle faut-il ajouter ?`,
    [{ v: 'cm', t: 'Moins d\'un mètre' }, { v: 'km', t: 'Des kilomètres' }, { v: 'mille', t: 'Des milliers de kilomètres' }], (v) => { noterPari(livre, 'ficelle', v === 'cm'); etat.revele = true; dessiner(); livre.signaler('ficelle', { v }); },
    { livre, id: 'ficelle', reponse: 'cm',
      rappel: 'Le tour d\'un rond = 2 × π × son rayon, à peu près 6,28 × le rayon.',
      pourquoi: [
        { v: 'enorme', t: 'La Terre est énorme : il faut beaucoup de ficelle', retour: 'C\'est l\'intuition de presque tout le monde ! Mais la taille de la Terre ne compte pas : seul l\'écart de 10 cm compte.' },
        { v: 'calcul', t: 'Le rayon grandit de 10 cm, donc le tour de 6,28 × 10 cm', juste: true },
      ],
      expliquer: () => `6,28 × 10 cm = <b>62,8 cm</b>, quelle que soit la taille du rond.` }),
  S, el('div', { class: 'rangee' }, 'Essaie aussi avec :', ...boutons), info);
  dessiner();
  app.ficelle = { choisir(id) { etat.rond = id; etat.revele = true; dessiner(); } };
}

// ---------- 5. Les scarabées dorés ----------
function dores(app, livre) {
  app.vider(); app.titre('Le détecteur de scarabées dorés');
  const N = 1000, R = C.detecteur(N, 100, 9, 1);
  // qui est doré, qui bipe : rangés pour que le compte soit exact (9 dorés sur 10 bipent, 99 normaux sur 990)
  const jetons = Array.from({ length: N }, (_, i) => ({ dore: i % 100 === 37, bipe: false }));
  let d = 0, nrm = 0;
  for (const j of jetons) { if (j.dore) { if (d++ < R.bipsDores) j.bipe = true; } else if (nrm++ % 10 === 3) j.bipe = true; }
  const etat = { etape: 0 };
  const S = s('svg', { class: 'dessin-sci grille-jetons', viewBox: '0 0 400 250', role: 'img', 'aria-label': 'mille scarabées rangés en grille' });
  const info = el('div', { class: 'q-sci' });
  function dessiner() {
    S.replaceChildren();
    jetons.forEach((j, i) => {
      const x = 5 + (i % 40) * 9.75, y = 5 + Math.floor(i / 40) * 9.75;
      let classe = 'jeton-normal';
      if (etat.etape >= 1 && j.dore) classe = 'jeton-dore';
      if (etat.etape >= 2 && j.bipe) classe += ' bipe';
      if (etat.etape >= 3 && !j.bipe) classe += ' efface';
      S.append(s('circle', { cx: x + 4, cy: y + 4, r: 3.6, class: classe }));
    });
  }
  const textes = [
    `Voici ${nombre(N, 0)} scarabées. 1 sur 100 est doré (très rare !).`,
    `Les dorés en jaune : <b>${R.dores}</b> sur ${nombre(N, 0)}.`,
    `On passe le détecteur. Il bipe (cercle rouge) pour 9 dorés sur 10 : <b>${R.bipsDores}</b> dorés. Mais il bipe aussi par erreur pour 1 normal sur 10 : <b>${R.bipsNormaux}</b> normaux !`,
    `On ne garde que ceux qui ont bipé : <b>${R.bips}</b>. Combien sont dorés ? <b>${R.bipsDores}</b> seulement ! ${R.bipsDores} sur ${R.bips}, c'est ${fractionHTML(R.bipsDores, R.bips)} ≈ <b>${pourcent(R.chance, 0)}</b>.`,
  ];
  const suivant = el('button', { class: 'principal', onclick: () => avancer() }, 'Étape suivante ▶');
  function avancer() {
    if (etat.etape < 3) etat.etape++;
    dessiner(); info.innerHTML = textes[etat.etape];
    if (etat.etape === 3) { suivant.disabled = true; livre.signaler('compte', R); }
  }
  suivant.disabled = true; // on compte APRÈS avoir parié
  const boite = pari('Un scarabée fait biper le détecteur. Quelle est la chance qu\'il soit vraiment doré ?', [{ v: 90, t: 'Environ 9 sur 10' }, { v: 50, t: 'Environ 1 sur 2' }, { v: 8, t: 'Moins de 1 sur 10' }],
    (v) => { noterPari(livre, 'dores', v === 8); suivant.disabled = false; info.innerHTML = `${textes[etat.etape]}<br>Pari verrouillé ! Maintenant, comptons : touche « Étape suivante ».`; },
    { livre, id: 'dores', reponse: 8,
      rappel: '1 scarabée sur 100 est doré. Le détecteur bipe pour 9 dorés sur 10… et, par erreur, pour 1 normal sur 10.',
      pourquoi: [
        { v: 'fiable', t: 'Le détecteur a raison 9 fois sur 10', retour: 'C\'est le piège : il a raison 9 fois sur 10 pour les dorés, mais les normaux sont 99 fois plus nombreux… et 1 sur 10 bipe aussi.' },
        { v: 'rares', t: 'Les dorés sont si rares que la plupart des bips viennent des normaux', juste: true },
      ],
      comparer: (v, vrai, { defaut }) => `${defaut} Le compte avec les jetons (« Étape suivante ») va montrer pourquoi : environ ${R.bipsDores} dorés sur ${R.bips} bips.` });
  app.corps.append(boite, S, info, el('div', { class: 'rangee' }, suivant));
  dessiner(); info.innerHTML = textes[0];
  app.dores = { avancer, R };
}
function doresDefi(app, livre) {
  app.vider(); app.titre('À toi de compter');
  const R = C.detecteur(1000, 50, 9, 1);
  const champs = { bips: el('input', { type: 'number', min: 0, max: 1000, 'aria-label': 'nombre de bips en tout' }), dores: el('input', { type: 'number', min: 0, max: 1000, 'aria-label': 'nombre de dorés parmi les bips' }) };
  const info = el('div', { class: 'q-sci' });
  // Une seule réponse (on calcule d'abord, on vérifie ensuite), puis le calcul complet est montré
  let bouton;
  function verifier() {
    const b = +champs.bips.value, d = +champs.dores.value;
    if (!champs.bips.value || !champs.dores.value) { info.textContent = 'Écris tes deux nombres avant de vérifier.'; return; }
    for (const x of [champs.bips, champs.dores, bouton]) x.disabled = true;
    const ok = b === R.bips && d === R.bipsDores;
    const calcul = `Le calcul : 1 000 ÷ 50 = <b>${R.dores}</b> dorés, dont 9 sur 10 bipent : <b>${R.bipsDores}</b>. Les ${1000 - R.dores} normaux : 1 sur 10 bipe, ça fait <b>${R.bipsNormaux}</b>. En tout <b>${R.bips}</b> bips, dont ${R.bipsDores} dorés : ${fractionHTML(R.bipsDores, R.bips)} ≈ ${pourcent(R.chance, 0)}.`;
    info.innerHTML = ok ? `🎉 Exact ! ${calcul} Plus de dorés dans la prairie… et le bip devient plus fiable.`
      : `Ton compte : ${b} bips dont ${d} dorés. ${d === R.bipsDores ? 'Les dorés qui bipent, c\'est juste. ' : ''}${b !== R.bips ? 'Le total des bips ' + (b < R.bips ? 'oubliait sans doute les normaux qui bipent par erreur. ' : 'était trop grand. ') : ''}${calcul}`;
    if (ok) livre.reussir('dores');
    noterHypothese(livre, { id: 'dores-defi', question: 'Compter les bips et les dorés (1 sur 50)', pari: `${b} bips, ${d} dorés`, reponse: `${R.bips} bips, ${R.bipsDores} dorés`, proche: ok });
    livre.signaler('defi', { ok });
  }
  app.corps.append(el('div', { class: 'carte-appli' }, el('p', {}, 'Une autre prairie : ', el('b', {}, '1 scarabée sur 50'), ' est doré. Le même détecteur (bipe pour 9 dorés sur 10, et par erreur pour 1 normal sur 10). On teste 1 000 scarabées.'),
    el('label', { class: 'rangee' }, 'Combien de bips en tout ?', champs.bips), el('label', { class: 'rangee' }, 'Combien de dorés parmi eux ?', champs.dores), (bouton = el('button', { class: 'vert', onclick: verifier }, '🔒 Vérifier mon calcul'))), info);
  app.defi = { verifier, champs, R };
}

// ---------- 6. Les champions du premier tour ----------
function champions(app, livre) {
  app.vider(); app.titre('Le tournoi de lancer d\'anneaux');
  const etat = { graine: 9, revele: false };
  const G = graphe({ largeur: 560, hauteur: 320, x: { min: 0, max: 3, titre: 'manche', format: (v) => (v === 1 ? 'manche 1' : v === 2 ? 'manche 2' : '') , cibles: 3 }, y: { min: 0, max: 22, titre: 'points', format: (v) => nombre(v, 0) },
    aide: ['Chaque joueur a un point à gauche (son score de la manche 1) et un point à droite (manche 2), reliés par un trait.', 'Les traits orange : les 5 meilleurs de la manche 1. Les traits bleus : les 5 moins bons. Les gris : les autres.', 'Un trait qui descend : ce joueur a fait moins bien la 2ᵉ fois. Qui monte : mieux.', 'Les gros ronds : la moyenne de chaque groupe.', 'Touche un trait pour lire les scores.'] });
  const info = el('div', { class: 'q-sci' });
  let t, m;
  function dessiner() {
    G.effacer();
    const topIds = new Set(m.top.map((j) => j.i)), basIds = new Set(m.bas.map((j) => j.i));
    for (const j of t) {
      const classe = topIds.has(j.i) ? 'trait-top' : basIds.has(j.i) ? 'trait-bas' : 'trait-autre';
      const dx = ((j.i % 5) - 2) * 0.03;
      G.couche.append(s('line', { x1: G.X(1 + dx), y1: G.Y(j.m1), x2: G.X(etat.revele ? 2 + dx : 1 + dx), y2: G.Y(etat.revele ? j.m2 : j.m1), class: classe, onclick: () => G.lire(`Joueur ${j.i + 1} : ${j.m1} points à la manche 1${etat.revele ? `, ${j.m2} à la manche 2` : ''}.`) }),
        s('circle', { cx: G.X(1 + dx), cy: G.Y(j.m1), r: 3.5, class: classe }));
    }
    if (etat.revele) G.couche.append(s('circle', { cx: G.X(1), cy: G.Y(m.topM1), r: 8, class: 'moy-top' }), s('circle', { cx: G.X(2), cy: G.Y(m.topM2), r: 8, class: 'moy-top' }), s('circle', { cx: G.X(1), cy: G.Y(m.basM1), r: 8, class: 'moy-bas' }), s('circle', { cx: G.X(2), cy: G.Y(m.basM2), r: 8, class: 'moy-bas' }));
  }
  function nouveau(g) {
    etat.graine = g; etat.revele = false; t = C.tournoi(g); m = C.meilleurs(t);
    info.innerHTML = `20 joueurs. Score = adresse du joueur + deux dés (la chance). Les 5 meilleurs de la manche 1 ont en moyenne <b>${virgule(m.topM1, 1)}</b> points.`;
    dessiner();
  }
  function reveler(choix) {
    etat.revele = true; dessiner();
    const ok = m.topM2 < m.topM1;
    info.innerHTML = `Manche 2 : les 5 meilleurs passent de ${virgule(m.topM1, 1)} à <b>${virgule(m.topM2, 1)}</b> points en moyenne. Les 5 moins bons passent de ${virgule(m.basM1, 1)} à <b>${virgule(m.basM2, 1)}</b>. Personne n'a changé d'adresse : seuls les dés ont changé !`;
    if (choix) noterPari(livre, 'champions', choix === 'moins');
    livre.signaler('manche2', { ok });
  }
  const autre = el('button', { disabled: true, onclick: () => { nouveau(etat.graine + 1); reveler(); } }, '🎲 Un autre tournoi');
  app.corps.append(pari('Les 5 meilleurs de la manche 1 rejouent. À la manche 2, en moyenne, ils feront…', [{ v: 'mieux', t: 'Mieux' }, { v: 'pareil', t: 'Pareil' }, { v: 'moins', t: 'Moins bien' }], (v) => { reveler(v); autre.disabled = false; },
    { livre, id: 'champions', reponse: 'moins',
      rappel: 'Score = adresse du joueur + deux dés (la chance).',
      pourquoi: [
        { v: 'forts', t: 'Ce sont les meilleurs : ils resteront les meilleurs', retour: 'Ils restent bons (leur adresse ne change pas)… mais une partie de leur score venait de la chance, et la chance ne se répète pas.' },
        { v: 'chance', t: 'Ils ont aussi eu de la chance aux dés, et elle ne se répète pas', juste: true },
        { v: 'fatigue', t: 'Ils seront fatigués' },
      ] }),
    G.boite, info, el('div', { class: 'rangee' }, autre));
  nouveau(9);
  app.champions = { reveler, nouveau };
}

// ---------- Le livre ----------
const dFer = C.chuteAvecAir(C.OBJETS.fer, H_CHUTE), dBois = C.chuteAvecAir(C.OBJETS.bois, H_CHUTE);
const R1 = C.detecteur(1000, 100, 9, 1);
let retour = 0; for (let g = 1; g <= 1000; g++) { const m = C.meilleurs(C.tournoi(g)); if (m.topM2 < m.topM1) retour++; }
export const STATS = { retour, dFer, dBois };

export default {
  titre: 'Quand l\'intuition se trompe',
  sousTitre: 'parier, tester, comprendre',
  monter(zone) { return appli(zone); },
  pages: [
    {
      chapitre: 'Comprendre', titre: 'Parier d\'abord',
      texte: `<p>Ton cerveau devine très vite : c'est l'${INTUITION}. Elle est précieuse… mais elle se trompe, et parfois de beaucoup !</p>
        <p>Dans ce livre, chaque casse-tête se joue en 4 temps :</p>
        <ol><li>🤔 <b>Tu paries</b>, sans calculer (c'est important : il faut savoir ce qu'on pensait avant).</li>
        <li>🔬 <b>On teste.</b></li><li>💡 <b>On explique.</b></li><li>🧠 <b>Pourquoi notre cerveau se trompe</b>, en une phrase.</li></ol>
        <p>Se tromper n'est pas grave : c'est même comme ça que la science avance. Les plus grands savants se sont trompés pendant des siècles sur la première question… Allons-y.</p>`,
      entree(app, livre) { tableau(app, livre); },
    },
    {
      chapitre: 'Tomber', titre: 'Lourd ou léger ?',
      texte: `<p>Deux boules de <b>même taille</b> : une en fer, très lourde, une en bois, légère. On les lâche ensemble du haut d'une maison (10 m).</p>
        <p>🤔 Parie à droite, puis regarde la course (au ralenti).</p>
        <div data-quand="course" class="cache"><p>Presque ensemble ! Avec notre simulation : fer ${fixe(dFer, 2)} s, bois ${fixe(dBois, 2)} s. Le petit écart vient de <b>l'air</b>, qui freine un peu plus la boule légère.</p>
        <p>Avant même la naissance de Galilée, le mathématicien Giambattista Benedetti se demandait déjà pourquoi une boule de fer et une de bois tombent à la même vitesse ${src('benedetti')}.</p>
        ${cerveau('les choses légères qu\'on voit tomber (plumes, feuilles) sont freinées par l\'air, alors notre cerveau a appris « léger = lent ». Ce n\'est pas le poids, c\'est l\'air.')}</div>`,
      entree(app, livre) { lourd(app, livre); },
    },
    {
      chapitre: 'Tomber', titre: 'Les deux pierres attachées',
      texte: `<p>Galilée a trouvé une façon de montrer que « plus lourd = plus rapide » est faux, <b>sans aucune expérience</b>, juste en réfléchissant. Une ${mot('expérience de pensée', 'Une expérience qu\'on fait dans sa tête, en raisonnant. Si on arrive à une chose impossible, c\'est que l\'idée de départ était fausse.')} !</p>
        <p>Une grande pierre tombe à la vitesse ${F.salviati.v[0]}, une petite à la vitesse ${F.salviati.v[1]} (ce sont les nombres de Galilée ${src('salviati')}). On les attache avec une corde.</p>
        <div data-quand="contradiction" class="cache">
        <p>Et la célèbre histoire de Galilée qui lâche des boules du haut de la tour de Pise ? C'est sans doute une <b>légende</b> : elle vient d'une biographie écrite par son élève Vincenzo Viviani en ${F.viviani.v[0]} ${src('viviani')}, et la plupart des historiens pensent que c'était une expérience de pensée ${src('pise')}.</p>
        <p>D'autres l'ont vraiment fait : Simon Stevin, avec deux boules de plomb, l'une 10 fois plus lourde, lâchées de 30 pieds (environ 9 m) : elles arrivent ensemble ${src('stevin')}.</p>
        <p>Et sur la Lune, sans air du tout, l'astronaute David Scott a lâché un marteau et une plume en ${F.apollo15.v[1]} : ils sont arrivés ensemble ${src('apollo15')} !</p>
        ${cerveau('il croit ce qu\'il a toujours entendu sans le vérifier. Pendant des siècles, presque personne n\'a essayé !')}</div>`,
      entree(app, livre) { galilee(app, livre); },
    },
    {
      chapitre: 'Tomber', titre: 'La feuille et le livre',
      texte: `<p>Maintenant, l'air ! Trois petites expériences, avec un livre et une feuille de papier (lâchés de 1,5 m, la hauteur d'une table haute).</p>
        <p>Tu peux les faire <b>pour de vrai</b> à la maison, avec un livre et une feuille (pas un livre précieux !).</p>
        <div data-quand="feuille-fin" class="cache"><p>La feuille à plat est freinée parce qu'elle pousse beaucoup d'air devant elle. Froissée, elle pousse peu d'air : elle tombe presque comme le livre. Posée sur le livre, elle n'a plus d'air à pousser : elle tombe avec lui.</p>
        ${cerveau('il pense que c\'est le poids qui compte, alors que c\'est la forme : la feuille froissée pèse exactement pareil que la feuille à plat.')}</div>`,
      entree(app, livre) { feuille(app, livre); },
    },
    {
      chapitre: 'Calculer', titre: 'La ficelle autour de la Terre',
      texte: `<p>Un casse-tête célèbre. On serre une ficelle tout autour de la Terre, au ras du sol. Puis on veut l'écarter de 10 cm, partout.</p>
        <p>🤔 Combien de ficelle faut-il ajouter ? Parie !</p>
        <div data-quand="ficelle" class="cache"><p>Seulement <b>${nombre(C.ficelleEnPlus(1, ECART_FICELLE) * 100, 1)} cm</b> ! Et c'est pareil pour un gobelet ou une table : essaie.</p>
        <p>Pourquoi ? Le tour d'un rond, c'est 2 × π × son rayon (π ≈ 3,14). Écarter de 10 cm, c'est ajouter 10 cm au rayon. Donc le tour grandit de 2 × 3,14 × 10 cm ≈ 62,8 cm, quelle que soit la taille du rond.</p>
        ${cerveau('il compare la ficelle à la taille énorme de la Terre, alors que seul l\'écart de 10 cm compte.')}</div>`,
      entree(app, livre) { ficelle(app, livre); },
    },
    {
      chapitre: 'Compter', titre: 'Les scarabées dorés',
      texte: `<p>Dans une prairie, <b>1 scarabée sur 100</b> est doré. Un détecteur bipe pour <b>9 dorés sur 10</b>. Mais il se trompe parfois : il bipe aussi pour <b>1 scarabée normal sur 10</b>.</p>
        <p>🤔 Le détecteur bipe. Est-ce un doré ? Parie, puis compte avec les jetons.</p>
        <p>(Pourquoi 1 000 scarabées et pas 100 ? Avec 100, il n'y aurait qu'un seul doré, et « 9 sur 10 » d'un seul scarabée, ça ne se compte pas !)</p>
        <div data-quand="compte" class="cache"><p>Moins de 1 chance sur 10 ! Les normaux sont tellement nombreux que leurs bips par erreur (${R1.bipsNormaux}) sont bien plus nombreux que les bips des vrais dorés (${R1.bipsDores}).</p>
        <p>Les savants appellent ça <b>oublier le taux de base</b> : on oublie que les dorés sont rares ${src('tauxDeBase')}.</p>
        ${cerveau('il regarde seulement « le détecteur a raison 9 fois sur 10 » et oublie de compter combien il y a de scarabées normaux.')}</div>`,
      entree(app, livre) { dores(app, livre); },
    },
    {
      chapitre: 'Compter', titre: 'À toi de compter',
      texte: `<div class="encadre defi">Une autre prairie, où 1 scarabée sur 50 est doré. Même détecteur. Sur 1 000 scarabées : combien de bips en tout, et combien de dorés parmi eux ?</div>
        <p>Astuce : fais comme avant. D'abord les dorés, puis les dorés qui bipent, puis les normaux, puis les normaux qui bipent par erreur.</p>`,
      entree(app, livre) { doresDefi(app, livre); },
    },
    {
      chapitre: 'Compter', titre: 'Les champions du premier tour',
      texte: `<p>Un tournoi de lancer d'anneaux. Chaque joueur a son <b>adresse</b> (qui ne change pas), mais il y a aussi de la <b>chance</b> (on la simule avec deux dés).</p>
        <p>🤔 Les 5 meilleurs de la manche 1 rejouent. Feront-ils aussi bien ?</p>
        <div data-quand="manche2" class="cache"><p>Moins bien, presque toujours ! Pas parce qu'ils ont pris la grosse tête : les meilleurs de la manche 1 avaient souvent <b>de l'adresse ET de la chance</b>. La chance, elle, ne revient pas forcément. Et les moins bons, malchanceux, remontent.</p>
        <p>Essaie d'autres tournois : sur 1 000 tournois simulés, les 5 meilleurs font moins bien à la manche 2 dans ${nombre(retour, 0)} tournois.</p>
        <p>On appelle ça le <b>retour vers la moyenne</b>, découvert par Francis Galton à la fin du XIX<sup>e</sup> siècle ${src('galton')}. Les sportifs le connaissent : un joueur qui fait une première saison exceptionnelle fait souvent moins bien la deuxième ${src('deuxiemeSaison')}.</p>
        ${cerveau('il cherche une cause à tout (« il s\'est relâché ! ») et oublie que la chance joue aussi.')}</div>`,
      entree(app, livre) { champions(app, livre); },
    },
    {
      chapitre: 'Ailleurs', titre: 'D\'autres pièges du hasard',
      texte: `<p>L'Exploratheque cache d'autres casse-têtes où l'intuition se trompe :</p>
        <ul><li><a href="livre.html?l=cartes/pieges">Les pièges du hasard</a> : le gros lot derrière une porte (le casse-tête de Monty Hall), et deux personnes nées le même jour dans une classe ;</li>
        <li><a href="livre.html?l=probabilites/non-transitifs">Les dés qui tournent en rond</a> : trois dés, chacun battu par un autre ;</li>
        <li><a href="livre.html?l=probabilites/somme-deux-des">La somme de deux dés</a> : pourquoi le 7 sort plus que le 12.</li></ul>
        <p>Pour chacun : parie d'abord, puis teste !</p>`,
      entree(app, livre) { tableau(app, livre); },
    },
    {
      chapitre: 'À retenir', titre: 'Ce qu\'on a appris',
      texte: `<div class="encadre retiens"><ul>
        <li>On parie <b>avant</b> de tester : sinon on croit toujours qu'on « le savait déjà ».</li>
        <li>Lourd ou léger tombent pareil : c'est l'air qui freine, selon la forme.</li>
        <li>Pour une chose rare, un détecteur qui bipe se trompe souvent : il faut <b>compter</b> les cas.</li>
        <li>Après un très bon (ou très mauvais) résultat, le suivant est souvent plus ordinaire : la chance ne se répète pas.</li>
        <li>L'intuition est un modèle rapide, parfois faux : on la teste, comme tous les modèles.</li></ul></div>
        <p>Voir aussi : <a href="livre.html?l=science/modeles">Tous les modèles sont faux…</a> et <a href="livre.html?l=science/mesurer">Mesurer, c'est se tromper un peu</a>.</p>`,
      entree(app, livre) { tableau(app, livre); },
    },
  ],
};
