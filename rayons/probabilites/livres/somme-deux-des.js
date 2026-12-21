// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre : la somme de deux dés (grille de tous les cas + simulation)
import { el } from '../../../commun/outils.js';
import { calculer, nomDe, nbFaces } from '../moteur/des.js';
import { creerSimulation } from '../moteur/simulation.js';
import { creerGrille } from '../moteur/grille.js';
import { choixDe, texteChance, motChance } from '../moteur/ui.js';
import { hypotheseDes, pagesAvecVoiles } from '../moteur/hypothese-des.js';

const R66 = calculer([6, 6]);
const R46 = calculer([4, 6]);
const c = (res, v) => texteChance(res.chance(v));

export default {
  titre: 'La somme de deux dés',
  sousTitre: 'pourquoi le 7 sort si souvent',

  monter(zone, livre) {
    const app = { a: 6, b: 6, choisie: null };
    const racine = el('div', { class: 'proba-app' });
    zone.append(racine);
    const choixA = choixDe({ valeur: 6, etiquette: 'Dé rouge :', surChoix: (n) => app.choisirDes(n, app.b) });
    const choixB = choixDe({ valeur: 6, etiquette: 'Dé bleu :', surChoix: (n) => app.choisirDes(app.a, n) });
    const info = el('div', { class: 'proba-info' });
    const zoneGrille = el('div', { class: 'carte-appli' });
    const zoneSim = el('div');
    racine.append(el('div', { class: 'carte-appli proba-reglages' }, choixA, choixB),
      el('div', { class: 'proba-deux-col' }, el('div', {}, zoneGrille, el('div', { class: 'carte-appli' }, info)), zoneSim));

    app.res = R66;
    app.grille = creerGrille(zoneGrille, {
      deA: 6, deB: 6, regle: 'somme', titre: 'Toutes les façons de tomber : une case = un cas', aideNoms: ['dé rouge', 'dé bleu'],
      surClic: ({ valeur }) => { app.choisir(valeur); livre.signaler('case', valeur); },
    });
    app.sim = creerSimulation(zoneSim, {
      source: R66.source(), titre: 'Lancer les deux dés', axeX: 'somme des deux dés',
      sujet: (v) => `La somme <b>${v}</b> est sortie`,
      pari: false, // le pari se fait avant, dans « 🔬 Mon hypothèse » (page 1)
      surLancer: (i) => { app.grille.allumer(i.dernier.valeurs); livre.signaler('lancer', i); },
      surPari: (v) => livre.signaler('pari', v),
    });

    app.choisirDes = (a, b) => {
      app.a = a; app.b = b; choixA.choisir(a); choixB.choisir(b);
      app.res = calculer([a, b]);
      app.grille.changer({ deA: a, deB: b });
      app.sim.changerSource(app.res.source());
      app.choisir(null);
      livre.signaler('des', { a, b });
    };
    app.choisir = (v) => {
      app.choisie = v;
      app.grille.surligner(v === null ? null : (x) => x === v);
      app.sim.surligner(v === null ? null : (x) => x === v);
      if (v === null) {
        info.innerHTML = `<b>${nomDe(app.a)} + ${nomDe(app.b)}</b> : ${app.res.total} cases en tout. Touche une case pour voir la chance de sa somme.`;
      } else {
        const n = app.res.compte(v);
        info.innerHTML = `Somme <b>${v}</b> : <b>${n}</b> case${n > 1 ? 's' : ''} sur ${app.res.total}<br><span class="proba-gros">${texteChance(app.res.chance(v))}</span> <span class="proba-note">(${motChance(app.res.chance(v))})</span>`;
      }
    };
    app.choisir(null);
    app.zoneSim = zoneSim; app.zoneGrille = zoneGrille; app.info = info;
    return app;
  },

  actions: {
    lancer1(app) { app.sim.lancer(1); },
    lancer10000(app) { app.sim.lancer(10000); },
    zero(app) { app.sim.remettre(); },
    lancer10(app) { app.sim.lancer(10); },
    lancer1000(app) { app.sim.lancer(1000); },
  },

  pages: pagesAvecVoiles([
    {
      chapitre: 'Comprendre',
      titre: 'Deux dés, une somme',
      texte: `
        <p>On lance <b>deux dés à 6 faces</b> (un rouge et un bleu) et on <b>additionne</b> les deux nombres.</p>
        <p>La plus petite somme possible est <b>2</b> (1 + 1). La plus grande est <b>12</b> (6 + 6). Entre les deux, toutes les sommes sont possibles.</p>
        <p>Mais est-ce que toutes les sommes sortent <b>aussi souvent</b> ? Avant de chercher, fais une hypothèse !</p>
        <div data-hypothese="somme-frequente"></div>
        <div data-quand="hypothese-somme-frequente" class="cache"><p>L'appli a lancé les dés 1 000 fois. Dans le graphique en bas à droite, il y a <b>une colonne pour chaque somme possible</b> : 2, 3, 4… jusqu'à 12 (le numéro est écrit sous la colonne). Ta somme est marquée. Page suivante, on apprend à lire ce graphique.</p>
        <button class="montre" data-action="lancer1" data-apres="somme-frequente">Lancer encore une fois</button></div>`,
      entree(app, livre) {
        app.choisirDes(6, 6); app.sim.mettreCourses(1);
        hypotheseDes(livre, app, {
          id: 'somme-frequente', question: 'Avec deux D6, quelle somme sortira <b>le plus souvent</b> ?',
          rappel: ['Les sommes vont de 2 (1 + 1) à 12 (6 + 6).', 'Chaque dé est juste : ses 6 faces ont la même chance.'],
          nombre: { min: 2, max: 12, pas: 1, depart: 12 }, tolerance: 0,
          pourquoi: [
            { v: 'facons', t: 'La somme qui a le plus de façons de tomber', juste: true },
            { v: 'pareil', t: 'Toutes pareilles : n\'importe laquelle', retour: 'Chaque dé est juste… mais pas les sommes : 7 se fait de 6 façons (1 + 6, 2 + 5…), 2 d\'une seule (1 + 1).' },
            { v: 'grand', t: 'Les grands nombres, c\'est mieux', retour: '12 ne se fait que d\'une façon : 6 + 6. Ce sont les sommes du milieu qui ont le plus de façons.' },
          ],
          reponse: 7, voile: [[app.sim.racine, 'proba-voile-exact']],
          reveler: async (v, { restaure }) => { app.sim.parier(v); if (!restaure) await app.sim.lancer(1000); },
          expliquer: () => 'Le 7 se fait de 6 façons (1 + 6, 2 + 5, 3 + 4, 4 + 3, 5 + 2, 6 + 1) : c\'est le plus de façons.',
        });
      },
      quand: {
        lancer(i, livre) {
          if (i.n === 1) livre.dire(`Les dés font <b>${i.dernier.valeurs.join(' + ')} = ${i.dernier.valeur}</b>. Un seul lancer ne dit pas grand-chose… Passe à la page suivante pour comprendre.`);
        },
      },
    },
    {
      titre: 'Comment lire le graphique',
      texte: `
        <p>Ce graphique s'appelle un <span class="mot" data-def="Un graphique avec des barres côte à côte : chaque barre compte combien de fois quelque chose est arrivé.">diagramme en barres</span>. On va le remplir petit à petit.</p>
        <ol>
          <li>On vide tout : <button class="montre" data-action="zero">Remettre à zéro</button><br>Il n'y a encore <b>aucune barre pleine</b>. Les <b>contours pointillés</b>, eux, sont déjà là : on verra pourquoi à l'étape 4.</li>
          <li>On lance <b>une fois</b> : <button class="montre" data-action="lancer1">Lancer une fois</button><br>Une <b>barre bleue</b> apparaît dans la colonne de la somme sortie. Sa hauteur vaut <b>1</b> : lis le nombre à gauche du graphique.</li>
          <li>On lance <b>10 fois</b> : <button class="montre" data-action="lancer10">Lancer 10 fois</button><br>Chaque lancer fait monter <b>d'un cran</b> la barre de sa somme. Une barre haute = une somme sortie <b>souvent</b>. La règle à gauche s'appelle « <b>combien de fois</b> ».</li>
          <li>Le <b>contour pointillé</b> de chaque colonne montre où la barre <b>devrait</b> arriver si le hasard était parfaitement juste. On le calcule (pages suivantes) : c'est la <b>chance exacte</b>.</li>
          <li>On lance <b>1 000 fois</b> : <button class="montre" data-action="lancer1000">Lancer 1 000 fois</button><br>La règle de gauche change de nombres (elle va beaucoup plus haut), et les barres remplissent presque leurs contours.</li>
          <li>👆 <b>Touche une colonne</b> : sous le graphique, une phrase te dit combien de fois elle est sortie, et combien on en attendait.</li>
        </ol>
        <p>Les colonnes vont de 2 à 12. Pas de colonne 1 ni 13 : avec deux dés, c'est <b>impossible</b> (le plus petit est 1 + 1 = 2, le plus grand 6 + 6 = 12).</p>
        <p class="proba-note">Tu as oublié ? Le bouton « ❓ Comment lire ce graphique », sous le graphique, redit tout ça.</p>`,
      entree(app) { app.choisirDes(6, 6); app.sim.mettreCourses(1); app.choisir(null); },
      quand: {
        lancer(i, livre) {
          if (i.lancers === 1) livre.dire(`${i.dernier.valeurs.join(' + ')} = <b>${i.dernier.valeur}</b> : la colonne ${i.dernier.valeur} a maintenant une barre de hauteur <b>1</b>. Toutes les autres sont vides.`);
          else if (i.lancers <= 20) livre.dire(`${i.lancers} lancers. En tête : <b>${i.enTete[0].join(', ')}</b>. Touche une colonne pour lire sa hauteur.`);
          else livre.dire(`${i.lancers.toLocaleString('fr-FR')} lancers : regarde, les barres collent presque aux contours.`, 'bon');
        },
      },
    },
    {
      titre: 'Toutes les façons de tomber',
      texte: `
        <p>La <b>grille</b> montre <b>tous les cas possibles</b>. Chaque ligne est une face du dé rouge, chaque colonne une face du dé bleu. Dans chaque case, on a écrit la somme.</p>
        <p>6 lignes × 6 colonnes = <b>36 cases</b>. Les 36 cases ont <b>exactement la même chance</b> : chaque dé est juste, aucune face n'est favorisée.</p>
        <div class="encadre attention">Attention : « rouge 3, bleu 4 » et « rouge 4, bleu 3 » sont <b>deux cases différentes</b>. Elles donnent la même somme (7), mais ce sont deux façons de tomber.</div>
        <div data-hypothese="cases-7"></div>
        <div data-quand="hypothese-cases-7" class="cache">
        <button class="montre" data-action="voir7" data-apres="cases-7">Montre-moi le 7</button>
        <button class="montre" data-action="voir2" data-apres="cases-7">Montre-moi le 2</button>
        <button class="montre" data-action="voir12" data-apres="cases-7">Montre-moi le 12</button>
        <p>Il y a <b>6</b> cases pour le 7, mais <b>une seule</b> pour le 2 et une seule pour le 12. Le 7 a donc 6 fois plus de façons de sortir !</p></div>`,
      entree(app, livre) {
        app.choisirDes(6, 6);
        hypotheseDes(livre, app, {
          id: 'cases-7', question: 'Dans la grille, combien de cases donnent la somme <b>7</b> ?',
          rappel: ['Une case = un dé rouge et un dé bleu.', 'Rouge 3 + bleu 4 et rouge 4 + bleu 3 comptent pour deux cases.'],
          nombre: { min: 0, max: 12, pas: 1, depart: 3 }, tolerance: 0,
          pourquoi: [
            { v: 'liste', t: 'Je fais la liste : 1 + 6, 2 + 5…, sans oublier l\'ordre', juste: true },
            { v: 'moitie', t: '7, c\'est la moitié de 14, donc… ', retour: 'La moitié ne dit pas combien de façons : il faut les compter, rouge puis bleu.' },
            { v: 'diagonale', t: 'Je compte une diagonale de la grille', juste: true },
          ],
          reponse: 6, voile: [app.info, [app.sim.racine, 'proba-voile-exact']],
          reveler: () => app.choisir(7),
        });
      },
      actions: {
        voir7(app) { app.choisir(7); },
        voir2(app) { app.choisir(2); },
        voir12(app) { app.choisir(12); },
      },
    },
    {
      titre: 'Compter les chances',
      texte: `
        <p>Pour connaître la <span class="mot" data-def="Combien de fois un résultat devrait sortir, en moyenne, si on recommence très souvent. On l'écrit avec une fraction ou un pourcentage.">chance</span> d'une somme, on divise :</p>
        <div class="encadre"><b>nombre de cases qui donnent cette somme</b><br>÷ <b>nombre total de cases</b> (36)</div>
        <ul>
          <li>Somme 7 : 6 cases sur 36, donc ${c(R66, 7)}.</li>
          <li>Somme 2 : 1 case sur 36, donc ${c(R66, 2)}.</li>
          <li>Somme 10 : 3 cases sur 36, donc ${c(R66, 10)}.</li>
        </ul>
        <p>On <span class="mot" data-def="Diviser le haut et le bas de la fraction par le même nombre. 6/36, c'est pareil que 1/6 : on a divisé 6 et 36 par 6.">simplifie</span> la fraction quand on peut : 6/36, c'est 1/6.</p>
        <p>Le <span class="mot" data-def="« Pour cent » veut dire « sur 100 ». 25 % veut dire 25 fois sur 100, c'est-à-dire un quart.">pourcentage</span> dit la même chose « sur 100 » : 1/6, c'est environ 16,7 fois sur 100.</p>
        <p>👆 Touche n'importe quelle case de la grille : l'appli te donne la chance de sa somme.</p>
        <p data-quand="case" class="cache">Essaie le 6 et le 8 : ils ont 5 cases chacun. Le 7 reste seul en tête.</p>`,
      entree(app) { app.choisirDes(6, 6); app.choisir(7); },
      quand: {
        case(v, livre, app) {
          const n = app.res.compte(v);
          livre.dire(`Somme ${v} : ${n} case${n > 1 ? 's' : ''} sur 36 → ${texteChance(app.res.chance(v))}.`, v === 7 ? 'bon' : '');
        },
      },
    },
    {
      chapitre: 'Essayer',
      titre: 'Un lancer, c\'est imprévisible',
      texte: `
        <p>Lance les dés <b>une fois</b>, puis encore, puis encore. À chaque lancer, la <b>case qui sort s'allume</b> dans la grille, et une petite barre pousse dans le graphique.</p>
        <button class="montre" data-action="lancer1">Lancer une fois</button>
        <p>Tu ne peux <b>jamais</b> savoir quelle somme va sortir au prochain lancer. Même le 7 ne sort qu'une fois sur 6 : la plupart du temps, ce n'est pas lui !</p>
        <p data-quand="lancer" class="cache">Regarde les barres pleines : avec peu de lancers, elles sautent dans tous les sens et ne ressemblent pas du tout aux contours pointillés.</p>`,
      entree(app) { app.choisirDes(6, 6); app.sim.mettreCourses(1); app.choisir(null); },
      quand: {
        lancer(i, livre) {
          if (i.lancers <= 12) livre.dire(`${i.dernier.valeurs.join(' + ')} = <b>${i.dernier.valeur}</b> (lancer n° ${i.lancers})`);
          else livre.dire(`Déjà ${i.lancers} lancers. L'écart avec les contours : <b>${i.ecarts[0].mot}</b>. Page suivante : on en fait beaucoup plus !`);
        },
      },
    },
    {
      chapitre: 'Simuler',
      titre: 'Beaucoup de lancers, c\'est prévisible',
      texte: `
        <p>Lancer les dés à la main 10 000 fois prendrait des heures. L'ordinateur, lui, le fait en un éclair : on appelle ça une <span class="mot" data-def="Faire semblant avec l'ordinateur : il tire les dés au hasard, très vite, autant de fois qu'on veut.">simulation</span>.</p>
        <p>Les <b>contours pointillés</b> montrent la chance exacte, calculée avec la grille. Les <b>barres pleines</b> montrent ce qui sort vraiment.</p>
        <div data-hypothese="dix-mille"></div>
        <div data-quand="hypothese-dix-mille" class="cache">
        <p>Essaie toi-même avec les boutons du graphique : <b>×10</b> (encore très loin), <b>×100</b> (ça se rapproche), puis <b>×10 000</b>.</p>
        <button class="montre" data-action="lancer10000" data-apres="dix-mille">Lancer 10 000 fois</button>
        <p>L'indicateur « écart » le dit en mots : <i>très loin</i>, <i>loin</i>, <i>proche</i>, <i>presque collé</i>.</p>
        <div class="encadre retiens">Un seul lancer est imprévisible. Mais <b>beaucoup</b> de lancers donnent presque toujours la même forme : celle que la grille avait prévue !</div></div>`,
      entree(app, livre) {
        app.choisirDes(6, 6); app.sim.mettreCourses(1); app.choisir(null);
        hypotheseDes(livre, app, {
          id: 'dix-mille', question: 'Après <b>10 000 lancers</b>, les barres pleines seront…',
          rappel: ['Page d\'avant : avec quelques lancers, les barres sautent dans tous les sens.'],
          choix: [{ v: 'loin', t: 'Encore très loin des contours', icone: '🌪️' }, { v: 'proche', t: 'Un peu plus près, mais pas collées', icone: '〰️' }, { v: 'colle', t: 'Presque collées aux contours', icone: '🎯' }],
          pourquoi: [
            { v: 'hasard', t: 'Le hasard reste le hasard, même avec beaucoup de lancers', retour: 'Chaque lancer reste imprévisible… mais sur 10 000, les surprises se compensent.' },
            { v: 'compense', t: 'Avec beaucoup de lancers, les surprises se compensent', juste: true },
          ],
          reponse: 'colle', voile: [[app.sim.racine, 'proba-voile-exact']],
          reveler: async (v, { restaure }) => { if (!restaure) await app.sim.lancer(10000); },
          motResultat: 'Ce qui se passe',
        });
      },
      quand: {
        lancer(i, livre) {
          livre.dire(`${i.lancers.toLocaleString('fr-FR')} lancers : écart <b>${i.ecarts[0].mot}</b>.`, i.ecarts[0].classe === 'colle' ? 'bon' : '');
        },
      },
    },
    {
      titre: 'Quatre courses en même temps',
      texte: `
        <p>Et si on recommençait plusieurs fois ? Ici, l'ordinateur lance <b>quatre séries</b> de dés en même temps : la course bleue, la rose, la verte et la violette. Chaque course a ses propres lancers.</p>
        <div data-hypothese="quatre-courses"></div>
        <div data-quand="hypothese-quatre-courses" class="cache">
        <p>Avec 10 000 lancers, les quatre courses ont <b>presque la même forme</b>, même si chacune a eu des lancers différents. C'est ça qui est prévisible : pas un lancer, mais l'ensemble.</p>
        <p>Et avec seulement 10 lancers ? <button class="montre" data-action="dix" data-apres="quatre-courses">Lancer 10 fois chaque course</button></p></div>`,
      entree(app, livre) {
        app.choisirDes(6, 6); app.sim.mettreCourses(4); app.choisir(null);
        hypotheseDes(livre, app, {
          id: 'quatre-courses', question: 'Quatre courses de <b>10 000 lancers</b> chacune. En tête des quatre courses, on trouvera…',
          rappel: ['Chaque course a ses propres lancers, au hasard.', 'Le 7 a 6 cases sur 36, le 6 et le 8 en ont 5.'],
          choix: [{ v: 'meme', t: 'La même somme dans les quatre courses' }, { v: 'differentes', t: 'Des sommes différentes selon les courses' }],
          pourquoi: [
            { v: 'grille', t: 'Sur beaucoup de lancers, chaque course suit la grille', juste: true },
            { v: 'hasard', t: 'Chaque course a son propre hasard', retour: 'Oui, chacune a ses lancers… mais 10 000 lancers, c\'est assez pour que le 7 passe devant partout.' },
          ],
          reponse: (v, r) => r, voile: [[app.sim.racine, 'proba-voile-exact']],
          reveler: async (v, { restaure }) => {
            if (restaure) return undefined;
            await app.sim.lancer(10000);
            const t = app.sim.etat().enTete;
            return t.every((x) => x.join() === t[0].join()) ? 'meme' : 'differentes';
          },
        });
      },
      sortie(app) { app.sim.mettreCourses(1); },
      actions: { dix(app) { app.sim.mettreCourses(4); app.sim.lancer(10); } },
      quand: {
        lancer(i, livre) {
          const accord = i.enTete.every((t) => t.join() === i.enTete[0].join());
          livre.dire(`En tête des 4 courses : ${i.enTete.map((t) => t.join(' et ')).join(' · ')}. ${accord ? 'Elles sont d\'accord !' : 'Elles ne sont pas d\'accord.'}`, accord ? 'bon' : 'attention');
        },
      },
    },
    {
      chapitre: 'Mélanger les dés',
      titre: 'Un D4 et un D6',
      texte: `
        <p>Les dés n'ont pas tous 6 faces. Un <b>D4</b> a 4 faces (1 à 4), un <b>D20</b> en a 20. Le « D » veut dire « dé », le nombre dit combien de faces.</p>
        <p>Lançons un <b>D4 rouge</b> et un <b>D6 bleu</b> : 4 × 6 = <b>${R46.total} cases</b>. La grille est là, à droite : chaque case a la même chance.</p>
        <div data-hypothese="d4d6"></div>
        <div data-quand="hypothese-d4d6" class="cache">
        <button class="montre" data-action="d4d6" data-apres="d4d6">Montre-moi D4 + D6</button>
        <p>Surprise : le sommet n'est plus une pointe, c'est un <b>plateau</b>. Les sommes 5, 6 et 7 ont chacune 4 cases : ${c(R46, 5)}.</p>
        <p>Pourquoi ? Pour 5, 6 ou 7, quelle que soit la face du D4, il existe toujours une face du D6 qui complète. Regarde les diagonales de la grille.</p>
        <p>Essaie d'autres mélanges avec les boutons en haut : D6 + D20, D4 + D4, D12 + D12…</p></div>`,
      entree(app, livre) {
        app.choisirDes(4, 6);
        hypotheseDes(livre, app, {
          id: 'd4d6', question: 'D4 + D6 : combien de sommes différentes sont <b>à égalité en tête</b> (les plus fréquentes) ?',
          rappel: ['Avec deux D6, une seule somme est en tête : le 7 (le toit pointu).', 'Dans la grille, une diagonale = une somme.'],
          nombre: { min: 1, max: 6, pas: 1, depart: 1 }, tolerance: 0,
          pourquoi: [
            { v: 'diagonales', t: 'Je compte les cases de chaque diagonale', juste: true },
            { v: 'pointe', t: 'Comme pour deux D6, une seule somme au sommet', retour: 'Avec deux dés pareils, oui. Mais ici le D4 est plus petit : plusieurs diagonales ont la même longueur.' },
          ],
          reponse: 3, voile: [app.info, [app.sim.racine, 'proba-voile-exact']],
          reveler: () => { app.choisirDes(4, 6); app.choisir(6); },
          expliquer: () => `Les sommes 5, 6 et 7 ont chacune 4 cases sur ${R46.total}.`,
        });
      },
      actions: { d4d6(app) { app.choisirDes(4, 6); app.choisir(6); } },
      quand: {
        des({ a, b }, livre, app) {
          const top = app.res.plusFrequentes();
          livre.dire(`${nomDe(a)} + ${nomDe(b)} : ${app.res.total} cases. Sommes les plus fréquentes : <b>${top.join(', ')}</b>, chacune ${texteChance(app.res.chance(top[0]))}.`);
        },
      },
    },
    {
      titre: 'Deux dés pareils : un toit pointu',
      texte: `
        <p>Avec <b>deux dés pareils</b> (D6 + D6, D8 + D8, D20 + D20…), le graphique a toujours la forme d'un <b>toit pointu</b> : une seule somme au sommet, celle du milieu.</p>
        <button class="montre" data-action="d8d8">Montre-moi D8 + D8</button>
        <button class="montre" data-action="d20d20">Montre-moi D20 + D20</button>
        <p>Avec deux <b>dés différents</b>, le sommet devient un <b>plateau</b> : il est aussi large que la différence entre les deux dés, plus un (D4 + D6 : 6 − 4 + 1 = 3 sommes).</p>
        <div data-hypothese="d6d12"></div>
        <p data-quand="des" class="cache">Maintenant : <span class="sommet-des"></span></p>`,
      entree(app, livre) {
        app.choisirDes(8, 8);
        hypotheseDes(livre, app, {
          id: 'd6d12', question: 'Avec un <b>D6 et un D12</b>, combien de sommes seront à égalité au sommet ?',
          rappel: ['Le plateau est aussi large que la différence entre les deux dés, plus un.'],
          nombre: { min: 1, max: 12, pas: 1, depart: 1 }, tolerance: 0,
          pourquoi: [
            { v: 'regle', t: 'J\'applique la règle : 12 − 6 + 1', juste: true },
            { v: 'pointe', t: 'Une seule, comme avec deux dés pareils', retour: 'Les dés ne sont pas pareils ici : le sommet devient un plateau.' },
          ],
          reponse: 7, voile: [app.info, [app.sim.racine, 'proba-voile-exact']],
          reveler: () => { app.choisirDes(6, 12); },
          expliquer: () => 'D6 + D12 : les sommes 7 à 13 ont chacune 6 cases sur 72. Regarde le plateau dans l\'appli.',
        });
      },
      actions: {
        d8d8(app) { app.choisirDes(8, 8); app.choisir(9); },
        d20d20(app) { app.choisirDes(20, 20); app.choisir(21); },
      },
      quand: {
        des(_, livre, app) {
          const z = livre.zoneTexte.querySelector('.sommet-des');
          if (z) z.innerHTML = `${nomDe(app.a)} + ${nomDe(app.b)}, sommet : <b>${app.res.plusFrequentes().join(', ')}</b>.`;
        },
      },
    },
    {
      chapitre: 'À retenir',
      titre: 'Ce qu\'on a appris',
      texte: `
        <div class="encadre retiens">
          <ul>
            <li>Pour trouver une chance, on fait la <b>liste de tous les cas</b> (la grille), puis on compte : cases qui marchent ÷ toutes les cases.</li>
            <li>Avec deux D6, le <b>7</b> est la somme la plus fréquente : ${c(R66, 7)}. Le 2 et le 12 sont les plus rares : ${c(R66, 2)}.</li>
            <li><b>Un lancer</b> est imprévisible. <b>Beaucoup de lancers</b> dessinent presque exactement la forme calculée.</li>
            <li>Deux dés pareils : toit pointu. Deux dés différents : un plateau au sommet.</li>
          </ul>
        </div>
        <p>Dans le livre suivant, on se demande : quelle est la chance de faire <b>au moins</b> un certain nombre ?</p>
        <p>🔥 Pour aller plus loin : <a href="livre.html?l=energie/entropie">l'entropie</a>. Le 7 a le plus de façons, donc il sort le plus souvent : avec des milliards d\'atomes au lieu de deux dés, c\'est la raison pour laquelle la chaleur va toujours du chaud vers le froid.</p>`,
      entree(app) { app.choisirDes(6, 6); },
    },
  ]),
};
