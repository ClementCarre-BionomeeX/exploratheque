// SPDX-License-Identifier: LGPL-3.0-or-later
// Les sept formes d'énergie du rayon (mêmes icônes dans tous les livres et dans l'atelier).
export const FORMES = [
  { id: 'mouvement', icone: '🏃', nom: 'mouvement', quoi: 'Tout ce qui bouge en a : une balle lancée, le vent, une rivière, toi qui cours.', exemples: 'une voiture qui roule, le vent qui pousse une éolienne.' },
  { id: 'hauteur', icone: '🏔️', nom: 'hauteur', quoi: 'Ce qui est en haut peut tomber, et en tombant il prend de la vitesse.', exemples: 'l\'eau en haut d\'un barrage, un skateur en haut de la rampe, une pomme sur sa branche.' },
  { id: 'chaleur', icone: '🔥', nom: 'chaleur', quoi: 'Les atomes et les molécules s\'agitent : plus c\'est chaud, plus ils bougent vite.', exemples: 'un radiateur, une soupe chaude, ton corps à 37 °C.' },
  { id: 'lumiere', icone: '💡', nom: 'lumière', quoi: 'La lumière porte de l\'énergie par petits grains, les photons.', exemples: 'les rayons du Soleil, une lampe, un écran.' },
  { id: 'chimique', icone: '🍪', nom: 'chimique', quoi: 'Cachée dans la façon dont les atomes se tiennent la main. Elle se libère quand ils changent de partenaires.', exemples: 'la nourriture, l\'essence, le bois, une pile.' },
  { id: 'electrique', icone: '⚡', nom: 'électrique', quoi: 'Celle que transporte le courant dans les fils.', exemples: 'la prise du mur, le câble d\'un chargeur.' },
  { id: 'nucleaire', icone: '⚛️', nom: 'nucléaire', quoi: 'Au cœur (le noyau) des atomes. Elle fait briller le Soleil et tourner les centrales nucléaires.', exemples: 'le Soleil, l\'uranium d\'une centrale.' },
];
export const forme = (id) => FORMES.find((f) => f.id === id);
