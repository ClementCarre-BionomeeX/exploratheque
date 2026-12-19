// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre : le meilleur de deux dés (avantage) et le pire (désavantage)
import { el, nombre } from '../../../commun/outils.js';
import { calculer, nomDe, enNombre } from '../moteur/des.js';
import { creerSimulation } from '../moteur/simulation.js';
import { creerGrille } from '../moteur/grille.js';
import { creerComparateur } from '../moteur/comparateur.js';
import { choixDe, choixBoutons, texteChance } from '../moteur/ui.js';
import { hypotheseDes, pagesAvecVoiles } from '../moteur/hypothese-des.js';

const D20 = calculer([20]);
const AV20 = calculer([20, 20], 'plusGrand');
const DV20 = calculer([20, 20], 'plusPetit');
const AV6 = calculer([6, 6], 'plusGrand');
const tc = (f) => texteChance(f);
const moy = (res) => nombre(enNombre(res.moyenne()), 3);

const MODES = {
  un: { texte: '1 dé', regle: null, nom: 'un seul dé' },
  avantage: { texte: 'Le meilleur de 2', regle: 'plusGrand', nom: 'le meilleur de deux (avantage)' },
  desavantage: { texte: 'Le pire de 2', regle: 'plusPetit', nom: 'le pire de deux (désavantage)' },
};

