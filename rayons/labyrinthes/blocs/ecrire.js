// Écrire un programme à blocs en JavaScript court, et obtenir le JSON de Blockly.
// Sert à fabriquer les programmes des méthodes (programmes/fabriquer.mjs) et les petits
// programmes des « Montre-moi » du livre. Pas besoin de Blockly : c'est seulement des données.
//
//   import { programme, X } from './ecrire.js';
//   const json = programme([
//     X.aller(X.depart()),
//     X.tantQue(X.non(X.toutesVisitees()), [ X.avancer(X.hasard(X.voisins('non-visites', X.courante()))) ]),
//   ]);
//
// Les nombres JS deviennent des blocs « nombre ». Une boîte (variable) se nomme par une chaîne : X.boite('suivante').

const est = (b) => b && typeof b === 'object' && typeof b.type === 'string';
const entree = (v) => (v === null || v === undefined ? undefined : typeof v === 'number' ? { type: 'nombre', fields: { N: v } } : v);
const blocVar = (nom) => ({ $var: nom });

function bloc(type, { champs, entrees, corps } = {}) {
  const b = { type };
  if (champs) b.fields = { ...champs };
  const inputs = {};
  for (const [k, v] of Object.entries(entrees || {})) { const e = entree(v); if (e) inputs[k] = { block: e }; }
  for (const [k, v] of Object.entries(corps || {})) if (v && v.length) inputs[k] = { block: chaine(v) };
  if (Object.keys(inputs).length) b.inputs = inputs;
  return b;
}

/** Relie une suite d'instructions (next) et renvoie la première */
function chaine(liste) {
  const l = liste.filter(Boolean);
  for (let i = l.length - 2; i >= 0; i--) l[i].next = { block: l[i + 1] };
  return l[0];
}

