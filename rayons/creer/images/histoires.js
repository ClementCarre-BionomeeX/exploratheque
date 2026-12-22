// SPDX-License-Identifier: LGPL-3.0-or-later
// « Raconter en images » : les histoires à découper, le dessin d'une case selon le plan choisi, et le passage
// d'un découpage (liste de cases) à un document BD (rayons/creer/bd/format.js) que l'atelier ouvre par #bd=….
// Module sans DOM : tests/creer-raconter-images-check.mjs l'importe dans Node.
import { FORMAT, VERSION, MARGE, GOUTTIERE, A4, couperTexte } from '../bd/format.js';

// ------------------------------------------------------------------ Les héros (les mêmes que dans « Comment marche une BD »)
export const LOU = { id: 'lou', nom: 'Lou', cheveux: 'couettes', couleurCheveux: '#b5652e', habits: 'salopette', couleurHabits: '#e8536a', peau: '#f6c69c', yeux: 'grands' };
export const TOM = { id: 'tom', nom: 'Tom', cheveux: 'herisses', couleurCheveux: '#2b2620', habits: 'pull', couleurHabits: '#2f86c4', peau: '#a86b42', accessoire: 'lunettes' };
/** Largeur / hauteur de la boîte d'un personnage (viewBox « -6 -8 112 170 » de format.js) */
export const RATIO = 112 / 170;
/** Centre du visage dans cette boîte (personnage.js : tête en 50, 42) */
const VISAGE = { x: 56 / 112, y: 50 / 170 };

// ------------------------------------------------------------------ Les plans
export const PLANS = [
  { id: 'large', nom: 'Plan large', icone: '🏞️', court: 'Large', dit: 'On voit tout le décor : on comprend <b>où</b> on est.' },
  { id: 'moyen', nom: 'Plan moyen', icone: '🧍', court: 'Moyen', dit: 'Le personnage en entier, de la tête aux pieds : on voit ce qu\'il <b>fait</b>.' },
  { id: 'gros', nom: 'Gros plan', icone: '🙂', court: 'Gros', dit: 'Le visage remplit la case : on voit ce qu\'il <b>ressent</b>.' },
];
export const PLAN = Object.fromEntries(PLANS.map((p) => [p.id, p]));

export const EXPRESSIONS = [['joyeux', '😄 Joyeux'], ['triste', '😢 Triste'], ['surpris', '😮 Surpris'], ['fache', '😠 Fâché'], ['peur', '😨 Peur'], ['neutre', '🙂 Calme']];
export const NOM_EXPRESSION = { joyeux: 'joyeuse', triste: 'triste', surpris: 'surprise', fache: 'fâchée', peur: 'effrayée', neutre: 'calme' };

export const TYPES_TEXTE = [
  { id: 'recitatif', nom: '📜 Récitatif' }, { id: 'parole', nom: '💬 Bulle' }, { id: 'pensee', nom: '💭 Pensée' },
  { id: 'cri', nom: '🗯️ Cri' }, { id: 'onomatopee', nom: '💥 Bruit' },
];

export const QUI = [['lou', '👧 Lou'], ['tom', '👦 Tom'], ['deux', '👧👦 Les deux'], ['personne', '🚫 Personne']];

