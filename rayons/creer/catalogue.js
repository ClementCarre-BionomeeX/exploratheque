// SPDX-License-Identifier: LGPL-3.0-or-later
// Rayon « Créer et raconter » : les droits des créateurs, l'atelier de bande dessinée, écrire une histoire.
// Public plus jeune (dès 7 ans) : phrases courtes, grandes images, bouton « 🔊 Écouter ».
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
    { titre: '📜 Mythes, légendes et genres', livres: [
      { id: 'mythes-familles', titre: 'Conte, fable, mythe, légende, épopée', couleur: '#8a5a1f', icone: '📜' },
      { id: 'voyage-heros', titre: 'Le voyage du héros', couleur: '#7a4e1a', bientot: true },
      { id: 'contes-propp', titre: 'Les cartes des contes', couleur: '#6b4416', bientot: true },
      { id: 'genres', titre: 'Les genres et les grandes intrigues', couleur: '#5c3a12', bientot: true },
      { id: 'mythes-pourquoi', titre: 'Pourquoi les mythes ?', couleur: '#4d300f', bientot: true },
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
