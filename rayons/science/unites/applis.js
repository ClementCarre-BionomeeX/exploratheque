// SPDX-License-Identifier: LGPL-3.0-or-later
// Les applis (page de droite) du livre « Le Système international : les unités du monde ».
// Chaque fonction vide l'appli et la reconstruit (une page = un état neuf : rien ne déborde sur la page suivante).
import { el, nombre } from '../../../commun/outils.js';
import { hypothese, noterHypothese } from '../../../commun/hypothese.js';
import { aideLecture, phraseLecture } from '../../graphiques/lecture.js';
import { s } from '../modeles/dessins.js';
import { F, src } from './faits.js';
import * as C from './calculs.js';
import CREDITS from './images/credits.js';

const fr = C.nombreFr;

/** Une image du livre, avec son crédit sous l'image (le zoom le reprend) */
export function figure(id, legende) {
  const c = CREDITS[id];
  return el('figure', { class: 'figure-sci si-figure' },
    el('img', { src: `rayons/science/unites/images/${c.fichier}`, alt: legende.replace(/<[^>]*>/g, ''), loading: 'lazy' }),
    el('figcaption', { html: `${legende} <small class="credit">Image : ${c.auteur}, ${c.licence}, <a href="${c.page}" target="_blank" rel="noopener">Wikimedia Commons</a></small>` }));
}

// ====================================================================
//  1. La livre de quatre villes
// ====================================================================
export function livresVilles(app, livre) {
  app.vider(); app.titre('Une « livre » n\'avait pas le même poids partout');
  const villes = [['Marseille', F.livres.v[0]], ['Montpellier', F.livres.v[1]], ['Toulon', F.livres.v[2]], ['Toulouse', F.livres.v[3]]];
  const W = 560, g = 110, d = 70, hl = 44, max = 500;
  const X = (v) => g + (v / max) * (W - g - d);
  const S = s('svg', { class: 'graphe-sci', viewBox: `0 0 ${W} ${villes.length * hl + 50}`, role: 'img', 'aria-label': 'le poids d\'une livre dans quatre villes, en grammes' });
  const phrase = phraseLecture();
  for (const v of [0, 100, 200, 300, 400, 500]) {
    S.append(s('line', { x1: X(v), x2: X(v), y1: 8, y2: villes.length * hl + 10, class: v ? 'grille' : 'axe' }),
      s('text', { x: X(v), y: villes.length * hl + 26, 'text-anchor': 'middle', class: 'grad', texte: v }));
  }
  S.append(s('text', { x: (g + W - d) / 2, y: villes.length * hl + 44, 'text-anchor': 'middle', class: 'titre-axe', texte: 'poids d\'une livre (grammes) →' }));
  villes.forEach(([ville, gr], i) => {
    const y = 14 + i * hl;
    const barre = s('g', { class: 'si-barre', 'data-ville': ville, onclick: () => {
      for (const b of S.querySelectorAll('.si-barre')) b.classList.toggle('choisie', b === barre);
      phrase.innerHTML = `À <b>${ville}</b>, une livre pesait <b>${fr(gr)} g</b>. ${gr === Math.max(...villes.map((x) => x[1])) ? 'C\'est la plus lourde des quatre.' : `C'est ${fr(Math.round((F.livres.v[2] - gr) * 10) / 10)} g de moins qu'à Toulon.`}`;
    } },
    s('text', { x: g - 8, y: y + 20, 'text-anchor': 'end', class: 'titre-axe', texte: ville }),
    s('rect', { x: X(0), y, width: X(gr) - X(0), height: hl - 14, rx: 4, class: 'si-barre-rect' }),
    s('text', { x: X(gr) + 6, y: y + 20, class: 'grad', texte: `${fr(gr)} g` }));
    S.append(barre);
  });
  app.corps.append(el('div', { class: 'boite-graphe-sci' }, S, phrase, aideLecture([
    'Chaque <b>barre</b> est une ville.',
    'Plus la barre est <b>longue</b>, plus la « livre » de cette ville était <b>lourde</b> (en grammes d\'aujourd\'hui, en bas).',
    'Touche une barre : une phrase dit son poids.',
  ])), el('p', { class: 'etiquette', html: `Le même mot, « livre », mais pas le même poids ${src('livres')}.` }));
}

// ====================================================================
//  2. Le quart de méridien
// ====================================================================
export function meridien(app, livre) {
  app.vider(); app.titre('Un mètre = un dix-millionième du chemin du pôle à l\'équateur');
  const cx = 60, cy = 290, R = 250;
  const pt = (lat) => [cx + R * Math.cos(lat * Math.PI / 180), cy - R * Math.sin(lat * Math.PI / 180)];
  const arc = (a, b) => { const [x1, y1] = pt(a), [x2, y2] = pt(b); return `M${x1},${y1} A${R},${R} 0 0 1 ${x2},${y2}`; };
  const [xd, yd] = pt(51), [xb, yb] = pt(41.4), [xp, yp] = pt(48.8);
  const reponse = s('text', { x: cx + 14, y: 266, class: 'si-meridien-reponse cache', texte: '= 10 000 km' });
  const S = s('svg', { class: 'dessin-sci graphe-sci si-meridien', viewBox: '0 0 380 310', role: 'img', 'aria-label': 'un quart de la Terre, du pôle Nord à l\'équateur, avec le morceau mesuré de Dunkerque à Barcelone' },
    s('path', { d: `M${cx},${cy} L${cx},${cy - R} ${arc(90, 0).replace(/^M[^A]+/, '')} Z`, class: 'si-terre' }),
    s('path', { d: arc(90, 0), class: 'si-meridien-arc' }),
    s('path', { d: arc(51, 41.4), class: 'si-meridien-mesure' }),
    s('circle', { cx: xd, cy: yd, r: 5, class: 'si-ville' }), s('text', { x: xd + 12, y: yd - 10, class: 'grad', texte: 'Dunkerque' }),
    s('circle', { cx: xp, cy: yp, r: 3, class: 'si-ville' }),
    s('circle', { cx: xb, cy: yb, r: 5, class: 'si-ville' }), s('text', { x: xb + 14, y: yb + 2, class: 'grad', texte: 'Barcelone' }),
    s('text', { x: cx + 6, y: cy - R + 4, class: 'titre-axe', texte: 'pôle Nord' }),
    s('text', { x: cx + R - 4, y: cy + 16, 'text-anchor': 'end', class: 'titre-axe', texte: 'équateur' }),
    s('text', { x: cx + 14, y: 215, class: 'titre-axe', texte: 'du pôle à l\'équateur :' }),
    s('text', { x: cx + 14, y: 233, class: 'titre-axe', texte: '10 000 000 mètres' }),
    reponse);
  app.meridien = { reveler() { reponse.classList.remove('cache'); } };
  app.corps.append(el('div', { class: 'carte-appli' }, S, el('p', { class: 'etiquette', html: 'En rouge : le morceau que Delambre et Méchain ont mesuré pas à pas, de Dunkerque à Barcelone (le petit point au milieu, c\'est Paris). Le reste du quart de cercle a été calculé.' })),
    figure('metre-paris', 'Un mètre gravé dans la pierre d\'un mur de Paris, pour que chacun puisse y comparer sa règle.'));
}

