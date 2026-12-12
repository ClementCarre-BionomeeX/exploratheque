// SPDX-License-Identifier: LGPL-3.0-or-later
// L'interprète de l'atelier à blocs : fait tourner un programme (le JSON de Blockly) PAS À PAS
// sur un Plateau (voir boite/modele.js). Il n'a pas besoin de Blockly : il lit seulement les données.
//
//   const gen = executer(json, plateau, { aleatoire });
//   gen.next() → { value: { id, texte, change, action }, done }
//     id      le bloc qui vient d'être fait (pour l'allumer dans l'espace de travail)
//     texte   ce qu'il a fait, en français (pour la bulle)
//     change  true si le plateau a changé (sert à repérer un programme qui tourne en rond)
//     action  la dernière action du vocabulaire commun (pour les surbrillances), ou null ;
//             { type: 'ensemble', murs, cases, toutes } après une boucle « en même temps » (tout d'un coup)
//     arret   (rarement) un message : le programme s'arrête gentiment ici (bloc impossible « en même temps »)
//     ok      pour si / tant que / répéter : la condition était vraie (on entre dans l'intérieur)
//     sous    true : une SOUS-ÉTAPE d'une boucle « en même temps » (seulement pour regarder : rien ne change,
//             elle ne compte pas comme une étape) ; sousEtape / sousEtapes = k / combien ;
//             action = { type: 'ensemble-sous', cases, pions, fantomes } (voir toutesEnsemble)
//   compteur (facultatif) : { tirages, utiles } que l'interprète fait avancer. Un tirage = un choix 🎲 d'une case
//   (ou d'un mur). Il est UTILE s'il mène à un mur cassé : quand un mur casse, le dernier tirage tombé sur
//   chacune de ses deux cases depuis le mur cassé d'avant (ou le tirage du mur) devient utile.
//   Les actions passent par appliquerBase : le même vocabulaire que les méthodes et le juge.
//
//   lancer(json, colonnes, lignes, graine) : tout d'un coup, sans écran (tests, défis) ; voir plus bas.
//   compterInstructions(json) : le nombre de blocs accrochés sous « Quand je lance ».
//
// Tous les blocs sont des lignes (avec des menus) : tout se passe autour du pion (la case courante).
// « La case d'avant » = où était le pion avant son dernier déplacement.
// La division range ses salles sur la pile (deux coins par salle) ; « la salle » est la dernière prise.

import { Plateau, appliquerBase, decrireBase, nomCase, DIRECTIONS } from '../boite/modele.js';
import { hasardGraine } from '../../../commun/outils.js';
import { INSTRUCTIONS, texteCondition, texteFiltre, LIEUX_HASARD, BLOCS } from './definitions.js';

/** Au-delà, on arrête : le programme tourne en rond (rien ne change sur le plateau) */
export const MAX_SANS_CHANGEMENT = 4000;
/** Au-delà, on arrête dans tous les cas */
export const MAX_ETAPES = 300000;

class Sortir { }
class Arret { }
/** Un bloc qui n'a pas de sens dans une boucle « en même temps » (la pile, la liste, déplacer le pion…) */
class Interdit { constructor(b, message) { this.b = b; this.message = message; } }

/** La case est-elle cochée ? (Blockly garde « TRUE » / « FALSE ») */
export const estCoche = (v) => v === true || v === 'TRUE';

const PARTAGE_PILE = 'la pile, chacun la veut à son tour : on ne peut pas tous s\'en servir en même temps';
const PARTAGE_LISTE = 'la liste, chacune la veut à son tour : on ne peut pas toutes s\'en servir en même temps';
const PION = 'chaque case garde le pion chez elle pendant tout l\'intérieur : on ne peut pas l\'envoyer ailleurs (il serait à plusieurs endroits à la fois !)';
/** Pourquoi un bloc ne peut pas être fait par toutes les cases à la fois */
export const INTERDITS_ENSEMBLE = {
  empiler: PARTAGE_PILE, depiler: PARTAGE_PILE,
  salle_grille: PARTAGE_PILE, salle_prendre: PARTAGE_PILE, salle_couper: 'couper une salle, c\'est le travail d\'une seule salle à la fois (et les salles sont rangées sur la pile, qu\'on ne peut pas partager)', salle_moities: PARTAGE_PILE,
  ajouter: PARTAGE_LISTE, retirer: PARTAGE_LISTE, vider: PARTAGE_LISTE,
  aller: PION, avancer: `« avancer » déplace le pion, et ${PION}. Pour casser un mur, prends plutôt « casser le mur »`,
  pour_chaque: `une boucle « pour chaque case » promène le pion, et ${PION}`,
  sortir: 'quand toutes les cases travaillent en même temps, il n\'y a pas de « première » qui pourrait arrêter la boucle pour les autres',
  arreter: 'quand toutes les cases travaillent en même temps, aucune ne peut arrêter le programme toute seule',
};

/** Les blocs « Quand je lance » d'un programme */
export function chapeaux(json) {
  const tous = (json && json.blocks && json.blocks.blocks) || [];
  return tous.filter((b) => b.type === 'quand_lancer');
}

const sous = (b, nom) => (b.inputs && b.inputs[nom] ? (b.inputs[nom].block || null) : null);
const champ = (b, nom) => (b.fields ? b.fields[nom] : undefined);
const DIRS = ['nord', 'est', 'sud', 'ouest'];
const DE_LA = { nord: 'du nord', est: 'de l\'est', sud: 'du sud', ouest: 'de l\'ouest' };

