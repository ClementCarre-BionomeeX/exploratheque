// SPDX-License-Identifier: LGPL-3.0-or-later
// « Les genres et les grandes intrigues » : les ingrédients des genres (merveilleux, fantastique, fantasy,
// science-fiction, enquête, aventure, comédie), la différence merveilleux / fantastique, le mélangeur de genres,
// et les 7 grandes intrigues de Christopher Booker (une classification parmi d'autres).
import { el } from '../../../commun/outils.js';
import { avecLisMoi, rangeeChoix } from '../histoire/commun.js';
import { sourceHTML, OUTILS } from '../mythes/faits.js';
import { panneauCartes, quiz } from '../mythes/commun.js';

const ingr = (liste) => `<ul class="my-ingredients">${liste.map((i) => `<li>${i}</li>`).join('')}</ul>`;
export const GENRES = [
  { id: 'merveilleux', court: 'Merveilleux', icone: '🧚', nom: 'Merveilleux, conte de fées', heros: 'une princesse qui parle aux oiseaux', ingredient: 'une fée qui exauce trois vœux',
    html: `<h3>🧚 Le merveilleux</h3><p>La magie existe, et personne ne s'en étonne : les arbres parlent, les fées exaucent des vœux.</p>${ingr(['🪄 magie acceptée par tous', '🏰 royaumes, forêts enchantées', '🐸 animaux qui parlent', '✨ objets magiques'])}` },
  { id: 'fantastique', court: 'Fantastique', icone: '👻', nom: 'Fantastique', heros: 'un garçon qui emménage dans une vieille maison', ingredient: 'un tableau dont les yeux semblent bouger',
    html: `<h3>👻 Le fantastique</h3><p>Dans notre monde normal, quelque chose d'<b>étrange</b> arrive… et on <b>hésite</b> : est-ce vraiment surnaturel, ou y a-t-il une explication ?</p>${ingr(['🏠 le monde de tous les jours', '❓ un événement inexplicable', '🤔 le doute jusqu\'au bout', '😮 de la surprise, un frisson'])}` },
  { id: 'fantasy', court: 'Fantasy', icone: '🐉', nom: 'Fantasy', heros: 'une apprentie magicienne', ingredient: 'une carte d\'un monde inventé avec ses dragons',
    html: `<h3>🐉 La fantasy</h3><p>Un <b>monde imaginaire</b> complet, avec ses règles, ses peuples, sa magie, souvent une grande quête.</p>${ingr(['🗺️ un monde inventé, avec sa carte', '🔮 une magie qui a des règles', '🧝 des peuples imaginaires', '⚔️ une grande quête'])}` },
  { id: 'sf', court: 'Science-fiction', icone: '🚀', nom: 'Science-fiction', heros: 'une pilote de vaisseau spatial', ingredient: 'un robot qui veut devenir humain',
    html: `<h3>🚀 La science-fiction</h3><p>Des histoires qui imaginent des <b>progrès scientifiques et techniques</b>, souvent dans le futur : robots, voyages dans l'espace, machines à remonter le temps.</p>${ingr(['🤖 robots, inventions', '🪐 espace, autres planètes', '⏳ futur (ou voyage dans le temps)', '🔬 « et si la science permettait… ? »'])}` },
  { id: 'enquete', court: 'Enquête', icone: '🔍', nom: 'Enquête, policier', heros: 'un détective à loupe', ingredient: 'un gâteau disparu et trois suspects',
    html: `<h3>🔍 L'enquête (le policier)</h3><p>Une énigme à résoudre : on cherche des <b>indices</b> et des <b>preuves</b>, avec méthode, jusqu'à trouver qui a fait le coup.</p>${ingr(['❓ une énigme', '🔎 des indices, des preuves', '🕵️ un enquêteur ou une enquêtrice', '🤫 des suspects et une révélation'])}` },
  { id: 'aventure', court: 'Aventure', icone: '🧭', nom: 'Aventure', heros: 'deux amis explorateurs', ingredient: 'une île au trésor',
    html: `<h3>🧭 L'aventure</h3><p>Des voyages, des dangers, de l'action : le héros part loin de chez lui et doit se débrouiller.</p>${ingr(['🗺️ un voyage', '🌋 des dangers', '💎 un trésor ou un but', '🏃 de l\'action'])}` },
  { id: 'comedie', court: 'Comédie', icone: '😂', nom: 'Comédie', heros: 'un chevalier qui a peur des poules', ingredient: 'un énorme malentendu',
    html: `<h3>😂 La comédie</h3><p>On rit, les ennuis s'accumulent, et tout finit bien. Mais c'est plus que de l'humour : souvent, des malentendus se dénouent à la fin.</p>${ingr(['🙃 des malentendus', '😆 des situations drôles', '🎉 une fin heureuse'])}` },
];