// ====================================================================
//  3. La frise : de 1790 à 2022
// ====================================================================
export const DATES = [
  { an: 1790, t: 'Les révolutionnaires demandent à l\'Académie des sciences de nouvelles mesures, les mêmes pour tous.', fait: 'academie1790' },
  { an: 1799, t: 'Delambre et Méchain finissent de mesurer la méridienne de Dunkerque à Barcelone. Un mètre et un kilogramme en platine sont rangés aux Archives.', fait: 'meridienne1799' },
  { an: 1875, t: '17 pays signent à Paris la Convention du Mètre : ils se mettent d\'accord sur les mêmes mesures et créent le Bureau international des poids et mesures (BIPM).', fait: 'convention' },
  { an: 1889, t: 'Un nouveau mètre (une barre de platine et d\'iridium) et le « Grand K » deviennent les étalons du monde entier.', fait: 'metre1889' },
  { an: 1960, t: 'Le système reçoit son nom : Système international d\'unités, « SI » partout dans le monde, même en anglais.', fait: 'si1960' },
  { an: 1967, t: 'La seconde est définie par les atomes de césium, plus par la rotation de la Terre.', fait: 'seconde1967' },
  { an: 2019, t: 'Le Grand K part à la retraite : les 7 unités sont définies par des constantes de la nature.', fait: 'redef2019' },
  { an: 2022, t: 'Quatre nouveaux préfixes pour les nombres géants et minuscules : ronna, quetta, ronto, quecto.', fait: 'prefixes2022' },
];
export function frise(app, livre) {
  app.vider(); app.titre('De 1790 à aujourd\'hui');
  const W = 560, g = 24, d = 24, min = 1780, max = 2030;
  const X = (a) => g + ((a - min) / (max - min)) * (W - g - d);
  const S = s('svg', { class: 'graphe-sci si-frise', viewBox: `0 0 ${W} 96`, role: 'img', 'aria-label': 'une frise du temps de 1790 à 2022' });
  const info = el('div', { class: 'q-sci si-frise-info' }, 'Touche une date de la frise.');
  S.append(s('line', { x1: g, x2: W - d, y1: 40, y2: 40, class: 'axe' }));
  for (const a of [1800, 1850, 1900, 1950, 2000]) S.append(s('line', { x1: X(a), x2: X(a), y1: 36, y2: 44, class: 'axe' }), s('text', { x: X(a), y: 90, 'text-anchor': 'middle', class: 'grad', texte: a }));
  const points = DATES.map((x, i) => {
    const gp = s('g', { class: 'si-date', 'data-an': x.an, onclick: () => choisir(x.an) },
      s('circle', { cx: X(x.an), cy: 40, r: 9 }),
      s('text', { x: X(x.an), y: i % 2 ? 66 : 22, 'text-anchor': 'middle', class: 'etiquette-sci', texte: x.an }));
    S.append(gp);
    return gp;
  });
  function choisir(an) {
    const x = DATES.find((y) => y.an === an);
    points.forEach((p) => p.classList.toggle('choisie', Number(p.dataset.an) === an));
    info.innerHTML = `<b>${an}</b> — ${x.t} ${src(x.fait)}`;
    livre.signaler('date', an);
  }
  app.frise = { choisir };
  app.corps.append(el('div', { class: 'boite-graphe-sci' }, S, info, aideLecture(['De gauche à droite : le temps qui passe, des années 1790 à aujourd\'hui.', 'Chaque <b>rond</b> est un grand moment des unités ; touche-le pour le lire.'])),
    el('div', { class: 'si-deux' }, figure('metre-barre', 'Une copie du mètre de 1889 en platine et iridium (la n° 27, envoyée aux États-Unis). Sa forme en X l\'empêche de plier.'),
      figure('breteuil', 'L\'entrée du Bureau international des poids et mesures, à Sèvres, près de Paris.')));
}

// ====================================================================
//  4. Les 7 briques
// ====================================================================
export const RESSENTIR = {
  s: `Une journée dure 86 400 secondes ${src('jour')}.`,
  m: `Le tour de la Terre fait environ 40 millions de mètres ${src('tourTerre')}.`,
  kg: `Un litre d'eau pèse environ 1 kilogramme ${src('litreEau')}.`,
  A: `Une petite LED allumée : environ 20 milliampères, 0,020 A ${src('ledCourant')}.`,
  K: `La glace qui fond : 273,15 kelvins (0 °C) ${src('kelvinCelsius')}.`,
  mol: `Une mole, c'est un paquet de 602 214 076 000 000 000 000 000 grains ${src('moleNombre')} : il y en a à peu près autant d'atomes dans 12 grammes de carbone, la matière des mines de crayon ${src('moleCarbone')}.`,
  cd: `Une bougie brille d'environ 1 candela ${src('bougie')} ; « candela » veut dire « chandelle » en latin ${src('candelaLatin')}.`,
};
export function septBriques(app, livre, { ressentir = true } = {}) {
  app.vider(); app.titre('Les 7 unités de base du SI');
  const detail = el('div', { class: 'q-sci' }, 'Touche une brique.');
  const cartes = C.BASE.map((b) => el('button', { type: 'button', class: 'si-brique', 'data-u': b.id, onclick: () => choisir(b.id) },
    el('span', { class: 'si-brique-icone', 'aria-hidden': 'true' }, b.icone), el('b', {}, b.nom), el('span', { class: 'si-symbole' }, b.symbole)));
  function choisir(id) {
    const b = C.BASE.find((x) => x.id === id);
    cartes.forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.u === id)));
    detail.innerHTML = `<b>${b.icone} Le ${b.nom}</b> (symbole <b>${b.symbole}</b>) mesure <b>${b.mesure}</b>.${ressentir ? ` ${RESSENTIR[id]}` : ''}`;
  }
  app.briques = { choisir };
  app.corps.append(el('div', { class: 'si-briques' }, cartes), detail, el('p', { class: 'etiquette', html: `Les sept, d'après le SI ${src('septUnites')}. Toutes les autres unités se fabriquent avec elles.` }));
}

