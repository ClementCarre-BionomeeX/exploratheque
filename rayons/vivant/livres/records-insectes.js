// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « Les records des insectes » : force du bousier, géants, sauts, course, ailes — tout calculé à partir des sources.
import { el, nombre } from '../../../commun/outils.js';
import { F, v, n, src, photo, vignettes, appliSimple, svg } from '../insectes/insectes.js';
import { placerHypothese } from '../../../commun/hypothese.js';
import { masquer } from '../insectes/hypotheses-ins.js';

/** Calculs du livre (vérifiés par tests/vivant-insectes-check.mjs) */
export const calc = {
  /** masse que tirerait un enfant de m kg s'il était aussi fort que le bousier */
  tirer: (m) => m * v('forceBousier'),
  /** combien de voitures (la Clio la plus légère) cela fait */
  voitures: (m) => (m * v('forceBousier')) / v('clioMasse'),
  /** sauter comme une puce : hauteur et longueur (m) pour une taille t (m) */
  sautHaut: (t) => t * v('pucesFois')[0],
  sautLong: (t) => t * v('pucesFois')[1],
  /** courir comme une cicindèle : vitesse en km/h pour une taille t (m) */
  course: (t) => t * v('cicindeleLongueurs') * 3.6,
};

function monter(zone) { return appliSimple(zone); }

/** Le résultat de l'appli reste flou jusqu'au verrou de l'hypothèse ; app.montrer() le dévoile */
function cacher(app, noeuds, oui) {
  noeuds.forEach((x) => masquer(x, oui));
  app.montrer = () => noeuds.forEach((x) => masquer(x, false));
}

function reglage(texte, min, max, pas, valeur, quand) {
  const sortie = el('b');
  const r = el('input', { type: 'range', min, max, step: pas, value: valeur, oninput: () => { sortie.textContent = `${nombre(Number(r.value), 2)}`; quand(Number(r.value)); } });
  sortie.textContent = nombre(valeur, 2);
  return el('div', { class: 'reglage-ins' }, el('label', {}, texte, ' ', sortie), r);
}

// ---------- La force du bousier ----------
function force(app, livre, m0 = 30, { masque = false } = {}) {
  app.vider(); app.titre('Si tu étais aussi fort qu\'un bousier…');
  const res = el('div'); const parking = el('div', { class: 'parking-ins', style: { fontSize: '26px', lineHeight: '1.15', wordBreak: 'break-all' } });
  const maj = (m) => {
    const kg = calc.tirer(m), nv = calc.voitures(m);
    res.innerHTML = `<div class="grands-chiffres"><div>Tu pèses<b>${nombre(m)} kg</b></div><div>tu tirerais<b>${nombre(kg)} kg</b></div><div>soit environ<b>${nombre(nv, 0)} voitures</b></div></div>`;
    parking.textContent = '🚗'.repeat(Math.round(nv));
    livre.signaler('force', { m, kg, nv });
  };
  const reg = reglage('Ton poids (kg) :', 15, 60, 1, m0, maj);
  app.corps.append(reg, res, parking,
    el('div', { class: 'galerie-ins' }, photo('onthophage', '<i>Onthophagus taurus</i>, le bousier record', { classe: 'petite' })));
  maj(m0);
  cacher(app, [reg, res, parking], masque);
  app.info(`Une voiture = ${nombre(v('clioMasse'))} kg (la Renault Clio V la plus légère) ${src('clioMasse')}`);
}

