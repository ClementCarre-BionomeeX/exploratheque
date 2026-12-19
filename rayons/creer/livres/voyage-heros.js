// SPDX-License-Identifier: LGPL-3.0-or-later
// « Le voyage du héros » : le monomythe de Joseph Campbell, simplifié en 8 étapes d'après les 12 de Christopher Vogler,
// appliqué à un mythe (Thésée) et à une histoire inventée (Plume) ; les archétypes de Vogler ; le lien avec le schéma narratif.
import { el, echapper } from '../../../commun/outils.js';
import { avecLisMoi, rangeeChoix } from '../histoire/commun.js';
import { ETAPES as ETAPES5 } from '../histoire/frise.js';
import { sourceHTML, OUTILS } from '../mythes/faits.js';
import { friseEtapes, panneauCartes, boutonBD, fichesNommees } from '../mythes/commun.js';
import { hypothese } from '../../../commun/hypothese.js';

const C5 = Object.fromEntries(ETAPES5.map((e) => [e.id, e.couleur]));
export const VOYAGE = [
  { id: 'ordinaire', nom: 'Le monde ordinaire', schema: 'si', dit: 'On découvre le héros dans sa vie de tous les jours.' },
  { id: 'appel', nom: 'L\'appel de l\'aventure', schema: 'ep', dit: 'Quelque chose arrive et l\'appelle vers l\'inconnu.' },
  { id: 'refus', nom: 'Le refus', schema: 'pe', dit: 'Le héros hésite, il a peur, il dit d\'abord non.' },
  { id: 'mentor', nom: 'Le mentor', schema: 'pe', dit: 'Quelqu\'un lui donne un conseil, un objet, du courage.' },
  { id: 'seuil', nom: 'Le passage du seuil', schema: 'pe', dit: 'Il se lance pour de bon et entre dans un monde nouveau.' },
  { id: 'epreuves', nom: 'Épreuves, alliés, ennemis', schema: 'pe', dit: 'Il affronte des épreuves, se fait des amis et des ennemis.' },
  { id: 'grande', nom: 'La grande épreuve', schema: 'er', dit: 'Le moment le plus difficile : tout se joue.' },
  { id: 'retour', nom: 'La récompense et le retour', schema: 'sf', dit: 'Il rentre chez lui, changé, avec quelque chose de précieux.' },
].map((e) => ({ ...e, couleur: C5[e.schema] }));

export const HISTOIRES = {
  thesee: { nom: '🏛️ Thésée (mythe grec, version adoucie)', textes: {
    ordinaire: 'Thésée vit à Athènes. Il est le fils du roi Égée.',
    appel: 'En Crète, un monstre, le Minotaure, est enfermé dans un immense labyrinthe. Athènes doit lui envoyer des jeunes gens. Thésée décide d\'y aller pour en finir.',
    refus: 'Son père, le roi, a peur pour lui et voudrait qu\'il reste. (Ici, c\'est l\'entourage qui hésite à la place du héros.)',
    mentor: 'En Crète, Ariane, la fille du roi Minos, lui donne une pelote de fil pour retrouver son chemin.',
    seuil: 'Thésée entre dans le labyrinthe construit par l\'architecte Dédale, en attachant le bout du fil à l\'entrée.',
    epreuves: 'Couloirs, impasses, carrefours : il avance en déroulant le fil.',
    grande: 'Au centre du labyrinthe, il affronte le Minotaure.',
    retour: 'Il suit le fil pour ressortir et repart vers Athènes.',
  } },
  plume: { nom: '🐰 Plume (histoire inventée)', textes: {
    ordinaire: 'Plume la lapine vit dans un terrier tranquille, au bord de la forêt.',
    appel: 'Sa grand-mère lui montre une carte postale : la mer ! Plume veut la voir.',
    refus: '« C\'est trop loin… et l\'eau profonde me fait peur. »',
    mentor: 'Zaza la mouette lui donne une vieille carte et un conseil : « Suis le vent qui sent le sel. »',
    seuil: 'Un matin, Plume quitte le terrier. C\'est la première fois qu\'elle part seule.',
    epreuves: 'Un vieux héron garde le pont et pose une devinette ; Grignot le chat essaie de lui prendre son sac ; un hérisson devient son ami.',
    grande: 'Sur la falaise, une tempête se lève. Plume doit avancer malgré le vent et sa peur.',
    retour: 'Elle voit enfin la mer ! Elle rapporte un coquillage à sa grand-mère… et n\'a plus peur de l\'eau.',
  } },
};

