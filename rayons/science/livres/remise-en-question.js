// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « Les savants qui avaient tort » : sept enquêtes historiques. Pour chacune, l'enfant reçoit les indices
// qu'avaient les savants, parie, puis voit ce qui s'est passé (une petite expérience à faire) et dit
// « qu'est-ce qui a fait changer d'avis ? ». Tous les faits viennent de rayons/science/histoire/donnees/faits.json.
import { el, nombre, melanger, hasardGraine } from '../../../commun/outils.js';
import { poserAxe, titreAxe, aideLecture, phraseLecture } from '../../graphiques/lecture.js';
import { v, n, an, src, photoHTML, appliSimple, svg, trier, frise, question } from '../histoire/histoire.js';
import { hypothese, noterHypothese, historique } from '../../../commun/hypothese.js';

const mot = (m, d) => `<span class="mot" data-def="${d.replace(/"/g, '&quot;')}">${m}</span>`;

// ---------------------------------------------------------------------------------------------
//  Ce qui fait changer d'avis les savants (la même question finit chaque enquête)
// ---------------------------------------------------------------------------------------------
export const RAISONS = [
  { id: 'preuve', t: '🔎 De nouvelles preuves', d: 'On a vu ou trouvé quelque chose de nouveau.' },
  { id: 'experience', t: '🧪 Une expérience bien pensée', d: 'On a fabriqué une situation qui donne un résultat différent selon que l\'idée est vraie ou fausse.' },
  { id: 'mesure', t: '📏 De meilleures mesures', d: 'On a mesuré plus précisément qu\'avant, et un petit écart a tout changé.' },
  { id: 'calcul', t: '🧮 Un calcul qui prédit', d: 'Un calcul a annoncé quelque chose qu\'on n\'avait pas encore vu… et on l\'a trouvé.' },
  { id: 'definition', t: '📖 Une nouvelle définition', d: 'Rien n\'a changé dans le ciel ou dans le labo : on a changé le sens d\'un mot.' },
];

// ---------------------------------------------------------------------------------------------
//  Les sept enquêtes
// ---------------------------------------------------------------------------------------------
export const HISTOIRES = [
  {
    id: 'meteorites', icone: '☄️', titre: 'Des pierres tombées du ciel ?', portrait: 'biot', qui: 'Jean-Baptiste Biot',
    annee: v('aigleDate'), resume: 'Biot montre que des pierres tombent vraiment du ciel',
    question: 'Des pierres peuvent-elles vraiment tomber du ciel ?',
    indices: [
      ['Les savants de l\'Académie', 'Pour la plupart des savants, les histoires de pierres tombées du ciel sont des superstitions.', 'superstition'],
      ['Ce que disent les gens', 'Quand des gens racontent qu\'ils ont vu tomber des pierres, on ne les croit pas beaucoup.', 'temoinsDoutes'],
      ['La vieille idée d\'Aristote', 'Depuis l\'Antiquité, on pense que les « météores » naissent dans les nuages, au-dessus de la Terre.', 'aristote'],
      ['Une autre idée', 'Beaucoup pensent que ces pierres viennent des volcans.', 'volcan'],
      ['Un livre étrange', `En ${an('chladniLivre')}, un physicien allemand, Ernst Chladni, écrit que ces pierres viennent de l'espace. On se moque de lui.`, 'chladniMoque'],
      [`Un jour d'avril ${an('aigleDate')}`, `Plus de ${n('aigleFragments')} morceaux de pierre tombent sur la ville de L'Aigle, en Normandie.`, 'aigleFragments'],
    ],
    paris: [
      { id: 'nuage', t: '☁️ Elles se forment dans les nuages' },
      { id: 'volcan', t: '🌋 Un volcan les a lancées' },
      { id: 'espace', t: '🌌 Elles viennent de l\'espace' },
      { id: 'invente', t: '🙈 Personne n\'a rien vu, c\'est inventé' },
    ],
    vrai: 'espace',
    raisons: { preuve: 'Oui ! Biot est allé sur place et a rapporté deux sortes de preuves : les pierres elles-mêmes, et les témoins.', experience: 'Pas vraiment : on ne peut pas faire tomber une pierre de l\'espace exprès. Biot a enquêté sur place.', mesure: 'Pas ici : Biot n\'a pas mesuré plus précisément, il a rassemblé des preuves sur place.', calcul: 'Non, personne n\'a calculé l\'arrivée de ces pierres.', definition: 'Non : le mot « pierre » n\'a pas changé ! C\'est ce qu\'on savait qui a changé.' },
    justes: ['preuve'],
    frise: [[v('chladniLivre'), 'Chladni : « elles viennent de l\'espace »'], [v('woldCottage'), 'une pierre tombe en Angleterre, devant des témoins'], [v('aigleDate'), 'L\'Aigle : l\'enquête de Biot']],
  },
  {
    id: 'continents', icone: '🧩', titre: 'Les continents qui bougent', portrait: 'wegener', qui: 'Alfred Wegener',
    annee: v('vine1963'), resume: 'les rayures du fond de l\'océan montrent que les continents s\'écartent',
    question: 'Les continents peuvent-ils bouger ?',
    indices: [
      ['Un puzzle géant', 'Sur une carte, l\'Amérique du Sud et l\'Afrique semblent s\'emboîter comme deux pièces de puzzle.', 'puzzle'],
      ['Pas le premier à le voir', `Un géographe, Abraham Ortelius, l'avait déjà remarqué en ${an('ortelius')}.`, 'ortelius'],
      ['Des fossiles jumeaux', 'On trouve les fossiles du même petit reptile d\'eau douce, le mésosaure, au Brésil et en Afrique du Sud. Il ne pouvait pas traverser l\'océan.', 'mesosaurus'],
      ['Mais quelle force ?', 'Personne ne voit quelle force pourrait pousser des continents entiers.', 'pasDeForce'],
      ['Une vitesse bizarre', `Wegener pense que les continents s'écartent de ${n('vitesseWegener')} cm par an. Les géologues trouvent ça bien trop rapide.`, 'vitesseWegener'],
      ['Qui parle ?', 'Wegener étudie le temps qu\'il fait (la météo), il n\'est pas géologue : on le prend moins au sérieux.', 'pasGeologue'],
    ],
    paris: [
      { id: 'bougent', t: '🧩 Oui, ils ont bougé : autrefois ils étaient collés' },
      { id: 'hasard', t: '🎲 Non, la ressemblance des côtes est un hasard' },
      { id: 'pont', t: '🌉 Non, un pont de terre reliait les continents' },
    ],
    vrai: 'bougent',
    raisons: { preuve: 'Oui : on a découvert quelque chose de nouveau au fond des océans, les rayures magnétiques.', mesure: 'Oui aussi : ces rayures, on les a vues en mesurant le magnétisme des roches du fond de la mer, avec des appareils que Wegener n\'avait pas.', experience: 'Pas vraiment : on ne peut pas faire bouger un continent en laboratoire. On a observé le fond des océans.', calcul: 'Non, ce n\'est pas un calcul qui a convaincu.', definition: 'Non : le mot « continent » n\'a pas changé.' },
    justes: ['preuve', 'mesure'],
    frise: [[v('ortelius'), 'Ortelius remarque le puzzle'], [v('wegener1912'), 'Wegener présente son idée'], [v('wegener1915'), 'son livre'], [v('vine1963'), 'les rayures du fond de l\'océan sont expliquées']],
  },
  {
    id: 'pluton', icone: '🪐', titre: 'Pluton n\'est plus une planète', portrait: 'pluton', qui: 'les astronomes',
    annee: v('uai2006'), resume: 'les astronomes votent une définition du mot « planète »',
    question: 'Pluton est-elle une planète ?',
    indices: [
      ['La découverte', `Pluton est découverte en ${an('pluton1930')}. On l'appelle tout de suite la ${n('neuvieme')}e planète.`, 'pluton1930'],
      ['Plus petite que prévu', `En ${an('charon1978')}, on découvre sa lune Charon. Grâce à elle, on peut peser Pluton : elle est bien plus légère que prévu.`, 'charon1978'],
      ['Ça s\'est déjà vu', `En ${an('ceres1801')}, Cérès avait aussi été appelée « planète », avant qu'on trouve plein d'autres petits corps près d'elle.`, 'ceres1801'],
      ['Une rivale', `En ${an('eris2005')}, on découvre Éris, plus lourde que Pluton.`, 'eris2005'],
      ['Une dixième planète ?', `Au début, on appelle Éris la ${n('dixieme')}e planète. Alors faudra-t-il en ajouter des dizaines ?`, 'dixieme'],
    ],
    paris: [
      { id: 'planete', t: '🪐 Pluton reste une planète, et Éris aussi' },
      { id: 'naine', t: '🫘 On invente une autre catégorie pour Pluton et Éris' },
      { id: 'rien', t: '🤷 On ne décide rien' },
    ],
    vrai: 'naine',
    raisons: { definition: 'Oui ! Pluton n\'a pas changé du tout. Ce qui a changé, c\'est la définition du mot « planète ».', preuve: 'En partie : la découverte d\'Éris a lancé la discussion. Mais la décision, c\'est une nouvelle définition.', mesure: 'En partie : on avait mesuré que Pluton était petite. Mais ce qui a tout changé, c\'est une définition.', experience: 'Non, pas d\'expérience ici.', calcul: 'Non, pas de calcul qui prédit.' },
    justes: ['definition'],
    frise: [[v('ceres1801'), 'Cérès, « planète » puis non'], [v('pluton1930'), 'Pluton découverte'], [v('charon1978'), 'Charon : Pluton est légère'], [v('eris2005'), 'Éris découverte'], [v('uai2006'), 'le vote : Pluton planète naine']],
  },
  {
    id: 'phlogistique', icone: '🔥', titre: 'Le feu invisible', portrait: 'lavoisier', qui: 'Antoine Lavoisier',
    annee: v('lavoisier1774'), resume: 'Lavoisier pèse tout et montre que le métal brûlé prend quelque chose à l\'air',
    question: 'Quand une chose brûle, qu\'est-ce qui se passe ?',
    indices: [
      ['La grande idée', `Depuis ${an('stahl1697')}, beaucoup de chimistes pensent que les choses qui brûlent contiennent un « feu caché », le phlogistique, qui s'en va quand elles brûlent.`, 'phlogistique'],
      ['Le bois', 'Pour eux, le bois, c\'est de la cendre plus du phlogistique.', 'boisCendre'],
      ['La bougie sous la cloche', 'Une flamme sous une cloche fermée s\'éteint vite. Explication : l\'air est « plein » de phlogistique, il n\'en accepte plus.', 'bougieEteinte'],
      ['Un détail gênant', 'Mais quand on chauffe certains métaux, comme l\'étain ou le plomb, ils deviennent plus lourds…', 'masseAugmente'],
    ],
    paris: [
      { id: 'perd', t: '💨 Ce qui brûle perd quelque chose (le phlogistique)' },
      { id: 'prend', t: '🫧 Ce qui brûle prend quelque chose dans l\'air' },
    ],
    vrai: 'prend',
    raisons: { mesure: 'Oui ! Lavoisier a pesé avec beaucoup de soin, tout, avant et après. Ses mesures précises ont tout changé.', experience: 'Oui aussi : faire chauffer le métal dans un bocal fermé, pour que rien ne s\'échappe, c\'est une expérience bien pensée.', preuve: 'Le poids qui augmente était connu avant lui : ce qui est nouveau, ce sont ses pesées très soigneuses.', calcul: 'Non, pas de calcul qui prédit.', definition: 'Non, ce n\'est pas une affaire de mot.' },
    justes: ['mesure', 'experience'],
    frise: [[v('stahl1697'), 'Stahl : l\'idée du phlogistique'], [v('lavoisier1774'), 'Lavoisier pèse le métal en bocal fermé'], [v('reflexions1783'), 'Lavoisier attaque le phlogistique']],
  },
  {
    id: 'generation', icone: '🍲', titre: 'La vie qui sort de rien ?', portrait: 'pasteur', qui: 'Louis Pasteur',
    annee: v('prix1862', 1), resume: 'le ballon à col de cygne de Pasteur',
    question: 'Des êtres vivants peuvent-ils apparaître tout seuls, à partir de rien ?',
    indices: [
      ['Une très vieille idée', 'Depuis l\'Antiquité, on pense que des petites bêtes naissent toutes seules : des puces dans la poussière, des asticots dans la viande.', 'generation'],
      ['L\'expérience de Redi', `En ${an('redi1668')}, Francesco Redi couvre des bocaux de viande avec un tissu très fin : les mouches ne s'y posent pas, et aucun asticot n'apparaît.`, 'rediResultat'],
      ['Le bouillon de Needham', `En ${an('needham1745')}, John Needham fait bouillir du bouillon, le ferme… et il se trouble quand même : de minuscules êtres vivants y poussent.`, 'needhamTrouble'],
      ['Et l\'air ?', 'Lazzaro Spallanzani ferme ses bouillons en enlevant un peu d\'air : rien ne pousse. Mais alors, est-ce que la vie a besoin d\'air pour apparaître ?', 'spallanzaniAir'],
      ['Le grand débat', `En ${an('controverse1859')}, Félix Pouchet affirme que l'air peut faire naître la vie dans les liquides. Louis Pasteur n'est pas d'accord.`, 'pouchet'],
    ],
    paris: [
      { id: 'seule', t: '✨ La vie apparaît toute seule dans le bouillon' },
      { id: 'dehors', t: '💨 Les petits êtres viennent de dehors, portés par les poussières de l\'air' },
    ],
    vrai: 'dehors',
    raisons: { experience: 'Oui ! Le ballon à col de cygne laisse passer l\'air mais pas les poussières. C\'est l\'expérience qui sépare les deux idées.', preuve: 'En partie : Pasteur a aussi trouvé que les ballons ouverts en haut des montagnes se troublaient moins souvent. Mais le cœur, c\'est son expérience.', mesure: 'Pas vraiment : ce n\'est pas une question de précision.', calcul: 'Non, pas de calcul ici.', definition: 'Non, pas de nouvelle définition.' },
    justes: ['experience'],
    frise: [[v('redi1668'), 'Redi et les bocaux couverts'], [v('needham1745'), 'le bouillon de Needham se trouble'], [v('controverse1859'), 'le débat Pasteur – Pouchet'], [v('prix1862', 1), 'Pasteur reçoit le prix Alhumbert']],
  },
  {
    id: 'neptune', icone: '🔭', titre: 'La planète trouvée par le calcul', portrait: 'le-verrier', qui: 'Urbain Le Verrier',
    annee: v('galle23', 1), resume: 'Le Verrier calcule où est Neptune, Galle la voit',
    question: 'Pourquoi Uranus ne suit-elle pas le chemin prévu ?',
    indices: [
      ['Une planète récente', `Uranus a été découverte en ${an('uranus1781')}.`, 'uranus1781'],
      ['Des tables', `En ${an('bouvard1821')}, Alexis Bouvard calcule avec les lois de Newton où Uranus doit se trouver, année après année.`, 'bouvard1821'],
      ['Ça ne colle pas', 'Les années suivantes, Uranus n\'est pas tout à fait là où les tables l\'annoncent.', 'ecarts'],
      ['Trois explications possibles', 'Soit la loi de Newton est fausse si loin du Soleil, soit les mesures sont mauvaises, soit une planète inconnue tire sur Uranus.', 'troisHypotheses'],
    ],
    paris: [
      { id: 'newton', t: '📕 La loi de Newton est fausse là-bas' },
      { id: 'mesures', t: '📏 Les mesures sont mal faites' },
      { id: 'planete', t: '🪐 Une planète cachée tire sur Uranus' },
    ],
    vrai: 'planete',
    raisons: { calcul: 'Oui ! Le Verrier a calculé où devait être la planète cachée, avant que quiconque la voie. Et elle y était.', preuve: 'Bien sûr, à la fin il a fallu la voir dans la lunette. Mais c\'est le calcul qui a dit où regarder.', mesure: 'En partie : il fallait de bonnes mesures d\'Uranus pour voir l\'écart. Mais la découverte, c\'est le calcul.', experience: 'Non : on ne fait pas d\'expérience avec des planètes, on calcule et on observe.', definition: 'Non, pas de nouvelle définition.' },
    justes: ['calcul'],
    frise: [[v('uranus1781'), 'Uranus découverte'], [v('bouvard1821'), 'les tables de Bouvard'], [v('galle23', 1), 'Galle voit Neptune'], [v('mercure1859'), 'Mercure : même méthode… qui rate']],
  },
  {
    id: 'ulcere', icone: '🦠', titre: 'La bactérie de l\'estomac', portrait: 'marshall', qui: 'Barry Marshall et Robin Warren',
    annee: v('publie1985'), resume: 'Marshall et Warren montrent qu\'une bactérie abîme l\'estomac',
    question: `Qu'est-ce qui fait des ${mot('ulcères', 'Un ulcère : une petite plaie à l\'intérieur, dans l\'estomac par exemple.')} à l'estomac ?`,
    indices: [
      ['Ce que tout le monde croit', 'Pendant des dizaines d\'années, les médecins pensent que les ulcères viennent surtout du stress, des plats épicés et de trop d\'acide.', 'doctrine'],
      ['Une observation', `En ${an('warren1979', 0)}, Robin Warren, qui étudie au microscope des morceaux d'estomac, voit des bactéries en forme de spirale.`, 'warren1979'],
      ['Mais…', 'À l\'époque, on pense qu\'aucune bactérie ne peut vivre dans l\'acide de l\'estomac.', 'acideSterile'],
      ['Ça ne pousse pas', `Warren et Barry Marshall essaient de faire pousser ces bactéries : les ${n('trente', 0)} premiers essais sur ${n('trente', 1)} ne donnent rien.`, 'trente'],
    ],
    paris: [
      { id: 'stress', t: '😰 Le stress et les plats épicés' },
      { id: 'bacterie', t: '🦠 Une bactérie' },
      { id: 'acide', t: '🧪 Juste trop d\'acide' },
    ],
    vrai: 'bacterie',
    raisons: { experience: 'Oui : Marshall a fait une expérience sur lui-même, puis il y en a eu beaucoup d\'autres. C\'est ce qui a convaincu.', preuve: 'Oui aussi : voir la bactérie au microscope, puis réussir à la faire pousser, ce sont de nouvelles preuves.', mesure: 'Pas vraiment une question de mesure plus précise.', calcul: 'Non, pas de calcul.', definition: 'Non, pas de nouvelle définition.' },
    justes: ['experience', 'preuve'],
    frise: [[v('warren1979', 0), 'Warren voit les bactéries'], [v('culture1982'), 'elles poussent enfin'], [v('publie1985'), 'l\'expérience de Marshall est publiée'], [v('nobel2005'), 'prix Nobel']],
  },
];

