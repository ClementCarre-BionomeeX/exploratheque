// SPDX-License-Identifier: LGPL-3.0-or-later
// Rayon « Faire de la science » : comment on découvre, comment on se trompe, comment on se corrige.
export default {
  id: 'science',
  titre: 'Faire de la science',
  couleur: 'var(--rayon-science)',
  description: 'Deviner, tester, se tromper, recommencer : la méthode qui a tout découvert.',
  planches: [
    { titre: '🔍 La méthode', livres: [
      { id: 'boite-noire', titre: 'La machine mystère', couleur: '#3d4f7a', icone: '🔍' },
      { id: 'atelier-machines', titre: 'L\'atelier des machines mystères', couleur: '#4b3d7a', gros: true, icone: '🧪' },
      { id: 'bonne-experience', titre: 'Une expérience honnête', couleur: '#46598a' },
      { id: 'cause-ou-hasard', titre: 'Ensemble ne veut pas dire « à cause de »', couleur: '#33456a' },
      { id: 'carnet', titre: 'Mon carnet d\'expériences', couleur: '#2c3b5e', gros: true, icone: '📓' },
    ] },
    { titre: '📏 Mesurer et modéliser', livres: [
      { id: 'mesurer', titre: 'Mesurer, c\'est se tromper un peu', couleur: '#4a6a7a' },
      { id: 'unites-si', titre: 'Le Système international : les unités du monde', couleur: '#3a5f80', icone: '📐' },
      { id: 'modeles', titre: 'Tous les modèles sont faux…', couleur: '#3f5f6f' },
      { id: 'vrai-ou-utile', titre: 'Vrai ou utile ?', couleur: '#4f6f5f', icone: '⚖️' },
      { id: 'intuitions', titre: 'Quand l\'intuition se trompe', couleur: '#556a8a' },
    ] },
    { titre: '🔄 Changer d\'avis', livres: [
      { id: 'remise-en-question', titre: 'Les savants qui avaient tort', couleur: '#5a4a7a' },
      { id: 'etre-sur', titre: 'Comment être sûr ?', couleur: '#4a3f6a' },
    ] },
  ],
};
