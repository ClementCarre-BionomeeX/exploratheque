// SPDX-License-Identifier: LGPL-3.0-or-later
// Les programmes gardés avant la refonte du 09/12 utilisent les anciens blocs (des cases, listes et
// conditions emboîtées dans de petits trous). On essaie de les traduire dans les nouveaux blocs-lignes.
//
//   estAJour(json)  true si le programme n'utilise que les nouveaux blocs
//   migrer(json)    { json, perdus } : le programme traduit (perdus = morceaux qu'on n'a pas su traduire,
//                   laissés de côté), ou null si le programme principal (sous 🏁) n'a pas pu être traduit.

import { BLOCS, TYPES, sujetDe } from './definitions.js';

// (une case à cocher peut manquer : un programme gardé avant elle la lit décochée ;
//  le filtre d'un tirage aussi : un programme gardé avant lui tire parmi toutes les cases)
const FACULTATIFS = new Set(['FILTRE']);
const CHAMPS = new Map(BLOCS.map((b) => [b.type, [...(b.args0 || []), ...(b.args1 || []), ...(b.args2 || [])].filter((a) => a.type && a.type.startsWith('field_') && a.type !== 'field_checkbox' && !FACULTATIFS.has(a.name)).map((a) => a.name)]));
const CORPS = new Set(['FAIRE', 'ALORS', 'SINON']);

/** Le programme n'utilise-t-il que les nouveaux blocs ? */
export function estAJour(json) {
  let ok = true;
  const voir = (b) => {
    if (!b || !ok) return;
    if (!TYPES.has(b.type)) { ok = false; return; }
    for (const f of CHAMPS.get(b.type)) if (!b.fields || b.fields[f] === undefined) { ok = false; return; }
    for (const [k, i] of Object.entries(b.inputs || {})) { if (!CORPS.has(k)) { ok = false; return; } voir(i.block); }
    if (b.next) voir(b.next.block);
  };
  for (const b of (json && json.blocks && json.blocks.blocks) || []) voir(b);
  return ok;
}

class Echec { }
const rate = () => { throw new Echec(); };
const sous = (b, nom) => (b && b.inputs && b.inputs[nom] ? (b.inputs[nom].block || b.inputs[nom].shadow || null) : null);
const champ = (b, nom) => (b && b.fields ? b.fields[nom] : undefined);
const ici = (b) => b && (b.type === 'case_courante' || b.type === 'cette_case');

/** Une ancienne « case » → une valeur du menu LIEU */
function lieu(c) {
  if (!c) rate();
  switch (c.type) {
    case 'case_depart': return 'depart';
    case 'case_hasard': return 'hasard';
    case 'haut_pile': return 'haut-pile';
    case 'case_voisine': if (ici(sous(c, 'CASE'))) return champ(c, 'DIR'); break;
    case 'hasard_dans': {
      const l = sous(c, 'LISTE');
      if (!l) break;
      if (l.type === 'la_liste') return 'liste';
      if (l.type === 'cases' && champ(l, 'SORTE') === 'visitees') return 'visitee';
      if (l.type === 'voisins' && ici(sous(l, 'CASE'))) {
        const s = champ(l, 'SORTE');
        if (s === 'non-visites') return 'voisin-non-visite';
        if (s === 'visites') return 'voisin-visite';
        if (s === 'tous') return 'voisin';
      }
      break;
    }
    default: break;
  }
  return rate();
}

/** Une ancienne condition → une valeur du menu COND */
function condition(c) {
  if (!c) rate();
  const vide = (x) => {
    const l = sous(x, 'LISTE');
    if (!l) rate();
    if (l.type === 'la_pile') return 'pile';
    if (l.type === 'la_liste') return 'liste';
    if (l.type === 'voisins' && ici(sous(l, 'CASE')) && champ(l, 'SORTE') === 'non-visites') return 'voisins';
    return rate();
  };
  if (c.type === 'non') {
    const a = sous(c, 'A');
    if (!a) rate();
    switch (a.type) {
      case 'toutes_visitees': return 'reste-non-visitees';
      case 'piece': return 'face';
      case 'est_vide': { const v = vide(a); return v === 'voisins' ? 'voisins-non-visites' : `${v}-pas-vide`; }
      case 'est_visitee': if (ici(sous(a, 'CASE'))) return 'pas-visitee'; break;
      case 'est_coloriee': if (ici(sous(a, 'CASE'))) return 'pas-coloriee'; break;
      case 'existe': { const v = sous(a, 'CASE'); if (v && v.type === 'case_voisine' && ici(sous(v, 'CASE'))) return `bord-${champ(v, 'DIR')}`; break; }
      default: break;
    }
    return rate();
  }
  switch (c.type) {
    case 'toutes_visitees': return 'toutes-visitees';
    case 'piece': return 'pile';
    case 'est_vide': { const v = vide(c); return v === 'voisins' ? 'aucun-voisin-non-visite' : `${v}-vide`; }
    case 'est_visitee': if (ici(sous(c, 'CASE'))) return 'visitee'; break;
    case 'est_coloriee': if (ici(sous(c, 'CASE'))) return 'coloriee'; break;
    case 'existe': { const v = sous(c, 'CASE'); if (v && v.type === 'case_voisine' && ici(sous(v, 'CASE'))) return `pas-bord-${champ(v, 'DIR')}`; break; }
    case 'comparer': {
      const a = sous(c, 'A'); const b = sous(c, 'B');
      if (a && a.type === 'nb_couleurs' && b && b.type === 'nombre' && Number(champ(b, 'N')) === 1) {
        if (champ(c, 'OP') === '>') return 'plusieurs-couleurs';
        if (champ(c, 'OP') === '=' || champ(c, 'OP') === '≤') return 'une-couleur';
      }
      break;
    }
    default: break;
  }
  return rate();
}

