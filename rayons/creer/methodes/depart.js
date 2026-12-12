// SPDX-License-Identifier: LGPL-3.0-or-later
// « Partir du début et déambuler » : les points de départ (Et si… ?, un personnage, un lieu, une image),
// le dé des surprises, les astuces quand on est bloqué et l'atelier de réécriture. Tout est inventé pour le livre.

export const ET_SI = [
  'Et si les nuages pouvaient parler, mais seulement aux enfants ?',
  'Et si ton ombre partait se promener toute seule ?',
  'Et si un escargot voulait gagner une course ?',
  'Et si la bibliothèque s\'ouvrait la nuit… pour les livres eux-mêmes ?',
  'Et si un dragon avait peur du noir ?',
  'Et si tu te réveillais grand comme une fourmi ?',
  'Et si la mer disparaissait pendant une journée ?',
  'Et si un robot voulait devenir jardinier ?',
  'Et si ta maison pouvait marcher ?',
  'Et si les couleurs s\'échappaient d\'un tableau ?',
  'Et si la Lune perdait ses clés ?',
  'Et si un chat devenait maire de la ville ?',
];

export const PERSONNAGES = {
  qui: ['une petite inventrice', 'un vieux phare', 'un hérisson timide', 'une girafe astronaute', 'un garçon qui collectionne les cailloux', 'une sorcière qui rate tous ses sorts'],
  veut: ['voir la neige pour la première fois', 'retrouver son meilleur ami', 'gagner le grand concours de gâteaux', 'apprendre à nager', 'construire une fusée en carton', 'rendre un trésor à son vrai propriétaire'],
  mais: ['il a très peur du noir', 'personne ne la croit', 'il n\'a que trois jours', 'une tempête approche', 'elle a perdu la carte', 'son rival triche'],
};

// Des images à décrire (dessinées en SVG pour le livre)
export const IMAGES = [
  { id: 'arbre', titre: 'La porte dans l\'arbre', svg: `<svg viewBox="0 0 200 140" class="em-dessin" role="img" aria-label="Une petite porte ronde dans un grand arbre">
      <rect width="200" height="140" fill="#cfe8c8"/><path d="M0 120 H200 V140 H0z" fill="#7ab55c"/>
      <path d="M80 125 Q86 70 70 30 Q100 10 130 30 Q114 70 120 125z" fill="#8a5a33"/>
      <circle cx="100" cy="28" r="45" fill="#4f9a45" opacity=".9"/><circle cx="62" cy="40" r="26" fill="#5fb55a"/><circle cx="140" cy="38" r="28" fill="#5fb55a"/>
      <path d="M92 125 V102 a8 8 0 0 1 16 0 V125z" fill="#f2b134" stroke="#5e3a1f" stroke-width="2"/><circle cx="104" cy="114" r="1.6" fill="#5e3a1f"/>
      <rect x="96" y="96" width="8" height="5" rx="1" fill="#fff8c4" stroke="#5e3a1f"/></svg>` },
  { id: 'phare', titre: 'Le phare et le ballon', svg: `<svg viewBox="0 0 200 140" class="em-dessin" role="img" aria-label="Un phare au bord de la mer et un ballon rouge qui s'envole">
      <rect width="200" height="140" fill="#ffd9a8"/><circle cx="160" cy="40" r="16" fill="#ffef9a"/>
      <path d="M0 105 Q50 98 100 105 T200 103 V140 H0z" fill="#4f8fd1"/>
      <path d="M40 105 L48 40 H64 L72 105z" fill="#fff" stroke="#b8432f" stroke-width="2"/><path d="M44 72 H68 M46 56 H66 M42 88 H70" stroke="#b8432f" stroke-width="6"/>
      <rect x="47" y="30" width="18" height="10" fill="#fff3a0" stroke="#2b2620"/><path d="M45 30 L56 20 L67 30z" fill="#b8432f"/>
      <ellipse cx="130" cy="58" rx="11" ry="14" fill="#e2453c"/><path d="M130 72 q-4 14 4 28" stroke="#2b2620" fill="none"/></svg>` },
  { id: 'escalier', titre: 'L\'escalier dans les nuages', svg: `<svg viewBox="0 0 200 140" class="em-dessin" role="img" aria-label="Un escalier qui monte dans les nuages">
      <rect width="200" height="140" fill="#cde7fb"/>
      ${[0, 1, 2, 3, 4, 5, 6].map((i) => `<rect x="${30 + i * 18}" y="${120 - i * 14}" width="22" height="8" rx="2" fill="#b07a48" stroke="#5e3a1f"/>`).join('')}
      <g fill="#fff"><circle cx="150" cy="30" r="16"/><circle cx="170" cy="34" r="14"/><circle cx="132" cy="36" r="12"/><circle cx="60" cy="40" r="10"/><circle cx="74" cy="42" r="12"/></g>
      <path d="M150 22 l2 5 5 0 -4 3 2 5 -5 -3 -5 3 2 -5 -4 -3 5 0z" fill="#f2b134"/></svg>` },
];

