// SPDX-License-Identifier: LGPL-3.0-or-later
// « Le même si dans chaque atelier » : les blocs des ateliers, dessinés en HTML (pas avec Blockly : les ateliers
// ont des blocs qui portent le même nom, « si » par exemple, et ne peuvent pas vivre dans la même page).
// Données + dessin en texte HTML. tests/robots-programmer-blocs-check.mjs vérifie que chaque texte et chaque
// couleur se retrouvent bien dans les fichiers de l'atelier (champ « sources »).
//
// Un bloc : { c: couleur, t: 'si [devant] [il y a un passage]', dans: [blocs] (bloc en C), sinon: [blocs], sinonMot }
//   les [crochets] sont les menus ▾ ; « dans » vide = un creux vide.
import { echapper } from '../../../commun/outils.js';
import { COULEURS as LABY } from '../../labyrinthes/blocs/definitions.js';
import { COULEURS_SOURIS as SOURIS } from '../../labyrinthes/blocs/definitions-souris.js';
import { COULEURS as ROBOT } from '../cerveau/blocs.js';
import { COULEURS as CPU } from '../logique/blocs-processeur.js';
import { COULEURS as BAC } from './blocs.js';

// Les couleurs de deux ateliers ne sont pas exportées par leurs fichiers : recopiées ici, et vérifiées par le test.
export const DES = { programme: '#5e3a1f', calculs: '#2f6db5', conditions: '#d07a00', relances: '#2e8b57' };
export const MACHINES = { machine: '#5e3a1f', toutes: '#d07a00', ligne: '#2f6db5' };

export const ATELIERS = {
  bac: { nom: '📜 Ce livre', lien: null, sources: ['rayons/robots/blocs/blocs.js'] },
  laby: { nom: '🧩 L\'atelier à blocs des labyrinthes', lien: 'labyrinthes/atelier-blocs', sources: ['rayons/labyrinthes/blocs/definitions.js'] },
  souris: { nom: '🐭 La souris qui cherche le fromage', lien: 'labyrinthes/atelier-blocs&mode=sortir', sources: ['rayons/labyrinthes/blocs/definitions-souris.js', 'rayons/labyrinthes/blocs/definitions.js'] },
  des: { nom: '🎲 L\'atelier à blocs des dés', lien: 'probabilites/atelier-blocs', sources: ['rayons/probabilites/moteur/atelier-blockly.js', 'rayons/probabilites/moteur/programme-des.js'] },
  robot: { nom: '🤖 L\'atelier du robot', lien: 'robots/atelier-robot', sources: ['rayons/robots/cerveau/blocs.js'] },
  processeur: { nom: '🧩 Programmer mon processeur', lien: 'robots/programmer-processeur', sources: ['rayons/robots/logique/blocs-processeur.js', 'rayons/robots/logique/assembleur.js'] },
  machines: { nom: '🧪 L\'atelier des machines mystères', lien: 'science/atelier-machines', sources: ['rayons/science/methode/blocs-machines.js', 'rayons/science/methode/briques.js'] },
};

