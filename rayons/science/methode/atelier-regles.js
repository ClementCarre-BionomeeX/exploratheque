// SPDX-License-Identifier: LGPL-3.0-or-later
// La bibliothèque de l'atelier des machines mystères : 100 machines rangées par monde et par niveau
// (🌱 facile, 🌿 moyen, 🌶️ dur, 🔥 très dur). Chaque règle est écrite en briques (briques.js) : l'enfant peut donc
// toujours la réécrire avec les menus, et l'appli la compare à la machine sur tous les cas.
//   r      : la règle, en briques abrégées
//   ex     : l'exemple de départ (qui dit OUI), choisi pour être piégeux quand c'est possible
//   autres : 5 idées qui marchent aussi avec l'exemple… mais qui se trompent ailleurs
//   texte  : (rare) une phrase plus jolie que celle des briques
//   vicieuse : une règle « vicieuse mais juste » (un piège, mais rien de caché)
// Vérifié par tests/science-machines-check.mjs.
import { lire, compiler, texteRegle, aidesRegle, MONDES, inventerMachine, ORDRE_MONDES } from './briques.js';

const R = (id, m, niv, r, ex, autres, extra = {}) => ({ id, m, niv, r, ex, autres, ...extra });

export const BIBLIOTHEQUE = [
  // ---------------------------------------------------------------- Nombres
  R('n-monte', 'nombres', 1, 'tout monte', [2, 4, 6], ['tout pas:2', 'chaque pair', 'tout milieuEntre', 'chaque inf:10', 'tout differents']),
  R('n-pairs', 'nombres', 1, 'chaque pair', [4, 8, 12], ['tout pas:4', 'tout monte', 'chaque mult:4', 'tout differents', 'chaque inf:20']),
  R('n-descend', 'nombres', 1, 'tout descend', [9, 5, 1], ['chaque impair', 'e1 egal:9', 'chaque inf:10', 'tout differents', 'tout milieuEntre']),
  R('n-sept', 'nombres', 1, 'un egal:7', [7, 14, 21], ['tout pas:7', 'tout monte', 'e1 egal:7', 'tout differents', 'somme sup:30']),
  R('n-troisieme-pair', 'nombres', 1, 'e3 pair', [3, 5, 8], ['tout monte', 'tout somme3', 'somme pair', 'max egal:#2', 'e1 impair']),
  R('n-petits', 'nombres', 1, 'chaque inf:10', [1, 2, 3], ['tout pas:1', 'tout monte', 'tout differents', 'somme egal:6', 'e1 egal:1']),
  R('n-somme3', 'nombres', 2, 'tout somme3', [2, 3, 5], ['tout monte', 'chaque premier', 'chaque inf:10', 'max egal:#2', 'tout differents']),
  R('n-somme-paire', 'nombres', 2, 'somme pair', [2, 4, 6], ['chaque pair', 'tout monte', 'tout pas:2', 'tout milieuEntre', 'chaque inf:10']),
  R('n-sommet', 'nombres', 2, 'tout maxMilieu', [1, 9, 4], ['un egal:9', 'e1 impair', 'somme sup:12', 'tout differents', 'e2 impair']),
  R('n-mult3', 'nombres', 2, 'chaque mult:3', [3, 6, 9], ['tout pas:3', 'tout monte', 'chaque inf:10', 'somme mult:3', 'tout differents']),
  R('n-differents', 'nombres', 2, 'tout differents', [10, 20, 30], ['tout pas:10', 'chaque finit:0', 'tout monte', 'tout milieuEntre', 'e1 inf:#1']),
  R('n-meme-fin', 'nombres', 2, 'tout memeFin', [3, 13, 23], ['tout pas:10', 'tout monte', 'chaque impair', 'un egal:3', 'e1 inf:10']),
  R('n-un-pair', 'nombres', 2, 'ex1 pair', [3, 4, 5], ['tout pas:1', 'tout monte', 'e2 pair', 'chaque inf:10', 'tout differents']),
  R('n-ecart', 'nombres', 2, 'ecart inf:5', [10, 11, 12], ['tout pas:1', 'tout monte', 'chaque sup:9', 'e1 egal:10', 'tout differents']),
  R('n-un-somme', 'nombres', 3, 'tout unSomme', [2, 3, 5], ['tout somme3', 'tout monte', 'chaque premier', 'chaque inf:10', 'max egal:#2']),
  R('n-un-premier', 'nombres', 3, 'un premier', [2, 4, 6], ['chaque pair', 'tout monte', 'tout pas:2', 'somme pair', 'chaque inf:10'], { vicieuse: true }),
  R('n-deux-pairs', 'nombres', 3, 'ex2 pair', [2, 3, 4], ['tout pas:1', 'tout monte', 'e1 pair', 'chaque inf:10', 'e2 impair']),
  R('n-plus-grand-milieu', 'nombres', 3, 'max egal:#1', [4, 9, 1], ['tout maxMilieu', 'un egal:9', 'e3 inf:#0', 'tout differents', 'e1 pair'],
    { texte: 'Le plus grand des trois est (aussi) au milieu', vicieuse: true }),
  R('n-alterne', 'nombres', 3, 'tout alterne', [1, 2, 3], ['tout pas:1', 'tout monte', 'chaque inf:10', 'tout differents', 'e2 pair']),
  R('n-plus-de-20', 'nombres', 3, 'somme sup:20', [7, 8, 9], ['tout pas:1', 'tout monte', 'chaque sup:5', 'un egal:7', 'chaque inf:10']),
  R('n-produit', 'nombres', 3, 'tout produit3', [2, 2, 4], ['tout somme3', 'tout deuxEgaux', 'chaque pair', 'e3 egal:4', 'chaque inf:10']),
  R('n-impair-bout', 'nombres', 3, 'e1 impair ou e3 impair', [1, 2, 4], ['tout monte', 'e1 egal:1', 'chaque inf:10', 'e1 impair', 'tout differents']),
  R('n-somme-mult3', 'nombres', 4, 'somme mult:3', [1, 2, 3], ['tout pas:1', 'tout monte', 'chaque inf:10', 'un mult:3', 'tout differents']),
  R('n-ecarts', 'nombres', 4, 'tout ecartsGrandissent', [1, 2, 4], ['tout double', 'tout monte', 'chaque inf:10', 'e3 pair', 'tout differents']),
  R('n-pas-monte', 'nombres', 4, 'tout !monte', [3, 2, 1], ['tout descend', 'e1 sup:#1', 'chaque inf:10', 'tout differents', 'e1 egal:3']),
  R('n-monte-sauf-pairs', 'nombres', 4, 'tout monte sauf chaque pair', [1, 2, 3], ['tout monte', 'tout pas:1', 'chaque inf:10', 'un impair', 'tout differents'], { vicieuse: true }),
  R('n-premiers-ou-pairs', 'nombres', 4, 'chaque premier ou chaque pair', [2, 3, 5], ['tout somme3', 'tout monte', 'chaque premier', 'chaque inf:10', 'tout unSomme'], { vicieuse: true }),

  // ---------------------------------------------------------------- Formes et couleurs (tuiles)
  R('t-un-rond', 'tuiles', 1, 'un forme:rond', ['rond-rouge-grand-1', 'rond-bleu-grand-1', 'rond-rouge-grand-1'], ['chaque forme:rond', 'tout boutsPareils', 'un couleur:rouge', 'chaque taille:grand', 'chaque dessins:1']),
  R('t-du-rouge', 'tuiles', 1, 'un couleur:rouge', ['carre-rouge-petit-2', 'carre-rouge-grand-2', 'carre-rouge-petit-2'], ['chaque couleur:rouge', 'tout memeForme3', 'tout boutsPareils', 'chaque dessins:2', 'un taille:petit']),
  R('t-meme-couleur', 'tuiles', 1, 'tout memeCouleur3', ['rond-bleu-petit-1', 'carre-bleu-grand-2', 'triangle-bleu-petit-3'], ['chaque couleur:bleu', 'tout troisFormes', 'tout dessinsMontent', 'e1 taille:petit', 'un forme:carre']),
  R('t-sans-triangle', 'tuiles', 1, 'chaque !forme:triangle', ['rond-jaune-grand-2', 'carre-jaune-grand-2', 'rond-jaune-grand-2'], ['tout memeCouleur3', 'chaque taille:grand', 'tout boutsPareils', 'un forme:rond', 'chaque dessins:2'],
    { texte: 'Aucune tuile ne montre de triangles' }),
  R('t-premiere-grande', 'tuiles', 1, 'e1 taille:grand', ['rond-rouge-grand-1', 'rond-rouge-petit-1', 'rond-rouge-petit-1'], ['chaque forme:rond', 'chaque couleur:rouge', 'ex1 taille:grand', 'chaque dessins:1', 'e3 taille:petit']),
  R('t-trois-dessins', 'tuiles', 1, 'un dessins:3', ['carre-jaune-petit-1', 'carre-jaune-petit-2', 'carre-jaune-petit-3'], ['tout dessinsMontent', 'e3 dessins:3', 'chaque forme:carre', 'total egal:6', 'tout memeCouleur3']),
  R('t-bouts', 'tuiles', 2, 'tout boutsPareils', ['carre-rouge-grand-1', 'rond-bleu-petit-2', 'carre-rouge-grand-1'], ['un forme:rond', 'tout deuxCouleurs', 'tout carresSepares', 'e2 taille:petit', 'e1 memeForme:#2']),
  R('t-deux-couleurs-min', 'tuiles', 2, 'tout !memeCouleur3', ['rond-rouge-petit-1', 'rond-bleu-petit-1', 'rond-rouge-petit-1'], ['chaque forme:rond', 'chaque taille:petit', 'tout boutsPareils', 'un couleur:rouge', 'tout deuxCouleurs'],
    { texte: 'Il y a au moins deux couleurs' }),
  R('t-trois-formes', 'tuiles', 2, 'tout troisFormes', ['rond-rouge-grand-2', 'carre-rouge-grand-2', 'triangle-rouge-grand-2'], ['tout memeCouleur3', 'chaque taille:grand', 'un forme:triangle', 'chaque dessins:2', 'e1 forme:rond']),
  R('t-milieu-petit', 'tuiles', 2, 'e2 taille:petit', ['carre-bleu-grand-1', 'carre-bleu-petit-1', 'carre-bleu-grand-1'], ['tout boutsPareils', 'chaque forme:carre', 'chaque couleur:bleu', 'ex1 taille:petit', 'tout taillesAlternent']),
  R('t-carres-separes', 'tuiles', 2, 'tout carresSepares', ['carre-jaune-grand-1', 'rond-jaune-grand-1', 'carre-jaune-grand-1'], ['tout boutsPareils', 'un forme:rond', 'tout memeCouleur3', 'e2 forme:rond', 'chaque taille:grand']),
  R('t-total-pair', 'tuiles', 2, 'total pair', ['rond-rouge-petit-2', 'rond-rouge-petit-2', 'rond-rouge-petit-2'], ['chaque dessins:2', 'tout memeForme3', 'chaque couleur:rouge', 'total egal:6', 'tout boutsPareils']),
  R('t-deux-grandes', 'tuiles', 3, 'ex2 taille:grand', ['triangle-rouge-grand-1', 'triangle-bleu-grand-1', 'triangle-rouge-petit-1'], ['chaque forme:triangle', 'un couleur:rouge', 'e3 taille:petit', 'tout deuxCouleurs', 'e1 taille:grand']),
  R('t-tailles', 'tuiles', 3, 'tout taillesAlternent', ['rond-rouge-grand-1', 'carre-bleu-petit-2', 'triangle-jaune-grand-3'], ['tout troisFormes', 'tout troisCouleurs', 'tout dessinsMontent', 'e2 taille:petit', 'e1 taille:grand']),
  R('t-plus-rouge', 'tuiles', 3, 'tout plusRouge', ['rond-rouge-petit-1', 'rond-rouge-petit-1', 'carre-jaune-grand-1'], ['un couleur:rouge', 'chaque !couleur:bleu', 'e1 pareille:#1', 'un forme:carre', 'total egal:3']),
  R('t-deux-couleurs', 'tuiles', 3, 'tout deuxCouleurs', ['rond-jaune-grand-1', 'carre-jaune-grand-2', 'triangle-rouge-grand-3'], ['tout troisFormes', 'chaque taille:grand', 'tout dessinsMontent', 'un couleur:jaune', 'chaque !couleur:bleu']),
  R('t-rond-rouge', 'tuiles', 4, 'un forme:rond et un couleur:rouge sauf un forme:triangle', ['rond-bleu-petit-2', 'carre-rouge-grand-1', 'rond-bleu-petit-2'], ['un forme:rond', 'un couleur:rouge', 'tout boutsPareils', 'chaque !forme:triangle', 'e2 forme:carre'], { vicieuse: true }),
  R('t-escalier', 'tuiles', 4, 'tout dessinsMontent ou tout boutsPareils', ['rond-rouge-grand-1', 'rond-rouge-grand-2', 'rond-rouge-grand-3'], ['tout dessinsMontent', 'tout memeForme3', 'chaque taille:grand', 'total egal:6', 'tout memeCouleur3']),
  R('t-cousines', 'tuiles', 4, 'e1 memeCouleur:#2 sauf e1 pareille:#2', ['rond-bleu-petit-1', 'carre-jaune-grand-2', 'carre-bleu-petit-1'], ['un couleur:bleu', 'un forme:carre', 'e1 taille:petit', 'total egal:4', 'e3 dessins:1'], { vicieuse: true }),

  // ---------------------------------------------------------------- Mots
  R('m-a', 'mots', 1, 'mot contient:a', 'chat', ['nbL egal:4', 'l1 lettre:c', 'lder lettre:t', 'mot contient:h', 'nbV egal:1']),
  R('m-voyelle-debut', 'mots', 1, 'l1 voyelle', 'arbre', ['l1 lettre:a', 'nbL egal:5', 'lder lettre:e', 'mot contient:r', 'mot revient']),
  R('m-finit-e', 'mots', 1, 'lder lettre:e', 'lune', ['nbL egal:4', 'mot contient:u', 'l1 lettre:l', 'lder voyelle', 'nbV egal:2']),
  R('m-long', 'mots', 1, 'nbL sup:5', 'papillon', ['mot contient:p', 'l1 lettre:p', 'lder lettre:n', 'mot double', 'mot revient']),
  R('m-o', 'mots', 1, 'mot contient:o', 'robot', ['l1 lettre:r', 'lder lettre:t', 'nbL egal:5', 'mot revient', 'lder consonne']),
  R('m-quatre', 'mots', 1, 'nbL egal:4', 'loup', ['mot contient:o', 'l1 lettre:l', 'lder consonne', 'nbV egal:2', 'mot deuxVoyelles']),
  R('m-bouts', 'mots', 2, 'mot memeBouts', 'kayak', ['mot palindrome', 'mot contient:k', 'nbL egal:5', 'mot revient', 'l2 voyelle']),
  R('m-pair', 'mots', 2, 'nbL pair', 'lion', ['nbL egal:4', 'l1 lettre:l', 'mot contient:o', 'lder consonne', 'mot deuxVoyelles']),
  R('m-double', 'mots', 2, 'mot double', 'pomme', ['mot contient:m', 'lder lettre:e', 'l1 lettre:p', 'mot revient', 'nbL egal:5']),
  R('m-sans-e', 'mots', 2, 'mot !contient:e', 'chocolat', ['mot contient:o', 'nbL sup:5', 'l1 lettre:c', 'mot contient:a', 'lder lettre:t']),
  R('m-voyelle-fin', 'mots', 2, 'lder voyelle', 'vélo', ['lder lettre:o', 'nbL egal:4', 'mot contient:e', 'l1 lettre:v', 'mot alterne']),
  R('m-consonnes', 'mots', 2, 'mot plusConsonnes', 'train', ['nbL egal:5', 'l1 lettre:t', 'mot contient:r', 'lder lettre:n', 'mot deuxVoyelles']),
  R('m-revient', 'mots', 3, 'mot revient', 'ballon', ['mot double', 'l1 lettre:b', 'nbL egal:6', 'mot contient:o', 'lder lettre:n']),
  R('m-deux-voyelles', 'mots', 3, 'mot deuxVoyelles', 'oiseau', ['mot contient:o', 'nbL sup:5', 'lder lettre:u', 'mot contient:s', 'l1 voyelle']),
  R('m-deuxieme', 'mots', 3, 'l2 voyelle', 'maison', ['l1 lettre:m', 'nbL egal:6', 'mot contient:s', 'lder lettre:n', 'mot deuxVoyelles']),
  R('m-miroir', 'mots', 3, 'mot palindrome', 'radar', ['mot memeBouts', 'nbL egal:5', 'mot contient:a', 'l1 lettre:r', 'mot alterne']),
  R('m-deux-voy', 'mots', 3, 'nbV egal:2', 'tigre', ['nbL egal:5', 'l1 lettre:t', 'lder lettre:e', 'mot contient:r', 'mot plusConsonnes']),
  R('m-alphabet', 'mots', 4, 'mot ordreAlpha', 'bijou', ['nbL egal:5', 'lder lettre:u', 'mot contient:j', 'l1 lettre:b', 'nbV egal:3']),
  R('m-autant', 'mots', 4, 'mot autant', 'tomate', ['nbL pair', 'nbL egal:6', 'lder lettre:e', 'mot contient:t', 'mot alterne']),
  R('m-alterne', 'mots', 4, 'mot alterne', 'domino', ['nbL egal:6', 'lder lettre:o', 'mot autant', 'mot contient:m', 'mot revient']),
  R('m-a-ou-o', 'mots', 4, 'mot contient:a ou mot contient:o', 'koala', ['mot contient:a', 'mot contient:o', 'nbL egal:5', 'l1 lettre:k', 'lder voyelle'], { vicieuse: true }),
  R('m-consonne-sauf', 'mots', 4, 'l1 consonne sauf lder consonne', 'piano', ['lder lettre:o', 'mot contient:a', 'nbL egal:5', 'l1 lettre:p', 'mot deuxVoyelles']),

  // ---------------------------------------------------------------- Cartes à jouer
  R('c-rouge', 'cartes', 1, 'un couleur:true', ['3♥', '5♥', '7♥'], ['chaque famille:0', 'tout monte', 'chaque valInf:8', 'e1 valEgal:3', 'tout memeFamille3']),
  R('c-figure', 'cartes', 1, 'un figure', ['R♠', 'D♠', 'V♠'], ['chaque figure', 'tout memeFamille3', 'chaque couleur:false', 'e1 valEgal:13', 'un famille:3']),
  R('c-monte', 'cartes', 1, 'tout monte', ['2♣', '4♣', '6♣'], ['chaque valPaire', 'tout memeFamille3', 'chaque couleur:false', 'chaque valInf:7', 'e1 valEgal:2']),
  R('c-troisieme', 'cartes', 1, 'e3 valSup:8', ['A♥', '5♣', '10♦'], ['tout monte', 'e3 valEgal:10', 'un couleur:true', 'e1 valEgal:1', 'tout troisFamilles']),
  R('c-noires', 'cartes', 1, 'chaque couleur:false', ['2♠', '7♠', 'R♠'], ['chaque famille:3', 'tout memeFamille3', 'tout monte', 'un figure', 'e1 valInf:5']),
  R('c-paire', 'cartes', 2, 'tout paire', ['7♥', '7♣', '2♦'], ['un valEgal:7', 'e1 valEgal:7', 'e1 valEgal:#1', 'un couleur:true', 'un famille:0']),
  R('c-familles', 'cartes', 2, 'tout troisFamilles', ['A♥', 'A♣', 'A♠'], ['chaque valEgal:1', 'tout paire', 'un famille:0', 'e1 couleur:true', 'somme inf:6']),
  R('c-somme-impaire', 'cartes', 2, 'somme impair', ['3♥', '4♥', '8♥'], ['tout monte', 'tout memeFamille3', 'chaque couleur:true', 'somme egal:15', 'chaque valInf:10']),
  R('c-une-figure', 'cartes', 2, 'ex1 figure', ['R♦', '2♦', '5♣'], ['e1 figure', 'un couleur:true', 'un valEgal:13', 'e1 valEgal:13', 'un famille:1']),
  R('c-bouts-famille', 'cartes', 2, 'e1 memeFamille:#2', ['4♠', '9♥', 'D♠'], ['e1 couleur:false', 'tout couleursAlternent', 'un figure', 'e3 famille:3', 'e1 memeCouleur:#2']),
  R('c-suite', 'cartes', 3, 'tout suite', ['8♣', '9♣', '10♣'], ['tout monte', 'tout memeFamille3', 'chaque couleur:false', 'chaque valSup:7', 'e2 valEgal:9']),
  R('c-alterne', 'cartes', 3, 'tout couleursAlternent', ['2♥', '2♠', '2♦'], ['chaque valEgal:2', 'tout troisFamilles', 'tout paire', 'e1 couleur:true', 'e2 famille:3']),
  R('c-sommet', 'cartes', 3, 'tout maxMilieu', ['3♣', 'R♥', '5♦'], ['e2 figure', 'un famille:0', 'tout troisFamilles', 'e2 valEgal:13', 'e1 valInf:#2']),
  R('c-plus-de-20', 'cartes', 3, 'somme sup:20', ['10♥', 'V♥', '2♣'], ['un figure', 'e1 valEgal:10', 'un famille:0', 'e2 valSup:#0', 'e3 valInf:5']),
  R('c-pairs-sans-figure', 'cartes', 4, 'chaque valPaire sauf un figure', ['2♦', '4♠', '10♥'], ['chaque valPaire', 'tout monte', 'chaque valInf:11', 'un couleur:true', 'e1 valEgal:2'], { vicieuse: true }),
  R('c-coeur-ou-as', 'cartes', 4, 'un famille:0 ou un valEgal:1', ['A♠', '7♣', '9♠'], ['un valEgal:1', 'e1 valEgal:1', 'chaque couleur:false', 'un famille:3', 'tout monte']),
  R('c-vallee', 'cartes', 4, 'e1 valSup:#1 et e3 valSup:#1', ['9♥', '2♠', 'R♦'], ['un figure', 'e2 valEgal:2', 'e2 valInf:5', 'un couleur:true', 'e2 couleur:false'],
    { texte: 'La carte du milieu vaut moins que les deux autres' }),

  // ---------------------------------------------------------------- Dés
  R('d-six', 'des', 1, 'un egal:6', [6, 6, 6], ['tout brelan', 'chaque pair', 'chaque sup:5', 'e1 egal:6', 'somme pair']),
  R('d-impairs', 'des', 1, 'chaque impair', [1, 3, 5], ['tout monte', 'tout differents', 'chaque inf:6', 'e1 egal:1', 'somme egal:9']),
  R('d-differents', 'des', 1, 'tout differents', [1, 2, 3], ['tout monte', 'tout suite', 'chaque inf:4', 'e1 egal:1', 'somme egal:6']),
  R('d-plus-de-10', 'des', 1, 'somme sup:10', [4, 5, 6], ['tout monte', 'tout suite', 'chaque sup:3', 'un egal:6', 'e3 egal:6']),
  R('d-deux-pareils', 'des', 2, 'tout deuxPareils', [2, 2, 5], ['e1 egal:#1', 'un egal:2', 'e3 egal:5', 'chaque inf:6', 'somme impair']),
  R('d-suite', 'des', 2, 'tout suite', [3, 4, 5], ['tout monte', 'tout differents', 'chaque sup:2', 'e2 egal:4', 'somme egal:12']),
  R('d-max-pair', 'des', 2, 'max pair', [1, 3, 4], ['e3 pair', 'tout monte', 'chaque inf:5', 'un egal:4', 'tout differents']),
  R('d-un-seul-as', 'des', 2, 'ex1 egal:1', [1, 5, 6], ['e1 egal:1', 'un egal:1', 'tout differents', 'tout monte', 'somme egal:12']),
  R('d-un-somme', 'des', 3, 'tout unSomme', [1, 2, 3], ['tout monte', 'tout suite', 'tout differents', 'somme egal:6', 'chaque inf:4']),
  R('d-un-premier', 'des', 3, 'un premier', [2, 4, 6], ['chaque pair', 'tout monte', 'tout differents', 'e1 egal:2', 'somme egal:12'], { vicieuse: true }),
  R('d-somme-mult3', 'des', 3, 'somme mult:3', [3, 3, 3], ['tout brelan', 'chaque egal:3', 'chaque mult:3', 'chaque impair', 'somme egal:9']),
  R('d-sommet', 'des', 3, 'tout maxMilieu', [2, 5, 3], ['e2 egal:5', 'un egal:5', 'e2 impair', 'tout differents', 'somme egal:10']),
  R('d-differents-pas-suite', 'des', 4, 'tout differents sauf tout suite', [1, 3, 6], ['tout monte', 'tout differents', 'e1 egal:1', 'somme egal:10', 'un egal:6'], { vicieuse: true }),
  R('d-meme-parite', 'des', 4, 'chaque pair ou chaque impair', [2, 6, 4], ['chaque pair', 'somme pair', 'tout differents', 'un egal:6', 'e1 egal:2'], { vicieuse: true }),
  R('d-range', 'des', 4, 'min egal:#0 et max egal:#2', [1, 3, 6], ['tout monte', 'tout differents', 'e1 egal:1', 'e3 egal:6', 'somme egal:10'],
    { texte: 'Le plus petit dé est le 1er et le plus grand est le 3e (égalités permises)', vicieuse: true }),
];

