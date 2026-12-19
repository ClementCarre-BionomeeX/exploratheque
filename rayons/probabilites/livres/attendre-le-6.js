// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre : combien de lancers pour faire un 6 ? (attendre la plus grande face)
import { el, nombre, pourcent } from '../../../commun/outils.js';
import { attente, enNombre } from '../moteur/des.js';
import { creerSimulation } from '../moteur/simulation.js';
import { choixDe, dessinDe, texteChance } from '../moteur/ui.js';
import { hypotheseDes, pagesAvecVoiles } from '../moteur/hypothese-des.js';
import { historique } from '../../../commun/hypothese.js';

const A6 = attente(6);
const tc = (f) => texteChance(f);
const pc = (f) => pourcent(Number(f.n) / Number(f.d));
const rater = (k) => { const f = A6.chanceAvant(k); return { n: f.d - f.n, d: f.d }; }; // pas encore de 6 après k lancers
const lancers = (v) => `${nombre(v, Number.isInteger(v) ? 0 : 1)} lancer${v >= 2 ? 's' : ''}`;
const enLancers = { format: lancers, formatEcart: lancers };
const moyenneDe = (sim) => { const c = sim.etat().courses[0]; return c.moyenne === null ? null : Math.round(c.moyenne * 10) / 10; };

/** Source pour le widget : colonnes 1, 2, …, K-1 et « K ou plus » */
function sourceAttente(de) {
  const a = attente(de);
  const K = 3 * de;
  return {
    valeurs: Array.from({ length: K }, (_, i) => i + 1),
    proba: (k) => (k < K ? a.proba(k) : Math.pow(1 - 1 / de, K - 1)),
    tirer: (h) => a.tirer(h),
    ranger: (k) => Math.min(k, K),
    etiquette: (k) => (k < K ? String(k) : `${K}+`),
    afficherTirage: (t) => el('span', { class: 'sim-des' },
      ...t.valeurs.slice(0, 24).map((x, i) => dessinDe(x, de, { classe: x === de ? 'gagne' : 'rate' })),
      t.valeurs.length > 24 ? el('span', {}, ' … ') : null,
      el('span', { class: 'sim-egal' }, ` → ${t.valeur} lancer${t.valeur > 1 ? 's' : ''}`)),
    des: [de],
  };
}

