// SPDX-License-Identifier: LGPL-3.0-or-later
// « Du croquis à la fiche » : un personnage qu'on reconnaît de loin. Le test de la silhouette (tout remplir en noir),
// les formes de base (rond, carré, triangle) et ce qu'elles font penser, les couleurs.
// Appli : on assemble un personnage avec des formes et on voit sa silhouette.
import { el } from '../../../commun/outils.js';
import { rangeeChoix, JAMAIS_OBLIGE, avecLisMoi } from '../histoire/commun.js';
import { dessinerFormes, lectureFormes, FORMES, HAUTS, TAILLES, COULEURS_FORMES, FORMES_DEFAUT, EXPRESSIONS, SENS_FORMES } from '../personnage/commun.js';
import { melanger } from '../../../commun/outils.js';
import { noterHypothese } from '../../../commun/hypothese.js';

export const EXEMPLES = {
  magicien: { nom: 'Azur, le grand magicien', o: { tete: 'rond', corps: 'triangle', haut: 'chapeau', taille: 'grand', couleur: '#2f86c4', couleur2: '#ffd84a' } },
  lapin: { nom: 'Pompon, le petit lapin', o: { tete: 'rond', corps: 'rond', haut: 'oreilles-longues', taille: 'petit', couleur: '#f39c34', couleur2: '#fff8ea' } },
  robot: { nom: 'Boulon, le robot jardinier', o: { tete: 'carre', corps: 'carre', haut: 'antenne', taille: 'moyen', couleur: '#9aa0aa', couleur2: '#5bbf5f' } },
  renard: { nom: 'Flèche, la renarde rapide', o: { tete: 'triangle', corps: 'triangle', haut: 'oreilles-pointues', taille: 'moyen', couleur: '#e8536a', couleur2: '#fff8ea', queue: true } },
  ours: { nom: 'Bruno, l\'ours boulanger', o: { tete: 'rond', corps: 'rond', haut: 'oreilles-rondes', taille: 'grand', couleur: '#8a5a33', couleur2: '#ffd84a' } },
};
const PAREILS = [{ nom: 'Pierre', o: { tete: 'rond', corps: 'carre', taille: 'moyen', couleur: '#5bbf5f' } }, { nom: 'Paul', o: { tete: 'rond', corps: 'carre', taille: 'moyen', couleur: '#e8536a' } }];

