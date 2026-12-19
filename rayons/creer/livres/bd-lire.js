// SPDX-License-Identifier: LGPL-3.0-or-later
// « Comment marche une BD » : le vocabulaire et les astuces des auteurs de bande dessinée,
// chaque fois avec un exemple dessiné (rayons/creer/bd/format.js) et une petite activité.
import { el, melanger } from '../../../commun/outils.js';
import { dessinerPlanche, FORMAT, VERSION, casesModele } from '../bd/format.js';
import { svgPersonnage } from '../bd/personnage.js';
import { ajouterBoutonLire } from '../lire.js';
import { hypothese, noterHypothese } from '../../../commun/hypothese.js';

// ------------------------------------------------------------------ Les deux héros des exemples
const LOU = { id: 'lou', nom: 'Lou', cheveux: 'couettes', couleurCheveux: '#b5652e', habits: 'salopette', couleurHabits: '#e8536a', peau: '#f6c69c', yeux: 'grands' };
const TOM = { id: 'tom', nom: 'Tom', cheveux: 'herisses', couleurCheveux: '#2b2620', habits: 'pull', couleurHabits: '#2f86c4', peau: '#a86b42', accessoire: 'lunettes' };
const RATIO = 112 / 170; // largeur / hauteur de la boîte d'un personnage
let n = 0;
const id = () => `x${n++}`;
const perso = (qui, x, y, h, plus = {}) => ({ id: id(), type: 'personnage', persoId: qui, x, y, w: h * RATIO, h, ...plus });
const bulle = (texte, x, y, w, h, queue, plus = {}) => ({ id: id(), type: 'bulle', forme: 'parole', texte, x, y, w, h, queue, police: 6, ...plus });
const recit = (texte, x, y, w, h = 11, plus = {}) => ({ id: id(), type: 'recitatif', texte, x, y, w, h, police: 5, ...plus });
const fond = (decor, c) => ({ id: id(), type: 'fond', decor, case: c });
const colle = (nom, x, y, t, plus = {}) => ({ id: id(), type: 'autocollant', nom, x, y, w: t, h: t, ...plus });
const bruit = (texte, x, y, w, h, plus = {}) => ({ id: id(), type: 'onomatopee', texte, x, y, w, h, couleur: '#e8536a', style: 'boum', ...plus });
const bd = (pages) => ({ format: FORMAT, version: VERSION, titre: 'Exemple', auteur: '', personnages: [LOU, TOM], pages });
/** Des cases en ligne (une « bande ») sur une page paysage */
const bande = (k, { x = 10, y = 10, w = 277, h = 80, g = 5 } = {}) => Array.from({ length: k }, (_, i) => ({ id: `c${i + 1}`, x: x + i * ((w - g * (k - 1)) / k + g), y, w: (w - g * (k - 1)) / k, h }));

// ------------------------------------------------------------------ L'appli de droite
function montrer(app, doc, opts = {}) {
  const svg = dessinerPlanche(app.scene, doc, { prefixe: `l${n++}`, ...opts });
  app.svg = svg;
  return svg;
}
/** Ajoute des zones à toucher sur les cases (classe bdl-case-jeu) */
function casesATouchers(app, cases, surTouche) {
  const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  for (const c of cases) {
    const r = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    Object.entries({ x: c.x, y: c.y, width: c.w, height: c.h, fill: 'transparent', class: 'bdl-case-jeu', 'data-case': c.id }).forEach(([k, v]) => r.setAttribute(k, v));
    r.addEventListener('click', () => surTouche(c, r));
    g.append(r);
  }
  app.svg.append(g);
}
/** Un numéro rond posé sur une case */
function numero(app, c, k, couleur = '#2f6db5', droite = false) {
  const t = Math.min(c.w, c.h) * 0.22;
  const cx = droite ? c.x + c.w - t * 0.7 : c.x + t * 0.7;
  app.svg.insertAdjacentHTML('beforeend', `<g class="bdl-numero" pointer-events="none"><circle cx="${cx}" cy="${c.y + t * 0.7}" r="${t * 0.55}" fill="${couleur}" stroke="#fff" stroke-width="${t * 0.08}"/><text x="${cx}" y="${c.y + t * 0.92}" text-anchor="middle" font-family="Baloo 2, sans-serif" font-weight="800" font-size="${t * 0.62}" fill="#fff">${k}</text></g>`);
}
/** Un identifiant stable tiré du texte d'une question (pour « 📒 Tes hypothèses ») */
const idDe = (t) => `bd-${[...String(t)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7).toString(36).replace('-', 'm')}`;
/**
 * Une question à choix « hypothèse d'abord » (règle de Clément du 19/12) : options = [{ texte, bon, dit }].
 * On touche UNE réponse : elle est verrouillée, puis la comparaison explique (le `dit` de la réponse choisie, et celui de la
 * bonne si c'était une autre). Plus moyen de recliquer jusqu'à la bonne. suite(bonne, { juste, choisie }) est appelé
 * après la comparaison, que l'hypothèse tienne ou non.
 */
const net = (t) => { const x = String(t || '').replace(/^(Oui|Non|Exactement)\s*[!:,.…]*\s*/, ''); return x.charAt(0).toUpperCase() + x.slice(1); };
function question(app, texte, options, { suite } = {}) {
  app.consigne.innerHTML = texte;
  const bonne = options.find((o) => o.bon);
  const h = hypothese({
    livre: app.livre, id: idDe(texte), compact: true, memoire: false, question: '',
    choix: options.map((o, k) => ({ v: String(k), t: o.texte })),
    reponse: String(options.indexOf(bonne)),
    comparer: (pari) => {
      const o = options[Number(pari)];
      return o.bon ? `👍 Ton hypothèse tient. ${net(o.dit)}` : `🤔 Ton hypothèse : <b>${o.texte}</b>. ${net(o.dit)} La réponse : <b>${bonne.texte}</b>. ${net(bonne.dit)}`;
    },
    apres: (b) => { if (suite) suite(bonne, { juste: b.proche, choisie: options[Number(b.pari)] }); },
  });
  app.choix.replaceChildren(h.el);
  return h;
}
const vider = (app) => { app.consigne.innerHTML = ''; app.choix.replaceChildren(); app.outils.replaceChildren(); app.livre.taire(); };
let generation = 0;
const entree = (f) => (app, livre) => { app.gen = ++generation; ajouterBoutonLire(livre); vider(app); f(app, livre); };
/** Un petit délai qui ne fait rien si on a changé de page entre-temps */
const plusTard = (app, f, ms) => { const g = app.gen; setTimeout(() => { if (app.gen === g) f(); }, ms); };

// ------------------------------------------------------------------ 1. Le vocabulaire d'une planche
function planchePresentation() {
  const cases = casesModele('grand-haut', 'portrait');
  const [c1, c2, c3, c4] = cases;
  return {
    cases,
    doc: bd([{ orientation: 'portrait', cases, elements: [
      fond('chateau', 'c1'), perso('lou', 40, 70, 80, { case: 'c1' }), perso('tom', 140, 74, 76, { case: 'c1', miroir: true }),
      recit('Il était une fois, devant un château…', c1.x + 2, c1.y + 2, 100, 12),
      bulle('On entre ?', 70, 40, 46, 22, { x: 65, y: 80 }),
      fond('maison', 'c2'), perso('lou', c2.x + 8, c2.y + 30, 70, { case: 'c2', expression: 'surpris' }),
      fond('nuit', 'c3'), colle('lune', c3.x + 20, c3.y + 10, 20), bruit('ZZZ', c3.x + 8, c3.y + 60, 40, 18, { style: 'dodo', couleur: '#7d4fb3' }),
      fond('ciel', 'c4'), perso('tom', c4.x + 10, c4.y + 26, 76, { case: 'c4', expression: 'joyeux' }), bulle('Fin !', c4.x + 22, c4.y + 6, 34, 18, { x: c4.x + 30, y: c4.y + 34 }),
    ] }]),
  };
}

