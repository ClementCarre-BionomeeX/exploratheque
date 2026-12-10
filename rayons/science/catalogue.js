// Rayon « Faire de la science » : comment on découvre, comment on se trompe, comment on se corrige.
export default {
  id: 'science',
  titre: 'Faire de la science',
  couleur: 'var(--rayon-science)',
  description: 'Deviner, tester, se tromper, recommencer : la méthode qui a tout découvert.',
  planches: [
    { titre: '🔍 La méthode', livres: [
      { id: 'boite-noire', titre: 'La machine mystère', couleur: '#3d4f7a', icone: '🔍', bientot: true },
      { id: 'bonne-experience', titre: 'Une expérience honnête', couleur: '#46598a', bientot: true },
      { id: 'cause-ou-hasard', titre: 'Ensemble ne veut pas dire « à cause de »', couleur: '#33456a', bientot: true },
      { id: 'carnet', titre: 'Mon carnet d\'expériences', couleur: '#2c3b5e', gros: true, icone: '📓', bientot: true },
    ] },
    { titre: '📏 Mesurer et modéliser', livres: [
      { id: 'mesurer', titre: 'Mesurer, c\'est se tromper un peu', couleur: '#4a6a7a', bientot: true },
      { id: 'modeles', titre: 'Tous les modèles sont faux…', couleur: '#3f5f6f', bientot: true },
      { id: 'intuitions', titre: 'Quand l\'intuition se trompe', couleur: '#556a8a', bientot: true },
    ] },
    { titre: '🔄 Changer d\'avis', livres: [
      { id: 'remise-en-question', titre: 'Les savants qui avaient tort', couleur: '#5a4a7a', bientot: true },
      { id: 'etre-sur', titre: 'Comment être sûr ?', couleur: '#4a3f6a', bientot: true },
    ] },
  ],
};