// ---------- Les géants : silhouettes à l'échelle ----------
const GEANTS = [
  { nom: 'larve de goliath', mm: () => v('goliathLarveLongueur'), cle: 'goliathLarveLongueur', photo: 'goliath', couleur: '#e8d8b8' },
  { nom: 'scarabée hercule (corne comprise)', mm: () => v('herculeLongueur'), cle: 'herculeLongueur', photo: 'hercule', couleur: '#6b5a2a' },
  { nom: 'titan', mm: () => v('titanLongueur'), cle: 'titanLongueur', photo: 'titan', couleur: '#5a3a1a' },
  { nom: 'goliath adulte (au plus)', mm: () => v('goliathAdulte')[1] * 10, cle: 'goliathAdulte', photo: 'goliath', couleur: '#3a2a1a' },
  { nom: 'lucane mâle', mm: () => v('lucaneMale') * 10, cle: 'lucaneMale', photo: 'lucane', couleur: '#4a2a0a' },
  { nom: 'cétoine dorée', mm: () => v('cetoineLongueur'), cle: 'cetoineLongueur', photo: 'cetoine', couleur: '#2a7a3a' },
  { nom: 'coccinelle (au plus)', mm: () => v('coccinelleLongueur')[1], cle: 'coccinelleLongueur', photo: 'coccinelle', couleur: '#c0392b' },
];
function geants(app) {
  app.vider(); app.titre('Les géants, côte à côte <span class="schema-ins">à l\'échelle</span>');
  const W = 640, ligne = 38, H = GEANTS.length * ligne + 50, x0 = 220, k = (W - x0 - 70) / 250; // 250 mm de large, place pour l'étiquette
  const S = svg('svg', { class: 'graphe-ins', viewBox: `0 0 ${W} ${H}` });
  GEANTS.forEach((g, i) => {
    const y = 18 + i * ligne, l = g.mm() * k;
    S.append(svg('text', { x: 6, y: y + 16, texte: g.nom }));
    S.append(svg('rect', { x: x0, y: y + 2, width: l, height: 22, rx: 11, fill: g.couleur }));
    S.append(svg('text', { x: x0 + l + 6, y: y + 18, texte: `${nombre(g.mm() / 10, 1)} cm` }));
  });
  const yR = H - 26; // la règle
  S.append(svg('line', { x1: x0, x2: x0 + 250 * k, y1: yR, y2: yR, stroke: '#333', 'stroke-width': 2 }));
  for (let c = 0; c <= 25; c++) {
    S.append(svg('line', { x1: x0 + c * 10 * k, x2: x0 + c * 10 * k, y1: yR, y2: yR - (c % 5 ? 5 : 10), stroke: '#333' }));
    if (c % 5 === 0) S.append(svg('text', { x: x0 + c * 10 * k, y: yR + 16, 'text-anchor': 'middle', texte: `${c} cm` }));
  }
  app.corps.append(S, el('div', { class: 'etiquette', html: '<b>Comment lire :</b> chaque barre a la longueur de la bête, à l\'échelle (toutes à la même échelle). Lis la longueur sur la règle en dessous, en centimètres.' }),
    el('div', { class: 'galerie-ins' }, photo('titan', 'Titan (<i>Titanus giganteus</i>)', { classe: 'petite' }), photo('hercule', 'Scarabée hercule', { classe: 'petite' }), photo('goliath', 'Goliath', { classe: 'petite' }),
    photo('lucane', 'Lucane cerf-volant', { classe: 'petite' }), photo('cetoine', 'Cétoine dorée', { classe: 'petite' }), photo('coccinelle', 'Coccinelle à sept points', { classe: 'petite' })),
    el('p', { class: 'etiquette' }, 'Pas de photo de larve de goliath : nous n\'en avons pas trouvé sous licence libre sur Wikimedia Commons.'));
}