// ------------------------------------------------------------------ 3. Histoires à remettre dans l'ordre
const HISTOIRES = [
  { titre: 'La graine', cases: [
    (c) => [fond('foret', c.id), perso('lou', c.x + 6, c.y + 22, 60, { case: c.id }), bulle('Je plante une graine.', c.x + 40, c.y + 4, 80, 22, { x: c.x + 30, y: c.y + 34 })],
    (c) => [fond('foret', c.id), perso('lou', c.x + 6, c.y + 22, 60, { case: c.id, expression: 'neutre' }), colle('sueur', c.x + 60, c.y + 50, 10), colle('sueur', c.x + 74, c.y + 56, 8), bulle('Je l\'arrose chaque jour.', c.x + 40, c.y + 4, 84, 22, { x: c.x + 30, y: c.y + 34 })],
    (c) => [fond('foret', c.id), perso('lou', c.x + 6, c.y + 22, 60, { case: c.id, expression: 'surpris' }), colle('fleur', c.x + 70, c.y + 60, 18), bulle('Elle pousse !', c.x + 46, c.y + 4, 60, 20, { x: c.x + 30, y: c.y + 34 })],
    (c) => [fond('foret', c.id), perso('lou', c.x + 6, c.y + 22, 60, { case: c.id, expression: 'joyeux' }), colle('fleur', c.x + 58, c.y + 10, 70), bulle('Géante !', c.x + 8, c.y + 2, 40, 18, { x: c.x + 22, y: c.y + 30 }, { forme: 'cri' })],
  ] },
  { titre: 'L\'anniversaire', cases: [
    (c) => [fond('ecole', c.id), perso('tom', c.x + 8, c.y + 22, 60, { case: c.id }), bulle('Demain, c\'est l\'anniversaire de Lou !', c.x + 40, c.y + 3, 88, 26, { x: c.x + 32, y: c.y + 34 })],
    (c) => [fond('maison', c.id), perso('tom', c.x + 8, c.y + 22, 60, { case: c.id, expression: 'neutre' }), bulle('Un gâteau ?', c.x + 50, c.y + 6, 60, 34, { x: c.x + 34, y: c.y + 30 }, { forme: 'pensee' }), colle('gateau', c.x + 92, c.y + 52, 22)],
    (c) => [fond('maison', c.id), recit('Le lendemain…', c.x + 1.5, c.y + 1.5, 46), perso('lou', c.x + 8, c.y + 22, 60, { case: c.id, expression: 'surpris' }), perso('tom', c.x + 80, c.y + 22, 60, { case: c.id, expression: 'joyeux', miroir: true }), colle('gateau', c.x + 50, c.y + 56, 26), bulle('Surprise !', c.x + 70, c.y + 3, 50, 18, { x: c.x + 100, y: c.y + 28 }, { forme: 'cri' })],
    (c) => [fond('maison', c.id), perso('lou', c.x + 30, c.y + 22, 60, { case: c.id, expression: 'joyeux' }), colle('coeur', c.x + 80, c.y + 20, 20), colle('coeur', c.x + 14, c.y + 30, 14), bulle('Merci, Tom !', c.x + 66, c.y + 46, 56, 20, { x: c.x + 60, y: c.y + 40 })],
  ] },
];

// ------------------------------------------------------------------ 4. Les ellipses (le temps entre deux cases)
const ELLIPSES = [
  { cases: (a, b) => [fond('ville', a.id), perso('lou', a.x + 10, a.y + 20, 60, { case: a.id }), colle('ballon', a.x + 80, a.y + 6, 22, { case: a.id }), bruit('HOP', a.x + 60, a.y + 40, 30, 14, { style: 'doux', couleur: '#2f86c4' }),
    fond('ville', b.id), colle('chien', b.x + 40, b.y + 44, 34), colle('ballon', b.x + 70, b.y + 58, 16)],
  question: 'Combien de temps s\'est passé entre ces deux cases ?',
  options: [{ texte: 'Quelques secondes', bon: true, dit: 'Oui : le ballon est retombé, et le chien l\'a attrapé. Personne n\'a dessiné la chute : ta tête l\'a imaginée toute seule !' }, { texte: 'Des années', dit: 'Regarde le ballon : c\'est le même. Il vient juste de retomber.' }] },
  { cases: (a, b) => [fond('montagne', a.id), perso('lou', a.x + 10, a.y + 20, 60, { case: a.id }), colle('fleur', a.x + 80, a.y + 66, 10), bulle('Je la plante ici.', a.x + 50, a.y + 4, 70, 20, { x: a.x + 34, y: a.y + 32 }),
    fond('montagne', b.id), recit('Bien plus tard…', b.x + 1.5, b.y + 1.5, 50), perso('lou', b.x + 10, b.y + 20, 60, { case: b.id, expression: 'surpris' }), colle('fleur', b.x + 60, b.y + 22, 60)],
  question: 'Et ici ? Le récitatif « Bien plus tard… » aide.',
  options: [{ texte: 'Une seconde', dit: 'Une fleur qui grandit autant en une seconde ? Ce serait de la magie !' }, { texte: 'Des semaines', bon: true, dit: 'Oui ! Le récitatif dit qu\'on a sauté un long moment. Une seule gouttière peut cacher des semaines… ou des siècles.' }] },
  { cases: (a, b) => [fond('mer', a.id), perso('tom', a.x + 40, a.y + 4, 52, { case: a.id, expression: 'joyeux', rot: 20 }), bruit('HOP !', a.x + 8, a.y + 10, 36, 16, { style: 'doux', couleur: '#2f86c4' }),
    fond('mer', b.id), bruit('SPLASH', b.x + 20, b.y + 30, 90, 30, { couleur: '#2f86c4' })],
  question: 'Tom saute… Combien de temps entre les deux ?',
  options: [{ texte: 'Moins d\'une seconde', bon: true, dit: 'Exactement ! On ne voit même plus Tom : seulement le SPLASH. On devine qu\'il est dans l\'eau.' }, { texte: 'Une journée', dit: 'Le SPLASH arrive juste après le saut : c\'est très rapide.' }] },
];

// ------------------------------------------------------------------ 5. Les bulles
const PHRASES_BULLES = [
  { texte: 'Bonjour, madame !', forme: 'parole', dit: 'On parle normalement : bulle de parole, avec une pointe vers celui qui parle.' },
  { texte: 'J\'espère qu\'elle ne voit pas mes chaussettes…', forme: 'pensee', dit: 'Tom le pense sans le dire : bulle de pensée, en nuage, avec des petits ronds.' },
  { texte: 'ATTENTION AU BALLON !', forme: 'cri', dit: 'On crie : bulle à pointes, souvent avec des lettres plus grosses.' },
  { texte: 'Psst… c\'est un secret.', forme: 'chuchote', dit: 'On chuchote : le bord en pointillés montre que c\'est tout bas.' },
];
const NOMS_FORMES = { parole: '💬 Parole', pensee: '💭 Pensée', cri: '🗯️ Cri', chuchote: '🤫 Chuchoté' };