// ====================================================================
//  5. Relier : quel objet pour quelle unité ?
// ====================================================================
export const OBJETS = [
  { id: 'eau', t: 'Un litre d\'eau, sur la balance', icone: '💧', u: 'kg' },
  { id: 'jour', t: 'Une journée, du matin au matin suivant', icone: '🌞', u: 's' },
  { id: 'led', t: 'Le courant dans une petite LED', icone: '💡', u: 'A' },
  { id: 'glace', t: 'Un glaçon qui fond : chaud ou froid ?', icone: '🧊', u: 'K' },
  { id: 'carbone', t: 'Le nombre d\'atomes dans une mine de crayon', icone: '✏️', u: 'mol' },
  { id: 'bougie', t: 'La lumière d\'une bougie', icone: '🕯️', u: 'cd' },
  { id: 'terre', t: 'Le tour de la Terre', icone: '🌍', u: 'm' },
];
export function relier(app, livre) {
  app.vider(); app.titre('Quelle unité pour quel objet ?');
  const choix = {};
  let fini = false;
  const bilan = el('div', { class: 'q-sci' }, 'Pour chaque objet, choisis l\'unité qui le mesure. Puis touche « 🔒 Je vérifie » : une seule vérification !');
  const verifier = el('button', { type: 'button', class: 'principal', disabled: true, onclick: () => juger(false) }, '🔒 Je vérifie');
  const lignes = OBJETS.map((o) => {
    const explication = el('div', { class: 'si-explication cache' });
    const boutons = C.BASE.map((b) => el('button', { type: 'button', class: 'si-choix-u', 'data-u': b.id, 'aria-pressed': 'false', 'aria-label': b.nom, onclick: () => {
      if (fini) return;
      choix[o.id] = b.id;
      boutons.forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.u === b.id)));
      verifier.disabled = Object.keys(choix).length < OBJETS.length;
    } }, b.symbole));
    return { o, ligne: el('div', { class: 'si-ligne-objet', 'data-objet': o.id }, el('div', { class: 'si-objet' }, el('span', { 'aria-hidden': 'true' }, o.icone), ' ', o.t), el('div', { class: 'si-choix' }, boutons), explication), boutons, explication };
  });
  function juger(montre) {
    fini = true;
    let bons = 0;
    for (const { o, ligne, boutons, explication } of lignes) {
      const ok = choix[o.id] === o.u;
      if (ok) bons++;
      if (montre) boutons.forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.u === o.u)));
      boutons.forEach((x) => { x.disabled = true; x.classList.toggle('juste', x.dataset.u === o.u); });
      ligne.classList.toggle('bon', !montre && ok); ligne.classList.toggle('surprise', !montre && !ok);
      explication.innerHTML = `${montre ? '' : ok ? '✔️ ' : '💡 '}${RESSENTIR[o.u]}`;
      explication.classList.remove('cache');
    }
    verifier.disabled = true;
    if (montre) bilan.innerHTML = '👀 Voici les bonnes unités (rien n\'est noté).';
    else {
      bilan.innerHTML = `${bons} sur ${OBJETS.length} comme le SI. ${bons === OBJETS.length ? 'Toutes !' : 'Lis les 💡 : chacune dit ce que mesure l\'unité.'}`;
      noterHypothese(livre, { id: 'relier', question: 'Quelle unité pour quel objet ?', pari: OBJETS.map((o) => C.BASE.find((b) => b.id === choix[o.id]).symbole).join(', '), reponse: OBJETS.map((o) => o.u).join(', '), proche: bons >= 5 });
      if (bons === OBJETS.length) livre.reussir('relier');
    }
    livre.signaler('relie', bons);
  }
  app.relier = { montrer() { if (!fini) juger(true); }, choisir(id, u) { lignes.find((l) => l.o.id === id).boutons.find((b) => b.dataset.u === u).click(); }, juger: () => juger(false) };
  app.corps.append(bilan, el('div', { class: 'si-lignes' }, lignes.map((l) => l.ligne)), el('div', { class: 'rangee' }, verifier));
}

// ====================================================================
//  6. Le Grand K
// ====================================================================
export function grandK(app, livre) {
  app.vider(); app.titre('Le « Grand K », le kilogramme de 1889 à 2019');
  app.corps.append(el('div', { class: 'si-deux' },
    figure('grand-k', 'Le Grand K sous ses deux cloches de verre, au BIPM. Un cylindre de platine et d\'iridium à peu près gros comme une balle de golf.'),
    figure('k20', 'Le « K20 », une des copies envoyées dans les pays : celle des États-Unis.')),
  el('div', { class: 'grands-sci' },
    el('div', {}, 'hauteur = largeur', el('b', {}, `${F.grandKForme.v[2]} mm`)),
    el('div', {}, 'platine / iridium', el('b', {}, `${F.grandKForme.v[0]} % / ${F.grandKForme.v[1]} %`)),
    el('div', {}, 'clés pour ouvrir le coffre', el('b', {}, '3')),
    el('div', {}, 'écart avec ses copies en 100 ans', el('b', {}, `≈ ${F.derive50.v} µg`))));
}

// ====================================================================
//  7. Les constantes : qui a besoin de qui ?
// ====================================================================
export function constantes(app, livre) {
  app.vider(); app.titre('Sept constantes de la nature → sept unités');
  const W = 560, yC = 40, yU = 190;
  const xs = (i) => 44 + i * ((W - 88) / 6);
  const S = s('svg', { class: 'graphe-sci si-constantes', viewBox: `0 0 ${W} 230`, role: 'img', 'aria-label': 'chaque unité de base et la constante de la nature qui la définit' });
  const liens = s('g'), noeuds = s('g');
  S.append(liens, noeuds);
  const pos = {};
  C.BASE.forEach((b, i) => { pos[b.id] = xs(i); });
  const traits = [];
  C.BASE.forEach((b, i) => {
    const k = C.CONSTANTES[b.constante];
    traits.push({ de: `c-${b.constante}`, vers: b.id, el: s('line', { x1: xs(i), y1: yC + 16, x2: xs(i), y2: yU - 18, class: 'si-lien', 'data-vers': b.id }) });
    for (const autre of k.besoin) {
      traits.push({ de: autre, vers: b.id, el: s('path', { d: `M${pos[autre]},${yU + 18} Q${(pos[autre] + xs(i)) / 2},${yU + 40 + Math.abs(pos[autre] - xs(i)) / 8} ${xs(i)},${yU + 18}`, class: 'si-lien si-lien-besoin', 'data-vers': b.id }) });
    }
    noeuds.append(s('g', { class: 'si-noeud-c', 'data-c': b.constante, onclick: () => choisir(b.id) }, s('circle', { cx: xs(i), cy: yC, r: 17 }), s('text', { x: xs(i), y: yC + 5, 'text-anchor': 'middle', texte: k.symbole })),
      s('g', { class: 'si-noeud-u', 'data-u': b.id, onclick: () => choisir(b.id) }, s('rect', { x: xs(i) - 26, y: yU - 18, width: 52, height: 36, rx: 8 }), s('text', { x: xs(i), y: yU + 6, 'text-anchor': 'middle', texte: b.symbole })));
  });
  for (const t of traits) liens.append(t.el);
  S.append(s('text', { x: 8, y: 12, class: 'grad', texte: 'constantes de la nature' }), s('text', { x: 8, y: yU - 30, class: 'grad', texte: 'unités' }));
  const info = el('div', { class: 'q-sci' }, 'Touche une unité ou une constante.');
  function choisir(id) {
    const b = C.BASE.find((x) => x.id === id);
    const k = C.CONSTANTES[b.constante];
    const besoin = new Set([id]);
    const ajouter = (u) => { for (const a of C.CONSTANTES[C.BASE.find((x) => x.id === u).constante].besoin) { besoin.add(a); ajouter(a); } };
    ajouter(id);
    for (const t of traits) t.el.classList.toggle('allume', besoin.has(t.vers));
    for (const n of noeuds.querySelectorAll('.si-noeud-u')) n.classList.toggle('allume', besoin.has(n.dataset.u));
    for (const n of noeuds.querySelectorAll('.si-noeud-c')) n.classList.toggle('allume', [...besoin].some((u) => C.BASE.find((x) => x.id === u).constante === n.dataset.c));
    const autres = k.besoin.map((u) => C.BASE.find((x) => x.id === u).nom);
    info.innerHTML = `<b>${b.icone} Le ${b.nom}</b> est fixé par <b>${k.nom}</b> (${k.symbole} = ${k.valeur}) ${src(b.constante)}.${autres.length ? ` Pour le refaire, il faut aussi : <b>${autres.join(', ')}</b> (les arcs en bas).` : ' Il n\'a besoin d\'aucune autre unité.'}`;
  }
  app.constantes = { choisir };
  app.corps.append(el('div', { class: 'boite-graphe-sci' }, S, info, aideLecture([
    'En haut, les 7 <b>constantes de la nature</b> : des nombres qui sont les mêmes partout dans l\'univers.',
    'En bas, les 7 <b>unités</b>. Un trait vertical relie chaque unité à la constante qui la fixe.',
    'Les <b>arcs</b> en bas montrent les autres unités dont elle a besoin. Touche une unité : tout ce qu\'il faut pour la refaire s\'allume.',
  ])));
}

