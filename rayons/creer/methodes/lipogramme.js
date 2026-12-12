// SPDX-License-Identifier: LGPL-3.0-or-later
// Vérificateurs de contraintes (Oulipo) : le lipogramme (une lettre interdite) et la voyelle unique,
// plus les données des jeux de la planche : styles « à la Queneau », cadavre exquis, dés à histoires (inventés).

/** La lettre de base d'un caractère : é → e, Ç → c ; œ → oe, æ → ae */
export function base(c) {
  const l = c.toLowerCase();
  if (l === 'œ') return 'oe';
  if (l === 'æ') return 'ae';
  return l.normalize('NFD').replace(/[̀-ͯ]/g, '');
}

/** Positions des caractères qui contiennent la lettre interdite (accents compris) */
export function fautes(texte, lettre) {
  const L = base(lettre);
  const r = [];
  [...String(texte)].forEach((c, i) => { if (base(c).includes(L)) r.push({ i, c }); });
  return r;
}

export const mots = (t) => (String(t || '').match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu) || []).length;
export const reussi = (t, lettre, min = 8) => mots(t) >= min && fautes(t, lettre).length === 0;

const VOYELLES = ['a', 'e', 'i', 'o', 'u', 'y'];
/** Positions des voyelles autres que `voyelle` (pour écrire avec une seule voyelle, comme Les Revenentes) */
export function fautesVoyelleUnique(texte, voyelle) {
  const v = base(voyelle);
  const r = [];
  [...String(texte)].forEach((c, i) => { const b = base(c); if ([...b].some((x) => VOYELLES.includes(x) && x !== v)) r.push({ i, c }); });
  return r;
}
export const reussiVoyelle = (t, voyelle, min = 6) => mots(t) >= min && fautesVoyelleUnique(t, voyelle).length === 0;

/** Le texte en HTML, lettres fautives surlignées */
export function surligner(texte, positions, echapper) {
  const set = new Set(positions.map((p) => p.i));
  return [...String(texte)].map((c, i) => (set.has(i) ? `<mark>${echapper(c)}</mark>` : echapper(c))).join('').replace(/\n/g, '<br>');
}

// Les défis du lipogramme (du plus facile au plus dur)
export const DEFIS = [
  { id: 'w', type: 'lettre', lettre: 'w', min: 8, titre: 'Sans la lettre w', aide: 'Facile : le w est rare en français. Pour s\'échauffer !' },
  { id: 'a', type: 'lettre', lettre: 'a', min: 8, titre: 'Sans la lettre a', aide: 'Plus dur : adieu « la », « avoir », « chat »…' },
  { id: 'e', type: 'lettre', lettre: 'e', min: 8, titre: 'Sans la lettre e', aide: 'Le défi de Perec ! Adieu « le », « de », « est »…' },
  { id: 've', type: 'voyelle', lettre: 'e', min: 6, titre: 'Seulement la voyelle e', aide: 'Le défi des Revenentes : aucune autre voyelle que e.' },
];

// « Exercices de style » à notre façon : une petite histoire (inventée), racontée de plusieurs manières
export const STYLES = [
  { id: 'normal', titre: '📖 Simplement', texte: 'Ce matin, sur le trottoir, un escargot a doublé une tortue. La tortue a éclaté de rire et l\'a félicité.' },
  { id: 'telegramme', titre: '📠 En télégramme', texte: 'Matin. Trottoir. Escargot double tortue. Tortue rit. Félicitations. STOP.' },
  { id: 'robot', titre: '🤖 Comme un robot', texte: 'RAPPORT 07 H 12. ESCARGOT : VITESSE SUPÉRIEURE À TORTUE. TORTUE : RIRE DÉTECTÉ. CONCLUSION : AMITIÉ PROBABLE.' },
  { id: 'exagere', titre: '🎺 En exagérant', texte: 'Ce matin-là, le plus incroyable dépassement de tous les temps a eu lieu : un escargot, rapide comme l\'éclair, a laissé une tortue sur place ! Elle a ri si fort que toute la rue a tremblé.' },
  { id: 'question', titre: '❓ Que des questions', texte: 'Était-ce le matin ? Sur le trottoir ? Un escargot pouvait-il vraiment doubler une tortue ? Et pourquoi la tortue riait-elle en le félicitant ?' },
  { id: 'tortue', titre: '🐢 Racontée par la tortue', texte: 'Je me promenais tranquillement quand j\'ai senti quelqu\'un me dépasser. Un escargot ! J\'ai ri de bon cœur : pour une fois, je n\'étais pas la plus lente.' },
];

// Le cadavre exquis, version « phrase » : sujet – verbe – complément, et un petit bout en plus
export const PARTIES_CADAVRE = [
  { titre: 'Qui ?', aide: 'Un nom et un adjectif : « Le gentil dragon », « Une girafe pressée »' },
  { titre: 'Fait quoi ?', aide: 'Un verbe : « mange », « chatouille », « repeint »' },
  { titre: 'Quoi ou qui ?', aide: 'La suite : « un nuage à la vanille », « le roi des pingouins »' },
  { titre: 'Comment ou où ?', aide: 'Pour finir : « en chantant », « sous la mer », « le mardi »' },
];

// Les dés à histoires : chaque dé a 6 faces (images à interpréter librement)
export const DES = [
  ['🏰', '🌋', '🏝️', '🌲', '🏙️', '🚀'],
  ['🐉', '🦊', '🐢', '🤖', '🧙', '👧'],
  ['🔑', '🗺️', '🎁', '📜', '🥚', '💎'],
  ['🌧️', '🌙', '☀️', '❄️', '🌈', '🌪️'],
  ['😱', '😂', '😴', '🤔', '😡', '🥰'],
  ['🚪', '🌉', '🕳️', '🛶', '⛵', '🎈'],
  ['🎂', '🍕', '🍎', '🧁', '🍯', '🥕'],
  ['🎵', '📚', '🎨', '⚽', '🎭', '🔭'],
  ['⏰', '💡', '🧲', '🕯️', '🔔', '🎩'],
];
