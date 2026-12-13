// SPDX-License-Identifier: LGPL-3.0-or-later
// « Pourquoi les mythes ? » : expliquer le monde (tonnerre, feu, saisons, étoiles), des leçons dans les mythes,
// les légendes qui changent quand on les raconte (le jeu du téléphone), et inventer son propre mythe « pourquoi ».
import { el, echapper } from '../../../commun/outils.js';
import { avecLisMoi, rangeeChoix } from '../histoire/commun.js';
import { sourceHTML, OUTILS } from '../mythes/faits.js';
import { panneauCartes, boutonBD, fichesNommees } from '../mythes/commun.js';

export const EXPLICATIONS = [
  { id: 'tonnerre', icone: '⚡', nom: 'Le tonnerre', html: '<h3>⚡ Pourquoi le tonnerre gronde ?</h3><p>Pour les anciens peuples du Nord de l\'Europe, c\'était <b>Thor</b>, le dieu du tonnerre, avec son marteau Mjöllnir.</p>' },
  { id: 'feu', icone: '🔥', nom: 'Le feu', html: '<h3>🔥 D\'où vient le feu ?</h3><p>Pour les Grecs anciens, <b>Prométhée</b> a pris le feu des dieux sur l\'Olympe pour l\'offrir aux humains.</p><p><i>(Version adoucie : le mythe ancien est plus dur, on en garde l\'essentiel.)</i></p>' },
  { id: 'saisons', icone: '🍂', nom: 'Les saisons', html: '<h3>🍂 Pourquoi y a-t-il des saisons ?</h3><p>Les Grecs racontaient le mythe de <b>Perséphone</b>, qui explique l\'alternance des saisons : les saisons froides où rien ne pousse, et les saisons chaudes où tout refleurit.</p><p><i>(Version adoucie : le mythe ancien est plus dur, on en garde l\'essentiel.)</i></p>' },
  { id: 'araignee', icone: '🕷️', nom: 'L\'araignée', html: '<h3>🕷️ Pourquoi l\'araignée tisse ?</h3><p><b>Arachné</b>, une tisseuse très douée, défia la déesse Minerve à un concours de tissage… et fut changée en araignée. Elle tisse depuis !</p>' },
  { id: 'etoiles', icone: '✨', nom: 'Les étoiles', html: '<h3>✨ Pourquoi ces dessins dans le ciel ?</h3><p>Les Grecs voyaient dans la <b>Grande Ourse</b> la nymphe Callisto, changée en ourse puis placée dans le ciel par Zeus. La page suivante te la montre.</p>' },
  { id: 'monde', icone: '🌍', nom: 'Le monde', html: '<h3>🌍 D\'où vient le monde ?</h3><p>Presque tous les peuples ont des mythes qui racontent l\'origine du monde, des animaux, des plantes et des humains. Les grands les appellent des <b>mythes de création</b>.</p>' },
];