// ====================================================================
//  8. La Lune à 1,28 seconde-lumière
// ====================================================================
export function lumiereLune(app, livre) {
  app.vider(); app.titre('Un éclair de lumière de la Terre à la Lune');
  const S = s('svg', { class: 'dessin-sci graphe-sci', viewBox: '0 0 560 140', role: 'img', 'aria-label': 'la Terre à gauche, la Lune à droite, un éclair de lumière va de l\'une à l\'autre' });
  const xT = 50, xL = 520;
  const eclair = s('circle', { cx: xT, cy: 70, r: 7, class: 'si-eclair cache' });
  S.append(s('line', { x1: xT, x2: xL, y1: 70, y2: 70, class: 'mesure-sci' }),
    s('circle', { cx: xT, cy: 70, r: 36, class: 'si-terre-rond' }), s('circle', { cx: xL, cy: 70, r: 10, class: 'si-lune-rond' }),
    s('text', { x: xT, y: 128, 'text-anchor': 'middle', class: 'titre-axe', texte: 'Terre' }), s('text', { x: xL, y: 100, 'text-anchor': 'middle', class: 'titre-axe', texte: 'Lune' }),
    s('text', { x: 285, y: 60, 'text-anchor': 'middle', class: 'grad', texte: `${fr(F.luneSecondes.v[0])} km` }), eclair);
  const ecran = el('div', { class: 'ecran-chrono' }, '0,00 s');
  const bouton = el('button', { type: 'button', class: 'principal', onclick: () => lancer() }, '⚡ Envoyer un éclair');
  const duree = F.luneSecondes.v[1];
  function lancer() {
    cancelAnimationFrame(app.anim);
    const t0 = performance.now();
    eclair.classList.remove('cache');
    const pas = () => {
      const t = Math.min(duree, (performance.now() - t0) / 1000);
      eclair.setAttribute('cx', xT + (xL - xT) * (t / duree));
      ecran.textContent = `${t.toFixed(2).replace('.', ',')} s`;
      if (t < duree) app.anim = requestAnimationFrame(pas);
      else livre.signaler('lune');
    };
    pas();
  }
  app.lune = { lancer };
  app.corps.append(el('div', { class: 'carte-appli' }, S), el('div', { class: 'rangee' }, bouton, ecran),
    el('p', { class: 'etiquette', html: `La Lune est à ${fr(F.luneSecondes.v[0])} km : la lumière y arrive en ${fr(String(duree).replace('.', ','))} seconde ${src('luneSecondes')}.` }));
}

// ====================================================================
//  9. L'échelle des préfixes
// ====================================================================
const COURANTS = new Set(['T', 'G', 'M', 'k', 'h', 'da', '', 'd', 'c', 'm', 'µ', 'n', 'p']);
export function echellePrefixes(app, livre, { haut = false } = {}) {
  app.vider(); app.titre(haut ? 'Tout en haut et tout en bas de l\'échelle' : 'Les préfixes, de quetta à quecto');
  const info = el('div', { class: 'q-sci' }, 'Touche un préfixe.');
  const lignes = C.PREFIXES.map((x) => el('button', {
    type: 'button', class: `si-prefixe${COURANTS.has(x.symbole) ? ' courant' : ''}${C.NOUVEAUX.includes(x.nom) ? ' nouveau' : ''}${x.p === 0 ? ' zero' : ''}`, 'data-p': x.p, 'aria-pressed': 'false', onclick: () => choisir(x.p),
  }, el('span', { class: 'si-p-nom' }, x.nom), el('span', { class: 'si-p-sym' }, x.symbole ? `${x.symbole}m` : 'm'), el('span', { class: 'si-p-fois' }, ecrirePuissance(x.p)),
  C.NOUVEAUX.includes(x.nom) ? el('span', { class: 'si-p-neuf' }, '2022') : null));
  function choisir(p) {
    const x = C.PREFIXES.find((y) => y.p === p);
    lignes.forEach((l) => l.setAttribute('aria-pressed', String(Number(l.dataset.p) === p)));
    if (p === 0) { info.innerHTML = 'Sans préfixe : le <b>mètre</b> tout seul.'; return; }
    const combien = p > 0 ? `1 ${x.symbole}m = <b>${fr(10 ** p)}</b> mètres` : `1 m = <b>${fr(10 ** -p)}</b> ${x.nom}mètres`;
    info.innerHTML = `<b>${x.nom}</b> (symbole <b>${x.symbole}</b>) = ${ecrirePuissance(p)} : ${p > 0 ? 'multiplie' : 'divise'} par 1 suivi de ${Math.abs(p)} zéro${Math.abs(p) > 1 ? 's' : ''}. ${combien}.${C.NOUVEAUX.includes(x.nom) ? ` Ajouté en 2022 ${src('prefixes2022')}.` : ''}`;
  }
  app.prefixes = { choisir, lignes };
  const echelle = el('div', { class: `si-prefixes${haut ? ' haut' : ''}` }, lignes);
  app.corps.append(info, echelle, el('p', { class: 'etiquette', html: `En gras, ceux qu'on croise souvent. Majuscule pour les grands (sauf da, h, k), minuscule pour les petits ${src('prefixesBipm')}.` }));
  if (haut) {
    app.corps.prepend(el('div', { class: 'grands-sci' },
      el('div', {}, '🌍 la Terre', el('b', { class: 'si-reponse-terre cache' }, `≈ ${F.terreRonna.v} Rg`)),
      el('div', {}, '🪐 Jupiter', el('b', {}, `≈ ${F.jupiterQuetta.v} Qg`))));
  }
}
/** 10³, 10⁻⁶… */
export function ecrirePuissance(p) {
  const sup = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
  return `10${String(p).split('').map((c) => sup[c]).join('')}`;
}