// ------------------------------------------------------------------ Les histoires
// Chaque phrase : role 'cle' (un moment où l'histoire change : il lui faut une case), 'bonus' (on peut lui donner une
// case, ou pas), 'detail' (le dessin le montre déjà, ou ça ne fait pas avancer l'histoire).
// etape : l'étape du schéma narratif (livre « Le chemin d'une histoire »).
// moment : de quoi dessiner la case (décor, acteurs, objets, textes), plan conseillé et pourquoi.
//   acteurs : [{ qui, expression, x (centre, fraction de la largeur), miroir }]
//   objets  : [{ nom (autocollant), x, y (centre, fractions), t (taille, fraction du petit côté), gros (visible en gros plan) }]
//   vedette : 'objet' → le gros plan montre le premier objet (sinon le premier acteur)
//   textes  : [{ type: 'recitatif'|'parole'|'pensee'|'cri'|'chuchote'|'onomatopee', texte, qui (index de l'acteur qui parle) }]
export const HISTOIRES = [
  {
    id: 'ballon', titre: 'Le ballon envolé', icone: '🎈',
    phrases: [
      { id: 'b1', role: 'cle', etape: 'si', texte: 'Un matin, Lou joue au parc avec son ballon rouge.',
        dit: 'Le début : on rencontre Lou, on voit où elle est et ce qu\'elle aime.',
        moment: { decor: 'foret', acteurs: [{ qui: 'lou', expression: 'joyeux', x: 0.38 }], objets: [{ nom: 'ballon', x: 0.66, y: 0.34, t: 0.3 }, { nom: 'soleil', x: 0.88, y: 0.14, t: 0.2 }],
          textes: [{ type: 'recitatif', texte: 'Un matin, au parc…' }], plan: 'large', pourquoi: 'C\'est le début : un plan large montre où on est.' } },
      { id: 'b2', role: 'detail', texte: 'Lou porte sa salopette rose, celle qu\'elle préfère.',
        dit: 'Un détail : on voit déjà sa salopette dans toutes les cases. Pas besoin d\'une case rien que pour ça.',
        moment: { decor: 'foret', acteurs: [{ qui: 'lou', expression: 'joyeux', x: 0.5 }], objets: [], textes: [], plan: 'moyen', pourquoi: 'Un plan moyen montre ses habits en entier.' } },
      { id: 'b3', role: 'cle', etape: 'ep', texte: 'Soudain, un coup de vent emporte le ballon !',
        dit: 'L\'élément perturbateur : tout change d\'un coup. Il lui faut sa case !',
        moment: { decor: 'foret', acteurs: [{ qui: 'lou', expression: 'surpris', x: 0.3 }], objets: [{ nom: 'ballon', x: 0.78, y: 0.2, t: 0.24, gros: true }, { nom: 'vitesse', x: 0.58, y: 0.32, t: 0.2 }],
          textes: [{ type: 'onomatopee', texte: 'FFFOUU' }, { type: 'cri', texte: 'Mon ballon !', qui: 0 }], plan: 'large', pourquoi: 'Un plan large montre le ballon qui s\'éloigne loin de Lou.' } },
      { id: 'b4', role: 'bonus', etape: 'pe', texte: 'Le ballon monte, monte, au-dessus des toits.',
        dit: 'Tu peux lui donner une case, ou pas : la case suivante montre déjà le ballon très haut.',
        moment: { decor: 'ville', acteurs: [], vedette: 'objet', objets: [{ nom: 'ballon', x: 0.5, y: 0.22, t: 0.26, gros: true }], textes: [{ type: 'recitatif', texte: 'Plus haut que les toits…' }],
          plan: 'large', pourquoi: 'Un plan large montre combien le ballon est haut au-dessus de la ville.' } },
      { id: 'b5', role: 'bonus', etape: 'pe', texte: 'Lou a peur de ne jamais le revoir.',
        dit: 'Une émotion : on peut lui donner une case en gros plan, ou la montrer sur son visage dans une autre case.',
        moment: { decor: 'foret', acteurs: [{ qui: 'lou', expression: 'peur', x: 0.5 }], objets: [{ nom: 'sueur', x: 0.72, y: 0.3, t: 0.14, gros: true }],
          textes: [{ type: 'pensee', texte: 'Je ne le reverrai jamais…', qui: 0 }], plan: 'gros', pourquoi: 'Le gros plan montre sa peur sur son visage, sans l\'écrire.' } },
      { id: 'b6', role: 'cle', etape: 'pe', texte: 'Elle court derrière lui à travers toute la ville.',
        dit: 'Une péripétie : Lou agit pour retrouver son ballon.',
        moment: { decor: 'ville', acteurs: [{ qui: 'lou', expression: 'fache', x: 0.32 }], objets: [{ nom: 'ballon', x: 0.84, y: 0.14, t: 0.18 }, { nom: 'vitesse', x: 0.12, y: 0.62, t: 0.18 }, { nom: 'sueur', x: 0.46, y: 0.42, t: 0.1, gros: true }],
          textes: [{ type: 'cri', texte: 'Attends-moi !', qui: 0 }], plan: 'large', pourquoi: 'Un plan large montre toute la ville qu\'elle traverse en courant.' } },
      { id: 'b7', role: 'detail', texte: 'Elle passe devant une boulangerie qui sent bon le pain chaud.',
        dit: 'Joli détail, mais il ne fait pas avancer l\'histoire : on peut le glisser dans le décor d\'une autre case.',
        moment: { decor: 'ville', acteurs: [{ qui: 'lou', expression: 'joyeux', x: 0.5 }], objets: [], textes: [{ type: 'recitatif', texte: 'Ça sent le pain chaud…' }], plan: 'moyen', pourquoi: 'Un plan moyen montre Lou devant la boutique.' } },
      { id: 'b8', role: 'cle', etape: 'er', texte: 'Tom arrive avec son chien, qui bondit et attrape la ficelle !',
        dit: 'L\'élément de résolution : le problème est réglé. C\'est le grand moment !',
        moment: { decor: 'ville', acteurs: [{ qui: 'tom', expression: 'joyeux', x: 0.26 }], vedette: 'objet', objets: [{ nom: 'chien', x: 0.64, y: 0.6, t: 0.36, gros: true }, { nom: 'ballon', x: 0.7, y: 0.2, t: 0.2 }],
          textes: [{ type: 'onomatopee', texte: 'OUAF !' }], plan: 'moyen', pourquoi: 'Un plan moyen montre toute l\'action : Tom, le chien qui bondit, le ballon.' } },
      { id: 'b9', role: 'cle', etape: 'sf', texte: 'Lou serre son ballon et rit avec Tom.',
        dit: 'La situation finale : tout est calme à nouveau, et même mieux qu\'avant (Lou a un ami).',
        moment: { decor: 'foret', acteurs: [{ qui: 'lou', expression: 'joyeux', x: 0.32 }, { qui: 'tom', expression: 'joyeux', x: 0.72, miroir: true }], objets: [{ nom: 'ballon', x: 0.5, y: 0.22, t: 0.22 }, { nom: 'coeur', x: 0.55, y: 0.48, t: 0.1, gros: true }],
          textes: [{ type: 'parole', texte: 'Merci, Tom !', qui: 0 }], plan: 'moyen', pourquoi: 'Un plan moyen montre les deux amis ensemble.' } },
    ],
  },
  {
    id: 'chat', titre: 'Le chat de Tom', icone: '🐱',
    phrases: [
      { id: 'c1', role: 'cle', etape: 'si', texte: 'Tom a un chat roux, Moustache, qui adore dormir sur son lit.',
        dit: 'Le début : on rencontre Tom et Moustache.',
        moment: { decor: 'maison', acteurs: [{ qui: 'tom', expression: 'joyeux', x: 0.34 }], objets: [{ nom: 'chat', x: 0.7, y: 0.66, t: 0.3 }],
          textes: [{ type: 'recitatif', texte: 'Voici Tom et son chat, Moustache.' }], plan: 'moyen', pourquoi: 'Un plan moyen présente Tom et son chat en entier.' } },
      { id: 'c2', role: 'detail', texte: 'La couverture de Tom est pleine d\'étoiles.',
        dit: 'Un détail : on peut dessiner les étoiles sur la couverture, sans case à part.',
        moment: { decor: 'maison', acteurs: [], vedette: 'objet', objets: [{ nom: 'etoile', x: 0.5, y: 0.5, t: 0.3, gros: true }], textes: [], plan: 'gros', pourquoi: 'Un gros plan sur un objet montre un détail.' } },
      { id: 'c3', role: 'cle', etape: 'ep', texte: 'Un soir, Moustache n\'est plus là !',
        dit: 'L\'élément perturbateur : le chat a disparu.',
        moment: { decor: 'maison', acteurs: [{ qui: 'tom', expression: 'surpris', x: 0.42 }], objets: [{ nom: 'question', x: 0.76, y: 0.28, t: 0.2, gros: true }],
          textes: [{ type: 'recitatif', texte: 'Un soir…' }, { type: 'cri', texte: 'Moustache ?!', qui: 0 }], plan: 'gros', pourquoi: 'Le gros plan montre la surprise de Tom.' } },
      { id: 'c4', role: 'bonus', etape: 'pe', texte: 'Tom cherche sous le lit, dans le placard, partout.',
        dit: 'Tu peux lui donner une case, ou passer directement au jardin.',
        moment: { decor: 'maison', acteurs: [{ qui: 'tom', expression: 'neutre', x: 0.4 }], objets: [{ nom: 'sueur', x: 0.56, y: 0.34, t: 0.12, gros: true }],
          textes: [{ type: 'parole', texte: 'Pas sous le lit… pas dans le placard…', qui: 0 }], plan: 'moyen', pourquoi: 'Un plan moyen montre Tom qui fouille.' } },
      { id: 'c5', role: 'detail', texte: 'Tom porte son pyjama à rayures.',
        dit: 'Un détail : le dessin le montre, pas besoin d\'une case.',
        moment: { decor: 'maison', acteurs: [{ qui: 'tom', expression: 'neutre', x: 0.5 }], objets: [], textes: [], plan: 'moyen', pourquoi: 'Un plan moyen montre tout le pyjama.' } },
      { id: 'c6', role: 'cle', etape: 'pe', texte: 'Dans le jardin, il entend un petit « miaou » tout en haut d\'un arbre.',
        dit: 'Une péripétie : Tom trouve une piste.',
        moment: { decor: 'nuit', acteurs: [{ qui: 'tom', expression: 'surpris', x: 0.3 }], objets: [{ nom: 'chat', x: 0.76, y: 0.22, t: 0.2 }, { nom: 'lune', x: 0.92, y: 0.1, t: 0.12 }],
          textes: [{ type: 'recitatif', texte: 'Dans le jardin…' }, { type: 'onomatopee', texte: 'miaou' }], plan: 'large', pourquoi: 'Un plan large montre le jardin et le chat tout en haut.' } },
      { id: 'c7', role: 'cle', etape: 'er', texte: 'Lou apporte une échelle, et ensemble ils font descendre Moustache.',
        dit: 'L\'élément de résolution : avec l\'aide de Lou, le problème est réglé.',
        moment: { decor: 'nuit', acteurs: [{ qui: 'lou', expression: 'joyeux', x: 0.28 }, { qui: 'tom', expression: 'joyeux', x: 0.7, miroir: true }], objets: [{ nom: 'chat', x: 0.5, y: 0.66, t: 0.2, gros: true }],
          textes: [{ type: 'parole', texte: 'Viens, Moustache !', qui: 1 }], plan: 'moyen', pourquoi: 'Un plan moyen montre les deux amis et le chat.' } },
      { id: 'c8', role: 'cle', etape: 'sf', texte: 'Plus tard, Moustache ronronne sur les genoux de Tom.',
        dit: 'La situation finale : tout le monde est content et au chaud.',
        moment: { decor: 'maison', acteurs: [{ qui: 'tom', expression: 'joyeux', x: 0.38 }], objets: [{ nom: 'chat', x: 0.6, y: 0.7, t: 0.26 }, { nom: 'coeur', x: 0.62, y: 0.32, t: 0.12, gros: true }],
          textes: [{ type: 'recitatif', texte: 'Plus tard…' }, { type: 'onomatopee', texte: 'RRRON' }], plan: 'moyen', pourquoi: 'Un plan moyen montre Tom et son chat, enfin réunis.' } },
      { id: 'c9', role: 'detail', texte: 'Cette nuit-là, la lune est toute ronde.',
        dit: 'Un détail du décor : on peut dessiner la lune dans le ciel d\'une autre case.',
        moment: { decor: 'nuit', acteurs: [], vedette: 'objet', objets: [{ nom: 'lune', x: 0.5, y: 0.4, t: 0.3, gros: true }], textes: [], plan: 'large', pourquoi: 'Un plan large montre le ciel.' } },
    ],
  },
];
export const HISTOIRE = Object.fromEntries(HISTOIRES.map((h) => [h.id, h]));
export const phrase = (id) => HISTOIRES.flatMap((h) => h.phrases).find((p) => p.id === id);
export const moments = (hid, role = 'cle') => HISTOIRE[hid].phrases.filter((p) => p.role === role);

