// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre : « Faire au moins… » (curseur, escalier des chances, simulation)
import { el, pourcent, nombre } from '../../../commun/outils.js';
import { poserAxe, titreAxe, aideLecture, phraseLecture } from '../../graphiques/lecture.js';
import { calculer, nomDes } from '../moteur/des.js';
import { creerSimulation, partObservee } from '../moteur/simulation.js';
import { choixDe, choixBoutons, texteChance } from '../moteur/ui.js';

const D6 = calculer([6]);
const D20 = calculer([20]);
const R66 = calculer([6, 6]);
const am = (res, s) => texteChance(res.auMoins(s));

/** Bouton de pari dans le texte */
const pari = (action, choix, texte) => `<button class="pari-bouton" data-action="${action}" data-choix="${choix}">${texte}</button>`;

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
    racine.append(
      el('div', { class: 'carte-appli proba-reglages' }, choixNb, choixA, choixB),
      el('div', { class: 'carte-appli' },
        el('div', { class: 'curseur-seuil' }, el('span', {}, 'Au moins'), valeurSeuil, curseur),
        resultat,
        el('div', { class: 'etiquette' }, 'L\'escalier : la chance de faire « au moins » chaque nombre (touche une marche)'),
        titreAxe('chance de réussir, en % (100 % = à tous les coups)', 'y'),
        escalier,
        titreAxe('le nombre à atteindre : « au moins … »', 'x'),
        lecture, aide),
      zoneSim);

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

  pages: [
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
        <div class="encadre defi">À ton avis : la chance de faire <b>au moins 15</b> sur un D20, c'est plus ou moins que 1 chance sur 3 ?<br>
          ${pari('parier15', 'plus', 'Plus que 1 sur 3')} ${pari('parier15', 'moins', 'Moins que 1 sur 3')}</div>
        <div data-quand="repondu" class="cache"><p>De 15 à 20, il y a 6 faces : ${am(D20, 15)}. Et 1 chance sur 3, c'est environ 33,3 %. Donc c'est un peu <b>moins</b>.</p>
        <button class="montre" data-action="d20s15">Montre-moi au moins 15 sur un D20</button></div>`,
      entree(app) { app.regler({ nb: 1, a: 20, seuil: 11 }); },
      actions: {
        parier15(app, livre, d) {
          livre.dire(d.choix === 'moins' ? 'Bien vu : c\'est un peu moins !' : 'Pas tout à fait : c\'est un peu moins. Lis l\'explication.', d.choix === 'moins' ? 'bon' : 'attention');
          livre.signaler('repondu');
        },
        d20s15(app) { app.regler({ nb: 1, a: 20, seuil: 15 }); },
      },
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
        <button class="montre" data-action="d66">Montre-moi l'escalier de 2D6</button>
        <p>Regarde l'escalier : les marches ne sont plus régulières ! Elles sont <b>très hautes au milieu</b> (vers 7) et <b>toutes petites aux bords</b> (2, 3 ou 11, 12). C'est parce que les sommes du milieu ont beaucoup plus de cas.</p>
        <div class="encadre defi">Au moins 8 avec deux D6 : plus ou moins d'une chance sur deux ?<br>
          ${pari('parier8', 'plus', 'Plus de la moitié')} ${pari('parier8', 'moins', 'Moins de la moitié')}</div>
        <p data-quand="repondu" class="cache">Au moins 8 : 15 cas sur 36, ${am(R66, 8)}. C'est <b>moins</b> de la moitié ! Le 7, juste en dessous, est la somme la plus fréquente : il ne compte pas.</p>`,
      entree(app) { app.regler({ nb: 2, a: 6, b: 6, seuil: 7 }); },
      actions: {
        d66(app) { app.regler({ nb: 2, a: 6, b: 6, seuil: 10 }); },
        parier8(app, livre, d) {
          app.regler({ nb: 2, a: 6, b: 6, seuil: 8 });
          livre.dire(d.choix === 'moins' ? 'Oui ! Moins de la moitié.' : 'Raté : c\'est moins de la moitié. Regarde pourquoi.', d.choix === 'moins' ? 'bon' : 'attention');
          livre.signaler('repondu');
        },
      },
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
        <p>Sous le graphique, l'appli compte combien de fois on a fait au moins 8 dans nos lancers.</p>
        <button class="montre" data-action="lancer10000">Lancer 10 000 fois</button>
        <p>Avec 10 lancers, on peut tomber très loin (parfois 2 réussites, parfois 7). Avec 10 000 lancers, on tombe presque toujours tout près de 41,7 %.</p>
        <p data-quand="lancer" class="cache">Essaie aussi les <b>4 courses</b> : les quatre séries de lancers finissent toutes près de la même valeur.</p>`,
      entree(app) { app.regler({ nb: 2, a: 6, b: 6, seuil: 8 }); app.sim.mettreCourses(1); },
      quand: {
        lancer(i, livre, app) {
          const parts = i.courses.map((c) => partObservee(c, (v) => v >= app.seuil));
          livre.dire(`Au moins ${app.seuil} dans nos lancers : ${parts.map((p) => `<b>${pourcent(p)}</b>`).join(' · ')} (exact : ${pourcent(Number(app.res.auMoins(app.seuil).n) / app.res.auMoins(app.seuil).d)}).`);
        },
      },
    },
    {
      chapitre: 'Choisir',
      titre: 'Un D20 ou deux D6 ?',
      texte: `
        <p>Tu dois faire <b>au moins 10</b> pour gagner. Tu as le choix : un <b>D20</b>, ou <b>deux D6</b> additionnés. Lequel prends-tu ?</p>
        ${pari('choix10', 'd20', 'Le D20')} ${pari('choix10', '2d6', 'Les deux D6')}
        <div data-quand="choix10" class="cache"><p>Au moins 10 : avec le D20, ${am(D20, 10)} ; avec deux D6, seulement ${am(R66, 10)}. Le <b>D20</b> gagne largement.</p>
        <p>Et pour <b>au moins 5</b> ? Avec le D20 : ${am(D20, 5)}. Avec deux D6 : ${am(R66, 5)}. Cette fois, ce sont <b>les deux D6</b> qui gagnent !</p>
        <button class="montre" data-action="voirD20">D20, au moins 5</button> <button class="montre" data-action="voir2D6">2D6, au moins 5</button>
        <div class="encadre retiens">Pour un nombre facile, les deux dés sont plus sûrs (ils tombent rarement très bas). Pour un nombre difficile, le D20 est meilleur (il monte facilement très haut).</div></div>`,
      entree(app) { app.regler({ nb: 1, a: 20, seuil: 10 }); },
      actions: {
        choix10(app, livre, d) {
          livre.dire(d.choix === 'd20' ? 'Bon choix pour au moins 10 !' : 'Hum… pour au moins 10, regarde les chiffres.', d.choix === 'd20' ? 'bon' : 'attention');
          livre.signaler('choix10');
        },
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
  ],
};
