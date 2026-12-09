// Rayon Atomes. Un livre « bientot: true » apparaît grisé tant qu'il n'est pas écrit.
export default {
  id: 'atomes',
  titre: 'Atomes',
  couleur: 'var(--rayon-atomes)',
  description: 'Les briques de tout ce qui existe : les assembler, et faire connaissance avec chacune.',
  planches: [
    { titre: 'Les atomes', livres: [
      { id: 'atelier-chimie', titre: 'L\'atelier de chimie', couleur: '#2a6fb0', gros: true, icone: '⚗️', url: 'gros-livres/atelier-chimie/', resume: 'Assembler des atomes comme des Lego, construire des molécules, des cristaux…' },
      { id: 'tableau', titre: 'Le tableau des 118 éléments', couleur: '#1f5a94', gros: true, icone: '🧪', bientot: true },
      { id: 'duel', titre: 'Le duel des éléments', couleur: '#3a7fc0', bientot: true },
      { id: 'qui-suis-je', titre: 'Qui suis-je ?', couleur: '#2a5f90', bientot: true },
    ] },
  ],
};
