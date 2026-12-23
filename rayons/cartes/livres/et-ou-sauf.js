// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre 2 : et, ou, sauf — et le piège du double compte.
import { el } from '../../../commun/outils.js';
import { PAQUET, CONDITIONS as C, MOTS, mot, calcul, brute, simple, tirerUne, compter } from '../jeu.js';
import { grilleCartes, afficheFraction, pari, simulateur, panneau, vues, questionCompacte, predireSimulation, PANNEAUX_CARTES } from '../widgets.js';

const LISTE = ['coeur', 'pique', 'rouge', 'noire', 'figure', 'as', 'roi', 'dame', 'pair', 'petite'];
const OPS = { et: 'ET', ou: 'OU', sauf: 'SAUF' };

const QUIZ = [
  { a: 'as', b: 'pique', op: 'ou', rep: 16, aide: '4 as + 13 piques − 1 (l\'as de pique, compté deux fois) = 16.' },
  { a: 'rouge', b: 'roi', op: 'et', rep: 2, aide: 'Les rois rouges : roi de cœur et roi de carreau.' },
  { a: 'noire', b: 'figure', op: 'ou', rep: 32, aide: '26 noires + 12 figures − 6 figures noires = 32.' },
  { a: 'figure', b: null, op: 'sauf', rep: 40, aide: '52 − 12 figures = 40.' },
  { a: 'roi', b: 'dame', op: 'ou', rep: 8, aide: '4 + 4 − 0 = 8 : une carte ne peut pas être à la fois roi et dame, pas de double compte.' },
  { a: 'coeur', b: 'rouge', op: 'ou', rep: 26, aide: 'Piège ! Tous les cœurs sont déjà rouges : 13 + 26 − 13 = 26.' },
];

function nomOp(op, a, b) {
  if (op === 'sauf') return `tout <b>sauf</b> ${C[a].nom}`;
  return `${C[a].nom} <b>${OPS[op]}</b> ${C[b].nom}`;
}