function monter(zone, livre) {
  const app = { o: { ...FORMES_DEFAUT, ...livre.lire('formes', {}) }, silhouette: false };
  const scene = el('div', { class: 'cp-scene' });
  zone.append(scene);

  const figure = (o, { silhouette = false, nom = '' } = {}) => el('figure', { class: 'cp-figure', html: dessinerFormes(o, { silhouette, titre: nom }) + (nom ? `<figcaption>${nom}</figcaption>` : '') });

  // Une galerie de personnages, avec un bouton « Remplir en noir »
  app.galerie = (liste, { noir = false, texte = '' } = {}) => {
    app.mode = 'galerie';
    let n = noir;
    const grille = el('div', { class: 'cp-galerie' });
    const dessiner = () => grille.replaceChildren(...liste.map((x) => figure(x.o, { silhouette: n, nom: n ? '?' : x.nom })));
    const bouton = el('button', { type: 'button', class: 'grand', 'data-role': 'noir', onclick: () => { n = !n; dessiner(); bouton.textContent = n ? '🎨 Remettre les couleurs' : '⬛ Remplir en noir'; livre.signaler('noir', n); } }, n ? '🎨 Remettre les couleurs' : '⬛ Remplir en noir');
    dessiner();
    scene.replaceChildren(el('div', { class: 'hs-panneau large' }, texte ? el('p', { class: 'hs-question' }, texte) : '', grille, el('div', { class: 'cp-centre' }, bouton)));
  };

  // Le jeu : relier chaque silhouette à un personnage (sans aucun retour), puis « 🔒 Je vérifie » UNE fois (règle du 19/12)
  app.jeu = () => {
    app.mode = 'jeu';
    const ids = melanger(Object.keys(EXEMPLES)).slice(0, 3);
    const paires = {}; // silhouette → personnage choisi
    let choisie = null, verifie = false;
    const haut = el('div', { class: 'cp-galerie' });
    const bas = el('div', { class: 'cp-galerie petite' });
    const dit = el('p', { class: 'hs-dit' }, 'Touche une silhouette, puis le personnage qui va avec. Quand les trois sont reliées, vérifie.');
    const btn = el('button', { type: 'button', class: 'principal', 'data-role': 'verifier', disabled: true, onclick: () => verifier() }, '🔒 Je vérifie mes 3 paires');
    const lettre = (id) => String.fromCharCode(65 + [...ids].sort().indexOf(id)); // A, B, C : l'étiquette du personnage en bas
    const dessiner = () => {
      haut.replaceChildren(...ids.map((id) => {
        const f = figure(EXEMPLES[id].o, { silhouette: !verifie, nom: verifie ? EXEMPLES[id].nom : '?' });
        const p = paires[id];
        const marque = p ? el('span', { class: 'cp-paire' }, verifie ? (p === id ? '👍' : `🤔 ${lettre(p)} → c'était ${lettre(id)}`) : `→ ${lettre(p)}`) : '';
        return el('button', { type: 'button', class: `cp-carte-sil${choisie === id ? ' actif' : ''}${verifie ? (p === id ? ' trouve' : ' rate') : ''}`, 'data-sil': id, disabled: verifie, onclick: () => { choisie = id; dessiner(); } }, f, marque);
      }));
      bas.replaceChildren(...[...ids].sort().map((id) => el('button', { type: 'button', class: 'cp-carte-sil', 'data-perso': id, disabled: verifie, onclick: () => {
        if (!choisie || verifie) return;
        for (const k of Object.keys(paires)) if (paires[k] === id) delete paires[k]; // un personnage ne va qu'avec une ombre
        paires[choisie] = id; choisie = null; dessiner();
      } }, figure(EXEMPLES[id].o), el('b', { class: 'cp-lettre' }, lettre(id)))));
      btn.disabled = verifie || Object.keys(paires).length < ids.length;
    };
    const verifier = () => {
      if (verifie || Object.keys(paires).length < ids.length) return;
      verifie = true;
      const bons = ids.filter((id) => paires[id] === id).length;
      dessiner();
      noterHypothese(livre, { id: 'silhouettes', question: 'Relier trois silhouettes à leurs personnages', pari: `${bons} paire${bons > 1 ? 's' : ''} sur 3`, reponse: '3 paires', proche: bons === 3 });
      dit.textContent = bons === 3 ? '👍 Tes trois paires tiennent, rien qu\'avec leur ombre : ce qui dépasse et la taille suffisaient.' : `🤔 ${bons} paire${bons > 1 ? 's' : ''} sur 3. Les ombres se montrent maintenant en couleurs : regarde ce qui dépasse (oreilles, chapeau, antenne, queue) et la taille.`;
      if (bons === 3) livre.reussir('silhouettes');
      livre.signaler('jeu-fini');
    };
    dessiner();
    scene.replaceChildren(el('div', { class: 'hs-panneau large' }, haut, dit, bas, el('div', { class: 'cp-centre rangee' }, btn, el('button', { type: 'button', 'data-role': 'rejouer', onclick: () => app.jeu() }, '↺ Rejouer'))));
  };

  // Les trois formes de base
  app.trois = () => {
    app.mode = 'trois';
    scene.replaceChildren(el('div', { class: 'cp-galerie' }, ...['rond', 'carre', 'triangle'].map((f) => el('div', { class: 'cp-forme-base' },
      el('div', { html: dessinerFormes({ tete: f, corps: f, taille: 'moyen', couleur: { rond: '#f39c34', carre: '#2f86c4', triangle: '#e8536a' }[f], couleur2: '#fff8ea', expression: 'neutre' }) }),
      el('b', {}, { rond: '⚪ Rond', carre: '🟧 Carré', triangle: '🔺 Triangle' }[f], ' = ', SENS_FORMES[f].mot), el('p', {}, SENS_FORMES[f].phrase)))));
  };

  // L'atelier : assembler un personnage, voir sa silhouette et ce qu'il fait penser
  app.atelier = (modele) => {
    app.mode = 'atelier';
    if (modele) app.o = { ...FORMES_DEFAUT, ...modele };
    const vue = el('div', { class: 'cp-vue' });
    const lecture = el('div', { class: 'cp-lecture', 'aria-live': 'polite' });
    const btnSil = el('button', { type: 'button', class: 'grand', 'data-role': 'silhouette', onclick: () => { app.silhouette = !app.silhouette; dessiner(); livre.signaler('silhouette', app.silhouette); } });
    const dessiner = () => {
      vue.innerHTML = dessinerFormes(app.o, { silhouette: app.silhouette });
      btnSil.textContent = app.silhouette ? '🎨 Remettre les couleurs' : '⬛ Test de la silhouette';
      const l = lectureFormes(app.o);
      lecture.innerHTML = `<b>On dirait quelqu'un de ${l.mots.join(' et ')}.</b>${l.phrases.map((p) => `<br>${p}`).join('')}`;
      livre.garder('formes', app.o);
    };
    const reglage = (titre, cle, choix, couleurs) => el('div', { class: 'hs-morceau' }, el('div', { class: 'hs-etiquette' }, titre),
      rangeeChoix(choix, app.o[cle], (v) => { app.o[cle] = v; dessiner(); livre.signaler('change', app.o); }, { couleurs }));
    const reglages = el('div', { class: 'cp-reglages' },
      reglage('Tête', 'tete', FORMES), reglage('Corps', 'corps', FORMES), reglage('Taille', 'taille', TAILLES), reglage('Ce qui dépasse en haut', 'haut', HAUTS),
      reglage('Couleur principale', 'couleur', COULEURS_FORMES, true), reglage('Deuxième couleur', 'couleur2', ['#fff8ea', ...COULEURS_FORMES], true),
      reglage('Une queue ?', 'queue', [[false, 'Non'], [true, 'Oui']]), reglage('Visage', 'expression', EXPRESSIONS.slice(0, 6)));
    scene.replaceChildren(el('div', { class: 'cp-atelier' }, el('div', { class: 'cp-gauche' }, vue, btnSil, lecture), reglages));
    dessiner();
  };
  app.regler = (cle, v) => { if (app.mode !== 'atelier') app.atelier(); app.o[cle] = v; app.atelier(); };
  app.atelier();
  return app;
}