// ====================================================================
//  10. La grande règle des tailles : place les objets
// ====================================================================
export function regleTailles(app, livre) {
  app.vider(); app.titre('La grande règle des tailles, de l\'atome à la Lune');
  const W = 560, g = 30, d = 30, min = -12, max = 9, yR = 70;
  const X = (lg) => g + ((lg - min) / (max - min)) * (W - g - d);
  const lgDeX = (x) => min + ((x - g) / (W - g - d)) * (max - min);
  const S = s('svg', { class: 'graphe-sci si-regle', viewBox: `0 0 ${W} 150`, role: 'img', 'aria-label': 'une règle où chaque grande graduation est 1 000 fois plus loin que la précédente, du picomètre au gigamètre' });
  const fond = s('rect', { x: g, y: yR - 22, width: W - g - d, height: 44, rx: 6, class: 'regle-sci si-regle-fond' });
  S.append(fond);
  for (let p = min; p <= max; p++) S.append(s('line', { x1: X(p), x2: X(p), y1: yR - 22, y2: yR - (p % 3 === 0 ? 4 : 14), class: 'trait-regle' }));
  for (const m of C.MARCHES) S.append(s('text', { x: X(m.p), y: yR + 14, 'text-anchor': 'middle', class: 'grad', texte: m.t }));
  const couche = s('g');
  S.append(couche);
  const info = el('div', { class: 'q-sci' }, 'Choisis un objet, puis touche la règle là où tu penses qu\'il se place. Une seule fois par objet !');
  const places = livre.lire('tailles', {});
  let choisi = null;
  const puces = C.TAILLES.map((t) => el('button', { type: 'button', class: 'si-puce', 'data-t': t.id, 'aria-pressed': 'false', onclick: () => { if (places[t.id] && !places[t.id].montre) { montrerUn(t, true); return; } choisi = t.id; puces.forEach((p) => p.setAttribute('aria-pressed', String(p === puceDe(t.id)))); info.innerHTML = `${t.icone} <b>${t.nom}</b> : touche la règle là où tu le places.`; } }, `${t.icone} ${t.nom}`));
  const puceDe = (id) => puces[C.TAILLES.findIndex((t) => t.id === id)];
  function marqueur(t, lg, classe) {
    couche.append(s('g', { class: classe, 'data-t': t.id },
      s('line', { x1: X(lg), x2: X(lg), y1: yR - 30, y2: yR + 22 }),
      s('text', { x: X(lg), y: classe.includes('pari') ? yR + 40 : yR - 34, 'text-anchor': 'middle', class: 'si-marque-icone', texte: t.icone })));
  }
  function dessiner() {
    couche.replaceChildren();
    for (const t of C.TAILLES) {
      const p = places[t.id];
      if (!p) continue;
      if (!p.montre) marqueur(t, p.lg, 'si-marque si-pari');
      marqueur(t, Math.log10(t.m), 'si-marque si-vrai');
      puceDe(t.id).classList.toggle('placee', !p.montre);
    }
  }
  function montrerUn(t, deja = false) {
    const p = places[t.id];
    const vrai = Math.log10(t.m);
    const ecart = Math.round(Math.abs(p.lg - vrai));
    const sens = p.lg > vrai ? 'plus petit' : 'plus grand';
    info.innerHTML = p.montre ? `👀 ${t.icone} <b>${t.nom}</b> : ${t.dit} ${src(t.fait)}, vers <b>${C.marcheDe(t.m).t}</b>.`
      : `${t.icone} <b>${t.nom}</b> : ${t.dit} ${src(t.fait)}. ${ecart === 0 ? 'Tu l\'as placé au bon ordre de grandeur ! 🎯' : `C'est environ <b>${fr(10 ** ecart)} fois ${sens}</b> que ton pari (${ecart} graduation${ecart > 1 ? 's' : ''} d'écart).`}`;
    if (!deja) livre.signaler('taille', { id: t.id, ecart });
  }
  S.addEventListener('click', (e) => {
    if (!choisi) { info.textContent = 'Choisis d\'abord un objet sous la règle.'; return; }
    const r = S.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * W;
    if (x < g || x > W - d) return;
    const lg = Math.round(lgDeX(x) * 4) / 4;
    const t = C.TAILLES.find((y) => y.id === choisi);
    places[t.id] = { lg };
    livre.garder('tailles', Object.fromEntries(Object.entries(places).filter(([, v]) => !v.montre)));
    noterHypothese(livre, { id: `taille-${t.id}`, question: `Où placer ${t.nom} sur la règle ?`, pari: `vers ${fr(Math.round(10 ** lg * 1e12) / 1e12)} m`, reponse: t.dit, proche: Math.abs(lg - Math.log10(t.m)) <= 1 });
    choisi = null;
    puces.forEach((p) => p.setAttribute('aria-pressed', 'false'));
    dessiner(); montrerUn(t);
    if (C.TAILLES.every((y) => places[y.id])) livre.signaler('tailles-finies');
  });
  app.regle = {
    placer(id, lg) { choisi = id; const r = S.getBoundingClientRect(); S.dispatchEvent(new MouseEvent('click', { clientX: r.left + (X(lg) / W) * r.width, clientY: r.top + 10, bubbles: true })); },
    /** Montre-moi : le zoom de 1 000 en 1 000, de l'atome à la Lune (les objets non placés sont montrés, sans être notés) */
    zoom() {
      clearInterval(app.minuteur);
      let k = 0;
      const vus = C.TAILLES.filter((t) => !places[t.id]);
      const pas = () => {
        if (k >= C.MARCHES.length) { clearInterval(app.minuteur); return; }
        const m = C.MARCHES[k];
        for (const t of vus) if (C.marcheDe(t.m).p === m.p) { places[t.id] = { lg: Math.log10(t.m), montre: true }; }
        dessiner();
        couche.append(s('rect', { x: X(m.p - 1.5), y: yR - 24, width: X(m.p + 1.5) - X(m.p - 1.5), height: 48, class: 'si-zoom' }));
        info.innerHTML = `🔍 Autour de <b>${m.t}</b>${k ? ' : 1 000 fois plus grand qu\'à la graduation d\'avant' : ''}.`;
        k++;
      };
      pas();
      app.minuteur = setInterval(pas, 900);
    },
  };
  dessiner();
  app.corps.append(el('div', { class: 'boite-graphe-sci' }, S, info, aideLecture([
    'La règle ne va pas de 1 en 1 : chaque <b>petit trait</b> est <b>10 fois</b> plus loin que le précédent, chaque <b>grand trait</b> (pm, nm, µm, mm, m, km…) <b>1 000 fois</b>.',
    'Ton pari est sous la règle (l\'objet en bas) ; la vraie place est au-dessus (l\'objet en haut).',
    'Si les deux sont sur le même petit trait, tu as trouvé le bon <b>ordre de grandeur</b>.',
  ])), el('div', { class: 'si-puces' }, puces));
}

