// Rayon Robots : l'électricité, les composants, les moteurs, les capteurs, et comment faire bouger un robot.
export default {
  id: 'robots',
  titre: 'Les robots',
  couleur: 'var(--rayon-robots)',
  description: 'De la pile au robot qui suit une ligne : électricité, moteurs, capteurs et petit cerveau.',
  planches: [
    { titre: '⚡ L\'électricité', livres: [
      { id: 'electricite', titre: 'C\'est quoi, l\'électricité ?', couleur: '#b07a12', icone: '⚡', bientot: true },
      { id: 'circuit', titre: 'Le circuit qui fait le tour', couleur: '#9a6a10', bientot: true },
      { id: 'tension-courant', titre: 'Pousser et couler : tension et courant', couleur: '#8a5a0a', bientot: true },
      { id: 'composants', titre: 'La boîte des composants', couleur: '#7a5a1a', bientot: true },
      { id: 'labo-circuits', titre: 'Le labo des circuits', couleur: '#6a4a0a', gros: true, icone: '🔌', bientot: true },
    ] },
    { titre: '⚙️ Faire bouger', livres: [
      { id: 'electroaimant', titre: 'L\'aimant qu\'on allume', couleur: '#3a5a7a', bientot: true },
      { id: 'moteur', titre: 'Comment tourne un moteur', couleur: '#2f4f6f', icone: '⚙️', bientot: true },
      { id: 'actionneurs', titre: 'Les muscles des robots', couleur: '#40607f', bientot: true },
      { id: 'engrenages', titre: 'Engrenages : vite ou fort ?', couleur: '#35556f', bientot: true },
    ] },
    { titre: '👁️ Sentir', livres: [
      { id: 'capteurs', titre: 'Les sens des robots', couleur: '#5a3a7a', icone: '👁️', bientot: true },
      { id: 'ultrason', titre: 'Voir avec des échos', couleur: '#4a2f6a', bientot: true },
      { id: 'capteurs-tablette', titre: 'Les capteurs cachés de ta tablette', couleur: '#603f80', bientot: true },
    ] },
    { titre: '🤖 Le cerveau du robot', livres: [
      { id: 'sentir-decider-agir', titre: 'Sentir, décider, agir', couleur: '#2f6a5a', bientot: true },
      { id: 'vehicules', titre: 'Les petits véhicules qui ont peur ou qui aiment', couleur: '#256050', bientot: true },
      { id: 'atelier-robot', titre: 'L\'atelier du robot', couleur: '#1f5045', gros: true, icone: '🤖', bientot: true },
    ] },
  ],
};