/** Les notions (onglets), et pour chacune, le bloc de chaque atelier (ou rien) avec une phrase */
export const NOTIONS = [
  {
    id: 'debut', titre: '🏁 Le début',
    phrase: 'Chaque programme a un bloc de départ : c\'est là que tout commence, puis on lit de haut en bas.',
    blocs: {
      bac: { b: [{ c: BAC.controle, t: '🏁 Quand je lance le programme', chapeau: true }] },
      laby: { b: [{ c: LABY.controle, t: '🏁 Quand je lance le programme', chapeau: true }] },
      souris: { b: [{ c: LABY.controle, t: '🏁 Quand je lance le programme', chapeau: true }], note: 'Le même bloc que pour fabriquer les labyrinthes.' },
      des: { b: [{ c: DES.programme, t: '🎲 On lance', dans: [], sinonMot: '🔁 Relances', sinon: [], fin: '🏁 Résultat' }], note: 'Un programme en trois parties, toujours dans cet ordre : les dés, les relances, le résultat.' },
      robot: { b: [{ c: ROBOT.controle, t: '🏁 Quand je lance le programme', chapeau: true }] },
      processeur: { b: [{ c: CPU.debut, t: '🏁 mon programme', chapeau: true }], note: 'Chaque bloc accroché dessous devient un octet de la mémoire.' },
      machines: { b: [{ c: MACHINES.machine, t: '🤖 La machine dit OUI quand tout ceci est vrai :', dans: [] }], note: 'Pas d\'ordres ici : la machine ne bouge pas, elle répond OUI ou NON.' },
    },
  },
  {
    id: 'repeter', titre: '🔁 Répéter',
    phrase: 'Un bloc en forme de C refait ce qu\'il contient plusieurs fois.',
    blocs: {
      bac: { b: [{ c: BAC.controle, t: 'répéter [4] fois', dans: [{ c: BAC.bouger, t: '🤖 avancer d\'une case' }] }] },
      laby: { b: [{ c: LABY.controle, t: 'répéter [10] fois', dans: [{ c: LABY.pion, t: 'avancer 🔨 vers [un voisin non visité 🎲]' }] }] },
      souris: { b: [{ c: LABY.controle, t: 'répéter [4] fois', dans: [{ c: SOURIS.souris, t: '🐭 avancer d\'une case' }] }] },
      des: { b: [{ c: DES.relances, t: 'je relance chaque dé qui fait [au moins] [1]', fin2: '[1] fois au plus' }], note: 'Pas de bloc « répéter » : une relance se refait au plus ce nombre de fois.' },
      robot: { b: [{ c: ROBOT.controle, t: 'répéter [4] fois', dans: [{ c: ROBOT.moteurs, t: '⬆️ avancer [moyennement vite]' }] }, { c: ROBOT.controle, t: 'répéter pour toujours', dans: [] }] },
      processeur: { b: [{ c: CPU.etiquette, t: '📍 étiquette [boucle]' }, { c: CPU.souris, t: '🐭 avancer d\'une case' }, { c: CPU.sauts, t: '↪️ aller à [boucle]' }], note: 'Pas de bloc en C : on revient en arrière avec un saut vers une étiquette. C\'est ainsi que le processeur fait toutes ses boucles.' },
      machines: { note: 'Pas de boucle : une machine mystère ne fait rien plusieurs fois.' },
    },
  },
  {
    id: 'si', titre: '❓ Si',
    phrase: 'Le bloc « si » : l\'intérieur n\'est fait que si c\'est vrai. Les deux menus : de quoi on parle, puis ce qu\'on en dit.',
    blocs: {
      bac: { b: [{ c: BAC.controle, t: 'si [ici] [il y a une étoile ⭐]', dans: [{ c: BAC.etoile, t: '⭐ ramasser l\'étoile' }] }] },
      laby: { b: [{ c: LABY.controle, t: 'si [la case courante] [est visitée]', dans: [], sinon: [] }] },
      souris: { b: [{ c: LABY.controle, t: 'si [devant] [il y a un passage]', dans: [{ c: SOURIS.souris, t: '🐭 avancer d\'une case' }], sinon: [{ c: SOURIS.souris, t: 'tourner [à droite ↻]' }] }] },
      des: { b: [{ c: DES.conditions, t: 'si [ce que j\'ai] [=] [10]', avant: 'alors', dans: [], sinon: [] }], note: 'Une autre couleur (orange), mais le même si : la question, puis « alors » et « sinon ».' },
      robot: { b: [{ c: ROBOT.controle, t: 'si [le pare-chocs] [est touché]', dans: [{ c: ROBOT.moteurs, t: '⏹️ arrêter les moteurs' }] }] },
      processeur: { b: [{ c: CPU.sauts, t: '❓ si zéro, aller à [fin]' }], note: 'Dans le processeur, un si est un saut : si la boîte ACC vaut 0, on saute à l\'étiquette ; sinon, on continue juste en dessous.' },
      machines: { b: [{ c: MACHINES.toutes, t: 'TOUTES ces conditions (ET)', dans: [{ c: MACHINES.ligne, t: '[le 1er nombre] [✔]', fin2: '[est plus grand que] [10]' }] }], note: 'Toute la machine est un grand si : si les conditions sont vraies, elle dit OUI ; sinon, NON.' },
    },
  },
  {
    id: 'tantQue', titre: '⏳ Tant que',
    phrase: '« tant que » regarde la condition, fait l\'intérieur, puis regarde encore… et s\'arrête dès que c\'est faux.',
    blocs: {
      bac: { b: [{ c: BAC.controle, t: 'tant que [devant] [il y a un passage]', dans: [{ c: BAC.bouger, t: '🤖 avancer d\'une case' }] }] },
      laby: { b: [{ c: LABY.controle, t: 'tant que [la pile] [n\'est pas vide]', dans: [{ c: LABY.memoire, t: 'enlever le haut de la pile' }] }] },
      souris: { b: [{ c: LABY.controle, t: 'tant que [je] [ne suis pas sur le fromage 🧀]', dans: [{ c: SOURIS.souris, t: '🐭 avancer d\'une case' }] }] },
      des: { note: 'Pas de « tant que » : un lancer de dés finit toujours.' },
      robot: { b: [{ c: ROBOT.controle, t: 'tant que [l\'ultrason] [mesure plus de 20 cm]', dans: [{ c: ROBOT.moteurs, t: '⬆️ avancer [lentement]' }] }] },
      processeur: { b: [{ c: CPU.etiquette, t: '📍 étiquette [boucle]' }, { c: CPU.capteur, t: '🧀 suis-je sur le fromage ? → ACC' }, { c: CPU.sauts, t: '❓ si zéro, aller à [fin]' }, { c: CPU.souris, t: '🐭 avancer d\'une case' }, { c: CPU.sauts, t: '↪️ aller à [boucle]' }, { c: CPU.etiquette, t: '📍 étiquette [fin]' }], note: 'Un « tant que » fait à la main : regarder, sauter dehors si c\'est fini, sinon faire l\'intérieur et revenir en haut.' },
      machines: { note: 'Pas de « tant que » non plus.' },
    },
  },
  {
    id: 'boite', titre: '📦 La boîte',
    phrase: 'Une boîte (les informaticiens disent une variable) garde un nombre. On peut le changer, et le regarder dans un si.',
    blocs: {
      bac: { b: [{ c: BAC.boite, t: 'ajouter [+1] à la boîte 📦' }, { c: BAC.controle, t: 'si [la boîte 📦] [vaut 0]', dans: [] }] },
      laby: { b: [{ c: LABY.memoire, t: 'poser la case courante sur la pile' }], note: 'Pas de boîte à nombre, mais deux boîtes à cases : la pile et la liste.' },
      souris: { b: [{ c: SOURIS.compteur, t: 'ajouter [+1] au compteur de virages' }, { c: LABY.controle, t: 'si [le compteur de virages] [vaut 0]', dans: [] }], note: 'Le compteur de virages est une boîte : +1 à droite, −1 à gauche.' },
      des: { b: [{ c: DES.calculs, t: '[je prends] [la somme des dés]' }, { c: DES.calculs, t: '[j\'ajoute] [le nombre] [1]' }], note: '« Ce que j\'ai » est la boîte des dés : chaque ligne la change, et à la fin c\'est le résultat.' },
      robot: { note: 'Pas de boîte : ce sont ses capteurs qui disent au robot ce qu\'il doit savoir.' },
      processeur: { b: [{ c: CPU.memoire, t: '📥 charger la case [14]' }, { c: CPU.calcul, t: '➕ ajouter la case [15]' }, { c: CPU.memoire, t: '📤 ranger dans la case [13]' }], note: 'Les 16 cases de la mémoire sont 16 boîtes, et ACC est la boîte où l\'on calcule.' },
      machines: { note: 'Pas de boîte.' },
    },
  },
];
export const notion = (id) => NOTIONS.find((n) => n.id === id) || NOTIONS[0];