// Les cartes du grand jeu de la frise : le moment où chaque idée a changé
export const CARTES_FRISE = [
  { id: 'phlogistique', annee: v('lavoisier1774'), t: 'Lavoisier pèse le métal dans un bocal fermé' },
  { id: 'meteorites', annee: v('aigleDate'), t: 'Biot enquête sur les pierres de L\'Aigle' },
  { id: 'neptune', annee: v('galle23', 1), t: 'Neptune est vue là où Le Verrier l\'avait calculée' },
  { id: 'generation', annee: v('prix1862', 1), t: 'Pasteur reçoit un prix pour ses ballons' },
  { id: 'continents', annee: v('vine1963'), t: 'les rayures du fond de l\'océan sont expliquées' },
  { id: 'ulcere', annee: v('publie1985'), t: 'l\'expérience de Marshall est publiée' },
  { id: 'pluton', annee: v('uai2006'), t: 'Pluton devient une planète naine' },
];

// ---------------------------------------------------------------------------------------------
//  Petit état gardé (paris, raisons, expériences faites)
// ---------------------------------------------------------------------------------------------
function etat(livre) { return livre.lire('etat', {}); }
function noter(livre, id, cle, valeur) {
  const e = etat(livre);
  e[id] = { ...(e[id] || {}), [cle]: valeur };
  livre.garder('etat', e);
}

// ---------------------------------------------------------------------------------------------
//  Scène « enquête » : les indices, puis le pari
// ---------------------------------------------------------------------------------------------
function sceneEnquete(app, livre, h) {
  app.vider();
  app.titre(`${h.icone} ${h.titre}`);
  const tete = el('div', { class: 'hi-tete', html: `${photoHTML(h.portrait, h.qui, 'hi-portrait')}<div class="hi-question-grande">${h.question}</div>` });
  app.corps.append(tete);
  app.corps.append(el('div', { class: 'hi-consigne' }, `🗂️ Les indices qu'on avait à l'époque : touche chaque carte pour la retourner.`));
  const indices = el('div', { class: 'hi-indices' });
  const vus = new Set();
  app.cartes = h.indices.map(([titre, texte, cle], i) => {
    const c = el('button', { class: 'hi-indice', 'data-indice': i, onclick: () => retourner() },
      el('span', { class: 'hi-indice-titre' }, `${i + 1}. ${titre}`), el('span', { class: 'hi-indice-texte', html: `${texte} ${src(cle)}` }));
    const retourner = () => {
      c.classList.add('retournee');
      vus.add(i);
      if (vus.size === h.indices.length) { livre.signaler('indices'); app.info('Tous les indices sont retournés. À toi de parier !'); }
    };
    c.retourner = retourner;
    indices.append(c);
    return c;
  });
  app.corps.append(indices);
  const deja = etat(livre)[h.id] || {};
  // Le pari : UNE réponse verrouillée, et l'indice sur lequel on s'appuie (règle « hypothèse d'abord », 19/12)
  app.pari = question(app.corps, {
    intitule: `🎲 <b>Ton pari</b> : qu'est-ce qui est vrai, d'après toi ? Choisis, dis sur quel indice tu t'appuies, puis verrouille.`,
    options: h.paris.map((p) => ({ id: p.id, t: p.t })),
    raisons: [...h.indices.map(([titre], i) => ({ id: `i${i}`, t: `l'indice ${i + 1} : ${titre}` })), { id: 'intuition', t: 'mon intuition' }],
    deja: deja.pari ? { id: deja.pari, raison: deja.appui } : null,
    quand: (o, r) => {
      noter(livre, h.id, 'pari', o.id);
      if (r) noter(livre, h.id, 'appui', r.id);
      app.info(`Pari verrouillé : « ${o.t} ». Tu sauras à la page suivante ce qui s'est passé… et si les savants de l'époque avaient vu juste !`);
      livre.signaler('pari', o.id);
    },
  });
}