// Le dé des surprises : six faces, chacune pousse l'histoire dans une direction
export const SURPRISES = [
  { emoji: '🌩️', titre: 'Un problème arrive', aide: 'Quelque chose tourne mal. Quoi ? Qui doit réagir ?' },
  { emoji: '🚪', titre: 'Quelqu\'un arrive', aide: 'Un nouveau personnage entre. Ami ? Rival ? Mystérieux ?' },
  { emoji: '🔑', titre: 'On trouve un objet', aide: 'Un objet apparaît. À quoi pourrait-il servir plus tard ?' },
  { emoji: '🤫', titre: 'Un secret est révélé', aide: 'On apprend quelque chose qu\'on ne savait pas. Ça change quoi ?' },
  { emoji: '🧭', titre: 'On change de lieu', aide: 'L\'histoire part ailleurs. Où ? Comment y arrive-t-on ?' },
  { emoji: '💭', titre: 'Le héros change d\'avis', aide: 'Le héros décide de faire autrement. Pourquoi ?' },
];

// Quand on est bloqué
export const ASTUCES = [
  'Demande-toi ce que veut ton héros en ce moment, puis place un obstacle sur son chemin.',
  'Lance le dé des surprises et obéis-lui, même si ça te paraît bizarre.',
  'Écris trois suites possibles, toutes différentes, puis garde celle qui te fait le plus envie.',
  'Saute le passage difficile : écris « [ici, ils traversent la forêt] » et passe à la scène suivante.',
  'Pense à une fin possible, même floue : ça donne une direction (le livre « Partir de la fin » peut t\'aider).',
  'Relis le début : un détail oublié peut devenir important maintenant.',
  'Change de point de vue : raconte la scène du côté d\'un autre personnage.',
  'Fais une pause, va marcher : les idées arrivent souvent quand on ne les cherche pas.',
];

// L'atelier de réécriture : une phrase plate, et des outils qui la transforment
export const REECRITURE = {
  depart: 'Le chat est allé dans le jardin. Il a vu un oiseau. Il était content.',
  outils: [
    { id: 'sens', titre: '👃 Ajouter un sens', aide: 'Ce qu\'on voit, entend, sent, touche, goûte.', texte: 'Le chat est allé dans le jardin, où l\'herbe mouillée sentait la menthe. Il a vu un oiseau. Il était content.' },
    { id: 'verbe', titre: '🎯 Un verbe plus précis', aide: '« est allé » ou « a vu » vont partout. Un verbe précis montre COMMENT.', texte: 'Le chat s\'est glissé dans le jardin, où l\'herbe mouillée sentait la menthe. Il a repéré un oiseau. Il était content.' },
    { id: 'montrer', titre: '🎬 Montrer au lieu de dire', aide: 'Au lieu d\'écrire « il était content », montre ce qu\'il fait.', texte: 'Le chat s\'est glissé dans le jardin, où l\'herbe mouillée sentait la menthe. Il a repéré un oiseau. Sa queue s\'est mise à frétiller.' },
    { id: 'couper', titre: '✂️ Couper ce qui ne sert pas', aide: 'Chaque mot doit mériter sa place.', texte: 'Le chat s\'est glissé dans le jardin. L\'herbe mouillée sentait la menthe. Un oiseau ! Sa queue s\'est mise à frétiller.' },
  ],
};