// ---------- Sauter et courir ----------
/** Une personne de taille t (m) dessinée à l'échelle k (px par m), les pieds en (x, y) */
function silhouette(x, y, t, k, couleur = 'var(--accent)') {
  const h = t * k, tete = h * 0.13;
  return svg('g', { class: 'silhouette-ins' },
    svg('circle', { cx: x, cy: y - h + tete / 2, r: tete / 2, fill: couleur }),
    svg('path', { d: `M${x},${y - h + tete} L${x},${y - h * 0.45} M${x - h * 0.12},${y} L${x},${y - h * 0.45} L${x + h * 0.12},${y} M${x - h * 0.16},${y - h * 0.7} L${x + h * 0.16},${y - h * 0.7}`, stroke: couleur, 'stroke-width': Math.max(h * 0.06, 0.6), fill: 'none', 'stroke-linecap': 'round' }));
}
/** Une étiquette reliée par un trait à un point minuscule (pour la silhouette à l'échelle) */
function fleche(S, x, y, xt, yt, texte) {
  S.append(svg('line', { x1: xt, y1: yt + 4, x2: x, y2: y, stroke: 'var(--erreur)', 'stroke-width': 1.5 }),
    svg('circle', { cx: x, cy: y, r: 6, fill: 'none', stroke: 'var(--erreur)', 'stroke-width': 1.5 }),
    svg('text', { x: xt, y: yt, 'text-anchor': 'middle', fill: 'var(--erreur)', style: 'font: 800 12px var(--police-texte)', texte }));
}
const ETAGE = 3; // m par étage, comme dans le texte

/** Le saut dessiné à l'échelle : toi, l'immeuble de la même hauteur que le saut, et l'arc (hauteur et longueur) */
export function dessinSaut(t) {
  const H = calc.sautHaut(t), L = calc.sautLong(t);
  const W = 640, HS = 330, marge = 30, sol = HS - 34;
  const k = Math.min((W - 2 * marge) / (L * 1.08), (sol - 34) / H); // même échelle en hauteur et en longueur
  const S = svg('svg', { class: 'graphe-ins', viewBox: `0 0 ${W} ${HS}`, role: 'img', 'aria-label': `saut de ${nombre(H, 0)} m de haut et ${nombre(L, 0)} m de long, à l'échelle` });
  const x0 = marge, xm = x0 + (L * k) / 2;
  // l'immeuble sous le sommet de l'arc, avec ses étages (3 m chacun)
  const larg = 14 * k, etages = Math.floor(H / ETAGE);
  S.append(svg('rect', { x: xm - larg / 2, y: sol - etages * ETAGE * k, width: larg, height: etages * ETAGE * k, fill: '#c9bfae', stroke: '#6b6052' }));
  for (let e = 1; e < etages; e++) S.append(svg('line', { x1: xm - larg / 2, x2: xm + larg / 2, y1: sol - e * ETAGE * k, y2: sol - e * ETAGE * k, stroke: '#8a7f6e', 'stroke-width': 0.6 }));
  S.append(svg('text', { x: xm + larg / 2 + 6, y: sol - etages * ETAGE * k / 2, style: 'font: 700 11px var(--police-texte)', texte: `${etages} étages` }));
  // l'arc : une parabole de longueur L et de hauteur H (le point de contrôle à 2 H donne un sommet à H)
  S.append(svg('path', { d: `M${x0},${sol} Q${xm},${sol - 2 * H * k} ${x0 + L * k},${sol}`, fill: 'none', stroke: 'var(--erreur)', 'stroke-width': 2.5, 'stroke-dasharray': '7 5' }));
  S.append(svg('text', { x: xm - 8, y: sol - H * k - 6, 'text-anchor': 'end', style: 'font: 800 13px var(--police-texte)', texte: `${nombre(H, 0)} m de haut` }));
  S.append(svg('line', { x1: x0, x2: x0 + L * k, y1: sol + 14, y2: sol + 14, stroke: '#333' }));
  S.append(svg('text', { x: x0 + L * k / 2, y: sol + 28, 'text-anchor': 'middle', style: 'font: 800 13px var(--police-texte)', texte: `${nombre(L, 0)} m de long` }));
  S.append(svg('line', { x1: 0, x2: W, y1: sol, y2: sol, stroke: '#6b6052', 'stroke-width': 2 }));
  // toi, à la même échelle (tout petit !)
  S.append(silhouette(x0, sol, t, k));
  fleche(S, x0, sol - t * k / 2, x0 + 40, sol - 60, `toi (${nombre(t, 2)} m)`);
  S.append(svg('text', { x: W - 6, y: 14, 'text-anchor': 'end', style: 'font: 700 11px var(--police-texte)', fill: '#6b6052', texte: 'schéma à l\'échelle : les deux records sur un seul saut' }));
  return S;
}