/** Une entrée de la bibliothèque → une machine prête à jouer (même forme que les niveaux de « La machine mystère ») */
export function machineDeBibliotheque(e) {
  const regle = lire(e.m, e.r);
  const idees = [regle, ...e.autres.map((a) => lire(e.m, a))];
  return versMachine({ id: e.id, m: e.m, niv: e.niv, regle, exemple: e.ex, idees, texte: e.texte, vicieuse: !!e.vicieuse });
}

/**
 * Une machine jouable : { id, genre (= monde), monde, niveau, exemple, regle (id dans regles), regles (id → {texte, f}),
 * idees (ids, la bonne règle mélangée aux autres), f, texte, briques }
 */
export function versMachine({ id, m, niv = 2, regle, exemple, idees = [], texte, vicieuse = false, nom }) {
  const regles = {};
  const ids = [];
  idees.forEach((r, i) => {
    const cle = i === 0 ? 'regle' : `idee${i}`;
    regles[cle] = { texte: i === 0 && texte ? texte : texteRegle(r), f: compiler(r), briques: r };
    ids.push(cle);
  });
  if (!idees.length) regles.regle = { texte: texte || texteRegle(regle), f: compiler(regle), briques: regle };
  // on mélange les idées (toujours de la même façon pour une machine donnée) pour que la bonne ne soit pas toujours la 1re
  let h = 0; for (const c of String(id)) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const melange = ids.map((x, i) => ({ x, k: (h + i * 2654435761) % 1000 })).sort((a, b) => a.k - b.k).map((o) => o.x);
  return {
    id, genre: m, monde: m, niveau: niv, exemple, regle: 'regle', regles, idees: melange,
    f: regles.regle.f, texte: regles.regle.texte, briques: regle, vicieuse, nom,
    // les mots savants des idées de la liste (jamais pour une machine sans liste : ce serait souffler la règle)
    aides: idees.length ? aidesRegle(regle).concat(...idees.slice(1).map(aidesRegle)).filter((a, i, t) => t.indexOf(a) === i) : [],
  };
}