export const LECONS = [
  { id: 'pandore', icone: '🏺', nom: 'Pandore', html: '<h3>🏺 Pandore</h3><p>Zeus confie à Pandore une jarre et lui interdit de l\'ouvrir. Poussée par la curiosité, elle l\'ouvre… et tous les malheurs s\'en échappent. On dit « la boîte de Pandore », mais c\'était en fait une jarre !</p><p><i>(Version adoucie : le mythe ancien est plus dur, on en garde l\'essentiel.)</i></p><p class="hs-dit">Une leçon possible : certaines choses, une fois lâchées, ne se rattrapent plus.</p>' },
  { id: 'arachne', icone: '🕸️', nom: 'Arachné', html: '<h3>🕸️ Arachné</h3><p>Elle tissait mieux que personne et défia une déesse.</p><p class="hs-dit">Une leçon possible : attention à l\'orgueil… Mais certains lecteurs d\'aujourd\'hui trouvent qu\'Arachné avait le droit d\'être fière de son talent. Et toi ?</p>' },
  { id: 'troie', icone: '🐴', nom: 'Le cheval de Troie', html: '<h3>🐴 Le cheval de Troie</h3><p>Les Grecs laissent sur la plage un grand cheval de bois… creux, avec des guerriers cachés dedans. Les Troyens le font entrer dans leur ville.</p><p class="hs-dit">Une leçon possible : la ruse peut battre la force. Et méfie-toi des cadeaux trop beaux ! (Aujourd\'hui, on appelle « cheval de Troie » un virus informatique déguisé.)</p>' },
  { id: 'anansi', icone: '🕷️', nom: 'Anansi', html: '<h3>🕷️ Anansi l\'araignée</h3><p>Dans les contes des Ashanti du Ghana, Anansi est une araignée qui agit comme un humain. Petite mais très maligne, elle se sort de tout par la ruse. Ses histoires ont voyagé jusqu\'aux Caraïbes.</p><p class="hs-dit">Une leçon possible : être malin vaut mieux qu\'être grand et fort.</p>' },
  { id: 'corbeau', icone: '🧀', nom: 'Le Corbeau et le Renard', html: '<h3>🧀 Le Corbeau et le Renard</h3><p>La morale est écrite noir sur blanc : « tout flatteur vit aux dépens de celui qui l\'écoute ».</p><p class="hs-dit">Dans les fables, la leçon est dite ; dans les mythes, on doit souvent la deviner.</p>' },
];

// Le jeu du téléphone : chaque version change un peu (les changements sont entre ** **)
export const TELEPHONES = [
  { id: 'poisson', titre: '🐟 Le gros poisson', versions: [
    'Hier, un pêcheur a vu un gros poisson dans le fleuve.',
    'Hier, un pêcheur a vu un **énorme** poisson dans le fleuve.',
    '**La semaine dernière**, un pêcheur a vu un énorme poisson **avec des pattes** dans le fleuve.',
    'La semaine dernière, **trois pêcheurs** ont vu un énorme poisson avec des pattes **sortir du** fleuve.',
    '**Il y a longtemps**, trois pêcheurs ont vu un **monstre** à pattes sortir du fleuve **et renverser leur barque**.',
    'Il y a très longtemps, un **dragon à six pattes** sortait du fleuve **chaque nuit**, et toute la ville tremblait.',
    '**On raconte qu\'autrefois**, un dragon à six pattes vivait dans le fleuve… **et chaque année, on fait une fête pour s\'en souvenir !**',
  ] },
  { id: 'chat', titre: '🐈 Le chat de la boulangère', versions: [
    'La boulangère a un chat qui dort toujours sur le four.',
    'La boulangère a un chat qui dort **toute la journée** sur le four.',
    'La boulangère a un chat **magique** qui dort sur le four **et garde le pain chaud**.',
    '**Grâce à son chat magique**, la boulangère fait le meilleur pain **du pays**.',
    'Le chat de la boulangère **parle** : c\'est lui qui lui a donné **la recette secrète**.',
    '**Autrefois**, un chat qui parlait a offert au village **la recette du pain doré**.',
    '**C\'est pourquoi**, dans ce village, chaque boulangerie a un chat… **et on dit merci au chat** avant de manger son pain !',
  ] },
  { id: 'chene', titre: '🌳 Le vieux chêne', versions: [
    'Un soir d\'orage, la foudre est tombée sur le vieux chêne de la colline.',
    'Un soir d\'orage, la foudre est tombée **trois fois** sur le vieux chêne de la colline.',
    'La foudre est tombée trois fois sur le vieux chêne, **et il est toujours debout**.',
    '**Rien ne peut abattre** le vieux chêne : **la foudre elle-même a abandonné**.',
    '**Le géant du ciel** a lancé trois éclairs sur le chêne, **mais le chêne a tenu bon**.',
    '**Depuis**, le géant du ciel **respecte** le chêne de la colline.',
    '**Les anciens disent** que le chêne est **le gardien de la colline**, et on y accroche des rubans chaque printemps.',
  ] },
];
export const marquer = (t) => echapper(t).replace(/\*\*([^*]+)\*\*/g, '<mark>$1</mark>');

