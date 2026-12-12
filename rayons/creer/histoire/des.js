// SPDX-License-Identifier: LGPL-3.0-or-later
// Les dés à histoires : un héros, un lieu, un problème, un objet magique, tirés au hasard (on peut bloquer un dé).
export const FACES = {
  heros: { titre: '🧒 Un héros', faces: ['une lapine curieuse', 'un robot qui a peur du noir', 'une princesse inventrice', 'un dragon trop petit', 'un pirate qui a le mal de mer', 'une grand-mère championne de skate', 'un chat détective', 'une fourmi qui veut voir le monde'] },
  lieu: { titre: '🗺️ Un lieu', faces: ['sur une île qui flotte dans le ciel', 'dans une bibliothèque géante', 'au fond du jardin', 'dans une station sur la Lune', 'dans une forêt où il neige en été', 'près d\'un marché de nuit', 'sur un bateau-cirque', 'dans une ville au milieu des nuages'] },
  probleme: { titre: '⚡ Un problème', faces: ['quelqu\'un a volé toutes les couleurs', 'la clé du coffre est perdue', 'il ne reste qu\'un jour avant la fête', 'son meilleur ami ne lui parle plus', 'une tempête approche', 'la carte au trésor est à moitié effacée', 'personne ne veut le croire', 'la machine à bonbons s\'est détraquée'] },
  objet: { titre: '✨ Un objet magique', faces: ['un parapluie qui vole', 'une craie qui rend réel ce qu\'on dessine', 'une boussole qui montre ce qu\'on désire', 'des bottes qui font des pas de géant', 'un coquillage qui répond aux questions', 'une lampe qui éclaire le passé', 'un sac sans fond', 'une clé qui ouvre toutes les portes'] },
};
export const ORDRE_DES = ['heros', 'lieu', 'probleme', 'objet'];

/** Tire une face par dé (sauf les dés bloqués) ; hasard() renvoie un nombre dans [0, 1[ */
export function lancerDes(actuel = {}, bloques = {}, hasard = Math.random) {
  const r = {};
  for (const d of ORDRE_DES) r[d] = bloques[d] && actuel[d] ? actuel[d] : FACES[d].faces[Math.floor(hasard() * FACES[d].faces.length)];
  return r;
}

/** Une amorce d'histoire avec les quatre tirages */
export function amorce(t) {
  return `Il était une fois ${t.heros}, qui vivait ${t.lieu}. Un jour, ${t.probleme}… Heureusement, il y avait ${t.objet}. Mais un objet magique ne règle pas tout tout seul ! Que va-t-il se passer ?`;
}
