// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « Jardinier ou architecte ? » : les deux grandes familles d'écrivains, et un quiz sans jugement.
import { el } from '../../../commun/outils.js';
import { preparer, mot, source, libre } from '../methodes/commun.js';
import { jardinSVG, planSVG } from '../methodes/dessins.js';
import { QUESTIONS, position, profil } from '../methodes/quiz.js';

const FICHES = {
  jardinier: {
    titre: '🌱 Le jardinier',
    dit: 'J\'écris pour découvrir mon histoire.',
    forces: ['Les surprises : l\'histoire étonne même celui qui l\'écrit, alors elle étonne aussi le lecteur.', 'La vie : les personnages font ce qu\'ils feraient « pour de vrai », pas ce qu\'un plan leur ordonne.', 'On commence tout de suite, dès qu\'on a une idée.'],
    pieges: ['L\'histoire s\'enlise : il se passe des choses, mais on ne sait plus où on va.', 'On ne trouve pas la fin.', 'Des détails du début ne servent à rien à la fin.'],
    astuces: ['Garde une petite idée de la fin, même floue.', 'Bloqué ? Demande-toi ce que veut le héros, puis mets-lui un obstacle.', 'Après le premier jet, relis et réécris : c\'est là qu\'on rend tout cohérent.'],
  },
  architecte: {
    titre: '📐 L\'architecte',
    dit: 'Je prépare mon plan, puis je construis.',
    forces: ['Tout s\'emboîte : les indices sont posés au bon endroit, la fin est préparée.', 'On ne se perd pas : on sait toujours quelle est la prochaine étape.', 'Parfait pour les énigmes et les histoires à surprise finale.'],
    pieges: ['Le plan peut devenir une prison : les personnages ont l\'air de marionnettes.', 'On peut passer tant de temps à préparer qu\'on n\'écrit jamais.', 'Moins de surprises pour l\'écrivain, donc moins d\'envie d\'écrire.'],
    astuces: ['Un plan n\'est pas une loi : change-le si une meilleure idée arrive.', 'Prévois les grandes étapes, laisse les petites se découvrir.', 'Commence par écrire la scène qui te donne le plus envie.'],
  },
};

function ficheHTML(f, ouverte) {
  const liste = (t, x) => `<h4>${t}</h4><ul>${x.map((l) => `<li>${l}</li>`).join('')}</ul>`;
  return `<h3>${f.titre}</h3><p class="em-dit">« ${f.dit} »</p>${ouverte ? liste('💪 Ses forces', f.forces) + liste('🕳️ Ses pièges', f.pieges) + liste('💡 Des astuces', f.astuces) : ''}`;
}