export const POURQUOI = [
  { id: 'lune', q: 'Pourquoi la lune change-t-elle de forme ?', avant: 'la lune était toujours pleine et ronde', apres: 'C\'est pourquoi, depuis ce jour, la lune change de forme chaque nuit.' },
  { id: 'chat', q: 'Pourquoi le chat ronronne-t-il ?', avant: 'les chats ne faisaient aucun bruit', apres: 'C\'est pourquoi, depuis ce jour, les chats ronronnent.' },
  { id: 'mer', q: 'Pourquoi la mer est-elle salée ?', avant: 'la mer était douce comme l\'eau de pluie', apres: 'C\'est pourquoi, depuis ce jour, la mer est salée.' },
  { id: 'arc', q: 'Pourquoi l\'arc-en-ciel apparaît-il après la pluie ?', avant: 'après la pluie, le ciel restait tout gris', apres: 'C\'est pourquoi, depuis ce jour, l\'arc-en-ciel apparaît après la pluie.' },
  { id: 'zebre', q: 'Pourquoi les zèbres ont-ils des rayures ?', avant: 'les zèbres étaient tout blancs', apres: 'C\'est pourquoi, depuis ce jour, les zèbres ont des rayures.' },
];
/** Les 5 étapes d'un mythe « pourquoi » (les phrases du milieu sont celles de l'enfant) */
export function etapesMythe(p, milieu = {}) {
  return [
    { nom: 'Situation initiale', texte: `Il y a très, très longtemps, ${p.avant}.` },
    { nom: 'Élément perturbateur', texte: (milieu.ep || '').trim() || 'Un jour…' },
    { nom: 'Péripéties', texte: (milieu.pe || '').trim() || 'Alors…' },
    { nom: 'Élément de résolution', texte: (milieu.er || '').trim() || 'Finalement…' },
    { nom: 'Situation finale', texte: p.apres },
  ];
}

// La Grande Ourse : les 7 étoiles brillantes (position approximative pour le dessin) et le contour de l'ourse
const ETOILES = [[300, 150, 'Dubhe'], [306, 205, 'Merak'], [236, 222, 'Phecda'], [222, 172, 'Megrez'], [168, 160, 'Alioth'], [120, 158, 'Mizar'], [66, 186, 'Alkaid']];
function ciel(ourse) {
  const fond = [];
  for (let i = 0; i < 70; i++) fond.push(`<circle cx="${(i * 89) % 400}" cy="${(i * 47) % 300}" r="${i % 4 ? 0.8 : 1.4}" fill="#fff" opacity=".6"/>`);
  const trait = ETOILES.slice(0, 4).map((e) => e.slice(0, 2).join(',')).join(' ') + ' 300,150';
  const queue = ETOILES.slice(3).map((e) => e.slice(0, 2).join(',')).join(' ');
  return `<svg class="my-ciel" viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="La Grande Ourse">
    <rect width="400" height="300" fill="#141a3a"/>${fond.join('')}
    ${ourse ? '<path d="M300 150 q40 -10 60 20 q10 30 -10 60 l10 50 h-18 l-8 -40 q-30 10 -60 0 l-5 40 h-18 l5 -50 q-20 -30 -30 -40 q-60 -10 -160 30" fill="none" stroke="#f6eec0" stroke-width="2" stroke-dasharray="5 4" opacity=".8"/>' : ''}
    <polyline points="${trait}" fill="none" stroke="#9fb8ff" stroke-width="1.5"/><polyline points="${queue}" fill="none" stroke="#9fb8ff" stroke-width="1.5"/>
    ${ETOILES.map(([x, y, n]) => `<circle cx="${x}" cy="${y}" r="5" fill="#fff8d0"/><text x="${x}" y="${y - 10}" font-size="11" fill="#cfd8ff" text-anchor="middle">${n}</text>`).join('')}
  </svg>`;
}

