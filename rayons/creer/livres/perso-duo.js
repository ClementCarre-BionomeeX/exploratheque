// SPDX-License-Identifier: LGPL-3.0-or-later
// « Les amis, le duo et le rival » : les personnages secondaires (ami fidèle, mentor, rigolo, confident, rival),
// le duo qui se complète, le contraste qui se voit, le rival qui n'est pas un méchant.
// Appli : cartes des rôles, duos en formes (rayons/creer/personnage/commun.js), quiz du bon compagnon, et un
// fabricant de duo qui mesure le contraste et peut garder l'ami et le rival dans la fiche partagée.
import { el, echapper } from '../../../commun/outils.js';
import { rangeeChoix, JAMAIS_OBLIGE, avecLisMoi, lireFiches, garderFiches, nouvelleFiche, completerFiche } from '../histoire/commun.js';
import { panneauCartes, quiz } from '../mythes/commun.js';
import { dessinerFormes } from '../personnage/commun.js';
import { EXEMPLES } from './perso-silhouette.js';

const ROLES = [
  { id: 'ami', icone: '🤝', nom: 'L\'ami fidèle', html: '<h3>🤝 L\'ami fidèle</h3><p>Il accompagne le héros partout. Grâce à lui, le héros peut <b>parler</b> de ce qu\'il ressent (et le lecteur l\'entend). Quand tout va mal, il reste.</p>' },
  { id: 'mentor', icone: '🦉', nom: 'Le mentor', html: '<h3>🦉 Le mentor</h3><p>Une personne plus âgée ou plus savante qui <b>conseille</b> le héros, lui apprend quelque chose ou lui donne un objet utile. Puis, souvent, il le laisse se débrouiller seul. Les grands disent <span class="mot" data-def="Mentor est le nom d\'un personnage de l\'Odyssée, le vieil ami à qui Ulysse confie son fils.">mentor</span>.</p>' },
  { id: 'rigolo', icone: '🤹', nom: 'Le rigolo', html: '<h3>🤹 Le rigolo</h3><p>Il fait rire, il fait des bêtises, il dit tout haut ce que les autres pensent tout bas. Il permet de <b>souffler</b> entre deux moments tendus.</p>' },
  { id: 'confident', icone: '🐾', nom: 'Le compagnon animal', html: '<h3>🐾 Le compagnon animal</h3><p>Un chien, un chat, une souris dans la poche… Il ne parle pas toujours, mais il montre ce que le héros ressent (il gronde, il se cache, il fait la fête).</p>' },
  { id: 'rival', icone: '🏁', nom: 'Le rival', html: '<h3>🏁 Le rival</h3><p>Il veut <b>la même chose</b> que le héros : gagner la même course, la même médaille, la même place. Ce n\'est pas forcément un méchant : il peut même devenir un ami à la fin.</p>' },
];
const DUOS = {
  ours: { a: { ...EXEMPLES.ours, traits: { prudence: 'g', parole: 'm', energie: 'g', ordre: 'g', humour: 'g' } }, b: { ...EXEMPLES.renard, traits: { prudence: 'd', parole: 'g', energie: 'd', ordre: 'd', humour: 'd' } },
    texte: 'Bruno l\'ours est lent, prudent, sérieux. Flèche la renarde est rapide, fonceuse, farceuse. Ensemble, l\'un retient l\'autre… et l\'autre entraîne l\'un.' },
  robot: { a: { ...EXEMPLES.robot, traits: { prudence: 'g', parole: 'd', energie: 'g', ordre: 'g', humour: 'g' } }, b: { ...EXEMPLES.lapin, traits: { prudence: 'd', parole: 'g', energie: 'd', ordre: 'd', humour: 'm' } },
    texte: 'Boulon le robot calcule tout et range tout. Pompon le lapin rêve, bavarde et sème ses affaires partout. Chacun apprend quelque chose de l\'autre.' },
};
export const TRAITS = [
  { cle: 'prudence', g: '🐢 Prudent', d: '🦊 Fonceur' }, { cle: 'parole', g: '🦜 Bavard', d: '🤫 Silencieux' }, { cle: 'energie', g: '😌 Calme', d: '⚡ Agité' },
  { cle: 'ordre', g: '🧺 Rangé', d: '🌪️ Désordonné' }, { cle: 'humour', g: '🎩 Sérieux', d: '🤹 Rigolo' },
];
const QUIZ = [
  { q: 'Un héros très prudent, qui vérifie tout trois fois avant d\'agir. Quel compagnon fera le meilleur contraste ?', bonne: 'fonceur', explication: 'Une amie qui fonce le pousse à oser, et lui la retient quand c\'est vraiment dangereux.' },
  { q: 'Une héroïne qui fonce sans réfléchir.', bonne: 'prudent', explication: 'Un ami prudent la fait réfléchir… et elle l\'aide à se lancer.' },
  { q: 'Un héros timide, qui ne parle presque pas.', bonne: 'bavard', explication: 'L\'ami bavard parle pour deux, et le lecteur découvre ce que le héros pense.' },
  { q: 'Une héroïne qui parle sans arrêt.', bonne: 'silencieux', explication: 'Un ami silencieux : quand enfin il dit un mot, tout le monde l\'écoute.' },
];
const CHOIX_QUIZ = [['fonceur', '🦊 Une amie qui fonce'], ['prudent', '🐢 Un ami prudent'], ['bavard', '🦜 Un ami bavard'], ['silencieux', '🤫 Un ami silencieux']];

