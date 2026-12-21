// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre des classiques : des façons célèbres de lancer des dés, comparées deux à deux.
// Chaque classique est une « recette » (moteur/classiques.js) : de simples données
// que l'atelier à blocs ouvre en blocs (livre.html?l=probabilites/atelier-blocs&recette=<id>).
import { el, nombre } from '../../../commun/outils.js';
import { calculerRecette, enNombre } from '../moteur/des.js';
import { RECETTES, DUELS } from '../moteur/classiques.js';
import { creerSimulation } from '../moteur/simulation.js';
import { creerComparateur, COULEURS_SERIES } from '../moteur/comparateur.js';
import { texteChance } from '../moteur/ui.js';
import { hypotheseDes, pagesAvecVoiles } from '../moteur/hypothese-des.js';

// Tous les résultats exacts, calculés une fois
const R = Object.fromEntries(Object.entries(RECETTES).map(([id, r]) => [id, calculerRecette(r)]));
const tc = (f) => texteChance(f);
const moy = (id) => nombre(enNombre(R[id].moyenne()), 2);
const entre = (a, b) => (v) => v >= a && v <= b;

export default {
  titre: 'Le livre des classiques',
  sousTitre: 'des dés célèbres, comparés',

  monter(zone, livre) {
    const app = { duel: null, simulee: null };
    const racine = el('div', { class: 'proba-app' });
    zone.append(racine);
    const boutonsDuels = DUELS.map((d) => el('button', { class: 'petit', 'data-duel': d.id, onclick: () => app.montrer(d.id) }, d.titre));
    const zoneCmp = el('div', { class: 'carte-appli' });
    const titre = el('div', { class: 'titre-appli' });
    const recettes = el('div', { class: 'recettes' });
    const tableau = el('div');
    zoneCmp.append(titre);
    const zoneGraphe = el('div');
    zoneCmp.append(zoneGraphe, tableau, recettes);
    const zoneSim = el('div');
    racine.append(el('div', { class: 'carte-appli' }, el('div', { class: 'etiquette' }, 'Choisis un duel :'), el('div', { class: 'duels' }, ...boutonsDuels)), zoneCmp, zoneSim);

    app.cmp = creerComparateur(zoneGraphe, { series: [], surClic: (v) => { app.choisir(v); livre.signaler('valeur', v); } });
    app.sim = creerSimulation(zoneSim, {
      source: R.d20.source(), titre: 'Simuler', pari: false /* les paris se font dans « 🔬 Mon hypothèse » */,
      surLancer: (i) => livre.signaler('lancer', i),
    });

    app.montrer = (id, { simuler, valeur = null, test = null, titreTest = '' } = {}) => {
      const d = DUELS.find((x) => x.id === id);
      app.duel = d;
      for (const b of boutonsDuels) b.setAttribute('aria-pressed', String(b.dataset.duel === id));
      titre.textContent = d.titre;
      app.series = d.recettes.map((rid, i) => ({ nom: RECETTES[rid].nom, res: R[rid], couleur: COULEURS_SERIES[i], id: rid }));
      app.cmp.changer(app.series);
      // data-recette + bouton « 🧩 Atelier » : ouvre la recette (RECETTES[id]) en blocs dans l'atelier.
      recettes.replaceChildren(...app.series.map((s) => el('div', { class: 'rangee recette-ligne', 'data-recette': s.id },
        el('span', { class: 'pastille', style: { background: s.couleur } }),
        el('span', { class: 'recette-texte' }, el('b', {}, s.nom), ` : ${RECETTES[s.id].texte}. Moyenne ${nombre(enNombre(s.res.moyenne()), 2)}.`),
        el('button', { class: 'petit', 'data-simuler': s.id, onclick: () => app.simuler(s.id) }, '🎲 Simuler'),
        el('a', { class: 'bouton petit ouvrir-atelier', href: `livre.html?l=probabilites/atelier-blocs&recette=${encodeURIComponent(s.id)}`, title: 'Ouvrir cette recette en blocs, pour la modifier' }, '🧩 Atelier'))));
      app.simuler(simuler || d.recettes[0]);
      app.choisir(valeur, test, titreTest);
      livre.signaler('duel', id);
    };
    app.simuler = (rid) => {
      app.simulee = rid;
      for (const b of recettes.querySelectorAll('[data-simuler]')) b.setAttribute('aria-pressed', String(b.dataset.simuler === rid));
      app.sim.changerSource(R[rid].source(), { titre: `Simuler : ${RECETTES[rid].nom}` });
      app.sim.surligner(app.test || (app.valeur === null || app.valeur === undefined ? null : (v) => v === app.valeur));
    };
    app.choisir = (v, test = null, titreTest = '') => {
      app.valeur = v; app.test = test;
      app.cmp.choisir(v);
      app.cmp.zone(test);
      app.sim.surligner(test || (v === null ? null : (x) => x === v));
      tableau.innerHTML = app.cmp.tableau(v, test, titreTest) + (v === null && !test ? '<p class="proba-note">Touche une colonne pour comparer les chances de ce résultat.</p>' : '');
    };
    app.montrer('d20-3d6');
    app.zoneCmp = zoneCmp;
    return app;
  },

  actions: {
    lancer10000(app) { app.sim.lancer(10000); },
  },

  pages: pagesAvecVoiles([
    {
      chapitre: 'D20 ou 3D6',
      titre: 'Deux façons de tirer un nombre',
      texte: `
        <p>Dans les jeux, il y a deux façons célèbres de tirer un nombre autour de 10 :</p>
        <ul><li>lancer <b>un D20</b> (de 1 à 20) ;</li><li>lancer <b>trois D6</b> et les additionner, qu'on écrit <b>3D6</b> (de 3 à 18).</li></ul>
        <p>Les deux ont <b>la même moyenne</b> : ${moy('d20')} pour le D20 et ${moy('3d6')} pour 3D6. Alors, c'est pareil ?</p>
        <p>Pour comparer, l'appli dessine un <b>comparateur</b>. Comment le lire :</p>
        <ol>
          <li>Sous le graphique, les nombres de 1 à 20 : <b>une colonne par résultat</b>.</li>
          <li>Dans chaque colonne, <b>deux barres</b> : la <b style="color:${COULEURS_SERIES[0]}">rouge</b> pour le D20, la <b style="color:${COULEURS_SERIES[1]}">bleue</b> pour 3D6 (les pastilles du haut le rappellent).</li>
          <li>La <b>hauteur</b> d'une barre = la chance de ce résultat, lue sur la règle de gauche en % (« 5 % » = 5 fois sur 100 lancers). Ce sont des chances <b>exactes</b>, calculées : on ne lance rien.</li>
          <li>Pas de barre bleue sous 3 et au-dessus de 18 : avec 3D6, c'est <b>impossible</b> (au moins 1 + 1 + 1 = 3, au plus 6 + 6 + 6 = 18).</li>
          <li>👆 Touche une colonne : une phrase compare les deux chances.</li>
        </ol>
        <p class="proba-note">Plus bas, « Simuler » lance vraiment les dés : la barre pleine compte nos lancers, le contour pointillé montre la chance exacte. Rappel complet sous chaque graphique, dans « ❓ Comment lire ce graphique ».</p>
        <p>Regarde : le D20 est <b style="color:${COULEURS_SERIES[0]}">tout plat</b>, 3D6 fait une <b style="color:${COULEURS_SERIES[1]}">bosse</b> au milieu. Pas du tout pareil !</p>
        <button class="montre" data-action="voir">Montre-moi D20 contre 3D6</button>`,
      entree(app) { app.montrer('d20-3d6'); },
      actions: { voir(app) { app.montrer('d20-3d6'); } },
    },
    {
      titre: 'Faire 18',
      texte: `
        <div data-hypothese="faire-18"></div>
        <div data-quand="hypothese-faire-18" class="cache">
          <p>Avec le D20, le 18 est une face comme les autres : ${tc(R.d20.chance(18))}.</p>
          <p>Avec 3D6, il faut <b>6 + 6 + 6</b>, et rien d'autre. Sur les 6 × 6 × 6 = <b>216</b> cas, un seul marche : ${tc(R['3d6'].chance(18))}.</p>
          <p>Le D20 est donc <b>plus de 10 fois</b> plus généreux pour faire 18 !</p>
          <button class="montre" data-action="voir18" data-apres="faire-18">Montre-moi le 18 en simulant 3D6</button></div>`,
      entree(app, livre) {
        app.montrer('d20-3d6');
        hypotheseDes(livre, app, {
          id: 'faire-18', question: 'Tu veux faire <b>exactement 18</b>. Tu prends le D20 ou les 3D6 ?',
          rappel: ['Le D20 : chaque face de 1 à 20 a la même chance.', '3D6 : on additionne trois D6, de 3 à 18 ; la bosse est au milieu.'],
          choix: [{ v: 'd20', t: 'Le D20' }, { v: '3d6', t: 'Les 3D6' }],
          pourquoi: [
            { v: 'bord', t: 'Pour 3D6, 18 est tout au bord de la bosse', juste: true },
            { v: 'max', t: '18 est le maximum de 3D6, c\'est fait pour', retour: 'Le maximum, oui… et c\'est justement le plus rare : une seule façon sur 216 (6 + 6 + 6).' },
            { v: 'moyenne', t: 'Ils ont la même moyenne, donc c\'est pareil', retour: 'Même moyenne, mais pas même forme : 3D6 tombe rarement au bord.' },
          ],
          reponse: 'd20', voile: [app.zoneCmp, [app.sim.racine, 'proba-voile-exact']],
          reveler: () => app.montrer('d20-3d6', { valeur: 18 }),
          expliquer: () => `18 : ${tc(R.d20.chance(18))} avec le D20, ${tc(R['3d6'].chance(18))} avec 3D6.`,
        });
      },
      actions: { voir18(app) { app.montrer('d20-3d6', { valeur: 18, simuler: '3d6' }); } },
    },
    {
      titre: 'Les bords et le milieu',
      texte: `
        <p><b>Au moins 16</b> : avec le D20, 5 faces sur 20 (16, 17, 18, 19, 20) → ${tc(R.d20.auMoins(16))}. Avec 3D6 → seulement ${tc(R['3d6'].auMoins(16))}.</p>
        <button class="montre" data-action="voir16">Montre-moi « au moins 16 »</button>
        <p>Mais au milieu, c'est l'inverse. <b>Faire 10 ou 11</b> : avec le D20, ${tc(R.d20.chanceSi(entre(10, 11)))}. Avec 3D6, ${tc(R['3d6'].chanceSi(entre(10, 11)))}.</p>
        <button class="montre" data-action="voir1011">Montre-moi « 10 ou 11 »</button>
        <div class="encadre retiens">Le D20 est <b>surprenant</b> : tous les résultats ont la même chance, même les extrêmes. 3D6 est <b>régulier</b> : il tombe souvent au milieu et rarement aux bords.</div>`,
      entree(app) { app.montrer('d20-3d6', { test: (v) => v >= 16, titreTest: 'au moins 16' }); },
      actions: {
        voir16(app) { app.montrer('d20-3d6', { test: (v) => v >= 16, titreTest: 'au moins 16' }); },
        voir1011(app) { app.montrer('d20-3d6', { test: entre(10, 11), titreTest: '10 ou 11' }); },
      },
    },
    {
      titre: 'Plus de dés, plus au milieu',
      texte: `
        <p>Comparons quatre façons d'aller jusqu'à 18 : <b>1D18</b>, <b>2D9</b>, <b>3D6</b> et <b>6D3</b> (six dés à 3 faces).</p>
        <div data-hypothese="cloches"></div>
        <div data-quand="hypothese-cloches" class="cache">
        <button class="montre" data-action="cloches" data-apres="cloches">Montre-moi les quatre</button>
        <p>Plus on additionne de dés, plus la bosse est <b>haute et étroite</b> :</p>
        <ul>
          <li>1D18 : tout plat, ${tc(R.d18.chance(18))} pour chaque nombre ;</li>
          <li>2D9 : un toit pointu, le 10 a ${tc(R['2d9'].chance(10))} ;</li>
          <li>3D6 : une bosse, le 10 a ${tc(R['3d6'].chance(10))} ;</li>
          <li>6D3 : une bosse serrée, le 12 a ${tc(R['6d3'].chance(12))}.</li>
        </ul>
        <p>Attention : ces quatre façons n'ont <b>pas la même moyenne</b> (${moy('d18')} pour 1D18, ${moy('2d9')} pour 2D9, ${moy('3d6')} pour 3D6, ${moy('6d3')} pour 6D3), ni le même plus petit résultat. Leurs bosses ne sont donc pas au même endroit : ici, on compare seulement leur <b>forme</b>.</p>
        <p>Pourquoi ? Pour tomber tout en haut, il faut que <b>tous</b> les dés tombent haut <b>en même temps</b>. Avec beaucoup de dés, c'est très rare : les grands et les petits se compensent.</p>
        <div class="encadre retiens">Plus on additionne de dés, plus on tombe au milieu.</div></div>`,
      entree(app, livre) {
        app.montrer('d20-3d6');
        hypotheseDes(livre, app, {
          id: 'cloches', question: 'Laquelle des quatre façons fait la bosse <b>la plus haute et la plus étroite</b> (elle tombe le plus souvent au milieu) ?',
          rappel: ['Un seul dé (D20) : tout plat.', 'Trois D6 additionnés : une bosse au milieu.'],
          choix: [{ v: 'd18', t: '1D18' }, { v: '2d9', t: '2D9' }, { v: '3d6', t: '3D6' }, { v: '6d3', t: '6D3' }],
          pourquoi: [
            { v: 'compense', t: 'Plus il y a de dés, plus les grands et les petits se compensent', juste: true },
            { v: 'grand', t: 'Le plus grand dé fait les plus grandes bosses', retour: 'Un seul grand dé est tout plat : c\'est le nombre de dés additionnés qui fait la bosse.' },
          ],
          reponse: '6d3', voile: [app.zoneCmp, [app.sim.racine, 'proba-voile-exact']],
          reveler: () => app.montrer('cloches', { simuler: '6d3' }),
        });
      },
      actions: { cloches(app) { app.montrer('cloches', { simuler: '6d3' }); } },
    },
    {
      chapitre: '4D6',
      titre: '4D6 sans le plus petit',
      texte: `
        <p>Pour créer un héros costaud, certains jeux font ainsi : on lance <b>quatre D6</b>, on <b>enlève le plus petit</b>, et on additionne les trois autres.</p>
        <p>Exemple : 5, 2, 6, 3 → on enlève le 2 → 5 + 6 + 3 = <b>14</b>.</p>
        <div data-hypothese="moyenne-4d6"></div>
        <div data-quand="hypothese-moyenne-4d6" class="cache">
        <p>Il y a 6 × 6 × 6 × 6 = <b>1 296</b> cas. Le moteur les écrit tous et compte :</p>
        <ul>
          <li>moyenne : ${moy('4d6-1')} au lieu de ${moy('3d6')} pour 3D6 ;</li>
          <li>faire 18 : ${tc(R['4d6-1'].chance(18))} au lieu de ${tc(R['3d6'].chance(18))} ;</li>
          <li>au moins 15 : ${tc(R['4d6-1'].auMoins(15))} au lieu de ${tc(R['3d6'].auMoins(15))}.</li>
        </ul>
        <button class="montre" data-action="voir" data-apres="moyenne-4d6">Montre-moi</button>
        <p>La bosse <b>glisse vers la droite</b> : le dé de trop sert de « joker » pour enlever un mauvais lancer.</p></div>`,
      entree(app, livre) {
        app.montrer('d20-3d6');
        hypotheseDes(livre, app, {
          id: 'moyenne-4d6', question: 'Quelle sera la <b>moyenne</b> de « 4D6 sans le plus petit » ?',
          rappel: [`3D6 : moyenne ${moy('3d6')}, de 3 à 18.`, 'Ici aussi, on garde trois D6… mais les trois meilleurs sur quatre.'],
          nombre: { min: 3, max: 18, pas: 0.5, depart: 10.5 }, tolerance: 0.75,
          pourquoi: [
            { v: 'joker', t: 'Un peu plus que 3D6 : on enlève toujours le plus petit', juste: true },
            { v: 'pareil', t: 'Pareil que 3D6 : on garde trois dés', retour: 'On garde trois dés, mais pas n\'importe lesquels : les trois meilleurs. La moyenne monte.' },
            { v: 'quatre', t: 'Comme 4D6 : 14', retour: 'On enlève un dé, le plus petit : on perd en moyenne un peu plus de 2.' },
          ],
          reponse: Math.round(enNombre(R['4d6-1'].moyenne()) * 100) / 100, voile: [app.zoneCmp, [app.sim.racine, 'proba-voile-exact']],
          reveler: () => app.montrer('4d6', { test: (v) => v >= 15, titreTest: 'au moins 15' }),
        });
      },
      actions: { voir(app) { app.montrer('4d6', { test: (v) => v >= 15, titreTest: 'au moins 15' }); } },
    },
    {
      chapitre: 'Avantage',
      titre: 'Avantage et désavantage',
      texte: `
        <p>Encore un classique : lancer <b>deux D20</b> et garder le meilleur (avantage) ou le pire (désavantage).</p>
        <button class="montre" data-action="voir">Montre-moi</button>
        <ul>
          <li>1D20 : moyenne ${moy('d20')}, au moins 11 : ${tc(R.d20.auMoins(11))} ;</li>
          <li>avantage : moyenne ${moy('avantage')}, au moins 11 : ${tc(R.avantage.auMoins(11))} ;</li>
          <li>désavantage : moyenne ${moy('desavantage')}, au moins 11 : ${tc(R.desavantage.auMoins(11))}.</li>
        </ul>
        <p>Le livre « Le meilleur de deux dés » explique tout ça en détail.</p>`,
      entree(app) { app.montrer('avantage', { test: (v) => v >= 11, titreTest: 'au moins 11' }); },
      actions: { voir(app) { app.montrer('avantage', { test: (v) => v >= 11, titreTest: 'au moins 11' }); } },
    },
    {
      chapitre: 'D100',
      titre: 'Un D100 avec deux D10',
      texte: `
        <p>Il n'existe presque pas de vrai dé à 100 faces. L'astuce : deux D10 de couleurs différentes. Le premier donne les <b>dizaines</b>, le second les <b>unités</b>. Le 0 compte pour zéro, et « 0 et 0 » veut dire <b>100</b>.</p>
        <p>Exemple : 4 et 7 → <b>47</b>. 0 et 3 → <b>3</b>.</p>
        <p>Il y a 10 × 10 = 100 cas, et chaque nombre de 1 à 100 correspond à <b>exactement un</b> cas. Chaque nombre a donc ${tc(R.d100.chance(42))} : c'est un dé <span class="mot" data-def="Juste : tous les résultats ont exactement la même chance.">équitable</span>.</p>
        <div data-hypothese="dix-d10"></div>
        <div data-quand="hypothese-dix-d10" class="cache">
        <button class="montre" data-action="voir" data-apres="dix-d10">Montre-moi les deux</button>
        <p>10D10 fait une bosse très serrée autour de 55. Vers 10 et vers 100, ses barres sont si fines qu'on les voit à peine : ce n'est pas impossible, c'est <b>minuscule</b> (touche la colonne 100 pour lire sa chance). Même le 55, le plus fréquent, n'a que ${tc(R['10d10'].chance(55))}. Et faire 100 demande dix 10 à la fois : ${tc(R['10d10'].chance(100))}. Une chance sur dix milliards !</p>
        <p>Pour le calculer, le moteur avance dé par dé au lieu d'écrire les 10 milliards de cas un par un.</p></div>`,
      entree(app, livre) {
        app.montrer('d100', { valeur: 55 });
        hypotheseDes(livre, app, {
          id: 'dix-d10', question: 'Et si on additionnait <b>dix D10</b> ? Ça va aussi de 10 à 100. Est-ce aussi un dé équitable ?',
          rappel: ['Plus on additionne de dés, plus on tombe au milieu (page « Plus de dés »).'],
          choix: [{ v: 'oui', t: 'Oui, comme le D100' }, { v: 'non', t: 'Non, il tombe surtout au milieu' }],
          pourquoi: [
            { v: 'milieu', t: 'Dix dés additionnés : les grands et les petits se compensent', juste: true },
            { v: 'pareil', t: 'Il va de 10 à 100 comme l\'autre', retour: 'Aller jusqu\'aux mêmes nombres ne suffit pas : ce qui compte, c\'est combien de façons donnent chaque nombre.' },
          ],
          reponse: 'non', voile: [app.zoneCmp, [app.sim.racine, 'proba-voile-exact']],
          reveler: () => app.montrer('d100', { valeur: 55, simuler: '10d10' }),
        });
      },
      actions: { voir(app) { app.montrer('d100', { valeur: 55, simuler: '10d10' }); } },
    },
    {
      chapitre: 'D6 ou 2D3',
      titre: 'Un D6, ou deux D3 ?',
      texte: `
        <p>Un D3 a trois faces : 1, 2, 3. Deux D3 additionnés vont de 2 à 6. Est-ce que ça remplace un D6 ?</p>
        <div data-hypothese="deux-d3"></div>
        <div data-quand="hypothese-deux-d3" class="cache">
        <button class="montre" data-action="voir" data-apres="deux-d3">Montre-moi</button>
        <p>Non, ce n'est pas pareil :</p>
        <ul>
          <li>avec 2D3, le <b>1</b> est impossible ;</li>
          <li>le <b>4</b> sort ${tc(R['2d3'].chance(4))} du temps (3 cas sur 9 : 1 + 3, 2 + 2, 3 + 1) ;</li>
          <li>avec un D6, chaque nombre a ${tc(R.d6.chance(4))}.</li>
        </ul>
        <p>Même la moyenne change : ${moy('d6')} pour le D6, ${moy('2d3')} pour 2D3.</p></div>`,
      entree(app, livre) {
        app.montrer('d6-2d3', { simuler: '2d3' });
        hypotheseDes(livre, app, {
          id: 'deux-d3', question: 'Avec <b>2D3</b>, quel résultat sort le plus souvent ?',
          rappel: ['Deux D3 : 3 × 3 = 9 cas, de 1 + 1 = 2 à 3 + 3 = 6.'],
          nombre: { min: 1, max: 6, pas: 1, depart: 6 }, tolerance: 0,
          pourquoi: [
            { v: 'facons', t: 'Celui qui a le plus de façons de tomber', juste: true },
            { v: 'pareil', t: 'Tous pareils, comme un D6', retour: 'Comme pour deux D6, les sommes du milieu ont plus de façons de tomber.' },
          ],
          reponse: 4, voile: [app.zoneCmp, [app.sim.racine, 'proba-voile-exact']],
          reveler: async (v, { restaure }) => { app.montrer('d6-2d3', { simuler: '2d3', valeur: 4 }); app.sim.parier(v); if (!restaure) await app.sim.lancer(100); },
        });
      },
      actions: { voir(app) { app.montrer('d6-2d3', { simuler: '2d3', valeur: 4 }); } },
    },
    {
      chapitre: 'À retenir',
      titre: 'Ce qu\'on a appris',
      texte: `
        <div class="encadre retiens"><ul>
          <li>Même moyenne ne veut pas dire mêmes chances : le D20 et 3D6 ont tous deux ${moy('d20')} de moyenne, mais 18 a ${tc(R.d20.chance(18))} contre ${tc(R['3d6'].chance(18))}.</li>
          <li>Plus on additionne de dés, plus on tombe au milieu.</li>
          <li>Enlever le plus petit dé, ou garder le meilleur, pousse les résultats vers le haut.</li>
          <li>Dizaines + unités avec deux D10 donne un D100 équitable ; additionner dix D10, non.</li>
        </ul></div>
        <p>Simule n'importe quel classique avec les boutons 🎲 de l'appli, ou ouvre-le en blocs avec 🧩 <b>Atelier</b> pour fabriquer ta propre version.</p>
        <p><a href="livre.html?l=probabilites/atelier-blocs">Aller à l'atelier à blocs des dés</a></p>
        <p>🔥 Pour aller plus loin : <a href="livre.html?l=energie/entropie">l'entropie</a>. « Plus on additionne de dés, plus on tombe au milieu » : avec des milliards de milliards d\'atomes, le milieu devient presque certain. C\'est le second principe de la thermodynamique.</p>`,
      entree(app) { app.montrer('d20-3d6'); },
      actions: {},
    },
  ]),
};