// ====================================================================
//  11. L'escalier des conversions
// ====================================================================
export function escalier(app, livre) {
  app.vider(); app.titre('L\'escalier des préfixes');
  const marches = [['G', 'giga'], ['M', 'méga'], ['k', 'kilo'], ['', 'unité'], ['m', 'milli'], ['µ', 'micro'], ['n', 'nano']];
  const S = s('svg', { class: 'dessin-sci graphe-sci si-escalier', viewBox: '0 0 560 260', role: 'img', 'aria-label': 'un escalier : à chaque marche qu\'on descend, on multiplie par 1 000' });
  const xm = (i) => 20 + i * 76, ym = (i) => 30 + i * 30;
  const g = s('g');
  marches.forEach(([sym, nom], i) => g.append(s('g', { class: 'si-marche', 'data-sym': sym },
    s('rect', { x: xm(i), y: ym(i), width: 76, height: 240 - ym(i), class: 'si-marche-rect' }),
    s('text', { x: xm(i) + 38, y: ym(i) + 22, 'text-anchor': 'middle', class: 'titre-axe', texte: nom }),
    s('text', { x: xm(i) + 38, y: ym(i) + 40, 'text-anchor': 'middle', class: 'grad', texte: sym ? `${sym}…` : 'm, g, s…' }))));
  S.append(g);
  const fleches = s('g');
  S.append(fleches);
  const info = el('div', { class: 'q-sci' }, 'Chaque marche qu\'on <b>descend</b> : on multiplie par 1 000 (il faut 1 000 petits pour faire un grand). Chaque marche qu\'on monte : on divise par 1 000.');
  info.innerHTML = info.textContent.replace('descend', '<b>descend</b>');
  app.escalier = {
    montrer(conv) {
      fleches.replaceChildren();
      for (const m of g.querySelectorAll('.si-marche')) m.classList.remove('allume');
      if (!conv || !conv.marches.length) { if (conv) info.innerHTML = 'Ici pas d\'escalier de 1 000 : une heure fait 60 minutes, une minute 60 secondes. On compte par 60 !'; return; }
      const idx = conv.marches.map((m) => marches.findIndex((x) => x[0] === m));
      for (const m of g.querySelectorAll('.si-marche')) if (conv.marches.includes(m.dataset.sym)) m.classList.add('allume');
      for (let k = 0; k + 1 < idx.length; k++) {
        const xa = xm(idx[k]) + 38, xb = xm(idx[k + 1]) + 38, ya = ym(idx[k]) - 4, yb = ym(idx[k + 1]) - 4;
        fleches.append(s('path', { d: `M${xa},${ya} Q${(xa + xb) / 2},${Math.min(ya, yb) - 30} ${xb},${yb}`, class: 'si-fleche' }),
          s('text', { x: (xa + xb) / 2, y: Math.min(ya, yb) - 18, 'text-anchor': 'middle', class: 'etiquette-sci bleu', texte: '× 1 000' }));
      }
      info.innerHTML = `${conv.question.replace(/ ?\?$/, '')} : <b>${fr(conv.reponse)} ${conv.unite}</b>.`;
    },
  };
  app.corps.append(el('div', { class: 'carte-appli' }, S), info);
}

// ====================================================================
//  13. Le Lego d'unités
// ====================================================================
export const CIBLES = ['newton', 'joule', 'watt', 'pascal', 'hertz'];
const RECETTES = {
  hertz: 'Un hertz, c\'est « une fois par seconde » : 1/s. Pas de mètre ni de kilogramme.',
  newton: 'Une force qui fait accélérer 1 kg de 1 m/s à chaque seconde : kg × m ÷ s ÷ s = kg·m/s².',
  joule: 'Pousser de 1 newton sur 1 mètre : N × m = kg·m/s² × m = kg·m²/s².',
  watt: '1 joule à chaque seconde : J ÷ s = kg·m²/s² ÷ s = kg·m²/s³.',
  pascal: '1 newton sur 1 mètre carré : N ÷ m² = kg·m/s² ÷ m² = kg/(m·s²).',
};
export function lego(app, livre) {
  app.vider(); app.titre('Le Lego d\'unités : fabrique une unité avec m, kg et s');
  const faites = livre.lire('lego', {});
  let cible = CIBLES.find((c) => !faites[c]) || CIBLES[0];
  const dim = { m: 0, kg: 0, s: 0 };
  const choixCibles = CIBLES.map((c) => el('button', { type: 'button', class: 'si-cible', 'data-c': c, onclick: () => { cible = c; Object.assign(dim, { m: 0, kg: 0, s: 0 }); dessiner(); } }, `${C.DERIVEES[c].symbole} · ${c}`));
  const resultat = el('div', { class: 'si-formule-lego' });
  const message = el('div', { class: 'q-sci' });
  const verif = el('button', { type: 'button', class: 'principal', onclick: () => verifier(false) }, '🔒 Je vérifie mon unité');
  const reglages = ['kg', 'm', 's'].map((k) => {
    const v = el('output', { class: 'si-exposant' });
    const moins = el('button', { type: 'button', class: 'hyp-pm', 'aria-label': `moins de ${k}`, onclick: () => { dim[k] = Math.max(-3, dim[k] - 1); dessiner(); } }, '−');
    const plus = el('button', { type: 'button', class: 'hyp-pm', 'aria-label': `plus de ${k}`, onclick: () => { dim[k] = Math.min(3, dim[k] + 1); dessiner(); } }, '+');
    return { k, v, moins, plus, el: el('div', { class: 'si-reglage' }, el('b', { class: 'si-brique-lego', 'data-k': k }, k), moins, v, plus) };
  });
  function dessiner() {
    const fait = faites[cible];
    if (fait) Object.assign(dim, fait.dim);
    choixCibles.forEach((b) => { b.setAttribute('aria-pressed', String(b.dataset.c === cible)); b.classList.toggle('fait', !!faites[b.dataset.c]); });
    for (const r of reglages) { r.v.textContent = dim[r.k] === 0 ? 'pas de' : `puissance ${dim[r.k]}`; r.moins.disabled = r.plus.disabled = !!fait; }
    resultat.innerHTML = `Ton unité : <b>${C.ecrireDim({ ...dim, A: 0 })}</b>`;
    verif.disabled = !!fait;
    if (fait) message.innerHTML = `${fait.montre ? '👀' : fait.ok ? '✔️ Bien construit !' : `💡 Tu avais fait <b>${fait.pari}</b>.`} Le ${cible} (${C.DERIVEES[cible].symbole}) = <b>${C.ecrireDim(C.DERIVEES[cible].dim)}</b>. ${RECETTES[cible]}`;
    else message.innerHTML = `Construis le <b>${cible}</b> (${C.DERIVEES[cible].symbole}), qui mesure ${C.DERIVEES[cible].mesure}. Règle les puissances : 1 = une fois, 2 = au carré (m²), −1 = « divisé par » (/s), −2 = divisé deux fois (/s²).`;
  }
  function verifier(montre) {
    const vraie = C.DERIVEES[cible].dim;
    const ok = C.memeDim({ ...dim, A: 0 }, vraie);
    const pari = C.ecrireDim({ ...dim, A: 0 });
    if (!montre) noterHypothese(livre, { id: `lego-${cible}`, question: `Fabriquer le ${cible} avec m, kg et s`, pari, reponse: C.ecrireDim(vraie), proche: ok });
    faites[cible] = { ok, pari, montre, dim: { m: vraie.m, kg: vraie.kg, s: vraie.s } };
    livre.garder('lego', faites);
    dessiner();
    livre.signaler('lego', { cible, ok });
    if (CIBLES.every((c) => faites[c] && faites[c].ok)) livre.reussir('lego');
  }
  app.lego = { choisir(c) { cible = c; Object.assign(dim, { m: 0, kg: 0, s: 0 }); dessiner(); }, regler(d) { Object.assign(dim, d); dessiner(); }, verifier: () => verifier(false), montrer(c) { cible = c; if (!faites[c]) verifier(true); else dessiner(); } };
  app.corps.append(el('div', { class: 'si-cibles' }, choixCibles), message, el('div', { class: 'si-reglages' }, reglages.map((r) => r.el)), resultat, el('div', { class: 'rangee' }, verif));
  dessiner();
}

