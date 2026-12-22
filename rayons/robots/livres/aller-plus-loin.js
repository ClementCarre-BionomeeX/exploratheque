// SPDX-License-Identifier: LGPL-3.0-or-later
// « Pour aller plus loin » : un petit cerveau pour son robot (micro:bit, Arduino, Raspberry Pi Pico, présentés à égalité),
// brancher un moteur sans abîmer la carte, l'impression 3D (avec la Ender-3 S1 de la maison) et des idées de projets.
import { el, nombre } from '../../../commun/outils.js';
import { appli, figure, schema, securite, grands, s, mot, fixe, piece, avantDeVoir } from '../moteurs/dessins.js';
import { F, src } from '../moteurs/faits.js';
import * as C from '../moteurs/calculs.js';
import { PANNEAUX_ROBOTS, GALERIE_CPU } from '../logique/telephone-cpu.js';

const MICRO = mot('microcontrôleur', 'Un tout petit ordinateur dans une seule puce. Il lit des capteurs, suit un programme et commande des moteurs ou des LED.');
const BROCHE = mot('broche', 'Une petite patte (ou un trou) de la carte où l\'on branche un fil : pour lire un capteur ou envoyer un signal.');
const FDM = mot('dépôt de fil fondu', 'La façon d\'imprimer de la plupart des imprimantes 3D : un fil de plastique fondu est posé couche par couche. En anglais : FDM ou FFF.');
const PLA = mot('PLA', 'Un plastique fabriqué à partir de plantes (comme le maïs), facile à imprimer. C\'est le plus courant pour débuter.');
const MODULE = mot('module', 'La « taille » des dents d\'un engrenage, en millimètres. Deux roues ne s\'engrènent que si elles ont le même module.');

function cartes(app) {
  app.vider(); app.titre('Trois petits cerveaux');
  app.corps.append(el('div', { class: 'figures-rob' },
    figure('microbit', `La carte micro:bit (version 2) : ${F.microbitCarte.v[0]} LED et deux boutons sur le devant.`),
    figure('arduino', 'Une carte Arduino Uno.'),
    figure('pico', 'Un Raspberry Pi Pico, vu de dessus et de dessous.')));
}

const TABLE = [
  ['', 'micro:bit', 'Arduino', 'Raspberry Pi Pico'],
  ['Né en', `${F.microbit.v[1]} (BBC)`, `${F.arduino.v} (Italie)`, `${F.pico.v[2]} (Raspberry Pi)`],
  ['Pensé pour', 'les enfants à l\'école', 'les étudiants et les bricoleurs', 'tout le monde, très bon marché'],
  ['Se programme', 'avec des blocs, en JavaScript ou en Python', 'en C / C++', 'sur l\'ordinateur, puis envoyé par USB'],
  ['Déjà dessus', `${F.microbitCarte.v[0]} LED, 2 boutons, capteurs de mouvement et boussole`, 'des broches pour brancher ce qu\'on veut', 'des broches pour brancher ce qu\'on veut'],
];
function comparer(app) {
  app.vider(); app.titre('Comparer, sans juger');
  const t = el('table', { class: 'table-rob comparer-rob' }, ...TABLE.map((l, i) => el('tr', {}, ...l.map((c, j) => el(i === 0 || j === 0 ? 'th' : 'td', {}, c)))));
  app.corps.append(el('div', { class: 'defile-rob' }, t), el('p', { class: 'etiquette' }, 'Les trois font très bien l\'affaire pour un premier robot. Le meilleur choix, c\'est souvent celui qu\'un adulte ou un club autour de toi connaît déjà.'));
}