export const ARCHETYPES = [
  { id: 'heros', icone: '🦸', nom: 'Le héros', html: '<h3>🦸 Le héros</h3><p>Celui qu\'on suit, prêt à faire des efforts pour les autres.</p>' },
  { id: 'mentor', icone: '🧙', nom: 'Le mentor', html: '<h3>🧙 Le mentor</h3><p>Il enseigne, protège, et fait des cadeaux au héros (un conseil, un objet magique).</p>' },
  { id: 'gardien', icone: '🚧', nom: 'Le gardien du seuil', html: '<h3>🚧 Le gardien du seuil</h3><p>Il bloque le passage et fait peur… mais si on le comprend, on peut passer.</p>' },
  { id: 'messager', icone: '📯', nom: 'Le messager', html: '<h3>📯 Le messager</h3><p>Il apporte le nouveau défi : c\'est souvent lui, l\'appel de l\'aventure.</p>' },
  { id: 'changeforme', icone: '🎭', nom: 'Le changeforme', html: '<h3>🎭 Le changeforme</h3><p>On ne sait jamais s\'il est ami ou ennemi : il change sans arrêt aux yeux du héros.</p>' },
  { id: 'ombre', icone: '🌑', nom: 'L\'ombre', html: '<h3>🌑 L\'ombre</h3><p>Le côté sombre : souvent le grand adversaire.</p>' },
  { id: 'allie', icone: '🤝', nom: 'L\'allié', html: '<h3>🤝 L\'allié</h3><p>Il voyage avec le héros et l\'aide de mille façons.</p>' },
  { id: 'filou', icone: '🃏', nom: 'Le filou', html: '<h3>🃏 Le filou</h3><p>Malin et farceur, il joue des tours et bouscule les règles. Les grands disent <i>trickster</i>. Anansi l\'araignée, chez les Ashanti, ou Renart le goupil en sont de célèbres.</p>' },
];
// Le tri des personnages de Plume (plusieurs réponses peuvent être justes)
export const PERSONNAGES_PLUME = [
  { id: 'plume', nom: '🐰 Plume', bons: ['heros'] },
  { id: 'zaza', nom: '🐦 Zaza la mouette', bons: ['mentor'] },
  { id: 'carte', nom: '✉️ La carte postale de Mamie', bons: ['messager'] },
  { id: 'heron', nom: '🦩 Le héron qui garde le pont', bons: ['gardien'] },
  { id: 'grignot', nom: '🐱 Grignot, qui vole le sac puis devient ami', bons: ['changeforme', 'filou'] },
  { id: 'herisson', nom: '🦔 Le hérisson', bons: ['allie'] },
  { id: 'tempete', nom: '🌪️ La tempête sur la falaise', bons: ['ombre', 'gardien'] },
];