/** Le bloc en mots, avec ses menus (« casser le mur de l'est », « si « la case courante est au bord du nord » ») */
export function libelle(b) {
  const cond = champ(b, 'COND');
  if (b.type === 'si' || b.type === 'si_sinon') return `si « ${texteCondition(cond)} »`;
  if (b.type === 'tant_que') return `tant que « ${texteCondition(cond)} »`;
  if (b.type === 'repeter') return `répéter ${champ(b, 'N')} fois`;
  const def = BLOCS.find((d) => d.type === b.type);
  if (!def) return b.type;
  const morceaux = [];
  for (let k = 0; def[`message${k}`] !== undefined; k++) {
    const args = def[`args${k}`] || [];
    morceaux.push(def[`message${k}`].replace(/%(\d)/g, (_, i) => {
      const a = args[Number(i) - 1];
      if (!a || a.type !== 'field_dropdown') return '';
      const v = champ(b, a.name);
      if (a.name === 'FILTRE') return LIEUX_HASARD.has(champ(b, 'LIEU')) && v && v !== 'tout' ? texteFiltre(v) : '';
      const o = a.options.find((x) => x[1] === v) || a.options[0];
      return o[0];
    }).replace('↳', ''));
  }
  return morceaux.map((x) => x.trim()).filter(Boolean).join(' ');
}

