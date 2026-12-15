// SPDX-License-Identifier: LGPL-3.0-or-later
// Rayon Robots : l'électricité, les composants, les moteurs, les capteurs, et comment faire bouger un robot.
export default {
  id: 'robots',
  titre: 'Les robots',
  couleur: 'var(--rayon-robots)',
  description: 'De la pile au robot qui suit une ligne : électricité, moteurs, capteurs, petit cerveau, et comment pense un ordinateur.',
  planches: [
    { titre: '⚡ L\'électricité', livres: [
      { id: 'electricite', titre: 'C\'est quoi, l\'électricité ?', couleur: '#b07a12', icone: '⚡' },
      { id: 'circuit', titre: 'Le circuit qui fait le tour', couleur: '#9a6a10' },
      { id: 'tension-courant', titre: 'Pousser et couler : tension et courant', couleur: '#8a5a0a' },
      { id: 'composants', titre: 'La boîte des composants', couleur: '#7a5a1a' },
      { id: 'lire-schema', titre: 'Lire un schéma', couleur: '#6f501a' },
      { id: 'labo-circuits', titre: 'Le labo des circuits', couleur: '#6a4a0a', gros: true, icone: '🔌' },
    ] },
    { titre: '🔬 Dans la puce : les semi-conducteurs', livres: [
      { id: 'semi-conducteurs', titre: 'Conducteurs, isolants… et entre les deux', couleur: '#3a6a8a', icone: '🔬' },
      { id: 'dopage', titre: 'Le dopage : N et P', couleur: '#33607e' },
      { id: 'jonction-pn', titre: 'La jonction PN : la diode', couleur: '#2d5672' },
      { id: 'transistor', titre: 'Le transistor, un robinet à électrons', couleur: '#284d66' },
      { id: 'atelier-puce', titre: 'Construis tes composants', couleur: '#22445a', gros: true, icone: '🧱' },
      { id: 'fabriquer-puce', titre: 'Comment on fabrique une puce', couleur: '#1d3b4e' },
    ] },
    { titre: '⚙️ Faire bouger', livres: [
      { id: 'electroaimant', titre: 'L\'aimant qu\'on allume', couleur: '#3a5a7a' },
      { id: 'moteur', titre: 'Comment tourne un moteur', couleur: '#2f4f6f', icone: '⚙️' },
      { id: 'vitesse-sens', titre: 'Plus vite, moins vite, à l\'envers', couleur: '#36566f' },
      { id: 'actionneurs', titre: 'Les muscles des robots', couleur: '#40607f' },
      { id: 'engrenages', titre: 'Engrenages : vite ou fort ?', couleur: '#35556f' },
    ] },
    { titre: '👁️ Sentir', livres: [
      { id: 'capteurs', titre: 'Les sens des robots', couleur: '#5a3a7a', icone: '👁️' },
      { id: 'suiveur-ligne', titre: 'Voir une ligne noire', couleur: '#553575' },
      { id: 'ultrason', titre: 'Voir avec des échos', couleur: '#4a2f6a' },
      { id: 'capteurs-tablette', titre: 'Les capteurs cachés de ta tablette', couleur: '#603f80' },
    ] },
    { titre: '🤖 Le cerveau du robot', livres: [
      { id: 'sentir-decider-agir', titre: 'Sentir, décider, agir', couleur: '#2f6a5a' },
      { id: 'vehicules', titre: 'Les petits véhicules qui ont peur ou qui aiment', couleur: '#256050' },
      { id: 'roues-pattes', titre: 'Roues, chenilles ou pattes ?', couleur: '#2a5f52' },
      { id: 'bras-robot', titre: 'Le bras qui attrape', couleur: '#24584a' },
      { id: 'atelier-robot', titre: 'L\'atelier du robot', couleur: '#1f5045', gros: true, icone: '🤖' },
    ] },
    { titre: '🧠 Comment pense un ordinateur', livres: [
      { id: 'porte-transistor', titre: 'Une porte NON avec un transistor', couleur: '#3a4a8a', icone: '🔁' },
      { id: 'portes-logiques', titre: 'Les portes logiques', couleur: '#34437e' },
      { id: 'non-et', titre: 'NON-ET, la porte qui sait tout faire', couleur: '#2f3d74' },
      { id: 'aiguillages', titre: 'Aiguilleurs et bus', couleur: '#2b386b' },
      { id: 'horloge', titre: 'L\'horloge et le chronogramme', couleur: '#3d3f80' },
      { id: 'memoire', titre: 'La mémoire : des portes qui se tiennent la main', couleur: '#363775' },
      { id: 'registres', titre: 'Registres et compteur', couleur: '#30316a' },
      { id: 'labo-logique', titre: 'Le labo de logique', couleur: '#252a5c', gros: true, icone: '🧠' },
    ] },
    { titre: '🛠️ À fabriquer pour de vrai', livres: [
      { id: 'securite', titre: 'Avant de bricoler : la sécurité', couleur: '#a03a2a', icone: '⚠️' },
      { id: 'fabriquer-led', titre: 'Allumer une LED', couleur: '#8a4a2a' },
      { id: 'fabriquer-electroaimant', titre: 'Fabriquer un électroaimant', couleur: '#7a4a3a' },
      { id: 'moteur-simple', titre: 'Le moteur le plus simple du monde', couleur: '#6a3a2a' },
      { id: 'aller-plus-loin', titre: 'Pour aller plus loin', couleur: '#5a3a2a' },
    ] },
  ],
};