/** Vérifie un choix de moments clés : renvoie { ok, manquent: [phrases cle oubliées], details: [phrases detail choisies], trop } */
export function verifierChoix(hid, ids) {
  const h = HISTOIRE[hid];
  const choisies = new Set(ids);
  const manquent = h.phrases.filter((p) => p.role === 'cle' && !choisies.has(p.id));
  const details = h.phrases.filter((p) => p.role === 'detail' && choisies.has(p.id));
  const trop = choisies.size > MAX_CASES;
  return { ok: !manquent.length && !details.length && !trop, manquent, details, trop };
}
export const MAX_CASES = 6;
export const MIN_CASES = 1;

// ------------------------------------------------------------------ Le découpage (ce que l'enfant fabrique)
// découpage = { histoire: 'ballon'|'chat'|'mienne'|'plan', titre, cases: [case], heros (fiche BD facultative) }
// case = { id, texte (la phrase de l'histoire), etape, decor, acteurs, objets, vedette, textes, plan (null = moyen), grande, conseil }
const copie = (o) => JSON.parse(JSON.stringify(o));
let compteur = 0;
const nid = () => `k${Date.now().toString(36)}${(compteur++).toString(36)}`;

/** Une case du découpage à partir d'une phrase d'histoire. plan : null (à choisir) ou 'conseil' (le plan conseillé) */
export function caseDepuisPhrase(p, { plan = null } = {}) {
  const m = copie(p.moment);
  return { id: p.id, texte: p.texte, etape: p.etape || null, decor: m.decor, acteurs: m.acteurs, objets: m.objets, vedette: m.vedette || null, textes: m.textes,
    plan: plan === 'conseil' ? m.plan : plan, grande: false, conseil: { plan: m.plan, pourquoi: m.pourquoi } };
}
export function decoupageHistoire(hid, ids = null, options = {}) {
  const h = HISTOIRE[hid];
  const garder = ids ? new Set(ids) : null;
  const ps = h.phrases.filter((p) => (garder ? garder.has(p.id) : p.role === 'cle'));
  return { histoire: hid, titre: h.titre, cases: ps.map((p) => caseDepuisPhrase(p, options)) };
}
/** Une case vide pour « Mon histoire » */
export function caseVide(texte = '') {
  return { id: nid(), texte, etape: null, decor: 'foret', acteurs: [{ qui: 'lou', expression: 'joyeux', x: 0.5 }], objets: [], vedette: null, textes: [], plan: null, grande: false, conseil: null };
}
/** Qui est dans la case (pour le choix « Qui ? ») */
export function quiDans(c) {
  const q = c.acteurs.map((a) => a.qui);
  if (!q.length) return 'personne';
  if (q.length > 1) return 'deux';
  return q[0];
}
/** Change qui est dans la case, en gardant l'expression du premier */
export function mettreQui(c, qui, heros = null) {
  const ex = (c.acteurs[0] && c.acteurs[0].expression) || 'joyeux';
  const premier = heros ? 'heros' : 'lou';
  if (qui === 'personne') c.acteurs = [];
  else if (qui === 'deux') c.acteurs = [{ qui: premier, expression: ex, x: 0.3 }, { qui: 'tom', expression: ex, x: 0.72, miroir: true }];
  else c.acteurs = [{ qui, expression: ex, x: 0.45 }];
  for (const t of c.textes) if (t.qui != null && t.qui >= c.acteurs.length) t.qui = 0;
  return c;
}
/** Un découpage à partir du « plan d'histoire » du livre « Toutes les histoires sont permises » (une case par étape écrite) */
export function decoupageDepuisPlan(etapes, { titre = 'Mon histoire', heros = null, decor = 'foret' } = {}) {
  const cases = etapes.filter((e) => e.texte && e.texte.trim()).slice(0, MAX_CASES).map((e) => {
    const c = caseVide(e.texte.trim());
    c.etape = e.id === 'pe2' ? 'pe' : e.id;
    c.decor = decor;
    c.acteurs = [{ qui: heros ? 'heros' : 'lou', expression: 'joyeux', x: 0.5 }];
    c.textes = [{ type: 'recitatif', texte: e.texte.trim().slice(0, 120) }];
    return c;
  });
  return { histoire: 'plan', titre, cases, heros };
}

