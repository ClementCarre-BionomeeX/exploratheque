// SPDX-License-Identifier: LGPL-3.0-or-later
// La méthode du flocon (d'après Randy Ingermanson), version simplifiée en 5 étapes :
// une phrase → un paragraphe (situation, trois problèmes, une fin) → les personnages → chaque phrase devient un paragraphe
// → les cartes de scènes rangées en début / milieu / fin.

export const ETAPES = [
  { id: 'phrase', titre: 'Une phrase', icone: '1️⃣' },
  { id: 'paragraphe', titre: 'Un paragraphe', icone: '2️⃣' },
  { id: 'personnages', titre: 'Les personnages', icone: '3️⃣' },
  { id: 'developpe', titre: 'Tout développer', icone: '4️⃣' },
  { id: 'scenes', titre: 'Les scènes', icone: '5️⃣' },
];
export const PHRASES_PARAGRAPHE = [
  { titre: 'Au début…', aide: 'La situation : qui, où, et ce que le héros veut.' },
  { titre: 'Premier problème', aide: 'Quelque chose empêche le héros d\'avoir ce qu\'il veut.' },
  { titre: 'Deuxième problème', aide: 'Ça se complique encore.' },
  { titre: 'Troisième problème', aide: 'Le pire moment : on croit que tout est perdu.' },
  { titre: 'La fin', aide: 'Comment ça se termine.' },
];
export const PARTIES = ['debut', 'milieu', 'fin'];
export const MOTS_MAX = 15;
// Mots qui commencent souvent une phrase (ce ne sont pas des prénoms)
const DEBUTS_COURANTS = new Set(['un', 'une', 'le', 'la', 'les', 'l', 'des', 'deux', 'trois', 'quatre', 'mon', 'ma', 'mes', 'ton', 'ta', 'son', 'sa', 'ses', 'notre', 'leur', 'ce', 'cet', 'cette', 'ces', 'il', 'elle', 'ils', 'elles', 'on', 'nous', 'quand', 'dans', 'au', 'aux', 'après', 'avant', 'pendant', 'tout', 'toute', 'tous', 'chaque', 'grâce', 'depuis', 'si', 'lorsque', 'sur', 'sous', 'en', 'à', 'pour', 'avec', 'malgré', 'loin', 'près', 'quelque', 'plusieurs', 'personne', 'demain', 'hier', 'aujourd', 'là', 'ici', 'jamais', 'toujours', 'parfois', 'soudain', 'alors', 'mais', 'et', 'or', 'puis', 'ensuite', 'enfin', 'votre', 'vos', 'nos', 'leurs', 'quel', 'quelle', 'certains', 'certaines', 'aucun', 'aucune', 'cela', 'ça', 'qui', 'que', 'comment', 'pourquoi', 'où']);

let compteur = 0;
const nouvelId = () => `s${Date.now().toString(36)}${(compteur++).toString(36)}`;

export function nouveauFlocon() {
  return { phrase: '', paragraphe: ['', '', '', '', ''], personnages: [], developpe: ['', '', '', '', ''], scenes: [] };
}

export function normaliserFlocon(f) {
  const v = nouveauFlocon();
  if (!f || typeof f !== 'object') return v;
  v.phrase = typeof f.phrase === 'string' ? f.phrase : '';
  for (const cle of ['paragraphe', 'developpe']) if (Array.isArray(f[cle])) v[cle] = [0, 1, 2, 3, 4].map((i) => String(f[cle][i] || ''));
  if (Array.isArray(f.personnages)) v.personnages = f.personnages.filter((p) => p && typeof p === 'object').map((p) => ({ nom: String(p.nom || ''), veut: String(p.veut || ''), obstacle: String(p.obstacle || ''), change: String(p.change || '') }));
  if (Array.isArray(f.scenes)) v.scenes = f.scenes.filter((s) => s && typeof s.texte === 'string').map((s) => ({ id: String(s.id || nouvelId()), texte: s.texte, partie: PARTIES.includes(s.partie) ? s.partie : 'milieu' }));
  return v;
}

const plein = (t) => typeof t === 'string' && t.trim().length > 0;
const faite = {
  phrase: (d) => plein(d.phrase),
  paragraphe: (d) => d.paragraphe.every(plein),
  personnages: (d) => d.personnages.some((p) => plein(p.nom) && plein(p.veut)),
  developpe: (d) => d.developpe.every(plein),
  scenes: (d) => d.scenes.filter((s) => plein(s.texte)).length >= 3,
};
export const etapeFaite = (d, id) => faite[id](d);
/** Nombre d'étapes faites à la suite depuis la première (le flocon grandit d'autant) */
export function etapesFaites(d) {
  let n = 0;
  for (const e of ETAPES) { if (!faite[e.id](d)) break; n++; }
  return n;
}

export const compterMots = (t) => (String(t || '').match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu) || []).length;

