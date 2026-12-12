// SPDX-License-Identifier: LGPL-3.0-or-later
import { NOEUDS } from './arbre.js';

// L'atelier « fabrique l'arbre » : 9 espèces, des caractères partagés, l'arbre de référence.
// Chaque caractère a une source (mots recopiés tels quels de rayons/vivant/donnees/brut/wikipedia/, vérifiés par tests/vivant-commun-check.mjs).

/** Les 9 espèces de l'atelier (ids de especes.json) */
export const ATELIER = ['bacterie-coli', 'chene', 'amanite-tue-mouches', 'goliath', 'isopode-geant', 'calmar-geant', 'requin-lutin', 'baudroie-abyssale', 'humain'];

/** L'arbre de référence pour ces 9 espèces : chaque groupe porte l'id du nœud de l'arbre du vivant (commun/arbre.js) */
export const REFERENCE = {
  id: 'vivant', enfants: [
    { id: 'bacterie-coli' },
    { id: 'eucaryotes', enfants: [
      { id: 'chene' },
      { id: 'opisthocontes', enfants: [
        { id: 'amanite-tue-mouches' },
        { id: 'animaux', enfants: [
          { id: 'protostomiens', enfants: [{ id: 'calmar-geant' }, { id: 'arthropodes', enfants: [{ id: 'goliath' }, { id: 'isopode-geant' }] }] },
          { id: 'vertebres', enfants: [{ id: 'requin-lutin' }, { id: 'osteichthyens', enfants: [{ id: 'baudroie-abyssale' }, { id: 'humain' }] }] },
        ] },
      ] },
    ] },
  ],
};

const S = (brut, citation) => ({ brut, citation });
/**
 * Les caractères du tableau. groupe = le nœud de l'arbre qu'il définit (ses espèces = exactement ce groupe),
 * piege = un mode de vie partagé qui ne dit RIEN du cousinage, adn = connu surtout grâce à l'ADN (ou à l'embryon).
 */
export const CARACTERES = [
  { id: 'noyau', nom: 'cellules avec un noyau', icone: '🔵', groupe: 'eucaryotes',
    especes: ['chene', 'amanite-tue-mouches', 'goliath', 'isopode-geant', 'calmar-geant', 'requin-lutin', 'baudroie-abyssale', 'humain'],
    source: S('_en.Eukaryote', 'which have a distinct cell nucleus (formed by a nuclear membrane)') },
  { id: 'lumiere', nom: 'fabrique sa nourriture avec la lumière', icone: '☀️', especes: ['chene'],
    source: S('_en.Eukaryote', 'contain chlorophyll and produce organic compounds (such as glucose) through photosynthesis') },
  { id: 'spores', nom: 'fait des spores, corps en filaments', icone: '🍄', especes: ['amanite-tue-mouches'],
    source: S('_en.Fungus', 'like basal plant groups (such as ferns and mosses) produce spores') },
  { id: 'opistho', nom: 'ADN : famille des opisthocontes', icone: '🧬', adn: true, groupe: 'opisthocontes',
    especes: ['amanite-tue-mouches', 'goliath', 'isopode-geant', 'calmar-geant', 'requin-lutin', 'baudroie-abyssale', 'humain'],
    source: S('_en.Opisthokont', 'The close relationship between animals and fungi was suggested by Thomas Cavalier-Smith in 1987') },
  { id: 'nerfs', nom: 'a des muscles, se déplace', icone: '💪', groupe: 'animaux',
    especes: ['goliath', 'isopode-geant', 'calmar-geant', 'requin-lutin', 'baudroie-abyssale', 'humain'],
    source: S('_en.Animal', 'have muscle cells') },
  { id: 'bouche', nom: 'ADN : protostomiens (bouche d\'abord)', icone: '👄', adn: true, groupe: 'protostomiens',
    especes: ['goliath', 'isopode-geant', 'calmar-geant'],
    source: S('_en.Protostome', 'blastopore becoming its mouth during embryonic development') },
  { id: 'carapace', nom: 'squelette dehors et pattes articulées', icone: '🦀', groupe: 'arthropodes',
    especes: ['goliath', 'isopode-geant'],
    source: S('_en.Arthropod', 'They possess an exoskeleton with a cuticle made of chitin, often mineralised with calcium carbonate, a body with differentiated (metameric) segments, and paired jointed appendages.') },
  { id: 'six', nom: '6 pattes', icone: '🪲', especes: ['goliath'], source: S('_en.Insect', 'three pairs of jointed legs') },
  { id: 'ventouses', nom: 'corps mou, bras à ventouses', icone: '🦑', especes: ['calmar-geant'], source: S('_en.Cephalopod', 'a set of arms or tentacles (muscular hydrostats) modified from the primitive molluscan foot') },
  { id: 'vertebres', nom: 'colonne vertébrale', icone: '🦴', groupe: 'vertebres',
    especes: ['requin-lutin', 'baudroie-abyssale', 'humain'], source: S('_en.Vertebrate', 'are animals with a vertebral column and a cranium') },
  { id: 'os', nom: 'squelette en vrai os', icone: '🍖', groupe: 'osteichthyens',
    especes: ['baudroie-abyssale', 'humain'], source: S('_en.Osteichthyes', 'endoskeletons primarily composed of bone tissue, encompassing both the conventional bony fishes and, in a cladistic sense, all tetrapods') },
  { id: 'poils', nom: 'poils et lait', icone: '🍼', especes: ['humain'], source: S('_en.Mammal', 'milk-producing mammary glands for feeding their young, a broad neocortex region of the brain, fur or hair') },
  { id: 'mer', nom: 'vit dans la mer', icone: '🌊', piege: true,
    especes: ['isopode-geant', 'calmar-geant', 'requin-lutin', 'baudroie-abyssale'], source: null },
];