// ---------------------------------------------------------------------------------------------
//  Scène « ce qui s'est passé » : l'expérience propre à l'histoire, puis « qu'est-ce qui a fait changer d'avis ? »
// ---------------------------------------------------------------------------------------------
function sceneResultat(app, livre, h) {
  app.vider();
  app.titre(`${h.icone} ${h.titre} : ce qui s'est passé`);
  const e = etat(livre)[h.id] || {};
  const pari = e.pari;
  const bon = h.paris.find((p) => p.id === h.vrai);
  const tonPari = h.paris.find((p) => p.id === pari);
  const appui = e.appui === 'intuition' ? 'ton intuition' : e.appui ? `l'indice ${Number(e.appui.slice(1)) + 1} (« ${h.indices[Number(e.appui.slice(1))][0]} »)` : '';
  app.corps.append(el('div', { class: `hi-verdict ${pari ? (pari === h.vrai ? 'juste' : 'surprise') : ''}`, html:
    pari ? (pari === h.vrai ? `👍 Ton pari « ${tonPari.t} » tient${appui ? `, et tu t'appuyais sur ${appui}` : ''}. Mais à l'époque, beaucoup de savants pariaient autrement, avec les mêmes indices !`
      : `🤔 Ton pari : « ${tonPari.t} »${appui ? `, en t'appuyant sur ${appui}` : ''}. C'est ce que pensaient beaucoup de savants de l'époque ! Ce qui s'est passé : « ${bon.t} ». Se tromper avec de bons indices, ce n'est pas bête : c'est comme ça que la science avance. Regarde ci-dessous ce qui a fait changer d'avis.`)
      : `Tu n'as pas encore parié : reviens à la page précédente pour faire ton hypothèse avant de lire la suite. Ce qui s'est passé : « ${bon.t} ».` }));
  if (pari && !historique(livre).some((x) => x.id === `enquete-${h.id}`)) {
    noterHypothese(livre, { id: `enquete-${h.id}`, question: h.question, pari: tonPari.t, raison: appui, reponse: bon.t, proche: pari === h.vrai });
  }
  const atelier = el('div', { class: 'hi-atelier' });
  app.corps.append(atelier);
  app.experience = EXPERIENCES[h.id](atelier, livre, h);
  const raisonsBoite = el('div', { class: 'hi-raisons' });
  app.corps.append(raisonsBoite);
  // Une seule réponse : on la verrouille, puis on explique (la bonne raison est montrée si ce n'était pas elle)
  app.raison = question(raisonsBoite, {
    intitule: '🤔 <b>Qu\'est-ce qui a fait changer d\'avis ?</b> Fais l\'expérience au-dessus, puis choisis ce qui te semble le plus important (une seule réponse).',
    options: RAISONS.map((r) => ({ id: r.id, t: r.t, juste: h.justes.includes(r.id), pourquoi: h.raisons[r.id] })),
    deja: e.raison ? { id: e.raison } : null,
    livre, idHyp: `raison-${h.id}`,
    quand: (o) => { noter(livre, h.id, 'raison', o.id); livre.reussir(h.id); livre.signaler('raison', o.id); },
  });
  app.corps.append(frise(h.frise, { titre: '📅 Les dates de cette histoire' }));
}

// ---------------------------------------------------------------------------------------------
//  Les expériences, une par histoire. Chacune renvoie { auto() } pour le bouton « Montre-moi ».
// ---------------------------------------------------------------------------------------------
const EXPERIENCES = {
  // ----- Le dossier de Biot : ranger les indices en preuves et en vieilles idées -----
  meteorites(zone, livre) {
    zone.append(el('div', { class: 'hi-consigne', html: '🗂️ <b>Le dossier de Biot.</b> Range chaque carte : touche une carte, puis le bon bac.' }));
    const cartes = [
      { id: 'pareilles', t: 'Beaucoup de pierres toutes pareilles, tombées d\'un coup', bac: 'pierres', pourquoi: `C'est ce que Biot appelle la preuve « physique ». ${src('biotPierres')}` },
      { id: 'ailleurs', t: 'Elles ressemblent aux pierres tombées du ciel ailleurs', bac: 'pierres', pourquoi: `Même genre de pierre, partout où on en a vu tomber. ${src('biotPierres')}` },
      { id: 'nombre', t: `Plus de ${n('aigleFragments')} morceaux sur une même ville`, bac: 'pierres', pourquoi: `Beaucoup trop pour une farce ! ${src('aigleFragments')}` },
      { id: 'temoins', t: 'Beaucoup de gens ont vu une « pluie de pierres »', bac: 'temoins', pourquoi: `Le témoignage : c'est la deuxième sorte de preuve de Biot. ${src('biotTemoins')}` },
      { id: 'aristote', t: 'Aristote disait que les météores naissent dans les nuages', bac: 'idee', pourquoi: `Une idée très ancienne, jamais vérifiée : ce n'est pas une preuve. ${src('aristote')}` },
      { id: 'volcans', t: 'Beaucoup de savants pensaient : « ça vient des volcans »', bac: 'idee', pourquoi: `Un avis, même partagé par beaucoup de savants, n'est pas une preuve. ${src('volcan')}` },
    ];
    const t = trier(zone, {
      cartes, bacs: [{ id: 'pierres', t: '🪨 Preuve : les pierres' }, { id: 'temoins', t: '👀 Preuve : les témoins' }, { id: 'idee', t: '💭 Vieille idée, pas une preuve' }],
      quandFini: (j, tot) => { livre.signaler('experience', { justes: j, total: tot }); zone.append(el('div', { class: 'hi-bilan', html: `${j} cartes bien rangées sur ${tot}. Avec ces deux sortes de preuves, le rapport de Biot a convaincu beaucoup de monde. ${src('biotPopulaire')}` })); },
    });
    return { auto() { for (const c of cartes) { if (c.id in t.place) continue; zone.querySelector(`[data-carte="${c.id}"]`).click(); zone.querySelector(`[data-bac="${c.bac}"]`).click(); } } };
  },

  // ----- Le puzzle des continents, puis les rayures du fond de l'océan -----
  continents(zone, livre) {
    // Côte commune (dessin simplifié) : l'Afrique et l'Amérique du Sud partagent le même bord, à 200 m sous la mer.
    const COTE = [[20, 100], [40, 150], [100, 170], [140, 175], [145, 215], [160, 280], [180, 350], [200, 400]];
    const EST = [[200, 400], [232, 404], [270, 350], [300, 280], [330, 210], [372, 150], [350, 120], [300, 112], [280, 60], [220, 22], [140, 12], [80, 30], [30, 62]];
    const OUEST = [[200, 400], [172, 462], [146, 474], [106, 426], [56, 352], [-4, 292], [-54, 232], [-74, 172], [-56, 122], [-20, 96]];
    const chemin = (pts) => `M${pts.map((p) => p.join(',')).join(' L')} Z`;
    const S = svg('svg', { class: 'hi-carte-svg', viewBox: '-300 -10 700 500', role: 'img', 'aria-label': 'Amérique du Sud et Afrique, dessin simplifié' });
    S.append(svg('rect', { x: -300, y: -10, width: 700, height: 500, class: 'hi-mer' }));
    const afrique = svg('path', { d: chemin([...COTE, ...EST]), class: 'hi-continent hi-afrique' });
    const am = svg('g');
    am.append(svg('path', { d: chemin([...COTE.slice().reverse(), ...OUEST.slice().reverse()].reverse()), class: 'hi-continent hi-amerique' }));
    // fossiles de mésosaure (au Brésil et en Afrique du Sud) : de part et d'autre de la côte commune
    am.append(svg('text', { x: 138, y: 338, class: 'hi-fossile', texte: '🦎' }));
    S.append(afrique, svg('text', { x: 186, y: 330, class: 'hi-fossile', texte: '🦎' }), am,
      svg('text', { x: 250, y: 200, class: 'hi-nom-continent', 'text-anchor': 'middle', texte: 'Afrique' }));
    am.append(svg('text', { x: 40, y: 230, class: 'hi-nom-continent', 'text-anchor': 'middle', texte: 'Amérique' }), svg('text', { x: 50, y: 250, class: 'hi-nom-continent', 'text-anchor': 'middle', texte: 'du Sud' }));
    const ecart = el('input', { type: 'range', min: 0, max: 100, value: 0, 'aria-label': 'Rapprocher les continents' });
    const dire = el('div', { class: 'hi-lecture' });
    const placer = () => {
      const p = Number(ecart.value) / 100;
      am.setAttribute('transform', `translate(${-195 * (1 - p)},${-30 * (1 - p)}) rotate(${28 * (1 - p)} 100 250)`);
      if (p >= 0.97) {
        dire.innerHTML = `🧩 Elles s'emboîtent ! Et les deux 🦎 (fossiles de mésosaure) se retrouvent côte à côte. ${src('mesosaurus')}`;
        livre.signaler('puzzle');
      } else dire.textContent = 'Fais glisser le curseur pour rapprocher l\'Amérique du Sud de l\'Afrique.';
    };
    ecart.addEventListener('input', placer);
    zone.append(el('div', { class: 'hi-consigne', html: '<b>1. Le puzzle de Wegener.</b>' }), S,
      el('div', { class: 'hi-legende' }, `Dessin simplifié, pas une vraie carte. Wegener comparait les bords des continents à ${n('plateau')} m sous la mer, là où ils s'emboîtent bien. 🦎 = fossile de mésosaure.`),
      el('label', { class: 'hi-reglage' }, '🌊 océan', ecart, '🧩 collés'), dire);
    placer();

    // Les rayures du fond de l'océan : une dorsale fabrique du fond neuf, l'aimant de la Terre s'inverse de temps en temps
    zone.append(el('div', { class: 'hi-consigne', html: `<b>2. Le fond de l'océan, vu bien plus tard.</b> Au milieu de l'océan, une ${mot('dorsale', 'Une longue chaîne de montagnes sous la mer, où de la roche fondue remonte et fabrique du fond neuf.')} fabrique du fond neuf. En refroidissant, la roche garde la direction de l'${mot('aimant de la Terre', 'La Terre se comporte comme un énorme aimant (c\'est lui qui fait tourner l\'aiguille des boussoles). De temps en temps, au fil des âges, son nord et son sud s\'échangent.')}, qui s'inverse de temps en temps.` }));
    const R = svg('svg', { class: 'hi-rayures', viewBox: '0 0 400 120', role: 'img', 'aria-label': 'Fond de l\'océan rayé de part et d\'autre de la dorsale' });
    const bandes = []; // du centre vers l'extérieur : [sens, largeur]
    const hasard = hasardGraine(7);
    let sens = 1, epoques = 0;
    const dessiner = () => {
      R.replaceChildren();
      R.append(svg('rect', { x: 0, y: 0, width: 400, height: 120, class: 'hi-mer' }));
      let x = 0;
      for (const [s, l] of bandes) {
        for (const cote of [-1, 1]) {
          const x0 = cote < 0 ? 200 - x - l : 200 + x;
          R.append(svg('rect', { x: x0, y: 20, width: l, height: 80, class: s > 0 ? 'hi-bande-normale' : 'hi-bande-inverse' }));
        }
        x += l;
      }
      R.append(svg('line', { x1: 200, x2: 200, y1: 10, y2: 110, class: 'hi-dorsale' }), svg('text', { x: 200, y: 10, class: 'hi-petit-texte', 'text-anchor': 'middle', texte: 'dorsale' }));
      R.append(svg('text', { x: 4, y: 116, class: 'hi-petit-texte', texte: '← vieux fond' }), svg('text', { x: 396, y: 116, class: 'hi-petit-texte', 'text-anchor': 'end', texte: 'vieux fond →' }));
    };
    const avancer = () => {
      if (hasard() < 0.45) sens = -sens;
      bandes.unshift([sens, 6 + Math.floor(hasard() * 14)]);
      while (bandes.reduce((a, b) => a + b[1], 0) > 196) bandes.pop();
      epoques++;
      dessiner();
      if (epoques === 6) livre.signaler('rayures-pretes');
    };
    dessiner();
    zone.append(R, el('div', { class: 'hi-legende' }, 'Foncé : roche aimantée comme aujourd\'hui. Clair : roche aimantée à l\'envers. Dessin simplifié.'),
      el('div', { class: 'rangee' }, el('button', { onclick: avancer, 'data-role': 'epoque' }, '⏩ Faire passer une époque'),
        el('button', { onclick: () => { for (let i = 0; i < 6; i++) avancer(); } }, '⏩ ×6')));
    question(zone, {
      livre, idHyp: 'rayures',
      intitule: 'Que remarques-tu sur les rayures ? (une seule réponse : fais d\'abord passer quelques époques)',
      options: [
        { id: 'miroir', t: 'Elles sont pareilles des deux côtés, comme dans un miroir', juste: true, pourquoi: `Oui ! C'est ce qu'on a mesuré au fond des vrais océans. ${src('symetrie')} Ça s'explique seulement si le fond s'écarte des deux côtés de la dorsale… et emporte les continents.` },
        { id: 'hasard', t: 'Elles sont au hasard', juste: false, pourquoi: 'Regarde encore : chaque rayure de gauche a une jumelle à droite, à la même distance de la dorsale.' },
        { id: 'un', t: 'Il n\'y en a que d\'un côté', juste: false, pourquoi: 'Fais passer quelques époques : la roche neuve part des deux côtés.' },
      ],
      quand: (o) => { if (o.juste) livre.signaler('rayures'); },
    });
    return { auto() { ecart.value = 100; placer(); for (let i = 0; i < 8; i++) avancer(); } };
  },

  // ----- Pluton : trier les corps avec les trois règles, puis le vrai vote -----
  pluton(zone, livre) {
    const OBJETS = [
      { id: 'terre', t: '🌍 la Terre', soleil: true, rond: true, nettoye: true, rep: 'planete', s: 'huitPlanetes' },
      { id: 'jupiter', t: '🟠 Jupiter', soleil: true, rond: true, nettoye: true, rep: 'planete', s: 'huitPlanetes' },
      { id: 'lune', t: '🌙 la Lune', soleil: false, rond: true, nettoye: false, rep: 'autre', s: 'critere1', note: 'elle tourne autour de la Terre, pas directement autour du Soleil : c\'est un satellite' },
      { id: 'ceres', t: '⚪ Cérès', soleil: true, rond: true, nettoye: false, rep: 'naine', s: 'ceresNaine' },
      { id: 'pluton', t: '🟤 Pluton', soleil: true, rond: true, nettoye: false, rep: 'naine', s: 'masseVoisins' },
      { id: 'eris', t: '⚪ Éris', soleil: true, rond: true, nettoye: false, rep: 'naine', s: 'erisNaine' },
      { id: 'caillou', t: '🪨 un astéroïde pas rond', soleil: true, rond: false, nettoye: false, rep: 'autre', s: 'petitCorps', note: 'il ne respecte que la première règle : c\'est un « petit corps »' },
    ];
    zone.append(el('div', { class: 'hi-consigne', html: `<b>Les trois règles</b> votées en ${an('uai2006')} : une planète <b>① tourne autour du Soleil</b> ${src('critere1')}, <b>② est assez grosse pour être ronde</b> ${src('critere2')}, <b>③ a « fait le ménage » autour de son chemin</b> ${src('critere3')} (elle est de loin la plus lourde sur son chemin). Touche un astre, puis dis ce que c'est.` }));
    const tableau = el('div', { class: 'hi-astres' });
    const fiche = el('div', { class: 'hi-fiche' });
    const faits = new Set();
    const repondus = new Map();
    let courant = null;
    const coche = (x) => (x ? '✓' : '✗');
    for (const o of OBJETS) {
      tableau.append(el('button', { class: 'hi-astre', 'data-astre': o.id, onclick: (e) => {
        courant = o;
        for (const b of tableau.children) b.classList.toggle('choisie', b === e.currentTarget);
        fiche.innerHTML = `<b>${o.t}</b> : ① ${coche(o.soleil)} ② ${coche(o.rond)} ③ ${coche(o.nettoye)}${o.id === 'pluton' ? `<br>Pluton pèse ${n('masseVoisins')} fois ce que pèsent tous les autres corps sur son chemin ; la Terre, ${n('masseTerre')} million de fois ${src('masseTerre')}.` : ''}`;
        verdicts.classList.remove('cache');
      } }, o.t));
    }
    const verdicts = el('div', { class: 'rangee cache' });
    for (const [id, t] of [['planete', '🪐 planète'], ['naine', '🫘 planète naine'], ['autre', '🪨 ni l\'un ni l\'autre']]) {
      verdicts.append(el('button', { 'data-verdict': id, onclick: () => {
        if (!courant) return;
        const o = courant, juste = o.rep === id;
        const b = tableau.querySelector(`[data-astre="${o.id}"]`);
        b.classList.remove('choisie'); b.classList.add(juste ? 'juste' : 'fausse');
        b.disabled = true; // une seule réponse par astre
        fiche.innerHTML = juste ? `👍 ${o.t} : ${id === 'planete' ? 'planète' : id === 'naine' ? 'planète naine (règles ① et ② seulement)' : `ni planète ni planète naine (${o.note})`}. ${src(o.s)}`
          : `🤔 Surprise. Relis ses règles : ① ${coche(o.soleil)} ② ${coche(o.rond)} ③ ${coche(o.nettoye)}. ${o.rep === 'planete' ? 'Les trois règles : c\'est une planète.' : o.rep === 'naine' ? 'Règles ① et ② mais pas ③ : planète naine.' : o.note}.`;
        repondus.set(o.id, juste);
        if (juste) faits.add(o.id);
        if (repondus.size === OBJETS.length) {
          fiche.innerHTML += `<br>${faits.size} astre${faits.size > 1 ? 's' : ''} sur ${OBJETS.length} rangés comme l'Union astronomique.`;
          noterHypothese(livre, { id: 'astres', question: 'Ranger sept astres avec les trois règles', pari: `${faits.size} sur ${OBJETS.length} comme l'UAI`, reponse: `${OBJETS.length} sur ${OBJETS.length}`, proche: faits.size === OBJETS.length });
          livre.signaler('astres');
        }
        courant = null;
        verdicts.classList.add('cache');
      } }, t));
    }
    zone.append(tableau, fiche, verdicts);

    // Le vote : d'abord celui de l'enfant, puis le vrai, en graphique
    const [pour, contre, abst] = v('vote6A');
    zone.append(el('div', { class: 'hi-consigne', html: '<b>À toi de voter.</b> « Pluton est une planète naine, la première d\'une nouvelle famille. » Tu es…' }));
    const graphe = el('div', { class: 'hi-graphe-vote cache' });
    const phrase = phraseLecture();
    const voter = (choix) => {
      livre.garder('vote', choix);
      graphe.classList.remove('cache');
      dessinerVote(choix);
      livre.signaler('vote', choix);
    };
    zone.append(el('div', { class: 'rangee' }, ...[['pour', '👍 pour'], ['contre', '👎 contre'], ['abstention', '🤐 je ne vote pas']].map(([id, t]) => el('button', { 'data-vote': id, onclick: () => voter(id) }, t))), graphe);
    const dessinerVote = (choix) => {
      graphe.replaceChildren();
      const barres = el('div', { class: 'hi-barres' });
      const valeurs = [['pour', pour, '👍 pour'], ['contre', contre, '👎 contre'], ['abstention', abst, '🤐 abstention']];
      for (const [id, x, t] of valeurs) {
        barres.append(el('button', { class: `hi-barre ${id === choix ? 'toi' : ''}`, 'data-barre': id, style: { '--h': `${(x / 250) * 100}%` }, onclick: () => {
          phrase.innerHTML = `${t} : <b>${nombre(x)}</b> astronomes sur ${nombre(pour + contre + abst)} présents${id === choix ? ' — et toi avec eux' : ''}.`;
        } }, el('span', {}, nombre(x))));
      }
      poserAxe(barres, { max: 250, format: (x) => nombre(x) });
      graphe.append(titreAxe('nombre d\'astronomes'), barres,
        el('div', { class: 'hi-etiquettes' }, ...valeurs.map((x) => el('span', {}, x[2]))),
        phrase,
        aideLecture(['Chaque barre compte les astronomes qui ont voté de cette façon.', 'Plus la barre est haute, plus ils sont nombreux : lis sa hauteur sur les nombres à gauche.', 'La barre entourée, c\'est ton choix.', 'Touche une barre pour lire son nombre.']),
        el('div', { class: 'hi-legende', html: `Le vrai vote, à Prague, en ${an('uai2006')} ${src('vote6A')}. ${nombre(pour)} pour, ${nombre(contre)} contre, ${nombre(abst)} abstentions. Seuls ${n('votants')} astronomes étaient là ${src('votants')}, et aujourd'hui encore, des spécialistes des planètes ne sont pas d'accord ${src('resistance')}.` }));
    };
    const deja = livre.lire('vote', null);
    if (deja) { graphe.classList.remove('cache'); dessinerVote(deja); }
    return { auto() { for (const o of OBJETS) { if (repondus.has(o.id)) continue; tableau.querySelector(`[data-astre="${o.id}"]`).click(); verdicts.querySelector(`[data-verdict="${o.rep}"]`).click(); } voter(livre.lire('vote', null) || 'pour'); } };
  },

  // ----- La balance de Lavoisier -----
  phlogistique(zone, livre) {
    const S = svg('svg', { class: 'hi-balance', viewBox: '0 0 300 170', role: 'img', 'aria-label': 'Une balance à deux plateaux' });
    const fleau = svg('g');
    const gauche = svg('g'), droite = svg('g');
    S.append(svg('path', { d: 'M150,160 L150,40 M120,160 L180,160', class: 'hi-trait-epais' }));
    fleau.append(svg('line', { x1: 50, x2: 250, y1: 40, y2: 40, class: 'hi-trait-epais' }), svg('circle', { cx: 150, cy: 40, r: 5, class: 'hi-pivot' }));
    const plateau = (x, g) => { g.append(svg('path', { d: `M${x - 30},100 L${x + 30},100 M${x - 25},100 L${x},40 L${x + 25},100`, class: 'hi-trait' })); return g; };
    plateau(50, gauche); plateau(250, droite);
    fleau.append(gauche, droite);
    S.append(fleau);
    const objetG = svg('g'), objetD = svg('g');
    gauche.append(objetG); droite.append(objetD);
    const pencher = (deg) => {
      fleau.style.transform = `rotate(${deg}deg)`;
      fleau.style.transformOrigin = '150px 40px';
      for (const [g, x] of [[gauche, 50], [droite, 250]]) { g.style.transform = `rotate(${-deg}deg)`; g.style.transformOrigin = `${x}px 40px`; }
    };
    const message = el('div', { class: 'hi-lecture' });
    const ETAPES = [
      {
        titre: '① On chauffe un morceau d\'étain dans un bocal fermé. Ensuite, on pèse le métal seul : il pèse…',
        dessin() {
          objetG.replaceChildren(svg('rect', { x: 32, y: 84, width: 36, height: 16, class: 'hi-metal' }), svg('text', { x: 50, y: 78, 'text-anchor': 'middle', class: 'hi-petit-texte', texte: 'étain chauffé' }));
          objetD.replaceChildren(svg('rect', { x: 232, y: 84, width: 36, height: 16, class: 'hi-metal-neuf' }), svg('text', { x: 250, y: 78, 'text-anchor': 'middle', class: 'hi-petit-texte', texte: 'étain d\'avant' }));
        },
        vrai: 'lourd', penche: -9,
        phlogistique: 'plus léger : il a perdu son phlogistique',
        explication: `Le métal chauffé est <b>plus lourd</b> ! Il n'a pas perdu quelque chose : il a pris quelque chose à l'air. ${src('lavoisier1774')}`,
      },
      {
        titre: '② Maintenant on pèse <b>tout</b> : le bocal fermé, l\'air dedans et le métal. Avant de chauffer, puis après. Le bocal d\'après pèse…',
        dessin() {
          const bocal = (x, t) => [svg('path', { d: `M${x - 22},100 L${x - 22},62 Q${x - 22},56 ${x - 14},56 L${x + 14},56 Q${x + 22},56 ${x + 22},62 L${x + 22},100 Z`, class: 'hi-bocal' }), svg('rect', { x: x - 10, y: 90, width: 20, height: 8, class: 'hi-metal' }), svg('text', { x, y: 50, 'text-anchor': 'middle', class: 'hi-petit-texte', texte: t })];
          objetG.replaceChildren(...bocal(50, 'après'));
          objetD.replaceChildren(...bocal(250, 'avant'));
        },
        vrai: 'pareil', penche: 0,
        phlogistique: 'plus léger : le phlogistique est parti',
        explication: `<b>Pareil !</b> Rien ne s'est échappé, rien n'est entré : la masse totale reste la même. Le métal a pris une partie de l'air du bocal. ${src('masseConservee')}`,
      },
    ];
    let etape = 0;
    const choix = el('div', { class: 'rangee' });
    const titre = el('div', { class: 'hi-consigne' });
    let hyp = null;
    const montrer = () => {
      const e = ETAPES[etape];
      titre.innerHTML = '';
      e.dessin(); pencher(0);
      message.innerHTML = '';
      hyp = hypothese({
        livre, id: `balance-${etape}`, compact: true, memoire: false,
        question: e.titre,
        rappel: `Ce que prédit la théorie du phlogistique : ${e.phlogistique}.`,
        choix: [{ v: 'lourd', t: '⬇️ plus lourd' }, { v: 'leger', t: '⬆️ plus léger' }, { v: 'pareil', t: '⚖️ pareil' }],
        pourquoi: [
          { v: 'phlo', t: 'Le phlogistique s\'en va en brûlant' },
          { v: 'air', t: 'Le métal prend quelque chose à l\'air' },
          { v: 'ferme', t: 'Rien n\'entre ni ne sort d\'un bocal fermé' },
        ],
        reponse: e.vrai,
        reveler: () => pencher(e.penche),
        comparer: (pari, vrai) => `${pari === vrai ? '👍 Ton hypothèse tient.' : '🤔 Surprise : la balance dit autre chose.'} ${e.explication}`,
        apres: () => {
          choix.replaceChildren();
          if (etape < ETAPES.length - 1) choix.append(el('button', { class: 'principal', onclick: () => { etape++; montrer(); } }, 'Pesée suivante ▶'));
          else { livre.signaler('balance'); choix.append(el('button', { onclick: () => { etape = 0; montrer(); } }, '↺ Recommencer les pesées')); }
        },
      });
      titre.replaceChildren(hyp.el);
      choix.replaceChildren();
    };
    const peser = (id) => hyp.parier(id);
    zone.append(el('div', { class: 'hi-consigne', html: '⚖️ <b>La balance de Lavoisier.</b> Dessin : la balance penche du côté le plus lourd. Pour chaque pesée, fais ton hypothèse avant de regarder.' }), S, titre, choix, message);
    montrer();
    return { auto() { etape = 0; montrer(); hyp.montrer(); pencher(ETAPES[0].penche); etape = 1; montrer(); hyp.montrer(); pencher(ETAPES[1].penche); livre.signaler('balance'); } };
  },

  // ----- Les ballons de Pasteur -----
  generation(zone, livre) {
    const BALLONS = [
      { id: 'droit', t: 'col droit, ouvert', trouble: true, pourquoi: 'les poussières tombent tout droit dans le bouillon' },
      { id: 'cygne', t: 'col de cygne', trouble: false, pourquoi: 'l\'air passe, mais les poussières restent collées dans le creux du col' },
      { id: 'penche', t: 'col de cygne, penché', trouble: true, pourquoi: 'en penchant le ballon, le bouillon touche les poussières collées dans le col' },
    ];
    zone.append(el('div', { class: 'hi-consigne', html: `🍲 Trois ballons de bouillon, bouilli pour tuer tout ce qui vivait dedans. Pour chacun, parie : va-t-il se <b>troubler</b> (des êtres vivants y poussent) ou rester <b>clair</b> ? Le col du milieu est un ${mot('col de cygne', 'Un long tube courbé comme le cou d\'un cygne : l\'air passe, mais les poussières se collent dans le creux.')}.` }));
    const S = svg('svg', { class: 'hi-ballons', viewBox: '0 0 360 200', role: 'img', 'aria-label': 'Trois ballons de Pasteur' });
    const paris = {};
    const formes = {
      droit: 'M60,40 L60,110',
      cygne: 'M180,110 L180,80 Q180,60 165,60 Q150,60 150,80 Q150,100 135,100 Q120,100 120,40',
      penche: 'M300,110 L300,80 Q300,60 285,60 Q270,60 270,80 Q270,100 255,100 Q240,100 240,40',
    };
    const centres = { droit: 60, cygne: 180, penche: 300 };
    const liquides = {};
    for (const b of BALLONS) {
      const x = centres[b.id];
      const g = svg('g', { 'data-ballon': b.id });
      g.append(svg('path', { d: formes[b.id], class: 'hi-col' }));
      g.append(svg('circle', { cx: x, cy: 140, r: 32, class: 'hi-verre' }));
      liquides[b.id] = svg('path', { d: `M${x - 30},146 A32,32 0 0 0 ${x + 30},146 Z`, class: 'hi-bouillon' });
      g.append(liquides[b.id]);
      S.append(g);
    }
    const poussieres = svg('g');
    S.append(poussieres);
    const lignes = el('div', { class: 'hi-paris-ballons' });
    for (const b of BALLONS) {
      lignes.append(el('div', { class: 'hi-ligne-ballon' }, el('b', {}, b.t), ' : ',
        ...[['trouble', '🌫️ trouble'], ['clair', '💧 clair']].map(([id, t]) => el('button', { class: 'petit', 'data-ballon': b.id, 'data-pari': id, onclick: (e) => {
          if (fini) return;
          paris[b.id] = id;
          for (const x of e.currentTarget.parentElement.querySelectorAll('button')) x.classList.toggle('choisie', x === e.currentTarget);
          majAttendre();
        } }, t))));
    }
    // « parce que » : ce qui trouble le bouillon, d'après toi
    const RAISONS_BALLONS = [['poussieres', 'Ce sont les poussières de l\'air qui apportent la vie'], ['air', 'L\'air seul suffit à faire naître la vie'], ['bouillon', 'Le bouillon fabrique la vie tout seul']];
    let raisonBallons = null;
    const puces = RAISONS_BALLONS.map(([id, t]) => el('button', { class: 'petit hi-raison-pari', 'data-raison': id, onclick: (e) => {
      if (fini) return;
      raisonBallons = raisonBallons === id ? null : id;
      for (const x of puces) x.classList.toggle('choisie', x.dataset.raison === raisonBallons);
    } }, t));
    lignes.append(el('div', { class: 'hi-sous' }, '🧠 Parce que… ', el('small', {}, '(facultatif)')), el('div', { class: 'hi-raisons-pari' }, ...puces));
    const majAttendre = () => { boutonAttendre.disabled = fini || Object.keys(paris).length < BALLONS.length; };
    const message = el('div', { class: 'hi-lecture' });
    let fini = false;
    // « Montre-moi » : ce qui se passe, sans prévisions (rien n'est noté)
    const montrerSansPari = () => { for (const b of BALLONS) paris[b.id] = 'x'; attendre(); for (const k of Object.keys(paris)) delete paris[k]; };
    const attendre = () => {
      if (fini || Object.keys(paris).length < BALLONS.length) return;
      fini = true;
      for (const x of lignes.querySelectorAll('button')) x.disabled = !x.classList.contains('choisie');
      majAttendre();
      // les poussières tombent : elles entrent dans le col droit, restent collées dans le creux des cols de cygne
      const hasard = hasardGraine(3);
      for (let i = 0; i < 18; i++) {
        const id = BALLONS[i % 3].id, x = centres[id] + (id === 'droit' ? 0 : -60) + (hasard() - 0.5) * 10;
        const fin = id === 'droit' ? 150 : 98;
        const p = svg('circle', { cx: x, cy: 0, r: 2.4, class: 'hi-poussiere' });
        p.style.setProperty('--fin', `${fin}px`);
        p.style.animationDelay = `${(i * 0.09).toFixed(2)}s`;
        if (id !== 'droit') p.setAttribute('cx', id === 'cygne' ? 136 + hasard() * 6 : 256 + hasard() * 6);
        poussieres.append(p);
      }
      S.querySelector('[data-ballon="penche"]').classList.add('penche');
      setTimeout(() => {
        for (const b of BALLONS) liquides[b.id].classList.toggle('trouble', b.trouble);
        const justes = BALLONS.filter((b) => paris[b.id] === (b.trouble ? 'trouble' : 'clair')).length;
        const montre = Object.keys(paris).length === 0;
        message.innerHTML = BALLONS.map((b) => `${b.trouble ? '🌫️' : '💧'} <b>${b.t}</b> : ${b.trouble ? 'trouble' : 'clair'}${paris[b.id] ? ` (tu avais prévu : ${paris[b.id]})` : ''}, car ${b.pourquoi}.`).join('<br>')
          + `<br>${montre ? '' : `Tes prévisions : ${justes} sur 3 confirmées. ${raisonBallons === 'poussieres' ? 'Ta raison, les poussières, est exactement l\'idée de Pasteur.' : raisonBallons ? 'Regarde le col de cygne : l\'air y passe, et pourtant le bouillon reste clair. Ce sont donc les poussières qui comptent, pas l\'air.' : ''}`} ${src('colDeCygne')}`;
        if (!montre) noterHypothese(livre, { id: 'ballons', question: 'Les trois ballons de Pasteur : trouble ou clair ?', pari: BALLONS.map((b) => paris[b.id]).join(', '), reponse: BALLONS.map((b) => (b.trouble ? 'trouble' : 'clair')).join(', '), proche: justes === 3 });
        livre.signaler('ballons', justes);
      }, 1400);
    };
    const boutonAttendre = el('button', { class: 'principal', 'data-role': 'attendre', disabled: true, onclick: attendre }, '🔒 Je verrouille mes 3 prévisions et j\'attends');
    zone.append(S, lignes, el('div', { class: 'rangee' }, boutonAttendre,
      el('button', { onclick: () => { fini = false; for (const k of Object.keys(paris)) delete paris[k]; raisonBallons = null; for (const x of lignes.querySelectorAll('button')) { x.disabled = false; x.classList.remove('choisie'); } majAttendre(); poussieres.replaceChildren(); S.querySelector('[data-ballon="penche"]').classList.remove('penche'); for (const b of BALLONS) liquides[b.id].classList.remove('trouble'); message.innerHTML = ''; } }, '↺ Recommencer')), message);
    // « Montre-moi » : on montre ce qui se passe, sans paris (rien n'est noté)
    return { auto() { if (!fini) montrerSansPari(); } };
  },

  // ----- Neptune : retrouver où est la planète cachée à partir des écarts d'Uranus -----
  neptune(zone, livre) {
    const modele = modeleUranus();
    const VRAI = modele.vrai;
    zone.append(el('div', { class: 'hi-consigne', html: `🔭 <b>Fais comme Le Verrier.</b> La courbe <b class="hi-c-obs">noire</b> montre de combien Uranus était <i>en avance</i> ou <i>en retard</i> sur les tables, au fil des années (dans notre ${mot('modèle simplifié', 'Des orbites rondes, des nombres arrondis : on garde juste l\'idée. Les vrais calculs de Le Verrier étaient beaucoup plus compliqués.')}). Place la planète cachée : sa courbe <b class="hi-c-calc">orange</b> doit coller à la noire.` }));
    const S = svg('svg', { class: 'hi-courbes', viewBox: '0 0 400 190', role: 'img', 'aria-label': 'Avance ou retard d\'Uranus au fil des années' });
    const ciel = svg('svg', { class: 'hi-ciel', viewBox: '-110 -110 220 220', role: 'img', 'aria-label': 'Le Soleil, Uranus et la planète cachée' });
    const angle = el('input', { type: 'range', min: 0, max: 359, value: 200, 'aria-label': 'Où placer la planète cachée' });
    const score = el('div', { class: 'hi-lecture' });
    const pointer = el('button', { class: 'principal', disabled: true, onclick: () => viser() }, '🔭 Dire à Galle où regarder');
    const dessiner = () => {
      const a = Number(angle.value);
      const obs = modele.courbe(VRAI), calc = modele.courbe(a);
      const max = Math.max(...obs.map(Math.abs), ...calc.map(Math.abs)) * 1.1;
      const X = (i) => 40 + (i / (obs.length - 1)) * 350, Y = (y) => 90 - (y / max) * 70;
      S.replaceChildren(
        svg('line', { x1: 40, x2: 390, y1: 90, y2: 90, class: 'hi-axe' }),
        svg('text', { x: 36, y: 26, 'text-anchor': 'end', class: 'hi-petit-texte', texte: 'avance' }),
        svg('text', { x: 36, y: 93, 'text-anchor': 'end', class: 'hi-petit-texte', texte: '0' }),
        svg('text', { x: 36, y: 160, 'text-anchor': 'end', class: 'hi-petit-texte', texte: 'retard' }),
        svg('text', { x: 215, y: 182, 'text-anchor': 'middle', class: 'hi-petit-texte', texte: 'les années passent →' }),
        svg('polyline', { points: obs.map((y, i) => `${X(i)},${Y(y)}`).join(' '), class: 'hi-courbe-obs' }),
        svg('polyline', { points: calc.map((y, i) => `${X(i)},${Y(y)}`).join(' '), class: 'hi-courbe-calc' }));
      // le ciel vu d'en haut
      const r = (deg, R) => [Math.cos((deg * Math.PI) / 180) * R, -Math.sin((deg * Math.PI) / 180) * R];
      const [ux, uy] = r(modele.uranusDebut, 60), [nx, ny] = r(a, 95);
      ciel.replaceChildren(svg('circle', { cx: 0, cy: 0, r: 60, class: 'hi-orbite' }), svg('circle', { cx: 0, cy: 0, r: 95, class: 'hi-orbite' }),
        svg('circle', { cx: 0, cy: 0, r: 9, class: 'hi-soleil' }), svg('circle', { cx: ux, cy: uy, r: 6, class: 'hi-uranus' }),
        svg('text', { x: ux + 8, y: uy - 6, class: 'hi-petit-texte', texte: 'Uranus' }),
        svg('circle', { cx: nx, cy: ny, r: 6, class: 'hi-cachee' }), svg('text', { x: nx + 8, y: ny + 12, class: 'hi-petit-texte', texte: '?' }));
      const e = ecartAngles(a, VRAI);
      const ressemblance = Math.round(100 * Math.exp(-1.5 * modele.distance(a, VRAI)));
      score.innerHTML = e <= 6 ? '🎯 Les deux courbes se superposent presque ! Tu as trouvé où elle se cache.' : `Ressemblance des courbes : ${ressemblance} sur 100. ${e > 60 ? 'Pas du tout : tourne la planète ailleurs.' : 'On se rapproche…'}`;
      pointer.disabled = e > 6;
      if (e <= 6) livre.signaler('courbes');
    };
    const viser = () => {
      score.innerHTML = `🔭 Galle regarde là où tu as dit… et voit une petite « étoile » qui n'est pas sur ses cartes du ciel : elle bouge d'une nuit à l'autre. C'est Neptune ! En vrai, elle était à moins de ${n('unDegre')} degré de la place calculée par Le Verrier, et Galle l'a trouvée en moins d'une heure. ${src('unDegre')}`;
      livre.signaler('neptune');
    };
    angle.addEventListener('input', dessiner);
    zone.append(S, el('div', { class: 'hi-ciel-boite' }, ciel, el('div', {}, el('label', { class: 'hi-reglage' }, '🪐 Où est la planète cachée ?', angle), score, pointer)));
    dessiner();
    return { auto() { angle.value = VRAI; dessiner(); viser(); } };
  },

  // ----- La boîte oubliée : patience ! -----
  ulcere(zone, livre) {
    const JOURS_JETEE = v('deuxJours');
    const JOURS_OUBLI = JOURS_JEUDI_LUNDI;
    zone.append(el('div', { class: 'hi-consigne', html: `🧫 Au laboratoire, on dépose un peu d'estomac dans une ${mot('boîte de culture', 'Une petite boîte ronde avec une gelée nourrissante : si des bactéries sont là, elles s\'y multiplient et finissent par former des petites taches qu\'on voit à l\'œil nu.')} et on attend. Combien de jours attends-tu avant de regarder ?` }));
    const boite = svg('svg', { class: 'hi-petri', viewBox: '-60 -60 120 120', role: 'img', 'aria-label': 'Une boîte de culture' });
    const jours = el('input', { type: 'range', min: 1, max: 6, value: 1, 'aria-label': 'Nombre de jours d\'attente' });
    const message = el('div', { class: 'hi-lecture' });
    const hasard = hasardGraine(11);
    const taches = Array.from({ length: 14 }, () => [(hasard() - 0.5) * 80, (hasard() - 0.5) * 80, 0.6 + hasard() * 0.8]).filter(([x, y]) => x * x + y * y < 1500);
    const dessiner = () => {
      const j = Number(jours.value);
      const visible = j >= JOURS_OUBLI;
      boite.replaceChildren(svg('circle', { cx: 0, cy: 0, r: 52, class: 'hi-gelee' }));
      if (visible) for (const [x, y, t] of taches) boite.append(svg('circle', { cx: x, cy: y, r: 2 + t * (j - JOURS_OUBLI + 1) * 1.6, class: 'hi-colonie' }));
      message.innerHTML = `Après <b>${j} jour${j > 1 ? 's' : ''}</b> : ${visible ? '🦠 des petites taches apparaissent : la bactérie a poussé !' : 'rien à voir… pour l\'instant.'}`
        + (j === JOURS_JETEE ? ` C'est là que le laboratoire jetait les boîtes. ${src('deuxJours')}` : '')
        + (j === JOURS_OUBLI ? ` C'est la boîte oubliée de jeudi à lundi. ${src('jeudiLundi')}` : '');
      if (visible) livre.signaler('boite');
    };
    jours.addEventListener('input', dessiner);
    zone.append(el('div', { class: 'hi-petri-boite' }, boite, el('div', {}, el('label', { class: 'hi-reglage' }, '⏳ jours d\'attente', jours), message,
      el('div', { class: 'rangee' },
        el('button', { onclick: () => { jours.value = JOURS_JETEE; dessiner(); } }, `🗑️ Comme les ${n('trente', 0)} premières`),
        el('button', { onclick: () => { jours.value = JOURS_OUBLI; dessiner(); } }, `🗓️ La ${n('jeudiLundi')}e, oubliée`)))),
    el('div', { class: 'hi-legende', html: `Boîte imaginaire : on sait seulement que la bactérie pousse plus lentement que les ${n('deuxJours')} jours habituels ${src('lente')}, et qu'elle est apparue dans la boîte restée de jeudi à lundi.` }));
    // Hypothèse d'abord : combien de jours attendre ? Le curseur s'ouvre ensuite (expérience libre)
    jours.disabled = true;
    const h = hypothese({
      livre, id: 'jours-ulcere', compact: true,
      question: '🤔 Avant d\'essayer : au bout de combien de jours la bactérie se voit-elle dans la boîte ?',
      rappel: `Le laboratoire jetait les boîtes au bout de ${n('deuxJours')} jours, comme pour les autres bactéries, et les ${n('trente', 0)} premières boîtes n'ont rien donné.`,
      nombre: { min: 1, max: 6, pas: 1, depart: 2, unite: 'jours' },
      tolerance: 0,
      pourquoi: [{ v: 'habitude', t: 'Comme les autres bactéries : 2 jours' }, { v: 'lente', t: 'Elle pousse peut-être plus lentement', juste: true }],
      reponse: JOURS_OUBLI,
      reveler: () => { jours.disabled = false; jours.value = JOURS_OUBLI; dessiner(); },
      comparer: (pari, vrai, { defaut }) => `${defaut} C'est la boîte oubliée de jeudi à lundi qui l'a montré : elle pousse plus lentement que les autres.`,
    });
    zone.insertBefore(h.el, zone.querySelector('.hi-petri-boite'));
    dessiner();
    return { auto() { if (h.etat === 'question') h.montrer(); jours.disabled = false; jours.value = JOURS_OUBLI; dessiner(); } };
  },
};

/** De jeudi à lundi : 4 jours (jeudi→vendredi→samedi→dimanche→lundi) */
export const JOURS_JEUDI_LUNDI = ['jeudi', 'vendredi', 'samedi', 'dimanche', 'lundi'].length - 1;

/** Écart entre deux angles, en degrés (0 à 180) */
export function ecartAngles(a, b) { const d = Math.abs(((a - b) % 360 + 360) % 360); return Math.min(d, 360 - d); }

/**
 * Modèle simplifié de la « planète cachée » : Uranus et la planète tournent en cercle autour du Soleil ;
 * la planète tire Uranus vers l'avant ou l'arrière selon leur position. La courbe = avance (ou retard) cumulée d'Uranus.
 * Rayons et vitesses arrondis, juste pour garder l'idée (ce ne sont pas des nombres affichés).
 */
export function modeleUranus() {
  const RU = 19, RN = 30, PAS = 80, wU = 360 / 84, wN = 360 / 165, uranusDebut = 30, vrai = 252;
  const courbe = (depart) => {
    let vitesse = 0, avance = 0;
    const t = [];
    for (let k = 0; k < PAS; k++) {
      const au = ((uranusDebut + wU * k) * Math.PI) / 180, an_ = ((depart + wN * k) * Math.PI) / 180;
      const dx = RN * Math.cos(an_) - RU * Math.cos(au), dy = RN * Math.sin(an_) - RU * Math.sin(au);
      const d3 = Math.hypot(dx, dy) ** 3;
      const tangente = (-Math.sin(au) * dx + Math.cos(au) * dy) / d3; // traction le long du chemin d'Uranus
      vitesse += tangente; avance += vitesse;
      t.push(avance);
    }
    // on enlève la meilleure droite : les tables de Bouvard avaient été ajustées sur les observations, elles
    // absorbaient déjà la partie « régulière » de l'écart ; il reste les bosses
    const N = t.length, mx = (N - 1) / 2, my = t.reduce((a, b) => a + b, 0) / N;
    let sxy = 0, sxx = 0;
    t.forEach((y, x) => { sxy += (x - mx) * (y - my); sxx += (x - mx) ** 2; });
    const pente = sxy / sxx;
    return t.map((y, x) => y - my - pente * (x - mx));
  };
  const cible = courbe(vrai);
  const echelle = Math.max(...cible.map(Math.abs));
  const distance = (a, b) => { const x = courbe(a), y = courbe(b); return Math.sqrt(x.reduce((s, xi, i) => s + (xi - y[i]) ** 2, 0) / x.length) / echelle; };
  return { courbe, distance, vrai, uranusDebut };
}

// ---------------------------------------------------------------------------------------------
//  Le grand jeu de la frise
// ---------------------------------------------------------------------------------------------
function sceneFrise(app, livre) {
  app.vider();
  app.titre('📅 Le grand jeu de la frise');
  app.corps.append(el('div', { class: 'hi-consigne', html: 'Touche les cartes <b>de la plus ancienne à la plus récente</b> (touche une carte posée pour la retirer), puis vérifie ta frise en une fois. Chaque carte est le moment où une idée a changé.' }));
  const ordre = [...CARTES_FRISE].sort((a, b) => a.annee - b.annee);
  const posees = el('ol', { class: 'hi-frise-posee' });
  const tas = el('div', { class: 'hi-tas' });
  const mien = [];
  let verifie = false;
  const btn = el('button', { class: 'principal', disabled: true, onclick: () => verifier() }, '🔒 Je vérifie ma frise');
  const cartes = melanger(CARTES_FRISE).map((c) => {
    const h = HISTOIRES.find((x) => x.id === c.id);
    return el('button', { class: 'hi-carte', 'data-frise': c.id, onclick: () => {
      if (verifie) return;
      const k = mien.indexOf(c);
      if (k >= 0) mien.splice(k, 1); else mien.push(c);
      maj();
    } }, `${h.icone} ${c.t}`);
  });
  const ligne = (c, extra = '', classe = '') => { const h = HISTOIRES.find((x) => x.id === c.id); return el('li', { class: classe, html: `${extra}${h.icone} ${c.t}` }); };
  function maj() {
    for (const b of cartes) { const k = mien.findIndex((c) => c.id === b.dataset.frise); b.classList.toggle('posee', k >= 0); b.dataset.rang = k >= 0 ? k + 1 : ''; b.disabled = verifie; }
    if (!verifie) posees.replaceChildren(...mien.map((c) => ligne(c)));
    btn.disabled = verifie || mien.length < ordre.length;
  }
  function verifier(montre = false) {
    verifie = true;
    const bien = mien.filter((c, k) => c === ordre[k]).length;
    posees.replaceChildren(...ordre.map((c, k) => ligne(c, `<b>${c.annee}</b> `, montre ? '' : mien[k] === c ? 'juste' : 'fausse')));
    if (montre) app.info('Voici l\'ordre. À toi de le refaire sans aide : reviens sur cette page plus tard !');
    else {
      app.info(bien === ordre.length ? '🏆 Ta frise est exactement dans l\'ordre !' : `${bien} carte${bien > 1 ? 's' : ''} sur ${ordre.length} à la bonne place. Les dates, maintenant écrites, disent pourquoi chaque carte est à sa place : relis les enquêtes qui t'ont surpris.`, bien === ordre.length ? 'bon' : '');
      noterHypothese(livre, { id: 'frise', question: 'Ranger les sept changements d\'avis dans le temps', pari: `${bien} sur ${ordre.length} à la bonne place`, reponse: `${ordre.length} sur ${ordre.length}`, proche: bien === ordre.length });
      if (bien === ordre.length) livre.reussir('frise');
    }
    livre.signaler('frise', ordre.length - bien);
    maj();
  }
  tas.append(...cartes);
  app.corps.append(tas, el('div', { class: 'rangee' }, btn, el('button', { class: 'petit', onclick: () => sceneFrise(app, livre) }, '↺ Recommencer')), posees);
  app.auto = () => { if (verifie) return; mien.splice(0, mien.length, ...ordre); verifier(true); };
}

// ---------------------------------------------------------------------------------------------
//  Accueil et bilan : les sept enquêtes
// ---------------------------------------------------------------------------------------------
function sceneSommaire(app, livre, { titre, aide }) {
  app.vider();
  app.titre(titre);
  if (aide) app.corps.append(el('div', { class: 'hi-consigne', html: aide }));
  const faites = livre.reussites();
  const grille = el('div', { class: 'hi-sommaire' });
  HISTOIRES.forEach((h, i) => {
    grille.append(el('button', { class: `hi-fiche-histoire ${faites[h.id] ? 'faite' : ''}`, 'data-histoire': h.id, onclick: () => livre.allerA(PREMIERE_PAGE + 2 * i) },
      el('span', { class: 'hi-icone' }, h.icone), el('b', {}, h.titre), el('small', {}, `${h.qui} · ${h.annee}`), faites[h.id] ? el('span', { class: 'hi-fait' }, '✓') : null));
  });
  app.corps.append(grille);
}

function sceneRaisons(app) {
  app.vider();
  app.titre('🤔 Qu\'est-ce qui fait changer d\'avis ?');
  app.corps.append(el('div', { class: 'hi-consigne' }, 'À la fin de chaque enquête, tu choisiras dans cette liste. Touche une carte pour la lire.'));
  const liste = el('div', { class: 'hi-raisons-liste' });
  for (const r of RAISONS) {
    liste.append(el('button', { class: 'hi-raison', 'data-raison': r.id, onclick: (e) => e.currentTarget.classList.toggle('ouverte') }, el('b', {}, r.t), el('span', {}, r.d)));
  }
  app.corps.append(liste);
  app.auto = () => { for (const b of liste.children) b.classList.add('ouverte'); };
}

// ---------------------------------------------------------------------------------------------
//  Les textes (page de gauche)
// ---------------------------------------------------------------------------------------------
const PREMIERE_PAGE = 2; // les enquêtes commencent à la 3e page (index 2)
/** 250 cm/an (Wegener) ÷ 2,5 cm/an (aujourd'hui) */
export const RAPPORT_VITESSE = Math.round(v('vitesseWegener') / v('vitesseVraie'));

const TEXTES = {
  meteorites: [
    `<p>Nous sommes en France, il y a plus de deux cents ans. Des paysans racontent parfois qu'ils ont vu des pierres tomber du ciel, avec une boule de feu. Les savants haussent les épaules : pour eux, c'est une ${mot('superstition', 'Une croyance qui ne repose sur aucune preuve.')} ${src('superstition')}.</p>
     <p>Regarde les indices dans l'appli, <b>comme si tu étais un savant de l'époque</b>. Puis parie.</p>
     <button class="montre" data-action="indices">Montre-moi les indices</button>
     <div class="encadre cache" data-quand="pari">Pari noté ! Passe à la page suivante pour voir ce qui s'est passé.</div>`,
    `<p>Le ${n('aigleJour')} avril ${an('aigleDate')}, plus de ${n('aigleFragments')} pierres tombent sur la ville de L'Aigle ${src('aigleFragments')}. L'Académie des sciences envoie un jeune savant, <b>Jean-Baptiste Biot</b>, enquêter sur place ${src('biotEnvoye')}.</p>
     <p>Biot revient avec <b>deux sortes de preuves</b> : les pierres elles-mêmes, toutes semblables et semblables à celles tombées ailleurs, et les ${mot('témoignages', 'Ce que racontent les gens qui ont vu la scène.')} de très nombreuses personnes ${src('biotTemoins')}. Son rapport fait naître une nouvelle science, l'étude des ${mot('météorites', 'Les pierres venues de l\'espace et tombées sur la Terre.')} ${src('meteoritique')}.</p>
     <p>Chladni, dont on s'était moqué, avait raison ${src('chladniLivre')}.</p>
     <button class="montre" data-action="experience">Montre-moi le dossier de Biot</button>
     <div class="encadre retiens cache" data-quand="raison">Des gens « ordinaires » avaient vu juste, et les savants avaient tort. Ce qui a fait changer d'avis : <b>de nouvelles preuves</b>, rassemblées avec soin.</div>`,
  ],
  continents: [
    `<p>Regarde une carte du monde : la côte du Brésil a la forme d'un creux de l'Afrique. Hasard ?</p>
     <p>En ${an('wegener1912')}, <b>Alfred Wegener</b> ose dire que les continents étaient autrefois collés, puis se sont éloignés ${src('wegener1912')}. On appelle ça la ${mot('dérive des continents', 'L\'idée que les continents se déplacent, très lentement, à la surface de la Terre.')}.</p>
     <p>Lis les indices, pour et contre, et parie.</p>
     <button class="montre" data-action="indices">Montre-moi les indices</button>
     <div class="encadre cache" data-quand="pari">Pari noté ! Page suivante : ce qui s'est passé.</div>`,
    `<p>L'idée de Wegener est <b>rejetée pendant des années</b> : les preuves semblent insuffisantes, et surtout personne ne voit quelle force pourrait pousser les continents ${src('rejetee')}. Wegener ne verra pas son idée gagner.</p>
     <p>Et il s'était un peu trompé : il pensait ${n('vitesseWegener')} cm par an. Aujourd'hui on mesure environ ${n('vitesseVraie')} cm par an ${src('vitesseVraie')}, soit ${nombre(RAPPORT_VITESSE)} fois moins.</p>
     <p>Puis, dans les années ${an('annees1960')}, on étudie enfin le fond des océans. Marie Tharp et Bruce Heezen en dessinent les cartes ${src('tharp')}, et on découvre des <b>rayures magnétiques</b> ${src('zebre')}. En ${an('vine1963')}, Fred Vine et Drummond Matthews les expliquent ${src('vine1963')}.</p>
     <button class="montre" data-action="experience">Montre-moi le puzzle et les rayures</button>
     <div class="encadre retiens cache" data-quand="raison">Wegener avait raison sur l'essentiel, sans avoir l'explication. Il a fallu <b>de nouvelles preuves</b>, venues de <b>nouvelles mesures</b>. Et aujourd'hui encore, les forces qui poussent les plaques ne sont pas toutes bien comprises ${src('forcesMal')} : la science continue.</div>`,
  ],
  pluton: [
    `<p>Quand tes parents étaient petits, on apprenait à l'école qu'il y avait neuf planètes, la dernière étant Pluton. Aujourd'hui on dit ${n('huitPlanetes')}. Pluton a-t-elle disparu ?</p>
     <p>Non ! Lis les indices, et parie : qu'auraient dû faire les astronomes ?</p>
     <button class="montre" data-action="indices">Montre-moi les indices</button>
     <div class="encadre cache" data-quand="pari">Pari noté ! Page suivante : le vote.</div>`,
    `<p>En ${an('uai2006')}, l'${mot('Union astronomique internationale', 'L\'association qui réunit des astronomes du monde entier. Elle décide par exemple des noms des astres.')} écrit pour la première fois une vraie ${mot('définition', 'Une phrase qui dit exactement ce que veut dire un mot.')} du mot « planète », avec trois règles ${src('uai2006')}. Pluton respecte les deux premières, pas la troisième : elle devient une <b>planète naine</b> ${src('naine')}.</p>
     <p>Essaie les trois règles sur quelques astres, puis vote toi-même.</p>
     <button class="montre" data-action="experience">Montre-moi</button>
     <div class="encadre retiens cache" data-quand="raison">Pluton n'a pas changé : c'est <b>notre façon de ranger</b> les astres qui a changé. Une définition, ça se discute et ça se vote. Les sciences ont besoin de mots précis… même quand tout le monde n'est pas d'accord.</div>`,
  ],
  phlogistique: [
    `<p>Pourquoi le feu brûle-t-il ? Il y a plus de trois cents ans, la meilleure réponse des chimistes s'appelait le ${mot('phlogistique', 'Un « feu caché » imaginé par les chimistes : il serait dans tout ce qui brûle et s\'en irait pendant la combustion. On sait aujourd\'hui qu\'il n\'existe pas.')} ${src('phlogistique')}.</p>
     <p>Cette théorie expliquait beaucoup de choses ! Lis les indices et parie.</p>
     <button class="montre" data-action="indices">Montre-moi les indices</button>
     <div class="encadre cache" data-quand="pari">Pari noté ! Page suivante : la balance.</div>`,
    `<p>En ${an('lavoisier1774')}, <b>Antoine Lavoisier</b> chauffe de l'étain et du plomb dans des bocaux <b>fermés</b>, et pèse tout avec un très grand soin ${src('lavoisier1774')}. Fais ses pesées dans l'appli.</p>
     <button class="montre" data-action="experience">Montre-moi les pesées</button>
     <div data-quand="balance" class="cache"><p>Le métal ne perd pas un « feu caché » : il <b>prend une partie de l'air</b>. Cette partie de l'air, c'est l'${mot('oxygène', 'Un gaz de l\'air. C\'est lui que le feu utilise, et c\'est lui que nous respirons.')}. Joseph Priestley l'avait trouvé, mais il croyait que c'était de « l'air sans phlogistique » ${src('priestley')} !</p>
     <p>Même après ces expériences, beaucoup de chimistes ne sont pas convaincus ${src('pasAccepte')}. En ${an('reflexions1783')}, Lavoisier attaque la théorie en entier ${src('reflexions1783')}. Elle est abandonnée avant la fin du XVIIIe siècle ${src('abandonnee')}.</p></div>
     <div class="encadre retiens cache" data-quand="raison">Une théorie qui explique beaucoup de choses peut quand même être fausse. Ce qui l'a fait tomber : <b>des mesures très précises</b> et <b>une expérience bien pensée</b> (le bocal fermé).</div>`,
  ],
  generation: [
    `<p>Laisse un bol de soupe dehors quelques jours : il se trouble, des moisissures apparaissent. D'où viennent ces êtres vivants ? Pendant très longtemps, on a pensé qu'ils naissaient <b>tout seuls</b>. C'est la ${mot('génération spontanée', '« Spontané » veut dire « tout seul, sans qu\'on le provoque ». La génération spontanée : l\'idée que des êtres vivants naissent tout seuls de choses non vivantes.')} ${src('generation')}.</p>
     <button class="montre" data-action="indices">Montre-moi les indices</button>
     <div class="encadre cache" data-quand="pari">Pari noté ! Page suivante : les ballons de Pasteur.</div>`,
    `<p>Le problème de Spallanzani : s'il ferme le ballon, ses adversaires disent « la vie n'a pas pu apparaître parce qu'il manquait de l'air ». <b>Louis Pasteur</b> invente un ballon qui laisse entrer l'air… mais pas les poussières : le ballon à col de cygne ${src('colDeCygne')}.</p>
     <p>Parie pour chaque ballon, puis laisse passer le temps.</p>
     <button class="montre" data-action="experience">Montre-moi les ballons</button>
     <div data-quand="ballons" class="cache"><p>Pasteur reçoit en ${an('prix1862', 1)} le prix Alhumbert, ${n('prix1862', 0)} francs ${src('prix1862')}. Il dit (traduit) : « Jamais la doctrine de la génération spontanée ne se relèvera du coup que lui porte cette simple expérience. » ${src('pasteurPhrase')}</p>
     <p>Pas si simple : ses adversaires avaient parfois de bonnes raisons de douter ${src('objections')}. Par exemple, certaines bactéries résistent à l'ébullition ${src('spores')} ! Il a fallu d'autres savants, comme John Tyndall, pour régler la question.</p></div>
     <div class="encadre retiens cache" data-quand="raison">La bonne expérience est celle qui <b>sépare les deux idées</b> : avec le col de cygne, l'air entre (ça répond à l'objection), mais pas les poussières.</div>`,
  ],
  neptune: [
    `<p>Uranus tourne autour du Soleil. Avec les lois de Newton, on peut calculer où elle sera, année après année. Mais Uranus n'obéit pas tout à fait…</p>
     <p>Une petite différence entre un calcul et une mesure, c'est souvent un indice. Lis les trois explications possibles et parie.</p>
     <button class="montre" data-action="indices">Montre-moi les indices</button>
     <div class="encadre cache" data-quand="pari">Pari noté ! Page suivante : le calcul.</div>`,
    `<p>À partir de ${an('calculs1845')}, deux savants, <b>Urbain Le Verrier</b> à Paris et John Couch Adams en Angleterre, essaient chacun de calculer où se cache la planète qui tire sur Uranus ${src('calculs1845')}. C'est un calcul « à l'envers » : on connaît l'effet, on cherche la cause.</p>
     <p>Le ${n('galle23', 0)} septembre ${an('galle23', 1)}, Johann Galle reçoit la lettre de Le Verrier à Berlin, et regarde la nuit même ${src('galle23')}. Il lui écrit : « la planète dont vous avez calculé la place existe vraiment » ${src('galleLettre')}. On dira que Le Verrier a découvert une planète « du bout de sa plume » ${src('plume')}.</p>
     <button class="montre" data-action="experience">Montre-moi le calcul</button>
     <div data-quand="neptune" class="cache"><p>🤫 Le savais-tu ? Galilée avait dessiné Neptune en ${an('galilee1612')}, mais il l'avait prise pour une étoile ${src('galileeEtoile')}.</p>
     <p>⚠️ Et la suite est importante : en ${an('mercure1859')}, Le Verrier trouve que Mercure non plus n'obéit pas tout à fait ${src('mercure1859')}. Même méthode : il imagine une planète cachée, appelée Vulcain. On ne l'a <b>jamais trouvée</b>. L'explication était ailleurs : une nouvelle théorie de la gravitation, celle d'Einstein ${src('vulcain')}.</p></div>
     <div class="encadre retiens cache" data-quand="raison">Un modèle peut <b>prédire quelque chose qu'on n'a jamais vu</b>, et c'est une preuve très forte quand ça marche. Mais la même méthode peut rater : pour Mercure, ce n'était pas une planète cachée, c'était Newton qui ne suffisait plus.</div>`,
  ],
  ulcere: [
    `<p>Un ${mot('ulcère', 'Une petite plaie à l\'intérieur, par exemple dans l\'estomac. Ça fait mal au ventre.')} à l'estomac, ça fait mal. Pendant des dizaines d'années, les médecins sont sûrs de connaître la cause ${src('doctrine')}.</p>
     <p>Deux médecins australiens, <b>Robin Warren</b> et <b>Barry Marshall</b>, ne sont pas d'accord. Lis leurs indices, et parie.</p>
     <button class="montre" data-action="indices">Montre-moi les indices</button>
     <div class="encadre cache" data-quand="pari">Pari noté ! Page suivante : la boîte oubliée.</div>`,
    `<p>Les ${n('trente', 0)} premières boîtes ne donnent rien ${src('trente')}. Pourquoi ? Le laboratoire les jetait au bout de ${n('deuxJours')} jours, comme d'habitude. Un jour, trop occupé, il oublie la ${n('jeudiLundi')}e boîte de jeudi à lundi… et la bactérie apparaît ${src('jeudiLundi')} ! Elle pousse simplement <b>plus lentement</b> ${src('lente')}.</p>
     <button class="montre" data-action="experience">Montre-moi la boîte</button>
     <div data-quand="boite" class="cache"><p>Il fallait encore montrer que cette bactérie abîme l'estomac. En ${an('porcelets1984')}, Marshall décide de <b>tester sur lui-même</b> : il boit un bouillon contenant la bactérie ${src('porcelets1984')}. Quelques jours plus tard, les examens montrent que son estomac est irrité et que la bactérie s'y est installée ${src('jourHuit')}. Il se soigne ensuite avec des ${mot('antibiotiques', 'Des médicaments qui tuent les bactéries.')} ${src('antibiotiques')}.</p>
     <p>Son expérience, publiée en ${an('publie1985')} ${src('publie1985')}, montre que la bactérie abîme l'estomac. (Pour les ulcères eux-mêmes, il a fallu d'autres études ${src('pasUlcere')}.) En ${an('nobel2005')}, Marshall et Warren reçoivent le prix Nobel ${src('nobel2005')}.</p>
     <p class="encadre attention">⚠️ Ne fais jamais ce genre d'essai toi-même : Marshall était médecin, suivi par d'autres médecins. Aujourd'hui, les tests sur des personnes se font avec des règles très strictes.</p></div>
     <div class="encadre retiens cache" data-quand="raison">Parfois l'idée de tout le monde est fausse pendant des dizaines d'années. Ce qui l'a renversée : <b>une observation</b> (la bactérie au microscope), <b>de la patience</b> (la boîte oubliée) et <b>une expérience</b> (celle de Marshall, puis beaucoup d'autres).</div>`,
  ],
};

// ---------------------------------------------------------------------------------------------
//  Le livre
// ---------------------------------------------------------------------------------------------
const pagesHistoires = HISTOIRES.flatMap((h, i) => [
  {
    chapitre: 'Les enquêtes', titre: `${i + 1}. ${h.icone} ${h.titre}`, texte: TEXTES[h.id][0],
    entree(app, livre) {
      sceneEnquete(app, livre, h);
      // une carte d'une page quittée ne se retourne plus (sinon son message restait sur la page suivante)
      app.auto = () => app.cartes.forEach((c, k) => setTimeout(() => { if (c.isConnected) c.retourner(); }, k * 250));
    },
    actions: { indices(app) { app.auto(); } },
  },
  {
    chapitre: 'Les enquêtes', titre: `${h.icone} Ce qui s'est passé`, texte: TEXTES[h.id][1],
    entree(app, livre) { sceneResultat(app, livre, h); },
    actions: { experience(app) { app.experience.auto(); } },
  },
]);

export default {
  titre: 'Les savants qui avaient tort',
  sousTitre: 'sept enquêtes : comment la science se corrige',
  monter(zone) { return appliSimple(zone, 'hi-enquetes'); },
  pages: [
    {
      chapitre: 'Comprendre', titre: 'Même les grands savants se trompent',
      texte: `<p>Dans ce livre, tu vas rencontrer des savants qui <b>avaient tort</b>. Pas des savants bêtes : des gens très intelligents, qui avaient de bonnes raisons de penser ce qu'ils pensaient… et qui se sont trompés.</p>
        <p>Parfois, c'est l'inverse : un savant avait raison, et tous les autres pensaient qu'il avait tort.</p>
        <p>Ce qui est formidable, c'est la suite : à chaque fois, <b>quelque chose a fait changer d'avis</b> les savants. C'est ça, la force de la science : elle ne dit pas « j'ai toujours raison », elle dit « montre-moi les preuves, et je changerai d'avis ».</p>
        <p>Les sept enquêtes sont dans l'appli. Tu peux les faire dans l'ordre, ou choisir.</p>
        <button class="montre" data-action="sommaire">Montre-moi les enquêtes</button>`,
      entree(app, livre) { sceneSommaire(app, livre, { titre: '🔎 Les sept enquêtes', aide: 'Touche une enquête pour y aller. Un ✓ apparaît quand tu l\'as finie.' }); },
      actions: { sommaire(app) { app.zone.querySelector('.hi-sommaire').classList.add('brille'); } },
    },
    {
      chapitre: 'Comprendre', titre: 'Comment marche une enquête',
      texte: `<p>Chaque enquête se passe en deux pages :</p>
        <ol><li><b>Les indices.</b> Tu reçois ce que savaient les savants <i>à l'époque</i>, pas ce qu'on sait aujourd'hui. Essaie d'oublier ce que tu sais déjà !</li>
        <li><b>Ton pari.</b> D'après ces indices, qu'est-ce qui est vrai ? Dis sur quel indice tu t'appuies, puis verrouille : une seule réponse. Il n'y a pas de honte à se tromper : les meilleurs savants de l'époque se sont trompés aussi.</li>
        <li><b>Ce qui s'est passé.</b> Tu refais une petite expérience, un calcul ou un tri.</li>
        <li><b>Qu'est-ce qui a fait changer d'avis ?</b> Tu choisis dans la liste de l'appli.</li></ol>
        <p>Chaque fait est suivi de sa source, entre crochets : <a class="hi-source" href="#" onclick="return false">[Wikipédia…]</a>. Touche-la pour voir d'où vient l'information.</p>
        <button class="montre" data-action="raisons">Montre-moi les raisons de changer d'avis</button>`,
      entree(app) { sceneRaisons(app); },
      actions: { raisons(app) { app.auto(); } },
    },
    ...pagesHistoires,
    {
      chapitre: 'À retenir', titre: 'Le grand jeu de la frise',
      texte: `<p>Tu as fait les sept enquêtes (ou presque !). Elles se sont passées à des époques très différentes.</p>
        <div class="encadre defi">Remets dans l'ordre, de la plus ancienne à la plus récente, les sept fois où les savants ont changé d'avis. Range toute ta frise, puis vérifie-la une seule fois.</div>
        <button class="montre" data-action="frise">Montre-moi l'ordre</button>
        <div class="encadre retiens cache" data-quand="frise">La science se corrige depuis des siècles… et elle continue aujourd'hui ! Certaines idées d'aujourd'hui seront peut-être corrigées demain.</div>`,
      entree(app, livre) { sceneFrise(app, livre); },
      actions: { frise(app) { app.auto(); } },
    },
    {
      chapitre: 'À retenir', titre: 'Ce qu\'on retient',
      texte: `<div class="encadre retiens"><ul>
          <li>Se tromper fait partie de la science. Un savant qui se trompe avec de bons indices n'est pas bête.</li>
          <li>Ce qui fait changer d'avis : <b>de nouvelles preuves</b>, <b>une expérience bien pensée</b>, <b>de meilleures mesures</b>, <b>un calcul qui prédit</b>… ou <b>une nouvelle définition</b>.</li>
          <li>Un avis partagé par tous les savants n'est pas une preuve (les pierres de L'Aigle, les ulcères).</li>
          <li>Une idée juste sans explication peut attendre longtemps (Wegener).</li>
          <li>La même méthode peut réussir (Neptune) puis rater (Vulcain).</li></ul></div>
        <p>Pour aller plus loin : <a href="livre.html?l=science/etre-sur">Comment être sûr ?</a>, qui explique comment on décide qu'une idée est digne de confiance, et <a href="livre.html?l=science/boite-noire">La machine mystère</a>, pour mener toi-même une enquête.</p>
        <button class="montre" data-action="sommaire">Montre-moi mes enquêtes</button>`,
      entree(app, livre) { sceneSommaire(app, livre, { titre: '🏅 Tes enquêtes', aide: 'Les enquêtes avec un ✓ sont finies. Touche-en une pour la refaire.' }); },
      actions: { sommaire(app) { app.zone.querySelector('.hi-sommaire').classList.add('brille'); } },
    },
  ],
};
