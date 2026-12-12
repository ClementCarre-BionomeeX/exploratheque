// SPDX-License-Identifier: LGPL-3.0-or-later
// « Partir de la fin » : un fil d'étapes qu'on remonte depuis la fin, puis qu'on relit dans l'ordre.
// Les étapes sont rangées dans l'ordre de l'histoire ; la dernière est la fin.
// Les « éléments importants » de la fin (un objet, un personnage…) doivent apparaître plus tôt : sinon, ils manquent.
import { simplifier } from './commun.js';

const PETITS_MOTS = new Set(['le', 'la', 'les', 'l', 'un', 'une', 'des', 'du', 'de', 'd', 'au', 'aux', 'et', 'son', 'sa', 'ses', 'mon', 'ma', 'mes']);
let compteur = 0;
const nouvelId = () => `e${Date.now().toString(36)}${(compteur++).toString(36)}`;

export function nouveauFil(fin, elements = []) {
  return { fin: String(fin), elements: elements.map(String).filter(Boolean), etapes: [{ id: nouvelId(), texte: String(fin), fin: true }] };
}

/** Ajoute une étape juste avant l'étape `avantId` (par défaut : avant la plus ancienne, on remonte le fil) */
export function ajouterAvant(fil, texte, { avantId, indice = false } = {}) {
  const t = String(texte || '').trim();
  if (!t) return null;
  const i = avantId ? Math.max(0, fil.etapes.findIndex((e) => e.id === avantId)) : 0;
  const etape = { id: nouvelId(), texte: t, indice };
  fil.etapes.splice(i, 0, etape);
  return etape;
}

export function retirer(fil, id) { fil.etapes = fil.etapes.filter((e) => e.fin || e.id !== id); }
export function modifier(fil, id, texte) { const e = fil.etapes.find((x) => x.id === id); if (e) { e.texte = String(texte); if (e.fin) fil.fin = e.texte; } }
export function basculerIndice(fil, id) { const e = fil.etapes.find((x) => x.id === id); if (e && !e.fin) e.indice = !e.indice; }
export const dansLOrdre = (fil) => fil.etapes.slice();

/** Un élément est « planté » si tous ses mots importants apparaissent dans une étape avant la fin */
export function estPlante(fil, element) {
  const mots = simplifier(element).split(' ').filter((m) => m && !PETITS_MOTS.has(m));
  if (!mots.length) return true;
  return fil.etapes.filter((e) => !e.fin).some((e) => { const t = ` ${simplifier(e.texte)} `; return mots.every((m) => t.includes(` ${m} `) || t.includes(` ${m}s `) || t.includes(` ${m.replace(/s$/, '')} `)); });
}
export const manquants = (fil) => fil.elements.filter((x) => !estPlante(fil, x));

/** Le fil en trois parts à peu près égales, pour le plan du carnet */
export function enPlan(fil) {
  const avant = fil.etapes.filter((e) => !e.fin).map((e) => e.texte);
  const tiers = Math.ceil(avant.length / 2);
  return { debut: avant.slice(0, tiers), milieu: avant.slice(tiers), fin: [fil.fin] };
}

// Des questions pour aider à remonter
export const QUESTIONS_AVANT = [
  'Qu\'est-ce qui doit s\'être passé juste avant ?',
  'Comment le héros a-t-il obtenu ce dont il a besoin à la fin ?',
  'Pourquoi le héros est-il à cet endroit ?',
  'Qui l\'a aidé ? Comment se sont-ils rencontrés ?',
  'Quel problème a tout déclenché, tout au début ?',
  'Qu\'est-ce que le héros a dû apprendre ou oser pour y arriver ?',
  'Quel indice le lecteur aurait-il pu remarquer plus tôt ?',
];

// Des fins à choisir (inventées pour le livre)
export const FINS = [
  { fin: 'Le dragon devient le gardien de la bibliothèque du village.', elements: ['le dragon', 'la bibliothèque'] },
  { fin: 'Toute la ville danse sous une pluie de bonbons.', elements: ['les bonbons'] },
  { fin: 'Nina gagne la course de caisses à savon grâce à une roue de brouette.', elements: ['la roue', 'la course'] },
  { fin: 'Le robot ménager apprend enfin à rire.', elements: ['le robot'] },
  { fin: 'La sorcière ouvre une boulangerie et tout le monde l\'adore.', elements: ['la sorcière', 'la boulangerie'] },
];

// Des fils complets, cohérents (montrés en exemple)
export const EXEMPLES = [
  {
    id: 'dragon', titre: 'Le dragon bibliothécaire',
    fin: 'Le dragon devient le gardien de la bibliothèque du village.', elements: ['le dragon', 'la bibliothèque', 'la clé dorée'],
    etapes: [
      'Lina trouve une clé dorée sous la mousse, au pied de la montagne.',
      'La clé ouvre une porte cachée : derrière dort un dragon, entouré de vieux livres.',
      'Le dragon se réveille. Il est triste : personne ne vient jamais lire avec lui.',
      'Au village, la bibliothèque doit fermer : plus personne pour la garder la nuit.',
      'Lina a une idée et ramène le dragon au village avec la clé dorée.',
    ],
  },
  {
    id: 'tarte', titre: 'Le mystère de la tarte disparue',
    fin: 'C\'est le perroquet Coco qui mangeait la tarte : il savait ouvrir la fenêtre avec son bec.', elements: ['le perroquet Coco', 'la fenêtre', 'la tarte'],
    etapes: [
      { t: 'Mamie pose une tarte aux prunes près de la fenêtre pour qu\'elle refroidisse.' },
      { t: 'Le perroquet Coco répète « fenêtre ! fenêtre ! » toute la journée.', indice: true },
      { t: 'Tout le monde accuse Max, le petit frère, qui adore les tartes.', fausse: true },
      { t: 'Léa trouve une plume verte et des miettes sur le rebord de la fenêtre.', indice: true },
      { t: 'Le lendemain, Léa se cache derrière le rideau et surveille la tarte.' },
    ],
  },
];

export function depuisExemple(ex) {
  const fil = nouveauFil(ex.fin, ex.elements);
  for (const e of ex.etapes.slice().reverse()) {
    const x = typeof e === 'string' ? { t: e } : e;
    const etape = ajouterAvant(fil, x.t, { indice: !!x.indice });
    if (x.fausse) etape.fausse = true;
  }
  return fil;
}

/** Remet d'aplomb un fil lu sur l'appareil */
export function normaliserFil(f) {
  if (!f || !Array.isArray(f.etapes) || !f.etapes.some((e) => e && e.fin)) return null;
  const fil = { fin: String(f.fin || ''), elements: Array.isArray(f.elements) ? f.elements.map(String) : [], etapes: f.etapes.filter((e) => e && typeof e.texte === 'string').map((e) => ({ id: String(e.id || nouvelId()), texte: e.texte, indice: !!e.indice, fausse: !!e.fausse, fin: !!e.fin })) };
  const iFin = fil.etapes.findIndex((e) => e.fin);
  fil.etapes.push(...fil.etapes.splice(iFin, 1)); // la fin toujours en dernier
  return fil;
}