function monter(zone, livre) {
  const app = { milieu: {} };
  const scene = el('div', { class: 'hs-scene' });
  zone.append(scene);
  app.explications = (id = 'tonnerre') => { const p = panneauCartes(EXPLICATIONS, { colonnes: 130, surChoix: (c) => livre.signaler('explication', c.id) }); scene.replaceChildren(p.racine); p.choisir(id); };
  app.ciel = (ourse = false) => {
    const cadre = el('div', { class: 'my-ciel-cadre', html: ciel(ourse) });
    scene.replaceChildren(el('div', { class: 'my-panneau' }, cadre,
      el('button', { type: 'button', class: ourse ? 'actif' : 'principal', 'data-role': 'ourse', onclick: () => { app.ciel(!ourse); livre.signaler('ourse', !ourse); } }, ourse ? '✨ Cacher l\'ourse' : '🐻 Montrer l\'ourse')));
  };
  app.lecons = (id = 'pandore') => { const p = panneauCartes(LECONS, { colonnes: 140 }); scene.replaceChildren(p.racine); p.choisir(id); };
  app.telephone = (id = 'poisson') => {
    const t = TELEPHONES.find((x) => x.id === id);
    let n = 0;
    const liste = el('ol', { class: 'my-telephone', start: '0' });
    const bouton = el('button', { type: 'button', class: 'principal grand', 'data-role': 'raconter', onclick: () => app.raconter() }, '🗣️ Raconter à la personne suivante');
    const dessiner = () => {
      liste.replaceChildren(...t.versions.slice(0, n + 1).map((v, i) => el('li', { html: `<span class="my-qui">${i === 0 ? '👂 Ce qui s\'est passé' : `🗣️ Personne ${i}`}</span> ${marquer(v)}` })));
      bouton.disabled = n >= t.versions.length - 1;
      if (n >= t.versions.length - 1) { livre.signaler('telephone-fini', id); livre.reussir('telephone'); }
    };
    app.raconter = () => { if (n < t.versions.length - 1) { n++; dessiner(); } return n; };
    scene.replaceChildren(el('div', { class: 'my-panneau' },
      rangeeChoix(TELEPHONES.map((x) => [x.id, x.titre]), id, (v) => app.telephone(v)), bouton, liste));
    dessiner();
  };
  app.inventer = (id = app.pourquoi || 'lune') => {
    app.pourquoi = id;
    const p = POURQUOI.find((x) => x.id === id);
    const fiches = fichesNommees();
    const champ = (cle, label, aide) => {
      const t = el('textarea', { rows: '2', maxlength: '200', 'data-etape': cle, placeholder: aide, oninput: () => { app.milieu[cle] = t.value; } });
      t.value = app.milieu[cle] || '';
      return el('div', { class: 'hs-plan-etape', style: { '--c': '#c2477f' } }, el('label', { class: 'hs-case-nom' }, label, t));
    };
    scene.replaceChildren(el('div', { class: 'my-panneau' },
      el('div', { class: 'hs-etiquette' }, 'Choisis ta question :'),
      rangeeChoix(POURQUOI.map((x) => [x.id, x.q]), id, (v) => app.inventer(v)),
      el('div', { class: 'hs-plan' },
        el('div', { class: 'hs-plan-etape', style: { '--c': '#3a8fd0' } }, el('p', {}, `Il y a très, très longtemps, ${p.avant}.`)),
        champ('ep', 'Un jour…', 'Un jour, quelqu\'un ou quelque chose arrive…'),
        champ('pe', 'Alors…', 'Que se passe-t-il ? Qui essaie quoi ?'),
        champ('er', 'Finalement…', 'Comment ça se règle ?'),
        el('div', { class: 'hs-plan-etape', style: { '--c': '#2e8b57' } }, el('p', {}, p.apres))),
      boutonBD(() => etapesMythe(p, app.milieu), () => ({ titre: p.q, fiche: fiches[fiches.length - 1] || null, decor: 'nuit' }))));
  };
  return app;
}