// ====================================================================
//  14. Les unités dérivées : à quoi elles servent
// ====================================================================
export const SENS = [
  { id: 'hertz', titre: 'Hz · hertz', t: `« combien de fois par seconde ». Un cœur bat à environ 1,2 Hz ${src('coeur')}. La lumière, elle, vibre des centaines de milliers de milliards de fois par seconde : voir <a href="livre.html?l=atomes/lumiere-couleurs#p3">la règle des couleurs en nanomètres</a>.` },
  { id: 'newton', titre: 'N · newton', t: `une force. Une petite pomme de 100 g pèse environ 1 newton ${src('pomme')}.` },
  { id: 'joule', titre: 'J · joule', t: `de l'énergie : pousser de 1 newton sur 1 mètre ${src('joule')}, comme soulever la petite pomme d'un mètre. Tout sur l'énergie : <a href="./#energie">le rayon ⚡ L'énergie</a>.` },
  { id: 'watt', titre: 'W · watt', t: `la puissance : 1 joule à chaque seconde ${src('watt')}. Une lampe de 100 W « boit » 100 joules par seconde.` },
  { id: 'pascal', titre: 'Pa · pascal', t: `la pression : 1 newton sur 1 mètre carré ${src('pascal')}. L'air au bord de la mer pousse à environ 1 013 hPa ${src('pressionAir')} : c'est le nombre de la météo !` },
  { id: 'volt', titre: 'V · volt', t: `la « poussée » électrique. Une pile ronde : 1,5 V ${src('pile')}. Voir <a href="livre.html?l=robots/tension-courant">Pousser et couler : tension et courant</a>.` },
  { id: 'ohm', titre: 'Ω · ohm', t: `la résistance : 1 volt fait passer 1 ampère ${src('ohm')}. C'est la loi d'Ohm du livre <a href="livre.html?l=robots/tension-courant">tension et courant</a>.` },
  { id: 'celsius', titre: '°C · degré Celsius', t: `le même pas que le kelvin, mais 0 °C est la glace qui fond, alors que 0 K est le plus froid possible (−273,15 °C) ${src('zeroAbsolu')}. Pour passer en kelvins, on ajoute 273,15 ${src('kelvinCelsius')}.` },
];
export function derivees(app, livre) {
  app.vider(); app.titre('Huit unités fabriquées, et à quoi elles servent');
  const cartes = SENS.map((x) => el('details', { class: 'si-sens', 'data-u': x.id }, el('summary', {}, el('b', {}, x.titre), ' ', el('span', {}, C.DERIVEES[x.id] ? `= ${C.ecrireDim(C.DERIVEES[x.id].dim)}` : '')), el('p', { html: x.t })));
  app.derivees = { ouvrir(id) { cartes.forEach((c) => { c.open = c.dataset.u === id; }); } };
  app.corps.append(el('p', { class: 'etiquette', html: `Le SI donne un nom à 22 unités fabriquées ${src('vingtDeux')} ; en voici huit. Touche-les pour les ouvrir.` }), el('div', { class: 'si-sens-liste' }, cartes));
}

// ====================================================================
//  15. Cette formule donne-t-elle des mètres ?
// ====================================================================
export function tableauFormule(app, livre) {
  app.vider(); app.titre('Le détective des unités');
  const boite = el('div', { class: 'si-detective' });
  app.formule = {
    montrer(f, revele) {
      boite.replaceChildren(el('div', { class: 'si-formule' }, f.formule),
        el('div', { class: 'si-calcul', html: revele ? `On remplace chaque grandeur par son unité : <b>${f.calcul}</b> = <b>${C.nomDim(f.dim)}</b>. ${C.donneDesMetres(f) ? '✔️ Des mètres : la formule peut être juste.' : '✘ Pas des mètres : la formule est forcément fausse pour une longueur.'}` : 'Les unités : vitesse en m/s, durée en s, g en m/s², longueur en m.' }));
    },
  };
  app.corps.append(boite, el('p', { class: 'etiquette', html: 'Une formule qui ne donne pas la bonne unité est <b>sûrement fausse</b>. Si elle donne la bonne unité, elle <b>peut</b> être juste (il faut encore la tester).' }));
}

