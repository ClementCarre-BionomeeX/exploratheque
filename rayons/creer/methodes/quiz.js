// SPDX-License-Identifier: LGPL-3.0-or-later
// Le quiz « Quel écrivain es-tu ? » : pas de bonne réponse, juste une position entre jardinier (0) et architecte (100).
// p = -1 : plutôt jardinier ; p = +1 : plutôt architecte ; p = 0 : entre les deux.

export const QUESTIONS = [
  { texte: 'Tu pars en balade dans une forêt que tu ne connais pas. Tu…', reponses: [
    { t: '🗺️ regardes la carte et choisis ton chemin avant de partir', p: 1 },
    { t: '🌲 suis le sentier qui a l\'air le plus mystérieux', p: -1 },
    { t: '🧭 choisis où tu veux arriver, et tu improvises en route', p: 0 },
  ] },
  { texte: 'Tu construis quelque chose en briques. Tu…', reponses: [
    { t: '📐 dessines ou imagines tout l\'objet avant de poser la première brique', p: 1 },
    { t: '🧱 commences à empiler et tu vois ce que ça devient', p: -1 },
  ] },
  { texte: 'Quand tu racontes une histoire à quelqu\'un, tu sais comment elle finit…', reponses: [
    { t: '🏁 dès le début, sinon je ne commence pas', p: 1 },
    { t: '✨ pas du tout : je la découvre en la racontant', p: -1 },
    { t: '🤔 à peu près, mais ça change souvent en route', p: 0 },
  ] },
  { texte: 'Un personnage de ton histoire fait soudain quelque chose que tu n\'avais pas prévu. Tu…', reponses: [
    { t: '😃 adores ça : c\'est le meilleur moment !', p: -1 },
    { t: '✏️ reviens à ton plan, ou tu changes le plan pour que tout reste solide', p: 1 },
  ] },
  { texte: 'Ce que tu aimes le plus dans l\'écriture, c\'est…', reponses: [
    { t: '🧩 que tout s\'emboîte parfaitement, comme un puzzle', p: 1 },
    { t: '🎁 les surprises, même pour toi', p: -1 },
    { t: '🎨 un peu les deux', p: 0 },
  ] },
  { texte: 'Avant d\'écrire, une liste des scènes (des moments) de l\'histoire, c\'est…', reponses: [
    { t: '📋 super utile, j\'aime savoir où je vais', p: 1 },
    { t: '😴 ennuyeux : j\'ai envie d\'écrire tout de suite', p: -1 },
  ] },
  { texte: 'Tu es bloqué au milieu de ton histoire. Ce qui t\'aide le plus :', reponses: [
    { t: '🔙 relire mon plan pour voir quelle est la prochaine étape', p: 1 },
    { t: '🎲 inventer une surprise et voir ce qui se passe', p: -1 },
    { t: '💬 en parler à quelqu\'un', p: 0 },
  ] },
];

export const PROFILS = [
  { id: 'jardinier', max: 35, titre: '🌱 Plutôt jardinier', texte: 'Tu aimes planter une idée et la regarder pousser. Ton histoire te surprend, et c\'est ce qui te plaît. Pour ne pas te perdre en route, garde une petite idée de la fin quelque part (même floue), et n\'aie pas peur de réécrire après.' },
  { id: 'melange', max: 65, titre: '🌱📐 Un peu des deux', texte: 'Tu prévois certaines choses et tu en découvres d\'autres en écrivant. C\'est le cas de beaucoup d\'écrivains ! Tu peux choisir ta fin à l\'avance et improviser le chemin, ou l\'inverse.' },
  { id: 'architecte', max: 101, titre: '📐 Plutôt architecte', texte: 'Tu aimes savoir où tu vas avant de commencer : un plan solide, une fin choisie, des indices bien placés. Laisse quand même une porte ouverte aux surprises : un bon plan peut changer en route.' },
];

/** Position de 0 (tout jardinier) à 100 (tout architecte), à partir des p choisis */
export function position(choix) {
  const p = choix.filter((x) => typeof x === 'number');
  if (!p.length) return 50;
  return Math.round(50 + 50 * p.reduce((a, b) => a + b, 0) / p.length);
}
export function profil(choix) {
  const x = position(choix);
  return PROFILS.find((p) => x < p.max);
}