export const X = {
  // contrôle
  repeter: (n, corps) => bloc('repeter', { entrees: { N: n }, corps: { FAIRE: corps } }),
  tantQue: (cond, corps) => bloc('tant_que', { entrees: { COND: cond }, corps: { FAIRE: corps } }),
  si: (cond, alors) => bloc('si', { entrees: { COND: cond }, corps: { ALORS: alors } }),
  siSinon: (cond, alors, sinon) => bloc('si_sinon', { entrees: { COND: cond }, corps: { ALORS: alors, SINON: sinon } }),
  pourChaque: (liste, corps) => bloc('pour_chaque', { entrees: { LISTE: liste }, corps: { FAIRE: corps } }),
  compter: (nom, de, a, corps) => bloc('compter', { champs: { VAR: blocVar(nom) }, entrees: { DE: de, A: a }, corps: { FAIRE: corps } }),
  sortir: () => bloc('sortir'),
  arreter: () => bloc('arreter'),
  // cases
  depart: () => bloc('case_depart'),
  courante: () => bloc('case_courante'),
  caseHasard: () => bloc('case_hasard'),
  cette: () => bloc('cette_case'),
  voisine: (dir, c) => bloc('case_voisine', { champs: { DIR: dir }, entrees: { CASE: c } }),
  caseEn: (col, lig) => bloc('case_en', { entrees: { COL: col, LIG: lig } }),
  voisins: (sorte, c) => bloc('voisins', { champs: { SORTE: sorte }, entrees: { CASE: c } }),
  cases: (sorte = 'toutes') => bloc('cases', { champs: { SORTE: sorte } }),
  casesLigne: (c) => bloc('cases_ligne', { entrees: { CASE: c } }),
  casesCouleur: (liste, c) => bloc('cases_couleur', { entrees: { LISTE: liste, CASE: c } }),
  // actions
  aller: (c) => bloc('aller', { entrees: { CASE: c } }),
  casser: (a, b) => bloc('casser', { entrees: { A: a, B: b } }),
  casserDir: (dir, c) => bloc('casser_dir', { champs: { DIR: dir }, entrees: { CASE: c } }),
  avancer: (c) => bloc('avancer', { entrees: { CASE: c } }),
  poser: (a, b) => bloc('poser', { entrees: { A: a, B: b } }),
  poserDir: (dir, c) => bloc('poser_dir', { champs: { DIR: dir }, entrees: { CASE: c } }),
  marquer: (c) => bloc('marquer', { entrees: { CASE: c } }),
  colorierNouvelle: (c) => bloc('colorier_nouvelle', { entrees: { CASE: c } }),
  colorierComme: (c, m) => bloc('colorier_comme', { entrees: { CASE: c, MODELE: m } }),
  repeindre: (c, m) => bloc('repeindre', { entrees: { CASE: c, MODELE: m } }),
  numeroter: (n, c) => bloc('numeroter', { entrees: { N: n, CASE: c } }),
  // mémoire
  empiler: (c) => bloc('empiler', { entrees: { CASE: c } }),
  depiler: () => bloc('depiler'),
  hautPile: () => bloc('haut_pile'),
  pile: () => bloc('la_pile'),
  ajouter: (c) => bloc('ajouter', { entrees: { CASE: c } }),
  retirer: (c) => bloc('retirer', { entrees: { CASE: c } }),
  vider: () => bloc('vider'),
  liste: () => bloc('la_liste'),
  retenir: (nom, v) => bloc('retenir', { champs: { VAR: blocVar(nom) }, entrees: { VAL: v } }),
  boite: (nom) => bloc('boite', { champs: { VAR: blocVar(nom) } }),
  // hasard
  hasard: (liste) => bloc('hasard_dans', { entrees: { LISTE: liste } }),
  piece: () => bloc('piece'),
  hasardEntre: (a, b) => bloc('hasard_entre', { entrees: { DE: a, A: b } }),
  // conditions
  visitee: (c) => bloc('est_visitee', { entrees: { CASE: c } }),
  existe: (c) => bloc('existe', { entrees: { CASE: c } }),
  memeCase: (a, b) => bloc('meme_case', { entrees: { A: a, B: b } }),
  memeCouleur: (a, b) => bloc('meme_couleur', { entrees: { A: a, B: b } }),
  coloriee: (c) => bloc('est_coloriee', { entrees: { CASE: c } }),
  mur: (a, b) => bloc('mur_entre', { entrees: { A: a, B: b } }),
  vide: (l) => bloc('est_vide', { entrees: { LISTE: l } }),
  dans: (c, l) => bloc('dans_liste', { entrees: { CASE: c, LISTE: l } }),
  toutesVisitees: () => bloc('toutes_visitees'),
  et: (a, b) => bloc('et', { entrees: { A: a, B: b } }),
  ou: (a, b) => bloc('ou', { entrees: { A: a, B: b } }),
  non: (a) => bloc('non', { entrees: { A: a } }),
  comparer: (a, op, b) => bloc('comparer', { champs: { OP: op }, entrees: { A: a, B: b } }),
  // nombres
  n: (k) => entree(k),
  calcul: (a, op, b) => bloc('calcul', { champs: { OP: op }, entrees: { A: a, B: b } }),
  colonne: (c) => bloc('colonne_de', { entrees: { CASE: c } }),
  ligne: (c) => bloc('ligne_de', { entrees: { CASE: c } }),
  largeur: () => bloc('taille_grille', { champs: { QUOI: 'largeur' } }),
  hauteur: () => bloc('taille_grille', { champs: { QUOI: 'hauteur' } }),
  combien: (l) => bloc('combien', { entrees: { LISTE: l } }),
  nbCouleurs: () => bloc('nb_couleurs'),
  numero: (c) => bloc('numero_de', { entrees: { CASE: c } }),
};

/**
 * Le programme complet (JSON de Blockly) : le chapeau « Quand je lance » + les instructions.
 * Donne des identifiants stables (b1, b2…) aux blocs et déclare les boîtes utilisées.
 */
export function programme(instructions, { x = 20, y = 20 } = {}) {
  const chapeau = { type: 'quand_lancer', x, y };
  const premier = chaine(instructions);
  if (premier) chapeau.next = { block: premier };
  const variables = new Map();
  let k = 0;
  (function numeroter(b) {
    if (!est(b)) return;
    b.id = `b${++k}`;
    for (const [nom, v] of Object.entries(b.fields || {})) {
      if (v && typeof v === 'object' && '$var' in v) {
        const id = `boite-${v.$var}`;
        variables.set(id, v.$var);
        b.fields[nom] = { id, name: v.$var, type: '' };
      }
    }
    for (const i of Object.values(b.inputs || {})) numeroter(i.block);
    if (b.next) numeroter(b.next.block);
  })(chapeau);
  return {
    blocks: { languageVersion: 0, blocks: [chapeau] },
    variables: [...variables].map(([id, name]) => ({ name, id })),
  };
}