/** Les textes d'un bloc (pour le test) : morceaux de texte et menus */
export function morceaux(t) {
  const menus = [...t.matchAll(/\[([^\]]+)\]/g)].map((m) => m[1]);
  const textes = t.split(/\[[^\]]+\]/).map((s) => s.trim()).filter(Boolean);
  return { menus, textes };
}
/** Tous les blocs (récursivement) d'une liste */
export function tousLesBlocs(l = []) {
  return l.flatMap((x) => [x, ...tousLesBlocs(x.dans), ...tousLesBlocs(x.sinon)]);
}

// ---------- Le dessin (texte HTML) ----------
const ligneHTML = (t) => echapper(t).replace(/\[([^\]]+)\]/g, '<span class="pb-menu">$1 ▾</span>');
function blocHTML(x) {
  const enC = Array.isArray(x.dans);
  const pile = (l) => `<div class="pb-creux">${(l || []).map(blocHTML).join('') || '<span class="pb-vide"></span>'}</div>`;
  let h = `<div class="pb-bloc${enC ? ' pb-c' : ''}${x.chapeau ? ' pb-chapeau' : ''}" style="--c:${x.c}">`;
  h += `<div class="pb-ligne">${ligneHTML(x.t)}</div>`;
  if (x.fin2) h += `<div class="pb-ligne">${ligneHTML(x.fin2)}</div>`;
  if (enC) {
    if (x.avant) h += `<div class="pb-ligne">${echapper(x.avant)}</div>`;
    h += pile(x.dans);
    if (x.sinon) h += `<div class="pb-ligne">${echapper(x.sinonMot || 'sinon')}</div>${pile(x.sinon)}`;
    if (x.fin) h += `<div class="pb-ligne">${echapper(x.fin)}</div>${pile([])}`;
    h += '<div class="pb-pied"></div>';
  }
  return `${h}</div>`;
}
/** Une pile de blocs en HTML */
export const pileHTML = (l) => `<div class="pb-pile">${l.map(blocHTML).join('')}</div>`;