/** Schéma : la carte ne branche pas le moteur directement, elle passe par un pilote de moteur */
function brancher(app) {
  app.vider(); app.titre('Carte → pilote → moteur');
  const W = 520, H = 220;
  const S = schema(s('svg', { class: 'dessin-rob', viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'la carte envoie un petit signal au pilote de moteur, qui envoie le gros courant des piles au moteur' }), W, H);
  const boite = (x, t, sous, cls) => s('g', {}, s('rect', { x, y: 70, width: 120, height: 70, rx: 10, class: cls }), s('text', { x: x + 60, y: 102, 'text-anchor': 'middle', class: 'etiq-rob', texte: t }), s('text', { x: x + 60, y: 120, 'text-anchor': 'middle', class: 'etiq-rob petit', texte: sous }));
  // le pilote envoie au moteur le courant des piles : il sort par un fil et revient par l'autre (une boucle)
  S.append(boite(20, 'la carte', '(le cerveau)', 'boite-carte'), piece(boite(200, 'pilote', '(un pont en H)', 'boite-pilote'), 'pilote', '320,95 320,115', true, true),
    s('path', { d: 'M140 105 H200', class: 'fil-rob fin-rob' }), s('text', { x: 170, y: 96, 'text-anchor': 'middle', class: 'etiq-rob petit', texte: 'signal' }),
    s('path', { d: 'M320 95 H408', class: 'fil-rob gros-rob courant' }), s('path', { d: 'M408 115 H320', class: 'fil-rob gros-rob courant' }),
    piece(s('circle', { cx: 440, cy: 105, r: 34, fill: '#fff', stroke: '#333', 'stroke-width': 2.5 }), 'moteur', '408,95 408,115', true), s('text', { x: 440, y: 111, 'text-anchor': 'middle', class: 'lettre-symbole', 'font-size': 18, 'font-weight': 800, texte: 'M' }),
    s('path', { d: 'M260 70 V30 H360', class: 'fil-rob gros-rob' }), s('text', { x: 366, y: 34, class: 'etiq-rob petit', texte: 'piles des moteurs' }));
  app.corps.append(S);
}

function engrenagesImprimer(app, livre) {
  app.vider(); app.titre('Calculer des engrenages à imprimer');
  const etat = { m: 1.5, a: 12, b: 36 };
  const sortie = el('div');
  const curseurs = {};
  const champ = (cle, t, min, max, pas) => { const v = el('b', {}, etat[cle]); const r = el('input', { type: 'range', min, max, step: pas, value: etat[cle], 'aria-label': t, oninput: (e) => { etat[cle] = +e.target.value; v.textContent = etat[cle]; maj(); } }); curseurs[cle] = { r, v }; return el('label', { class: 'curseur-rob' }, t, r, v); };
  function maj() {
    sortie.replaceChildren(grands([['diamètre roue A', `${fixe(C.diametrePrimitif(etat.m, etat.a), 1)} mm`], ['diamètre roue B', `${fixe(C.diametrePrimitif(etat.m, etat.b), 1)} mm`], ['entre les deux axes', `${fixe(C.entraxe(etat.m, etat.a, etat.b), 1)} mm`], ['rapport', `${nombre(etat.a / etat.b, 2)}`]]));
    livre.signaler('calcul', { ...etat });
  }
  app.corps.append(champ('m', 'Module (mm) :', 1, 3, 0.5), champ('a', 'Dents roue A :', 8, 48, 1), champ('b', 'Dents roue B :', 8, 48, 1), sortie,
    el('p', { class: 'etiquette' }, 'Le diamètre donné est le « diamètre primitif » : le cercle où les deux roues se touchent. Les dents dépassent un peu au-delà. Perce les trous des axes à la bonne distance, et laisse un tout petit jeu (quelques dixièmes de millimètre) pour que ça ne frotte pas.'));
  app.impr = { regler(e) { Object.assign(etat, e); for (const [k, c] of Object.entries(curseurs)) { c.r.value = etat[k]; c.v.textContent = etat[k]; } maj(); }, curseurs: () => Object.values(curseurs).map((c) => c.r) };
  maj();
}

const PROJETS = [
  ['💡', 'Une LED qui clignote', 'Le premier programme de tout le monde. Puis : plus vite quand on appuie sur un bouton.'],
  ['👋', 'Un servo qui dit coucou', 'Un servo, un bras en carton : il fait « coucou » quand on secoue la carte.'],
  ['🚗', 'Un robot à deux roues', 'Deux moteurs avec réducteur, un pilote de moteur, des piles. Il avance, recule, tourne.'],
  ['🦇', 'Un robot qui évite les murs', 'Un capteur à ultrasons, comme une chauve-souris : il tourne avant de toucher.'],
  ['〰️', 'Un suiveur de ligne', 'Deux capteurs de lumière sous le robot : il suit une ligne noire sur le sol.'],
  ['⚙️', 'Une boîte de vitesses imprimée', 'Des engrenages imprimés en 3D : tu mesures si ton robot va vraiment 3 fois moins vite.'],
];