// ====================================================================
//  16. Trouve l'intrus
// ====================================================================
export const INTRUS = [
  { ecritures: ['5 km', '12 kg', '3 kms', '20 m'], intrus: '3 kms', regle: `Pas de « s » au pluriel sur un symbole : on écrit 3 km ${src('reglePluriel')}.` },
  { ecritures: ['4 Kg', '10 m', '2 h', '7 s'], intrus: '4 Kg', regle: `Le k de kilo est minuscule : 4 kg. Seuls les grands préfixes (M, G, T…) sont en majuscule ${src('prefixesBipm')}.` },
  { ecritures: ['25 °C', '30°C', '12 m', '4 kg'], intrus: '30°C', regle: `Une espace entre le nombre et °C : 30 °C ${src('regleCelsius')}.` },
  { ecritures: ['90 km/h', '50 km/h', '20 kmh', '8 m/s'], intrus: '20 kmh', regle: `Kilomètre par heure s'écrit km/h, avec la barre ; pas d'abréviation inventée (comme « mps ») ${src('regleMps')}.` },
  { ecritures: ['5 s', '3 sec', '8 min', '1 h'], intrus: '3 sec', regle: `La seconde s'écrit s, jamais « sec » ${src('regleAbreviations')}.` },
  { ecritures: ['10 N', '5 W', '3 n', '2 Pa'], intrus: '3 n', regle: `Newton vient du nom d'Isaac Newton : son symbole prend une majuscule, N ${src('regleMinuscule')}.` },
];
export function intrus(app, livre) {
  app.vider(); app.titre('🔎 Trouve l\'intrus : l\'écriture qui n\'est pas permise');
  const score = el('div', { class: 'q-sci' });
  const bilans = {};
  const maj = () => {
    const n = Object.keys(bilans).length, bons = Object.values(bilans).filter(Boolean).length;
    score.textContent = `${n} ligne${n > 1 ? 's' : ''} sur ${INTRUS.length} · ${bons} intrus trouvé${bons > 1 ? 's' : ''}. Dans chaque ligne, une seule écriture est interdite : touche-la (une seule réponse par ligne).`;
    if (n === INTRUS.length) { livre.signaler('intrus', bons); if (bons === INTRUS.length) livre.reussir('intrus'); }
  };
  const lignes = INTRUS.map((x, i) => {
    const h = hypothese({
      livre, id: `intrus-${i}`, compact: true, question: '',
      choix: x.ecritures.map((e) => ({ v: e, t: e })),
      reponse: x.intrus, motResultat: 'L\'intrus',
      comparer: (pari, vrai) => `${pari === vrai ? '👍 Trouvé !' : `🤔 L'intrus était <b>${vrai}</b>.`} ${x.regle}`,
      expliquer: () => x.regle,
      apres: (b) => { bilans[i] = b.proche; maj(); },
    });
    return { h, el: el('div', { class: 'si-intrus', 'data-ligne': i }, h.el) };
  });
  app.intrus = { lignes, toutMontrer: () => lignes.forEach(({ h }) => h.montrer()) };
  app.corps.append(score, el('div', { class: 'si-intrus-liste' }, lignes.map((l) => l.el)));
  maj();
}

// ====================================================================
//  17. Le convertisseur des unités qui résistent
// ====================================================================
export function convertisseur(app, livre) {
  app.vider(); app.titre('Le convertisseur : des vieilles unités au SI');
  let choisie = C.ANCIENNES[0];
  const champ = el('input', { class: 'hyp-champ si-champ', type: 'text', inputmode: 'decimal', value: '1', 'aria-label': 'combien' });
  const sortie = el('div', { class: 'si-sortie' });
  const puces = C.ANCIENNES.map((a) => el('button', { type: 'button', class: 'si-puce', 'data-a': a.id, onclick: () => { choisie = a; calculer(); } }, `${a.nom} (${a.symbole})`));
  function calculer() {
    puces.forEach((p) => p.setAttribute('aria-pressed', String(p.dataset.a === choisie.id)));
    const x = Number(String(champ.value).replace(',', '.').replace(/\s/g, ''));
    if (!Number.isFinite(x)) { sortie.textContent = 'Écris un nombre.'; return; }
    const v = x * choisie.si;
    sortie.innerHTML = `${fr(x)} ${choisie.symbole} = <b>${joli(v)} ${choisie.siUnite}</b><br><small>${choisie.dit} ${src(choisie.fait)} · on s'en sert pour ${choisie.ou}.</small>`;
  }
  champ.addEventListener('input', calculer);
  app.convertir = { choisir(id, x) { choisie = C.ANCIENNES.find((a) => a.id === id); champ.value = String(x).replace('.', ','); calculer(); } };
  app.corps.append(el('div', { class: 'si-puces' }, puces), el('label', { class: 'si-ligne-champ' }, 'Combien ? ', champ), sortie);
  calculer();
}
/** Un résultat lisible : 25,4 ; 1 609,344 ; 9,46 × 10¹⁵ */
export function joli(v) {
  const a = Math.abs(v);
  if (a !== 0 && (a >= 1e9 || a < 1e-3)) { const p = Math.floor(Math.log10(a)); return `${nombre(v / 10 ** p, 3)} × ${ecrirePuissance(p)}`; }
  return nombre(v, a < 10 ? 4 : a < 1000 ? 3 : 1);
}

// ====================================================================
//  18. Mars Climate Orbiter
// ====================================================================
export function orbiter(app, livre) {
  app.vider(); app.titre('Mars Climate Orbiter (1999)');
  const W = 560, g = 150, d = 60;
  const vrai = 10 * F.mcoFacteur.v, lu = 10;
  const X = (v) => g + (v / 50) * (W - g - d);
  const S = s('svg', { class: 'graphe-sci', viewBox: `0 0 ${W} 130`, role: 'img', 'aria-label': 'deux barres : la poussée vraie et la poussée lue, 4,45 fois plus petite' });
  const barreVraie = s('g', { class: 'cache si-vraie' }, s('rect', { x: g, y: 64, width: X(vrai) - g, height: 30, rx: 4, class: 'si-barre-vraie' }), s('text', { x: X(vrai) + 6, y: 84, class: 'grad', texte: `${fr(vrai)} N·s` }));
  S.append(s('text', { x: g - 8, y: 34, 'text-anchor': 'end', class: 'titre-axe', texte: 'lu par la NASA' }),
    s('rect', { x: g, y: 16, width: X(lu) - g, height: 30, rx: 4, class: 'si-barre-rect' }), s('text', { x: X(lu) + 6, y: 36, class: 'grad', texte: '10 « N·s »' }),
    s('text', { x: g - 8, y: 84, 'text-anchor': 'end', class: 'titre-axe', texte: 'en vrai' }), barreVraie,
    s('line', { x1: g, x2: W - d, y1: 106, y2: 106, class: 'axe' }), s('text', { x: (g + W - d) / 2, y: 124, 'text-anchor': 'middle', class: 'titre-axe', texte: 'la poussée des petits moteurs (newtons × secondes) →' }));
  app.orbiter = { reveler() { barreVraie.classList.remove('cache'); } };
  app.corps.append(figure('orbiter', 'Mars Climate Orbiter, dessinée par un artiste de la NASA.'), el('div', { class: 'boite-graphe-sci' }, S, aideLecture([
    'En haut : le nombre que le logiciel de la NASA a lu, en croyant que c\'étaient des newtons·secondes.',
    'En bas (après ton hypothèse) : la vraie poussée, car le nombre était en livres-force·secondes.',
    'Plus la barre est longue, plus les moteurs ont poussé.',
  ])));
}