export const INTRIGUES = [
  { id: 'monstre', icone: '🐲', nom: 'Vaincre le monstre', html: '<h3>🐲 Vaincre le monstre</h3><p>Le héros part affronter une force qui menace son pays. <i>Exemple : Thésée et le Minotaure.</i></p>' },
  { id: 'richesse', icone: '👑', nom: 'De rien à tout', html: '<h3>👑 De rien à tout</h3><p>Un héros pauvre gagne beaucoup, perd tout, puis le regagne en grandissant. <i>Exemples : Cendrillon, Aladdin.</i></p>' },
  { id: 'quete', icone: '🗝️', nom: 'La quête', html: '<h3>🗝️ La quête</h3><p>Le héros et ses compagnons partent chercher un objet important ou atteindre un lieu.</p>' },
  { id: 'voyage', icone: '🧳', nom: 'Voyage et retour', html: '<h3>🧳 Voyage et retour</h3><p>Le héros va dans un pays étrange, y apprend quelque chose, et rentre plus riche d\'expérience. <i>Exemples : l\'Odyssée, Alice au pays des merveilles.</i></p>' },
  { id: 'comedie', icone: '🎭', nom: 'La comédie', html: '<h3>🎭 La comédie</h3><p>Des ennuis, des malentendus… et une fin heureuse. Pour Booker, la comédie est plus que de l\'humour.</p>' },
  { id: 'tragedie', icone: '🥀', nom: 'La tragédie', html: '<h3>🥀 La tragédie</h3><p>Le héros a un grand défaut, ou fait une grosse erreur, qui finit par le perdre.</p>' },
  { id: 'renaissance', icone: '🌱', nom: 'La renaissance', html: '<h3>🌱 La renaissance</h3><p>Un événement oblige le héros à changer, et souvent à devenir meilleur.</p>' },
];

export const SCENES = {
  merveilleux: 'Le chat de Lila se mit à parler. « Bonjour, dit-il. Je suis le roi des chats, et j\'ai besoin de toi. » Lila hocha la tête : dans ce royaume, les chats parlaient souvent. Elle prit son manteau et le suivit.',
  fantastique: 'Ce soir-là, Lila crut entendre son chat dire « bonjour ». Elle se frotta les yeux. Le chat la regardait, immobile. Avait-elle rêvé ? Était-ce la radio des voisins ? Toute la nuit, elle guetta le moindre miaulement…',
};

/** Mélange deux genres (indices) → une idée d'histoire */
export function melanger(a, b) {
  const g1 = GENRES[a], g2 = GENRES[b];
  const de = /^(un|une) /.test(g1.heros) ? `d'${g1.heros}` : `de ${g1.heros}`;
  return `${g1.icone} + ${g2.icone} ${g1.court} + ${g2.court} : l'histoire ${de}, avec ${g2.ingredient}.`;
}

function monter(zone, livre) {
  const app = {};
  const scene = el('div', { class: 'hs-scene' });
  zone.append(scene);
  app.genres = (id = 'merveilleux') => { const p = panneauCartes(GENRES, { colonnes: 140, surChoix: (c) => livre.signaler('genre', c.id) }); scene.replaceChildren(p.racine); p.choisir(id); };
  app.scenes = () => {
    const texte = el('p', { class: 'hs-phrase grande hs-pdv-texte' });
    const choix = rangeeChoix([['merveilleux', '🧚 Version merveilleuse'], ['fantastique', '👻 Version fantastique']], 'merveilleux', (v) => { texte.textContent = SCENES[v]; livre.signaler('scene', v); });
    texte.textContent = SCENES.merveilleux;
    scene.replaceChildren(el('div', { class: 'my-panneau' }, el('p', { class: 'hs-question' }, 'Le même événement : le chat de Lila parle.'), choix, texte));
  };
  app.melangeur = () => {
    const sortie = el('div', { class: 'hs-phrase grande my-melange' }, 'Appuie sur le bouton pour mélanger deux genres.');
    app.melanger = (i = Math.floor(Math.random() * GENRES.length), j = null) => {
      if (j === null) { j = Math.floor(Math.random() * (GENRES.length - 1)); if (j >= i) j++; }
      sortie.textContent = melanger(i, j);
      livre.signaler('melange', [i, j]); livre.reussir('melange');
      return sortie.textContent;
    };
    scene.replaceChildren(el('div', { class: 'my-panneau' }, el('button', { type: 'button', class: 'principal grand', 'data-role': 'melanger', onclick: () => app.melanger() }, '🌀 Mélanger deux genres'), sortie,
      el('a', { class: 'bouton', href: 'livre.html?l=creer/histoire-libre#p5' }, '📝 En faire un plan d\'histoire')));
  };
  app.intrigues = (id = 'monstre') => { const p = panneauCartes(INTRIGUES, { colonnes: 140 }); scene.replaceChildren(p.racine); p.choisir(id); };
  app.quiz = () => scene.replaceChildren(quiz([
    { q: 'Thésée entre dans le labyrinthe pour affronter le Minotaure.', bonne: 'monstre', explication: 'Booker cite Thésée comme exemple de « vaincre le monstre ».' },
    { q: 'Cendrillon, servante maltraitée, devient princesse.', bonne: 'richesse', explication: 'Booker cite Cendrillon comme exemple de « de rien à tout ».' },
    { q: 'Ulysse met dix ans à rentrer chez lui, à travers des pays étranges.', bonne: 'voyage', explication: 'Booker range l\'Odyssée dans « voyage et retour ».' },
    { q: 'Plume part voir la mer, affronte la tempête, et rentre sans plus avoir peur de l\'eau.', bonne: ['voyage', 'quete', 'renaissance'], explication: 'Voyage et retour, quête… et même un peu renaissance : une histoire peut entrer dans plusieurs cases !' },
  ], INTRIGUES.map((x) => [x.id, `${x.icone} ${x.nom}`]), { livre, id: 'intrigue', rappel: 'Chaque grande intrigue a son moteur : une menace à vaincre, une pauvreté qui devient richesse, une quête, un voyage et un retour, un malentendu qui fait rire, une chute, une renaissance.', surFin: (b) => { if (b >= 3) livre.reussir('intrigues'); } }));
  return app;
}

