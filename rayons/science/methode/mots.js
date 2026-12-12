// SPDX-License-Identifier: LGPL-3.0-or-later
// Les mots du monde « Mots » de l'atelier des machines mystères : une liste relue, de mots simples et gais
// (animaux, nourriture, objets, nature, jeux). Ce sont les seuls mots que l'appli montre d'elle-même
// (exemples de départ, contre-exemples). L'enfant, lui, peut taper le mot qu'il veut.
// Vérifiée par tests/science-machines-check.mjs : lettres seulement, pas de doublon, rien de bizarre.
export const MOTS = [
  // animaux
  'chat', 'chien', 'loup', 'ours', 'lion', 'tigre', 'zèbre', 'girafe', 'cheval', 'vache', 'mouton', 'cochon', 'lapin',
  'souris', 'canard', 'poule', 'oiseau', 'poisson', 'baleine', 'dauphin', 'tortue', 'escargot', 'abeille', 'fourmi',
  'papillon', 'renard', 'hibou', 'singe', 'panda', 'koala', 'kangourou', 'castor', 'hamster', 'poney', 'âne', 'chèvre',
  'hérisson', 'coccinelle', 'grenouille', 'crabe', 'phoque', 'pingouin', 'éléphant', 'crocodile', 'lézard', 'chameau',
  'lama', 'otarie', 'écureuil', 'faon', 'chouette', 'pie', 'merle', 'cygne', 'orque', 'gnou', 'émeu',
  // nourriture
  'pomme', 'poire', 'banane', 'cerise', 'fraise', 'orange', 'citron', 'raisin', 'melon', 'kiwi', 'tomate', 'carotte',
  'salade', 'pain', 'gâteau', 'biscuit', 'bonbon', 'chocolat', 'fromage', 'beurre', 'lait', 'miel', 'confiture', 'crêpe',
  'pizza', 'frite', 'soupe', 'riz', 'pâtes', 'sucre', 'glace', 'tarte', 'yaourt', 'jus', 'olive', 'abricot', 'ananas',
  'noix', 'radis', 'navet', 'chou', 'purée', 'gaufre', 'pêche', 'prune', 'mangue', 'figue', 'datte',
  // objets et jeux
  'ballon', 'vélo', 'robot', 'livre', 'crayon', 'stylo', 'cahier', 'table', 'chaise', 'lit', 'lampe', 'porte', 'fenêtre',
  'maison', 'bateau', 'avion', 'train', 'camion', 'voiture', 'fusée', 'radar', 'kayak', 'piano', 'guitare', 'tambour',
  'flûte', 'sac', 'cartable', 'gomme', 'règle', 'ciseaux', 'bijou', 'chapeau', 'bonnet', 'écharpe', 'botte', 'gant',
  'pull', 'robe', 'tasse', 'bol', 'verre', 'assiette', 'cuillère', 'fourchette', 'tapis', 'coussin', 'jouet', 'puzzle',
  'domino', 'toupie', 'raquette', 'balle', 'bille', 'igloo', 'pyjama', 'bob', 'kimono', 'yoyo', 'film', 'mot',
  'radio', 'vidéo', 'photo', 'carte', 'image', 'tente', 'canoë', 'moto', 'ski', 'luge', 'patin', 'cerceau', 'trésor',
  'clé', 'boîte', 'sifflet', 'boussole', 'loupe', 'aimant', 'peluche', 'poupée', 'château', 'cabane', 'pont', 'tour',
  // nature
  'arbre', 'fleur', 'rose', 'herbe', 'feuille', 'soleil', 'lune', 'étoile', 'nuage', 'pluie', 'neige', 'vent', 'mer',
  'lac', 'rivière', 'montagne', 'colline', 'plage', 'sable', 'caillou', 'forêt', 'jardin', 'bois', 'ciel', 'terre', 'eau',
  'été', 'hiver', 'automne', 'printemps', 'matin', 'soir', 'nuit', 'jour', 'île', 'volcan', 'glacier', 'désert', 'grotte',
  'planète', 'comète', 'orage', 'arc', 'gland', 'sapin', 'chêne', 'mousse', 'algue', 'galet', 'dune', 'prairie',
  // gens, histoires, école
  'ami', 'amie', 'papa', 'maman', 'bébé', 'fée', 'roi', 'reine', 'prince', 'dragon', 'pirate', 'lutin', 'géant',
  'musique', 'danse', 'jeu', 'sport', 'école', 'classe', 'dessin', 'couleur', 'rouge', 'bleu', 'vert', 'jaune', 'blanc',
  'noir', 'violet', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'zéro', 'ici', 'non',
  'oui', 'elle', 'sas', 'gros', 'fort', 'dent', 'nez', 'bras', 'pied', 'main', 'tête', 'oreille', 'sourire', 'rire',
  'fête', 'cadeau', 'anniversaire', 'bougie', 'histoire', 'conte', 'magie', 'énigme', 'secret', 'idée', 'science',
].filter((m, i, t) => t.indexOf(m) === i);