const nouveau = (b, type, fields) => {
  const n = { type };
  if (b.id) n.id = b.id;
  if (fields) n.fields = fields;
  if (b.collapsed) n.collapsed = true;
  return n;
};
const cond = (c) => ({ SUJET: sujetDe(c), COND: c });

/** Traduit une suite d'anciennes instructions ; dansPourChaque : on enlève le « aller en cette case » du début */
function suite(b, dansPourChaque = false) {
  const l = [];
  let premier = true;
  while (b) {
    if (!(dansPourChaque && premier && b.type === 'aller' && ici(sous(b, 'CASE')))) l.push(instruction(b));
    premier = false;
    b = b.next ? b.next.block : null;
  }
  for (let i = l.length - 2; i >= 0; i--) l[i].next = { block: l[i + 1] };
  return l[0] || null;
}
function corps(n, nom, b, dansPourChaque) {
  const s = suite(sous(b, nom), dansPourChaque);
  if (s) { n.inputs = n.inputs || {}; n.inputs[nom] = { block: s }; }
  return n;
}

function instruction(b) {
  const cible = sous(b, 'CASE');
  switch (b.type) {
    case 'aller': return nouveau(b, 'aller', { LIEU: lieu(cible) });
    case 'avancer': return nouveau(b, 'avancer', { LIEU: lieu(cible) });
    case 'casser_dir': case 'poser_dir': if (!ici(cible)) rate(); return nouveau(b, b.type === 'casser_dir' ? 'casser' : 'poser', { MUR: champ(b, 'DIR') });
    case 'casser': {
      if (!ici(sous(b, 'A'))) rate();
      const v = lieu(sous(b, 'B'));
      if (v === 'voisin-visite' || v === 'voisin' || ['nord', 'est', 'sud', 'ouest'].includes(v)) return nouveau(b, 'casser', { MUR: v });
      return rate();
    }
    case 'marquer': if (!ici(cible)) rate(); return nouveau(b, 'marquer');
    case 'colorier_nouvelle': if (!ici(cible)) rate(); return nouveau(b, 'colorier', { COMME: 'nouvelle' });
    case 'empiler': if (!ici(cible)) rate(); return nouveau(b, 'empiler');
    case 'depiler': return nouveau(b, 'depiler');
    case 'ajouter': if (!ici(cible)) rate(); return nouveau(b, 'ajouter', { QUOI: 'courante' });
    case 'retirer': if (!ici(cible)) rate(); return nouveau(b, 'retirer');
    case 'vider': return nouveau(b, 'vider');
    case 'sortir': case 'arreter': return nouveau(b, b.type);
    case 'repeter': {
      const n = sous(b, 'N');
      if (!n || n.type !== 'nombre') rate();
      return corps(nouveau(b, 'repeter', { N: Number(champ(n, 'N')) || 0 }), 'FAIRE', b);
    }
    case 'tant_que': return corps(nouveau(b, 'tant_que', cond(condition(sous(b, 'COND')))), 'FAIRE', b);
    case 'si': return corps(nouveau(b, 'si', cond(condition(sous(b, 'COND')))), 'ALORS', b);
    case 'si_sinon': return corps(corps(nouveau(b, 'si_sinon', cond(condition(sous(b, 'COND')))), 'ALORS', b), 'SINON', b);
    case 'pour_chaque': {
      const l = sous(b, 'LISTE');
      let sorte = null;
      if (l && l.type === 'cases') sorte = champ(l, 'SORTE') || 'toutes';
      else if (l && l.type === 'la_liste') sorte = 'liste';
      else if (l && l.type === 'cases_ligne' && ici(sous(l, 'CASE'))) sorte = 'ligne';
      if (!sorte) rate();
      return corps(nouveau(b, 'pour_chaque', { SORTE: sorte }), 'FAIRE', b, true);
    }
    default: return rate();
  }
}

/** Traduit un ancien programme. Renvoie { json, perdus } ou null. */
export function migrer(json) {
  const tous = (json && json.blocks && json.blocks.blocks) || [];
  const garde = []; let perdus = 0; let principal = false;
  for (const b of tous) {
    try {
      if (b.type === 'quand_lancer') {
        const n = { type: 'quand_lancer', x: b.x || 20, y: b.y || 20 };
        if (b.id) n.id = b.id;
        const s = suite(b.next ? b.next.block : null);
        if (s) n.next = { block: s };
        garde.push(n); principal = true;
      } else {
        const s = suite(b);
        if (s) { s.x = b.x || 0; s.y = b.y || 0; garde.push(s); }
      }
    } catch (e) {
      if (!(e instanceof Echec)) throw e;
      if (b.type === 'quand_lancer') return null;
      perdus++;
    }
  }
  if (!principal) return null;
  return { json: { blocks: { languageVersion: 0, blocks: garde } }, perdus };
}