export default {
  titre: 'Le meilleur de deux dés',
  sousTitre: 'avantage et désavantage',

  monter(zone, livre) {
    const app = { de: 6, mode: 'avantage' };
    const racine = el('div', { class: 'proba-app' });
    zone.append(racine);
    const choix = choixDe({ valeur: 6, etiquette: 'Dé :', surChoix: (n) => app.regler({ de: n }) });
    const choixMode = choixBoutons({ etiquette: 'On garde :', valeur: 'avantage', choix: Object.entries(MODES).map(([k, m]) => ({ valeur: k, texte: m.texte })), surChoix: (m) => app.regler({ mode: m }) });
    const zoneGrille = el('div', { class: 'carte-appli' });
    const zoneCmp = el('div', { class: 'carte-appli' }, el('div', { class: 'titre-appli' }, 'Les trois côte à côte (chances exactes)'));
    const tableau = el('div');
    zoneCmp.append();
    const zoneSim = el('div');
    racine.append(el('div', { class: 'carte-appli proba-reglages' }, choix, choixMode),
      el('div', { class: 'proba-deux-col' }, zoneSim, el('div', {}, zoneGrille, zoneCmp)));

    app.grille = creerGrille(zoneGrille, {
      deA: 6, deB: 6, regle: 'plusGrand', titre: 'Tous les cas : on écrit le dé gardé', aideCouleurs: 'Dans chaque case, on a écrit le dé qu\'on <b>garde</b>, pas la somme. Même couleur = même nombre gardé.',
      surClic: ({ valeur }) => { app.choisir(valeur); livre.signaler('case', valeur); },
    });
    app.cmp = creerComparateur(zoneCmp, { series: [], axeX: 'le dé gardé', surClic: (v) => { app.choisir(v); livre.signaler('case', v); } });
    zoneCmp.append(tableau);
    app.sim = creerSimulation(zoneSim, {
      source: AV6.source(), titre: 'Lancer', pari: false /* le pari se fait dans « 🔬 Mon hypothèse » */, axeX: 'le dé gardé',
      surLancer: (i) => { if (i.dernier.valeurs.length === 2) app.grille.allumer(i.dernier.valeurs); livre.signaler('lancer', i); },
      surPari: (v) => livre.signaler('pari', v),
    });

    app.regler = (nouv = {}) => {
      Object.assign(app, nouv);
      choix.choisir(app.de); choixMode.choisir(app.mode);
      app.un = calculer([app.de]);
      app.av = calculer([app.de, app.de], 'plusGrand');
      app.dv = calculer([app.de, app.de], 'plusPetit');
      app.res = app.mode === 'un' ? app.un : app.mode === 'avantage' ? app.av : app.dv;
      zoneGrille.classList.toggle('cache', app.mode === 'un');
      if (app.mode !== 'un') app.grille.changer({ deA: app.de, deB: app.de, regle: MODES[app.mode].regle, titre: `Tous les cas (${app.de * app.de}) : dans chaque case, ${app.mode === 'avantage' ? 'le plus grand' : 'le plus petit'} des deux dés` });
      app.cmp.changer([
        { nom: `1 ${nomDe(app.de)}`, res: app.un, couleur: '#8a7f70' },
        { nom: 'meilleur de 2', res: app.av, couleur: '#2e8b57' },
        { nom: 'pire de 2', res: app.dv, couleur: '#c0392b' },
      ]);
      app.sim.changerSource(app.res.source(), { titre: `Lancer : ${MODES[app.mode].nom}` });
      app.choisir(null);
    };
    app.choisir = (v, test = null, titreTest = '') => {
      app.choisie = v;
      app.grille.surligner(test || (v === null ? null : (x) => x === v));
      app.sim.surligner(test || (v === null ? null : (x) => x === v));
      app.cmp.choisir(v);
      app.cmp.zone(test);
      tableau.innerHTML = app.cmp.tableau(v, test, titreTest) + (v === null && !test ? '<p class="proba-note">Touche une colonne ou une case pour comparer les chances.</p>' : '');
    };
    app.regler();
    app.zoneCmp = zoneCmp; app.zoneGrille = zoneGrille;
    return app;
  },

  pages: pagesAvecVoiles([
    {
      chapitre: 'Comprendre',
      titre: 'Garder le meilleur',
      texte: `
        <p>Nouvelle règle : on lance <b>deux dés pareils</b>, mais on n'additionne pas. On <b>garde seulement le plus grand</b> des deux.</p>
        <p>Exemple : 2 et 5 → on garde 5. Et 4 et 4 → on garde 4.</p>
        <p>Dans certains jeux, ça s'appelle avoir l'<span class="mot" data-def="Une aide : on lance deux dés au lieu d'un et on garde le meilleur.">avantage</span>.</p>
        <div data-hypothese="meilleur-frequent"></div>
        <div data-quand="hypothese-meilleur-frequent" class="cache">
        <p>Le graphique « Lancer » a <b>une colonne par nombre gardé</b> (de 1 à 6, écrit dessous). À chaque lancer, la barre de ce nombre monte d'un cran ; la règle de gauche dit <b>combien de fois</b> il est sorti. Le contour pointillé montre où la barre devrait arriver. (Rappel complet : « ❓ Comment lire ce graphique », sous les colonnes.)</p>
        <p><button class="montre" data-action="lancer100" data-apres="meilleur-frequent">Lancer encore 100 fois</button></p></div>`,
      entree(app, livre) {
        app.regler({ de: 6, mode: 'avantage' }); app.sim.mettreCourses(1);
        hypotheseDes(livre, app, {
          id: 'meilleur-frequent', question: 'Avec deux D6, quand on garde le meilleur, quel nombre sortira <b>le plus souvent</b> ?',
          rappel: ['On garde le plus grand des deux dés.', 'Pour garder un 1, il faut que les deux dés fassent 1.'],
          nombre: { min: 1, max: 6, pas: 1, depart: 3 }, tolerance: 0,
          pourquoi: [
            { v: 'un-suffit', t: 'Il suffit qu\'un seul des deux dés fasse ce nombre-là', juste: true },
            { v: 'milieu', t: 'Comme pour une somme, c\'est le milieu qui gagne', retour: 'Pour une somme, oui. Ici on garde le plus grand : les grands nombres sont avantagés.' },
            { v: 'pareil', t: 'Chaque nombre a la même chance', retour: 'Avec un seul dé, oui. Avec le meilleur de deux, le 6 a beaucoup plus de façons d\'arriver.' },
          ],
          reponse: 6, voile: [[app.sim.racine, 'proba-voile-exact'], app.zoneCmp, app.zoneGrille],
          reveler: async (v, { restaure }) => { app.sim.parier(v); if (!restaure) await app.sim.lancer(100); },
          expliquer: () => `Le 6 sort ${tc(AV6.chance(6))} du temps : il suffit qu'un des deux dés fasse 6.`,
        });
      },
      actions: { lancer100(app) { app.sim.lancer(100); } },
      quand: {
        lancer(i, livre) {
          if (i.lancers >= 50) livre.dire(`Après ${i.lancers} lancers, en tête : <b>${i.enTete[0].join(', ')}</b>. Page suivante : pourquoi ?`, i.enTete[0].includes(6) ? 'bon' : '');
        },
      },
    },
    {
      titre: 'La grille du meilleur',
      texte: `
        <p>Dans la grille, chaque case montre le dé qu'on garde. Il y a toujours 36 cases, toutes avec la même chance.</p>
        <div data-hypothese="cases-6"></div>
        <div data-quand="hypothese-cases-6" class="cache">
        <button class="montre" data-action="voir6" data-apres="cases-6">Montre-moi les 6</button>
        <button class="montre" data-action="voir1" data-apres="cases-6">Montre-moi les 1</button>
        <p>Le <b>6</b> remplit toute la dernière ligne et toute la dernière colonne : <b>11 cases</b>. Il suffit qu'<b>un</b> des deux dés fasse 6 ! Chance : ${tc(AV6.chance(6))}.</p>
        <p>Le <b>1</b>, lui, n'a qu'<b>une</b> case : il faut que les <b>deux</b> dés fassent 1. Chance : ${tc(AV6.chance(1))}.</p>
        <p>Les nombres forment des « équerres » de plus en plus grandes : 1, 3, 5, 7, 9, 11 cases.</p></div>`,
      entree(app, livre) {
        app.regler({ de: 6, mode: 'avantage' });
        hypotheseDes(livre, app, {
          id: 'cases-6', question: 'Combien de cases de la grille gardent un <b>6</b> ?',
          rappel: ['Une ligne = le 1er dé, une colonne = le 2e dé : 6 × 6 = 36 cases.', 'On garde un 6 dès qu\'un des deux dés fait 6.'],
          nombre: { min: 0, max: 36, pas: 1, depart: 6 }, tolerance: 0,
          pourquoi: [
            { v: 'croix', t: 'La ligne du 6 et la colonne du 6… sans compter deux fois la case 6 et 6', juste: true },
            { v: 'douze', t: 'Une ligne et une colonne : 6 + 6', retour: 'Presque ! La case « 6 et 6 » est à la fois dans la ligne et dans la colonne : on la compte une seule fois.' },
            { v: 'six', t: 'Comme pour un seul dé : 1 sur 6, donc 6 cases' },
          ],
          reponse: 11, voile: [app.zoneCmp, [app.sim.racine, 'proba-voile-exact']],
          reveler: () => app.choisir(6),
        });
      },
      actions: { voir6(app) { app.choisir(6); }, voir1(app) { app.choisir(1); } },
      quand: { case(v, livre, app) { livre.dire(`${v} : ${app.res.compte(v)} case${app.res.compte(v) > 1 ? 's' : ''} sur ${app.res.total} → ${texteChance(app.res.chance(v))}`); } },
    },
    {
      chapitre: 'Avantage au D20',
      titre: 'Avantage au D20',
      texte: `
        <p>Dans les jeux d'aventure, on lance souvent un <b>D20</b>. Avec l'avantage, on en lance deux et on garde le meilleur. Ça aide combien ?</p>
        <div data-hypothese="avantage-20"></div>
        <div data-quand="hypothese-avantage-20" class="cache"><ul>
          <li>Faire <b>20</b> : avec un dé, ${tc(D20.chance(20))}. Avec l'avantage, ${tc(AV20.chance(20))} : presque deux fois plus !</li>
          <li>Faire <b>au moins 11</b> : avec un dé, ${tc(D20.auMoins(11))}. Avec l'avantage, ${tc(AV20.auMoins(11))}.</li>
          <li>La <span class="mot" data-def="On additionne tous les résultats et on divise par leur nombre. Sur beaucoup de lancers, c'est la valeur « typique ».">moyenne</span> monte de ${moy(D20)} à ${moy(AV20)}.</li>
        </ul>
        <button class="montre" data-action="voir20" data-apres="avantage-20">Montre-moi le 20</button>
        <button class="montre" data-action="voir11" data-apres="avantage-20">Montre-moi « au moins 11 »</button></div>`,
      entree(app, livre) {
        app.regler({ de: 20, mode: 'avantage' });
        hypotheseDes(livre, app, {
          id: 'avantage-20', question: 'Faire <b>20</b> avec l\'avantage (deux D20, on garde le meilleur), par rapport à un seul D20, c\'est…',
          rappel: ['Un seul D20 : le 20 sort 1 fois sur 20.', 'Avec deux D6 et le meilleur, le 6 avait 11 cases sur 36 : une ligne + une colonne − 1.'],
          choix: [{ v: 'pareil', t: 'Pareil' }, { v: 'deux', t: 'Presque 2 fois plus' }, { v: 'quatre', t: '4 fois plus' }, { v: 'vingt', t: '20 fois plus' }],
          pourquoi: [
            { v: 'deux-chances', t: 'Deux dés, donc deux occasions de faire 20', juste: true },
            { v: 'grille', t: 'La ligne et la colonne du 20 : 39 cases sur 400', juste: true },
            { v: 'max', t: 'On garde toujours le meilleur, donc souvent 20', retour: 'On garde le meilleur… mais il faut quand même qu\'un des deux dés fasse 20, ce qui reste rare.' },
          ],
          reponse: 'deux', voile: [app.zoneCmp, app.zoneGrille, [app.sim.racine, 'proba-voile-exact']],
          reveler: () => { app.regler({ de: 20, mode: 'avantage' }); app.choisir(20); },
          expliquer: () => `Avec l'avantage, le 20 sort ${tc(AV20.chance(20))} du temps, contre ${tc(D20.chance(20))} avec un seul dé.`,
        });
      },
      actions: {
        voir20(app) { app.regler({ de: 20, mode: 'avantage' }); app.choisir(20); },
        voir11(app) { app.regler({ de: 20, mode: 'avantage' }); app.choisir(null, (v) => v >= 11, 'au moins 11'); },
      },
    },
    {
      titre: 'Le désavantage',
      texte: `
        <p>Le contraire de l'avantage, c'est le <span class="mot" data-def="Une gêne : on lance deux dés et on doit garder le moins bon.">désavantage</span> : on lance deux dés et on garde le <b>plus petit</b>.</p>
        <p>C'est le miroir exact : le 1 devient le plus fréquent, le 20 le plus rare.</p>
        <ul>
          <li>Faire <b>1</b> : ${tc(DV20.chance(1))} (au lieu de ${tc(D20.chance(1))}).</li>
          <li>Faire <b>au moins 11</b> : seulement ${tc(DV20.auMoins(11))}.</li>
          <li>Moyenne : ${moy(DV20)}.</li>
        </ul>
        <button class="montre" data-action="pire">Montre-moi le pire de deux D20</button>
        <p>Le comparateur « les trois côte à côte » a, dans chaque colonne, <b>trois barres</b> : une par façon de jouer (la couleur est dans les pastilles du haut). Leur hauteur est la chance <b>exacte</b> en %, lue sur la règle de gauche. Les trois formes : <b style="color:#8a7f70">un dé</b> est tout plat, le <b style="color:#2e8b57">meilleur de 2</b> monte vers la droite, le <b style="color:#c0392b">pire de 2</b> descend.</p>`,
      entree(app) { app.regler({ de: 20, mode: 'desavantage' }); },
      actions: { pire(app) { app.regler({ de: 20, mode: 'desavantage' }); app.choisir(null, (v) => v >= 11, 'au moins 11'); } },
    },
    {
      titre: 'L\'astuce du rectangle',
      texte: `
        <p>Pourquoi « au moins 11 » avec l'avantage fait-il exactement 75 % ?</p>
        <p>Pour <b>rater</b>, il faut que <b>les deux dés</b> ratent. Chaque dé rate avec 10 faces sur 20 (de 1 à 10).</p>
        <p>Dans la grille, les cases ratées forment un <b>carré</b> de 10 × 10 = 100 cases, sur 20 × 20 = 400. Donc rater : 100/400 = 1/4. Et réussir : 1 − 1/4 = ${tc(AV20.auMoins(11))}.</p>
        <button class="montre" data-action="rates">Montre-moi les cases ratées</button>
        <div class="encadre retiens">Avec l'avantage, chance de rater = (chance de rater avec un dé) × (chance de rater avec un dé).</div>
        <p>Avec le désavantage, c'est l'inverse : il faut que les deux dés réussissent. 1/2 × 1/2 = ${tc(DV20.auMoins(11))}.</p>`,
      entree(app) { app.regler({ de: 20, mode: 'avantage' }); app.choisir(null, (v) => v <= 10, 'rater (10 ou moins)'); },
      actions: { rates(app) { app.regler({ de: 20, mode: 'avantage' }); app.choisir(null, (v) => v <= 10, 'rater (10 ou moins)'); } },
    },
    {
      chapitre: 'Simuler',
      titre: 'Vérifier avec des lancers',
      texte: `
        <p>Lançons deux D20 en gardant le meilleur, 10 000 fois. Les barres vont-elles remplir les contours ?</p>
        <button class="montre" data-action="lancer10000">Lancer 10 000 fois</button>
        <p>Essaie aussi avec <b>4 courses</b> et seulement <b>×10</b> : avec 10 lancers, on ne voit presque rien de la forme. Avec 10 000, les quatre courses dessinent la même pente.</p>
        <button class="montre" data-action="quatre">4 courses</button>`,
      entree(app) { app.regler({ de: 20, mode: 'avantage' }); app.sim.mettreCourses(1); },
      sortie(app) { app.sim.mettreCourses(1); },
      actions: { lancer10000(app) { app.sim.lancer(10000); }, quatre(app) { app.sim.mettreCourses(4); } },
      quand: { lancer(i, livre) { livre.dire(`${nombre(i.lancers)} lancers : écart <b>${i.ecarts.map((e) => e.mot).join(' · ')}</b>.`); } },
    },
    {
      chapitre: 'À retenir',
      titre: 'Ce qu\'on a appris',
      texte: `
        <div class="encadre retiens"><ul>
          <li><b>Avantage</b> : on garde le meilleur de deux dés. Les grands nombres deviennent plus fréquents.</li>
          <li><b>Désavantage</b> : on garde le pire. C'est le miroir.</li>
          <li>Pour rater avec l'avantage, il faut que les <b>deux</b> dés ratent : on multiplie les chances de rater.</li>
          <li>Au D20 : au moins 11 passe de ${tc(D20.auMoins(11))} à ${tc(AV20.auMoins(11))} avec l'avantage, et à ${tc(DV20.auMoins(11))} avec le désavantage.</li>
        </ul></div>`,
      entree(app) { app.regler({ de: 6, mode: 'avantage' }); },
    },
  ]),
};