export function* executer(json, plateau, { aleatoire = Math.random, compteur = null } = {}) {
  // p et lab changent seulement pendant une boucle « en même temps » : chaque case travaille sur sa copie de la photo
  let p = plateau;
  let lab = p.lab;
  let ensemble = 0;        // > 0 : on est dans une boucle « pour chaque case … en même temps »
  const nom = (c) => (estCase(c) ? `<b>${nomCase(lab, c)}</b>` : '<i>rien</i>');
  let avant = null;        // la case d'avant
  let salle = null;        // { x0, y0, x1, y1 } : la salle prise sur la pile
  let moities = null;      // [premiere, seconde] après « couper la salle »
  let tirages = [];        // les hasards tirés pendant le bloc en cours (pour le texte)
  let change = false;
  let action = null;
  const cpt = compteur || { tirages: 0, utiles: 0 };
  let recents = [];        // les tirages depuis le dernier mur cassé : { c, utile }
  let sansCompter = false; // (le « tout d'un coup » d'une boucle en même temps : déjà compté case par case)

  function estCase(c) { return Number.isInteger(c) && c >= 0 && c < lab.n; }
  const ici = () => (estCase(p.courante) ? p.courante : null);
  function hasard(t) { return t[Math.floor(aleatoire() * t.length)]; }
  function faire(a) {
    const photo = () => JSON.stringify([p.courante, a.type === 'casser' || a.type === 'fermer' ? lab.ouvert(a.a, a.b) : null, p.visitees.size, p.pile.length, p.liste.length, a.type === 'colorier' ? p.couleurs[a.c] : null]);
    const x = photo();
    const fermeAvant = a.type === 'casser' && !lab.ouvert(a.a, a.b);
    appliquerBase(p, a);
    if (x !== photo()) change = true;
    if (fermeAvant && lab.ouvert(a.a, a.b) && !sansCompter) utiles(a.a, a.b);
    action = a;
  }
  function noterTirage(c) { const t = { c, utile: false }; cpt.tirages++; recents.push(t); return t; }
  function rendreUtile(t) { if (t && !t.utile) { t.utile = true; cpt.utiles++; } }
  function utiles(a, z) {
    for (const x of [a, z]) { for (let k = recents.length - 1; k >= 0; k--) if (recents[k].c === x && !recents[k].utile) { rendreUtile(recents[k]); break; } }
    recents = [];
  }
  function evt(b, texte, extra = null) {
    const t = tirages.length ? `${texte}<br>🎲 ${tirages.join(' ; ')}` : texte;
    const e = { id: b.id, texte: t, change, action, ...(extra || {}) };
    tirages = []; change = false; action = null;
    return e;
  }
  function deplacer(c) {
    const depuis = ici();
    avant = depuis;
    faire({ type: 'aller', c });
    action = { type: 'aller', c, depuis };
  }

  // ---------- Les cases désignées par les menus ----------
  function voisinsDe(c, sorte) {
    if (!estCase(c)) return [];
    const v = lab.voisins(c).map((x) => x.c);
    if (sorte === 'non-visites') return v.filter((x) => !p.visitees.has(x));
    if (sorte === 'visites') return v.filter((x) => p.visitees.has(x));
    return v;
  }
  function tirer(liste, quoi) {
    if (!liste.length) { noterTirage(null); tirages.push(`${quoi} : il n'y en a aucun, donc <i>rien</i>`); return null; }
    const c = hasard(liste);
    noterTirage(c);
    tirages.push(liste.length > 1 ? `${quoi} : tiré au hasard parmi ${liste.length} → ${nom(c)}` : `${quoi} : un seul possible → ${nom(c)}`);
    return c;
  }
  const toutes = () => Array.from({ length: lab.n }, (_, i) => i);
  /** Le filtre d'un tirage (deuxième menu) : la case x va-t-elle bien ? (lu sur le plateau, donc sur la photo « en même temps ») */
  function accepte(x, f) {
    switch (f) {
      case 'voisin-autre-couleur': return lab.voisins(x).some((y) => !memeCouleur(x, y.c));
      case 'autre-couleur': return !memeCouleur(x, ici());
      case 'non-visitee': return !p.visitees.has(x);
      case 'visitee': return p.visitees.has(x);
      case 'voisin-non-visite': return lab.voisins(x).some((y) => !p.visitees.has(y.c));
      default: return true;
    }
  }
  function lieu(v, filtre = 'tout') {
    const c = ici();
    if (DIRS.includes(v)) return c === null ? null : lab.voisin(c, v);
    const f = filtre && filtre !== 'tout' ? filtre : null;
    const tirerF = (liste, quoi) => (f ? tirer(liste.filter((x) => accepte(x, f)), `${quoi} ${texteFiltre(f)}`) : tirer(liste, quoi));
    switch (v) {
      case 'depart': return 0;
      case 'hasard': return tirerF(toutes(), 'une case au hasard');
      case 'voisin': return tirerF(voisinsDe(c, 'tous'), 'un voisin');
      case 'voisin-non-visite': return tirerF(voisinsDe(c, 'non-visites'), 'un voisin non visité');
      case 'voisin-visite': return tirerF(voisinsDe(c, 'visites'), 'un voisin visité');
      case 'visitee': return tirerF(toutes().filter((x) => p.visitees.has(x)), 'une case visitée');
      case 'premiere-non-visitee': { const k = toutes().find((x) => !p.visitees.has(x)); return k === undefined ? null : k; }
      case 'haut-pile': return p.pile.length ? p.pile[p.pile.length - 1] : null;
      case 'liste': return tirerF(p.liste.slice(), 'une case de la liste');
      case 'avant': return estCase(avant) ? avant : null;
      default: return null;
    }
  }
  const couleur = (c) => (estCase(c) ? p.couleurs[c] : null);
  function memeCouleur(a, b) { return estCase(a) && estCase(b) && couleur(a) !== null && couleur(a) === couleur(b); }

  // ---------- Les conditions ----------
  function vrai(cond) {
    const c = ici();
    const bord = (d) => c !== null && lab.voisin(c, d) === null;
    switch (cond) {
      case 'voisins-non-visites': return voisinsDe(c, 'non-visites').length > 0;
      case 'aucun-voisin-non-visite': return voisinsDe(c, 'non-visites').length === 0;
      case 'voisins-visites': return voisinsDe(c, 'visites').length > 0;
      case 'visitee': return c !== null && p.visitees.has(c);
      case 'pas-visitee': return !(c !== null && p.visitees.has(c));
      case 'coloriee': return couleur(c) !== null;
      case 'pas-coloriee': return couleur(c) === null;
      case 'meme-couleur-avant': return memeCouleur(c, avant);
      case 'autre-couleur-avant': return !memeCouleur(c, avant);
      case 'meme-couleur-ouest': return memeCouleur(c, c === null ? null : lab.voisin(c, 'ouest'));
      case 'autre-couleur-ouest': return !memeCouleur(c, c === null ? null : lab.voisin(c, 'ouest'));
      case 'dans-pile': return c !== null && p.pile.includes(c);
      case 'pas-dans-pile': return !(c !== null && p.pile.includes(c));
      case 'haut-pile': return c !== null && p.pile.length > 0 && p.pile[p.pile.length - 1] === c;
      case 'pas-haut-pile': return !(c !== null && p.pile.length > 0 && p.pile[p.pile.length - 1] === c);
      case 'dans-liste': return c !== null && p.liste.includes(c);
      case 'pas-dans-liste': return !(c !== null && p.liste.includes(c));
      case 'bord-nord': case 'bord-est': case 'bord-sud': case 'bord-ouest': return bord(cond.slice(5));
      case 'pas-bord-nord': case 'pas-bord-est': case 'pas-bord-sud': case 'pas-bord-ouest': return c !== null && !bord(cond.slice(9));
      case 'doit-descendre': {
        if (c === null || couleur(c) === null) return false;
        const y = lab.y(c);
        const ligne = Array.from({ length: lab.colonnes }, (_, x) => lab.index(x, y));
        const famille = ligne.filter((x) => couleur(x) === couleur(c));
        const derniere = famille[famille.length - 1] === c;
        const porte = famille.some((x) => { const s = lab.voisin(x, 'sud'); return s !== null && lab.ouvert(x, s); });
        return derniere && !porte;
      }
      case 'pile-pas-vide': return p.pile.length > 0;
      case 'pile-vide': return p.pile.length === 0;
      case 'liste-pas-vide': return p.liste.length > 0;
      case 'liste-vide': return p.liste.length === 0;
      case 'reste-non-visitees': return p.visitees.size < lab.n;
      case 'toutes-visitees': return p.visitees.size >= lab.n;
      case 'plusieurs-couleurs': case 'une-couleur': {
        const n = new Set(p.couleurs.filter((x) => x !== null)).size;
        return cond === 'plusieurs-couleurs' ? n > 1 : n <= 1;
      }
      case 'pile': case 'face': {
        const v = aleatoire() < 0.5;
        tirages.push(`la pièce dit ${v ? 'pile' : 'face'}`);
        return cond === 'pile' ? v : !v;
      }
      case 'salle-coupable': return !!salle && salle.x1 > salle.x0 && salle.y1 > salle.y0;
      case 'salle-large': return !!salle && salle.x1 - salle.x0 > salle.y1 - salle.y0;
      case 'salle-haute': return !!salle && salle.y1 - salle.y0 > salle.x1 - salle.x0;
      case 'salle-carree': return !!salle && salle.x1 - salle.x0 === salle.y1 - salle.y0;
      default: return false;
    }
  }

  // ---------- Les murs ----------
  const rien = (quoi) => `${quoi} : il n'y a pas de case ici (<i>rien</i>), donc rien à faire.`;
  function murVers(b, cible, type, texteCible) {
    const c = ici();
    const verbe = type === 'casser' ? 'casser' : 'poser';
    if (c === null) return rien(verbe);
    if (cible === null) return `${verbe} le mur ${texteCible} : ${DIRS.some((d) => texteCible === DE_LA[d]) ? `${nom(c)} est au bord, il n'y a pas de mur à ${verbe} de ce côté` : 'il n\'y a pas de case de ce côté'}.`;
    if (!lab.sontVoisines(c, cible)) return `${nom(c)} et ${nom(cible)} ne se touchent pas : il n'y a pas de mur entre elles.`;
    faire({ type, a: c, b: cible });
    return decrireBase(lab, { type, a: c, b: cible });
  }
  function nouvelleCouleur() { let m = -1; for (const x of p.couleurs) if (x !== null && x > m) m = x; return m + 1; }
  function caseModele(v) {
    const c = ici();
    if (v === 'avant') return estCase(avant) ? avant : null;
    return c === null ? null : lab.voisin(c, v);
  }
  const nomModele = (v) => (v === 'avant' ? 'la case d\'avant' : `la case ${v === 'nord' ? 'au nord' : v === 'sud' ? 'au sud' : `à l'${v}`}`);

  // ---------- Les salles ----------
  const coin = (x, y) => lab.index(x, y);
  function poserSalle(s) { faire({ type: 'empiler', c: coin(s.x0, s.y0) }); faire({ type: 'empiler', c: coin(s.x1, s.y1) }); }
  const decrireSalle = (s) => `${nom(coin(s.x0, s.y0))}–${nom(coin(s.x1, s.y1))} (${s.x1 - s.x0 + 1} × ${s.y1 - s.y0 + 1})`;
  function nombre(a, z, quoi) { const v = a + Math.floor(aleatoire() * (z - a + 1)); tirages.push(`${quoi} : ${v - a + 1} sur ${z - a + 1}`); return v; }

  // ---------- Instructions ----------
  function* suite(b) {
    while (b) { if (b.enabled !== false) yield* instruction(b); b = b.next ? b.next.block : null; }
  }
  function* boucle(corps) {
    try { yield* suite(corps); } catch (e) { if (e instanceof Sortir) return false; throw e; }
    return true;
  }

  function* instruction(b) {
    if (ensemble && INTERDITS_ENSEMBLE[b.type]) throw new Interdit(b, INTERDITS_ENSEMBLE[b.type]);
    switch (b.type) {
      case 'aller': {
        const c = lieu(champ(b, 'LIEU'), champ(b, 'FILTRE'));
        if (c === null) { yield evt(b, rien('aller')); break; }
        deplacer(c);
        yield evt(b, `aller en ${nom(c)}`); break;
      }
      case 'avancer': {
        const de = ici(); const c = lieu(champ(b, 'LIEU'));
        if (c === null) { yield evt(b, rien('avancer')); break; }
        if (de === null || !lab.sontVoisines(de, c)) { yield evt(b, `${nom(c)} n'est pas juste à côté de la case courante : on ne peut pas y avancer.`); break; }
        faire({ type: 'casser', a: de, b: c }); deplacer(c); faire({ type: 'marquer', c });
        action = { type: 'avancer', a: de, b: c, depuis: de, c };
        yield evt(b, `avancer de ${nom(de)} vers ${nom(c)} : on casse le mur, on y va, on la marque`); break;
      }
      case 'casser': case 'poser': {
        const v = champ(b, 'MUR'); const c = ici();
        const type = b.type === 'casser' ? 'casser' : 'fermer';
        let cible; let texte;
        if (DIRS.includes(v)) { cible = c === null ? null : lab.voisin(c, v); texte = DE_LA[v]; }
        else if (v === 'avant') { cible = estCase(avant) ? avant : null; texte = 'vers la case d\'avant'; }
        else if (v === 'voisin-autre-couleur') { cible = tirer(voisinsDe(c, 'tous').filter((x) => !memeCouleur(c, x)), 'un voisin d\'une autre couleur'); texte = 'vers un voisin d\'une autre couleur'; }
        else { cible = tirer(voisinsDe(c, v === 'voisin-visite' ? 'visites' : 'tous'), v === 'voisin-visite' ? 'un voisin visité' : 'un voisin'); texte = 'vers un voisin'; }
        yield evt(b, murVers(b, cible, type, texte)); break;
      }
      case 'casser_familles': {
        // Kruskal exact : chaque mur entre deux couleurs différentes a la même chance
        const murs = lab.murs().filter(([x, z]) => !lab.ouvert(x, z) && !memeCouleur(x, z));
        const t = noterTirage(null);
        if (!murs.length) { tirages.push('un mur entre deux familles différentes : il n\'y en a aucun, donc <i>rien</i>'); yield evt(b, 'casser un mur entre deux familles différentes : il n\'y en a plus, rien à faire.'); break; }
        const [x, z] = hasard(murs);
        tirages.push(murs.length > 1 ? `un mur entre deux familles différentes : tiré au hasard parmi ${murs.length} → ${nom(x)} | ${nom(z)}` : `un mur entre deux familles différentes : un seul possible → ${nom(x)} | ${nom(z)}`);
        faire({ type: 'casser', a: x, b: z });
        rendreUtile(t);
        const ancienne = p.couleurs[z]; const nouvelle = p.couleurs[x];
        const qui = ancienne === null ? [z] : toutes().filter((i) => p.couleurs[i] === ancienne);
        for (const i of qui) faire({ type: 'colorier', c: i, couleur: nouvelle });
        action = { type: 'casser', a: x, b: z };
        yield evt(b, `casser le mur entre ${nom(x)} et ${nom(z)} : toute la famille de ${nom(z)} (${qui.length} case${qui.length > 1 ? 's' : ''}) prend la couleur de ${nom(x)}`);
        break;
      }
      case 'marquer': { const c = ici(); if (c === null) { yield evt(b, rien('marquer')); break; } faire({ type: 'marquer', c }); yield evt(b, `marquer ${nom(c)}`); break; }
      case 'colorier': {
        const c = ici(); const v = champ(b, 'COMME');
        if (c === null) { yield evt(b, rien('colorier')); break; }
        if (v === 'nouvelle') { faire({ type: 'colorier', c, couleur: nouvelleCouleur() }); yield evt(b, `colorier ${nom(c)} avec une nouvelle couleur`); break; }
        const m = caseModele(v);
        if (m === null) { yield evt(b, `colorier comme ${nomModele(v)} : il n'y a pas de case de ce côté.`); break; }
        faire({ type: 'colorier', c, couleur: p.couleurs[m] }); yield evt(b, `colorier ${nom(c)} comme ${nom(m)}`); break;
      }
      case 'repeindre': {
        const c = ici(); const m = caseModele(champ(b, 'MODELE'));
        if (c === null || m === null) { yield evt(b, rien('repeindre')); break; }
        const ancienne = p.couleurs[c]; const nouvelle = p.couleurs[m];
        const qui = ancienne === null ? [c] : toutes().filter((i) => p.couleurs[i] === ancienne);
        for (const i of qui) faire({ type: 'colorier', c: i, couleur: nouvelle });
        action = { type: 'colorier', c };
        yield evt(b, `toute la famille de ${nom(c)} (${qui.length} case${qui.length > 1 ? 's' : ''}) prend la couleur de ${nom(m)}`); break;
      }
      case 'empiler': { const c = ici(); if (c === null) { yield evt(b, rien('poser sur la pile')); break; } faire({ type: 'empiler', c }); yield evt(b, `poser ${nom(c)} sur la pile`); break; }
      case 'depiler': {
        if (!p.pile.length) { yield evt(b, 'enlever le haut de la pile : la pile est déjà vide.'); break; }
        const c = p.pile[p.pile.length - 1]; faire({ type: 'depiler' }); action = { type: 'depiler', c };
        yield evt(b, `enlever ${nom(c)} du haut de la pile`); break;
      }
      case 'ajouter': {
        const c = ici();
        if (c === null) { yield evt(b, rien('ajouter à la liste')); break; }
        const qui = champ(b, 'QUOI') === 'voisins-non-visites' ? voisinsDe(c, 'non-visites') : [c];
        const neufs = qui.filter((x) => !p.liste.includes(x));
        for (const x of neufs) faire({ type: 'ajouter', c: x });
        if (neufs.length === 1 && Number.isInteger(neufs[0])) action = { type: 'ajouter', c: neufs[0] };
        yield evt(b, !qui.length ? 'ajouter les voisins non visités : il n\'y en a aucun.'
          : neufs.length ? `ajouter ${neufs.map(nom).join(', ')} à la liste` : `${qui.map(nom).join(', ')} : déjà dans la liste.`);
        break;
      }
      case 'retirer': { const c = ici(); if (c === null) { yield evt(b, rien('retirer de la liste')); break; } faire({ type: 'retirer', c }); yield evt(b, `retirer ${nom(c)} de la liste`); break; }
      case 'vider': faire({ type: 'vider' }); yield evt(b, 'vider la liste'); break;
      case 'salle_grille': {
        const s = { x0: 0, y0: 0, x1: lab.colonnes - 1, y1: lab.lignes - 1 };
        poserSalle(s); yield evt(b, `poser la salle ${decrireSalle(s)} sur la pile (ses deux coins)`); break;
      }
      case 'salle_prendre': {
        if (p.pile.length < 2) { yield evt(b, 'prendre une salle : la pile n\'a pas deux coins.'); salle = null; break; }
        const fin = p.pile[p.pile.length - 1]; faire({ type: 'depiler' });
        const debut = p.pile[p.pile.length - 1]; faire({ type: 'depiler' });
        salle = { x0: Math.min(lab.x(debut), lab.x(fin)), y0: Math.min(lab.y(debut), lab.y(fin)), x1: Math.max(lab.x(debut), lab.x(fin)), y1: Math.max(lab.y(debut), lab.y(fin)) };
        moities = null;
        deplacer(coin(salle.x0, salle.y0));
        yield evt(b, `prendre la salle ${decrireSalle(salle)}`); break;
      }
      case 'salle_couper': {
        const debout = champ(b, 'SENS') !== 'couche';
        if (!salle) { yield evt(b, 'couper la salle : il n\'y a pas de salle (prends-en une sur la pile).'); break; }
        const s = salle;
        if (debout ? s.x1 === s.x0 : s.y1 === s.y0) { yield evt(b, `couper la salle par un mur ${debout ? 'debout' : 'couché'} : elle est trop étroite (une seule case de ${debout ? 'large' : 'haut'}).`); break; }
        if (debout) {
          const k = nombre(s.x0, s.x1 - 1, 'place du mur (de gauche à droite)'); const porte = nombre(s.y0, s.y1, 'place de la porte (de haut en bas)');
          for (let y = s.y0; y <= s.y1; y++) if (y !== porte) faire({ type: 'fermer', a: coin(k, y), b: coin(k + 1, y) });
          moities = [{ ...s, x1: k }, { ...s, x0: k + 1 }];
        } else {
          const k = nombre(s.y0, s.y1 - 1, 'place du mur (de haut en bas)'); const porte = nombre(s.x0, s.x1, 'place de la porte (de gauche à droite)');
          for (let x = s.x0; x <= s.x1; x++) if (x !== porte) faire({ type: 'fermer', a: coin(x, k), b: coin(x, k + 1) });
          moities = [{ ...s, y1: k }, { ...s, y0: k + 1 }];
        }
        action = null;
        yield evt(b, `couper la salle par un mur ${debout ? 'debout' : 'couché'} : deux moitiés, ${decrireSalle(moities[0])} et ${decrireSalle(moities[1])}`); break;
      }
      case 'salle_moities': {
        if (!moities) { yield evt(b, 'poser les deux moitiés : la salle n\'a pas été coupée.'); break; }
        poserSalle(moities[1]); poserSalle(moities[0]);
        yield evt(b, `poser les moitiés sur la pile : ${decrireSalle(moities[1])}, puis ${decrireSalle(moities[0])} au-dessus`);
        moities = null; break;
      }
      case 'repeter': {
        const n = Math.max(0, Math.floor(Number(champ(b, 'N'))) || 0);
        for (let k = 1; k <= n; k++) {
          yield evt(b, `répéter : tour ${k} sur ${n}`, { ok: true });
          if (!(yield* boucle(sous(b, 'FAIRE')))) break;
        }
        if (!n) yield evt(b, 'répéter 0 fois : rien à faire', { ok: false });
        break;
      }
      case 'tant_que': {
        const cond = champ(b, 'COND');
        for (;;) {
          const ok = vrai(cond);
          yield evt(b, ok ? `tant que : « ${texteCondition(cond)} », c'est <b>vrai</b>, on fait l'intérieur` : `tant que : « ${texteCondition(cond)} », c'est <b>faux</b>, la boucle s'arrête`, { ok });
          if (!ok) break;
          if (!(yield* boucle(sous(b, 'FAIRE')))) break;
        }
        break;
      }
      case 'si': {
        const cond = champ(b, 'COND'); const ok = vrai(cond);
        yield evt(b, ok ? `si « ${texteCondition(cond)} » : c'est <b>vrai</b>, on fait l'intérieur` : `si « ${texteCondition(cond)} » : c'est <b>faux</b>, on passe`, { ok });
        if (ok) yield* suite(sous(b, 'ALORS'));
        break;
      }
      case 'si_sinon': {
        const cond = champ(b, 'COND'); const ok = vrai(cond);
        yield evt(b, ok ? `si « ${texteCondition(cond)} » : c'est <b>vrai</b>, on fait le premier morceau` : `si « ${texteCondition(cond)} » : c'est <b>faux</b>, on fait le morceau « sinon »`, { ok });
        yield* suite(sous(b, ok ? 'ALORS' : 'SINON'));
        break;
      }
      case 'pour_chaque': {
        const s = champ(b, 'SORTE'); const c = ici();
        const l = s === 'non-visitees' ? toutes().filter((x) => !p.visitees.has(x))
          : s === 'visitees' ? toutes().filter((x) => p.visitees.has(x))
            : s === 'ligne' ? (c === null ? [] : Array.from({ length: lab.colonnes }, (_, x) => lab.index(x, lab.y(c))))
              : s === 'liste' ? p.liste.slice() : toutes();
        if (!l.length) { yield evt(b, 'pour chaque case : il n\'y en a aucune, rien à faire'); break; }
        if (estCoche(champ(b, 'ENSEMBLE'))) { yield* toutesEnsemble(b, l); break; }
        for (let k = 0; k < l.length; k++) {
          deplacer(l[k]);
          yield evt(b, `pour chaque case : tour ${k + 1} sur ${l.length}, le pion va en ${nom(l[k])}`);
          if (!(yield* boucle(sous(b, 'FAIRE')))) break;
        }
        break;
      }
      case 'sortir': yield evt(b, 'sortir de la boucle'); throw new Sortir();
      case 'arreter': yield evt(b, 'arrêter le programme'); throw new Arret();
      default: yield evt(b, `(bloc inconnu : ${b.type})`);
    }
  }


  // ---------- « pour chaque case … en même temps » ----------
  // 1. On prend une PHOTO du plateau. 2. Chaque case de la liste (en lisant) reçoit sa copie de la photo,
  //    le pion chez elle, et fait l'intérieur dessus : elle voit ses propres changements, jamais ceux des autres.
  //    Les dés sont tirés case par case, dans l'ordre de lecture (comme sans la case cochée).
  // 3. On rassemble ce que chaque case a changé (murs, marques, couleurs) et on l'applique D'UN SEUL COUP :
  //    une seule étape. Deux cases qui veulent la même chose différemment : la dernière en lisant gagne (la bulle le dit).
  // La pile, la liste, déplacer le pion, sortir ou arrêter : arrêt gentil (voir INTERDITS_ENSEMBLE).
  // Pour REGARDER ce qui se passe dedans (sans rien changer au résultat) : avant le « tout d'un coup », des
  // SOUS-ÉTAPES rejouent les cases ENSEMBLE, bloc par bloc (« au pas ») : chaque bloc de l'intérieur s'allume une
  // fois pour toutes les cases qui le font ; à un « si », les cases du oui (vert) et du sinon (orange) se séparent ;
  // ce que chaque case veut changer apparaît en fantôme (pointillés, couleurs pâles) sur la photo, qui ne bouge pas.
  // Les sous-étapes sont calculées APRÈS que toutes les cases ont travaillé (mêmes dés, même résultat) : comme chaque
  // case ne regarde que la photo, l'ordre dans lequel on les regarde ne change rien.
  const instantane = (q) => ({ passages: new Set(q.lab.passages), visitees: new Set(q.visitees), couleurs: q.couleurs.slice() });
  function difference(x, y) {
    const d = { murs: [], marques: [], couleurs: [] };
    for (const k of y.passages) if (!x.passages.has(k)) d.murs.push([k, true]);
    for (const k of x.passages) if (!y.passages.has(k)) d.murs.push([k, false]);
    for (const v of y.visitees) if (!x.visitees.has(v)) d.marques.push(v);
    for (let i = 0; i < y.couleurs.length; i++) if (y.couleurs[i] !== x.couleurs[i]) d.couleurs.push([i, y.couleurs[i]]);
    return d;
  }
  /** Les sous-étapes « au pas » d'une boucle en même temps, à partir de ce que chaque case a fait (traces) */
  function sousEtapes(b, corps, l, traces) {
    const pos = new Map(l.map((c) => [c, 0]));
    const prochain = (c) => traces.get(c)[pos.get(c)];
    const fant = { murs: new Map(), marques: new Set(), couleurs: new Map() };
    const liste = [];
    const consommer = (c) => {
      const e = prochain(c); pos.set(c, pos.get(c) + 1);
      for (const [k, v] of e.d.murs) fant.murs.set(k, v);
      for (const x of e.d.marques) fant.marques.add(x);
      for (const [x, v] of e.d.couleurs) fant.couleurs.set(x, v);
      return e;
    };
    const s = (n, mot) => `${n} ${mot}${n > 1 ? 's' : ''}`;
    const pousser = (x, cases, pions, texte) => liste.push({
      id: x.id, texte, cases, pions,
      fantomes: { murs: [...fant.murs].map(([k, v]) => { const [a, z] = k.split('-').map(Number); return { a, b: z, casse: v }; }), marques: [...fant.marques], couleurs: Object.fromEntries(fant.couleurs) },
    });
    const tons = (oui, non) => Object.fromEntries([...oui.map((c) => [c, 'bon']), ...non.map((c) => [c, 'attention'])]);
    pousser(b, Object.fromEntries(l.map((c) => [c, 'choix'])), l.slice(), `📸 On prend une <b>photo</b> du plateau. Les ${l.length} cases vont faire l'intérieur <b>toutes ensemble</b>, bloc par bloc, chacune sur la photo (un pion pâle dans chaque case).`);
    function rejouer(chaine, cellules) {
      for (let x = chaine; x; x = x.next ? x.next.block : null) {
        if (x.enabled === false) continue;
        const ici = cellules.filter((c) => { const e = prochain(c); return e && e.id === x.id; });
        if (!ici.length) continue;
        if (x.type === 'si' || x.type === 'si_sinon') {
          const oui = []; const non = [];
          for (const c of ici) (consommer(c).ok ? oui : non).push(c);
          pousser(x, tons(oui, non), ici, `${libelle(x)} : <b>vrai</b> pour ${s(oui.length, 'case')} (en vert), <b>faux</b> pour ${s(non.length, 'case')} (en orange).${x.type === 'si_sinon' ? ' Les vertes font le premier morceau, puis les orange le morceau « sinon ».' : ''}`);
          rejouer(sous(x, 'ALORS'), oui);
          if (x.type === 'si_sinon') rejouer(sous(x, 'SINON'), non);
        } else if (x.type === 'tant_que' || x.type === 'repeter') {
          let actifs = ici; let tour = 0;
          while (actifs.length) {
            tour++;
            const oui = []; const non = [];
            for (const c of actifs) (consommer(c).ok ? oui : non).push(c);
            pousser(x, tons(oui, non), actifs, `${libelle(x)}, tour ${tour} : on continue pour ${s(oui.length, 'case')} (en vert)${non.length ? `, ${s(non.length, 'case')} (en orange) ${non.length > 1 ? 'ont' : 'a'} fini` : ''}.`);
            rejouer(sous(x, 'FAIRE'), oui);
            actifs = oui.filter((c) => { const e = prochain(c); return e && e.id === x.id; });
          }
        } else {
          for (const c of ici) consommer(c);
          pousser(x, Object.fromEntries(ici.map((c) => [c, 'choix'])), ici, `« ${libelle(x)} » : ${ici.length > 1 ? `les ${ici.length} cases allumées le font en même temps, chacune sur la photo. Ce qu'elles veulent changer` : 'une seule case le fait, sur la photo. Ce qu\'elle veut changer'} est noté en <b>pointillés</b> : rien n'est encore vraiment changé.`);
        }
      }
    }
    rejouer(corps, l);
    return liste;
  }

  function* toutesEnsemble(b, l) {
    const reel = p; const photo = p.copie(); const avantPhoto = avant;
    const voulu = new Map(); // clé → { v, c } : ce qui sera changé, et par quelle case
    const conflits = new Map(); // clé → nombre de cases en désaccord
    const corps = sous(b, 'FAIRE');
    const noter = (cle, v, c) => {
      const d = voulu.get(cle);
      if (d && d.v !== v) conflits.set(cle, (conflits.get(cle) || 1) + 1);
      voulu.set(cle, { v, c });
    };
    let des = 0;
    const traces = new Map(); // case → ce qu'elle a fait, bloc par bloc : [{ id, ok, d }]
    const tirer0 = aleatoire;
    aleatoire = () => { des++; return tirer0(); };
    try {
      for (const c of l) {
        const q = photo.copie(); q.courante = c;
        p = q; lab = q.lab; avant = avantPhoto; ensemble++;
        const trace = []; traces.set(c, trace);
        try {
          const g = suite(corps);
          let n = 0; let avantBloc = instantane(q);
          for (let r = g.next(); !r.done; r = g.next()) {
            if (++n > MAX_SANS_CHANGEMENT) throw new Interdit(b, `dans la case ${nom(c)}, l'intérieur ne finit pas (une boucle « tant que » attend quelque chose qui n'arrive jamais ?)`);
            const apres = instantane(q);
            trace.push({ id: r.value.id, ok: r.value.ok, d: difference(avantBloc, apres) });
            avantBloc = apres;
          }
        } finally { ensemble--; }
        // ce que cette case a changé, par rapport à la photo
        for (const k of q.lab.passages) if (!photo.lab.passages.has(k)) noter(`m${k}`, true, c);
        for (const k of photo.lab.passages) if (!q.lab.passages.has(k)) noter(`m${k}`, false, c);
        for (const x of q.visitees) if (!photo.visitees.has(x)) noter(`v${x}`, true, c);
        for (let x = 0; x < q.n; x++) {
          if (q.couleurs[x] !== photo.couleurs[x]) noter(`c${x}`, q.couleurs[x], c);
          if (q.numeros[x] !== photo.numeros[x]) noter(`n${x}`, q.numeros[x], c);
        }
      }
    } catch (e) {
      p = reel; lab = reel.lab; avant = avantPhoto; aleatoire = tirer0; tirages = [];
      if (!(e instanceof Interdit)) throw e;
      const message = `🛑 <b>J'ai arrêté ton programme</b>, gentiment : dans une boucle <b>« pour chaque case … en même temps »</b>, toutes les cases travaillent à la fois. Or ${e.message}.<br>Décoche <b>en même temps</b>, ou enlève ce bloc (il est allumé) de la boucle.`;
      yield { id: e.b.id, texte: message, change: false, action: null, arret: message };
      throw new Arret();
    }
    p = reel; lab = reel.lab; aleatoire = tirer0; tirages = []; avant = avantPhoto;
    // les sous-étapes, pour regarder (rien ne change sur le plateau)
    const vues = sousEtapes(b, corps, l, traces);
    for (let k = 0; k < vues.length; k++) {
      const v = vues[k];
      yield { id: v.id, texte: `<b>En même temps</b>, sous-étape ${k + 1}/${vues.length} : ${v.texte}`, change: false, sous: true, sousEtape: k + 1, sousEtapes: vues.length,
        action: { type: 'ensemble-sous', cases: v.cases, pions: v.pions, fantomes: v.fantomes } };
    }
    // tout d'un seul coup
    sansCompter = true;
    const murs = []; const cases = {}; let casses = 0; let poses = 0; let marques = 0; let colories = 0;
    for (const [cle, { v }] of voulu) {
      const genre = cle[0]; const reste = cle.slice(1);
      if (genre === 'm') {
        const [a, z] = reste.split('-').map(Number);
        faire({ type: v ? 'casser' : 'fermer', a, b: z });
        murs.push({ a, b: z, ton: conflits.has(cle) ? 'erreur' : v ? 'bon' : 'attention' });
        if (v) casses++; else poses++;
      } else {
        const x = Number(reste);
        if (genre === 'v') { faire({ type: 'marquer', c: x }); marques++; }
        if (genre === 'c') { faire({ type: 'colorier', c: x, couleur: v }); colories++; }
        if (genre === 'n') faire({ type: 'numeroter', c: x, n: v });
        cases[x] = conflits.has(cle) ? 'erreur' : 'choix';
      }
    }
    sansCompter = false;
    const derniere = l[l.length - 1];
    avant = avantPhoto; p.courante = derniere;
    action = { type: 'ensemble', murs, cases, toutes: l.slice() };
    const s = (n, mot) => `${n} ${mot}${n > 1 ? 's' : ''}`;
    const fait = [casses && `${s(casses, 'mur')} cassé${casses > 1 ? 's' : ''}`, poses && `${s(poses, 'mur')} posé${poses > 1 ? 's' : ''}`,
      marques && `${s(marques, 'case')} marquée${marques > 1 ? 's' : ''}`, colories && `${s(colories, 'case')} coloriée${colories > 1 ? 's' : ''}`].filter(Boolean);
    let texte = `pour chaque case, <b>en même temps</b> : les ${l.length} cases regardent la <b>même photo</b> du plateau, chacune décide pour elle, puis <b>tout change d'un seul coup</b> : ${fait.length ? fait.join(', ') : 'rien n\'a changé'}.`;
    if (des) texte += `<br>🎲 ${s(des, 'tirage')} au hasard (chaque case a tiré les siens).`;
    if (conflits.size) {
      const qui = [...conflits.keys()].map((k) => (k[0] === 'm' ? `le mur ${k.slice(1).split('-').map((x) => nom(Number(x))).join('–')}` : nom(Number(k.slice(1)))));
      texte += `<br>⚠️ Désaccord : plusieurs cases voulaient changer ${qui.slice(0, 4).join(', ')}${qui.length > 4 ? '…' : ''} différemment. On applique dans l'ordre de lecture : <b>la dernière case gagne</b> (en rouge).`;
    }
    yield evt(b, texte);
  }

  const h = chapeaux(json);
  for (const chapeau of h) {
    yield evt(chapeau, '🏁 On lance le programme !');
    try { yield* suite(chapeau.next ? chapeau.next.block : null); } catch (e) { if (!(e instanceof Arret) && !(e instanceof Sortir)) throw e; }
  }
}