/** La course dessinée à l'échelle : la distance parcourue en 1 seconde, et toi au départ */
export function dessinCourse(t) {
  const D = t * v('cicindeleLongueurs');
  const W = 640, HS = 130, marge = 20, sol = 80;
  const k = (W - 2 * marge - 40) / D;
  const S = svg('svg', { class: 'graphe-ins', viewBox: `0 0 ${W} ${HS}`, role: 'img', 'aria-label': `${nombre(D, 0)} m en une seconde, à l'échelle` });
  S.append(svg('rect', { x: marge, y: sol - 2, width: D * k, height: 8, fill: '#e8d8b8', stroke: '#8a6a3a' }));
  for (let m = 0; m <= D; m += 10) S.append(svg('line', { x1: marge + m * k, x2: marge + m * k, y1: sol + 6, y2: sol + (m % 50 ? 11 : 16), stroke: '#333' }));
  for (let m = 0; m <= D; m += 50) S.append(svg('text', { x: marge + m * k, y: sol + 30, 'text-anchor': 'middle', style: 'font: 600 11px var(--police-texte)', texte: `${m} m` }));
  S.append(svg('text', { x: marge + D * k, y: sol - 14, 'text-anchor': 'middle', style: 'font: 800 13px var(--police-texte)', texte: `🏁 ${nombre(D, 0)} m` }));
  S.append(silhouette(marge, sol - 2, t, k));
  fleche(S, marge, sol - 2 - t * k / 2, marge + 70, sol - 40, `toi au départ (${nombre(t, 2)} m)`);
  S.append(svg('text', { x: W - 6, y: HS - 6, 'text-anchor': 'end', style: 'font: 700 11px var(--police-texte)', fill: '#6b6052', texte: 'schéma à l\'échelle : ce que tu parcourrais en 1 seconde' }));
  return S;
}

function sauter(app, livre, t0 = 1.35, { masque = false } = {}) {
  app.vider(); app.titre('Si tu sautais comme une puce…');
  const res = el('div'), dessin = el('div');
  const maj = (t) => {
    res.innerHTML = `<div class="grands-chiffres"><div>Ta taille<b>${nombre(t, 2)} m</b></div><div>en hauteur<b>${nombre(calc.sautHaut(t), 0)} m</b></div><div>en longueur<b>${nombre(calc.sautLong(t), 0)} m</b></div></div>
      <p>${nombre(calc.sautHaut(t), 0)} m de haut, c'est un immeuble d'environ ${nombre(calc.sautHaut(t) / 3, 0)} étages (en comptant 3 m par étage).</p>`;
    dessin.replaceChildren(dessinSaut(t));
    livre.signaler('saut', { t });
  };
  const reg = reglage('Ta taille (m) :', 1, 1.8, 0.01, t0, maj);
  app.corps.append(reg, dessin, res, el('div', { class: 'galerie-ins' }, photo('puce', 'Une puce de l\'homme (<i>Pulex irritans</i>), très agrandie', { classe: 'petite' }),
    photo('cercope', 'Un cercope (<i>Philaenus spumarius</i>), encore meilleur sauteur', { classe: 'petite' })));
  maj(t0);
  cacher(app, [reg, dessin, res], masque);
}
function courir(app, livre, t0 = 1.35, { masque = false } = {}) {
  app.vider(); app.titre('Si tu courais comme une cicindèle…');
  const res = el('div'), dessin = el('div');
  const maj = (t) => {
    const kmh = calc.course(t);
    res.innerHTML = `<div class="grands-chiffres"><div>Ta taille<b>${nombre(t, 2)} m</b></div><div>${n('cicindeleLongueurs', 0)} fois ta taille par seconde<b>${nombre(t * v('cicindeleLongueurs'), 0)} m/s</b></div><div>soit<b>${nombre(kmh, 0)} km/h</b></div></div>`;
    dessin.replaceChildren(dessinCourse(t));
    livre.signaler('course', { t });
  };
  const reg = reglage('Ta taille (m) :', 1, 1.8, 0.01, t0, maj);
  app.corps.append(reg, dessin, res, photo('cicindele', 'Une cicindèle (<i>Cicindela chinensis</i>, pas forcément l\'espèce du record)', { classe: 'petite' }));
  maj(t0);
  cacher(app, [reg, dessin, res], masque);
}