// ------------------------------------------------------------------ Dessiner une case (éléments du format BD)
const r1 = (v) => Math.round(v * 10) / 10;
/** Taille de texte qui tient : hauteur d'une boîte de texte de largeur w */
function hauteurTexte(texte, w, police, marge) {
  const { lignes } = couperTexte(texte, w - marge, police);
  return lignes.length * police * 1.2 + marge;
}

/**
 * Les éléments qui dessinent la case c (en mm sur la page) pour une case du découpage.
 * options : plan (sinon celui de la case, sinon moyen), sansTextes, textes (remplace ceux de la case), prefixe (ids)
 */
export function elementsCase(cas, c, { plan = null, sansTextes = false, textes = null, prefixe = '' } = {}) {
  const p = plan || cas.plan || 'moyen';
  const id = (k) => `${prefixe}${c.id}-${k}`;
  const petit = Math.min(c.w, c.h);
  const els = [{ id: id('fond'), type: 'fond', decor: cas.decor || 'foret', case: c.id }];
  const visages = []; // où sont les têtes (pour diriger les bulles)
  const persoEl = (a, k, h, cx, cy) => {
    const w = h * RATIO;
    els.push({ id: id(`p${k}`), type: 'personnage', persoId: a.qui, expression: a.expression || 'neutre', miroir: !!a.miroir, case: c.id,
      x: r1(cx - w * VISAGE.x), y: r1(cy - h * VISAGE.y), w: r1(w), h: r1(h) });
    visages[k] = { x: cx, y: cy, r: h * 0.17 };
  };
  const objetEl = (o, k, t, cx, cy) => {
    const s = t * petit;
    els.push({ id: id(`o${k}`), type: 'autocollant', nom: o.nom, case: c.id, x: r1(cx - s / 2), y: r1(cy - s / 2), w: r1(s), h: r1(s) });
  };
  if (p === 'gros') {
    const vedetteObjet = cas.vedette === 'objet' || !cas.acteurs.length;
    if (vedetteObjet && cas.objets.length) {
      objetEl(cas.objets[0], 0, Math.min(0.85, Math.max(0.7, cas.objets[0].t * 2.6)), c.x + c.w / 2, c.y + c.h * 0.55);
    } else if (cas.acteurs.length) {
      const a = cas.acteurs[0];
      const h = c.h * 2.4;
      // le visage au centre, un peu bas pour laisser de la place à la bulle
      persoEl(a, 0, h, c.x + c.w * (cas.acteurs.length > 1 ? 0.42 : 0.5), c.y + c.h * 0.6);
    }
    cas.objets.forEach((o, k) => { if (o.gros && !(vedetteObjet && k === 0)) objetEl(o, k, Math.min(0.24, o.t * 1.4), c.x + c.w * (o.x > 0.5 ? 0.84 : 0.16), c.y + c.h * 0.32); });
  } else {
    const large = p === 'large';
    const h = c.h * (large ? 0.42 : 0.8);
    const sol = c.y + c.h * (large ? 0.93 : 1.02); // en plan moyen, les pieds touchent le bas de la case
    cas.objets.forEach((o, k) => {
      const t = large ? o.t * 0.8 : o.t;
      objetEl(o, k, t, c.x + o.x * c.w, large ? c.y + o.y * c.h : c.y + Math.min(o.y * c.h, c.h - (t * petit) / 2 - 1));
    });
    cas.acteurs.forEach((a, k) => {
      const ax = large ? a.x : 0.5 + (a.x - 0.5) * 1.1;
      persoEl(a, k, h, c.x + ax * c.w, sol - h + h * VISAGE.y);
    });
  }
  if (sansTextes) return els;
  const ts = textes || cas.textes || [];
  const police = Math.max(4.2, Math.min(6.5, petit / 14));
  let hautPris = c.y + 1.5; // le récitatif prend le haut à gauche
  ts.forEach((t, k) => {
    if (t.type === 'recitatif') {
      const w = r1(Math.min(c.w - 3, Math.max(c.w * 0.5, 30)));
      const hh = r1(Math.min(c.h * 0.32, hauteurTexte(t.texte, w, police * 0.9, 4)));
      els.push({ id: id(`t${k}`), type: 'recitatif', texte: t.texte, x: r1(c.x + 1.5), y: r1(c.y + 1.5), w, h: hh, police: r1(police * 0.9) });
      hautPris = c.y + 1.5 + hh + 1.5;
    } else if (t.type === 'onomatopee') {
      const w = r1(Math.min(c.w * 0.5, 16 + t.texte.length * police * 1.3));
      const hh = r1(Math.min(c.h * 0.24, police * 3.2));
      const doux = /^[a-zé]/.test(t.texte) || /RRR|ZZZ|miaou/i.test(t.texte);
      els.push({ id: id(`t${k}`), type: 'onomatopee', texte: t.texte, style: /ZZZ/.test(t.texte) ? 'dodo' : doux ? 'doux' : 'boum', couleur: doux ? '#2f86c4' : '#e8536a',
        x: r1(c.x + c.w - w - 2), y: r1(Math.max(hautPris, c.y + c.h * 0.36)), w, h: hh });
    } else {
      const forme = ['parole', 'pensee', 'cri', 'chuchote'].includes(t.type) ? t.type : 'parole';
      const v = visages[t.qui || 0] || visages[0];
      const w = r1(Math.min(c.w * 0.56, Math.max(30, t.texte.length * police * 0.5)));
      const hh = r1(Math.min(c.h * 0.34, hauteurTexte(t.texte, w * 0.8, police, 6) + (forme === 'pensee' ? 4 : 0)));
      // la bulle se pose au-dessus de la tête de celui qui parle (un peu décalée vers le centre de la case), sans sortir de la case
      const borne = (val, a, b) => Math.max(a, Math.min(b, val));
      const vers = v ? (v.x < c.x + c.w / 2 ? 1 : -1) : 0;
      const x = v ? borne(v.x - w / 2 + vers * w * 0.35, c.x + 2, c.x + c.w - w - 2) : c.x + c.w - w - 2;
      const y = v ? borne(v.y - v.r * 1.3 - hh - 4, hautPris, Math.max(hautPris, c.y + c.h - hh - 2)) : hautPris;
      const queue = v ? { x: r1(borne(v.x + vers * v.r * 0.4, x + 3, x + w - 3)), y: r1(Math.max(y + hh + 2.5, v.y - v.r * 1.05)) } : null;
      els.push({ id: id(`t${k}`), type: 'bulle', forme, texte: t.texte, x: r1(x), y: r1(y), w, h: hh, queue, police: r1(police) });
    }
  });
  return els;
}