/** Un plateau tout neuf pour l'atelier à blocs : le pion part de la case de départ (A1) */
export function plateauDepart(colonnes, lignes) {
  const p = new Plateau(colonnes, lignes);
  p.courante = 0;
  return p;
}

/** Un pas vers l'ouest ? (le pion va dans une case de la même ligne, plus à gauche) */
export function versOuest(lab, action) {
  if (!action || (action.type !== 'aller' && action.type !== 'avancer')) return false;
  const de = action.depuis; const c = action.c;
  if (!Number.isInteger(de) || !Number.isInteger(c) || de === c) return false;
  return lab.y(de) === lab.y(c) && lab.x(c) < lab.x(de);
}

/**
 * Tout le programme d'un coup, sans écran.
 * Renvoie { plateau, fin: 'fini' | 'tourne-en-rond' | 'trop-long' | 'sans-depart' | 'arret', etapes, ouest: [[de, vers], …], message?, compteur: { tirages, utiles } }
 * ('arret' : un bloc interdit dans une boucle « en même temps » ; message = l'explication)
 */
export function lancer(json, colonnes, lignes, graine = 1, { max = MAX_ETAPES, maxSansChangement = MAX_SANS_CHANGEMENT } = {}) {
  const p = plateauDepart(colonnes, lignes);
  if (!chapeaux(json).length) return { plateau: p, fin: 'sans-depart', etapes: 0, ouest: [] };
  const compteur = { tirages: 0, utiles: 0 };
  const gen = executer(json, p, { aleatoire: hasardGraine(graine), compteur });
  let etapes = 0; let calme = 0; const ouest = [];
  for (;;) {
    const r = gen.next();
    if (r.done) return { plateau: p, fin: 'fini', etapes, ouest, compteur };
    if (r.value.sous) continue; // les sous-étapes « en même temps » servent seulement à regarder
    etapes++;
    if (r.value.arret) return { plateau: p, fin: 'arret', message: r.value.arret, etapes, ouest, compteur };
    calme = r.value.change ? 0 : calme + 1;
    if (versOuest(p.lab, r.value.action)) ouest.push([r.value.action.depuis, r.value.action.c]);
    if (calme > maxSansChangement) return { plateau: p, fin: 'tourne-en-rond', etapes, ouest, compteur };
    if (etapes > max) return { plateau: p, fin: 'trop-long', etapes, ouest, compteur };
  }
}

/** Combien de blocs sous « Quand je lance » (chaque ligne compte 1, un bloc en C aussi, 🏁 non) */
export function compterInstructions(json) {
  let n = 0;
  const voir = (b) => {
    if (!b) return;
    if (INSTRUCTIONS.has(b.type)) n++;
    for (const i of Object.values(b.inputs || {})) voir(i.block);
    if (b.next) voir(b.next.block);
  };
  for (const h of chapeaux(json)) voir(h.next && h.next.block);
  return n;
}

/** Tous les types de blocs utilisés sous « Quand je lance » */
export function typesUtilises(json) {
  const t = new Set();
  const voir = (b) => { if (!b) return; t.add(b.type); for (const i of Object.values(b.inputs || {})) voir(i.block); if (b.next) voir(b.next.block); };
  for (const h of chapeaux(json)) voir(h);
  return t;
}

export { DIRECTIONS };
