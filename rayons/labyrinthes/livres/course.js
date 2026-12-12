// SPDX-License-Identifier: LGPL-3.0-or-later
// Sortir du labyrinthe, livre 7 : la course des chercheurs (tous côte à côte, statistiques, selon la fabrication).
import { vignette } from '../../../commun/vignette.js';
import { VIGNETTES } from '../vignettes.js';
import { creerCourse } from '../chemins/course.js';
import { lien } from '../chemins/vue.js';

export default {
  titre: 'La course des chercheurs',
  sousTitre: 'qui trouve le fromage en regardant le moins de cases ?',
  monter(zone, livre) {
    const course = creerCourse({ livre });
    zone.append(course.el);
    return { course };
  },
  pages: [
    {
      chapitre: 'La course', titre: 'Sur la ligne de départ',
      texte: `<p>Neuf chercheurs, le <b>même</b> labyrinthe, chacun sa méthode. Appuie sur <b>▶ Départ !</b></p>
        <ul>
          <li>🐭 les souris, à l'aveugle : ✋ ${lien('main-sur-le-mur', 'main sur le mur')}, 🧭 Pledge, ✏️ ${lien('tremaux', 'Trémaux')}, 🧵 ${lien('profondeur-largeur', 'en profondeur')} ;</li>
          <li>🗺️ avec la carte : 🧱 ${lien('culs-de-sac', 'culs-de-sac')}, 🌊 ${lien('profondeur-largeur', 'l\'onde')} et les deux ondes, ⭐ ${lien('a-etoile', 'A*')}, 🏃 le glouton.</li>
        </ul>
        <p>Sous chaque labyrinthe : les <b>cases regardées</b> (et les <b>pas</b> pour les souris, allers-retours compris). Le gagnant est celui qui regarde le moins de cases.</p>
        <p>Change la <b>taille</b> et la <b>sorte</b> de labyrinthe : le gagnant change !</p>`,
      entree(app) { app.course.montrerPartie('course'); app.course.regler({ aveugle: false }); },
      sortie(app) { app.course.arreter(); },
    },
    {
      chapitre: 'La course', titre: 'À l\'aveugle',
      texte: `<p>Avec <b>🐭 À l'aveugle</b>, personne n'a de carte. Chacun ne voit que les cases où il est déjà passé.</p>
        <ul>
          <li>Les souris courent quand même : elles n'ont besoin que de leurs murs (et d'un fil, d'une craie, ou d'un compteur).</li>
          <li>Les autres restent sur la ligne : boucher les culs-de-sac, l'onde, A*… il leur faut <b>voir tout le labyrinthe</b> d'en haut.</li>
        </ul>
        <p>Appuie sur <b>▶ Départ !</b> et regarde le brouillard se dissiper derrière chaque souris.</p>
        ${vignette(VIGNETTES.souris)}<div class="encadre">Une vraie souris dans un vrai labyrinthe, un robot aspirateur, un explorateur dans une grotte : ce sont des chercheurs à l'aveugle. Un GPS, lui, a la carte.</div>`,
      entree(app) { app.course.montrerPartie('course'); app.course.regler({ aveugle: true }); },
      sortie(app) { app.course.arreter(); app.course.regler({ aveugle: false }); },
    },
    {
      chapitre: 'Lancer 200 fois', titre: 'Lancer 200 fois',
      texte: `<p>Une course, c'est un peu de la chance : un labyrinthe peut aider une méthode plutôt qu'une autre.</p>
        <p>Pour savoir qui est vraiment le meilleur, on fait courir tout le monde sur <b>200 labyrinthes</b>, et on fait la <b>moyenne</b> des cases regardées.</p>
        <p>Appuie sur <b>🎲 Lancer 200 fois</b>. La sorte et la taille sont celles choisies dans la course (page d'avant).</p>
        <button class="montre" data-action="stats">Montre-moi : lance 200 fois</button>
        <p><b>Comment lire le résultat</b> :</p>
        <ul>
          <li>une ligne par chercheur ;</li>
          <li>la barre : combien de cases il a regardées en moyenne. La barre <b>entière</b>, jusqu'au bout, ce serait <b>toutes</b> les cases du labyrinthe (la règle dessous compte les cases). Plus c'est court, mieux c'est ;</li>
          <li>le nombre en gras : cette moyenne (elle peut avoir une virgule : on a partagé le total des 200 courses en 200) ;</li>
          <li>dessous, en petit : combien de fois sur 200 il a trouvé <b>le plus court</b> chemin ;</li>
          <li>touche une ligne : une phrase la lit pour toi.</li>
        </ul>
        <div class="encadre defi">Essaie avec un labyrinthe <b>tressé</b> : qui trouve toujours le plus court ? Et le glouton ?</div>`,
      entree(app) { app.course.montrerPartie('stats'); },
      actions: { stats(app) { app.course.lancerStats(); } },
    },
    {
      chapitre: 'Selon la fabrication', titre: 'Selon la fabrication',
      texte: `<p>Les labyrinthes ne se ressemblent pas : chaque méthode de fabrication a son <b>caractère</b>. Ça change tout pour les chercheurs !</p>
        <ul>
          <li>${lien('arbre-binaire', 'L\'arbre binaire')} fait deux longs couloirs tout droits, sur le bord du haut et le bord de droite. Le chemin de 🏠 à 🧀 est toujours <b>tout droit</b> le long de ces bords ! Ceux qui foncent le trouvent tout de suite. La main droite, elle, commence par descendre et fouille tout.</li>
          <li>${lien('backtracker', 'Le fil d\'Ariane')} fait des couloirs longs et tortueux, avec peu de culs-de-sac : le chemin est <b>très long</b>, et tout le monde doit regarder beaucoup de cases.</li>
          <li>${lien('prim', 'La tache qui pousse')} et ${lien('kruskal', 'les familles')} font plein de petits culs-de-sac et des chemins plus directs.</li>
        </ul>
        <p>Appuie sur <b>🏭 Comparer les fabrications</b> : pour chaque fabrication, 40 labyrinthes.</p>
        <p><b>Comment lire le tableau</b> : une <b>ligne</b> par fabrication, une <b>colonne</b> par chercheur (son icône en haut). Dans chaque case, le nombre moyen de cases regardées sur 100 : petit = bon. La case verte est le meilleur de la ligne.</p>
        <button class="montre" data-action="fab">Montre-moi le tableau</button>`,
      entree(app) { app.course.montrerPartie('fabriques'); },
      actions: { fab(app) { app.course.lancerFabriques(); } },
    },
    {
      chapitre: 'Alors, qui gagne ?', titre: 'Alors, qui gagne ?',
      texte: `<p>Ça dépend ! Voici ce qu'on a appris :</p>
        <ul>
          <li><b>Labyrinthe parfait</b> : un seul chemin, tout le monde trouve le même. ⭐ A* regarde moins de cases que 🌊 l'onde, à chaque fois en moyenne. 🏃 Le glouton est souvent encore plus rapide.</li>
          <li><b>Avec des boucles</b> : 🌊 l'onde, les deux ondes et ⭐ A* trouvent toujours <b>le plus court</b>. Le glouton et les souris, pas toujours.</li>
          <li><b>À l'aveugle</b> : seules les souris peuvent courir. ✏️ Trémaux marche partout ; ✋ la main sur le mur seulement sans îlot ; 🧭 le Pledge sort toujours si la sortie est au bord.</li>
          <li>Dans un labyrinthe parfait, ✏️ Trémaux (qui préfère aller à droite) fait <b>exactement</b> les mêmes pas que ✋ la main droite : sans boucle, ses règles 2 et 3 ne servent qu'à revenir des culs-de-sac.</li>
          <li><b>La fabrication compte</b> : sur l'arbre binaire, foncer gagne ; sur le fil d'Ariane, tout le monde peine.</li>
        </ul>
        <div class="encadre retiens">Il n'y a pas de méthode toujours meilleure. La bonne question : est-ce que j'ai la <b>carte</b> ? Est-ce qu'il y a des <b>boucles</b> ? Est-ce que je veux <b>le plus court</b> chemin, ou juste <b>sortir</b> ?</div>
        <p>Refais une course pour vérifier !</p>`,
      entree(app) { app.course.montrerPartie('course'); },
      sortie(app) { app.course.arreter(); },
    },
  ],
};
