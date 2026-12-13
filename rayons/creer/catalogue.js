// SPDX-License-Identifier: LGPL-3.0-or-later
// Rayon « Créer et raconter » : les droits des créateurs, l'atelier de bande dessinée, écrire une histoire.
// Même niveau que le reste du site ; bouton « 🔊 Lis-moi » en option.
export default {
  id: 'creer',
  titre: 'Créer et raconter',
  couleur: 'var(--rayon-creer)',
  description: 'Inventer des histoires, dessiner des BD, et savoir à qui appartient ce qu\'on crée.',
  planches: [
    { titre: '✍️ Raconter une histoire', livres: [
      { id: 'histoire-heros', titre: 'Le héros et ce qu\'il veut', couleur: '#b0476f', icone: '✍️' },
      { id: 'histoire-obstacle', titre: 'Le problème et le méchant', couleur: '#a03d63' },
      { id: 'histoire-chemin', titre: 'Le chemin d\'une histoire', couleur: '#902f58' },
      { id: 'histoire-ameliorer', titre: 'Rendre une histoire meilleure', couleur: '#7f2a4e' },
      { id: 'histoire-libre', titre: 'Toutes les histoires sont permises', couleur: '#6f2545' },
    ] },
    { titre: '🧑‍🎨 Créer un personnage', livres: [
      { id: 'perso-silhouette', titre: 'Du croquis à la fiche : formes, silhouette, couleurs', couleur: '#3f7f8f', icone: '🧑‍🎨' },
      { id: 'perso-arc', titre: 'Ce qu\'il veut, ce qui l\'en empêche, son défaut', couleur: '#377381', bientot: true },
      { id: 'perso-montrer', titre: 'Le montrer plutôt que le dire', couleur: '#2f6773', bientot: true },
      { id: 'perso-duo', titre: 'Les amis, le duo et le rival', couleur: '#285b66', bientot: true },
      { id: 'perso-fabrique', titre: 'Fabrique ton personnage', couleur: '#214f59', gros: true, icone: '📝', bientot: true },
    ] },
    { titre: '📜 Mythes, légendes et genres', livres: [
      { id: 'mythes-familles', titre: 'Conte, fable, mythe, légende, épopée', couleur: '#8a5a1f', icone: '📜' },
      { id: 'voyage-heros', titre: 'Le voyage du héros', couleur: '#7a4e1a' },
      { id: 'contes-propp', titre: 'Les cartes des contes', couleur: '#6b4416' },
      { id: 'genres', titre: 'Les genres et les grandes intrigues', couleur: '#5c3a12' },
      { id: 'mythes-pourquoi', titre: 'Pourquoi les mythes ?', couleur: '#4d300f' },
    ] },
    { titre: '🛠️ Les méthodes des écrivains', livres: [
      { id: 'methode-jardinier', titre: 'Jardinier ou architecte ?', couleur: '#5b7f3a', icone: '🛠️' },
      { id: 'methode-fin', titre: 'Partir de la fin', couleur: '#4f7033' },
      { id: 'methode-debut', titre: 'Partir du début et déambuler', couleur: '#43622c' },
      { id: 'methode-flocon', titre: 'La méthode du flocon', couleur: '#385425' },
      { id: 'methode-contraintes', titre: 'Écrire avec des contraintes et à plusieurs', couleur: '#2e471f' },
      { id: 'methode-melanger', titre: 'Mélanger les méthodes : mon carnet d\'écrivain', couleur: '#253b19', gros: true, icone: '📓' },
    ] },
    { titre: '🎨 La bande dessinée', livres: [
      { id: 'bd-lire', titre: 'Comment marche une BD', couleur: '#d07a00' },
      { id: 'atelier-bd', titre: 'L\'atelier de bande dessinée', couleur: '#b86a00', gros: true, icone: '🎨' },
    ] },
    { titre: '©️ Ce que je crée m\'appartient', livres: [
      { id: 'droit-auteur', titre: 'C\'est moi qui l\'ai créé !', couleur: '#3a6aa0', icone: '©️' },
      { id: 'permis-interdit', titre: 'Ce qu\'on peut faire, ce qu\'on ne peut pas', couleur: '#2f5a8a' },
      { id: 'licences', titre: 'Les licences : donner la permission', couleur: '#284f7a' },
      { id: 'ma-licence', titre: 'Choisis la licence de ton œuvre', couleur: '#21446a', gros: true, icone: '🏷️' },
    ] },
  ],
};