const liste = (...ids) => ids.map((id) => EXEMPLES[id]);

export default avecLisMoi({
  titre: 'Du croquis à la fiche',
  sousTitre: 'formes, silhouette et couleurs',
  monter,
  pages: [
    {
      chapitre: 'Silhouette', titre: 'D\'abord, des croquis',
      texte: `<p>Avant d'écrire la fiche d'un personnage, les dessinateurs font des dizaines de <span class="mot" data-def="Un dessin rapide, fait en quelques traits, pour chercher une idée. On en jette beaucoup !">croquis</span>.</p>
        <p>Ils cherchent une allure qu'on n'oublie pas : une forme de tête, une taille, un chapeau, des oreilles… Puis ils gardent le meilleur et le mettent au propre sur une <b>fiche</b>.</p>
        <p>Voici quelques personnages inventés pour ce livre.</p>
        <button class="montre" data-action="galerie">Montre-moi des personnages</button>`,
      entree(app) { app.galerie(liste('magicien', 'lapin', 'robot')); },
      actions: { galerie(app, livre) { app.galerie(liste('magicien', 'lapin', 'robot', 'renard', 'ours')); livre.dire('Cinq personnages, cinq allures. Lequel préfères-tu ?'); } },
    },
    {
      chapitre: 'Silhouette', titre: 'Le test de la silhouette',
      texte: `<p>Une astuce des créateurs de dessins animés et de jeux vidéo : <b>remplir le personnage tout en noir</b>.</p>
        <p>Il ne reste que son ombre, sa <span class="mot" data-def="La forme du contour d'une personne ou d'un objet, remplie d'une seule couleur, comme une ombre chinoise.">silhouette</span>. Si on le reconnaît <b>encore</b>, c'est une réussite : on le reconnaîtra de loin, en petit, dans une case de BD bien remplie.</p>
        <button class="montre" data-action="noir">Remplis-les en noir</button>
        <p data-quand="noir" class="cache">Tu les reconnais ? Les oreilles, le chapeau et la taille suffisent.</p>`,
      entree(app) { app.galerie(liste('magicien', 'lapin', 'robot')); },
      actions: { noir(app) { app.galerie(liste('magicien', 'lapin', 'robot'), { noir: true }); } },
    },
    {
      chapitre: 'Silhouette', titre: 'Jeu : qui se cache dans l\'ombre ?',
      texte: `<p>Trois silhouettes en haut, trois personnages en couleurs en bas.</p>
        <p>Touche une silhouette, puis le personnage qui va avec. Regarde ce qui <b>dépasse</b> : oreilles, chapeau, antenne, queue… et la <b>taille</b>.</p>
        <p>Le livre ne dit rien pendant que tu relies : quand les trois paires sont faites, appuie sur <b>🔒 Je vérifie</b>, une seule fois.</p>
        <button class="montre" data-action="jeu">Nouvelle partie</button>
        <div data-quand="jeu-fini" class="cache encadre retiens">Une bonne silhouette, c'est un personnage qu'on reconnaît <b>sans ses couleurs</b>.</div>`,
      entree(app) { app.jeu(); },
      actions: { jeu(app) { app.jeu(); } },
    },
    {
      chapitre: 'Silhouette', titre: 'Deux personnages trop pareils',
      texte: `<p>Voici Pierre et Paul. En couleurs, on les distingue : l'un est vert, l'autre rouge.</p>
        <p>Mais <b>en noir</b> ? Impossible ! Ils ont la même tête, le même corps, la même taille.</p>
        <p>Pour les rendre différents, change leur <b>forme</b>, pas seulement leur couleur : l'un grand et mince, l'autre petit et rond, avec une mèche…</p>
        <button class="montre" data-action="noir">Remplis-les en noir</button>
        <button class="montre" data-action="reparer">Rends-les différents</button>`,
      entree(app) { app.galerie(PAREILS); },
      actions: {
        noir(app) { app.galerie(PAREILS, { noir: true }); },
        reparer(app, livre) {
          app.galerie([{ nom: 'Pierre', o: { ...PAREILS[0].o, taille: 'grand', corps: 'triangle', haut: 'meche' } }, { nom: 'Paul', o: { ...PAREILS[1].o, taille: 'petit', corps: 'rond', haut: 'oreilles-rondes' } }], { noir: true });
          livre.dire('Même en noir, on voit tout de suite qui est qui : un grand pointu, un petit rond.', 'bon');
        },
      },
    },
    {
      chapitre: 'Formes', titre: 'Rond, carré, triangle',
      texte: `<p>Beaucoup de dessinateurs construisent un personnage avec <b>trois formes de base</b>. Chacune fait penser à quelque chose :</p>
        <ul><li>⚪ <b>le rond</b> : doux, gentil, rassurant (pas de coins qui piquent) ;</li>
        <li>🟧 <b>le carré</b> : solide, fiable, qui ne bouge pas facilement ;</li>
        <li>🔺 <b>le triangle</b> : vif, rapide, malin… parfois piquant.</li></ul>
        <p>Les grands appellent ça le <span class="mot" data-def="L'idée que les formes simples font naître des impressions : le rond rassure, le carré paraît stable, la pointe paraît active ou dangereuse.">langage des formes</span>.</p>
        <button class="montre" data-action="trois">Montre-moi les trois</button>`,
      entree(app) { app.trois(); },
      actions: { trois(app) { app.trois(); } },
    },
    {
      chapitre: 'Formes', titre: 'Mélanger les formes',
      texte: `<p>Un personnage n'est pas obligé d'être tout rond ou tout pointu. On <b>mélange</b>.</p>
        <p>Bruno l'ours boulanger est presque tout rond : on lui confierait son goûter. Flèche la renarde est faite de triangles : elle file comme le vent.</p>
        <p>Et un corps rond avec des oreilles pointues ? Quelqu'un de gentil… mais de vif !</p>
        <button class="montre" data-action="ours">L'ours tout rond</button>
        <button class="montre" data-action="renarde">La renarde en triangles</button>
        <button class="montre" data-action="melange">Un mélange</button>
        ${JAMAIS_OBLIGE}`,
      entree(app) { app.atelier(EXEMPLES.ours.o); },
      actions: {
        ours(app) { app.atelier(EXEMPLES.ours.o); },
        renarde(app) { app.atelier(EXEMPLES.renard.o); },
        melange(app, livre) { app.atelier({ tete: 'rond', corps: 'rond', haut: 'oreilles-pointues', taille: 'petit', couleur: '#ffd84a', couleur2: '#fff8ea', queue: true }); livre.dire('Rond et pointu à la fois : doux et vif.'); },
      },
    },
    {
      chapitre: 'Couleurs', titre: 'Ce que disent les couleurs',
      texte: `<p>Les couleurs aussi font penser à des choses. Chez nous, souvent :</p>
        <ul><li>🟠 orange, jaune : la joie, la chaleur ;</li><li>🔵 bleu, vert : le calme, la confiance, la nature ;</li>
        <li>🔴 rouge : l'énergie, l'envie… ou la colère ;</li><li>🟣 violet : le mystère, la magie ;</li><li>⚫ couleurs sombres : le secret, la nuit.</li></ul>
        <p>Attention : ça change selon les pays et les époques. Ce sont des <b>habitudes</b>, pas des règles.</p>
        <button class="montre" data-action="couleur">Change sa couleur</button>`,
      entree(app) { if (app.mode !== 'atelier') app.atelier(); },
      actions: { couleur(app, livre) { const i = (COULEURS_FORMES.indexOf(app.o.couleur) + 1) % COULEURS_FORMES.length; app.regler('couleur', COULEURS_FORMES[i]); livre.dire('Lis sous le personnage ce que cette couleur fait penser.'); } },
    },
    {
      chapitre: 'À toi', titre: 'À toi : assemble ton personnage',
      texte: `<p>Choisis une tête, un corps, une taille, ce qui dépasse, les couleurs.</p>
        <p>Puis fais le <b>test de la silhouette</b> : le reconnaîtrais-tu en noir ?</p>
        <p>Quand il te plaît, recopie ses idées dans le livre <a href="livre.html?l=creer/perso-fabrique">📝 Fabrique ton personnage</a>.</p>
        <div data-quand="silhouette" class="cache encadre retiens">Une silhouette qu'on reconnaît + des formes qui disent son caractère + des couleurs choisies : voilà une allure qu'on n'oublie pas.</div>`,
      entree(app) { if (app.mode !== 'atelier') app.atelier(); },
      quand: { silhouette(oui, livre) { if (oui) livre.reussir('assemble'); } },
    },
  ],
});
