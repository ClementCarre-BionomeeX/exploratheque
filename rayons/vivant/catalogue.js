// Rayon Vivant : abysses, insectes (scarabées) et champignons.
// Chaque planche a son dossier (abysses/, insectes/, champignons/) ; un livre « bientot: true » apparaît grisé.
export default {
  id: 'vivant',
  titre: 'Le vivant',
  couleur: 'var(--rayon-vivant)',
  description: 'Les abysses, les scarabées et les champignons : la vie là où on ne l\'attend pas.',
  planches: [
    { titre: '🌳 Tout le vivant', livres: [
      { id: 'arbre-du-vivant', titre: 'L\'arbre du vivant', couleur: '#2f6a5a', gros: true, icone: '🌳', bientot: true },
      { id: 'fiches-especes', titre: 'Les fiches des espèces', couleur: '#3a7a5a', icone: '📇', bientot: true },
      { id: 'duel-especes', titre: 'Le duel des espèces', couleur: '#2a5a4a', bientot: true },
      { id: 'qui-suis-je-vivant', titre: 'Qui suis-je ? (vivant)', couleur: '#3a6a4a', bientot: true },
      { id: 'zoom-tailles', titre: 'De la spore au calmar géant', couleur: '#24584a', bientot: true },
    ] },
    { titre: '🌊 Les abysses', livres: [
      { id: 'descente', titre: 'La grande descente', couleur: '#0f3a5f', icone: '🌊', bientot: true },
      { id: 'couleurs-abysses', titre: 'Rouge dans le noir', couleur: '#1b4a70', bientot: true },
      { id: 'bioluminescence', titre: 'Les lumières des abysses', couleur: '#123050', bientot: true },
      { id: 'neige-marine', titre: 'La neige marine', couleur: '#24506e', bientot: true },
      { id: 'sources-chaudes', titre: 'La vie sans soleil', couleur: '#3a3a5a', bientot: true },
      { id: 'chute-de-baleine', titre: 'Quand une baleine tombe', couleur: '#2a4060', bientot: true },
      { id: 'fabrique-abysses', titre: 'Fabrique ton animal des abysses', couleur: '#0a2a4a', gros: true, icone: '🛠️', bientot: true },
    ] },
    { titre: '🪲 Insectes et scarabées', livres: [
      { id: 'cle-determination', titre: 'Qui es-tu, petite bête ?', couleur: '#5a3a12', icone: '🪲', bientot: true },
      { id: 'scarabee-loupe', titre: 'Le scarabée à la loupe', couleur: '#6b4a1a', bientot: true },
      { id: 'metamorphose', titre: 'La métamorphose', couleur: '#7a5a22', bientot: true },
      { id: 'records-insectes', titre: 'Les records des insectes', couleur: '#4a3010', bientot: true },
      { id: 'compter-insectes', titre: 'Compter ce qu\'on ne peut pas compter', couleur: '#5f4a20', bientot: true },
      { id: 'pas-de-geant', titre: 'Pourquoi pas de scarabée géant ?', couleur: '#3f2a0a', bientot: true },
      { id: 'couleurs-insectes', titre: 'Des couleurs sans peinture', couleur: '#2a6a3a', bientot: true },
      { id: 'bousier-etoiles', titre: 'Le bousier et la Voie lactée', couleur: '#2a2a40', bientot: true },
      { id: 'bombardier', titre: 'Le scarabée bombardier', couleur: '#8a3a12', bientot: true },
    ] },
    { titre: '🍄 Les champignons', livres: [
      { id: 'mycelium', titre: 'Le réseau sous la forêt', couleur: '#6a2f2f', icone: '🍄', bientot: true },
      { id: 'sporee', titre: 'Des milliards de spores', couleur: '#7a3a30', bientot: true },
      { id: 'ni-plante-ni-animal', titre: 'Ni plante ni animal', couleur: '#5a3a3a', bientot: true },
      { id: 'decomposeurs', titre: 'Les recycleurs de la forêt', couleur: '#6a4a3a', bientot: true },
      { id: 'ronds-sorcieres', titre: 'Les ronds de sorcières', couleur: '#5a4a2a', bientot: true },
      { id: 'champignons-zombies', titre: 'Les champignons zombies', couleur: '#4a3a2a', bientot: true },
      { id: 'securite-champignons', titre: 'On ne goûte jamais', couleur: '#8a2a2a', bientot: true },
    ] },
  ],
};