// ------------------------------------------------------------------ 6. Récitatif ou bulle ?
const TEXTES_RECIT = [
  { texte: 'Pendant ce temps, au château…', recit: true, dit: 'C\'est le narrateur qui parle : il nous emmène ailleurs. Récitatif !' },
  { texte: 'Tu viens jouer ?', recit: false, dit: 'C\'est un personnage qui parle : bulle !' },
  { texte: 'Trois jours plus tard.', recit: true, dit: 'Le temps a passé : c\'est le narrateur qui le dit. Récitatif.' },
  { texte: 'Lou ne savait pas encore que sa vie allait changer.', recit: true, dit: 'Lou ne peut pas dire ça elle-même : seul le narrateur sait ce qui va arriver.' },
  { texte: 'Miam, des crêpes !', recit: false, dit: 'C\'est Tom qui le dit : bulle.' },
];

// ------------------------------------------------------------------ 7. Les onomatopées
const BRUITS = [
  { decor: 'ville', dessin: (c) => [colle('chien', c.x + 18, c.y + 36, 40)], bon: 'OUAF', autres: ['ZZZ', 'SPLASH'] },
  { decor: 'nuit', dessin: (c) => [perso('lou', c.x + 30, c.y + 30, 50, { case: c.id, expression: 'neutre', rot: 80 })], bon: 'ZZZ', autres: ['BOUM', 'OUAF'] },
  { decor: 'maison', dessin: (c) => [colle('ballon', c.x + 30, c.y + 30, 30), colle('eclair', c.x + 56, c.y + 26, 20)], bon: 'PAN', autres: ['MIAOU', 'ZZZ'] },
  { decor: 'mer', dessin: (c) => [colle('poisson', c.x + 30, c.y + 40, 30)], bon: 'PLOUF', autres: ['VROUM', 'DING'] },
];

// ------------------------------------------------------------------ 8. Les plans (la caméra qui s'approche)
// Une seule scène ; chaque plan est un « cadre » plus ou moins serré autour de Lou.
const SCENE_PLANS = (() => {
  const h = 46, x = 125, y = 145; // Lou : 46 mm de haut
  const doc = bd([{ orientation: 'paysage', cases: [{ id: 'c1', x: 0, y: 0, w: 297, h: 210, bord: false }], elements: [
    fond('foret', 'c1'), perso('lou', x, y, h, { case: 'c1', expression: 'peur' }), colle('papillon', x + 40, y + 2, 10),
  ] }]);
  const w = h * RATIO, cx = x + w / 2;
  const tete = y + (50 / 170) * h, yeux = y + (48 / 170) * h; // centre du visage, des yeux (d'après personnage.js)
  const cadre = (cy, haut) => ({ x: cx - haut * 0.75, y: cy - haut / 2, w: haut * 1.5, h: haut });
  return {
    doc,
    plans: [
      { id: 'ensemble', nom: 'Plan d\'ensemble', cadre: { x: 0, y: 0, w: 297, h: 198 }, dit: 'On voit tout le décor ; le personnage est tout petit. Parfait pour dire <b>où</b> on est.' },
      { id: 'moyen', nom: 'Plan moyen', cadre: cadre(y + h / 2, h * 1.25), dit: 'Le personnage en entier, de la tête aux pieds. On voit ce qu\'il <b>fait</b>.' },
      { id: 'rapproche', nom: 'Plan rapproché', cadre: cadre(y + h * 0.36, h * 0.62), dit: 'Jusqu\'à la taille. Bien pour une discussion entre deux personnages.' },
      { id: 'gros', nom: 'Gros plan', cadre: cadre(tete, h * 0.4), dit: 'Le visage remplit la case : on voit ce que le personnage <b>ressent</b>.' },
      { id: 'tresgros', nom: 'Très gros plan', cadre: cadre(yeux, h * 0.16), dit: 'Juste les yeux : un moment très fort, plein de suspense.' },
    ],
  };
})();

// ------------------------------------------------------------------ 9. Les angles (dessinés à part)
function sceneAngle(angle) {
  const corps = svgPersonnage(TOM, { expression: angle === 'plongee' ? 'peur' : angle === 'contre' ? 'fache' : 'neutre' });
  const sol = (yHorizon, fuite) => Array.from({ length: 9 }, (_, i) => `<line x1="${-60 + i * 52}" y1="200" x2="${150 + (i - 4) * fuite}" y2="${yHorizon}" stroke="#5c9a45" stroke-width="1.5"/>`).join('');
  if (angle === 'plongee') {
    return `<rect width="300" height="200" fill="#7cbf5f"/>${sol(-40, 8)}<ellipse cx="150" cy="150" rx="30" ry="9" fill="#00000030"/>
<svg x="118" y="70" width="64" height="86" viewBox="-6 -8 112 170" preserveAspectRatio="xMidYMax meet"><g transform="translate(0 30) scale(1 .8)">${corps}</g></svg>`;
  }
  if (angle === 'contre') {
    return `<rect width="300" height="200" fill="#a8d8f5"/><g fill="#fff"><ellipse cx="60" cy="40" rx="26" ry="9"/><ellipse cx="250" cy="70" rx="20" ry="7"/></g><rect y="188" width="300" height="12" fill="#7cbf5f"/>
<svg x="60" y="-30" width="180" height="240" viewBox="-6 -8 112 170" preserveAspectRatio="xMidYMax meet">${corps}</svg>`;
  }
  return `<rect width="300" height="200" fill="#a8d8f5"/><rect y="130" width="300" height="70" fill="#7cbf5f"/>${sol(130, 30)}
<svg x="105" y="40" width="90" height="140" viewBox="-6 -8 112 170" preserveAspectRatio="xMidYMax meet">${corps}</svg>`;
}
function schemaAngle(angle) {
  const yo = angle === 'plongee' ? 18 : angle === 'contre' ? 92 : 58;
  return `<rect width="160" height="100" fill="#fffdf7"/><line x1="0" y1="96" x2="160" y2="96" stroke="#7cbf5f" stroke-width="4"/>
<svg x="96" y="40" width="34" height="56" viewBox="-6 -8 112 170">${svgPersonnage(TOM)}</svg>
<g transform="translate(26 ${yo})"><rect x="-12" y="-8" width="22" height="16" rx="3" fill="#3a3a52"/><polygon points="10,-5 18,-9 18,9 10,5" fill="#3a3a52"/><circle cx="-2" cy="0" r="4" fill="#9ed8f2"/></g>
<line x1="44" y1="${yo}" x2="112" y2="${angle === 'plongee' ? 70 : angle === 'contre' ? 50 : 62}" stroke="#d07a00" stroke-width="2" stroke-dasharray="4 3"/>
<text x="6" y="${angle === 'contre' ? 76 : yo + 22}" font-family="Baloo 2, sans-serif" font-size="9" font-weight="700" fill="#6b6052">caméra</text>`;
}