function monter(zone, livre) {
  const app = { histoire: 'thesee', miennes: {} };
  const scene = el('div', { class: 'hs-scene' });
  zone.append(scene);

  app.voyage = (histoire = app.histoire, { schema = false } = {}) => {
    app.histoire = histoire;
    const texte = (e) => {
      const t = histoire === 'moi' ? '' : HISTOIRES[histoire].textes[e.id];
      const s5 = ETAPES5.find((x) => x.id === e.schema);
      return `<h3 style="color:${e.couleur}">${e.nom}</h3><p class="hs-dit">${e.dit}</p>${t ? `<p class="hs-phrase grande">${echapper(t)}</p>` : ''}${schema ? `<p class="my-lien5" style="--c:${s5.couleur}">Dans le schéma narratif : <b>${s5.nom}</b></p>` : ''}`;
    };
    const f = friseEtapes(VOYAGE, texte, { surChoix: (id) => livre.signaler('etape', id) });
    const choix = rangeeChoix([['thesee', HISTOIRES.thesee.nom], ['plume', HISTOIRES.plume.nom]], histoire, (v) => app.voyage(v, { schema }));
    scene.replaceChildren(el('div', { class: 'my-panneau' }, choix, f.racine,
      histoire === 'thesee' ? el('p', { class: 'hs-dit', html: 'Un labyrinthe ? Va voir le rayon <a href="livre.html?l=labyrinthes/secret">Labyrinthes</a> !' }) : ''));
    app.frise = f;
  };

  app.moi = () => {
    const fiches = fichesNommees();
    const liste = el('div', { class: 'hs-plan' });
    for (const e of VOYAGE) {
      const t = el('textarea', { rows: '2', maxlength: '200', 'data-etape': e.id, placeholder: e.dit, oninput: () => { app.miennes[e.id] = t.value; } });
      t.value = app.miennes[e.id] || '';
      liste.append(el('div', { class: 'hs-plan-etape', style: { '--c': e.couleur } }, el('label', { class: 'hs-case-nom' }, e.nom, t)));
    }
    let fiche = fiches[fiches.length - 1] || null;
    scene.replaceChildren(el('div', { class: 'my-panneau' },
      fiches.length ? el('p', { class: 'hs-dit' }, `Ton héros : ${fiche.nom} (de tes fiches personnage).`) : el('p', { class: 'hs-dit', html: 'Astuce : crée un héros dans <a href="livre.html?l=creer/histoire-heros#p6">Le héros et ce qu\'il veut</a>, il apparaîtra dans ta BD.' }),
      liste,
      boutonBD(() => VOYAGE.map((e) => ({ nom: e.nom, texte: (app.miennes[e.id] || '').trim() || `${e.nom}…` })), () => ({ titre: 'Mon voyage du héros', fiche }))));
  };

  app.archetypes = () => {
    const p = panneauCartes(ARCHETYPES, { colonnes: 140, surChoix: (c) => livre.signaler('archetype', c.id) });
    scene.replaceChildren(p.racine);
    p.choisir('mentor');
  };

  // Qui est qui : une hypothèse par personnage (une seule réponse), puis la comparaison (plusieurs rôles parfois possibles)
  app.tri = () => {
    const rep = {};
    const nomRole = (v) => { const a = ARCHETYPES.find((x) => x.id === v); return a ? `${a.icone} ${a.nom.replace(/^(Le |La |L')/, '')}` : v; };
    const lignes = PERSONNAGES_PLUME.map((pers) => {
      const h = hypothese({
        livre, id: `role-${pers.id}`, compact: true, question: '',
        choix: ARCHETYPES.map((a) => ({ v: a.id, t: a.icone })),
        reponse: (pari) => (pers.bons.includes(pari) ? pari : pers.bons[0]),
        comparer: (pari) => (pers.bons.includes(pari) ? `👍 ${nomRole(pari)} : ton hypothèse tient.${pers.bons.length > 1 ? ` (On pouvait aussi dire : ${pers.bons.filter((x) => x !== pari).map(nomRole).join(', ')}.)` : ''}`
          : `🤔 Ton hypothèse : ${nomRole(pari)}. Vogler y verrait plutôt ${pers.bons.map(nomRole).join(' ou ')}.`),
        apres: (b) => {
          rep[pers.id] = b.pari;
          if (Object.keys(rep).length === PERSONNAGES_PLUME.length) {
            const bons = PERSONNAGES_PLUME.filter((x) => x.bons.includes(rep[x.id])).length;
            if (bons === PERSONNAGES_PLUME.length) livre.reussir('archetypes');
            livre.dire(`${bons} rôle${bons > 1 ? 's' : ''} sur ${PERSONNAGES_PLUME.length} comme Vogler. Remarque : Grignot peut être un filou ou un changeforme, la tempête une ombre ou un gardien. Un même personnage peut jouer plusieurs rôles.`, bons === PERSONNAGES_PLUME.length ? 'bon' : '');
          }
        },
      });
      h.el.classList.add('my-tri-choix');
      return el('div', { class: 'my-tri', 'data-perso': pers.id }, el('b', {}, pers.nom), h.el);
    });
    scene.replaceChildren(el('div', { class: 'my-panneau' },
      el('p', { class: 'hs-dit' }, ARCHETYPES.map((a) => `${a.icone} ${a.nom.replace(/^(Le |La |L')/, '')}`).join(' · ')), ...lignes));
  };
  return app;
}

