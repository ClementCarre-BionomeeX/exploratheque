// SPDX-License-Identifier: LGPL-3.0-or-later
// « Conte, fable, mythe, légende, épopée » : ce qui distingue ces cinq familles d'histoires, avec un exemple raconté
// simplement pour chacune (textes du domaine public, racontés avec nos mots), puis un quiz « Quelle famille ? ».
import { el } from '../../../commun/outils.js';
import { avecLisMoi } from '../histoire/commun.js';
import { sourceHTML, OUTILS } from '../mythes/faits.js';
import { panneauCartes, quiz } from '../mythes/commun.js';

export const FAMILLES = [
  { id: 'conte', icone: '🧚', nom: 'Le conte',
    html: `<h3>🧚 Le conte</h3><p>Une aventure <b>imaginaire</b>, souvent avec de la magie que personne ne trouve bizarre. Il commence volontiers par « Il était une fois ».</p>
      <div class="my-exemple"><b>Exemple : Cendrillon</b> (raconté par Charles Perrault, et par les frères Grimm)<p>Une jeune fille, obligée de faire tout le ménage, rêve d'aller au bal du prince. Sa marraine la fée change une citrouille en carrosse. À minuit, la magie s'arrête : elle s'enfuit et perd une pantoufle de verre. Le prince cherche partout à qui elle va…</p></div>` },
  { id: 'fable', icone: '🦊', nom: 'La fable',
    html: `<h3>🦊 La fable</h3><p>Une <b>histoire courte</b>, souvent avec des animaux qui parlent, pour donner une <b>leçon</b>. La leçon s'appelle la <b>morale</b>.</p>
      <div class="my-exemple"><b>Exemple : Le Corbeau et le Renard</b> (Ésope en Grèce antique, puis Jean de La Fontaine)<p>Un corbeau tient un fromage dans son bec. Le renard le complimente sur sa belle voix. Le corbeau, tout fier, ouvre le bec pour chanter… et le fromage tombe dans la gueule du renard.</p><p class="my-morale">« Apprenez que tout flatteur vit aux dépens de celui qui l'écoute. »</p></div>` },
  { id: 'mythe', icone: '⚡', nom: 'Le mythe',
    html: `<h3>⚡ Le mythe</h3><p>Une histoire de <b>dieux</b>, de héros et de créatures qui sert à <b>expliquer le monde</b> : d'où vient le feu, pourquoi il y a des saisons, pourquoi le tonnerre gronde.</p>
      <div class="my-exemple"><b>Exemple : Prométhée</b> (Grèce antique, version adoucie)<p>Les humains avaient froid et vivaient dans le noir. Prométhée prit le feu des dieux sur l'Olympe et l'offrit aux humains. Depuis, ils peuvent se chauffer, cuire et s'éclairer.</p></div>` },
  { id: 'legende', icone: '🏰', nom: 'La légende',
    html: `<h3>🏰 La légende</h3><p>Une histoire qui part de quelque chose de <b>réel</b> (un lieu, une personne), mais que l'imagination a transformée au fil des siècles, à force d'être racontée de bouche à oreille.</p>
      <div class="my-exemple"><b>Exemple : la Tarasque de Tarascon</b> (Provence)<p>On raconte qu'un monstre, la Tarasque, vivait dans les marais près de Tarascon et terrorisait la ville. Sainte Marthe l'aurait apprivoisée et ramenée tenue par sa simple écharpe. Aujourd'hui encore, la ville fête la Tarasque : ces fêtes sont inscrites au patrimoine de l'humanité par l'UNESCO depuis 2005.</p></div>` },
  { id: 'epopee', icone: '⛵', nom: 'L\'épopée',
    html: `<h3>⛵ L'épopée</h3><p>Un très <b>long poème</b> qui raconte les <b>exploits</b> d'un héros, ses épreuves et ses voyages.</p>
      <div class="my-exemple"><b>Exemple : l'Odyssée</b> (attribuée à Homère, Grèce antique)<p>Après la guerre de Troie (gagnée grâce à sa ruse du cheval de bois), le héros Ulysse veut rentrer chez lui, sur son île d'Ithaque. Tempêtes, géants, sorcière, chants des sirènes : il met <b>dix ans</b> à revenir !</p></div>` },
];

export const QUESTIONS = [
  { q: 'Un renard et un corbeau parlent, et à la fin on apprend une leçon.', bonne: 'fable', explication: 'Animaux qui parlent + leçon (la morale) : c\'est une fable.' },
  { q: 'Les dieux expliquent pourquoi il fait froid en hiver et chaud en été.', bonne: 'mythe', explication: 'Les Grecs expliquaient les saisons par le mythe de Perséphone.' },
  { q: 'Il était une fois une fée qui changeait les citrouilles en carrosses.', bonne: 'conte', explication: '« Il était une fois » et une magie que personne ne trouve bizarre : un conte.' },
  { q: 'Un très long poème raconte les exploits d\'un héros pendant dix ans de voyage.', bonne: 'epopee', explication: 'C\'est l\'Odyssée, une épopée.' },
  { q: 'Dans une vraie ville de Provence, on raconte qu\'un monstre vivait dans le marais, et on fait une fête chaque année.', bonne: 'legende', explication: 'Un vrai lieu, transformé par l\'imagination : une légende.' },
  { q: 'Pourquoi l\'araignée tisse-t-elle ? Parce qu\'autrefois, une tisseuse défia une déesse…', bonne: 'mythe', explication: 'Le mythe d\'Arachné explique l\'araignée.' },
  { q: 'Une cigale chante tout l\'été, une fourmi travaille… et l\'hiver arrive.', bonne: 'fable', explication: 'Une fable de La Fontaine, avec sa leçon.' },
  { q: 'Un roi qui a peut-être existé, mais l\'histoire lui ajoute une épée magique et un enchanteur.', bonne: ['legende', 'conte'], explication: 'Un personnage peut-être réel, transformé : c\'est plutôt une légende (on peut aussi y voir du conte, les familles se mélangent !).' },
];

