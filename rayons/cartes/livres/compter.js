// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre 1 : compter les chances avec un paquet de 52 cartes.
import { el, simplifier } from '../../../commun/outils.js';
import { CONDITIONS as C, MOTS, mot, calcul, brute, simple, tirerUne, pourcent, compter as PAQUET_COMPTE } from '../jeu.js';
import { grilleCartes, afficheFraction, pari, simulateur, panneau, vues, questionCompacte, predireSimulation, PANNEAUX_CARTES } from '../widgets.js';

const DEFIS = [
  { texte: '<b>une carte rouge</b>', test: C.rouge.test, aide: '2 familles rouges (cœur et carreau) de 13 cartes : 2 × 13.' },
  { texte: '<b>un as</b>', test: C.as.test, aide: 'Un as dans chacune des 4 familles.' },
  { texte: '<b>une figure</b> (valet, dame ou roi)', test: C.figure.test, aide: '3 figures dans chacune des 4 familles : 3 × 4.' },
  { texte: '<b>une carte noire plus petite que 5</b> (as, 2, 3 ou 4 de trèfle ou de pique)', test: (c) => !c.rouge && c.v < 5, aide: '4 valeurs (as, 2, 3, 4) dans 2 familles noires : 4 × 2.' },
  { texte: '<b>exactement le roi de cœur</b>', test: (c) => c.id === 'R♥', aide: 'Une seule carte est le roi de cœur.' },
];
const CIBLES = [[1, 4], [1, 2], [1, 13], [3, 4], [1, 26], [5, 13]];

