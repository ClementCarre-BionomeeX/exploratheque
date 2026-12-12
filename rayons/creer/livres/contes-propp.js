// SPDX-License-Identifier: LGPL-3.0-or-later
// « Les cartes des contes » : les fonctions de Vladimir Propp (simplifiées en 8 cartes à tirer pour fabriquer un conte,
// qui devient une BD), ses 7 personnages, et la classification des contes-types (Aarne-Thompson-Uther) : Cendrillon partout.
import { el, echapper } from '../../../commun/outils.js';
import { avecLisMoi } from '../histoire/commun.js';
import { sourceHTML, OUTILS } from '../mythes/faits.js';
import { panneauCartes, boutonBD, fichesNommees } from '../mythes/commun.js';

// Les 8 cartes (d'après les 31 fonctions de Propp, regroupées). La carte « réparation » dépend du manque tiré.
export const FONCTIONS = [
  { id: 'manque', nom: 'Le manque ou le méfait', propp: 'fonction 8', icone: '💔', couleur: '#d07a00', cartes: [
    { t: 'Un matin, la source du village s\'arrête de couler.', reparation: 'La source se remet à couler, plus claire que jamais.' },
    { t: 'Un dragon emporte la couronne de la reine.', reparation: 'La couronne retrouve sa place sur la tête de la reine.' },
    { t: 'La petite sœur {dH} se perd dans la forêt.', reparation: 'La petite sœur est retrouvée, saine et sauve.' },
    { t: 'Le soleil ne se lève plus sur le royaume.', reparation: 'Le soleil se lève à nouveau, et tout le monde danse.' },
  ] },
  { id: 'depart', nom: 'Le départ', propp: 'fonction 11', icone: '🎒', couleur: '#c2477f', cartes: [
    { t: '{H} prend son sac et part sur la route.' }, { t: '{H} promet de tout réparer et quitte la maison.' },
    { t: '{H}, {le} plus jeune de trois enfants, part alors que tout le monde se moque {deLui}.' }, { t: '{Il} part la nuit, guidé{e} par une étoile.' },
  ] },
  { id: 'epreuve', nom: 'L\'épreuve du donateur', propp: 'fonctions 12-13', icone: '🧓', couleur: '#c2477f', cartes: [
    { t: 'Une vieille femme lui demande de partager son pain. {Il} accepte.' }, { t: 'Un renard pris dans un piège l\'appelle à l\'aide. {Il} le libère.' },
    { t: 'Un géant lui pose trois devinettes. {Il} trouve les trois réponses.' }, { t: 'Une fourmi lui demande de l\'aider à traverser la rivière. {Il} lui tend une feuille.' },
  ] },
  { id: 'don', nom: 'Le don magique', propp: 'fonction 14', icone: '✨', couleur: '#c2477f', cartes: [
    { t: 'En échange, {il} reçoit des bottes qui font des pas de géant.' }, { t: '{Il} reçoit une plume magique qui appelle les oiseaux.' },
    { t: 'On lui donne une pomme qui rend invisible.' }, { t: '{Il} reçoit un petit cheval qui parle.' },
  ] },
  { id: 'combat', nom: 'Le combat… ou la ruse', propp: 'fonctions 15-16', icone: '⚔️', couleur: '#c2477f', cartes: [
    { t: 'Arrivé{e} au château, {il} affronte le dragon.' }, { t: '{Il} trompe l\'ogre en lui faisant croire qu\'{il} est plus grand{e} que lui.' },
    { t: 'Par une ruse, {il} fait tomber le voleur dans son propre piège.' }, { t: '{Il} bat la sorcière à un concours d\'énigmes.' },
  ] },
  { id: 'reparation', nom: 'La victoire', propp: 'fonctions 18-19', icone: '🏆', couleur: '#7d4fb3', cartes: [] },
  { id: 'retour', nom: 'Le retour poursuivi', propp: 'fonctions 20-22', icone: '🏃', couleur: '#2e8b57', cartes: [
    { t: 'Sur le chemin du retour, on {le} poursuit, mais {il} lance un peigne qui devient une forêt.' }, { t: '{Il} rentre, poursuivi{e} par une tempête, et se cache dans un arbre creux.' },
    { t: '{Il} rentre en secret, déguisé{e}.' }, { t: '{Il} revient… mais un faux héros prétend avoir tout fait à sa place !' },
  ] },
  { id: 'recompense', nom: 'La reconnaissance et la récompense', propp: 'fonctions 25-31', icone: '👑', couleur: '#2e8b57', cartes: [
    { t: 'Tout le monde reconnaît {leVrai} grâce à la marque qu\'{il} porte.' }, { t: '{Il} devient {roi} du royaume.' },
    { t: 'On fait une fête de trois jours et trois nuits.' }, { t: '{H} rentre chez {soi}, plus sage qu\'avant.' },
  ] },
];