export default avecLisMoi({
  titre: 'Les genres et les grandes intrigues',
  sousTitre: 'ingrédients, mélanges, sept intrigues',
  monter,
  pages: [
    { chapitre: 'Les genres', titre: 'Les genres : des recettes',
      texte: `<p>Un <b>genre</b>, c'est une famille d'histoires qui utilisent les mêmes <b>ingrédients</b>. Dans une enquête, il y a des indices ; dans la science-fiction, des inventions ; dans la fantasy, un monde imaginaire.</p>
        <p>Touche les cartes pour voir les ingrédients de chaque genre.</p>
        ${sourceHTML('sf', 'fantasy', 'policier', 'bookerComedie')}`,
      entree(app) { app.genres(); } },
    { chapitre: 'Les genres', titre: 'Merveilleux ou fantastique ?',
      texte: `<p>Deux genres avec du surnaturel, mais très différents !</p>
        <ul><li>Dans le <b>merveilleux</b>, la magie est acceptée : un chat qui parle, c'est normal.</li><li>Dans le <b>fantastique</b>, l'étrange arrive dans notre monde, et on <b>hésite</b> : est-ce réel ?</li></ul>
        <p>C'est le théoricien Tzvetan Todorov qui a mis l'accent sur cette hésitation. Compare les deux versions à droite.</p>
        ${sourceHTML('merveilleuxAccepte', 'merveilleuxArbres', 'fantastiqueDef', 'todorov')}`,
      entree(app) { app.scenes(); } },
    { chapitre: 'Les genres', titre: 'Mélange les genres !',
      texte: `<p>Beaucoup d'histoires <b>mélangent</b> les genres : une enquête dans l'espace, une comédie avec des dragons…</p>
        <p>Appuie sur le bouton pour tirer deux genres au hasard, et imagine l'histoire qui va avec.</p>${OUTILS}`,
      entree(app) { app.melangeur(); } },
    { chapitre: 'Les intrigues', titre: 'Les 7 grandes intrigues',
      texte: `<p>En 2004, l'écrivain anglais <b>Christopher Booker</b> a publié un livre (après y avoir travaillé 34 ans !) où il range presque toutes les histoires en <b>7 grandes intrigues</b>.</p>
        <p>C'est <b>une classification parmi d'autres</b> : Tobias en propose 20, Georges Polti 36 « situations dramatiques ». Aucune n'est « la vraie » !</p>
        ${sourceHTML('booker', 'booker34', 'bookerMonstre', 'bookerRichesse', 'bookerQuete', 'bookerVoyage', 'bookerComedie', 'bookerTragedie', 'bookerRenaissance', 'bookerAutres', 'bookerPolti')}`,
      entree(app) { app.intrigues(); } },
    { chapitre: 'Les intrigues', titre: 'Quelle intrigue ?',
      texte: `<p>Range chaque histoire dans une grande intrigue.</p>
        <p>Les exemples de Thésée, Cendrillon et l'Odyssée viennent du livre de Booker. Pour Plume, à toi de voir… il y a plusieurs réponses !</p>
        ${OUTILS}${sourceHTML('bookerExemples', 'bookerCendrillon', 'bookerOdyssee')}`,
      entree(app) { app.quiz(); } },
  ],
});