// ------------------------------------------------------------------ 12. Le petit dictionnaire
const MOTS = [
  ['planche', 'Une page entière de BD.'], ['case', 'Une image encadrée (on dit aussi vignette).'], ['bande', 'Une rangée de cases (en anglais : strip).'],
  ['gouttière', 'L\'espace blanc entre deux cases.'], ['bulle', 'Le ballon où l\'on écrit ce que dit ou pense un personnage. Le mot savant : phylactère.'],
  ['queue', 'La pointe de la bulle, vers celui qui parle.'], ['récitatif', 'L\'encadré du narrateur.'], ['onomatopée', 'Un mot qui imite un bruit.'],
  ['ellipse', 'Le temps qu\'on saute entre deux cases.'], ['plan', 'La distance entre la « caméra » et ce qu\'on montre.'], ['plongée', 'Vu d\'en haut : le personnage paraît petit.'],
  ['contre-plongée', 'Vu d\'en bas : le personnage paraît grand.'], ['hors-champ', 'Ce qui existe dans l\'histoire mais n\'est pas dans la case.'],
  ['scénariste', 'La personne qui écrit l\'histoire et découpe les cases.'], ['dessinateur', 'La personne qui dessine (puis encre les traits).'], ['coloriste', 'La personne qui met les couleurs.'],
];