function monter(zone, livre) {
  const app = { etapeJardin: 4, etapePlan: 4, ouverte: null, choix: livre.lire('choix', {}), q: 0, mode: 'scene' };
  const jardin = el('div', { class: 'em-moitie', 'data-cote': 'jardinier' });
  const plan = el('div', { class: 'em-moitie', 'data-cote': 'architecte' });
  const scene = el('div', { class: 'em-scene' }, jardin, plan);
  const curseur = el('input', { type: 'range', min: 0, max: 100, value: livre.lire('curseur', 50), class: 'em-curseur', 'aria-label': 'Ma place entre jardinier et architecte' });
  const etiquette = el('div', { class: 'em-curseur-texte' });
  const regle = el('div', { class: 'em-regle' }, el('span', {}, '🌱 Jardinier'), curseur, el('span', {}, '📐 Architecte'));
  const panneau = el('div', { class: 'em-panneau' });
  zone.append(scene, el('div', { class: 'em-bloc-curseur' }, regle, etiquette), panneau);

  const placer = (x) => {
    curseur.value = x;
    const f = x < 35 ? 'plutôt jardinier' : x <= 65 ? 'un peu des deux' : 'plutôt architecte';
    etiquette.textContent = `Ma place : ${f}`;
    scene.style.setProperty('--part-jardin', `${100 - x}%`);
  };
  curseur.addEventListener('input', () => { placer(Number(curseur.value)); livre.garder('curseur', Number(curseur.value)); livre.signaler('curseur', Number(curseur.value)); });

  app.dessiner = () => {
    zone.classList.toggle('em-mode-quiz', app.mode === 'quiz');
    jardin.innerHTML = jardinSVG(app.etapeJardin);
    plan.innerHTML = planSVG(app.etapePlan);
    for (const [cote, n] of [['jardinier', jardin], ['architecte', plan]]) n.classList.toggle('choisi', app.ouverte === cote);
    if (app.mode === 'quiz') return app.dessinerQuiz();
    panneau.replaceChildren(...['jardinier', 'architecte'].map((cote) => el('div', { class: `em-fiche ${app.ouverte === cote ? 'ouverte' : ''}`, html: ficheHTML(FICHES[cote], app.ouverte === cote) },
      el('button', { class: 'em-gros', onclick: () => app.ouvrir(app.ouverte === cote ? null : cote) }, app.ouverte === cote ? 'Refermer' : 'Ses forces et ses pièges'))));
  };
  app.ouvrir = (cote) => { app.ouverte = cote; app.mode = 'scene'; app.dessiner(); if (cote) livre.signaler('fiche', cote); };
  for (const [cote, n] of [['jardinier', jardin], ['architecte', plan]]) n.addEventListener('click', () => app.ouvrir(cote));

  /** Fait pousser le jardin ou construire la maison, étape par étape */
  // Renvoie false si l'animation a été arrêtée en route (changement de page : app.nouvellePage)
  app.animer = async (cote) => {
    const jeton = app.jeton;
    app.ouverte = cote;
    for (let i = 0; i <= 4; i++) {
      if (cote === 'jardinier') app.etapeJardin = i; else app.etapePlan = i;
      app.dessiner();
      await new Promise((r) => setTimeout(r, 450));
      if (app.jeton !== jeton) return false;
    }
    return true;
  };
  /** Arrivée sur une page (methodes/commun.js) : arrête une animation en cours et remet les deux dessins entiers */
  app.jeton = 0;
  app.nouvellePage = () => { app.jeton++; app.etapeJardin = 4; app.etapePlan = 4; };

  // ---------- Le quiz ----------
  app.quiz = (depuisDebut) => { app.mode = 'quiz'; if (depuisDebut) { app.choix = {}; app.q = 0; livre.garder('choix', {}); } else app.q = Math.min(Object.keys(app.choix).length, QUESTIONS.length); app.dessiner(); };
  app.repondre = (i, p) => {
    app.choix = { ...app.choix, [i]: p };
    livre.garder('choix', app.choix);
    app.q = i + 1;
    if (app.q >= QUESTIONS.length) { const x = position(Object.values(app.choix)); placer(x); livre.garder('curseur', x); livre.reussir('quiz'); livre.signaler('fini', profil(Object.values(app.choix))); }
    app.dessiner();
  };
  app.dessinerQuiz = () => {
    if (app.q >= QUESTIONS.length) {
      const pr = profil(Object.values(app.choix));
      panneau.replaceChildren(el('div', { class: 'em-resultat' },
        el('h3', {}, pr.titre), el('p', {}, pr.texte),
        el('p', { class: 'em-petit' }, 'Ce n\'est pas une note, ni une prison : c\'est juste une photo d\'aujourd\'hui. Demain, pour une autre histoire, tu feras peut-être autrement. Tu peux déplacer le curseur toi-même.'),
        el('div', { class: 'em-boutons' },
          el('a', { class: 'bouton', href: 'livre.html?l=creer/methode-debut' }, '🌱 Partir du début'),
          el('a', { class: 'bouton', href: 'livre.html?l=creer/methode-fin' }, '🏁 Partir de la fin'),
          el('a', { class: 'bouton', href: 'livre.html?l=creer/methode-melanger' }, '🍲 Mélanger'),
          el('button', { onclick: () => app.quiz(true) }, '🔁 Refaire le quiz'))));
      return;
    }
    const q = QUESTIONS[app.q];
    panneau.replaceChildren(el('div', { class: 'em-quiz' },
      el('div', { class: 'em-petit' }, `Question ${app.q + 1} sur ${QUESTIONS.length}`),
      el('h3', {}, q.texte),
      ...q.reponses.map((r) => el('button', { class: `em-gros em-reponse ${app.choix[app.q] === r.p ? 'actif' : ''}`, onclick: () => app.repondre(app.q, r.p) }, r.t)),
      app.q > 0 ? el('button', { class: 'petit', onclick: () => { app.q--; app.dessiner(); } }, '◀ Question précédente') : null));
  };

  placer(Number(curseur.value));
  app.dessiner();
  return app;
}