export default {
  titre: 'Et, ou, sauf',
  telephonePanneaux: PANNEAUX_CARTES, telephonePanneauxSiBesoin: true, // (téléphone : une vue par onglet, s'il le faut)
  sousTitre: 'deux conditions… et un piège',

  monter(zone, livre) {
    const app = { a: 'coeur', b: 'figure', op: null, montrerResultat: true };
    app.grille = grilleCartes({ choisir: false });
    app.fraction = afficheFraction();
    app.comptes = el('div', { class: 'bilan' });

    const rangee = (cle, classe, etiquette) => el('div', { class: `choix-conditions ${classe}` },
      el('span', { class: 'etiquette', html: etiquette }),
      ...LISTE.map((id) => el('button', { 'data-cond': id, 'data-essai': '', onclick: () => { app[cle] = id; app.maj(); livre.signaler('change', app); } }, C[id].court)));
    app.choixA = rangee('a', 'a', '<span class="cle-a"></span> A :');
    app.choixB = rangee('b', 'b', '<span class="cle-b"></span> B :');
    app.choixOp = el('div', { class: 'choix-conditions' }, el('span', { class: 'etiquette' }, 'On veut :'),
      ...Object.entries(OPS).map(([op, t]) => el('button', { 'data-op': op, 'data-essai': '', onclick: () => { app.op = op; app.maj(); livre.signaler('change', app); } },
        op === 'sauf' ? 'SAUF A' : `A ${t} B`)),
      el('button', { 'data-op': '', onclick: () => { app.op = null; app.maj(); } }, 'rien'));

    app.quiz = el('div', { class: 'cache' });
    app.pari = pari({ question: '', choix: [], livre, quandPari: (id) => livre.signaler('pari', id) });
    app.sim = simulateur({ titre: 'On tire une carte au hasard, encore et encore', tirer: () => tirerUne() });
    app.vue = vues(zone, {
      choix: panneau('Les deux conditions', app.choixA, app.choixB, app.choixOp),
      pari: panneau('Parie d\'abord', app.pari.element),
      grille: panneau(null, app.grille.element, app.comptes, app.fraction.element, app.quiz),
      sim: panneau(null, app.sim.element),
    });

    app.ensembles = () => {
      const tA = C[app.a].test, tB = app.b ? C[app.b].test : () => false;
      const nA = compter(tA), nB = compter(tB), nAB = compter((c) => tA(c) && tB(c));
      const res = app.op === 'et' ? (c) => tA(c) && tB(c) : app.op === 'ou' ? (c) => tA(c) || tB(c) : app.op === 'sauf' ? (c) => !tA(c) : () => false;
      return { tA, tB, nA, nB, nAB, res, n: compter(res) };
    };
    app.maj = () => {
      const e = app.ensembles();
      for (const b of app.choixA.querySelectorAll('button')) b.classList.toggle('actif', b.dataset.cond === app.a);
      for (const b of app.choixB.querySelectorAll('button')) b.classList.toggle('actif', b.dataset.cond === app.b);
      for (const b of app.choixOp.querySelectorAll('button')) b.classList.toggle('actif', b.dataset.op === (app.op || ''));
      app.choixB.classList.toggle('cache', app.op === 'sauf');
      app.grille.marquer(e.tA, 'marque-a');
      app.grille.marquer(app.op === 'sauf' ? null : e.tB, 'marque-b');
      app.grille.effacerPastilles();
      app.grille.actif = true;
      app.grille.choisir(app.montrerResultat && app.op ? e.res : null);
      app.grille.actif = false;
      const ligneAB = `<span class="cle-a"></span> A = ${C[app.a].court} : <b>${e.nA}</b> cartes`
        + (app.op === 'sauf' ? '' : ` &nbsp; <span class="cle-b"></span> B = ${C[app.b].court} : <b>${e.nB}</b> cartes &nbsp; <span class="cle-ab"></span> les deux à la fois : <b>${e.nAB}</b>`);
      let formule = '';
      if (app.montrerResultat) {
        if (app.op === 'et') formule = `A ET B : <span class="gros">${e.n}</span> ${e.n > 1 ? 'cartes (celles qui ont les deux cadres)' : e.n === 1 ? 'carte (celle qui a les deux cadres)' : 'carte (aucune n\'a les deux cadres)'}`;
        if (app.op === 'ou') formule = `A OU B : ${e.nA} + ${e.nB} − ${e.nAB} = <span class="gros">${e.n}</span> cartes`;
        if (app.op === 'sauf') formule = `SAUF A : 52 − ${e.nA} = <span class="gros">${e.n}</span> cartes`;
      }
      app.comptes.innerHTML = `<div>${ligneAB}</div><div>${formule}</div>`;
      app.fraction.element.classList.toggle('cache', !(app.montrerResultat && app.op));
      if (app.montrerResultat && app.op) app.fraction.maj(e.n, 52);
    };
    app.regler = (a, b, op, { resultat = true } = {}) => {
      app.a = a; app.b = b || app.b; app.op = op; app.montrerResultat = resultat; app.maj();
    };
    app.remettre = () => {
      app.quiz.classList.add('cache');
      app.vue.montrer('grille');
      app.grille.effacerMarques(); // l'éclair d'un « Montre-moi » ne reste pas sur la page suivante
      app.regler('coeur', 'figure', null);
    };
    app.remettre();
    return app;
  },

  pages: [
    {
      chapitre: 'Comprendre', titre: 'Deux conditions',
      texte: `<p>Dans le livre précédent, on gagnait avec une seule condition, par exemple « tirer un cœur ».</p>
<p>Maintenant, on en prend <b>deux</b> à la fois. Appelons-les A et B :</p>
<ul><li><span class="cle-a"></span> <b>A</b> = « c'est un cœur » : les cartes ont un <b>cadre bleu</b> ;</li>
<li><span class="cle-b"></span> <b>B</b> = « c'est une ${MOTS.figure} » : les cartes ont un <b>fond orange</b>.</li></ul>
<button class="montre" data-action="montrer">Montre-moi A et B</button>
<p>Regarde bien : trois cartes ont <b>les deux</b> en même temps (cadre bleu <b>et</b> fond orange, ça fait violet <span class="cle-ab"></span>). Ce sont le valet, la dame et le roi de cœur.</p>
<p>Ces trois cartes vont jouer un rôle très important…</p>`,
      entree(app) { app.remettre(); },
      actions: { montrer(app) { app.regler('coeur', 'figure', null); app.grille.caseDe('V♥').classList.add('eclair'); app.grille.caseDe('D♥').classList.add('eclair'); app.grille.caseDe('R♥').classList.add('eclair'); } },
    },
    {
      chapitre: 'Comprendre', titre: 'ET : les deux à la fois',
      texte: `<p>On gagne si la carte est un cœur <b>ET</b> une figure.</p>
<p>« ET » est exigeant : il faut <b>les deux conditions en même temps</b>. Un 5 de cœur ne suffit pas (pas une figure). Un roi de pique non plus (pas un cœur).</p>
<button class="montre" data-action="et">Montre-moi</button>
<p>Il ne reste que 3 cartes : valet, dame et roi de cœur.</p>
<p style="text-align:center">${calcul(3, 52)}</p>
<p>C'est petit ! Avec « ET », il y a toujours <b>moins</b> de cartes qui gagnent qu'avec une seule condition (ou autant, jamais plus).</p>`,
      entree(app) { app.remettre(); },
      actions: { et(app) { app.regler('coeur', 'figure', 'et'); } },
    },
    {
      chapitre: 'Comprendre', titre: 'OU : l\'un, l\'autre, ou les deux',
      texte: `<p>On gagne maintenant si la carte est un cœur <b>OU</b> une figure.</p>
<p>Attention au sens du mot. En mathématiques, « OU » veut dire : <b>au moins une</b> des deux conditions. Si la carte a les deux, ça gagne aussi !</p>
<p>(Ce n'est pas le « ou » du restaurant, « fromage ou dessert », où on n'a pas le droit aux deux.)</p>
<p>Les cartes qui gagnent : tous les cœurs, plus toutes les figures. Combien y en a-t-il ? Regarde la grille (cadres bleus, fonds orange), compte dans ta tête, puis verrouille ton nombre.</p>
<div data-hypothese="coeur-ou-figure"></div>
<div data-quand="hypothese-coeur-ou-figure" class="cache"><button class="montre" data-action="ou">Montre-moi encore</button>
<p>La page suivante explique le piège qui attend presque tout le monde ici.</p></div>`,
      entree(app, livre) {
        app.remettre();
        questionCompacte(livre, {
          id: 'coeur-ou-figure', question: 'Cœur OU figure : combien de cartes gagnent ?',
          nombre: { min: 0, max: 52, pas: 1, depart: 20, unite: 'cartes' }, tolerance: 1,
          pourquoi: [
            { v: 'somme', t: '13 cœurs + 12 figures', retour: 'C\'est le calcul de presque tout le monde… mais 3 cartes sont à la fois cœur et figure : on les a comptées deux fois.' },
            { v: 'double', t: 'Des cartes sont à la fois cœur et figure : je ne les compte qu\'une fois', juste: true },
          ],
          reponse: 22,
          reveler: () => app.regler('coeur', 'figure', 'ou'),
          expliquer: () => 'Le valet, la dame et le roi de cœur sont cœur <b>et</b> figure : ils ne comptent qu\'une fois.',
        });
      },
      actions: { ou(app) { app.regler('coeur', 'figure', 'ou'); } },
    },
    {
      chapitre: 'Comprendre', titre: 'Le piège du double compte',
      texte: `<p>Beaucoup de gens calculent comme ça : « 13 cœurs, plus 12 figures, ça fait 25 cartes ». <b>C'est faux !</b></p>
<p>Comptons ensemble, une carte après l'autre, en mettant une pastille à chaque fois qu'on compte une carte.</p>
<button class="montre" data-action="compteA">1. Compte les cœurs</button>
<p data-quand="compteA" class="cache">13 pastilles. Continuons.</p>
<button class="montre" data-action="compteB">2. Puis compte les figures</button>
<div data-quand="compteB" class="cache"><p>Tu vois les pastilles rouges « 2 » ? Le valet, la dame et le roi de cœur ont été comptés <b>deux fois</b> : une fois comme cœur, une fois comme figure.</p>
<p>Il y a 25 pastilles, mais seulement <b>22 cartes</b> différentes. Il faut enlever les 3 cartes comptées en trop :</p>
<p style="text-align:center"><b>13 + 12 − 3 = 22</b></p>
<p style="text-align:center">${calcul(22, 52)}</p></div>`,
      entree(app) { app.remettre(); app.regler('coeur', 'figure', null); },
      actions: {
        compteA(app, livre) {
          app.regler('coeur', 'figure', null);
          for (const c of PAQUET) if (C.coeur.test(c)) app.grille.pastille(c.id, '1');
          livre.signaler('compteA');
        },
        compteB(app, livre) {
          app.regler('coeur', 'figure', null);
          for (const c of PAQUET) {
            const n = (C.coeur.test(c) ? 1 : 0) + (C.figure.test(c) ? 1 : 0);
            if (n) app.grille.pastille(c.id, String(n), n === 2 ? 'double' : '');
          }
          livre.signaler('compteB');
          livre.dire('25 pastilles… pour 22 cartes seulement !', 'attention');
        },
      },
    },
    {
      chapitre: 'Comprendre', titre: 'La règle du OU',
      texte: `<p>Voici la règle pour ne jamais tomber dans le piège :</p>
<div class="encadre"><b>A OU B</b> = cartes de A + cartes de B − cartes qui ont <b>les deux</b>.</div>
<p>On enlève celles qui ont les deux, parce qu'on les a comptées deux fois.</p>
<p>Essayons avec « une carte rouge OU une figure » :</p>
<ul><li>26 cartes rouges ;</li><li>12 figures ;</li><li>6 figures rouges (valet, dame, roi de cœur et de carreau), comptées deux fois.</li></ul>
<p style="text-align:center"><b>26 + 12 − 6 = 32</b> &nbsp; donc &nbsp; ${calcul(32, 52)}</p>
<button class="montre" data-action="rougeFigure">Montre-moi</button>`,
      entree(app) { app.remettre(); },
      actions: { rougeFigure(app) { app.regler('rouge', 'figure', 'ou'); } },
    },
    {
      chapitre: 'Comprendre', titre: 'Quand il n\'y a pas de piège',
      texte: `<p>Parfois, aucune carte ne peut avoir les deux conditions à la fois.</p>
<p>Par exemple « un cœur OU un pique » : une carte ne peut pas être cœur et pique en même temps ! On dit que les deux conditions sont ${mot('incompatibles', 'Elles ne peuvent pas être vraies en même temps sur la même carte.')}.</p>
<p>Alors il n'y a rien à enlever :</p>
<p style="text-align:center"><b>13 + 13 − 0 = 26</b> &nbsp; donc &nbsp; ${calcul(26, 52)}</p>
<button class="montre" data-action="coeurPique">Montre-moi</button>
<p>Pareil pour « un roi OU une dame » : 4 + 4 − 0 = 8 cartes.</p>
<button class="montre" data-action="roiDame">Montre-moi</button>
<div class="encadre attention">Avant d'additionner, demande-toi toujours : « est-ce qu'une carte peut avoir les deux ? »</div>`,
      entree(app) { app.remettre(); },
      actions: { coeurPique(app) { app.regler('coeur', 'pique', 'ou'); }, roiDame(app) { app.regler('roi', 'dame', 'ou'); } },
    },
    {
      chapitre: 'Comprendre', titre: 'SAUF : le contraire',
      texte: `<p>On gagne si la carte est <b>n'importe quoi SAUF</b> un cœur.</p>
<p>Les cartes qui gagnent sont toutes celles qui ne sont <b>pas</b> des cœurs : 52 − 13 = 39.</p>
<p style="text-align:center">${calcul(39, 52)}</p>
<button class="montre" data-action="saufCoeur">Montre-moi</button>
<p>Remarque : ${brute(1, 4)} pour « cœur » et ${brute(3, 4)} pour « pas cœur ». Ensemble, ça fait ${brute(4, 4)} = 1, c'est-à-dire 100 %. Normal : une carte est forcément l'un ou l'autre !</p>
<p><b>L'astuce du contraire</b> : parfois, il est plus facile de compter les cartes qui <b>perdent</b>. « Pas un as » : 4 as perdent, donc 48 cartes gagnent, ${calcul(48, 52)}.</p>
<button class="montre" data-action="saufAs">Montre-moi</button>`,
      entree(app) { app.remettre(); },
      actions: { saufCoeur(app) { app.regler('coeur', null, 'sauf'); }, saufAs(app) { app.regler('as', null, 'sauf'); } },
    },
    {
      chapitre: 'Essayer', titre: 'Le laboratoire',
      texte: `<p>À toi de jouer ! En haut à droite, choisis la condition A, la condition B, puis ce qu'on veut : ET, OU, ou SAUF.</p>
<p>Avant de voir le résultat, <b>prédis</b> combien de cartes gagnent (la grille montre A en cadre bleu et B en fond orange). L'appli colorie ensuite la grille et écrit le calcul.</p>
<div data-hypothese="labo"></div>
<div class="encadre defi"><ol>
<li>Trouve deux conditions pour lesquelles « A OU B » n'a <b>aucun</b> double compte.</li>
<li>Trouve deux conditions pour lesquelles « A ET B » ne donne <b>aucune</b> carte.</li>
<li>Trouve A et B pour que « A OU B » donne exactement A (rien de plus) !</li></ol></div>
<p data-quand="trouve1" class="cache">✔ Défi 1 réussi.</p><p data-quand="trouve2" class="cache">✔ Défi 2 réussi.</p><p data-quand="trouve3" class="cache">✔ Défi 3 réussi : quand toutes les cartes de B sont déjà dans A, « A OU B » = A.</p>`,
      entree(app, livre) {
        app.remettre(); app.vue.montrer('choix', 'grille');
        app.verifierDefis = () => {
          const e = app.ensembles();
          if (!app.op || app.op === 'sauf' || app.a === app.b) return;
          if (app.op === 'ou' && e.nAB === 0) { livre.signaler('trouve1'); livre.dire('Aucune carte n\'a les deux : pas de double compte !', 'bon'); }
          if (app.op === 'et' && e.n === 0) { livre.signaler('trouve2'); livre.dire('Aucune carte n\'a les deux : « A ET B » est impossible.', 'bon'); }
          if (app.op === 'ou' && e.n === e.nA && e.nB > 0) { livre.signaler('trouve3'); livre.dire('« A OU B » donne exactement A !', 'bon'); livre.reussir('labo'); }
        };
        // Chaque réglage = une prédiction : le résultat reste caché tant qu'elle n'est pas verrouillée
        app.poserLabo = () => {
          app.regler(app.a, app.b, app.op, { resultat: false });
          const place = livre.zoneTexte.querySelector('[data-hypothese="labo"]');
          if (!app.op) { if (place) place.innerHTML = '<p class="etiquette">Choisis ET, OU ou SAUF à droite.</p>'; return; }
          const n = app.ensembles().n;
          questionCompacte(livre, {
            id: 'labo', memoire: false, question: `Combien de cartes pour ${nomOp(app.op, app.a, app.b)} ?`,
            nombre: { min: 0, max: 52, pas: 1, depart: 13, unite: 'cartes' }, tolerance: 1, reponse: n,
            reveler: () => { app.montrerResultat = true; app.maj(); },
            apres: () => app.verifierDefis(),
          });
        };
        app.a = 'coeur'; app.b = 'figure'; app.op = 'ou';
        app.poserLabo();
      },
      quand: { change(app) { if (app.poserLabo) app.poserLabo(); } },
      sortie(app) { app.poserLabo = null; },
    },
    {
      chapitre: 'Essayer', titre: 'Calcule avant de voir',
      texte: `<p>Cette fois, l'appli ne montre que les cadres (A) et les fonds orange (B). C'est à toi de calculer <b>combien de cartes gagnent</b>.</p>
<p>Calcule, verrouille ton nombre (une seule réponse par question), puis la grille montre les cartes qui gagnent.</p>
<div data-hypothese="quiz"></div>
<p>Pense à la règle : A OU B = A + B − les deux. Et méfie-toi du dernier !</p>`,
      entree(app, livre) {
        app.remettre();
        app.vue.montrer('grille');
        app.numQuiz = 0;
        const question = () => { const q = QUIZ[app.numQuiz]; return `Question ${app.numQuiz + 1} sur ${QUIZ.length} : combien de cartes pour ${nomOp(q.op, q.a, q.b)} ?`; };
        const poser = () => {
          const q = QUIZ[app.numQuiz];
          app.regler(q.a, q.b, null, { resultat: false });
          if (q.op === 'sauf') app.grille.marquer(null, 'marque-b');
          livre.taire();
        };
        const h = questionCompacte(livre, {
          id: 'quiz', memoire: false, question: question(),
          nombre: { min: 0, max: 52, pas: 1, depart: 20, unite: 'cartes' }, tolerance: 1,
          reponse: () => QUIZ[app.numQuiz].rep,
          reveler: () => { const q = QUIZ[app.numQuiz]; app.regler(q.a, q.b, q.op); },
          expliquer: () => { const q = QUIZ[app.numQuiz]; return `${q.aide} Donc ${calcul(q.rep, 52)}.`; },
          apres: () => { if (app.numQuiz === QUIZ.length - 1) livre.reussir('quiz'); },
          rejouer: 'Question suivante ▶',
          recommencer: () => { app.numQuiz = (app.numQuiz + 1) % QUIZ.length; h.options.question = question(); poser(); },
        });
        poser();
      },
    },
    {
      chapitre: 'Parier', titre: 'Parie : roi OU rouge',
      texte: `<p>Un nouveau jeu : tu gagnes si tu tires un <b>roi</b> OU une <b>carte rouge</b>.</p>
<p>Sers-toi de la règle du OU, et parie à droite : combien de cartes du paquet te font gagner ?</p>
<div data-quand="hypothese-roi-ou-rouge" class="cache"><p>Recompte avec la grille :</p>
<button class="montre" data-action="compter">Compte avec la grille</button>
<p>4 rois + 26 rouges − 2 rois rouges comptés deux fois = <b>28 cartes</b>.</p></div>`,
      entree(app) {
        app.remettre();
        app.vue.montrer('pari', 'grille');
        app.regler('roi', 'rouge', null, { resultat: false });
        app.pari.definir('Roi OU carte rouge : combien de cartes gagnent ?', [
          { id: '30', texte: '30 cartes' }, { id: '28', texte: '28 cartes' }, { id: '2', texte: '2 cartes' }], {
          id: 'roi-ou-rouge', reponse: '28', motResultat: 'Le compte',
          rappel: 'A OU B = cartes de A + cartes de B − cartes qui ont les deux.',
          pourquoi: [
            { v: 'somme', t: '4 rois + 26 rouges', retour: 'Le roi de cœur et le roi de carreau sont rois <b>et</b> rouges : en additionnant, on les compte deux fois.' },
            { v: 'regle', t: '4 + 26 − les rois rouges', juste: true },
            { v: 'et', t: 'Seulement les rois rouges', retour: 'Ça, ce serait « roi ET rouge ». Avec OU, une seule des deux conditions suffit.' },
          ],
          reveler: () => app.regler('roi', 'rouge', 'ou'),
          expliquer: () => `4 + 26 − 2 = 28, donc ${calcul(28, 52)}.`,
        });
      },
      actions: { compter(app) { app.regler('roi', 'rouge', 'ou'); } },
    },
    {
      chapitre: 'Simuler', titre: 'La simulation tranche',
      texte: `<p>Deux calculs s'affrontent :</p>
<ul><li>le bon : 22 cartes sur 52, environ <b>42,3 %</b> ;</li><li>le piégé : 25 cartes sur 52, environ <b>48,1 %</b>.</li></ul>
<p>La simulation, elle, ne fait pas de calcul : elle tire vraiment des cartes et regarde si c'est un cœur ou une figure. Elle va nous dire qui a raison.</p>
<p>Les deux lignes à droite tirent les mêmes sortes de cartes ; seul le trait vert (le calcul) change.</p><p class="rappel-jauge">Rappel : chaque ligne a une <b>jauge</b> de 0 % (à gauche) à 100 % (à droite). Le <b style="color:var(--violet)">violet</b> = la part de nos essais réussis, le <b style="color:var(--bon)">trait vert</b> = le calcul. Touche une jauge pour lire ses nombres.</p>
<p>D'abord, prédis :</p>
<div data-hypothese="sim-ou"></div>
<p>Puis lance <b>× 10 000</b> plusieurs fois.</p>
<p data-quand="beaucoup" class="cache">Le bon calcul est <b>presque collé</b> à la simulation, le calcul piégé reste <b>loin</b>. Le double compte est démasqué !</p>`,
      entree(app, livre) {
        app.vue.montrer('sim');
        const test = (c) => C.coeur.test(c) || C.figure.test(c);
        app.sim.definir([
          { nom: 'Bon calcul : 13 + 12 − 3 = 22 cartes', exact: 22 / 52, exactHTML: `${simple(22, 52)} ≈ 42,31 %`, test },
          { nom: 'Calcul piégé : 13 + 12 = 25 cartes', exact: 25 / 52, exactHTML: `${simple(25, 52)} ≈ 48,08 %`, test },
        ]);
        app.sim.quandLot = (s) => { if (s.series[0].essais >= 5000) livre.signaler('beaucoup'); };
        predireSimulation(livre, app.sim, {
          id: 'sim-ou', question: 'Sur <b>1 000</b> tirages, combien de fois aura-t-on un cœur OU une figure ?',
          rappel: 'Bon calcul : 22 cartes sur 52 (environ 42 %). Calcul piégé : 25 sur 52 (environ 48 %).',
          nombre: { min: 0, max: 1000, pas: 1, depart: 500, unite: 'fois' }, tolerance: 40,
          pourquoi: [
            { v: 'bon', t: '22 sur 52 : un peu plus de 4 sur 10', juste: true },
            { v: 'piege', t: '25 sur 52 : presque la moitié', retour: 'C\'est le calcul piégé : les 3 figures de cœur y sont comptées deux fois.' },
          ],
          expliquer: () => 'Le bon calcul prévoyait environ <b>423</b> (1 000 × 22 ÷ 52) ; le calcul piégé, environ 481.',
        });
      },
      sortie(app) { app.sim.quandLot = null; },
    },
    {
      chapitre: 'À retenir', titre: 'À retenir',
      texte: `<div class="encadre retiens"><ul>
<li><b>A ET B</b> : les deux conditions en même temps. Peu de cartes.</li>
<li><b>A OU B</b> : au moins une des deux (les deux, c'est permis).</li>
<li>Le piège : les cartes qui ont les deux sont comptées <b>deux fois</b>. La règle : <b>A + B − les deux</b>.</li>
<li>Cœur OU figure : 13 + 12 − 3 = 22, donc ${calcul(22, 52)}.</li>
<li><b>SAUF A</b> : 52 − A. Avec les fractions : 1 − la chance de A.</li>
<li>Quand c'est plus facile, on compte les cartes qui <b>perdent</b> !</li></ul></div>
<p>Livre suivant : que se passe-t-il quand quelqu'un a déjà vu un petit bout de la carte ?</p>`,
      entree(app, livre) { app.remettre(); app.regler('coeur', 'figure', 'ou'); livre.reussir('lu'); },
    },
  ],
};