export default avecLisMoi({
  titre: 'Pourquoi les mythes ?',
  sousTitre: 'expliquer le monde, transmettre, transformer',
  monter,
  pages: [
    { chapitre: 'Expliquer', titre: 'Pour expliquer le monde',
      texte: `<p>Avant les sciences, comment expliquer le tonnerre, le feu, les saisons ? Les humains ont inventé des <b>mythes</b> : des histoires imaginaires qui expliquent le monde et la vie des humains.</p>
        <p>Beaucoup racontent l'origine du monde, des animaux, des plantes et des humains.</p>
        <p>Aujourd'hui, les sciences expliquent le tonnerre autrement… mais les mythes restent de magnifiques histoires.</p>
        ${sourceHTML('mytheDef', 'mytheOrigine', 'thor', 'thorMarteau', 'promethee', 'mytheSaisons', 'arachne')}`,
      entree(app) { app.explications(); } },
    { chapitre: 'Expliquer', titre: 'Des histoires dans le ciel',
      texte: `<p>En reliant les étoiles, les humains ont dessiné des figures dans le ciel : les <b>constellations</b>.</p>
        <p>L'<b>Ours</b> est la plus vieille figure du ciel de l'hémisphère Nord. Pour les Grecs, Zeus a changé la nymphe Callisto en Grande Ourse et son fils Arcas en Petite Ourse, qui tournent pour toujours autour du pôle Nord.</p>
        <p>Appuie pour voir l'ourse dessinée autour des sept étoiles les plus brillantes.</p>
        ${sourceHTML('ourseVieille', 'ourseCallisto')}`,
      entree(app) { app.ciel(false); } },
    { chapitre: 'Transmettre', titre: 'Des leçons dans les histoires',
      texte: `<p>Les mythes et les fables transmettent aussi des <b>valeurs</b> : ce qu'un peuple trouve important, ce qu'il admire, ce dont il se méfie.</p>
        <p>Touche les cartes. Remarque : la leçon n'est pas toujours dite, et chacun peut en voir une différente !</p>
        ${sourceHTML('pandoreJarre', 'pandoreBoite', 'pandoreCuriosite', 'arachne', 'troie', 'troieRuse', 'anansi', 'anansiCaraibes', 'corbeauMorale')}`,
      entree(app) { app.lecons(); } },
    { chapitre: 'Transformer', titre: 'Une légende, ça change',
      texte: `<p>Une légende est racontée, puis <b>transmise de bouche à oreille</b>… et à chaque fois, elle change un peu.</p>
        <p>C'est comme le <b>jeu du téléphone</b> : on murmure un message à l'oreille de son voisin, qui le murmure au suivant… À la fin, le message n'est plus du tout le même !</p>
        <p>Appuie sur 🗣️ et regarde l'histoire grandir. Les mots surlignés ont changé.</p>
        <p data-quand="telephone-fini" class="cache encadre">Ce n'est qu'un jeu : on ne sait pas comment chaque légende est née. Mais tu vois comment un petit fait peut devenir un dragon !</p>
        ${sourceHTML('legendeOral', 'telephone')}`,
      entree(app) { app.telephone(); } },
    { chapitre: 'À toi', titre: 'Invente ton mythe',
      texte: `<p>À ton tour d'inventer un mythe qui explique « pourquoi » !</p>
        <p>Le début et la fin sont déjà écrits : à toi d'inventer ce qui s'est passé entre les deux. Puis fais-en une BD.</p>
        <p>Les mythes du monde entier commencent souvent par « Il y a très longtemps… » et finissent par « C'est pourquoi, depuis ce jour… ».</p>${OUTILS}`,
      entree(app) { app.inventer(); } },
  ],
});
