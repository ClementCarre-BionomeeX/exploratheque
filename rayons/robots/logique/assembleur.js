// SPDX-License-Identifier: LGPL-3.0-or-later
// Du bloc au binaire (vague 5) : les blocs-lignes de l'atelier « Programmer mon processeur » et leur traduction en
// octets pour la RAM-16 du processeur (format : logique/instructions.js). Module pur (aucun document, aucun Blockly) :
// le livre, la vue et les tests s'en servent.
//
// UN BLOC = UNE LIGNE. Les blocs sont empilés sous le chapeau « 🏁 mon programme » :
//   - une INSTRUCTION prend la case suivante (la première : la case 0) ;
//   - une ÉTIQUETTE (📍 boucle) ne prend pas de case : elle nomme la case de l'instruction qui la suit, et les blocs
//     « aller à » / « si zéro, aller à » y sautent (l'assembleur compte les cases à ta place) ;
//   - une DONNÉE (🔢 donnée 25 dans la case 14) range un nombre dans la case choisie (en général tout en bas de la
//     mémoire, loin des instructions).
//
//   lignesDe(json)            le programme d'un espace Blockly (sérialisation JSON) → { lignes, orphelins }
//   assembler(lignes)         → { octets (16), cases (16 × { sorte, id, ligne }), etiquettes, erreurs: [{ id, phrase }],
//                               instructions, donnees, libres, texte (le programme en « langage d'assemblage ») }
//   versBlocs(lignes)         → le JSON Blockly de ce programme (exemples des livres, tests)
//   ligne(type, valeur, case) des raccourcis pour écrire un programme : L.charger(14), L.etiquette('boucle')…
import { coder, jeu, COTES_REGARD } from './instructions.js';

export const TAILLE = 16;
/** Les noms d'étiquettes proposés dans les menus */
export const ETIQUETTES = ['boucle', 'fin', 'début', 'encore', 'suite', 'sortie', 'droite', 'avance'];
export const DEPART = 'p_debut';

/**
 * Les blocs-lignes : type Blockly → ce que l'assembleur en fait.
 *   code : le CODE de l'instruction (instructions.js) ; champ : 'CASE' (une case) ou 'ETIQ' (une étiquette) ou rien
 */
export const BLOCS_LIGNES = {
  p_charger: { code: 1, champ: 'CASE', texte: '📥 charger la case', court: 'charger' },
  p_ranger: { code: 2, champ: 'CASE', texte: '📤 ranger dans la case', court: 'ranger' },
  p_ajouter: { code: 3, champ: 'CASE', texte: '➕ ajouter la case', court: 'ajouter' },
  p_enlever: { code: 4, champ: 'CASE', texte: '➖ enlever la case', court: 'enlever' },
  p_aller: { code: 5, champ: 'ETIQ', texte: '↪️ aller à', court: 'aller' },
  p_si_zero: { code: 6, champ: 'ETIQ', texte: '❓ si zéro, aller à', court: 'siZero' },
  p_afficher: { code: 7, texte: '📺 afficher', court: 'afficher' },
  p_stop: { code: 0, texte: '⏹️ stop', court: 'stop' },
  // le processeur labyrinthe (codes 8 à 11) : mêmes mots que l'atelier à blocs des labyrinthes
  p_avancer: { code: 8, texte: '🐭 avancer d\'une case', court: 'avancer', souris: true },
  p_gauche: { code: 9, texte: '↺ tourner à gauche', court: 'gauche', souris: true },
  p_droite: { code: 10, texte: '↻ tourner à droite', court: 'droite', souris: true },
  p_regarder: { code: 11, champ: 'COTE', texte: '👀 regarder', court: 'regarder', souris: true },
  p_fromage: { code: 11, adresse: 3, texte: '🧀 suis-je sur le fromage ?', court: 'fromage', souris: true },
};
export const ETIQUETTE = 'p_etiquette';
export const DONNEE = 'p_donnee';