export default {
  titre: 'Compter les chances',
  telephonePanneaux: PANNEAUX_CARTES, telephonePanneauxSiBesoin: true, // (téléphone : une vue par onglet, s'il le faut)
  sousTitre: 'des cartes qui gagnent sur 52',

  monter(zone, livre) {
    const app = {};
    app.consigne = el('div', { class: 'consigne' });
    app.fraction = afficheFraction();
    app.grille = grilleCartes({
      quandChange: (g) => {
        app.fraction.maj(g.nbChoisies(), g.nbPossibles());
        livre.signaler('choix', g);
      },
    });
    app.pari = pari({ question: '', choix: [], livre, quandPari: (id) => livre.signaler('pari', id) });
    app.sim = simulateur({ titre: 'On tire une carte au hasard, encore et encore', tirer: () => tirerUne() });
    app.vue = vues(zone, {
      grille: panneau('Le paquet de 52 cartes', app.consigne, app.grille.element, app.fraction.element),
      pari: panneau('Parie d\'abord', app.pari.element),
      sim: panneau(null, app.sim.element),
    });
    app.dire = (t) => { app.consigne.innerHTML = t; };
    app.remettre = () => {
      app.grille.toutRemettre(); app.dire('Touche des cartes pour les choisir.');
      app.fraction.element.classList.remove('cache');
      app.vue.montrer('grille');
    };
    app.remettre();
    return app;
  },

  pages: [
    {
      chapitre: 'Comprendre', titre: 'Un paquet de 52 cartes',
      texte: `<p>Voici un paquet de cartes ordinaire, étalé sur la table. Il y a <b>52 cartes</b>, toutes différentes.</p>
<p>Elles sont rangées en <b>4 lignes</b>. Chaque ligne est une ${MOTS.famille} :</p>
<ul><li>les cœurs ♥ et les carreaux ♦ sont <b>rouges</b> ;</li><li>les trèfles ♣ et les piques ♠ sont <b>noirs</b>.</li></ul>
<button class="montre" data-action="famille">Montre-moi les cœurs</button>
<p>Chaque famille a <b>13 cartes</b> : l'as (A), puis 2, 3… jusqu'à 10, puis trois ${MOTS.figures} : le valet (V), la dame (D) et le roi (R).</p>
<button class="montre" data-action="colonne">Montre-moi les rois</button>
<p>4 lignes de 13 cartes : 4 × 13 = <b>52</b>. Le compte est bon !</p>
<p>Astuce : touche le ♥ au bout d'une ligne, ou une lettre en haut d'une colonne, pour choisir toute la ligne ou toute la colonne d'un coup.</p>`,
      entree(app) { app.remettre(); },
      actions: {
        famille(app) { app.grille.vider(); app.grille.choisir(C.coeur.test); app.dire('Une ligne = une famille de 13 cartes.'); },
        colonne(app) { app.grille.vider(); app.grille.choisir(C.roi.test); app.dire('Une colonne = la même valeur dans les 4 familles.'); },
      },
    },
    {
      chapitre: 'Comprendre', titre: 'Tirer une carte au hasard',
      texte: `<p>On mélange très bien le paquet, puis on tire une carte sans regarder.</p>
<p>Comme personne ne choisit, chaque carte a <b>exactement la même chance</b> de sortir. On dit qu'on tire ${MOTS.hasard}.</p>
<p>Une carte précise, par exemple le roi de cœur, a donc <b>1 chance sur 52</b> de sortir.</p>
<button class="montre" data-action="tirer">Tire une carte pour voir</button>
<p data-quand="tire" class="cache">Tire plusieurs fois : tu vois que la carte change à chaque fois, et qu'on ne peut pas deviner laquelle sortira.</p>`,
      entree(app) { app.remettre(); app.grille.actif = false; app.dire('Touche « Tire une carte » dans le texte.'); },
      actions: {
        tirer(app, livre) {
          const c = tirerUne();
          app.grille.effacerMarques();
          app.grille.caseDe(c.id).classList.add('tiree', 'eclair');
          app.dire(`Le hasard a choisi : <b>${c.nom}</b>.`);
          livre.signaler('tire');
        },
      },
    },
    {
      chapitre: 'Comprendre', titre: 'Compter les chances',
      texte: `<p>Imagine qu'on gagne si la carte tirée est un <b>cœur</b>. Quelle est notre chance ?</p>
<p>On fait deux comptes :</p>
<ol><li>les cartes <b>qui gagnent</b> : il y a 13 cœurs ;</li><li><b>toutes</b> les cartes possibles : 52.</li></ol>
<p>On écrit ces deux nombres l'un sur l'autre, avec un trait : c'est une ${MOTS.fraction}.</p>
<p style="text-align:center;font-size:1.3em">${brute(13, 52)}</p>
<p>On lit : « 13 chances sur 52 ».</p>
<button class="montre" data-action="coeurs">Montre-moi</button>
<p>Regarde sous la grille : la fraction se calcule toute seule à partir des cartes choisies.</p>`,
      entree(app) { app.remettre(); },
      actions: { coeurs(app) { app.grille.vider(); app.grille.choisir(C.coeur.test); app.dire('Les 13 cœurs sont choisis : ce sont les cartes qui gagnent.'); } },
    },
    {
      chapitre: 'Comprendre', titre: 'Simplifier la fraction',
      texte: `<p>13 sur 52, ce n'est pas très parlant. On peut rendre la fraction plus simple.</p>
<p>Coupe le paquet en 4 tas de 13 cartes (les 4 familles). Les cœurs, c'est <b>1 tas sur 4</b>. Donc 13 chances sur 52, c'est pareil que <b>1 chance sur 4</b>.</p>
<p>Pour ${MOTS.simplifier}, on divise le nombre du haut <b>et</b> celui du bas par le même nombre :</p>
<p style="text-align:center;font-size:1.2em">${brute(13, 52)} → on divise par 13 → ${brute(1, 4)}</p>
<p>La chance n'a pas changé : on l'a juste écrite plus simplement.</p>
<p>À toi : il y a 4 rois dans le paquet.</p>
<div data-hypothese="rois-simplifie"></div>
<p data-quand="hypothese-rois-simplifie" class="cache">4 rois sur 52 cartes : on divise le haut et le bas par 4 et on trouve ${brute(1, 13)}. Un roi sort <b>1 fois sur 13</b>, en gros.</p>`,
      entree(app, livre) {
        app.remettre(); app.grille.choisir(C.coeur.test);
        questionCompacte(livre, {
          id: 'rois-simplifie', question: '4 rois sur 52 cartes : une fois simplifiée, la fraction devient…',
          choix: [{ v: '1/4', t: '1 sur 4' }, { v: '1/13', t: '1 sur 13' }, { v: '4/13', t: '4 sur 13' }],
          reponse: '1/13', motResultat: 'La fraction simplifiée',
          reveler: () => { app.grille.vider(); app.grille.choisir(C.roi.test); app.dire('Les 4 rois : regarde la fraction sous la grille.'); },
          expliquer: () => '4 ÷ 4 = 1 en haut, 52 ÷ 4 = 13 en bas.',
        });
      },
    },
    {
      chapitre: 'Comprendre', titre: 'Le pourcentage',
      texte: `<p>Il y a une autre façon d'écrire une chance : le ${MOTS.pourcentage}. « Pour cent » veut dire « sur 100 ».</p>
<p>1 chance sur 4, c'est comme 25 chances sur 100 (car 4 × 25 = 100). On écrit <b>25 %</b>.</p>
<p>Le pourcentage est pratique pour <b>comparer</b> : 25 % et 23 %, on voit tout de suite lequel est le plus grand.</p>
<ul><li>0 % : impossible (aucune carte ne gagne).</li><li>50 % : une chance sur deux.</li><li>100 % : certain (toutes les cartes gagnent).</li></ul>
<button class="montre" data-action="rouges">Montre-moi 50 %</button>
<button class="montre" data-action="toutes">Montre-moi 100 %</button>`,
      entree(app) { app.remettre(); app.grille.choisir(C.coeur.test); },
      actions: {
        rouges(app) { app.grille.vider(); app.grille.choisir(C.rouge.test); app.dire('Les 26 cartes rouges : la moitié du paquet.'); },
        toutes(app) { app.grille.choisir(() => true); app.dire('Toutes les cartes gagnent : c\'est certain.'); },
      },
    },
    {
      chapitre: 'Essayer', titre: 'À toi de choisir',
      texte: `<p>À toi ! Pour chaque défi, <b>compte dans ta tête</b> combien de cartes gagnent (sers-toi des 4 lignes de 13), puis verrouille ton nombre.</p>
<div data-hypothese="defis"></div>
<p>Ensuite, la grille montre les cartes qui gagnent, et la fraction se ${mot('simplifie', 'Elle se divise toute seule en haut et en bas par le même nombre, pour devenir plus simple.')} toute seule.</p>
<div class="encadre">Rappel : 4 familles (lignes) de 13 cartes ; dans chaque famille, un as et 3 figures.</div>`,
      entree(app, livre) {
        app.remettre();
        app.grille.actif = false;
        app.fraction.element.classList.add('cache');
        app.numDefi = 0;
        const question = () => `Défi ${app.numDefi + 1} sur ${DEFIS.length} : combien de cartes gagnent si on veut ${DEFIS[app.numDefi].texte} ?`;
        const poser = () => {
          app.grille.vider(); app.grille.actif = false;
          app.fraction.element.classList.add('cache');
          app.dire(`Défi ${app.numDefi + 1} sur ${DEFIS.length} : réfléchis, puis verrouille ton nombre dans le texte.`);
        };
        const h = questionCompacte(livre, {
          id: 'defis', memoire: false, question: question(),
          nombre: { min: 0, max: 52, pas: 1, depart: 10, unite: 'cartes' }, tolerance: 1,
          reponse: () => PAQUET_COMPTE(DEFIS[app.numDefi].test),
          reveler: () => {
            const d = DEFIS[app.numDefi];
            app.fraction.element.classList.remove('cache');
            app.grille.actif = true; app.grille.choisir(d.test);
            app.dire('Voici les cartes qui gagnent. Tu peux en toucher d\'autres pour voir la fraction changer.');
          },
          expliquer: (n) => `${DEFIS[app.numDefi].aide} ${calcul(n, 52)}`,
          apres: () => { if (app.numDefi === DEFIS.length - 1) livre.reussir('defis'); },
          rejouer: 'Défi suivant ▶',
          recommencer: () => { app.numDefi = (app.numDefi + 1) % DEFIS.length; h.options.question = question(); poser(); },
        });
        poser();
      },
    },
    {
      chapitre: 'Essayer', titre: 'Fabrique une chance',
      texte: `<p>Maintenant, c'est l'inverse : on te donne une chance, et tu inventes un jeu qui a cette chance-là.</p>
<p>Choisis <b>n'importe quelles</b> cartes, du moment que la fraction tombe juste.</p>
<p>Par exemple, pour 1 chance sur 4, il faut 13 cartes qui gagnent (n'importe lesquelles !), car 52 ÷ 4 = 13.</p>
<p>D'abord, <b>calcule</b> combien de cartes doivent gagner, et verrouille ton nombre. Ensuite, la grille s'ouvre : fabrique ton jeu avec ce nombre de cartes.</p>
<div data-hypothese="fabrique"></div>`,
      entree(app, livre) {
        app.numCible = null;
        app.remettre();
        app.numCible = 0;
        const question = () => { const [n, d] = CIBLES[app.numCible]; return `Pour ${n} chance${n > 1 ? 's' : ''} sur ${d} (${pourcent(n / d)}), combien de cartes doivent gagner ?`; };
        const poser = () => {
          const [n, d] = CIBLES[app.numCible];
          app.grille.vider(); app.grille.actif = false;
          app.dire(`Cible : ${simple(n, d)} = ${pourcent(n / d)}. Calcule d'abord le nombre de cartes (dans le texte).`);
          livre.taire();
        };
        const h = questionCompacte(livre, {
          id: 'fabrique', memoire: false, question: question(),
          nombre: { min: 0, max: 52, pas: 1, depart: 20, unite: 'cartes' }, tolerance: 1,
          reponse: () => { const [n, d] = CIBLES[app.numCible]; return 52 * n / d; },
          reveler: () => {
            app.grille.actif = true;
            const [n, d] = CIBLES[app.numCible];
            app.dire(`Maintenant, fabrique un jeu avec ${simple(n, d)} = ${pourcent(n / d)} de chances : choisis ${52 * n / d} cartes, n'importe lesquelles.`);
          },
          expliquer: (k) => { const [n, d] = CIBLES[app.numCible]; return `52 ÷ ${d} = ${52 / d}, puis × ${n} = <b>${k}</b> cartes.`; },
          rejouer: 'Chance suivante ▶',
          recommencer: () => { app.numCible = (app.numCible + 1) % CIBLES.length; h.options.question = question(); poser(); },
        });
        poser();
      },
      quand: {
        choix(g, livre, app) {
          if (!CIBLES[app.numCible] || !app.grille.actif) return;
          const [n, d] = CIBLES[app.numCible];
          const f = simplifier(g.nbChoisies(), 52);
          if (f.n === n && f.d === d) {
            livre.dire(`Ton jeu est prêt : ${g.nbChoisies()} cartes sur 52, ça se simplifie en ${simple(n, d)}.`, 'bon');
            if (app.numCible === CIBLES.length - 1) livre.reussir('fabrique');
          } else livre.taire();
        },
      },
    },
    {
      chapitre: 'Parier', titre: 'Parie d\'abord !',
      texte: `<p>Dans ce rayon, on fait toujours en trois temps :</p>
<ol><li>on ${MOTS.parier} : on dit ce qu'on pense, sans calculer ;</li><li>on <b>compte</b> pour trouver la vraie chance ;</li><li>on fait une ${MOTS.simulation} pour vérifier.</li></ol>
<p>Question : qu'est-ce qui sort le plus souvent, <b>un cœur</b> ou <b>une figure</b> ?</p>
<p>Fais ton pari à droite, et dis sur quoi tu t'appuies.</p>
<div data-quand="hypothese-coeur-figure" class="cache"><p>Recompte toi-même :</p>
<button class="montre" data-action="coeurs">Compte les cœurs</button> <button class="montre" data-action="figures">Compte les figures</button>
<p>13 cœurs contre 12 figures : les cœurs gagnent, mais de très peu !</p></div>`,
      entree(app, livre) {
        app.remettre();
        app.vue.montrer('pari', 'grille');
        app.grille.actif = false;
        app.dire('Fais d\'abord ton pari.');
        app.pari.definir('Qu\'est-ce qui sort le plus souvent ?', [
          { id: 'coeur', texte: 'Un cœur ♥' }, { id: 'figure', texte: 'Une figure (V, D, R)' }, { id: 'pareil', texte: 'Autant l\'un que l\'autre' }], {
          id: 'coeur-figure', reponse: 'coeur',
          rappel: '4 familles de 13 cartes. Dans chaque famille : un as, les cartes de 2 à 10, et 3 figures (V, D, R).',
          pourquoi: [
            { v: 'compte', t: '13 cœurs, et 3 figures × 4 familles', juste: true },
            { v: 'partout', t: 'Les figures sont dans les 4 familles, donc il y en a plus', retour: 'Elles sont bien dans les 4 familles… mais seulement 3 par famille : 3 × 4 = 12, une de moins que les 13 cœurs.' },
            { v: 'deux', t: 'Ce sont deux sortes de cartes, donc c\'est pareil', retour: 'Deux sortes, oui, mais pas le même nombre de cartes : c\'est le compte qui décide.' },
          ],
          reveler: () => { app.grille.choisir(C.coeur.test); app.grille.marquer(C.figure.test, 'marque-b'); app.dire('Les 13 cœurs sont choisis ; les 12 figures ont un fond orange.'); },
          expliquer: () => `Cœur : ${calcul(13, 52)} ; figure : ${calcul(12, 52)}. Une seule carte d'écart !`,
        });
      },
      actions: {
        coeurs(app) { app.grille.griser(null); app.grille.vider(); app.grille.choisir(C.coeur.test); app.dire('Les cœurs gagnent : 13 cartes.'); },
        figures(app) { app.grille.vider(); app.grille.choisir(C.figure.test); app.dire('Les figures gagnent : 12 cartes.'); },
      },
    },
    {
      chapitre: 'Simuler', titre: 'La simulation vérifie',
      texte: `<p>Le calcul dit : un cœur sort dans 25 % des tirages, une figure dans environ 23,1 %.</p>
<p>Vérifions en tirant des cartes ! À droite, l'ordinateur tire une carte au hasard (et la remet dans le paquet) autant de fois que tu veux.</p>
<p>Mais d'abord, prédis ce qu'il va trouver :</p>
<div data-hypothese="sim-coeurs"></div>
<p><b>Comment lire les jauges</b> (une par ligne) :</p>
<ul><li>une jauge est comme une règle couchée : <b>0 %</b> tout à gauche (jamais), <b>100 %</b> tout à droite (à chaque fois), <b>50 %</b> au milieu (une fois sur deux) ;</li>
<li>la partie <b style="color:var(--violet)">violette</b> montre quelle part de nos tirages a réussi (✔) ;</li>
<li>le <b style="color:var(--bon)">trait vert</b> est la chance <b>calculée</b> : c'est là que le violet devrait arriver ;</li>
<li>touche une jauge : une phrase te dit ses nombres.</li></ul>
<ol><li>Touche d'abord <b>× 1</b> plusieurs fois : regarde les cartes sortir.</li>
<li>Puis <b>× 10</b> : avec si peu de tirages, le résultat est souvent <b>très loin</b> du calcul. Parfois, les figures battent même les cœurs !</li>
<li>Enfin <b>× 10 000</b> : là, la simulation est <b>presque collée</b> au calcul.</li></ol>
<p data-quand="beaucoup" class="cache"><b>Plus on fait d'essais, plus la simulation se rapproche du calcul.</b> Le hasard est imprévisible pour un tirage, mais très régulier sur des milliers de tirages.</p>`,
      entree(app, livre) {
        app.vue.montrer('sim');
        app.sim.quandLot = (s) => { if (s.series[0].essais >= 5000) livre.signaler('beaucoup'); };
        app.sim.definir([
          { nom: 'Tirer un cœur ♥', exact: 13 / 52, exactHTML: `${simple(13, 52)} = 25 %`, test: (c) => C.coeur.test(c) },
          { nom: 'Tirer une figure', exact: 12 / 52, exactHTML: `${simple(12, 52)} ≈ 23,08 %`, test: (c) => C.figure.test(c) },
        ]);
        predireSimulation(livre, app.sim, {
          id: 'sim-coeurs', question: 'Sur <b>1 000</b> tirages, combien de fois sortira un cœur ?',
          rappel: 'Un cœur : 13 chances sur 52, c\'est 1 sur 4 (25 %).',
          nombre: { min: 0, max: 1000, pas: 1, depart: 500, unite: 'cœurs' }, tolerance: 40,
          pourquoi: [
            { v: 'quart', t: '1 chance sur 4, donc environ 1 000 ÷ 4', juste: true },
            { v: 'moitie', t: 'Cœur ou pas cœur : une chance sur deux', retour: 'Deux résultats possibles, mais pas aussi probables : 13 cartes gagnent, 39 perdent.' },
          ],
          expliquer: () => 'Le calcul prévoyait environ <b>250</b> (1 000 ÷ 4). Le hasard ajoute un petit écart, différent à chaque fois.',
        });
      },
      sortie(app) { app.sim.quandLot = null; },
    },
    {
      chapitre: 'À retenir', titre: 'À retenir',
      texte: `<div class="encadre retiens"><ul>
<li>Quand on tire ${MOTS.hasard}, chaque carte a la même chance.</li>
<li>La chance = <b>cartes qui gagnent</b> sur <b>toutes les cartes</b> : une ${MOTS.fraction}.</li>
<li>On ${MOTS.simplifier} en divisant le haut et le bas par le même nombre : ${brute(13, 52)} = ${brute(1, 4)}.</li>
<li>Le ${MOTS.pourcentage}, c'est la chance « sur 100 » : ${brute(1, 4)} = 25 %.</li>
<li>Une ${MOTS.simulation} avec beaucoup d'essais donne presque la même chose que le calcul.</li></ul></div>
<p>Le savant appelle cette chance la ${MOTS.probabilite}. Maintenant tu sais la calculer en comptant !</p>
<p>Livre suivant : que se passe-t-il quand on veut « un cœur <b>ou</b> une figure » ? Attention, il y a un piège…</p>`,
      entree(app, livre) { app.remettre(); app.grille.choisir(C.coeur.test); livre.reussir('lu'); },
    },
  ],
};