const GENRES = {
  il: { H: 'Le héros', dH: 'du héros', il: 'il', Il: 'Il', e: '', le: 'le', deLui: 'de lui', leVrai: 'le vrai héros', roi: 'le roi', soi: 'lui' },
  elle: { H: 'L\'héroïne', dH: 'de l\'héroïne', il: 'elle', Il: 'Elle', e: 'e', le: 'la', deLui: 'd\'elle', leVrai: 'la vraie héroïne', roi: 'la reine', soi: 'elle' },
};
const accorder = (t, genre) => t.replace(/\{(\w+)\}/g, (_, k) => GENRES[genre][k] ?? k);

/** Tire un conte : une carte par fonction (sauf les gardées) ; hasard() dans [0, 1[ */
export function tirerConte(actuel = {}, gardees = {}, hasard = Math.random) {
  const r = { genre: actuel.genre && Object.values(gardees).some(Boolean) ? actuel.genre : (hasard() < 0.5 ? 'elle' : 'il') };
  for (const f of FONCTIONS) {
    if (f.id === 'reparation') continue;
    r[f.id] = gardees[f.id] && actuel[f.id] != null ? actuel[f.id] : Math.floor(hasard() * f.cartes.length);
  }
  return r;
}
/** Les phrases du conte tiré */
export function phrasesConte(t) {
  const g = t.genre || 'elle';
  return FONCTIONS.map((f) => ({ id: f.id, nom: f.nom, texte: accorder(f.id === 'reparation' ? FONCTIONS[0].cartes[t.manque].reparation : f.cartes[t[f.id]].t, g) }));
}

export const PERSONNAGES_PROPP = [
  { id: 'agresseur', icone: '🐉', nom: 'L\'agresseur', html: '<h3>🐉 L\'agresseur (le méchant)</h3><p>Celui qui commet le méfait.</p>' },
  { id: 'donateur', icone: '🧓', nom: 'Le donateur', html: '<h3>🧓 Le donateur</h3><p>Il met le héros à l\'épreuve, puis lui donne l\'objet ou l\'aide magique.</p>' },
  { id: 'auxiliaire', icone: '🐴', nom: 'L\'auxiliaire', html: '<h3>🐴 L\'auxiliaire</h3><p>L\'aide magique : un cheval, une fée, un anneau, une épée, un violon qui joue tout seul…</p>' },
  { id: 'princesse', icone: '👸', nom: 'La princesse', html: '<h3>👸 La princesse (ou son père)</h3><p>L\'« objet de la quête » : ce que le héros cherche. Dans nos histoires, ça peut être n\'importe quoi ou n\'importe qui !</p>' },
  { id: 'mandateur', icone: '📜', nom: 'Le mandateur', html: '<h3>📜 Le mandateur</h3><p>Celui qui envoie le héros en mission.</p>' },
  { id: 'heros', icone: '🦸', nom: 'Le héros', html: '<h3>🦸 Le héros ou l\'héroïne</h3><p>Celui qui part, passe les épreuves et répare le méfait.</p>' },
  { id: 'fauxheros', icone: '🤥', nom: 'Le faux héros', html: '<h3>🤥 Le faux héros</h3><p>Il essaie de se faire passer pour le héros et de voler sa récompense, pendant que le vrai n\'est pas encore revenu.</p>' },
];