// ------------------------------------------------------------------ Le livre
export default {
  titre: 'Comment marche une BD',
  sousTitre: 'cases, bulles, plans et autres secrets',
  monter(zone, livre) {
    zone.classList.add('appli-bdl');
    const scene = el('div', { class: 'bdl-scene' });
    const consigne = el('p', { class: 'bdl-consigne' });
    const choix = el('div', { class: 'bdl-choix' });
    const outils = el('div', { class: 'bdl-outils' });
    zone.append(el('div', { class: 'bdl' }, scene, outils, consigne, choix));
    return { scene, outils, consigne, choix, livre, svg: null, etat: {} };
  },
  pages: [
    // 1 -------------------------------------------------------------
    {
      chapitre: 'Les bases', titre: 'Une planche, des cases',
      texte: `<p>Une page de BD s'appelle une <span class="mot" data-def="Une page entière de bande dessinée.">planche</span>. Elle est découpée en <b>cases</b> (ou <span class="mot" data-def="Autre nom de la case.">vignettes</span>).</p>
<p>Une rangée de cases forme une <b>bande</b> (les Anglais disent <i>strip</i> : les BD des journaux tiennent souvent en une seule bande).</p>
<p>Entre les cases, l'espace blanc s'appelle la <span class="mot" data-def="Ce petit couloir blanc entre deux cases.">gouttière</span>. Il a l'air vide… mais tu verras qu'il cache beaucoup de choses !</p>
<p>À droite, touche les parties de la planche qu'on te demande. <b>Une seule touche</b> par partie : réfléchis avant ! Ensuite, le livre entoure la bonne.</p>`,
      entree: entree((app, livre) => {
        const { doc, cases } = planchePresentation();
        const svg = montrer(app, doc);
        // Une seule touche par partie (hypothèse d'abord) : juste ou pas, la partie demandée est ensuite entourée
        const boite = (sel) => { const x = svg.querySelector(sel); if (!x) return null; const r = x.getBoundingClientRect(), m = svg.getScreenCTM().inverse(); const a = new DOMPoint(r.left, r.top).matrixTransform(m), z = new DOMPoint(r.right, r.bottom).matrixTransform(m); return { x: a.x, y: a.y, w: z.x - a.x, h: z.y - a.y }; };
        const gouttiere = () => {
          for (const a of cases) for (const c of cases) {
            if (c.x > a.x + a.w - 0.5 && c.x - (a.x + a.w) < 15 && c.y < a.y + a.h && a.y < c.y + c.h) { const y = Math.max(a.y, c.y); return { x: a.x + a.w, y, w: c.x - a.x - a.w, h: Math.min(a.y + a.h, c.y + c.h) - y }; }
          }
          return null;
        };
        const basses = () => { const b = cases.filter((c) => c.y > 100); const x = Math.min(...b.map((c) => c.x)), y = Math.min(...b.map((c) => c.y)); return { x, y, w: Math.max(...b.map((c) => c.x + c.w)) - x, h: Math.max(...b.map((c) => c.y + c.h)) - y }; };
        const etapes = [
          { q: 'Touche <b>une case</b>.', nom: 'une case', ok: (t, p) => !!caseSous(cases, p), cible: () => cases[0] },
          { q: 'Touche <b>la gouttière</b> (l\'espace blanc entre deux cases).', nom: 'la gouttière', ok: (t, p) => !caseSous(cases, p) && p.x > 10 && p.x < 200 && p.y > 10 && p.y < 287, cible: gouttiere },
          { q: 'Touche <b>une bulle</b>.', nom: 'une bulle', ok: (t) => !!t.closest('[data-type="bulle"]'), cible: () => boite('[data-type="bulle"]') },
          { q: 'Touche <b>le récitatif</b> (l\'encadré jaune du narrateur).', nom: 'le récitatif', ok: (t) => !!t.closest('[data-type="recitatif"]'), cible: () => boite('[data-type="recitatif"]') },
          { q: 'Touche <b>la bande du bas</b>.', nom: 'la bande du bas', ok: (t, p) => { const c = caseSous(cases, p); return c && c.y > 100; }, cible: basses },
        ];
        let i = 0, trouves = 0, attente = false;
        app.consigne.innerHTML = `${etapes[0].q} <small>(une seule touche : réfléchis avant !)</small>`;
        const entourer = (r) => { svg.querySelectorAll('.bdl-cible').forEach((x) => x.remove()); if (r) svg.insertAdjacentHTML('beforeend', `<rect class="bdl-cible" pointer-events="none" x="${r.x - 1.5}" y="${r.y - 1.5}" width="${r.w + 3}" height="${r.h + 3}" fill="none" stroke="#e8536a" stroke-width="2.5" stroke-dasharray="5 3" rx="2"/>`); };
        const suivante = () => {
          attente = false; entourer(null); i++;
          if (i < etapes.length) { app.consigne.innerHTML = etapes[i].q; app.choix.replaceChildren(); return; }
          app.consigne.textContent = `✔ ${trouves} partie${trouves > 1 ? 's' : ''} sur ${etapes.length} trouvée${trouves > 1 ? 's' : ''} du premier coup.`;
          app.choix.replaceChildren();
          noterHypothese(livre, { id: 'planche-parties', question: 'Trouver les 5 parties d\'une planche (une touche chacune)', pari: `${trouves} sur ${etapes.length} du premier coup`, reponse: `${etapes.length} parties`, proche: trouves === etapes.length });
          livre.reussir('vocabulaire');
        };
        svg.addEventListener('click', (ev) => {
          if (i >= etapes.length || attente) return;
          const m = svg.getScreenCTM().inverse(), q = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(m);
          const e = etapes[i];
          const ok = e.ok(ev.target, { x: q.x, y: q.y });
          if (ok) trouves++;
          attente = true;
          entourer(e.cible());
          livre.dire(ok ? `👍 Bien vu : c'est ${e.nom}.` : `🤔 Ce n'était pas ${e.nom}. La voici, entourée en rouge.`, ok ? 'bon' : '');
          app.choix.replaceChildren(el('button', { type: 'button', class: 'bdl-suivant principal', onclick: suivante }, i + 1 < etapes.length ? 'Partie suivante ▶' : 'Voir le bilan ▶'));
        });
      }),
    },
    // 2 -------------------------------------------------------------
    {
      chapitre: 'Les bases', titre: 'Dans quel ordre lire ?',
      texte: `<p>En France, on lit une BD <b>comme un livre</b> : de gauche à droite, puis on descend à la bande suivante, et encore de gauche à droite.</p>
<p>Les auteurs placent les cases pour que tes yeux suivent ce chemin sans effort. Une case très large ou très haute ne change pas la règle.</p>
<p>Au Japon, les <span class="mot" data-def="Les bandes dessinées japonaises.">mangas</span> se lisent dans l'autre sens : de droite à gauche !</p>
<p>Numérote les cases dans l'ordre où tu les lirais (le livre ne dit rien pendant ce temps), puis appuie sur <b>🔒 Je vérifie</b> : une seule vérification.</p>
<button class="montre" data-action="chemin">Montre-moi le chemin</button>`,
      entree: entree((app, livre) => {
        const cases = [
          { id: 'a', x: 10, y: 10, w: 125, h: 80 }, { id: 'b', x: 140, y: 10, w: 60, h: 80 },
          { id: 'c', x: 10, y: 95, w: 60, h: 90 }, { id: 'd', x: 75, y: 95, w: 60, h: 90 }, { id: 'e', x: 140, y: 95, w: 60, h: 90 },
          { id: 'f', x: 10, y: 190, w: 190, h: 97 },
        ];
        app.etat.cases = cases;
        const doc = bd([{ orientation: 'portrait', cases, elements: cases.map((c, k) => fond(['foret', 'foret', 'montagne', 'chateau', 'ville', 'ciel'][k], c.id)) }]);
        montrer(app, doc);
        app.consigne.innerHTML = 'Numérote les cases dans l\'ordre où tu les lirais : touche la première, puis la deuxième… Ensuite, vérifie.';
        ordreATrouver(app, cases, cases.map((c) => c.id), {
          id: 'ordre-lecture', question: 'Dans quel ordre lire les six cases ?',
          bilan: (bien, n) => (bien === n ? 'Gauche → droite, puis on descend : c\'est la règle, même avec des cases larges ou hautes.' : 'La règle : on lit la bande du haut de gauche à droite, puis on descend à la bande suivante, et encore de gauche à droite. Une case large ou haute ne la change pas.'),
          fin: (bien, n) => { if (bien === n) livre.reussir('ordre'); },
        });
      }),
      actions: {
        chemin(app) {
          const cs = app.etat.cases; if (!cs || !app.svg) return;
          // « Montre-moi » montre : la manche n'est plus à vérifier (rien n'est noté)
          app.etat.verifie = true; app.choix.querySelector('[data-role=verifier-ordre]')?.setAttribute('disabled', '');
          const pts = cs.map((c) => `${c.x + c.w / 2},${c.y + c.h / 2}`).join(' ');
          app.svg.insertAdjacentHTML('beforeend', `<polyline points="${pts}" fill="none" stroke="#e8536a" stroke-width="3" stroke-dasharray="6 4" stroke-linejoin="round" pointer-events="none"/>`);
          cs.forEach((c, k) => numero(app, c, k + 1, '#e8536a'));
        },
      },
    },
    // 3 -------------------------------------------------------------
    {
      chapitre: 'Les bases', titre: 'Remets les cases dans l\'ordre',
      texte: `<p>Une BD, c'est une histoire découpée en moments. Chaque case est <b>un instant</b>.</p>
<p>Ici, les cases ont été mélangées ! Numérote-les dans l'ordre de l'histoire : la première, puis la deuxième… Puis vérifie, une seule fois.</p>
<p>Regarde les indices : ce que disent les personnages, leur humeur, ce qui a changé d'une case à l'autre.</p>
<button class="montre" data-action="autre">Une autre histoire</button>`,
      entree: entree((app) => { app.etat.histoire = 0; jouerOrdre(app); }),
      actions: { autre(app) { app.etat.histoire = (app.etat.histoire + 1) % HISTOIRES.length; vider(app); jouerOrdre(app, true); } },
    },
    // 4 -------------------------------------------------------------
    {
      chapitre: 'Le temps', titre: 'Le temps caché dans la gouttière',
      texte: `<p>Entre deux cases, une partie de l'histoire n'est <b>pas dessinée</b>. C'est ta tête qui la devine : les grands appellent ça une <span class="mot" data-def="Le moment qu'on saute entre deux cases (ou deux scènes) : le lecteur l'imagine.">ellipse</span>.</p>
<p>Une gouttière peut cacher une seconde… ou cent ans ! Les indices : ce qui a changé, et parfois un récitatif comme « Le lendemain… ».</p>
<p>C'est un super-pouvoir de la BD : on ne dessine que les moments importants.</p>
<button class="montre" data-action="suivante">Un autre exemple</button>`,
      entree: entree((app) => { app.etat.ellipse = 0; jouerEllipse(app); }),
      actions: { suivante(app) { app.etat.ellipse = (app.etat.ellipse + 1) % ELLIPSES.length; vider(app); jouerEllipse(app); } },
    },
    // 5 -------------------------------------------------------------
    {
      chapitre: 'Les textes', titre: 'Les bulles',
      texte: `<p>Les bulles contiennent ce que disent ou pensent les personnages. Le mot savant : <span class="mot" data-def="Mot grec qui veut dire « petit rouleau ». C'est le nom savant de la bulle.">phylactère</span>.</p>
<ul><li>💬 <b>Parole</b> : la pointe (la <i>queue</i>) montre qui parle.</li><li>💭 <b>Pensée</b> : un nuage relié par de petits ronds.</li>
<li>🗯️ <b>Cri</b> : des pointes tout autour.</li><li>🤫 <b>Chuchoté</b> : un bord en pointillés.</li></ul>
<p>Pour chaque phrase, fais ton hypothèse : quelle bulle ? Une seule réponse, puis l'explication.</p>`,
      entree: entree((app) => { app.etat.phrase = 0; jouerBulles(app); }),
    },
    // 6 -------------------------------------------------------------
    {
      chapitre: 'Les textes', titre: 'Le récitatif : la voix du narrateur',
      texte: `<p>Le <b>récitatif</b> est un encadré, souvent en haut de la case. Ce n'est pas un personnage qui parle : c'est le <span class="mot" data-def="Celui qui raconte l'histoire.">narrateur</span>.</p>
<p>Il sert à dire <b>quand</b> (« Le lendemain… »), <b>où</b> (« Pendant ce temps, au château… »), ou ce qu'on ne peut pas voir (un souvenir, un secret).</p>
<p>Un bon récitatif est court, et ne répète pas ce que l'image montre déjà.</p>
<p>Récitatif ou bulle ? À toi de trier.</p>`,
      entree: entree((app) => { app.etat.texte = 0; jouerRecit(app); }),
    },
    // 7 -------------------------------------------------------------
    {
      chapitre: 'Les textes', titre: 'Les onomatopées : écrire les bruits',
      texte: `<p>Une <span class="mot" data-def="Un mot qui imite un bruit.">onomatopée</span> est un mot qui imite un bruit : BOUM, PAF, ZZZ, SPLASH…</p>
<p>Elle fait partie du dessin : plus le bruit est fort, plus les lettres sont <b>grosses</b> et pointues ; un bruit doux s'écrit en petit, en lettres rondes.</p>
<p>Chaque langue a les siennes : en France le chien fait « ouaf », en anglais « woof », en japonais « wan wan » !</p>
<p>Quel bruit va avec chaque case ?</p>`,
      entree: entree((app) => { app.etat.bruit = 0; jouerBruits(app); }),
    },
    // 8 -------------------------------------------------------------
    {
      chapitre: 'La caméra', titre: 'Les plans : près ou loin ?',
      texte: `<p>Dessiner une case, c'est comme filmer : on choisit où mettre la <b>caméra</b>. La distance s'appelle le <span class="mot" data-def="La distance entre la « caméra » et ce qu'on montre.">plan</span>.</p>
<p><b>Plan d'ensemble</b> : tout le décor. <b>Plan moyen</b> : le personnage en entier. <b>Plan rapproché</b> : jusqu'à la taille. <b>Gros plan</b> : le visage. <b>Très gros plan</b> : un détail, les yeux.</p>
<p>Plus on est près, plus on sent les émotions. Plus on est loin, mieux on comprend où on est.</p>
<p>Essaie chaque plan avec la caméra, puis fais ton hypothèse : une seule réponse par question.</p>`,
      entree: entree((app) => jouerPlans(app)),
    },
    // 9 -------------------------------------------------------------
    {
      chapitre: 'La caméra', titre: 'Les angles : d\'en haut, d\'en bas',
      texte: `<p>La caméra peut aussi monter ou descendre.</p>
<p><b>Plongée</b> : on regarde d'en haut. Le personnage paraît <b>petit</b>, perdu, fragile.</p>
<p><b>Contre-plongée</b> : on regarde d'en bas. Le personnage paraît <b>grand</b>, fort, impressionnant.</p>
<p>Le même héros peut sembler minuscule ou géant, juste en changeant d'angle !</p>`,
      entree: entree((app) => jouerAngles(app)),
    },
    // 10 ------------------------------------------------------------
    {
      chapitre: 'Le rythme', titre: 'La taille des cases, c\'est le temps',
      texte: `<p>Une BD a un <b>rythme</b>, comme une musique. Le secret : la taille et le nombre des cases.</p>
<p><b>Beaucoup de petites cases</b> : tout va vite, comme tic-tac-tic-tac. Parfait pour une action.</p>
<p><b>Une grande case</b> : le temps ralentit, on s'arrête pour regarder. Parfait pour un paysage ou un moment important.</p>
<p>Une case <b>sans bord</b> donne l'impression d'un moment hors du temps, comme un rêve.</p>`,
      entree: entree((app) => jouerRythme(app)),
    },
    // 11 ------------------------------------------------------------
    {
      chapitre: 'Le rythme', titre: 'Le hors-champ : ce qu\'on ne voit pas',
      texte: `<p>Le <b>cadrage</b>, c'est choisir ce qui est <b>dans</b> la case… et ce qui reste <b>dehors</b>.</p>
<p>Ce qui existe dans l'histoire mais n'est pas dessiné dans la case s'appelle le <span class="mot" data-def="Ce qui existe dans l'histoire mais reste en dehors du cadre de la case.">hors-champ</span>.</p>
<p>Une bulle qui sort du bord de la case : quelqu'un parle, mais on ne le voit pas encore. Quel suspense ! On a envie de tourner la page.</p>
<p>À droite : qui parle, selon toi ? Fais ton hypothèse avec les indices de la bulle, puis on recule la caméra.</p>
<button class="montre" data-action="horsChamp">Montre-moi le hors-champ</button>`,
      entree: entree((app) => jouerHorsChamp(app, false)),
      actions: { horsChamp(app) { if (app.horsChamp && app.horsChamp.etat === 'question') app.horsChamp.montrer(); jouerHorsChamp(app, true); } },
    },
    // 12 ------------------------------------------------------------
    {
      chapitre: 'Le rythme', titre: 'Petit dictionnaire de la BD',
      texte: () => `<p>Tu connais maintenant le vocabulaire des auteurs de BD :</p>
<ul class="bdl-dico">${MOTS.map(([m, d]) => `<li><b>${m}</b> : ${d}</li>`).join('')}</ul>
<p>Dans un album, une même personne fait parfois tout, ou bien une équipe se partage le travail.</p>
<p>À toi de jouer : <a href="livre.html?l=creer/atelier-bd">🎨 ouvre l'atelier de bande dessinée</a> !</p>`,
      entree: entree((app) => jouerDico(app)),
    },
  ],
};