/** Écrire un programme en lignes (pour les exemples et les tests) */
export const L = {
  charger: (k) => ({ type: 'p_charger', CASE: k }),
  ranger: (k) => ({ type: 'p_ranger', CASE: k }),
  ajouter: (k) => ({ type: 'p_ajouter', CASE: k }),
  enlever: (k) => ({ type: 'p_enlever', CASE: k }),
  aller: (e) => ({ type: 'p_aller', ETIQ: e }),
  siZero: (e) => ({ type: 'p_si_zero', ETIQ: e }),
  afficher: () => ({ type: 'p_afficher' }),
  stop: () => ({ type: 'p_stop' }),
  avancer: () => ({ type: 'p_avancer' }),
  gauche: () => ({ type: 'p_gauche' }),
  droite: () => ({ type: 'p_droite' }),
  /** cote : 0 devant, 1 à droite, 2 à gauche (ou 'devant', 'droite', 'gauche') */
  regarder: (cote) => ({ type: 'p_regarder', COTE: typeof cote === 'number' ? cote : { devant: 0, droite: 1, gauche: 2 }[cote] }),
  fromage: () => ({ type: 'p_fromage' }),
  etiquette: (e) => ({ type: ETIQUETTE, ETIQ: e }),
  donnee: (v, k) => ({ type: DONNEE, VALEUR: v, CASE: k }),
};

/** Les champs d'un bloc qui comptent pour l'assembleur */
const CHAMPS = ['VALEUR', 'CASE', 'ETIQ', 'COTE'];
const entier = (v, min, max, defaut = 0) => { const n = Math.round(Number(v)); return Number.isFinite(n) ? Math.max(min, Math.min(max, n)) : defaut; };

/**
 * Le programme d'un espace : la pile sous le chapeau « 🏁 mon programme » (le premier, s'il y en a plusieurs).
 * orphelins : le nombre de blocs posés à côté (pas accrochés : ils ne comptent pas).
 */
export function lignesDe(json) {
  const hauts = (json && json.blocks && json.blocks.blocks) || [];
  const depart = hauts.find((b) => b.type === DEPART);
  const lignes = [];
  let b = depart && depart.next && depart.next.block;
  while (b) {
    const l = { type: b.type, id: b.id };
    // (les menus de Blockly gardent des textes : '14' ; les nombres redeviennent des nombres)
    for (const c of CHAMPS) if (b.fields && c in b.fields) l[c] = c === 'ETIQ' ? String(b.fields[c]) : Number(b.fields[c]);
    lignes.push(l);
    b = b.next && b.next.block;
  }
  const compter = (x) => { let n = 0; for (let y = x; y; y = y.next && y.next.block) n++; return n; };
  const orphelins = hauts.filter((x) => x !== depart).reduce((s, x) => s + compter(x), 0);
  return { lignes, orphelins, depart: !!depart };
}

/** Le nom d'une instruction comme dans le livre « Programmer en octets » (CHARGER 14…, REGARDER 1 (à droite)) */
const JEU = jeu(true);
export const nomInstr = (code, a) => (code === 11 ? `REGARDER ${a} (${COTES_REGARD[a & 3]})` : JEU[code].adresse ? `${JEU[code].nom} ${a}` : JEU[code].nom);