function monter(zone, livre) {
  const app = {};
  const scene = el('div', { class: 'hs-scene' });
  zone.append(scene);
  app.familles = (id) => {
    const p = panneauCartes(FAMILLES, { surChoix: (c) => livre.signaler('famille', c.id) });
    scene.replaceChildren(p.racine);
    p.choisir(id || 'conte');
    app.choisir = p.choisir;
  };
  app.quiz = () => scene.replaceChildren(quiz(QUESTIONS, FAMILLES.map((f) => [f.id, `${f.icone} ${f.nom.replace(/^(Le |La |L')/, '')}`]), { livre, id: 'famille', rappel: 'Conte : de la magie que personne ne trouve bizarre · Fable : court, souvent des animaux, une leçon · Mythe : explique le monde · Légende : part d\'un lieu ou d\'un fait réel · Épopée : un long poème, les exploits d\'un héros.', surFin: (b, n) => { if (b >= n - 2) livre.reussir('quiz'); } }));
  return app;
}

const page = (id, titre, texte, sources) => ({ chapitre: 'Les familles', titre, texte: texte + (sources ? sourceHTML(...sources) : ''), entree(app) { app.familles(id); } });

export default avecLisMoi({
  titre: 'Conte, fable, mythe, légende, épopée',
  sousTitre: 'cinq familles d\'histoires',
  monter,
  pages: [
    page('conte', 'Cinq familles d\'histoires', `<p>Depuis toujours, les humains se racontent des histoires. Les spécialistes les rangent en <b>familles</b> : le conte, la fable, le mythe, la légende, l'épopée…</p>
      <p>Chaque famille a ses habitudes. Par exemple, le mythe veut <b>expliquer</b> le monde, la légende part de <b>faits réels</b>, et le conte <b>invente</b> sans chercher à expliquer.</p>
      <p>Touche les cartes à droite pour découvrir chaque famille.</p>${OUTILS}`, ['mytheDistingue']),
    page('conte', 'Le conte', `<p>Un conte raconte des aventures <b>imaginaires</b>. On y accepte l'impossible : une citrouille devient carrosse, et personne ne s'en étonne. Les grands appellent ça le <b>merveilleux</b>.</p>
      <p>Les contes étaient d'abord racontés à voix haute. Puis des auteurs les ont écrits : Charles Perrault en France, les frères Grimm en Allemagne.</p>`, ['conteDef', 'conteMerveilleux', 'cendrillonVersions']),
    page('fable', 'La fable', `<p>Une fable est un <b>court récit</b>, en vers ou en prose, qui donne une <b>leçon de vie</b> de façon amusante. La leçon, la <b>morale</b>, est dite au début ou à la fin.</p>
      <p>Le Grec Ésope (il y a plus de 2 500 ans) est considéré comme le père de la fable, mais on ne sait presque rien de sûr sur sa vie. Jean de La Fontaine a réécrit beaucoup de ses fables en français.</p>`, ['fableDef', 'fableMorale', 'esopeSiecle', 'esope', 'esopeInconnu', 'corbeauSources', 'corbeauMorale']),
    page('mythe', 'Le mythe', `<p>Un mythe est une histoire imaginaire qui veut <b>expliquer</b> le monde : l'origine du monde, des animaux, des humains, du feu, des saisons…</p>
      <p>Chaque peuple a ses mythes : Prométhée et le feu chez les Grecs, Thor le dieu du tonnerre chez les peuples du Nord, Anansi l'araignée chez les Ashanti du Ghana.</p>
      <p>Le livre <a href="livre.html?l=creer/mythes-pourquoi">Pourquoi les mythes ?</a> en raconte d'autres.</p>`, ['mytheDef', 'mytheOrigine', 'promethee', 'thor', 'anansi']),
    page('legende', 'La légende', `<p>Le mot vient du latin : « les choses qui doivent être lues ». Une légende part de <b>faits réels</b>, mais à force d'être racontée de bouche à oreille, elle se <b>transforme</b>.</p>
      <p>Chaque région a ses légendes : en Provence, on raconte celle de la Tarasque de Tarascon. Le <i>Roman de Renart</i>, écrit vers 1174, raconte les tours du renard Renart.</p>`, ['legendeMot', 'legendeOral', 'legendeImagination', 'tarasque', 'tarasqueMarthe', 'tarasqueUnesco', 'renart1174']),
    page('epopee', 'L\'épopée', `<p>Une épopée est un <b>long poème</b> qui célèbre les actions d'un <b>héros</b> exemplaire.</p>
      <p>L'<i>Odyssée</i>, attribuée au poète grec Homère, raconte le retour d'Ulysse après la guerre de Troie : il met dix ans à rentrer chez lui ! Ulysse est aussi celui qui prépare la ruse du cheval de bois.</p>`, ['epopeeDef', 'odyssee', 'odysseeHomere', 'troieUlysse']),
    { chapitre: 'Jouer', titre: 'Quelle famille ?',
      texte: `<p>Lis chaque petite description et choisis sa famille.</p>
        <p>Attention : les familles se <b>mélangent</b> souvent ! Une légende peut contenir du merveilleux, un mythe peut ressembler à un conte. Parfois, il y a plusieurs bonnes réponses.</p>${OUTILS}`,
      entree(app) { app.quiz(); } },
  ],
});