function caseSous(cases, p) { return cases.find((c) => p.x >= c.x && p.x <= c.x + c.w && p.y >= c.y && p.y <= c.y + c.h); }

// ------------------------------------------------------------------ Les petits jeux
// melange : false = le désordre de départ, toujours le même (la page s'ouvre toujours pareil) ; true = au hasard
function jouerOrdre(app, melange = false) {
  const h = HISTOIRES[app.etat.histoire];
  const places = casesModele(4, 'paysage');
  const ordre = melange ? melanger([0, 1, 2, 3]) : [2, 0, 3, 1];
  if (ordre.every((v, i) => v === i)) ordre.reverse();
  const elements = [];
  // la case de l'étape ordre[k] est dessinée à la place k
  ordre.forEach((etape, k) => elements.push(...h.cases[etape](places[k])));
  montrer(app, bd([{ orientation: 'paysage', cases: places, elements }]));
  app.consigne.innerHTML = `« ${h.titre} » : numérote les cases dans l'ordre de l'histoire (touche la première, puis la deuxième…), puis vérifie.`;
  // la place k montre l'étape ordre[k] : la bonne suite des places est celle des étapes 0, 1, 2, 3
  const attendu = [0, 1, 2, 3].map((e) => places[ordre.indexOf(e)].id);
  ordreATrouver(app, places, attendu, {
    id: `ordre-histoire-${app.etat.histoire}`, question: `Remettre « ${h.titre} » dans l'ordre`,
    bilan: (bien, n) => (bien === n ? 'Les indices (ce que disent les personnages, leur humeur, ce qui a changé) mènent au bon ordre.' : 'Les numéros rouges donnent l\'ordre de l\'histoire. Regarde ce qui change d\'une case à l\'autre : c\'est l\'indice le plus sûr.'),
    fin: (bien, n) => { if (bien === n) app.livre.reussir(`ordre-${app.etat.histoire}`); },
  });
}
/**
 * « Tout proposer puis vérifier » : l'enfant numérote toutes les cases dans l'ordre qu'il croit, sans aucun retour,
 * puis « 🔒 Je vérifie » UNE fois : les cases mal placées reçoivent le bon numéro en rouge, et c'est noté dans
 * « 📒 Tes hypothèses ». attendu = les id des cases dans le bon ordre.
 */
function ordreATrouver(app, cases, attendu, { id, question: q, bilan, fin }) {
  const choisi = [];
  const verifier = el('button', { type: 'button', class: 'principal', 'data-role': 'verifier-ordre', disabled: true, onclick: () => {
    verifier.disabled = true; effacer.disabled = true; app.etat.verifie = true;
    const bien = choisi.filter((c, k) => c === attendu[k]).length;
    attendu.forEach((cid, k) => { if (choisi[k] !== cid) numero(app, cases.find((c) => c.id === cid), k + 1, '#e8536a', true); });
    app.svg.querySelectorAll('.bdl-case-jeu').forEach((r) => r.remove());
    app.consigne.innerHTML = `${bien === attendu.length ? '👍' : '🤔'} Ton ordre : <b>${bien} case${bien > 1 ? 's' : ''} sur ${attendu.length}</b> à la bonne place. ${bilan(bien, attendu.length)}`;
    noterHypothese(app.livre, { id, question: q, pari: `${bien} sur ${attendu.length} à la bonne place`, reponse: `${attendu.length} sur ${attendu.length}`, proche: bien === attendu.length });
    fin(bien, attendu.length);
  } }, '🔒 Je vérifie mon ordre');
  const effacer = el('button', { type: 'button', 'data-role': 'effacer-ordre', onclick: () => { choisi.length = 0; app.svg.querySelectorAll('.bdl-numero').forEach((x) => x.remove()); verifier.disabled = true; } }, '↺ Effacer mes numéros');
  app.etat.verifie = false;
  app.choix.replaceChildren(effacer, verifier);
  casesATouchers(app, cases, (c) => {
    if (app.etat.verifie || choisi.includes(c.id)) return;
    choisi.push(c.id);
    numero(app, c, choisi.length);
    verifier.disabled = choisi.length < attendu.length;
  });
}
function jouerEllipse(app) {
  const ex = ELLIPSES[app.etat.ellipse];
  const cs = bande(2, { y: 10, h: 90, w: 277 });
  montrer(app, bd([{ orientation: 'paysage', cases: cs, elements: ex.cases(cs[0], cs[1]) }]), { cadre: { x: 0, y: 0, w: 297, h: 110 } });
  question(app, ex.question, ex.options);
}