/** La traduction : voir l'en-tête du fichier */
export function assembler(lignes) {
  const octets = new Array(TAILLE).fill(0);
  const cases = Array.from({ length: TAILLE }, () => ({ sorte: 'vide', id: null, ligne: -1 }));
  const erreurs = [];
  const etiquettes = {};
  const dire = (l, phrase) => erreurs.push({ id: l.id || null, phrase });
  // 1er passage : les cases des instructions, les étiquettes
  let k = 0;
  const instr = [];
  lignes.forEach((l, i) => {
    if (l.type === ETIQUETTE) {
      const nom = String(l.ETIQ || '');
      if (nom in etiquettes) dire(l, `L'étiquette 📍 ${nom} est posée deux fois : un saut ne saurait pas où aller. Change le nom de l'une des deux.`);
      else etiquettes[nom] = k;
    } else if (BLOCS_LIGNES[l.type]) {
      if (k >= TAILLE) { if (k === TAILLE) dire(l, `Trop d'instructions : la mémoire n'a que ${TAILLE} cases (de 0 à 15), et il en faut aussi pour les nombres.`); k++; return; }
      instr.push({ l, i, k });
      k++;
    }
  });
  for (const [nom, adr] of Object.entries(etiquettes)) {
    if (adr >= TAILLE) { const l = lignes.find((x) => x.type === ETIQUETTE && x.ETIQ === nom); dire(l, `L'étiquette 📍 ${nom} tombe après la case 15 : il n'y a plus de place pour l'instruction qui la suit.`); }
  }
  const n = Math.min(k, TAILLE);
  // 2e passage : les octets des instructions
  for (const { l, i, k: c } of instr) {
    const d = BLOCS_LIGNES[l.type];
    let a = 0;
    if (d.champ === 'CASE') a = entier(l.CASE, 0, 15);
    if (d.champ === 'COTE') a = entier(l.COTE, 0, 2);
    if (d.adresse !== undefined) a = d.adresse;
    if (d.champ === 'ETIQ') {
      const nom = String(l.ETIQ || '');
      if (!(nom in etiquettes)) dire(l, `« ${d.texte.replace(/^\S+ /, '')} ${nom} » : il n'y a pas d'étiquette 📍 ${nom} dans ton programme. Pose-la juste avant l'instruction où il faut sauter.`);
      else a = etiquettes[nom] & 15;
    }
    octets[c] = coder(d.code, a);
    cases[c] = { sorte: 'instruction', id: l.id || null, ligne: i, nom: nomInstr(d.code, a) };
  }
  // les données
  let donnees = 0;
  lignes.forEach((l, i) => {
    if (l.type !== DONNEE) return;
    const c = entier(l.CASE, 0, 15), v = entier(l.VALEUR, 0, 255);
    if (cases[c].sorte === 'instruction') { dire(l, `La donnée ${v} veut la case ${c}, mais une instruction y est déjà (les instructions prennent ${n > 1 ? `les cases 0 à ${n - 1}` : 'la case 0'}). Choisis une case plus bas dans la mémoire.`); return; }
    if (cases[c].sorte === 'donnee') { dire(l, `Deux données veulent la même case ${c} : une case ne garde qu'un nombre.`); return; }
    octets[c] = v;
    cases[c] = { sorte: 'donnee', id: l.id || null, ligne: i, nom: `le nombre ${v}` };
    donnees++;
  });
  const texte = [];
  lignes.forEach((l) => {
    if (l.type === ETIQUETTE) texte.push(`${l.ETIQ} :`);
    else if (BLOCS_LIGNES[l.type]) { const c = cases.findIndex((x) => x.ligne === lignes.indexOf(l) && x.sorte === 'instruction'); texte.push(`${c >= 0 ? `${String(c).padStart(2)}  ${cases[c].nom}` : `--  ${nomLigne(l)}`}${BLOCS_LIGNES[l.type].champ === 'ETIQ' ? `   (→ ${l.ETIQ})` : ''}`); }
    else if (l.type === DONNEE) texte.push(`case ${entier(l.CASE, 0, 15)} = ${entier(l.VALEUR, 0, 255)}`);
  });
  return { octets, cases, etiquettes, erreurs, instructions: instr.length, donnees, libres: TAILLE - instr.length - donnees, texte, ok: erreurs.length === 0 };
}

/** Une ligne en mots, sans la mémoire (pour une ligne de trop) */
function nomLigne(l) {
  const d = BLOCS_LIGNES[l.type];
  return d.champ === 'CASE' ? nomInstr(d.code, entier(l.CASE, 0, 15)) : d.champ === 'ETIQ' ? `${JEU[d.code].nom} ${l.ETIQ}` : nomInstr(d.code, d.champ === 'COTE' ? entier(l.COTE, 0, 2) : d.adresse || 0);
}

/** Le JSON Blockly (une pile sous le chapeau) d'un programme écrit en lignes */
export function versBlocs(lignes, { x = 20, y = 20 } = {}) {
  let suite = null;
  for (let i = lignes.length - 1; i >= 0; i--) {
    const l = lignes[i];
    const fields = {};
    for (const c of CHAMPS) if (c in l && l[c] !== undefined) fields[c] = c === 'VALEUR' ? l[c] : String(l[c]);
    const b = { type: l.type, ...(Object.keys(fields).length ? { fields } : {}) };
    if (suite) b.next = { block: suite };
    suite = b;
  }
  const chapeau = { type: DEPART, x, y };
  if (suite) chapeau.next = { block: suite };
  return { blocks: { languageVersion: 0, blocks: [chapeau] } };
}