/** Ensemble des feuilles d'un nœud de REFERENCE */
export function feuilles(n) { return n.enfants ? n.enfants.flatMap(feuilles) : [n.id]; }
/** Tous les groupes (nœuds internes) de la référence : [{id, especes: Set}] */
export const GROUPES_REF = [];
(function parcourir(n, parent) {
  n.parent = parent || null;
  if (n.enfants) { GROUPES_REF.push({ id: n.id, especes: new Set(feuilles(n)), noeud: n }); n.enfants.forEach((e) => parcourir(e, n)); }
}(REFERENCE, null));

// ---------- Le juge de l'atelier ----------
const CAR_PAR_GROUPE = (id) => CARACTERES.filter((c) => c.groupe === id);
const nomGroupe = (id) => (NOEUDS.get(id)?.nom || id).toLowerCase();
export const especesDe = (n) => new Set(n.enfants ? n.enfants.flatMap((e) => [...especesDe(e)]) : [n.id]);
const egaux = (a, b) => a.size === b.size && [...a].every((x) => b.has(x));

/** Juge un groupe fait par l'enfant : { bon, texte } */
export function juger(g, nomDe = (id) => id) {
  const liste = (ids) => { const n = ids.map(nomDe); return n.length < 2 ? n.join('') : `${n.slice(0, -1).join(', ')} et ${n[n.length - 1]}`; };
  const S = especesDe(g);
  const exact = GROUPES_REF.find((r) => egaux(r.especes, S));
  if (exact) {
    const cars = CAR_PAR_GROUPE(exact.id);
    const nb = exact.noeud.enfants.length;
    const precise = g.enfants.length > nb ? ` Tu peux encore préciser : à l'intérieur, certains sont plus proches que d'autres.` : '';
    return { bon: true, precis: !precise, texte: `<b>${liste([...S])}</b> : c'est bien un groupe des scientifiques, les <b>${nomGroupe(exact.id)}</b>${cars.length ? ` (ils partagent : « ${cars.map((c) => c.nom).join(' », « ')} »)` : ''}.${precise}` };
  }
  // le plus petit groupe de la référence qui contient tout S
  const M = GROUPES_REF.filter((r) => [...S].every((x) => r.especes.has(x))).sort((a, b) => a.especes.size - b.especes.size)[0];
  const manquent = [...M.especes].filter((x) => !S.has(x));
  const morceaux = [];
  for (const c of M.noeud.enfants) {
    const dans = feuilles(c).filter((x) => S.has(x));
    const hors = feuilles(c).filter((x) => !S.has(x));
    if (dans.length && hors.length) {
      const cars = CAR_PAR_GROUPE(c.id);
      morceaux.push(`${liste(dans)} ${dans.length > 1 ? 'sont' : 'est'} plus proche${dans.length > 1 ? 's' : ''} de ${liste(hors)}${cars.length ? ` : ils partagent « ${cars.map((x) => x.nom).join(' », « ')} »` : ''}.`);
    }
  }
  const pieges = CARACTERES.filter((c) => c.piege && [...S].every((x) => c.especes.includes(x)));
  let texte = `<b>${liste([...S])}</b> : ce groupe n'existe pas dans l'arbre des scientifiques. Le plus petit vrai groupe qui les contient tous, ce sont les <b>${nomGroupe(M.id)}</b>, et il contient aussi ${liste(manquent)}. ${morceaux.join(' ')}`;
  if (pieges.length) texte += ` <i>Piège : « ${pieges[0].nom} », c'est un mode de vie, pas un héritage d'un ancêtre commun. Des cousins éloignés peuvent vivre au même endroit.</i>`;
  return { bon: false, texte };
}