/** Contraste entre deux jeux de traits : opposés = 2, un au milieu = 1, pareils = 0 (sur 10) */
export function contraste(ta, tb) {
  let n = 0; const complements = [];
  for (const t of TRAITS) {
    const a = ta[t.cle] || 'm', b = tb[t.cle] || 'm';
    const d = a === b ? 0 : a === 'm' || b === 'm' ? 1 : 2;
    n += d; if (d === 2) complements.push(`${t.g.slice(t.g.indexOf(' ') + 1).toLowerCase()} / ${t.d.slice(t.d.indexOf(' ') + 1).toLowerCase()}`);
  }
  return { n, sur: TRAITS.length * 2, complements };
}

function monter(zone, livre) {
  const app = {};
  const scene = el('div', { class: 'cp-scene' });
  zone.append(scene);
  const figure = (x, noir) => el('figure', { class: 'cp-figure', html: dessinerFormes(x.o, { silhouette: noir, titre: x.nom }) + `<figcaption>${noir ? '?' : x.nom}</figcaption>` });
  const barres = (d) => el('div', { class: 'cp-barres' }, ...TRAITS.map((t) => el('div', { class: 'cp-barre' }, el('span', {}, t.g),
    el('span', { class: 'cp-points' }, el('i', { class: `a pos-${d.a.traits[t.cle]}`, title: d.a.nom }), el('i', { class: `b pos-${d.b.traits[t.cle]}`, title: d.b.nom })), el('span', {}, t.d))));

  app.roles = (id = 'ami') => { app.mode = 'roles'; const pc = panneauCartes(ROLES, { colonnes: 140, surChoix: (c) => livre.signaler('role', c.id) }); scene.replaceChildren(pc.racine); pc.choisir(id); };

  app.duo = (id = 'ours', { noir = false } = {}) => {
    app.mode = 'duo'; app.duoId = id;
    const d = DUOS[id];
    scene.replaceChildren(el('div', { class: 'hs-panneau large' },
      el('div', { class: 'hs-onglets' }, ...Object.keys(DUOS).map((k) => el('button', { type: 'button', class: k === id ? 'actif' : '', 'data-duo': k, onclick: () => app.duo(k, { noir }) }, `${DUOS[k].a.nom.split(',')[0]} & ${DUOS[k].b.nom.split(',')[0]}`))),
      el('div', { class: 'cp-galerie cp-paire' }, figure(d.a, noir), figure(d.b, noir)),
      el('p', { class: 'hs-phrase' }, d.texte), barres(d),
      el('div', { class: 'cp-centre' }, el('button', { type: 'button', 'data-role': 'noir', onclick: () => app.duo(id, { noir: !noir }) }, noir ? '🎨 Remettre les couleurs' : '⬛ Remplir en noir'))));
    livre.signaler('duo', { id, noir });
  };

  app.rival = () => {
    app.mode = 'rival';
    const pie = { nom: 'Capucine, la pie', o: { tete: 'rond', corps: 'triangle', haut: 'meche', taille: 'moyen', couleur: '#3a3a52', couleur2: '#f4f4f4' } };
    scene.replaceChildren(el('div', { class: 'hs-panneau' }, el('div', { class: 'cp-galerie cp-paire' }, figure(EXEMPLES.renard), el('div', { class: 'cp-contre' }, '🏁'), figure(pie)),
      el('ol', { class: 'cp-etapes-arc' }, el('li', {}, el('b', {}, 'Elles veulent la même chose : '), 'gagner la grande course de la forêt.'),
        el('li', {}, el('b', {}, 'Pendant la course : '), 'chacune essaie d\'aller plus vite que l\'autre, et elles se chamaillent.'),
        el('li', {}, el('b', {}, 'Au dernier virage : '), 'Capucine se prend une aile dans une ronce. Flèche s\'arrête pour l\'aider.'),
        el('li', {}, el('b', {}, 'À la fin : '), 'elles passent la ligne ensemble. Le rival est devenu une amie.'))));
  };

  app.quiz = () => { app.mode = 'quiz'; scene.replaceChildren(el('div', { class: 'hs-panneau' }, quiz(QUIZ, CHOIX_QUIZ, { livre, id: 'compagnon', rappel: 'Un bon duo se complète : ce qui manque à l\'un, l\'autre l\'a. Le contraste se voit et s\'entend.', surFin: (bons) => { if (bons >= 3) livre.reussir('compagnon'); livre.signaler('quiz-fini', bons); } }))); };

  app.fabrique = () => {
    app.mode = 'fabrique';
    const g = { heros: { nom: '', modele: 'ours', traits: {} }, ami: { nom: '', modele: 'renard', traits: {} }, rival: '', ...livre.lire('duo', {}) };
    app.g = g;
    const vue = el('div', { class: 'cp-galerie cp-paire' });
    const mesure = el('div', { class: 'cp-mesure', 'aria-live': 'polite' });
    const dessiner = () => {
      vue.replaceChildren(...['heros', 'ami'].map((k) => figure({ nom: g[k].nom || (k === 'heros' ? 'Mon héros' : 'Son ami'), o: EXEMPLES[g[k].modele].o })));
      const c = contraste(g.heros.traits, g.ami.traits);
      const formes = EXEMPLES[g.heros.modele].o, formes2 = EXEMPLES[g.ami.modele].o;
      const vu = (formes.taille !== formes2.taille ? 1 : 0) + (formes.corps !== formes2.corps ? 1 : 0) + (formes.couleur !== formes2.couleur ? 1 : 0);
      mesure.innerHTML = `<div class="cp-jauge"><i style="width:${Math.round(100 * c.n / c.sur)}%"></i></div>
        <b>Contraste de caractère : ${c.n} sur ${c.sur}.</b> ${c.complements.length ? `Ils se complètent : ${c.complements.join(', ')}.` : 'Ils se ressemblent beaucoup : essaie des caractères opposés.'}
        <br>Contraste qui se voit : ${['aucun', 'un peu', 'bien', 'très fort'][vu]} (taille, forme, couleur).`;
      livre.garder('duo', g);
      if (c.n >= 6) livre.signaler('contraste', c.n);
      if (c.n >= 6 && vu >= 2) livre.reussir('duo');
    };
    const colonne = (k, titre) => {
      const nom = el('input', { type: 'text', maxlength: '40', value: g[k].nom, 'data-cle': `${k}-nom`, placeholder: 'son nom', oninput: () => { g[k].nom = nom.value; dessiner(); } });
      return el('div', { class: 'cp-colonne', 'data-qui': k }, el('div', { class: 'hs-etiquette' }, titre), nom,
        rangeeChoix(Object.entries(EXEMPLES).map(([id, x]) => [id, x.nom.split(',')[1].trim().replace(/^(le|la|l')\s?/, '')]), g[k].modele, (v) => { g[k].modele = v; dessiner(); }, { classe: 'cp-modeles' }),
        ...TRAITS.map((t) => el('div', { class: 'cp-trait' }, rangeeChoix([['g', t.g], ['m', '·'], ['d', t.d]], g[k].traits[t.cle] || 'm', (v) => { g[k].traits[t.cle] = v; dessiner(); }, { classe: `cp-trait-${t.cle}` }))));
    };
    const rival = el('input', { type: 'text', maxlength: '60', value: g.rival, 'data-cle': 'rival', placeholder: 'son rival (facultatif)', oninput: () => { g.rival = rival.value; livre.garder('duo', g); } });
    const fiches = lireFiches().filter((f) => !f.exemple);
    const choixFiche = el('select', { 'data-role': 'fiche' }, el('option', { value: '' }, '➕ une nouvelle fiche'), ...fiches.map((f) => el('option', { value: f.id, selected: f.id === g.fiche }, f.nom || 'sans nom')));
    scene.replaceChildren(el('div', { class: 'hs-panneau large' }, vue, mesure,
      el('div', { class: 'cp-trois deux' }, colonne('heros', '⭐ Le héros'), colonne('ami', '🤝 Son ami')),
      el('label', { class: 'hs-champ' }, el('span', { class: 'hs-etiquette' }, '🏁 Un rival ?'), rival),
      el('div', { class: 'cp-centre' }, el('label', { class: 'cp-choix-fiche' }, 'Dans quelle fiche ? ', choixFiche),
        el('button', { type: 'button', class: 'vert grand', 'data-role': 'garder', onclick: () => { g.fiche = choixFiche.value; app.garderDansFiche(); } }, '💾 Garder l\'ami et le rival dans ma fiche'))));
    dessiner();
  };
  app.garderDansFiche = () => {
    const g = app.g; const fiches = lireFiches();
    let f = fiches.find((x) => x.id === g.fiche);
    if (!f) { f = nouvelleFiche(); fiches.push(f); g.fiche = f.id; }
    completerFiche(f);
    if (g.heros.nom.trim() && !f.nom) f.nom = g.heros.nom.trim();
    if (g.ami.nom.trim()) {
      const traits = TRAITS.map((t) => (g.ami.traits[t.cle] === 'g' ? t.g : g.ami.traits[t.cle] === 'd' ? t.d : '')).filter(Boolean).map((x) => x.slice(x.indexOf(' ') + 1).toLowerCase());
      f.amis = traits.length ? `${g.ami.nom.trim()} (${traits.slice(0, 2).join(', ')})` : g.ami.nom.trim();
    }
    if (g.rival.trim()) f.rival = g.rival.trim();
    garderFiches(fiches); livre.garder('duo', g);
    livre.dire(`💾 Gardé dans la fiche de <b>${echapper(f.nom || 'sans nom')}</b>.`, 'bon');
    livre.signaler('garde', f);
    return f;
  };

  app.roles();
  return app;
}

export default avecLisMoi({
  titre: 'Les amis, le duo et le rival',
  sousTitre: 'les personnages secondaires',
  monter,
  pages: [
    {
      chapitre: 'Les autres', titre: 'Le héros n\'est jamais seul',
      texte: `<p>Autour du héros, il y a d'autres personnages : les <b>personnages secondaires</b>.</p>
        <p>Ils ne sont pas là pour décorer. Chacun a un <b>rôle</b> : aider, conseiller, faire rire, accompagner… ou faire la course contre le héros !</p>
        <p>Touche les cartes pour découvrir les rôles qu'on rencontre le plus souvent.</p>
        <button class="montre" data-action="mentor">Montre-moi le mentor</button>`,
      entree(app) { app.roles(); },
      actions: { mentor(app) { app.roles('mentor'); } },
    },
    {
      chapitre: 'Le duo', titre: 'Un duo qui se complète',
      texte: `<p>Un bon <b>duo</b>, ce sont deux personnages <b>différents</b> qui se complètent : ce qui manque à l'un, l'autre l'a.</p>
        <p>Le prudent et le fonceur, le bavard et le silencieux, le rangé et le désordonné… Ils se disputent un peu, ils s'aident beaucoup, et c'est ce qui rend leurs aventures amusantes.</p>
        <p>Regarde les barres : chaque point est un personnage.</p>
        <button class="montre" data-action="autre">Montre-moi un autre duo</button>`,
      entree(app) { app.duo('ours'); },
      actions: { autre(app) { app.duo(app.duoId === 'ours' ? 'robot' : 'ours'); } },
    },
    {
      chapitre: 'Le duo', titre: 'Un contraste qui se voit',
      texte: `<p>Le contraste se <b>voit</b> aussi : un grand et un petit, un rond et un pointu, une couleur chaude et une couleur froide.</p>
        <p>Fais le test de la silhouette : même en noir, on sait qui est qui. Dans une case de BD, c'est très pratique !</p>
        <button class="montre" data-action="noir">Remplis-les en noir</button>`,
      entree(app) { app.duo('ours'); },
      actions: { noir(app) { app.duo(app.duoId || 'ours', { noir: true }); } },
    },
    {
      chapitre: 'Le rival', titre: 'Le rival n\'est pas un méchant',
      texte: `<p>Un <span class="mot" data-def="Quelqu'un qui veut la même chose que le héros, en même temps que lui.">rival</span> veut <b>la même chose</b> que le héros. Il n'est pas forcément méchant : il est juste sur le même chemin.</p>
        <p>Le rival pousse le héros à se dépasser. Et parfois, à la fin, ils deviennent amis.</p>
        <p>Flèche la renarde et Capucine la pie veulent toutes les deux gagner la grande course…</p>`,
      entree(app) { app.rival(); },
    },
    {
      chapitre: 'Le rival', titre: 'Jeu : quel compagnon ?',
      texte: `<p>Pour chaque héros, choisis le compagnon qui fera le plus beau <b>contraste</b>.</p>
        <p>Il n'y a pas d'interdit : deux amis pareils, ça existe aussi. Mais deux amis différents ont plus de choses à se dire !</p>
        <button class="montre" data-action="quiz">Recommencer</button>
        ${JAMAIS_OBLIGE}`,
      entree(app) { app.quiz(); },
      actions: { quiz(app) { app.quiz(); } },
    },
    {
      chapitre: 'À toi', titre: 'À toi : fabrique un duo',
      texte: `<p>Donne un nom au héros et à son ami, choisis leur allure, puis leur caractère (le point du milieu veut dire « entre les deux »).</p>
        <p>La jauge mesure le <b>contraste</b>. Ajoute un rival si tu veux, puis <b>💾 garde-les dans ta fiche</b>.</p>
        <div data-quand="contraste" class="cache encadre retiens">Deux personnages qui se complètent, qu'on distingue même en noir : un duo qu'on n'oublie pas.</div>`,
      entree(app) { app.fabrique(); },
    },
  ],
});