export default preparer({
  titre: 'Jardinier ou architecte ?',
  sousTitre: 'deux grandes façons d\'écrire une histoire',
  monter,
  pages: [
    {
      chapitre: 'Deux familles',
      titre: 'Chaque écrivain a sa façon',
      texte: `
        <p>Comment fait-on pour écrire une histoire ? Il n'y a <b>pas une seule bonne réponse</b>. Chaque écrivain a sa façon de faire, et ces façons s'appellent des <b>méthodes</b>.</p>
        <p>L'écrivain américain George R. R. Martin (il a écrit de très gros livres de ${mot('fantasy', 'Des histoires avec de la magie, des dragons, des mondes inventés.')}) a proposé une comparaison devenue célèbre. En 2006, il a dit dans un entretien : « Il y a beaucoup de sortes d'écrivains. J'aime utiliser la comparaison des <b>architectes</b> et des <b>jardiniers</b>. » ${source('martinAnalogie')}</p>
        <p>À droite, tu vois les deux. Touche chacun pour le découvrir.</p>
        <button class="montre" data-action="lesDeux">Montre-moi les deux familles</button>
        ${libre('Ce sont des façons de faire, pas des règles. Chaque écrivain a la sienne : tu peux les mélanger, ou inventer la tienne.')}`,
      entree(app) { app.mode = 'scene'; app.ouverte = null; app.dessiner(); },
      actions: { async lesDeux(app) { if (await app.animer('jardinier') && await app.animer('architecte')) app.ouvrir(null); } },
    },
    {
      titre: 'L\'architecte prépare tout',
      texte: `
        <p>Un ${mot('architecte', 'La personne qui dessine les plans d\'une maison avant qu\'on la construise.')} dessine la maison entière avant de poser la première brique. Il sait où seront les portes, les fenêtres, les tuyaux.</p>
        <p>Martin le dit ainsi : certains écrivains sont des architectes, « ils prévoient tout, ils dessinent le plan de tout » avant de commencer. ${source('martinArchitecte')}</p>
        <p>Un écrivain architecte connaît sa <b>fin</b> avant d'écrire la première ligne. Il fait une liste des scènes, il place des indices. Puis il écrit en suivant son plan.</p>
        <button class="montre" data-action="architecte">Montre-moi l'architecte</button>
        <p>Regarde ses forces et ses pièges sous le dessin. Le livre <a href="livre.html?l=creer/methode-fin">Partir de la fin</a> et <a href="livre.html?l=creer/methode-flocon">la méthode du flocon</a> sont des outils d'architecte.</p>`,
      entree(app) { app.mode = 'scene'; app.etapePlan = 4; app.ouvrir('architecte'); },
      actions: { async architecte(app) { if (await app.animer('architecte')) app.ouvrir('architecte'); } },
    },
    {
      titre: 'Le jardinier fait pousser',
      texte: `
        <p>Un jardinier, lui, plante une graine, l'arrose, et regarde ce qui pousse. Il ne sait pas exactement quelle forme aura la plante.</p>
        <p>Pour Martin, les écrivains jardiniers savent à peu près quelle graine ils ont plantée (une histoire qui fait peur ou une histoire dans l'espace), « mais ils ne savent pas quelle taille elle aura, ni quelle forme elle prendra ». ${source('martinJardinier')}</p>
        <p>Le jardinier écrit pour <b>découvrir</b> son histoire. On appelle parfois ça l'${mot('écriture de découverte', 'Écrire sans plan : on découvre l\'histoire en l\'écrivant, comme un explorateur découvre un pays en marchant.')}.</p>
        <button class="montre" data-action="jardinier">Montre-moi le jardinier</button>
        <p>Et Martin, lui ? Il a dit : « Je suis bien plus jardinier qu'architecte. » ${source('martinLui')} Le livre <a href="livre.html?l=creer/methode-debut">Partir du début et déambuler</a> est fait pour les jardiniers.</p>`,
      entree(app) { app.mode = 'scene'; app.etapeJardin = 4; app.ouvrir('jardinier'); },
      actions: { async jardinier(app) { if (await app.animer('jardinier')) app.ouvrir('jardinier'); } },
    },
    {
      titre: 'Personne n\'est tout l\'un ou tout l\'autre',
      texte: `
        <p>Remarque ce que dit Martin : « <b>bien plus</b> jardinier qu'architecte ». Pas « seulement jardinier ». Comme beaucoup d'écrivains, il est quelque part <b>entre les deux</b>.</p>
        <p>C'est comme une règle avec deux bouts. Tout à gauche, quelqu'un qui n'a aucun plan. Tout à droite, quelqu'un qui a tout prévu. La plupart des gens sont au milieu, un peu plus d'un côté ou de l'autre.</p>
        <div class="encadre defi">Déplace le curseur sous le dessin : où te places-tu aujourd'hui ?</div>
        <div data-quand="curseur" class="cache"><p>Tu vois ? Le dessin change avec toi : plus de jardin ou plus de plan. Il n'y a pas de bonne place.</p></div>
        <p>Et ta place peut <b>changer</b> d'une histoire à l'autre : une énigme demande souvent plus de plan qu'un conte qu'on invente en se promenant.</p>`,
      entree(app) { app.mode = 'scene'; app.ouvrir(null); },
    },
    {
      chapitre: 'Le quiz',
      titre: 'Quel écrivain es-tu ?',
      texte: (livre) => `
        <p>Réponds à ${QUESTIONS.length} petites questions, à droite. Il n'y a <b>pas de bonne ni de mauvaise réponse</b> : réponds ce qui te ressemble vraiment.</p>
        <p>À la fin, le curseur se place tout seul, et tu découvres quelle façon d'écrire pourrait te plaire, avec des idées de livres à ouvrir ensuite.</p>
        <button class="montre" data-action="recommencer">Recommencer le quiz</button>
        ${livre.reussites().quiz ? '<p class="em-fait">✔ Tu as déjà fait le quiz. Tu peux le refaire : les réponses changent parfois avec l\'humeur !</p>' : ''}
        <div data-quand="fini" class="cache encadre">Ce résultat n'est pas une étiquette collée pour toujours. Essaie même la méthode « de l'autre côté » : on apprend beaucoup en changeant ses habitudes.</div>`,
      entree(app) { app.quiz(false); },
      sortie(app) { app.mode = 'scene'; },
      actions: { recommencer(app) { app.quiz(true); } },
    },
    {
      titre: 'Ni bien ni mal',
      texte: `
        <p>De très bons livres ont été écrits par des jardiniers, et de très bons livres par des architectes. Ce qui compte, c'est l'histoire qu'on obtient à la fin, pas le chemin pour y arriver.</p>
        <ul>
          <li>🌱 Le jardinier doit souvent <b>réécrire</b> après coup pour que tout soit cohérent.</li>
          <li>📐 L'architecte doit souvent <b>changer son plan</b> en route, quand une meilleure idée arrive.</li>
        </ul>
        <p>Les deux finissent donc par faire un peu de ce que fait l'autre !</p>
        ${libre('Beaucoup d\'écrivains font comme ça, mais tu peux inventer ta façon. Les autres livres de cette planche te montrent des outils : prends ceux qui te plaisent.')}
        <p>👉 <a href="livre.html?l=creer/methode-debut">Partir du début</a> · <a href="livre.html?l=creer/methode-fin">Partir de la fin</a> · <a href="livre.html?l=creer/methode-flocon">Le flocon</a> · <a href="livre.html?l=creer/methode-contraintes">Les contraintes</a> · <a href="livre.html?l=creer/methode-melanger">Mélanger et mon carnet</a></p>`,
      entree(app) { app.mode = 'scene'; app.ouvrir(null); },
    },
  ],
});
