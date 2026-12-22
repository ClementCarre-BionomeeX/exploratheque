// SPDX-License-Identifier: LGPL-3.0-or-later
// Gros livre « Ma souris a un processeur » (étape A du processeur labyrinthe) : l'atelier « Programmer mon
// processeur » en mode souris (logique/atelier-processeur.js, option souris) : les blocs de la souris (mêmes mots que
// l'atelier à blocs des labyrinthes) deviennent des octets, le labyrinthe 5 × 5 est à côté de la mémoire, et le
// programme tourne sur le processeur labyrinthe de l'enfant (sinon celui de l'usine). Quatre défis jugés (couloir,
// virage, la main droite sur le mur sur 32 labyrinthes parfaits, compter ses pas) et un mode libre.
import { creerAtelierProcesseur, EXEMPLE_SOURIS } from '../logique/atelier-processeur.js';
import { DEFIS_SOURIS } from '../logique/emulateur.js';
import { LIENS, modele } from '../logique/outils.js';

const LAB = (id, titre) => `<a href="livre.html?l=labyrinthes/${id}">« ${titre} »</a>`;

const defi = (id, texte, bravo) => ({
  chapitre: 'Défis', titre: `Défi : ${DEFIS_SOURIS[id].titre.toLowerCase()}`,
  texte: `${texte}
<p>Touche <b>✅ Vérifier</b> : le juge fait tourner ton programme dans plusieurs labyrinthes (le menu au-dessus du labyrinthe les montre tous). Règle de tous les défis : la souris arrive sur le fromage, le programme s'arrête, et elle ne se cogne <b>jamais</b>. Bloqué ? <b>💡 Un indice</b>.</p>
<p data-quand="reussi" class="cache">🎉 ${bravo}</p>`,
  entree(app) { app.choisir(id); },
});