export const CENDRILLONS = [
  { id: 'rhodopis', icone: '🦅', nom: 'Rhodopis (Égypte, Antiquité)', html: '<h3>🦅 Rhodopis</h3><p>Une très vieille histoire, racontée par des auteurs grecs de l\'Antiquité : pendant que Rhodopis se baigne, un aigle emporte une de ses chaussures et s\'envole jusqu\'à la ville de Memphis…</p>' },
  { id: 'yexian', icone: '🏮', nom: 'Yexian (Chine, IXe siècle)', html: '<h3>🏮 Yexian</h3><p>Une histoire tirée d\'un livre chinois écrit il y a plus de mille ans, au IXe siècle. Elle a de nombreuses ressemblances avec Cendrillon, dont un tout petit pied.</p>' },
  { id: 'basile', icone: '🐈', nom: 'La gatta Cenerentola (Basile)', html: '<h3>🐈 La gatta Cenerentola</h3><p>La version de l\'écrivain italien Giambattista Basile. Le titre veut dire « la chatte Cendrillon ».</p>' },
  { id: 'perrault', icone: '👠', nom: 'Cendrillon (Perrault)', html: '<h3>👠 Cendrillon ou la Petite Pantoufle de verre</h3><p>La version de Charles Perrault, avec la marraine fée, la citrouille-carrosse et la pantoufle de verre.</p>' },
  { id: 'grimm', icone: '🌳', nom: 'Aschenputtel (Grimm)', html: '<h3>🌳 Aschenputtel</h3><p>La version des frères Grimm, qui ont recueilli des contes populaires.</p>' },
];

function monter(zone, livre) {
  const app = { tirage: null, gardees: {} };
  const scene = el('div', { class: 'hs-scene' });
  zone.append(scene);

  app.liste = () => {
    scene.replaceChildren(el('div', { class: 'my-panneau' }, el('div', { class: 'my-frise' }, ...FONCTIONS.map((f, i) => el('div', { class: 'my-etape', style: { '--c': f.couleur } },
      el('b', {}, String(i + 1)), el('span', {}, `${f.icone} ${f.nom}`), el('small', { class: 'hs-dit' }, `Propp : ${f.propp}`))))));
  };

  app.tirer = (hasard) => {
    app.tirage = tirerConte(app.tirage || {}, app.gardees, hasard);
    app.dessinerTirage(true);
    livre.signaler('tirage', app.tirage); livre.reussir('tirage');
    return app.tirage;
  };
  app.dessinerTirage = (anime) => {
    const phrases = app.tirage ? phrasesConte(app.tirage) : null;
    const cartes = el('div', { class: 'my-tirage' }, ...FONCTIONS.map((f, i) => el('div', { class: `my-carte-conte${anime && !app.gardees[f.id] ? ' roule' : ''}${app.gardees[f.id] ? ' gardee' : ''}`, 'data-fonction': f.id, style: { '--c': f.couleur } },
      el('div', { class: 'hs-etiquette' }, `${i + 1}. ${f.icone} ${f.nom}`), el('p', {}, phrases ? phrases[i].texte : '?'),
      f.id === 'reparation' ? el('small', { class: 'hs-dit' }, 'suit le manque') : el('button', { type: 'button', class: 'petit', 'aria-pressed': app.gardees[f.id] ? 'true' : 'false', onclick: () => { app.gardees[f.id] = !app.gardees[f.id]; app.dessinerTirage(false); } }, app.gardees[f.id] ? '🔒 Gardée' : '🔓 Garder'))));
    const fiches = fichesNommees();
    scene.replaceChildren(el('div', { class: 'my-panneau' },
      el('div', { class: 'rangee' }, el('button', { type: 'button', class: 'principal grand', 'data-role': 'tirer', onclick: () => app.tirer() }, '🃏 Tirer les cartes'),
        phrases ? boutonBD(() => phrasesConte(app.tirage), () => ({ titre: 'Mon conte', fiche: fiches[fiches.length - 1] || null, decor: 'chateau' })) : ''),
      cartes,
      phrases ? el('div', { class: 'hs-lecture' }, el('div', { class: 'hs-etiquette' }, '📖 Ton conte :'), el('p', {}, phrases.map((p) => p.texte).join(' '))) : ''));
  };

  app.personnages = () => { const p = panneauCartes(PERSONNAGES_PROPP, { colonnes: 140 }); scene.replaceChildren(p.racine); p.choisir('donateur'); };
  app.cendrillons = () => {
    const p = panneauCartes(CENDRILLONS, { colonnes: 170, surChoix: (c) => livre.signaler('version', c.id) });
    scene.replaceChildren(el('div', { class: 'my-panneau' }, el('div', { class: 'my-atu' }, '🏷️ Conte-type ATU 510 A : « l\'héroïne persécutée »'), p.racine));
    p.choisir('perrault');
  };
  return app;
}