// ------------------------------------------------------------------ Mise en page d'une planche A4 portrait
/**
 * Les cases d'une planche pour n moments. grande : index de la case « grand moment » (ou -1).
 * Les cases vont deux par deux sur une rangée ; la grande case a sa rangée à elle, plus haute.
 */
export function miseEnPage(n, grande = -1, orientation = 'portrait') {
  const { l, h } = A4[orientation];
  const rangees = [];
  let courante = [];
  for (let i = 0; i < n; i++) {
    if (i === grande) { if (courante.length) rangees.push(courante); rangees.push([i]); courante = []; continue; }
    courante.push(i);
    if (courante.length === 2) { rangees.push(courante); courante = []; }
  }
  if (courante.length) rangees.push(courante);
  const poids = rangees.map((r) => (r.length === 1 && r[0] === grande ? 1.7 : 1));
  const total = poids.reduce((a, b) => a + b, 0) || 1;
  const hUtile = h - 2 * MARGE - GOUTTIERE * (rangees.length - 1);
  const cases = new Array(n);
  let y = MARGE;
  rangees.forEach((r, i) => {
    const hl = hUtile * poids[i] / total;
    const w = (l - 2 * MARGE - GOUTTIERE * (r.length - 1)) / r.length;
    r.forEach((k, j) => { cases[k] = { id: `c${k + 1}`, x: r1(MARGE + j * (w + GOUTTIERE)), y: r1(y), w: r1(w), h: r1(hl) }; });
    y += hl + GOUTTIERE;
  });
  return cases;
}

