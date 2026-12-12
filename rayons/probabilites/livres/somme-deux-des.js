// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre : la somme de deux dés (grille de tous les cas + simulation)
import { el } from '../../../commun/outils.js';
import { calculer, nomDe, nbFaces } from '../moteur/des.js';
import { creerSimulation } from '../moteur/simulation.js';
import { creerGrille } from '../moteur/grille.js';
import { choixDe, texteChance, motChance } from '../moteur/ui.js';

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
      pari: 'Ton pari : quelle somme sortira le plus souvent ?',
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
    return app;
  },

  actions: {
    lancer1(app) { app.sim.lancer(1); },
    lancer10000(app) { app.sim.lancer(10000); },
    zero(app) { app.sim.remettre(); },
    lancer10(app) { app.sim.lancer(10); },
    lancer1000(app) { app.sim.lancer(1000); },
  },

  pages: [
    {
      chapitre: 'Comprendre',
      titre: 'Deux dés, une somme',
      texte: `
        <p>On lance <b>deux dés à 6 faces</b> (un rouge et un bleu) et on <b>additionne</b> les deux nombres.</p>
        <p>La plus petite somme possible est <b>2</b> (1 + 1). La plus grande est <b>12</b> (6 + 6). Entre les deux, toutes les sommes sont possibles.</p>
        <p>Mais est-ce que toutes les sommes sortent <b>aussi souvent</b> ? Avant de chercher, fais un pari !</p>
        <p>Dans l'appli, en bas à droite, il y a un <b>graphique</b> avec <b>une colonne pour chaque somme possible</b> : 2, 3, 4… jusqu'à 12 (le numéro est écrit sous la colonne). Page suivante, on apprend à le lire.</p>
        <div class="encadre">🎯 <b>Touche une colonne</b> du graphique : c'est ton pari pour « la somme qui sortira le plus souvent ».</div>
        <p data-quand="pari" class="cache">C'est noté ! Lance une fois les dés pour voir.</p>
        <button class="montre" data-action="lancer1">Lancer une fois</button>`,
      entree(app) { app.choisirDes(6, 6); app.sim.mettreCourses(1); },
      quand: {
        lancer(i, livre) {
          if (i.lancers === 1) livre.dire(`Les dés font <b>${i.dernier.valeurs.join(' + ')} = ${i.dernier.valeur}</b>. Un seul lancer ne dit pas grand-chose… Passe à la page suivante pour comprendre.`);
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
        <p>Compte les cases où la somme vaut 7 :</p>
        <button class="montre" data-action="voir7">Montre-moi le 7</button>
        <button class="montre" data-action="voir2">Montre-moi le 2</button>
        <button class="montre" data-action="voir12">Montre-moi le 12</button>
        <p>Il y a <b>6</b> cases pour le 7, mais <b>une seule</b> pour le 2 et une seule pour le 12. Le 7 a donc 6 fois plus de façons de sortir !</p>`,
      entree(app) { app.choisirDes(6, 6); },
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
        <ol><li>Lance <b>×10</b> : c'est encore très loin.</li><li>Puis <b>×100</b> : ça se rapproche.</li><li>Puis <b>×10 000</b> : les barres remplissent presque exactement les contours.</li></ol>
        <button class="montre" data-action="lancer10000">Lancer 10 000 fois</button>
        <p>L'indicateur « écart » le dit en mots : <i>très loin</i>, <i>loin</i>, <i>proche</i>, <i>presque collé</i>.</p>
        <div data-quand="beaucoup" class="cache encadre retiens">Un seul lancer est imprévisible. Mais <b>beaucoup</b> de lancers donnent presque toujours la même forme : celle que la grille avait prévue !</div>`,
      entree(app) { app.choisirDes(6, 6); app.sim.mettreCourses(1); app.choisir(null); },
      quand: {
        lancer(i, livre) {
          livre.dire(`${i.lancers.toLocaleString('fr-FR')} lancers : écart <b>${i.ecarts[0].mot}</b>.`, i.ecarts[0].classe === 'colle' ? 'bon' : '');
          if (i.lancers >= 1000) livre.signaler('beaucoup');
        },
      },
    },
    {
      titre: 'Quatre courses en même temps',
      texte: `
        <p>Et si on recommençait plusieurs fois ? Ici, l'ordinateur lance <b>quatre séries</b> de dés en même temps : la course bleue, la rose, la verte et la violette. Chaque course a ses propres lancers.</p>
        <p>Avant de lancer, devine : après 10 lancers, les quatre courses vont-elles se ressembler ? Et après 10 000 ?</p>
        <button class="montre" data-action="dix">Lancer 10 fois chaque course</button>
        <button class="montre" data-action="lancer10000">Lancer 10 000 fois chaque course</button>
        <p data-quand="beaucoup" class="cache">Avec 10 000 lancers, les quatre courses ont <b>presque la même forme</b>, même si chacune a eu des lancers différents. C'est ça qui est prévisible : pas un lancer, mais l'ensemble.</p>`,
      entree(app) { app.choisirDes(6, 6); app.sim.mettreCourses(4); app.choisir(null); },
      sortie(app) { app.sim.mettreCourses(1); },
      actions: { dix(app) { app.sim.lancer(10); } },
      quand: {
        lancer(i, livre) {
          const accord = i.enTete.every((t) => t.join() === i.enTete[0].join());
          livre.dire(`En tête des 4 courses : ${i.enTete.map((t) => t.join(' et ')).join(' · ')}. ${accord ? 'Elles sont d\'accord !' : 'Elles ne sont pas d\'accord.'}`, accord ? 'bon' : 'attention');
          if (i.lancers >= 1000) livre.signaler('beaucoup');
        },
      },
    },
    {
      chapitre: 'Mélanger les dés',
      titre: 'Un D4 et un D6',
      texte: `
        <p>Les dés n'ont pas tous 6 faces. Un <b>D4</b> a 4 faces (1 à 4), un <b>D20</b> en a 20. Le « D » veut dire « dé », le nombre dit combien de faces.</p>
        <p>Lançons un <b>D4 rouge</b> et un <b>D6 bleu</b> : 4 × 6 = <b>${R46.total} cases</b>.</p>
        <button class="montre" data-action="d4d6">Montre-moi D4 + D6</button>
        <p>Surprise : le sommet n'est plus une pointe, c'est un <b>plateau</b>. Les sommes 5, 6 et 7 ont chacune 4 cases : ${c(R46, 5)}.</p>
        <p>Pourquoi ? Pour 5, 6 ou 7, quelle que soit la face du D4, il existe toujours une face du D6 qui complète. Regarde les diagonales de la grille.</p>
        <p>Essaie d'autres mélanges avec les boutons en haut : D6 + D20, D4 + D4, D12 + D12…</p>`,
      entree(app) { app.choisirDes(4, 6); },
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
      texte: (livre, app) => `
        <p>Avec <b>deux dés pareils</b> (D6 + D6, D8 + D8, D20 + D20…), le graphique a toujours la forme d'un <b>toit pointu</b> : une seule somme au sommet, celle du milieu.</p>
        <button class="montre" data-action="d8d8">Montre-moi D8 + D8</button>
        <button class="montre" data-action="d20d20">Montre-moi D20 + D20</button>
        <p>Avec deux <b>dés différents</b>, le sommet devient un <b>plateau</b> : il est aussi large que la différence entre les deux dés, plus un.</p>
        <div class="encadre defi">Avec un D6 et un D12, combien de sommes sont à égalité au sommet ? Vérifie dans l'appli.</div>
        <p data-quand="des" class="cache">Maintenant : ${nomDe(app.a)} + ${nomDe(app.b)}, sommet : <b>${app.res.plusFrequentes().join(', ')}</b>.</p>`,
      entree(app) { app.choisirDes(8, 8); },
      actions: {
        d8d8(app) { app.choisirDes(8, 8); app.choisir(9); },
        d20d20(app) { app.choisirDes(20, 20); app.choisir(21); },
      },
      quand: {
        des(_, livre, app) {
          livre.majTexte();
          if (nbFaces(app.a) + nbFaces(app.b) === 18 && Math.min(app.a, app.b) === 6) livre.dire(`Bravo : D6 + D12 a <b>${app.res.plusFrequentes().length}</b> sommes au sommet (${app.res.plusFrequentes().join(', ')}).`, 'bon');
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
        <p>Dans le livre suivant, on se demande : quelle est la chance de faire <b>au moins</b> un certain nombre ?</p>`,
      entree(app) { app.choisirDes(6, 6); },
    },
  ],
};