export default {
  titre: 'Ma souris a un processeur',
  sousTitre: 'les algorithmes du labyrinthe, sur TON processeur',
  appliLarge: true,
  // Sur téléphone (commun/telephone.js) : un panneau à la fois ; la réserve est dans le tiroir « ➕ Blocs »
  telephonePanneaux: [
    { nom: '🧩 Programme', el: '.ap-titre, .ap-gauche > .ap-blocs, .ap-verdict, .ap-indices', remplir: '.ap-blocs' },
    { nom: '🐭 Labyrinthe', el: '.ap-col-lab' },
    { nom: '💾 Mémoire', el: '.ap-memoire' },
    { nom: '⚙️ Processeur', el: '.ap-vue, .ap-gauche > .ap-lien' },
    { nom: '📺 Sorties', el: '.ap-sous-titre, .ap-proc, .atelier-proc > div:has(> .sorties-cpu)' },
  ],
  // 💾 Mes projets (commun/projets.js) : un projet = le programme de chaque défi et du mode libre
  projets: { atelier: 'robots-souris-processeur', titre: '🐭 Ma souris a un processeur', icone: '🐭', cles: /^prog-.+$/ },
  async monter(zone, livre) { return creerAtelierProcesseur(zone, livre, { souris: true }); },
  pages: [
    {
      chapitre: 'La souris', titre: 'La souris et ses octets',
      texte: `<p>Dans ${LAB('atelier-blocs', 'l\'atelier à blocs')} des labyrinthes, une souris obéit à des blocs. Ici, c'est pareil… mais chaque bloc devient <b>un octet</b> de la mémoire de TON processeur, qui pilote le périphérique labyrinthe (${LIENS.livre('souris-processeur', 'Le processeur labyrinthe')}).</p>
<ul><li><b>🐭 avancer d'une case</b> = AVANCER (1000 0000) ; <b>↺ / ↻ tourner</b> = TOURNER À GAUCHE / À DROITE ;</li>
<li><b>👀 regarder à droite → ACC</b> = REGARDER 1 : ACC vaut 1 s'il y a un mur, 0 s'il y a un passage ;</li>
<li><b>🧀 suis-je sur le fromage ? → ACC</b> = REGARDER 3 : 0 = oui.</li></ul>
<p>Pas de bloc « si » ici : un « si » se fait comme dans la machine, avec <b>❓ si zéro, aller à</b> juste après la question.</p>
<button class="montre" data-action="montrer">Montre-moi</button>
<p data-quand="arret" class="cache">⏹️ Fini ! Regarde le petit écran : ce que la souris a vu devant elle après le virage, puis la réponse du fromage.</p>`,
      entree(app) { app.choisir('exemple'); },
      actions: {
        montrer(app, livre) {
          if (livre.projets) livre.projets.exemple('La souris et ses octets');
          app.charger(EXEMPLE_SOURIS);
          app.lier(4, true);
          livre.dire('Le bloc <b>👀 regarder devant</b> est dans la case 4 : 1011 0000 = REGARDER 0. Touche ⏯ Jouer, en bas, et regarde la souris.', '');
        },
      },
    },
    defi('couloir', `<p>La souris est au début d'un couloir tout droit. Le fromage est au bout… mais le couloir n'a jamais la même longueur ! Il faut une <b>boucle</b> qui s'arrête au bon moment.</p>`,
      'Ta souris sort de tous les couloirs, et ton processeur sait quand s\'arrêter.'),
    defi('virage', `<p>Cette fois, le couloir tourne à droite (quelque part, ou pas du tout). Ta souris doit <b>regarder devant elle</b> avant d'avancer.</p>`,
      'Regarder avant d\'avancer : ta souris a des yeux, et ton programme s\'en sert !'),
    defi('main-droite', `<p>Le grand défi : sortir de <b>n'importe quel</b> labyrinthe parfait 5 × 5, avec la règle de ${LAB('main-sur-le-mur', 'La main sur le mur')} (main droite). Le juge essaie ${DEFIS_SOURIS['main-droite'].plans().length} labyrinthes fabriqués par toutes les méthodes du rayon (le fil d'Ariane, la tache qui pousse, Wilson…).</p>
<p>C'est <b>le même algorithme</b> que dans ${LAB('atelier-blocs', 'l\'atelier à blocs')} des labyrinthes, mais sur <b>TON processeur</b> : chaque « si » devient une question et un saut, chaque tour de boucle un « aller à ».</p>
${modele('Pourquoi ça marche toujours dans un labyrinthe parfait ? Tous ses murs se tiennent : en gardant la main sur le mur, on longe tout le bord d\'un seul grand mur, et la sortie est forcément sur ce chemin (le livre « La main sur le mur » le montre).')}`,
    'Ta souris sort de tous les labyrinthes parfaits, avec un programme de 12 octets. Les robots-souris des concours « Micromouse » ont, eux aussi, des capteurs de murs à gauche, devant et à droite.'),
    defi('compter', `<p>Couloir droit ou virage : amène la souris au fromage, et <b>affiche le nombre de pas</b> qu'elle a faits (sur l'afficheur 7 segments).</p>
<p>Attention, c'est serré : il te faudra presque toute la mémoire. Et avec la main droite à la place du virage ? Ça ne tient plus dans 16 cases (le livre ${LIENS.livre('souris-processeur', 'Le processeur labyrinthe')} explique pourquoi).</p>`,
    'Ta souris compte ses pas : 15 cases sur 16, presque toute la mémoire !'),
    {
      chapitre: 'Mode libre', titre: 'Ta souris à toi',
      texte: `<p>Plus de juge : 16 cases, 12 instructions, et le labyrinthe de ton choix (le menu au-dessus du labyrinthe, ou 🎲 pour un autre labyrinthe parfait). Quelques idées :</p>
<ul><li>la main <b>gauche</b> sur le mur : arrive-t-elle au fromage par le même chemin ?</li><li>faire un tour complet sur place et afficher ce que la souris voit dans chaque direction ;</li><li>dans la spirale, compter les virages au lieu des pas.</li></ul>
<p>Le compteur de pas, de virages et de bosses 💥 est sous le labyrinthe.</p>`,
      entree(app) { app.choisir('libre'); },
    },
  ],
};