export default {
  telephonePanneaux: PANNEAUX_ROBOTS, telephonePanneauxSiBesoin: true, telephoneGalerie: GALERIE_CPU, // sur téléphone : en panneaux là où l'appli ne tient pas sans eux (logique/telephone-cpu.js)
  titre: 'Pour aller plus loin',
  sousTitre: 'un petit cerveau, une imprimante 3D, et des idées de robots',
  monter(zone) { return appli(zone); },
  pages: [
    {
      chapitre: 'Un cerveau',
      titre: 'Un petit cerveau pour ton robot',
      texte: `<p>Tu sais faire tourner un moteur, allumer une LED, fabriquer un électroaimant. Pour qu'un robot décide <b>tout seul</b> quand allumer et quand éteindre, il lui faut un cerveau : un ${MICRO}.</p>
        <p>Trois cartes sont très connues pour débuter : la <b>micro:bit</b>, l'<b>Arduino</b> et le <b>Raspberry Pi Pico</b>. Elles se ressemblent : des ${BROCHE}s pour brancher des fils, une prise USB pour mettre ton programme dedans.</p>
        <p>La planche « Le cerveau du robot » du <a href="./#robots">rayon des robots</a> explique comment un robot sent, décide et agit.</p>`,
      entree: (app) => cartes(app),
    },
    {
      titre: 'Trois cartes, à égalité',
      texte: `<p><b>La micro:bit</b> a été annoncée par la BBC le ${F.microbit.v[0]} mars ${F.microbit.v[1]} ${src('microbit')}, pour que les enfants fabriquent des choses au lieu de seulement regarder des écrans ${src('microbitBut')}. On la programme avec des blocs ou en JavaScript ${src('microbitBlocs')}, ou en Python ${src('microbitPython')}. Elle a déjà ${F.microbitCarte.v[0]} LED, deux boutons et des capteurs ${src('microbitCarte')}.</p>
        <p><b>L'Arduino</b> est né en ${F.arduino.v} dans une école d'Italie ${src('arduino')}. Il sert souvent à fabriquer de petits robots ${src('arduinoRobots')} et se programme en C ou C++ ${src('arduinoC')}.</p>
        <p><b>Le Raspberry Pi Pico</b> est sorti en janvier ${F.pico.v[2]} ${src('pico')} : un microcontrôleur bon marché ${src('picoMicro')}. Attention, ce n'est pas un ordinateur comme les autres Raspberry Pi : il ne fait tourner qu'un programme ${src('picoPasLinux')}.</p>`,
      entree: (app) => comparer(app),
    },
    {
      chapitre: 'Brancher',
      titre: 'Ne branche pas le moteur sur la carte',
      texte: `<p>Les ${BROCHE}s d'une carte donnent un tout petit courant : assez pour une LED (avec sa résistance) ou pour le fil de commande d'un servo, <b>pas assez pour un moteur</b>. Un moteur branché directement pourrait abîmer la carte.</p>
        <p>On met donc entre les deux un <b>pilote de moteur</b> : c'est le pont en H du livre <a href="livre.html?l=robots/vitesse-sens">Plus vite, moins vite, à l'envers</a>. La carte lui envoie un petit signal (le sens et la MLI), et lui envoie le gros courant des piles au moteur.</p>
        ${securite('Des piles pour les moteurs, jamais la prise du mur. Une batterie au lithium seulement si elle est faite pour ça, avec son chargeur, et avec un adulte.')}`,
      entree: (app) => brancher(app),
    },
    {
      chapitre: 'Impression 3D',
      titre: 'Imprimer les pièces de ton robot',
      texte: `<p>Votre imprimante 3D (une Ender-3 S1) fonctionne par ${FDM} ${src('fdm')} : une buse chaude fait fondre un fil de plastique et le dépose couche après couche. Le ${PLA} est le plus simple pour commencer ${src('fdmPLA')}.</p>
        <p>Tu sais quoi ? L'imprimante est elle-même un robot : ses axes sont menés par des <b>moteurs pas à pas</b> ${src('pasImprimante3D')}, et même le fil de plastique est poussé par un pas à pas ${src('fdmPasAPas')}. Exactement ceux du livre <a href="livre.html?l=robots/actionneurs">Les muscles des robots</a>.</p>
        <p>Idées de pièces : un châssis de robot, des supports de moteurs, un bras pour un servo, des roues… et des <b>engrenages</b> !</p>
        ${securite('La buse et le plateau de l\'imprimante sont <b>très chauds</b> pendant et après l\'impression : on ne les touche pas. On ne met pas les doigts près des pièces qui bougent. L\'imprimante tourne avec un adulte dans la maison, dans une pièce aérée.')}`,
      entree: (app) => { app.vider(); app.titre('Une imprimante 3D… pleine de moteurs'); app.corps.append(el('div', { class: 'cartes-rob' }, ...[['🪜', 'Moteurs pas à pas', 'Un par axe (gauche-droite, avant-arrière, haut-bas) et un pour pousser le fil.'], ['🔥', 'Buse chauffante', 'Elle fait fondre le plastique. Très chaude !'], ['🧠', 'Une carte électronique', 'Le cerveau : il lit le fichier et commande les moteurs, pas à pas.']].map(([i, t, d]) => el('div', { class: 'carte-rob' }, el('div', { class: 'icone-rob' }, i), el('b', {}, t), el('p', {}, d))))); },
    },
    {
      titre: 'Des engrenages à imprimer',
      texte: `<p>Pour dessiner des engrenages, les ingénieurs utilisent le ${MODULE}, en millimètres ${src('module')}. Avec lui, le calcul est simple :</p>
        <p class="q-rob"><b>diamètre = module × nombre de dents</b><br><b>distance entre les axes = module × (dents A + dents B) ÷ 2</b></p>
        <p>Par exemple, module ${fixe(1.5, 1)} mm, roues de 12 et 36 dents : diamètres ${fixe(C.diametrePrimitif(1.5, 12), 0)} mm et ${fixe(C.diametrePrimitif(1.5, 36), 0)} mm, axes à ${fixe(C.entraxe(1.5, 12, 36), 0)} mm l'un de l'autre. Et le robot ira 3 fois moins vite, 3 fois plus fort (livre <a href="livre.html?l=robots/engrenages">Engrenages</a>).</p>
        <button class="montre" data-action="exemple">Montre-moi l'exemple</button>
        <p>À toi, avant de toucher les curseurs :</p>
        <div data-hypothese="entraxe"></div>
        <p class="etiquette">Beaucoup de logiciels de dessin 3D gratuits savent fabriquer une roue dentée si on leur donne le module et le nombre de dents.</p>`,
      entree: (app, livre) => {
        engrenagesImprimer(app, livre);
        avantDeVoir(livre, {
          id: 'entraxe', question: 'Module 2 mm, roues de 10 et de 30 dents : à quelle distance percer les deux axes ?',
          rappel: 'distance entre les axes = module × (dents A + dents B) ÷ 2',
          nombre: { min: 0, max: 100, pas: 1, depart: 60, unite: 'mm' }, tolerance: 1,
          pourquoi: [
            { v: 'formule', t: '2 × (10 + 30) ÷ 2', juste: true },
            { v: 'diametres', t: 'J\'ajoute les deux diamètres', retour: 'Les deux diamètres ensemble, c\'est deux fois trop : chaque axe est au centre de sa roue, à un demi-diamètre du point de contact.' },
          ],
          reponse: C.entraxe(2, 10, 30), reveler: () => app.impr.regler({ m: 2, a: 10, b: 30 }),
        }, { bloques: app.impr.curseurs() });
      },
      actions: { exemple: (app) => app.impr.regler({ m: 1.5, a: 12, b: 36 }) },
    },
    {
      chapitre: 'Projets',
      titre: 'Des idées de robots, du plus simple au plus fou',
      texte: `<p>Voici une échelle de projets. Chacun utilise ce que tu as appris dans le rayon. Commence en bas de l'échelle, et monte quand tu veux !</p>
        <p>Pour chaque projet, garde un <b>carnet</b> : ce que tu as essayé, ce qui a marché, ce qui n'a pas marché (voir <a href="livre.html?l=science/carnet">le carnet du scientifique</a>). Les ingénieurs font exactement pareil.</p>
        <p>Et n'oublie pas la règle numéro un : <a href="livre.html?l=robots/securite">la sécurité</a>, avec un adulte.</p>`,
      entree: (app) => { app.vider(); app.titre('L\'échelle des projets'); app.corps.append(el('div', { class: 'cartes-rob' }, ...PROJETS.map(([i, t, d], k) => el('div', { class: 'carte-rob' }, el('div', { class: 'icone-rob' }, i), el('b', {}, `${k + 1}. ${t}`), el('p', {}, d))))); },
    },
  ],
};