export const parMonde = (m) => BIBLIOTHEQUE.filter((e) => e.m === m).sort((a, b) => a.niv - b.niv);
export const entree = (id) => BIBLIOTHEQUE.find((e) => e.id === id);
export { MONDES };

// ---------------------------------------------------------------------------
// La machine du jour : la même pour tout le monde le même jour (graine = la date), inventée par le générateur.
// Le monde tourne chaque jour, le niveau suit le jour de la semaine (🌱 le lundi … 🔥 le week-end).
// ---------------------------------------------------------------------------

const NIVEAU_DU_JOUR = [4, 1, 1, 2, 2, 3, 4]; // dimanche … samedi
export function planDuJour(date) {
  const [a, mo, j] = date.split('-').map(Number);
  const jours = Math.round(Date.UTC(a, mo - 1, j) / 86400000);
  const jourSemaine = new Date(Date.UTC(a, mo - 1, j)).getUTCDay();
  return { monde: ORDRE_MONDES[((jours % ORDRE_MONDES.length) + ORDRE_MONDES.length) % ORDRE_MONDES.length], niveau: NIVEAU_DU_JOUR[jourSemaine], graine: a * 10000 + mo * 100 + j };
}
export function machineDuJour(date) {
  const p = planDuJour(date);
  const x = inventerMachine(p.monde, p.niveau, p.graine);
  return versMachine({ id: `jour-${date}`, m: p.monde, niv: p.niveau, regle: x.regle, exemple: x.exemple, idees: [x.regle, ...x.idees] });
}
/** Une machine inventée par l'ordinateur (graine donnée) */
export function machineInventee(monde, niveau, graine) {
  const x = inventerMachine(monde, niveau, graine);
  if (!x) return null;
  return versMachine({ id: `gen-${monde}-${niveau}-${graine}`, m: monde, niv: niveau, regle: x.regle, exemple: x.exemple, idees: [x.regle, ...x.idees] });
}

// ---------------------------------------------------------------------------
// Le score du défi « en peu d'essais » : on part de 100, chaque test coûte 8 points, chaque test qui cherchait
// le NON en rend 5, une règle prouvée (⭐⭐) rapporte 30. Le chrono est affiché mais ne compte pas.
// ---------------------------------------------------------------------------
export const SCORE = { depart: 100, parTest: 8, parNon: 5, preuve: 30 };
export function scoreDefi({ tests, chercheNon, prouvee }) {
  return Math.max(0, SCORE.depart - SCORE.parTest * tests + SCORE.parNon * chercheNon + (prouvee ? SCORE.preuve : 0));
}