function jouerBulles(app) {
  const ph = PHRASES_BULLES[app.etat.phrase];
  const dessiner = (forme) => {
    const cs = [{ id: 'c1', x: 10, y: 10, w: 277, h: 110 }];
    const qui = ph.forme === 'pensee' ? 'tom' : 'lou';
    montrer(app, bd([{ orientation: 'paysage', cases: cs, elements: [
      fond('ecole', 'c1'), perso('lou', 60, 40, 76, { case: 'c1', expression: ph.forme === 'cri' ? 'peur' : 'joyeux' }), perso('tom', 180, 42, 74, { case: 'c1', miroir: true, expression: ph.forme === 'pensee' ? 'surpris' : 'neutre' }),
      forme ? bulle(ph.texte, qui === 'tom' ? 150 : 90, 13, 110, 30, { x: qui === 'tom' ? 200 : 82, y: 56 }, { forme, police: 7 }) : recit('Quelle bulle pour cette phrase ?', 12, 12, 100),
    ] }]), { cadre: { x: 0, y: 0, w: 297, h: 130 } });
  };
  dessiner(null);
  question(app, `« ${ph.texte} »`, ['parole', 'pensee', 'cri', 'chuchote'].map((f) => ({
    texte: NOMS_FORMES[f], bon: f === ph.forme, dit: f === ph.forme ? ph.dit : '',
  })), { suite: () => { dessiner(ph.forme); prochain(app, 'phrase', PHRASES_BULLES.length, jouerBulles, 'bulles'); } });
  const boutons = app.choix.querySelectorAll('button');
  ['parole', 'pensee', 'cri', 'chuchote'].forEach((f, i) => boutons[i].addEventListener('click', () => { if (f !== ph.forme) dessiner(f); }));
}

/** Ajoute un bouton « Suivant » pour passer à l'exemple d'après (et retient la réussite à la fin) */
function prochain(app, cle, total, jouer, reussite) {
  if (app.choix.querySelector('.bdl-suivant')) return;
  const fin = app.etat[cle] === total - 1;
  if (fin) app.livre.reussir(reussite);
  app.choix.append(el('button', { type: 'button', class: 'bdl-suivant principal', onclick: () => { app.etat[cle] = (app.etat[cle] + 1) % total; vider(app); jouer(app); } }, fin ? '↺ Recommencer' : 'Suivant ▶'));
}

function jouerRecit(app) {
  const t = TEXTES_RECIT[app.etat.texte];
  const dessiner = (comme) => {
    const cs = [{ id: 'c1', x: 10, y: 10, w: 277, h: 110 }];
    const els = [fond('chateau', 'c1'), perso('lou', 70, 44, 72, { case: 'c1' }), perso('tom', 170, 46, 70, { case: 'c1', miroir: true })];
    if (comme === 'recit') els.push(recit(t.texte, 12, 12, 150, 14, { police: 6 }));
    if (comme === 'bulle') els.push(bulle(t.texte, 120, 14, 110, 28, { x: 190, y: 54 }, { police: 6.5 }));
    montrer(app, bd([{ orientation: 'paysage', cases: cs, elements: els }]), { cadre: { x: 0, y: 0, w: 297, h: 130 } });
  };
  dessiner(null);
  question(app, `« ${t.texte} »`, [
    { texte: '📜 Récitatif', bon: t.recit, dit: t.recit ? t.dit : '' },
    { texte: '💬 Bulle', bon: !t.recit, dit: !t.recit ? t.dit : '' },
  ], { suite: () => { dessiner(t.recit ? 'recit' : 'bulle'); prochain(app, 'texte', TEXTES_RECIT.length, jouerRecit, 'recitatif'); } });
}

function jouerBruits(app) {
  const cs = bande(4, { y: 10, h: 70, w: 277 });
  const k = app.etat.bruit;
  const els = [];
  BRUITS.forEach((b, i) => { els.push(fond(b.decor, cs[i].id), ...b.dessin(cs[i])); if (i < k) els.push(bruit(b.bon, cs[i].x + 4, cs[i].y + 4, 50, 20, { style: b.bon === 'ZZZ' ? 'dodo' : b.bon === 'PLOUF' ? 'doux' : 'boum', couleur: b.bon === 'ZZZ' ? '#7d4fb3' : '#e8536a' })); });
  montrer(app, bd([{ orientation: 'paysage', cases: cs, elements: els }]), { cadre: { x: 0, y: 0, w: 297, h: 90 } });
  if (k >= BRUITS.length) { app.consigne.textContent = '✔ Toutes les cases ont leur bruit !'; app.livre.reussir('bruits'); app.choix.append(el('button', { type: 'button', class: 'bdl-suivant', onclick: () => { app.etat.bruit = 0; vider(app); jouerBruits(app); } }, '↺ Recommencer')); return; }
  numero(app, cs[k], k + 1, '#d07a00');
  const b = BRUITS[k];
  // les réponses tournent d'une case à l'autre (pas de hasard : la page s'ouvre toujours pareil)
  const reponses = [b.bon, ...b.autres]; const r = (k + 1) % reponses.length;
  question(app, `Quel bruit pour la case n° ${k + 1} ?`, [...reponses.slice(r), ...reponses.slice(0, r)].map((m) => ({ texte: m, bon: m === b.bon, dit: m === b.bon ? 'Imagine la scène dans ta tête : c\'est bien ce bruit-là qu\'on entend.' : '' })),
    { suite: () => { if (app.etat.bruit !== k) return; app.etat.bruit++; plusTard(app, () => { if (app.etat.bruit === k + 1) jouerBruits(app); }, 700); } });
}

function jouerPlans(app) {
  const { doc, plans } = SCENE_PLANS;
  const voir = (p) => { montrer(app, doc, { cadre: p.cadre }); app.svg.classList.add('bdl-cadre'); app.livre.dire(`<b>${p.nom}</b> : ${p.dit}`); };
  voir(plans[0]);
  app.outils.replaceChildren(el('span', { class: 'etiquette' }, '🎥 Essaie la caméra :'), ...plans.map((p) => el('button', { type: 'button', 'data-plan': p.id, onclick: () => voir(p) }, p.nom)));
  const quiz = [
    { q: 'Lou a très peur. Quel plan montre le mieux sa peur ?', bon: 'gros', dit: 'Le gros plan : son visage remplit la case, on voit ses yeux écarquillés.' },
    { q: 'Au début de l\'histoire, on veut montrer qu\'elle est dans une grande forêt. Quel plan ?', bon: 'ensemble', dit: 'Le plan d\'ensemble : on voit tout le décor.' },
  ];
  let i = 0;
  const poser = () => {
    const z = quiz[i];
    question(app, z.q, plans.map((p) => ({ texte: p.nom, bon: p.id === z.bon, dit: p.id === z.bon ? z.dit : `${p.nom} : ${p.dit}` })), {
      suite: (o) => { voir(plans.find((p) => p.nom === o.texte)); app.livre.dire(z.dit, 'bon'); i++; if (i < quiz.length) plusTard(app, poser, 1500); else app.livre.reussir('plans'); },
    });
  };
  poser();
}