export default {
  titre: 'Combien de lancers pour un 6 ?',
  sousTitre: 'attendre le plus grand nombre',

  monter(zone, livre) {
    const app = { de: 6, partie: [] };
    const racine = el('div', { class: 'proba-app' });
    zone.append(racine);
    const choix = choixDe({ valeur: 6, etiquette: 'Dé :', surChoix: (n) => app.regler(n) });
    const but = el('span', { class: 'proba-note' });
    const zonePartie = el('div', { class: 'partie-lancers' });
    const etatPartie = el('div');
    const btnUn = el('button', { class: 'vert', onclick: () => app.lancerUn() }, '🎲 Lancer le dé');
    const zoneSim = el('div');
    racine.append(
      el('div', { class: 'carte-appli proba-reglages' }, choix, but),
      el('div', { class: 'carte-appli' }, el('div', { class: 'titre-appli' }, 'Une partie, lancer par lancer'),
        el('div', { class: 'rangee' }, btnUn, etatPartie), zonePartie),
      zoneSim);

    app.sim = creerSimulation(zoneSim, {
      source: sourceAttente(6), titre: 'Beaucoup de parties', pari: false /* les paris se font dans « 🔬 Mon hypothèse » */,
      moyenne: 6, courbe: true, unite: ['partie', 'parties', 'Première partie'], boutons: [1, 10, 100, 10000],
      axeX: 'nombre de lancers qu\'il a fallu pour faire le plus grand nombre',
      sujet: (k) => (k < 3 * app.de ? `Finir <b>pile au ${k === 1 ? '1er' : `${k}e`} lancer</b> est arrivé` : `Attendre <b>${3 * app.de} lancers ou plus</b> est arrivé`),
      aide: ['La <b>dernière colonne</b> (avec un « + ») regroupe toutes les parties <b>plus longues</b> : 18+ veut dire « 18 lancers ou plus » avec un D6. Sans elle, il faudrait des colonnes à l\'infini, car une partie peut durer très longtemps (c\'est très rare, mais possible).'],
      surLancer: (i) => livre.signaler('partie', i),
      surPari: (v) => livre.signaler('pari', v),
    });

    app.regler = (de) => {
      app.de = de; choix.choisir(de);
      app.a = attente(de);
      but.innerHTML = `On lance un D${de} jusqu'à faire un <b>${de}</b>.`;
      app.sim.changerSource(sourceAttente(de), { moyenne: de });
      app.nouvellePartie();
      livre.signaler('de', de);
    };
    app.nouvellePartie = () => {
      app.partie = [];
      zonePartie.replaceChildren();
      etatPartie.textContent = 'Lance jusqu\'à faire le plus grand nombre.';
    };
    app.lancerUn = () => {
      if (app.fini) { app.fini = false; app.nouvellePartie(); }
      const x = 1 + Math.floor(Math.random() * app.de);
      app.partie.push(x);
      const d = dessinDe(x, app.de, { classe: `${x === app.de ? 'gagne' : 'rate'} secoue` });
      zonePartie.append(d);
      if (x === app.de) {
        const k = app.partie.length;
        etatPartie.innerHTML = `🎉 Un <b>${app.de}</b> en <b>${k}</b> lancer${k > 1 ? 's' : ''} ! (relance pour une nouvelle partie)`;
        app.fini = true;
        app.sim.ajouter({ valeurs: app.partie.slice(), valeur: k });
        livre.signaler('fini', k);
      } else {
        etatPartie.textContent = `Lancer n° ${app.partie.length} : pas de ${app.de}…`;
        livre.signaler('rate', app.partie.length);
      }
    };
    app.regler(6);
    app.zoneSim = zoneSim;
    return app;
  },

  actions: {
    lancer10000(app) { app.sim.lancer(10000); },
  },

  pages: pagesAvecVoiles([
    {
      chapitre: 'Comprendre',
      titre: 'Combien de lancers ?',
      texte: `
        <p>Le jeu est simple : on lance un dé à 6 faces <b>jusqu'à faire un 6</b>. Puis on compte combien de lancers il a fallu.</p>
        <p>Parfois le 6 arrive tout de suite. Parfois il se fait attendre…</p>
        <div data-hypothese="moyenne-6"></div>
        <div data-quand="hypothese-moyenne-6" class="cache"><p>L'ordinateur a joué <b>10 000 parties</b> d'un coup : la moyenne est sous le graphique. Pages suivantes, on comprend pourquoi. Joue d'abord quelques parties toi-même avec le bouton vert <b>« Lancer le dé »</b>.</p></div>`,
      entree(app, livre) {
        app.regler(6);
        hypotheseDes(livre, app, {
          id: 'moyenne-6', question: '<b>En moyenne</b>, combien de lancers faut-il pour faire un 6 ?',
          rappel: ['Un D6 a 6 faces : le 6 sort 1 fois sur 6.', 'Une partie peut finir au 1er lancer… ou durer longtemps.'],
          nombre: { min: 1, max: 20, pas: 1, depart: 3, ...enLancers }, tolerance: 1,
          pourquoi: [
            { v: 'un-sur-six', t: '1 fois sur 6, donc il faut environ 6 essais', juste: true },
            { v: 'vite', t: 'Le 6 arrive souvent vite', retour: 'Il arrive souvent au 1er lancer, c\'est vrai… mais les longues parties font monter la moyenne.' },
            { v: 'long', t: 'C\'est rare, il faut beaucoup de lancers', retour: 'Il y a des parties très longues, mais elles sont rares : la moyenne reste vers 6.' },
          ],
          voile: [app.zoneSim],
          reveler: async (v, { restaure }) => { if (restaure) return undefined; await app.sim.lancer(10000); return moyenneDe(app.sim); },
          expliquer: () => 'La moyenne exacte est 6 : le 6 sort 1 fois sur 6.',
        });
      },
    },
    {
      titre: 'Jouer quelques parties',
      texte: `
        <p>Appuie sur <b>« Lancer le dé »</b> jusqu'à ce que le 6 sorte. Chaque partie terminée s'ajoute au graphique du bas.</p>
        <p>Comment lire ce graphique : <b>une colonne par longueur de partie</b>. La colonne « 3 », c'est « les parties finies au 3e lancer ». Quand une partie finit en 3 lancers, la barre de la colonne 3 monte d'un cran : la règle de gauche dit <b>combien de parties</b> ont fini comme ça. La dernière colonne, « 18+ », range toutes les parties de 18 lancers ou plus.</p>
        <p>Joue 4 ou 5 parties. Est-ce que ça prend toujours le même nombre de lancers ?</p>
        <p data-quand="fini" class="cache">Tu vois : une partie peut finir en 1 lancer, une autre en 12 ! On ne peut <b>pas</b> prévoir une partie.</p>`,
      entree(app) { app.nouvellePartie(); app.sim.remettre(); },
      quand: {
        fini(k, livre) { livre.dire(`Partie finie en <b>${k}</b> lancer${k > 1 ? 's' : ''}.${k === 1 ? ' Du premier coup !' : k >= 12 ? ' Quelle attente !' : ''}`, 'bon'); },
        rate(k, livre) { if (k >= 10) livre.dire(`Déjà ${k} lancers sans 6… Le dé ne fait pas exprès : il n'a pas de mémoire.`, 'attention'); },
      },
    },
    {
      titre: 'La chance de chaque partie',
      texte: `
        <p>Quelle est la chance que la partie finisse <b>pile au 1er lancer</b> ? Il faut un 6 tout de suite : ${tc(A6.chanceAuLancer(1))}.</p>
        <p><b>Pile au 2e lancer</b> ? Il faut <i>rater</i> le 1er (5 faces sur 6), <i>puis</i> faire 6. Sur 36 cas pour deux lancers, 5 marchent : ${tc(A6.chanceAuLancer(2))}.</p>
        <p><b>Pile au 3e lancer</b> ? Rater, rater, puis 6 : 5 × 5 = 25 cas sur 6 × 6 × 6 = 216, soit ${tc(A6.chanceAuLancer(3))}.</p>
        <div data-hypothese="plus-frequent"></div>
        <div data-quand="hypothese-plus-frequent" class="cache">
        <button class="montre" data-action="voir123" data-apres="plus-frequent">Montre-moi les colonnes 1, 2, 3</button>
        <p>Chaque colonne est un peu plus petite que la précédente (on multiplie par 5/6). Donc le nombre de lancers <b>le plus fréquent</b> est… <b>1</b> ! Même si en moyenne il en faut bien plus.</p></div>`,
      entree(app, livre) {
        app.regler(6);
        hypotheseDes(livre, app, {
          id: 'plus-frequent', question: 'Sur beaucoup de parties, quel nombre de lancers arrive <b>le plus souvent</b> ?',
          rappel: ['Pile au 1er : 1/6. Pile au 2e : 5/36. Pile au 3e : 25/216.', 'En moyenne, il faut 6 lancers.'],
          nombre: { min: 1, max: 18, pas: 1, depart: 6, ...enLancers }, tolerance: 0,
          pourquoi: [
            { v: 'diminue', t: 'Chaque lancer de plus est un peu moins probable : 5/6 de la chance d\'avant', juste: true },
            { v: 'moyenne', t: 'Le plus fréquent, c\'est la moyenne', retour: 'Souvent, mais pas ici ! Le plus fréquent (1) et la moyenne (6) sont deux choses différentes.' },
          ],
          reponse: 1, voile: [[app.sim.racine, 'proba-voile-exact']],
          reveler: async (v, { restaure }) => { app.sim.surligner((k) => k <= 3); if (!restaure) await app.sim.lancer(10000); },
        });
      },
      actions: { voir123(app) { app.sim.surligner((k) => k <= 3); } },
      sortie(app) { app.sim.surligner(null); },
    },
    {
      titre: 'Le dé n\'a pas de mémoire',
      texte: `
        <p>Imagine : tu as raté 5 fois de suite. « Maintenant, le 6 doit forcément arriver ! » ?</p>
        <div data-hypothese="memoire"></div>
        <div data-quand="hypothese-memoire" class="cache">
        <p><b>Non.</b> Le dé ne se souvient pas de ce qu'il a fait. Au lancer suivant, il a toujours ${tc(A6.chanceAuLancer(1))} de faire 6. Pas plus, pas moins.</p>
        <div class="encadre attention">Beaucoup de gens croient qu'après une longue série de ratés, la réussite « est due ». C'est faux pour les dés, pour les pièces et pour les loteries !</div>
        <p>Et faire un 6 <b>dans les 6 premiers lancers</b>, est-ce certain ? Non plus ! Il faut que les 6 lancers ratent tous pour perdre : la chance de réussir est ${tc(A6.chanceAvant(6))}. Environ 2 fois sur 3 seulement.</p>
        <p>Attendre <b>plus de 12 lancers</b> (12 ratés de suite) arrive environ ${pc(rater(12))} du temps : à peu près une partie sur 9.</p></div>`,
      entree(app, livre) {
        app.nouvellePartie();
        hypotheseDes(livre, app, {
          id: 'memoire', question: 'Après <b>5 ratés de suite</b>, la chance de faire 6 au lancer suivant est…',
          rappel: ['Un dé juste : chaque face a la même chance, à chaque lancer.'],
          choix: [{ v: 'plus', t: 'Plus grande que 1/6' }, { v: 'pareil', t: 'Toujours 1/6' }, { v: 'moins', t: 'Plus petite que 1/6' }],
          pourquoi: [
            { v: 'du', t: 'Après tant de ratés, le 6 « doit » arriver', retour: 'C\'est l\'erreur la plus répandue, on l\'appelle « l\'erreur du joueur » : le dé ne sait pas ce qu\'il a fait avant.' },
            { v: 'oubli', t: 'Le dé ne se souvient pas de ses lancers', juste: true },
            { v: 'malchance', t: 'Ce dé porte malheur', retour: 'Un dé juste n\'a ni chance ni malchance : chaque lancer repart de zéro.' },
          ],
          reponse: 'pareil', motResultat: 'La vraie chance',
        });
      },
    },
    {
      chapitre: 'Simuler',
      titre: 'La moyenne se rapproche',
      texte: (livre) => `
        <p>Jouons <b>10 000 parties</b> d'un coup. Sous le graphique, la <span class="mot" data-def="On additionne les nombres de lancers de toutes les parties, et on divise par le nombre de parties.">moyenne</span> des parties, et une <b>courbe</b> qui montre comment elle bouge.</p>
        <button class="montre" data-action="lancer10000">Jouer 10 000 parties</button>
        <p>Comment lire la courbe : chaque point dit « après tant de parties, la moyenne vaut tant ». La hauteur = la moyenne ; de gauche à droite = de plus en plus de parties.</p>
        <div class="encadre attention">La règle du bas de la courbe est <b>spéciale</b> : 1, 10, 100, 1 000, 10 000 sont espacés pareil. Chaque pas vers la droite <b>multiplie par 10</b> le nombre de parties. Sur une règle ordinaire, les 100 premières parties seraient tassées dans un coin minuscule à gauche. Le dessin dans « ❓ Comment lire ce graphique » compare les deux règles.</div>
        <p>Au début, la courbe fait des bonds (une partie de 15 lancers la fait sauter). Puis elle se calme et se colle au trait pointillé : <b>6</b>.</p>
        <p data-quand="partie" class="cache">${(() => { const h = historique(livre).filter((x) => x.id === 'moyenne-6').pop(); return h ? `Ton hypothèse de la page 1 : <b>${h.pari}</b>. La moyenne exacte : <b>6</b>.` : 'La moyenne exacte : <b>6</b>.'; })()}</p>
        <p>Essaie les <b>4 courses</b> : quatre courbes partent n'importe où, mais finissent toutes près de 6.</p>
        <button class="montre" data-action="quatre">4 courses</button>`,
      entree(app) { app.regler(6); app.sim.mettreCourses(1); },
      sortie(app) { app.sim.mettreCourses(1); },
      actions: { quatre(app) { app.sim.mettreCourses(4); } },
      quand: {
        partie(i, livre) {
          const m = i.courses.map((c) => nombre(c.moyenne, 2)).join(' · ');
          livre.dire(`${nombre(i.lancers)} parties : moyenne <b>${m}</b>`, i.lancers >= 1000 ? 'bon' : '');
        },
      },
    },
    {
      titre: 'Avec d\'autres dés',
      texte: `
        <p>Et avec un D20, on attend un 20 ?</p>
        <div data-hypothese="moyenne-20"></div>
        <div data-quand="hypothese-moyenne-20" class="cache">
        <p>Et avec un D4 ? <button class="montre" data-action="d4" data-apres="moyenne-20">D4</button> <button class="montre" data-action="d20" data-apres="moyenne-20">D20</button></p>
        <ul><li>D4 → environ <b>4</b> lancers ;</li><li>D20 → environ <b>20</b> lancers.</li></ul>
        <div class="encadre retiens">En moyenne, il faut autant de lancers que le dé a de faces. Si une chose arrive <b>1 fois sur 6</b>, il faut l'attendre <b>6 lancers</b> en moyenne.</div></div>`,
      entree(app, livre) {
        app.regler(20);
        hypotheseDes(livre, app, {
          id: 'moyenne-20', question: 'Avec un <b>D20</b>, combien de lancers faut-il en moyenne pour faire un 20 ?',
          rappel: ['Avec un D6, il fallait en moyenne 6 lancers pour un 6.', 'Le 20 sort 1 fois sur 20.'],
          nombre: { min: 1, max: 60, pas: 1, depart: 6, ...enLancers }, tolerance: 2,
          pourquoi: [
            { v: 'faces', t: 'Autant de lancers que de faces', juste: true },
            { v: 'pareil', t: 'Comme pour le D6 : 6', retour: 'Le 20 est plus rare (1 sur 20) que le 6 sur un D6 (1 sur 6) : on l\'attend plus longtemps.' },
          ],
          voile: [app.zoneSim],
          reveler: async (v, { restaure }) => { if (restaure) return undefined; app.regler(20); await app.sim.lancer(10000); return moyenneDe(app.sim); },
          expliquer: () => 'La moyenne exacte est 20.',
        });
      },
      actions: { d4(app) { app.regler(4); app.sim.lancer(10000); }, d20(app) { app.regler(20); app.sim.lancer(10000); } },
      quand: {
        partie(i, livre, app) { livre.dire(`D${app.de} : moyenne <b>${nombre(i.courses[0].moyenne, 2)}</b> après ${nombre(i.lancers)} parties (exacte : ${nombre(enNombre(app.a.moyenne))}).`); },
      },
    },
    {
      chapitre: 'À retenir',
      titre: 'Ce qu\'on a appris',
      texte: `
        <div class="encadre retiens"><ul>
          <li>Une partie est <b>imprévisible</b> : 1 lancer ou 20, on ne sait jamais.</li>
          <li>Le plus fréquent, c'est de réussir <b>au 1er lancer</b> (${tc(A6.chanceAuLancer(1))}) ; chaque lancer de plus est un peu moins probable.</li>
          <li>Le dé <b>n'a pas de mémoire</b> : après 5 ratés, c'est toujours ${tc(A6.chanceAuLancer(1))}.</li>
          <li>Sur <b>beaucoup</b> de parties, la moyenne se rapproche du nombre de faces : 6 pour un D6, 20 pour un D20.</li>
        </ul></div>`,
      entree(app) { app.regler(6); },
    },
  ]),
};
