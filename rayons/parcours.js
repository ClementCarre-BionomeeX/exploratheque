// SPDX-License-Identifier: LGPL-3.0-or-later
// Les parcours (« sagas ») : un livre-but (la racine, tout en haut de l'arbre) et tout ce qu'il faut lire avant,
// calculé à partir des prérequis (rayons/parcours/prerequis.js). Ici, on ne liste QUE le but : l'arbre se calcule.
// Un parcours n'existe que s'il y a une vraie progression (au moins 4 livres). Ordre = ordre d'affichage.
export const parcours = [
  {
    id: 'atome-processeur', icone: '🖥️', couleur: '#26295a',
    titre: 'De l\'atome au processeur',
    pitch: 'Des atomes à l\'électricité, des semi-conducteurs aux portes logiques, de la mémoire au calcul… jusqu\'au processeur que tu programmes pour guider une souris dans un labyrinthe.',
    but: 'robots/souris-processeur',
  },
  {
    id: 'grand-chantier', icone: '🏗️', couleur: '#2f5e44',
    titre: 'Le grand chantier : le processeur qui fabrique des labyrinthes',
    pitch: 'Les deux grands chemins se rejoignent : ton processeur, fabriqué depuis l\'atome, fait tourner les méthodes des labyrinthes.',
    but: 'robots/processeur-generateur',
  },
  {
    id: 'robot', icone: '🤖', couleur: '#1f5045',
    titre: 'Construire un robot',
    pitch: 'L\'électricité, un moteur, des capteurs, puis la boucle « sentir, décider, agir » : jusqu\'au robot que tu programmes avec des blocs.',
    but: 'robots/atelier-robot',
  },
  {
    id: 'labyrinthes-fabriquer', icone: '🧩', couleur: '#24483a',
    titre: 'Fabriquer des labyrinthes',
    pitch: 'Le secret des labyrinthes parfaits, les méthodes une par une, puis toutes en blocs dans l\'atelier.',
    but: 'labyrinthes/atelier-blocs',
  },
  {
    id: 'labyrinthes-sortir', icone: '🏁', couleur: '#3f4f7a',
    titre: 'Sortir du labyrinthe',
    pitch: 'De la main sur le mur à A*, les chercheurs de chemin… et la grande course pour les départager.',
    but: 'labyrinthes/course',
  },
  {
    id: 'reseaux', icone: '🏘️', couleur: '#6e4a22',
    titre: 'Des labyrinthes aux réseaux',
    pitch: 'Le secret des labyrinthes sert aussi à relier des villes : le moins de fil, les pannes, le plus court chemin, le grand tour.',
    but: 'villes/atelier',
  },
  {
    id: 'hasard-cartes', icone: '🃏', couleur: '#4f2f80',
    titre: 'Compter les chances',
    pitch: 'Avec un jeu de 52 cartes : compter, combiner, enchaîner les tirages… jusqu\'à déjouer les pièges du hasard.',
    but: 'cartes/pieges',
  },
  {
    id: 'des', icone: '🎲', couleur: '#8f2f2a',
    titre: 'Le hasard des dés',
    pitch: 'La somme de deux dés, l\'avantage, les dés classiques… puis tes propres règles en blocs.',
    but: 'probabilites/atelier-blocs',
  },
  {
    id: 'science', icone: '⚖️', couleur: '#4f6f5f',
    titre: 'Faire de la science',
    pitch: 'Deviner la règle d\'une machine mystère, faire une expérience honnête, mesurer, modéliser… et se demander si c\'est vrai ou seulement utile.',
    but: 'science/vrai-ou-utile',
  },
  {
    id: 'abysses', icone: '🌊', couleur: '#0f3a5f',
    titre: 'Plonger dans les abysses',
    pitch: 'On descend dans le noir, on découvre les lumières et la neige marine, puis on invente son propre animal des abysses.',
    but: 'vivant/fabrique-abysses',
  },
  {
    id: 'champignons', icone: '🍄', couleur: '#5a3a3a',
    titre: 'Le monde des champignons',
    pitch: 'D\'abord la sécurité, puis le réseau caché sous la forêt, les recycleurs… et pourquoi un champignon n\'est ni une plante ni un animal.',
    but: 'vivant/ni-plante-ni-animal',
  },
  {
    id: 'personnage', icone: '🧑‍🎨', couleur: '#214f59',
    titre: 'Créer un personnage',
    pitch: 'Du croquis à la fiche, ce qu\'il veut et son défaut, le montrer plutôt que le dire, ses amis et son rival.',
    but: 'creer/perso-fabrique',
  },
  {
    id: 'ecrire', icone: '📓', couleur: '#253b19',
    titre: 'Écrire une histoire',
    pitch: 'Le héros, le problème, le chemin de l\'histoire, puis les méthodes des écrivains, à mélanger dans ton carnet.',
    but: 'creer/methode-melanger',
  },
  {
    id: 'bd', icone: '🎨', couleur: '#6a2f4f',
    titre: 'Faire sa BD',
    pitch: 'Lire une BD, le chemin d\'une histoire, montrer les émotions, découper en cases… puis dessiner la tienne dans l\'atelier.',
    but: 'creer/atelier-bd',
  },
  {
    id: 'licence', icone: '🏷️', couleur: '#21446a',
    titre: 'Ce que je crée m\'appartient',
    pitch: 'Le droit d\'auteur, ce qu\'on peut faire ou pas, les licences… et choisir celle de ton œuvre.',
    but: 'creer/ma-licence',
  },
  {
    id: 'energie', icone: '⚡', couleur: '#9a4515',
    titre: 'Comprendre l\'énergie',
    pitch: 'Ce qui fait bouger, chauffer et briller : les formes, rien ne se perd, le joule, le watt, les pertes… jusqu\'à monter tes propres chaînes dans la machine à énergie.',
    but: 'energie/machine',
  },
  {
    id: 'thermodynamique', icone: '🔥', couleur: '#842718',
    titre: 'Les lois de la chaleur',
    pitch: 'Compter les façons de ranger, comme avec les dés : l\'entropie, l\'énergie de bonne qualité, le moteur de Carnot… jusqu\'au zéro absolu.',
    but: 'energie/zero-absolu',
  },
];