function jouerAngles(app) {
  const voir = (a) => {
    app.scene.innerHTML = `<div class="bdl-angles"><svg class="planche-bd bdl-cadre" viewBox="0 0 300 200">${sceneAngle(a)}</svg><svg class="bdl-schema" viewBox="0 0 160 100">${schemaAngle(a)}</svg></div>`;
  };
  voir('normal');
  const noms = { plongee: '⬇️ Plongée', normal: '➡️ À hauteur des yeux', contre: '⬆️ Contre-plongée' };
  const quiz = { q: 'Tom affronte un dragon : on veut qu\'il paraisse courageux et immense. Quel angle ?', bon: 'contre' };
  question(app, quiz.q, Object.entries(noms).map(([a, nom]) => ({ texte: nom, bon: a === quiz.bon, dit: a === quiz.bon ? 'Oui ! Vu d\'en bas, Tom paraît géant et fort.' : a === 'plongee' ? 'Vu d\'en haut, il paraîtrait tout petit…' : 'C\'est neutre : il ne paraît ni grand ni petit.' })),
    { suite: (b, { juste }) => { app.livre.reussir('angles'); if (!juste) plusTard(app, () => voir(quiz.bon), 1600); } });
  // le dessin montre l'angle choisi (le résultat de l'hypothèse), puis le bon s'il était différent
  app.choix.querySelectorAll('button').forEach((b, i) => b.addEventListener('click', () => voir(Object.keys(noms)[i])));
}

function jouerRythme(app) {
  const lente = [{ id: 'c1', x: 10, y: 10, w: 277, h: 70 }];
  const rapide = bande(5, { y: 90, h: 70, w: 277, g: 3 }).map((c, i) => ({ ...c, id: `r${i + 1}` }));
  const els = [fond('montagne', 'c1'), perso('lou', 120, 30, 44, { case: 'c1', expression: 'neutre' }), recit('Enfin, le sommet.', 12, 12, 60)];
  ['TIC', 'TAC', 'TIC', 'TAC', 'DRIIING'].forEach((m, i) => { const c = rapide[i]; els.push(fond('maison', c.id), bruit(m, c.x + 3, c.y + 20, c.w - 6, 22, { style: i === 4 ? 'boum' : 'doux', couleur: i === 4 ? '#e8536a' : '#2f86c4' })); });
  els.push(perso('lou', rapide[4].x + 14, rapide[4].y + 34, 34, { case: rapide[4].id, expression: 'surpris' }));
  const cases = [...lente, ...rapide];
  montrer(app, bd([{ orientation: 'paysage', cases, elements: els }]), { cadre: { x: 0, y: 0, w: 297, h: 170 } });
  question(app, 'Quelle bande se lit le plus <b>vite</b> ?', [
    { texte: 'La bande du haut (une grande case)', dit: 'Non : dans la grande case, on prend le temps de regarder le paysage. Le temps ralentit.' },
    { texte: 'La bande du bas (cinq petites cases)', bon: true, dit: 'Oui : les petites cases s\'enchaînent vite, tic, tac, tic, tac… DRIIING ! On sent l\'impatience.' },
  ], { suite: () => app.livre.reussir('rythme') });
}

function jouerHorsChamp(app, montre) {
  const c = { id: 'c1', x: 60, y: 30, w: 120, h: 90 };
  const doc = bd([{ orientation: 'paysage', cases: [c], elements: [
    fond('foret', 'c1'), perso('lou', 80, 50, 64, { case: 'c1', expression: 'surpris' }),
    bulle('Qui est là ?', 120, 34, 50, 20, { x: 110, y: 62 }),
    bulle('Grrr… c\'est moi !', 150, 84, 60, 22, { x: 214, y: 112 }, { forme: 'cri' }),
    colle('chien', 196, 96, 34),
  ] }]);
  montrer(app, doc, { cadre: montre ? { x: 40, y: 20, w: 200, h: 120 } : { x: c.x - 2, y: c.y - 2, w: c.w + 4, h: c.h + 4 } });
  app.svg.classList.add('bdl-cadre');
  if (montre) { app.consigne.innerHTML = 'Le voilà : un petit chien, juste à côté de la case. Il était <b>hors-champ</b>.'; app.livre.reussir('hors-champ'); return; }
  app.consigne.innerHTML = 'Une bulle arrive de l\'extérieur de la case… Qui parle ?';
  // Hypothèse d'abord : qui est hors-champ ? Les indices sont dans la bulle (le « Grrr », la pointe qui descend vers le sol)
  app.horsChamp = hypothese({
    livre: app.livre, id: 'hors-champ', compact: true, question: '',
    choix: [{ v: 'tom', t: '👦 Tom, qui arrive en courant' }, { v: 'chien', t: '🐶 Un petit animal' }, { v: 'dragon', t: '🐉 Un dragon géant' }],
    pourquoi: [{ v: 'pointe', t: 'La pointe de la bulle descend tout près du sol', juste: true }, { v: 'grrr', t: '« Grrr », c\'est un grognement' }],
    reponse: 'chien', motResultat: 'Hors-champ, il y avait',
    reveler: () => jouerHorsChamp(app, true),
    expliquer: () => 'La pointe de la bulle descend vers le sol : celui qui parle est petit. Et « Grrr » grogne comme un chien.',
  });
  app.choix.replaceChildren(app.horsChamp.el);
}

function jouerDico(app) {
  const tirage = melanger([...MOTS]).slice(0, 5);
  let i = 0, bons = 0;
  const vignette = el('div', { class: 'bdl-dico-jeu' });
  app.scene.replaceChildren(vignette);
  const poser = () => {
    if (i >= tirage.length) {
      vignette.innerHTML = `<p class="bdl-score">${bons} hypothèse${bons > 1 ? 's' : ''} sur ${tirage.length} confirmée${bons > 1 ? 's' : ''} !</p>`;
      app.consigne.textContent = '';
      app.choix.replaceChildren(el('button', { type: 'button', class: 'bdl-suivant', onclick: () => jouerDico(app) }, '↺ Rejouer'));
      if (bons >= 4) app.livre.reussir('dico');
      return;
    }
    const [mot, def] = tirage[i];
    vignette.innerHTML = `<p class="bdl-definition">« ${def.replace(mot, '…')} »</p>`;
    const autres = melanger(MOTS.filter(([m]) => m !== mot)).slice(0, 2).map(([m]) => m);
    question(app, 'Quel mot correspond à cette définition ?', melanger([mot, ...autres]).map((m) => ({ texte: m, bon: m === mot, dit: m === mot ? `« ${m} » : ${def}` : '' })), {
      suite: (b, { juste }) => { if (juste) bons++; i++; app.choix.append(el('button', { type: 'button', class: 'bdl-suivant principal', onclick: poser }, i < tirage.length ? 'Mot suivant ▶' : 'Voir le bilan ▶')); },
    });
  };
  poser();
}