export default avecLisMoi({
  titre: 'Les cartes des contes',
  sousTitre: 'les fonctions de Propp, les contes-types',
  monter,
  pages: [
    { chapitre: 'Propp', titre: 'Le savant qui démontait les contes',
      texte: `<p>En 1928, un chercheur russe, <b>Vladimir Propp</b>, a étudié plus d'une centaine de contes merveilleux russes. Il a enlevé tout ce qui change d'un conte à l'autre (les noms, les décors) pour ne garder que les <b>actions</b> importantes. Il les a appelées des <span class="mot" data-def="L'action d'un personnage, vue par ce qu'elle apporte à l'histoire (partir, recevoir un objet magique, combattre…).">fonctions</span>.</p>
        <p>Il en a trouvé <b>31</b>, et elles arrivent toujours dans le <b>même ordre</b> (même si tous les contes ne les ont pas toutes).</p>
        ${sourceHTML('propp1928', 'proppCent', 'proppFonction', 'propp31', 'proppOrdre')}`,
      entree(app) { app.liste(); } },
    { chapitre: 'Propp', titre: '8 cartes pour un conte',
      texte: `<p>On a regroupé les 31 fonctions en <b>8 cartes</b>. Un conte merveilleux part d'un <b>manque</b> ou d'un <b>méfait</b> : quelque chose manque, ou un méchant a fait du tort.</p>
        <p>Puis le héros part, rencontre un <b>donateur</b> qui le met à l'épreuve et lui donne une aide magique, combat (ou ruse !), répare le méfait, rentre, et il est reconnu.</p>
        ${sourceHTML('proppMefait', 'proppListe')}`,
      entree(app) { app.liste(); } },
    { chapitre: 'Propp', titre: 'Tire les cartes',
      texte: `<p>Appuie sur <b>🃏 Tirer les cartes</b> : un conte se fabrique tout seul ! Garde les cartes qui te plaisent et retire les autres.</p>
        <p>Quand ton conte te plaît, transforme-le en BD : 8 cases, une par carte. Tu pourras tout changer dans l'atelier.</p>${OUTILS}`,
      entree(app) { app.dessinerTirage(false); } },
    { chapitre: 'Propp', titre: 'Les 7 personnages des contes',
      texte: `<p>Propp a aussi remarqué que les fonctions se répartissent entre <b>7 sortes de personnages</b> : l'agresseur, le donateur, l'auxiliaire, la princesse (l'objet de la quête), le mandateur, le héros et le faux héros.</p>
        <p>Tu reconnais les <a href="livre.html?l=creer/histoire-obstacle#p4">adjuvants et opposants</a> de Greimas ? Les savants ont souvent décrit les mêmes choses avec des noms différents.</p>
        ${sourceHTML('proppSept')}`,
      entree(app) { app.personnages(); } },
    { chapitre: 'Partout', titre: 'Le même conte partout dans le monde',
      texte: `<p>D'autres chercheurs ont rangé les contes populaires par <b>contes-types</b>, avec un numéro : c'est la classification <b>Aarne-Thompson-Uther</b> (ATU), commencée par le Finlandais Antti Aarne (première édition en 1910), complétée par Stith Thompson en 1927 et 1961, puis par Hans-Jörg Uther en 2004.</p>
        <p>Cendrillon porte le numéro <b>510 A</b>. Il en existe une multitude de versions dans le monde : touche les cartes !</p>
        ${sourceHTML('atu', 'atu1910', 'atuVariantes', 'cendrillon510', 'cendrillonVersions', 'cendrillonMonde', 'yexian', 'yexianPied', 'rhodopis')}`,
      entree(app) { app.cendrillons(); } },
    { chapitre: 'Partout', titre: 'Des familles de contes',
      texte: `<p>Un même conte voyage, change un peu à chaque pays, à chaque époque, et donne des « cousins ». Un peu comme les êtres vivants, qui ont des ancêtres communs : va voir <a href="livre.html?l=vivant/arbre-du-vivant">l'arbre du vivant</a> !</p>
        <p>Les numéros servent à retrouver les cousins d'un conte et à comparer leurs <b>variantes</b>.</p>
        ${OUTILS}`,
      entree(app) { app.cendrillons(); } },
  ],
});