const TAILLE = 1.35; // la taille d'un enfant de 10 ans, pour les hypothèses

export default {
  titre: 'Les records des insectes',
  sousTitre: 'force, taille, saut, course',
  monter,
  pages: [
    {
      chapitre: 'Force', titre: 'Le plus fort du monde',
      texte: () => `<p>Le champion du monde de la force n'est ni l'éléphant ni le gorille : c'est un petit <b>bousier</b>, <i>Onthophagus taurus</i>.</p>
        ${vignettes([['elephant', 'Un éléphant de savane'], ['gorille', 'Un gorille'], ['onthophage', '<i>Onthophagus taurus</i>']])}
        <p>On l'a vu tirer un poids de <b>${n('forceBousier', 0)} fois sa propre masse</b> ${src('forceBousier')} ! C'est l'animal le plus fort du monde <b>par rapport à sa taille</b>.</p>
        <p>Et toi ? Si tu étais aussi fort que lui, combien tirerais-tu ? Fais d'abord ton estimation : l'appli te montrera ensuite le calcul.</p>
        <div data-hypothese="voitures"></div>
        <div data-quand="hypothese-voitures" class="cache"><p>Le calcul : ton poids × ${n('forceBousier', 0)}. Pour 30 kg : 30 × ${n('forceBousier', 0)} = <b>${nombre(calc.tirer(30))} kg</b>, soit environ ${nombre(calc.voitures(30), 0)} voitures.</p>
        <p>Maintenant, choisis ton vrai poids avec le curseur.</p>
        <button class="montre" data-action="leger">Montre-moi pour 20 kg</button> <button class="montre" data-action="lourd">Montre-moi pour 50 kg</button></div>`,
      entree(app, livre) {
        force(app, livre, 30, { masque: true });
        placerHypothese(livre, {
          id: 'voitures', question: 'Tu pèses 30 kg et tu es aussi fort qu\'un bousier. Combien de voitures pourrais-tu tirer ?',
          rappel: [`Le bousier tire ${n('forceBousier', 0)} fois sa propre masse.`, `Une petite voiture pèse environ ${nombre(v('clioMasse'))} kg.`],
          nombre: { min: 1, max: 10000, echelle: 'log', depart: 10, unite: ['voiture', 'voitures'], format: (x) => nombre(x, 0), reperes: [{ v: 1, t: '1' }, { v: 10, t: '10' }, { v: 100, t: '100' }, { v: 1000, t: '1 000' }] },
          tolerance: 1.5,
          pourquoi: [
            { v: 'calcul', t: `30 kg × ${n('forceBousier', 0)}, puis je divise par le poids d'une voiture`, juste: true },
            { v: 'petit', t: 'Un bousier est minuscule : il ne doit pas tirer grand-chose', retour: `Il est minuscule, mais la règle « ${n('forceBousier', 0)} fois sa masse » s'applique à TON poids : 30 kg × ${n('forceBousier', 0)}, c'est plus de 34 tonnes.` },
          ],
          reponse: calc.voitures(30),
          expliquer: () => `30 × ${n('forceBousier', 0)} = ${nombre(calc.tirer(30))} kg, et ${nombre(calc.tirer(30))} ÷ ${nombre(v('clioMasse'))} ≈ ${nombre(calc.voitures(30), 0)} voitures.`,
          reveler: () => app.montrer(),
        });
      },
      actions: { leger(app, livre) { force(app, livre, 20); }, lourd(app, livre) { force(app, livre, 50); } },
    },
    {
      chapitre: 'Force', titre: 'Attention au piège',
      texte: () => `<p>Ce calcul est amusant… Mais imagine un vrai bousier agrandi jusqu'à ta taille : pourrait-il encore tirer autant ?</p>
        <div data-hypothese="piege"></div>
        <div data-quand="hypothese-piege" class="cache"><p>Un vrai bousier de ta taille <b>ne pourrait pas</b> tirer autant !</p>
        <p data-quand="hypothese-piege" class="cache">Quand un animal devient plus grand, son poids grandit beaucoup plus vite que la force de ses muscles. Les petits animaux sont donc toujours « super forts » par rapport à leur poids.</p>
        <p>C'est toute l'histoire du livre <a href="livre.html?l=vivant/pas-de-geant">Pourquoi pas de scarabée géant ?</a></p>
        <div class="encadre">À quoi lui sert cette force ? Les femelles creusent des tunnels sous les bouses. Les mâles gardent l'entrée de ces tunnels et se battent contre les autres mâles : leur taille et la longueur de leurs cornes comptent ${src('combatTunnels')}.</div>`,
      entree(app, livre) {
        force(app, livre);
        placerHypothese(livre, {
          id: 'piege', compact: true, question: `Un bousier agrandi jusqu'à ta taille tirerait-il encore ${n('forceBousier', 0)} fois son poids ?`,
          choix: [{ v: 'oui', t: 'Oui, autant', icone: '💪' }, { v: 'moins', t: 'Non, beaucoup moins', icone: '🐢' }, { v: 'plus', t: 'Encore plus', icone: '🚀' }],
          pourquoi: [
            { v: 'meme', t: 'C\'est le même animal, juste plus grand', retour: 'C\'est le piège ! Agrandi, il garde la même forme, mais son poids grandit plus vite que sa force.' },
            { v: 'poids', t: 'En grandissant, le poids augmente plus vite que la force', juste: true },
          ],
          reponse: 'moins', motResultat: 'Ce que disent les savants',
        });
      },
    },
    {
      chapitre: 'Taille', titre: 'Les géants',
      texte: () => `<p>Les plus grands coléoptères vivent dans les forêts tropicales :</p>
        <ul><li>le <b>titan</b> d'Amazonie dépasse <b>${n('titanLongueur', 0)} mm</b> ${src('titanLongueur')} : un des plus grands insectes connus ;</li>
        <li>le <b>scarabée hercule</b> atteint ${n('herculeLongueur', 0)} mm, mais en comptant sa grande corne ${src('herculeLongueur')} : son corps seul fait ${n('herculeCorps', 0)} mm ${src('herculeCorps')} ;</li>
        <li>les <b>goliaths</b> d'Afrique mesurent ${n('goliathAdulte', 0)} cm ${src('goliathAdulte')}.</li></ul>
        <p>Chez nous, le géant, c'est le lucane : le mâle atteint ${n('lucaneMale')} cm ${src('lucaneMale')}.</p>
        <button class="montre" data-action="geants">Montre-moi les géants à l'échelle</button>`,
      entree(app) { geants(app); },
      actions: { geants(app) { geants(app); } },
    },
    {
      chapitre: 'Taille', titre: 'Le bébé plus gros que ses parents',
      texte: () => `<p>Regarde la première barre : la <b>larve</b> du goliath peut mesurer <b>${n('goliathLarveLongueur', 0)} mm</b> ${src('goliathLarveLongueur')}, plus long que le titan !</p>
        <p>Et elle peut peser plus de <b>${n('goliathLarve', 0)} grammes</b> ${src('goliathLarve')}. Les adultes ne pèsent qu'environ <b>la moitié</b> ${src('goliathAdulteMoitie')}.</p>
        <p>Comment est-ce possible ? Pendant la métamorphose, la nymphe ne mange rien : l'adulte est construit avec les réserves de la larve, et une partie est « dépensée » pendant la transformation.</p>
        <p>Voir aussi le livre <a href="livre.html?l=vivant/metamorphose">La métamorphose</a>.</p>`,
      entree(app) { geants(app); },
    },
    {
      chapitre: 'Bondir', titre: 'Sauter comme une puce',
      texte: () => `<p>La puce n'est pas un coléoptère, mais c'est une championne du saut : elle saute jusqu'à ${n('pucesHauteur', 0)} cm de haut et ${n('pucesLongueur', 0)} cm de long ${src('pucesHauteur')}.</p>
        <p>Par rapport à sa taille : <b>${F.pucesFois.v[0]} fois</b> sa longueur en hauteur et <b>${F.pucesFois.v[1]} fois</b> en longueur ${src('pucesFois')}. Seul le <b>cercope</b> (un petit insecte sauteur) fait encore mieux ${src('cercopeRecord')}.</p>
        <p>Et toi, jusqu'où sauterais-tu ?</p>
        <div data-hypothese="saut"></div>
        <div data-quand="hypothese-saut" class="cache"><p>Change ta taille avec le curseur : le dessin est à l'échelle.</p>
        <button class="montre" data-action="adulte">Montre-moi pour un adulte de 1,80 m</button></div>`,
      entree(app, livre) {
        sauter(app, livre, TAILLE, { masque: true });
        placerHypothese(livre, {
          id: 'saut', question: `Tu mesures ${nombre(TAILLE, 2)} m. En sautant comme une puce, à quelle <b>hauteur</b> arriverais-tu ?`,
          rappel: [`La puce saute jusqu'à ${F.pucesFois.v[0]} fois sa longueur en hauteur.`, 'Un étage d\'immeuble fait environ 3 m.'],
          nombre: { min: 1, max: 1000, echelle: 'log', depart: 5, unite: 'mètres', format: (x) => nombre(x, 0), reperes: [{ v: 3, t: '1 étage' }, { v: 30, t: '10 étages' }, { v: 300, t: '100 étages' }] },
          tolerance: 1.5,
          pourquoi: [
            { v: 'fois', t: `Ma taille × ${F.pucesFois.v[0]}`, juste: true },
            { v: 'cm', t: 'Comme la puce : quelques dizaines de centimètres', retour: `La puce saute ${n('pucesHauteur', 0)} cm… mais elle est minuscule ! Le record se compte en « fois sa taille ».` },
          ],
          reponse: calc.sautHaut(TAILLE),
          expliquer: () => `${nombre(TAILLE, 2)} m × ${F.pucesFois.v[0]} = ${nombre(calc.sautHaut(TAILLE), 0)} m, un immeuble d'environ ${nombre(calc.sautHaut(TAILLE) / 3, 0)} étages.`,
          reveler: () => app.montrer(),
        });
      },
      actions: { adulte(app, livre) { sauter(app, livre, 1.8); } },
    },
    {
      chapitre: 'Bondir', titre: 'Courir comme une cicindèle',
      texte: () => `<p>Les <b>cicindèles</b> sont des coléoptères chasseurs. La plus rapide court à ${n('cicindeleVitesse', 0)} km/h ${src('cicindeleVitesse')}. Ça paraît lent… mais c'est environ <b>${n('cicindeleLongueurs', 0)} fois la longueur de son corps chaque seconde</b> ${src('cicindeleLongueurs')} !</p>
        <p>Si tu courais ${n('cicindeleLongueurs', 0)} fois ta taille par seconde, à quelle vitesse irais-tu ?</p>
        <p>Le calcul : taille × ${n('cicindeleLongueurs', 0)} = des mètres par seconde ; × 3,6 = des km/h (car 1 m/s = 3,6 km/h).</p>
        <div data-hypothese="course"></div>
        <div data-quand="hypothese-course" class="cache"><p>Change ta taille avec le curseur : le dessin montre ce que tu parcourrais en 1 seconde.</p></div>`,
      entree(app, livre) {
        courir(app, livre, TAILLE, { masque: true });
        placerHypothese(livre, {
          id: 'course', question: `Tu mesures ${nombre(TAILLE, 2)} m. En courant comme une cicindèle, à combien de <b>km/h</b> irais-tu ?`,
          rappel: [`La cicindèle parcourt ${n('cicindeleLongueurs', 0)} fois sa longueur chaque seconde.`, '1 m par seconde = 3,6 km/h. Une voiture en ville roule à 50 km/h.'],
          nombre: { min: 1, max: 10000, echelle: 'log', depart: 30, unite: 'km/h', format: (x) => nombre(x, 0), reperes: [{ v: 10, t: '10' }, { v: 50, t: '50 (voiture en ville)' }, { v: 300, t: '300 (TGV)' }] },
          tolerance: 1.5,
          pourquoi: [
            { v: 'calcul', t: `Ma taille × ${n('cicindeleLongueurs', 0)}, puis × 3,6`, juste: true },
            { v: 'lent', t: `Comme la cicindèle : environ ${n('cicindeleVitesse', 0)} km/h`, retour: `${n('cicindeleVitesse', 0)} km/h, c'est la vitesse d'un insecte de 2 cm. À ta taille, ${n('cicindeleLongueurs', 0)} longueurs par seconde, c'est bien plus !` },
          ],
          reponse: calc.course(TAILLE),
          expliquer: () => `${nombre(TAILLE, 2)} × ${n('cicindeleLongueurs', 0)} ≈ ${nombre(TAILLE * v('cicindeleLongueurs'), 0)} m par seconde, × 3,6 ≈ ${nombre(calc.course(TAILLE), 0)} km/h : plus vite qu'un TGV !`,
          reveler: () => app.montrer(),
        });
      },
    },
    {
      chapitre: 'Bondir', titre: 'Battre des ailes',
      texte: () => `<p>Certains petits insectes battent des ailes <b>plus de ${n('battementsAiles', 0)} fois par seconde</b> ${src('battementsAiles')} ! C'est ce battement très rapide qui fait le bourdonnement.</p>
        <p>Chez ces insectes (des mouches, certains coléoptères), le thorax vibre plus vite que les ordres envoyés par les nerfs ${src('thoraxOscille')} : les muscles font osciller le thorax comme un ressort.</p>
        <p>Un autre record de vitesse : le <a href="livre.html?l=vivant/bombardier">scarabée bombardier</a> tire ${n('bombardierCadence', 0)} petites explosions par seconde.</p>`,
      entree(app) { app.vider(); app.titre('Les records'); app.corps.append(el('div', { class: 'grands-chiffres', html: `<div>force<b>× ${n('forceBousier', 0)}</b>son poids</div><div>titan<b>${n('titanLongueur', 0)} mm</b></div><div>puce<b>× ${F.pucesFois.v[1]}</b>sa longueur</div><div>cicindèle<b>${n('cicindeleLongueurs', 0)}</b>longueurs/s</div><div>ailes<b>${n('battementsAiles', 0)}</b>battements/s et plus</div>` }),
        el('div', { class: 'galerie-ins' }, photo('onthophage', 'Le bousier <i>Onthophagus taurus</i>', { classe: 'petite' }), photo('titan', 'Le titan', { classe: 'petite' }), photo('puce', 'Une puce', { classe: 'petite' }),
          photo('cicindele', 'Une cicindèle', { classe: 'petite' }), photo('mouche', 'Une mouche (un syrphe)', { classe: 'petite' }), photo('brachine', 'Un scarabée bombardier', { classe: 'petite' }))); },
    },
  ],
};