/** Le document BD d'un découpage (une planche, une case par moment, dans l'ordre) */
export function bdDuDecoupage(dec, { titre = null, auteur = '' } = {}) {
  const cs = (dec.cases || []).slice(0, MAX_CASES);
  const grande = cs.findIndex((c) => c.grande);
  const cases = miseEnPage(Math.max(cs.length, 1), grande);
  const elements = cs.flatMap((cas, k) => elementsCase(cas, cases[k]));
  const personnages = [LOU, TOM];
  if (dec.heros) personnages.push({ ...dec.heros, id: 'heros' });
  return { format: FORMAT, version: VERSION, id: `bd-images-${Date.now().toString(36)}`, titre: titre || dec.titre || 'Mon histoire en images', auteur,
    source: 'raconter-images', personnages, pages: [{ id: 'pg1', orientation: 'portrait', cases: cases.slice(0, Math.max(cs.length, 1)), elements }] };
}

/** Un petit document d'une seule bande (pour montrer quelques cases côte à côte dans l'appli) */
export function bande(casesDec, { plan = null, hauteur = 80, sansTextes = false, textes = null, largeur = 277, prefixe = '' } = {}) {
  const n = Math.max(casesDec.length, 1);
  const w = (largeur - GOUTTIERE * (n - 1)) / n;
  const cases = casesDec.map((_, k) => ({ id: `c${k + 1}`, x: r1(MARGE + k * (w + GOUTTIERE)), y: MARGE, w: r1(w), h: hauteur }));
  const elements = casesDec.flatMap((cas, k) => elementsCase(cas, cases[k], { plan: Array.isArray(plan) ? plan[k] : plan, sansTextes, textes: Array.isArray(textes) ? textes[k] : textes, prefixe }));
  return { doc: { format: FORMAT, version: VERSION, titre: 'Exemple', auteur: '', personnages: [LOU, TOM], pages: [{ orientation: 'paysage', cases, elements }] },
    cases, cadre: { x: 0, y: 0, w: largeur + 2 * MARGE, h: hauteur + 2 * MARGE } };
}
