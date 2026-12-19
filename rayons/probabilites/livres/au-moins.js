// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre : « Faire au moins… » (curseur, escalier des chances, simulation)
import { el, pourcent, nombre } from '../../../commun/outils.js';
import { poserAxe, titreAxe, aideLecture, phraseLecture } from '../../graphiques/lecture.js';
import { calculer, nomDes } from '../moteur/des.js';
import { creerSimulation, partObservee } from '../moteur/simulation.js';
import { choixDe, choixBoutons, texteChance } from '../moteur/ui.js';
import { hypotheseDes, pagesAvecVoiles } from '../moteur/hypothese-des.js';

const D6 = calculer([6]);
const D20 = calculer([20]);
const R66 = calculer([6, 6]);
const am = (res, s) => texteChance(res.auMoins(s));
const pc = (res, s) => Number(res.auMoins(s).n) / Number(res.auMoins(s).d);

export default {
  titre: 'Faire au moins…',
  sousTitre: 'la chance d\'atteindre un nombre',

  monter(zone, livre) {
    const app = { nb: 1, a: 6, b: 6, seuil: 4 };
    const racine = el('div', { class: 'proba-app' });
    zone.append(racine);
    const choixNb = choixBoutons({ etiquette: 'On lance :', valeur: 1, choix: [{ valeur: 1, texte: '1 dé' }, { valeur: 2, texte: '2 dés (somme)' }], surChoix: (n) => app.regler({ nb: n }) });
    const choixA = choixDe({ valeur: 6, etiquette: 'Dé :', surChoix: (n) => app.regler({ a: n }) });
    const choixB = choixDe({ valeur: 6, etiquette: '2e dé :', surChoix: (n) => app.regler({ b: n }) });
    const curseur = el('input', { type: 'range', min: 1, max: 6, value: 4, 'aria-label': 'Au moins combien ?' });
    curseur.addEventListener('input', () => app.regler({ seuil: Number(curseur.value) }, true));
    const valeurSeuil = el('b', { class: 'proba-gros' });
    const resultat = el('div', { class: 'proba-resultat' });
    const escalier = el('div', { class: 'escalier' });
    const lecture = phraseLecture();
    const aide = aideLecture([
      '<b>Une marche par nombre à atteindre</b>, écrit dessous. La marche « 4 » veut dire « au moins 4 ».',
      'Une marche ne compte pas un seul résultat : elle compte <b>tous les résultats à partir de son nombre</b>. « Au moins 4 » sur un D6 : le 4, le 5 et le 6.',
      'Elle est faite de <b>petits morceaux empilés</b>, un par résultat qui réussit. Chaque morceau a la hauteur de la chance de ce résultat (les colonnes vertes du graphique du bas).',
      '<b>La hauteur se lit à gauche</b> : la chance de réussir, en %. Tout en haut, <b>100 %</b> = réussi à tous les coups.',
      'Vers la droite, il faut un nombre plus grand : il reste moins de résultats à empiler, donc <b>l\'escalier descend</b>.',
      'La dernière marche, marquée <b style="color:var(--erreur)">×</b>, est vide : ce nombre est plus grand que tout ce que les dés peuvent faire, c\'est <b>impossible</b>.',
      '<b>Touche une marche</b> : elle devient verte et une phrase explique son calcul.',
    ], { titre: 'Comment lire l\'escalier' });
    const zoneSim = el('div');
    app.zoneSim = zoneSim;
    // ce qui dit la chance (pour le voile des hypothèses) : la carte de l'escalier et ses réglages
    app.reglages = el('div', { class: 'carte-appli proba-reglages' }, choixNb, choixA, choixB);
    app.carteChances = el('div', { class: 'carte-appli' },
        el('div', { class: 'curseur-seuil' }, el('span', {}, 'Au moins'), valeurSeuil, curseur),
        resultat,
        el('div', { class: 'etiquette' }, 'L\'escalier : la chance de faire « au moins » chaque nombre (touche une marche)'),
        titreAxe('chance de réussir, en % (100 % = à tous les coups)', 'y'),
        escalier,
        titreAxe('le nombre à atteindre : « au moins … »', 'x'),
        lecture, aide);
    racine.append(app.reglages, app.carteChances, zoneSim);

    app.sim = creerSimulation(zoneSim, {
      source: D6.source(), titre: 'Vérifier avec des lancers', pari: false, axeX: 'résultat du lancer (en vert : ceux qui réussissent)',
      bilan: (sim) => {
        if (!app.res) return '';
        const c = sim.courses()[0];
        const obs = partObservee(c, (v) => v >= app.seuil);
        return `Au moins <b>${app.seuil}</b> : ${obs === null ? 'pas encore de lancer' : `sorti <b>${pourcent(obs)}</b> du temps dans nos lancers`} — chance exacte <b>${pourcent(Number(app.res.auMoins(app.seuil).n) / app.res.auMoins(app.seuil).d)}</b>.`;
      },
      surLancer: (i) => livre.signaler('lancer', i),
    });

    app.regler = (nouv, depuisCurseur = false) => {
      const avant = `${app.nb}-${app.a}-${app.b}`;
      Object.assign(app, nouv);
      choixNb.choisir(app.nb); choixA.choisir(app.a); choixB.choisir(app.b);
      choixB.classList.toggle('cache', app.nb === 1);
      const des = app.nb === 1 ? [app.a] : [app.a, app.b];
      const change = `${app.nb}-${app.a}-${app.b}` !== avant || !app.res;
      if (change) app.res = calculer(des);
      const min = app.res.valeurs[0], max = app.res.valeurs[app.res.valeurs.length - 1];
      app.seuil = Math.max(min, Math.min(max, app.seuil));
      curseur.min = min; curseur.max = max;
      if (!depuisCurseur) curseur.value = app.seuil;
      valeurSeuil.textContent = app.seuil;
      const f = app.res.auMoins(app.seuil);
      const n = app.res.compteSi((v) => v >= app.seuil);
      resultat.innerHTML = `Avec <b>${nomDes(des)}</b> : <b>${n}</b> cas sur ${app.res.total} → <span class="proba-gros">${texteChance(f)}</span>`;
      // Chaque marche = les chances de tous les résultats à partir de son nombre, empilées (un morceau par résultat)
      const vals = app.res.valeurs;
      const marches = [...vals, max + 1];
      escalier.replaceChildren(...marches.map((v) => {
        const g = app.res.auMoins(v);
        const p = Number(g.n) / Number(g.d);
        const dedans = vals.filter((w) => w >= v);
        const morceaux = dedans.map((w) => el('b', { style: { flexGrow: String(app.res.compte(w)) }, title: `${w}` }));
        return el('div', { class: `marche${v === app.seuil ? ' ici' : ''}${p === 0 ? ' col-impossible' : ''}`, title: `au moins ${v}`, 'data-v': String(v),
          onclick: () => { if (p === 0) { lecture.innerHTML = phraseMarche(v); } else app.regler({ seuil: v }); } },
          el('i', { style: { height: `${p * 100}%` } }, ...morceaux),
          el('span', {}, marches.length > 24 && v % 2 && v !== max + 1 ? '' : String(v)));
      }));
      poserAxe(escalier, { max: 100, format: (x) => `${x} %` });
      lecture.innerHTML = phraseMarche(app.seuil);
      if (change) app.sim.changerSource(app.res.source());
      app.sim.surligner((v) => v >= app.seuil);
      livre.signaler('seuil', { seuil: app.seuil, f });
    };
    /** La phrase de lecture d'une marche : quels résultats on empile, et le total */
    function phraseMarche(v) {
      const vals = app.res.valeurs;
      const dedans = vals.filter((w) => w >= v);
      if (!dedans.length) return `<b>Au moins ${v}</b> : aucun résultat n'atteint ${v} (le plus grand possible est ${vals[vals.length - 1]}). C'est <b>impossible</b> : 0 %, la marche est vide.`;
      const liste = dedans.length > 8 ? `${dedans[0]}, ${dedans[1]}, … jusqu'à ${dedans[dedans.length - 1]}` : dedans.join(', ').replace(/, (\d+)$/, ' ou $1');
      const n = app.res.compteSi((w) => w >= v);
      const somme = dedans.length > 1 && dedans.length <= 8 ? ` : ${dedans.map((w) => app.res.compte(w)).join(' + ')} = ${nombre(n)}` : '';
      return `<b>Au moins ${v}</b> : on réussit avec ${liste}. On empile leurs cas${somme} → <b>${nombre(n)}</b> cas sur ${nombre(app.res.total)}, ${texteChance(app.res.auMoins(v))}.`;
    }
    app.regler({});
    return app;
  },

  actions: {
    lancer10000(app) { app.sim.lancer(10000); },
  },

  pages: pagesAvecVoiles([
    {
      chapitre: 'Comprendre',
      titre: 'Que veut dire « au moins » ?',
      texte: `
        <p>Dans beaucoup de jeux, on doit faire <b>au moins</b> un certain nombre pour réussir : « il faut au moins 5 pour sauter par-dessus le ruisseau ».</p>
        <p><b>Au moins 5</b> veut dire : <b>5, ou plus que 5</b>. Sur un dé à 6 faces, ça marche avec le 5 et avec le 6.</p>
        <p>Ça fait 2 faces sur 6. La chance de faire au moins 5 est donc ${am(D6, 5)}.</p>
        <button class="montre" data-action="d6s5">Montre-moi au moins 5 sur un D6</button>
        <p>Dans l'appli, en bas, le graphique « Vérifier avec des lancers » a <b>une colonne par face</b> (écrite dessous). Les colonnes qui réussissent sont en <b style="color:var(--bon)">vert</b>. Tu ne connais pas ce genre de graphique ? Ouvre « ❓ Comment lire ce graphique » sous ses colonnes.</p>`,
      entree(app) { app.regler({ nb: 1, a: 6, seuil: 5 }); },
      actions: { d6s5(app) { app.regler({ nb: 1, a: 6, seuil: 5 }); } },
    },
    {
      titre: 'L\'escalier des chances',
      texte: `
        <p>Dans l'appli, l'<b>escalier</b> est un graphique d'un genre nouveau. Lisons-le pas à pas :</p>
        <ol>
          <li><button class="montre" data-action="s6">Au moins 6</button> : seul le 6 réussit. La marche « 6 » a <b>un seul morceau</b>, haut comme la chance du 6.</li>
          <li><button class="montre" data-action="s5">Au moins 5</button> : le 5 <b>et</b> le 6 réussissent. La marche « 5 » <b>empile deux morceaux</b> : elle est deux fois plus haute.</li>
          <li><button class="montre" data-action="s4">Au moins 4</button> : trois morceaux (4, 5, 6). Chaque marche compte <b>tous les résultats à partir de son nombre</b>.</li>
          <li>La hauteur se lit sur la <b>règle de gauche</b>, en % : tout en haut, 100 % veut dire « à tous les coups ».</li>
        </ol>
        <p>Dans le graphique du bas, les colonnes <b style="color:var(--bon)">vertes</b> sont les morceaux qu'on empile.</p>
        <p>Fais glisser le <b>curseur</b> « Au moins » de 6 jusqu'à 1 et regarde la chance changer.</p>
        <ul>
          <li>Au moins 6 : une seule face, ${am(D6, 6)}.</li>
          <li>Au moins 4 : trois faces (4, 5, 6), ${am(D6, 4)}.</li>
          <li>Au moins 1 : toutes les faces ! C'est ${am(D6, 1)} : c'est <span class="mot" data-def="Qui arrive à tous les coups. Sa chance est 100 %.">certain</span>.</li>
        </ul>
        <p>Chaque fois qu'on descend d'un cran, on ajoute une face, donc 1/6 de chance en plus. Ça dessine un <b>escalier</b> bien régulier.</p>
        <button class="montre" data-action="s6">Au moins 6</button> <button class="montre" data-action="s1">Au moins 1</button>
        <div class="encadre attention">Et « au moins 7 » sur un D6 ? Aucune face ne marche : c'est <b>impossible</b>, sa chance est 0. C'est la dernière marche, vide, marquée <b style="color:var(--erreur)">×</b>.</div>`,
      entree(app) { app.regler({ nb: 1, a: 6, seuil: 6 }); },
      actions: { s6(app) { app.regler({ seuil: 6 }); }, s5(app) { app.regler({ seuil: 5 }); }, s4(app) { app.regler({ seuil: 4 }); }, s1(app) { app.regler({ seuil: 1 }); } },
      quand: { seuil({ seuil, f }, livre) { livre.dire(`Au moins ${seuil} : ${texteChance(f)}`); } },
    },
    {
      titre: 'Avec un D20',
      texte: `
        <p>Sur un <b>D20</b> (20 faces), chaque face a ${texteChance(D20.chance(1))} de chance.</p>
        <p>Pour « au moins un nombre », on compte les faces de ce nombre jusqu'à 20. Par exemple, au moins 11 : de 11 à 20, ça fait 10 faces, donc ${am(D20, 11)}. Pile une chance sur deux !</p>
        <div data-hypothese="d20-15"></div>
        <div data-quand="hypothese-d20-15" class="cache"><p>De 15 à 20, il y a 6 faces : ${am(D20, 15)}. Et 1 chance sur 3, c'est environ 33,3 %. Donc c'est un peu <b>moins</b>.</p>
        <button class="montre" data-action="d20s15" data-apres="d20-15">Montre-moi au moins 15 sur un D20</button></div>`,
      entree(app, livre) {
        app.regler({ nb: 1, a: 20, seuil: 11 });
        hypotheseDes(livre, app, {
          id: 'd20-15', question: 'La chance de faire <b>au moins 15</b> sur un D20, c\'est plus ou moins que 1 chance sur 3 ?',
          rappel: ['Au moins 15 = 15, 16, 17, 18, 19 ou 20.', '1 chance sur 3, c\'est environ 33 %.'],
          choix: [{ v: 'plus', t: 'Plus que 1 sur 3' }, { v: 'moins', t: 'Moins que 1 sur 3' }],
          pourquoi: [
            { v: 'compter', t: 'Je compte les faces de 15 à 20, et je compare au tiers de 20', juste: true },
            { v: 'grand', t: '15 est un grand nombre, c\'est difficile', retour: 'Bonne intuition : plus le nombre est grand, moins il reste de faces. Ici il en reste 6 sur 20.' },
            { v: 'moitie', t: 'Le D20 a beaucoup de faces, ça laisse de la place' },
          ],
          reponse: 'moins', voile: [app.carteChances],
          reveler: () => app.regler({ nb: 1, a: 20, seuil: 15 }),
          expliquer: () => `Au moins 15 sur un D20 : ${am(D20, 15)}, un peu moins que 1 chance sur 3 (33,3 %).`,
        });
      },
      actions: { d20s15(app) { app.regler({ nb: 1, a: 20, seuil: 15 }); } },
    },
    {
      titre: 'Avec deux dés',
      texte: `
        <p>Maintenant on lance <b>deux D6</b> et on additionne. Il y a 36 cas (souviens-toi de la grille).</p>
        <ul>
          <li>Au moins 7 : 21 cas sur 36, ${am(R66, 7)}.</li>
          <li>Au moins 10 : 6 cas sur 36, ${am(R66, 10)}.</li>
          <li>Au moins 12 : un seul cas (6 + 6), ${am(R66, 12)}.</li>
        </ul>
        <div data-hypothese="2d6-8"></div>
        <div data-quand="hypothese-2d6-8" class="cache"><p>Au moins 8 : 15 cas sur 36, ${am(R66, 8)}. C'est <b>moins</b> de la moitié ! Le 7, juste en dessous, est la somme la plus fréquente : il ne compte pas.</p>
        <button class="montre" data-action="d66" data-apres="2d6-8">Montre-moi l'escalier de 2D6</button>
        <p>Regarde l'escalier : les marches ne sont plus régulières ! Elles sont <b>très hautes au milieu</b> (vers 7) et <b>toutes petites aux bords</b> (2, 3 ou 11, 12). C'est parce que les sommes du milieu ont beaucoup plus de cas.</p></div>`,
      entree(app, livre) {
        app.regler({ nb: 2, a: 6, b: 6, seuil: 7 });
        hypotheseDes(livre, app, {
          id: '2d6-8', question: '<b>Au moins 8</b> avec deux D6 : plus ou moins d\'une chance sur deux ?',
          rappel: [`Au moins 7 : 21 cas sur 36 (un peu plus de la moitié, qui est 18 cas).`, 'Le 7 est la somme qui a le plus de cas : 6 sur 36.'],
          choix: [{ v: 'plus', t: 'Plus de la moitié' }, { v: 'moins', t: 'Moins de la moitié' }],
          pourquoi: [
            { v: 'sept', t: 'Le 7 ne compte plus : j\'enlève ses 6 cas aux 21 cas', juste: true },
            { v: 'milieu', t: '8 est au milieu de 2 et 12, donc c\'est la moitié', retour: '8 est presque au milieu… mais les cas ne sont pas répartis pareil : le 7, juste avant, en a beaucoup.' },
            { v: 'facile', t: '8, ce n\'est pas beaucoup avec deux dés' },
          ],
          reponse: 'moins', voile: [app.carteChances],
          reveler: () => app.regler({ nb: 2, a: 6, b: 6, seuil: 8 }),
        });
      },
      actions: { d66(app) { app.regler({ nb: 2, a: 6, b: 6, seuil: 10 }); } },
    },
    {
      titre: 'Le truc du contraire',
      texte: `
        <p>Quelle est la chance de faire <b>au moins 3</b> avec deux D6 ? Il faudrait compter beaucoup de cases (toutes les sommes de 3 à 12)…</p>
        <p>Astuce : on compte plutôt le <span class="mot" data-def="Ce qui arrive quand l'autre chose n'arrive pas. Le contraire de « faire au moins 3 », c'est « faire moins que 3 ».">contraire</span>. Faire <b>moins que 3</b>, c'est faire 2 : une seule case (1 + 1).</p>
        <p>Toutes les cases, c'est 36 sur 36. On enlève la case ratée : 36 − 1 = 35. La chance est ${am(R66, 3)}.</p>
        <div class="encadre retiens">Chance de réussir = 1 − chance de rater.<br>En pourcentage : 100 % − chance de rater.</div>
        <button class="montre" data-action="s3">Montre-moi au moins 3</button>`,
      entree(app) { app.regler({ nb: 2, a: 6, b: 6, seuil: 3 }); },
      actions: { s3(app) { app.regler({ nb: 2, a: 6, b: 6, seuil: 3 }); } },
    },
    {
      chapitre: 'Simuler',
      titre: 'Vérifier avec des lancers',
      texte: `
        <p>On a calculé : au moins 8 avec deux D6, c'est ${am(R66, 8)}. Vérifions avec beaucoup de lancers.</p>
        <div data-hypothese="lancers-8"></div>
        <div data-quand="hypothese-lancers-8" class="cache"><p>Sous le graphique, l'appli compte combien de fois on a fait au moins 8 dans nos lancers.</p>
        <p>Avec 10 lancers, on peut tomber très loin (parfois 2 réussites, parfois 7). Avec 10 000 lancers, on tombe presque toujours tout près de 41,7 %.</p>
        <button class="montre" data-action="lancer10000" data-apres="lancers-8">Relancer 10 000 fois</button>
        <p>Essaie aussi les <b>4 courses</b> : les quatre séries de lancers finissent toutes près de la même valeur.</p></div>`,
      entree(app, livre) {
        app.regler({ nb: 2, a: 6, b: 6, seuil: 8 }); app.sim.mettreCourses(1);
        hypotheseDes(livre, app, {
          id: 'lancers-8', question: 'On lance deux D6 <b>10 000 fois</b>. Combien de fois fera-t-on au moins 8 ?',
          rappel: [`La chance calculée : ${am(R66, 8)}.`, 'Le hasard ne tombe jamais pile, mais beaucoup de lancers s\'en approchent.'],
          nombre: { min: 0, max: 10000, pas: 50, depart: 5000, unite: 'fois' }, tolerance: 300,
          pourquoi: [
            { v: 'calcul', t: 'Je prends 41,7 % de 10 000', juste: true },
            { v: 'moitie', t: 'À peu près la moitié des lancers', retour: 'La moitié, ce serait 5 000 : un peu trop, car la chance est 41,7 %, pas 50 %.' },
            { v: 'hasard', t: 'On ne peut rien prévoir, c\'est le hasard', retour: 'Un lancer est imprévisible… mais 10 000 lancers, presque pas : regarde comme on tombe près du calcul.' },
          ],
          voile: [app.zoneSim],
          reveler: async (v, { restaure }) => {
            if (restaure) return undefined;
            await app.sim.lancer(10000);
            const c = app.sim.courses()[0];
            return Math.round(partObservee(c, (x) => x >= 8) * c.lancers);
          },
          expliquer: () => 'La chance calculée (41,7 %) donnait environ 4 170 fois.',
        });
      },
      actions: { lancer10000(app) { app.sim.remettre(); app.sim.lancer(10000); } },
      quand: {
        lancer(i, livre, app) {
          const parts = i.courses.map((c) => partObservee(c, (v) => v >= app.seuil));
          livre.dire(`Au moins ${app.seuil} dans nos lancers : ${parts.map((p) => `<b>${pourcent(p)}</b>`).join(' · ')} (exact : ${pourcent(pc(app.res, app.seuil))}).`);
        },
      },
    },
    {
      chapitre: 'Choisir',
      titre: 'Un D20 ou deux D6 ?',
      texte: `
        <p>Tu dois faire <b>au moins 10</b> pour gagner. Tu as le choix : un <b>D20</b>, ou <b>deux D6</b> additionnés. Lequel prends-tu ?</p>
        <div data-hypothese="choix10"></div>
        <div data-quand="hypothese-choix10" class="cache"><p>Au moins 10 : avec le D20, ${am(D20, 10)} ; avec deux D6, seulement ${am(R66, 10)}. Le <b>D20</b> gagne largement.</p>
        <p>Et pour <b>au moins 5</b> ? Avec le D20 : ${am(D20, 5)}. Avec deux D6 : ${am(R66, 5)}. Cette fois, ce sont <b>les deux D6</b> qui gagnent !</p>
        <button class="montre" data-action="voirD20" data-apres="choix10">D20, au moins 5</button> <button class="montre" data-action="voir2D6" data-apres="choix10">2D6, au moins 5</button>
        <div class="encadre retiens">Pour un nombre facile, les deux dés sont plus sûrs (ils tombent rarement très bas). Pour un nombre difficile, le D20 est meilleur (il monte facilement très haut).</div></div>`,
      entree(app, livre) {
        app.regler({ nb: 1, a: 20, seuil: 10 });
        hypotheseDes(livre, app, {
          id: 'choix10', question: 'Pour faire <b>au moins 10</b> : le D20, ou deux D6 additionnés ?',
          rappel: ['D20 : de 1 à 20, chaque face pareille.', 'Deux D6 : de 2 à 12, souvent vers 7 (le toit pointu).'],
          choix: [{ v: 'd20', t: 'Le D20' }, { v: '2d6', t: 'Les deux D6' }],
          pourquoi: [
            { v: 'haut', t: 'Le D20 monte facilement très haut', juste: true },
            { v: 'milieu', t: 'Les deux D6 tombent souvent vers 7', juste: true },
            { v: 'deux', t: 'Deux dés, c\'est plus que un', retour: 'Deux dés font plus de cas, mais ils restent souvent au milieu (vers 7) : pour un nombre difficile comme 10, ça n\'aide pas.' },
          ],
          reponse: 'd20', voile: [app.carteChances, app.reglages],
          reveler: () => app.regler({ nb: 1, a: 20, seuil: 10 }),
          expliquer: () => `Au moins 10 : ${am(D20, 10)} avec le D20, ${am(R66, 10)} avec deux D6.`,
        });
      },
      actions: {
        voirD20(app) { app.regler({ nb: 1, a: 20, seuil: 5 }); },
        voir2D6(app) { app.regler({ nb: 2, a: 6, b: 6, seuil: 5 }); },
      },
    },
    {
      chapitre: 'À retenir',
      titre: 'Ce qu\'on a appris',
      texte: `
        <div class="encadre retiens"><ul>
          <li><b>Au moins 5</b> = 5 ou plus. On compte tous les cas qui atteignent le nombre, et on divise par le nombre total de cas.</li>
          <li>Plus le nombre à atteindre est grand, plus la chance est petite : c'est l'<b>escalier</b>.</li>
          <li>Avec un seul dé, les marches sont toutes pareilles. Avec deux dés, elles sont hautes au milieu.</li>
          <li>Astuce : chance de réussir = 1 − chance de rater.</li>
          <li>Le meilleur dé dépend du nombre à atteindre !</li>
        </ul></div>
        <p>Joue librement : choisis tes dés et ton nombre avec l'appli.</p>`,
      entree(app) { app.regler({ nb: 1, a: 6, b: 6, seuil: 4 }); app.sim.remettre(); },
    },
  ]),
};
