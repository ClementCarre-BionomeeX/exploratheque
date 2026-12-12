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
      { id: 'histoire-heros', titre: 'Le héros et ce qu\'il veut', couleur: '#b0476f', icone: '✍️', bientot: true },
      { id: 'histoire-obstacle', titre: 'Le problème et le méchant', couleur: '#a03d63', bientot: true },
      { id: 'histoire-chemin', titre: 'Le chemin d\'une histoire', couleur: '#902f58', bientot: true },
      { id: 'histoire-ameliorer', titre: 'Rendre une histoire meilleure', couleur: '#7f2a4e', bientot: true },
      { id: 'histoire-libre', titre: 'Toutes les histoires sont permises', couleur: '#6f2545', bientot: true },
    ] },
    { titre: '🛠️ Les méthodes des écrivains', livres: [
      { id: 'methode-jardinier', titre: 'Jardinier ou architecte ?', couleur: '#5b7f3a', icone: '🛠️' },
      { id: 'methode-fin', titre: 'Partir de la fin', couleur: '#4f7033', bientot: true },
      { id: 'methode-debut', titre: 'Partir du début et déambuler', couleur: '#43622c', bientot: true },
      { id: 'methode-flocon', titre: 'La méthode du flocon', couleur: '#385425', bientot: true },
      { id: 'methode-contraintes', titre: 'Écrire avec des contraintes et à plusieurs', couleur: '#2e471f', bientot: true },
      { id: 'methode-melanger', titre: 'Mélanger les méthodes : mon carnet d\'écrivain', couleur: '#253b19', gros: true, icone: '📓', bientot: true },
    ] },
    { titre: '🎨 La bande dessinée', livres: [
      { id: 'bd-lire', titre: 'Comment marche une BD', couleur: '#d07a00', bientot: true },
      { id: 'atelier-bd', titre: 'L\'atelier de bande dessinée', couleur: '#b86a00', gros: true, icone: '🎨', bientot: true },
    ] },
    { titre: '©️ Ce que je crée m\'appartient', livres: [
      { id: 'droit-auteur', titre: 'C\'est moi qui l\'ai créé !', couleur: '#3a6aa0', icone: '©️', bientot: true },
      { id: 'permis-interdit', titre: 'Ce qu\'on peut faire, ce qu\'on ne peut pas', couleur: '#2f5a8a', bientot: true },
      { id: 'licences', titre: 'Les licences : donner la permission', couleur: '#284f7a', bientot: true },
      { id: 'ma-licence', titre: 'Choisis la licence de ton œuvre', couleur: '#21446a', gros: true, icone: '🏷️', bientot: true },
    ] },
  ],
};