export default avecLisMoi({
  titre: 'Le voyage du héros',
  sousTitre: 'le monomythe, les archétypes',
  monter,
  pages: [
    { chapitre: 'Le voyage', titre: 'Une seule histoire ?',
      texte: `<p>À partir de la fin des années 1940, le chercheur américain <b>Joseph Campbell</b> a comparé des mythes du monde entier. Son idée : ils racontent tous, au fond, <b>la même histoire</b>. Il l'a appelée le <span class="mot" data-def="« Un seul mythe » : le voyage du héros commun à beaucoup de mythes, selon Joseph Campbell.">monomythe</span>.</p>
        <p>Il la résume ainsi : un héros quitte le monde de tous les jours pour un monde merveilleux, y gagne une victoire décisive, et revient avec de quoi aider les siens.</p>
        <p>Son livre, <i>Le Héros aux mille et un visages</i>, date de 1949.</p>
        ${sourceHTML('monomythe', 'campbellResume', 'campbell1949')}`,
      entree(app) { app.voyage('thesee'); } },
    { chapitre: 'Le voyage', titre: 'Le voyage en 8 étapes',
      texte: `<p>Un scénariste d'Hollywood, <b>Christopher Vogler</b>, a transformé les idées de Campbell en un mémo de 7 pages, puis en un livre pour les auteurs, avec <b>12 étapes</b>.</p>
        <p>Ici, on les a simplifiées en <b>8</b>. Touche chaque étape et compare le mythe de <b>Thésée</b> (raconté ici en <b>version adoucie</b>) avec l'histoire inventée de <b>Plume</b>.</p>
        <p>Beaucoup de films suivent ce chemin : le scénario du premier <i>Star Wars</i>, par exemple, suit le canevas de Campbell.</p>
        ${sourceHTML('voglerHollywood', 'voglerMemo', 'voglerDouze', 'voglerEtapes', 'starWars', 'theseeVolontaire', 'arianeFille', 'labyrinthe', 'ariane')}`,
      entree(app) { app.voyage(); } },
    { chapitre: 'Le voyage', titre: 'Et le schéma narratif ?',
      texte: `<p>Le voyage du héros et le <a href="livre.html?l=creer/histoire-chemin">schéma narratif en 5 étapes</a> se ressemblent beaucoup !</p>
        <p>Le monde ordinaire, c'est la <b>situation initiale</b> ; l'appel, l'<b>élément perturbateur</b> ; le refus, le mentor, le seuil et les épreuves sont des <b>péripéties</b> ; la grande épreuve règle tout ; le retour, c'est la <b>situation finale</b>.</p>
        <p>Les couleurs des étapes montrent ce lien.</p>`,
      entree(app) { app.voyage(app.histoire, { schema: true }); } },
    { chapitre: 'Les rôles', titre: 'Les archétypes',
      texte: `<p>Vogler décrit aussi <b>8 rôles</b> qu'on retrouve dans beaucoup d'histoires. Les grands disent des <span class="mot" data-def="Un modèle de personnage qu'on retrouve dans beaucoup d'histoires.">archétypes</span> : le héros, le mentor, le gardien du seuil, le messager, le changeforme, l'ombre, l'allié et le filou.</p>
        <p>Le filou (<i>trickster</i>) est partout : Anansi l'araignée en Afrique de l'Ouest, Renart le goupil au Moyen Âge en France.</p>
        <p>Vogler a d'ailleurs travaillé sur l'histoire du <i>Roi Lion</i> de Disney.</p>
        ${sourceHTML('voglerHuit', 'voglerArchetypes', 'trickster', 'tricksterAnansi', 'renartTours', 'voglerRoiLion')}`,
      entree(app) { app.archetypes(); } },
    { chapitre: 'Les rôles', titre: 'Qui est qui chez Plume ?',
      texte: `<p>Pour chaque personnage de l'histoire de Plume, fais ton hypothèse : quel rôle joue-t-il ? Touche <b>une</b> icône (une seule réponse), puis lis la comparaison.</p>
        <p>Il y a parfois <b>plusieurs bonnes réponses</b> : un personnage peut changer de rôle en cours de route !</p>${OUTILS}`,
      entree(app) { app.tri(); } },
    { chapitre: 'À toi', titre: 'Ton voyage du héros',
      texte: `<p>Écris une phrase pour chaque étape de ton propre voyage, puis transforme-le en BD : 8 cases, une par étape.</p>
        <p>Attention : beaucoup de chercheurs se méfient de l'idée qu'<b>une seule</b> histoire expliquerait tous les mythes. Et quand tout le monde suit le même chemin, les histoires deviennent prévisibles !</p>
        ${OUTILS}${sourceHTML('monomytheCritique', 'monomytheEcriture')}`,
      entree(app) { app.moi(); } },
  ],
});