/** Les conseils d'Ingermanson pour la phrase : courte, sans prénom */
export function conseilsPhrase(t) {
  const n = compterMots(t);
  const tous = String(t || '').trim().split(/\s+/);
  const premier = (tous[0] || '').replace(/[^\p{L}'’]/gu, '');
  const prenoms = tous.slice(1).filter((m) => /^[A-ZÀ-Ý][a-zà-ÿ]/.test(m));
  if (/^[A-ZÀ-Ý][a-zà-ÿ]/.test(premier) && !DEBUTS_COURANTS.has(premier.toLowerCase().replace(/['’].*$/, ''))) prenoms.unshift(premier);
  return [
    { ok: n > 0 && n < MOTS_MAX, texte: `Moins de ${MOTS_MAX} mots (tu en as ${n})` },
    { ok: n > 0 && prenoms.length === 0, texte: prenoms.length ? `Pas de prénom : « ${prenoms[0].replace(/[^\p{L}]/gu, '')} » → dis plutôt qui c'est (« une petite fille »…)` : 'Pas de prénom, mais qui c\'est (« un hérisson timide »)' },
  ];
}

export function ajouterScene(d, texte, partie = 'milieu') {
  const s = { id: nouvelId(), texte: String(texte || ''), partie: PARTIES.includes(partie) ? partie : 'milieu' };
  d.scenes.push(s);
  return s;
}
export function deplacerScene(d, id, partie) { const s = d.scenes.find((x) => x.id === id); if (s && PARTIES.includes(partie)) s.partie = partie; }
export function retirerScene(d, id) { d.scenes = d.scenes.filter((s) => s.id !== id); }
/** Monte (-1) ou descend (+1) une scène à l'intérieur de sa partie */
export function bougerScene(d, id, sens) {
  const s = d.scenes.find((x) => x.id === id);
  if (!s) return;
  const memes = d.scenes.filter((x) => x.partie === s.partie);
  const j = memes.indexOf(s) + sens;
  if (j < 0 || j >= memes.length) return;
  const a = d.scenes.indexOf(s), b = d.scenes.indexOf(memes[j]);
  [d.scenes[a], d.scenes[b]] = [d.scenes[b], d.scenes[a]];
}
export const scenesTriees = (d) => PARTIES.flatMap((p) => d.scenes.filter((s) => s.partie === p));

/** Des scènes de départ tirées du paragraphe développé (une par phrase), pour ne pas partir de rien */
export function scenesDepuisParagraphe(d) {
  const parts = ['debut', 'milieu', 'milieu', 'milieu', 'fin'];
  let n = 0;
  d.paragraphe.forEach((t, i) => { if (plein(t) && !d.scenes.some((s) => s.texte === t)) { ajouterScene(d, t, parts[i]); n++; } });
  return n;
}

export function enTexte(d) {
  const l = ['MON FLOCON', '', `1. En une phrase : ${d.phrase}`, '', '2. En un paragraphe :', ...d.paragraphe.filter(plein).map((t) => `   ${t}`), ''];
  if (d.personnages.length) l.push('3. Les personnages :', ...d.personnages.map((p) => `   - ${p.nom} : veut ${p.veut}${p.obstacle ? ` ; mais ${p.obstacle}` : ''}${p.change ? ` ; à la fin, ${p.change}` : ''}`), '');
  if (d.developpe.some(plein)) l.push('4. Développé :', ...d.developpe.filter(plein).map((t) => `   ${t}`), '');
  if (d.scenes.length) l.push('5. Les scènes :', ...scenesTriees(d).map((s, i) => `   ${i + 1}. [${s.partie}] ${s.texte}`));
  return l.join('\n');
}

// Un flocon d'exemple (inventé)
export const EXEMPLE = {
  phrase: 'Une petite fille veut apprendre à voler avec les oies sauvages.',
  paragraphe: [
    'Au bord d\'un lac, une petite fille rêve de partir avec les oies quand elles migrent vers le sud.',
    'Elle se fabrique des ailes en carton, mais elles se déchirent au premier essai.',
    'Une vieille oie accepte de l\'aider, mais les oies partent dans trois jours.',
    'La veille du départ, une tempête casse son dernier modèle et elle croit que tout est fini.',
    'Avec l\'aide de son grand-père, elle vole en montgolfière à côté des oies, et leur dit au revoir dans le ciel.',
  ],
  personnages: [
    { nom: 'La petite fille (Alma)', veut: 'voler avec les oies', obstacle: 'les humains n\'ont pas d\'ailes', change: 'elle apprend à demander de l\'aide' },
    { nom: 'La vieille oie', veut: 'que la troupe parte à l\'heure', obstacle: 'elle s\'attache à la petite fille', change: 'elle promet de revenir au printemps' },
  ],
  developpe: [
    'Alma passe ses journées au bord du lac. Elle connaît chaque oie par son cri. Quand l\'automne arrive, elle sait qu\'elles vont partir, et elle veut partir avec elles.',
    'Elle dessine des plans, découpe des cartons, colle des plumes trouvées. Elle saute du haut d\'une souche : les ailes se plient, et elle tombe dans l\'herbe molle.',
    'Une vieille oie l\'a vue tomber. Elle lui montre comment les oies volent en V, pour se reposer les unes derrière les autres. Mais elle prévient : dans trois jours, la troupe s\'envole.',
    'Alma construit un nouveau modèle, plus grand. La nuit avant le départ, le vent souffle si fort qu\'il emporte les ailes dans le lac. Alma pleure dans la cabane.',
    'Son grand-père a tout vu. Au matin, il gonfle la vieille montgolfière de la fête du village. Ils s\'élèvent à côté du V des oies, et la vieille oie crie trois fois pour dire au revoir.',
  ],
  scenes: [
    { texte: 'Alma au bord du lac, elle écoute les oies.', partie: 'debut' },
    { texte: 'Les ailes en carton se plient : chute dans l\'herbe.', partie: 'debut' },
    { texte: 'La vieille oie explique le vol en V.', partie: 'milieu' },
    { texte: 'La tempête emporte les ailes.', partie: 'milieu' },
    { texte: 'Grand-père sort la montgolfière.', partie: 'fin' },
    { texte: 'Au revoir dans le ciel.', partie: 'fin' },
  ],
};
export function floconExemple() {
  const d = normaliserFlocon(JSON.parse(JSON.stringify(EXEMPLE)));
  return d;
}
