// L'interprète de l'atelier à blocs : fait tourner un programme (le JSON de Blockly) PAS À PAS
// sur un Plateau (voir boite/modele.js). Il n'a pas besoin de Blockly : il lit seulement les données.
//
//   const gen = executer(json, plateau, { aleatoire });
//   gen.next() → { value: { id, texte, change, action }, done }
//     id      le bloc qui vient d'être fait (pour l'allumer dans l'espace de travail)
//     texte   ce qu'il a fait, en français (pour la bulle)
//     change  true si le plateau a changé (sert à repérer un programme qui tourne en rond)
//     action  la dernière action du vocabulaire commun (pour les surbrillances), ou null
//   Les actions passent par appliquerBase : le même vocabulaire que les méthodes et le juge.
//
//   lancer(json, colonnes, lignes, graine) : tout d'un coup, sans écran (tests, défis) ; voir plus bas.
//   compterInstructions(json) : le nombre de blocs-instructions accrochés sous « Quand je lance ».
//
// Une case vaut un numéro (0, 1, 2… en lisant) ou null (« rien », par exemple au-delà du bord).

import { Plateau, appliquerBase, decrireBase, nomCase, DIRECTIONS } from '../boite/modele.js';
import { hasardGraine } from '../../../commun/outils.js';
import { INSTRUCTIONS, BLOCS } from './definitions.js';

const SORTIES = new Map(BLOCS.map((b) => [b.type, b.output]));

/** Au-delà, on arrête : le programme tourne en rond (rien ne change sur le plateau) */
export const MAX_SANS_CHANGEMENT = 4000;
/** Au-delà, on arrête dans tous les cas */
export const MAX_ETAPES = 300000;

class Sortir { }
class Arret { }

/** Les blocs « Quand je lance » d'un programme */
export function chapeaux(json) {
  const tous = (json && json.blocks && json.blocks.blocks) || [];
  return tous.filter((b) => b.type === 'quand_lancer');
}

const sous = (b, nom) => (b.inputs && b.inputs[nom] ? (b.inputs[nom].block || b.inputs[nom].shadow || null) : null);
const champ = (b, nom) => (b.fields ? b.fields[nom] : undefined);
const idVar = (b) => { const v = champ(b, 'VAR'); return v && typeof v === 'object' ? (v.id || v.name) : v; };

export function* executer(json, p, { aleatoire = Math.random } = {}) {
  const lab = p.lab;
  const nom = (c) => (estCase(c) ? `<b>${nomCase(lab, c)}</b>` : '<i>rien</i>');
  const boites = new Map();
  const cettes = [];       // pile des « cette case » (boucles imbriquées)
  let tirages = [];        // les hasards tirés pendant le bloc en cours (pour le texte)
  let change = false;
  let action = null;

  function estCase(c) { return Number.isInteger(c) && c >= 0 && c < lab.n; }
  function hasard(t) { return t[Math.floor(aleatoire() * t.length)]; }
  function faire(a) {
    const avant = JSON.stringify([p.courante, a.type === 'casser' || a.type === 'fermer' ? lab.ouvert(a.a, a.b) : null, p.visitees.size, p.pile.length, p.liste.length, a.type === 'colorier' ? p.couleurs[a.c] : null, a.type === 'numeroter' ? p.numeros[a.c] : null]);
    appliquerBase(p, a);
    const apres = JSON.stringify([p.courante, a.type === 'casser' || a.type === 'fermer' ? lab.ouvert(a.a, a.b) : null, p.visitees.size, p.pile.length, p.liste.length, a.type === 'colorier' ? p.couleurs[a.c] : null, a.type === 'numeroter' ? p.numeros[a.c] : null]);
    if (avant !== apres) change = true;
    action = a;
  }
  function evt(b, texte) {
    const t = tirages.length ? `${texte}<br>🎲 ${tirages.join(' ; ')}` : texte;
    const e = { id: b.id, texte: t, change, action };
    tirages = []; change = false; action = null;
    return e;
  }

  // ---------- Valeurs ----------
  function caseDe(b, nomEntree) { const v = valeur(sous(b, nomEntree)); return estCase(v) ? v : null; }
  function listeDe(b, nomEntree) { const v = valeur(sous(b, nomEntree)); return Array.isArray(v) ? v : []; }
  function nombreDe(b, nomEntree) { const v = valeur(sous(b, nomEntree)); return typeof v === 'number' ? v : NaN; }
  function vrai(b, nomEntree) { return valeur(sous(b, nomEntree)) === true; }
  function voisineDir(c, dir) { return estCase(c) ? lab.voisin(c, dir) : null; }
  function voisinsDe(c, sorte) {
    if (!estCase(c)) return [];
    const v = lab.voisins(c).map((x) => x.c);
    switch (sorte) {
      case 'non-visites': return v.filter((x) => !p.visitees.has(x));
      case 'visites': return v.filter((x) => p.visitees.has(x));
      case 'autre-couleur': return v.filter((x) => p.couleurs[x] !== p.couleurs[c] || p.couleurs[c] === null);
      case 'meme-couleur': return v.filter((x) => p.couleurs[c] !== null && p.couleurs[x] === p.couleurs[c]);
      case 'relies': return v.filter((x) => lab.ouvert(c, x));
      case 'murs': return v.filter((x) => !lab.ouvert(c, x));
      default: return v;
    }
  }

  function valeur(b) {
    if (!b) return null;
    switch (b.type) {
      case 'case_depart': return 0;
      case 'case_courante': return estCase(p.courante) ? p.courante : null;
      case 'case_hasard': { const c = Math.floor(aleatoire() * lab.n); tirages.push(`case au hasard : ${nom(c)}`); return c; }
      case 'cette_case': return cettes.length ? cettes[cettes.length - 1] : null;
      case 'case_voisine': return voisineDir(caseDe(b, 'CASE'), champ(b, 'DIR'));
      case 'case_en': {
        const x = nombreDe(b, 'COL') - 1; const y = nombreDe(b, 'LIG') - 1;
        return Number.isInteger(x) && Number.isInteger(y) && lab.dans(x, y) ? lab.index(x, y) : null;
      }
      case 'voisins': return voisinsDe(caseDe(b, 'CASE'), champ(b, 'SORTE'));
      case 'cases': {
        const t = Array.from({ length: lab.n }, (_, i) => i);
        const s = champ(b, 'SORTE');
        return s === 'non-visitees' ? t.filter((c) => !p.visitees.has(c)) : s === 'visitees' ? t.filter((c) => p.visitees.has(c)) : t;
      }
      case 'cases_ligne': {
        const c = caseDe(b, 'CASE'); if (c === null) return [];
        const y = lab.y(c); return Array.from({ length: lab.colonnes }, (_, x) => lab.index(x, y));
      }
      case 'cases_couleur': {
        const c = caseDe(b, 'CASE'); const l = listeDe(b, 'LISTE');
        if (c === null || p.couleurs[c] === null) return [];
        return l.filter((x) => p.couleurs[x] === p.couleurs[c]);
      }
      case 'haut_pile': return p.pile.length ? p.pile[p.pile.length - 1] : null;
      case 'la_pile': return p.pile.slice();
      case 'la_liste': return p.liste.slice();
      case 'boite': return boites.has(idVar(b)) ? boites.get(idVar(b)) : null;
      case 'hasard_dans': {
        const l = listeDe(b, 'LISTE');
        if (!l.length) { tirages.push('prendre au hasard dans une liste vide : <i>rien</i>'); return null; }
        const c = hasard(l); tirages.push(`pris au hasard parmi ${l.length} : ${nom(c)}`); return c;
      }
      case 'piece': { const v = aleatoire() < 0.5; tirages.push(`la pièce dit ${v ? 'pile' : 'face'}`); return v; }
      case 'hasard_entre': {
        let a = Math.round(nombreDe(b, 'DE')); let z = Math.round(nombreDe(b, 'A'));
        if (Number.isNaN(a) || Number.isNaN(z)) return NaN;
        if (a > z) [a, z] = [z, a];
        const v = a + Math.floor(aleatoire() * (z - a + 1)); tirages.push(`nombre au hasard entre ${a} et ${z} : <b>${v}</b>`); return v;
      }
      case 'est_visitee': { const c = caseDe(b, 'CASE'); return c !== null && p.visitees.has(c); }
      case 'existe': return caseDe(b, 'CASE') !== null;
      case 'meme_case': { const x = caseDe(b, 'A'); const y = caseDe(b, 'B'); return x !== null && x === y; }
      case 'meme_couleur': { const x = caseDe(b, 'A'); const y = caseDe(b, 'B'); return x !== null && y !== null && p.couleurs[x] !== null && p.couleurs[x] === p.couleurs[y]; }
      case 'est_coloriee': { const c = caseDe(b, 'CASE'); return c !== null && p.couleurs[c] !== null; }
      case 'mur_entre': { const x = caseDe(b, 'A'); const y = caseDe(b, 'B'); return x !== null && y !== null && lab.sontVoisines(x, y) && !lab.ouvert(x, y); }
      case 'est_vide': return listeDe(b, 'LISTE').length === 0;
      case 'dans_liste': { const c = caseDe(b, 'CASE'); return c !== null && listeDe(b, 'LISTE').includes(c); }
      case 'toutes_visitees': return p.visitees.size >= lab.n;
      case 'et': return vrai(b, 'A') && vrai(b, 'B');
      case 'ou': return vrai(b, 'A') || vrai(b, 'B');
      case 'non': return !vrai(b, 'A');
      case 'comparer': {
        const x = nombreDe(b, 'A'); const y = nombreDe(b, 'B');
        switch (champ(b, 'OP')) {
          case '=': return x === y; case '≠': return x !== y; case '<': return x < y;
          case '>': return x > y; case '≤': return x <= y; case '≥': return x >= y; default: return false;
        }
      }
      case 'nombre': return Number(champ(b, 'N'));
      case 'calcul': {
        const x = nombreDe(b, 'A'); const y = nombreDe(b, 'B');
        return champ(b, 'OP') === '+' ? x + y : champ(b, 'OP') === '-' ? x - y : x * y;
      }
      case 'colonne_de': { const c = caseDe(b, 'CASE'); return c === null ? NaN : lab.x(c) + 1; }
      case 'ligne_de': { const c = caseDe(b, 'CASE'); return c === null ? NaN : lab.y(c) + 1; }
      case 'taille_grille': return champ(b, 'QUOI') === 'hauteur' ? lab.lignes : lab.colonnes;
      case 'combien': return listeDe(b, 'LISTE').length;
      case 'nb_couleurs': return new Set(p.couleurs.filter((x) => x !== null)).size;
      case 'numero_de': { const c = caseDe(b, 'CASE'); return c === null || p.numeros[c] === null ? NaN : p.numeros[c]; }
      default: return null;
    }
  }

  const rien = (quoi) => `${quoi} : il n'y a pas de case ici (<i>rien</i>), donc rien à faire.`;
  function murEntre(b, a, c, type) {
    if (a === null || c === null) return rien(type === 'casser' ? 'casser' : 'poser');
    if (!lab.sontVoisines(a, c)) return `${nom(a)} et ${nom(c)} ne se touchent pas : il n'y a pas de mur entre elles.`;
    faire({ type, a, b: c });
    return decrireBase(lab, { type, a, b: c });
  }
  function nouvelleCouleur() { let m = -1; for (const x of p.couleurs) if (x !== null && x > m) m = x; return m + 1; }

  // ---------- Instructions ----------
  function* suite(b) {
    while (b) { yield* instruction(b); b = b.next ? b.next.block : null; }
  }
  function* boucle(b, corps) {
    try { yield* suite(corps); } catch (e) { if (e instanceof Sortir) return false; throw e; }
    return true;
  }

  function* instruction(b) {
    switch (b.type) {
      case 'aller': {
        const c = caseDe(b, 'CASE');
        if (c === null) { yield evt(b, rien('aller')); break; }
        const depuis = p.courante; faire({ type: 'aller', c }); action = { type: 'aller', c, depuis };
        yield evt(b, `aller en ${nom(c)}`); break;
      }
      case 'casser': yield evt(b, murEntre(b, caseDe(b, 'A'), caseDe(b, 'B'), 'casser')); break;
      case 'poser': yield evt(b, murEntre(b, caseDe(b, 'A'), caseDe(b, 'B'), 'fermer')); break;
      case 'casser_dir': case 'poser_dir': {
        const c = caseDe(b, 'CASE'); const v = voisineDir(c, champ(b, 'DIR'));
        const type = b.type === 'casser_dir' ? 'casser' : 'fermer';
        if (c !== null && v === null) { yield evt(b, `${nom(c)} est au bord : pas de mur ${champ(b, 'DIR') === 'nord' ? 'du nord' : champ(b, 'DIR') === 'sud' ? 'du sud' : `de l'${champ(b, 'DIR')}`} à ${type === 'casser' ? 'casser' : 'poser'}.`); break; }
        yield evt(b, murEntre(b, c, v, type)); break;
      }
      case 'avancer': {
        const c = caseDe(b, 'CASE'); const ici = estCase(p.courante) ? p.courante : null;
        if (c === null) { yield evt(b, rien('avancer')); break; }
        if (ici === null || !lab.sontVoisines(ici, c)) { yield evt(b, `${nom(c)} n'est pas juste à côté de la case courante : on ne peut pas y avancer.`); break; }
        faire({ type: 'casser', a: ici, b: c }); faire({ type: 'aller', c }); faire({ type: 'marquer', c });
        action = { type: 'avancer', a: ici, b: c, depuis: ici, c };
        yield evt(b, `avancer de ${nom(ici)} vers ${nom(c)} : on casse le mur, on y va, on la marque`); break;
      }
      case 'marquer': { const c = caseDe(b, 'CASE'); if (c === null) { yield evt(b, rien('marquer')); break; } faire({ type: 'marquer', c }); yield evt(b, `marquer ${nom(c)}`); break; }
      case 'colorier_nouvelle': {
        const c = caseDe(b, 'CASE'); if (c === null) { yield evt(b, rien('colorier')); break; }
        faire({ type: 'colorier', c, couleur: nouvelleCouleur() }); yield evt(b, `colorier ${nom(c)} avec une nouvelle couleur`); break;
      }
      case 'colorier_comme': {
        const c = caseDe(b, 'CASE'); const m = caseDe(b, 'MODELE'); if (c === null || m === null) { yield evt(b, rien('colorier')); break; }
        faire({ type: 'colorier', c, couleur: p.couleurs[m] }); yield evt(b, `colorier ${nom(c)} comme ${nom(m)}`); break;
      }
      case 'repeindre': {
        const c = caseDe(b, 'CASE'); const m = caseDe(b, 'MODELE'); if (c === null || m === null) { yield evt(b, rien('repeindre')); break; }
        const ancienne = p.couleurs[c]; const nouvelle = p.couleurs[m];
        const qui = ancienne === null ? [c] : Array.from({ length: lab.n }, (_, i) => i).filter((i) => p.couleurs[i] === ancienne);
        for (const i of qui) faire({ type: 'colorier', c: i, couleur: nouvelle });
        action = { type: 'colorier', c };
        yield evt(b, `toute la famille de ${nom(c)} (${qui.length} case${qui.length > 1 ? 's' : ''}) prend la couleur de ${nom(m)}`); break;
      }
      case 'numeroter': {
        const c = caseDe(b, 'CASE'); const n = nombreDe(b, 'N'); if (c === null) { yield evt(b, rien('écrire')); break; }
        faire({ type: 'numeroter', c, n: Number.isNaN(n) ? null : n }); yield evt(b, `écrire ${Number.isNaN(n) ? '?' : n} dans ${nom(c)}`); break;
      }
      case 'empiler': { const c = caseDe(b, 'CASE'); if (c === null) { yield evt(b, rien('poser sur la pile')); break; } faire({ type: 'empiler', c }); yield evt(b, `poser ${nom(c)} sur la pile`); break; }
      case 'depiler': {
        if (!p.pile.length) { yield evt(b, 'enlever le haut de la pile : la pile est déjà vide.'); break; }
        const c = p.pile[p.pile.length - 1]; faire({ type: 'depiler' }); action = { type: 'depiler', c };
        yield evt(b, `enlever ${nom(c)} du haut de la pile`); break;
      }
      case 'ajouter': {
        const c = caseDe(b, 'CASE'); if (c === null) { yield evt(b, rien('ajouter à la liste')); break; }
        if (p.liste.includes(c)) { yield evt(b, `${nom(c)} est déjà dans la liste.`); break; }
        faire({ type: 'ajouter', c }); yield evt(b, `ajouter ${nom(c)} à la liste`); break;
      }
      case 'retirer': { const c = caseDe(b, 'CASE'); if (c === null) { yield evt(b, rien('retirer de la liste')); break; } faire({ type: 'retirer', c }); yield evt(b, `retirer ${nom(c)} de la liste`); break; }
      case 'vider': faire({ type: 'vider' }); yield evt(b, 'vider la liste'); break;
      case 'retenir': {
        const v = valeur(sous(b, 'VAL'));
        const nomBoite = (champ(b, 'VAR') && champ(b, 'VAR').name) || 'boîte';
        boites.set(idVar(b), v);
        const sortie = sous(b, 'VAL') ? SORTIES.get(sous(b, 'VAL').type) : null;
        const montre = Array.isArray(v) ? `une liste de ${v.length} case${v.length > 1 ? 's' : ''}` : v === null || Number.isNaN(v) ? '<i>rien</i>'
          : sortie !== 'Nombre' && estCase(v) ? nom(v) : `<b>${v}</b>`;
        yield evt(b, `retenir ${montre} dans 📦 ${nomBoite}`);
        break;
      }
      case 'repeter': {
        const n = Math.max(0, Math.floor(nombreDe(b, 'N')) || 0);
        for (let k = 1; k <= n; k++) {
          yield evt(b, `répéter : tour ${k} sur ${n}`);
          if (!(yield* boucle(b, sous(b, 'FAIRE')))) break;
        }
        if (!n) yield evt(b, 'répéter 0 fois : rien à faire');
        break;
      }
      case 'tant_que': {
        for (;;) {
          const ok = vrai(b, 'COND');
          yield evt(b, ok ? 'tant que : la condition est <b>vraie</b>, on fait l\'intérieur' : 'tant que : la condition est <b>fausse</b>, la boucle s\'arrête');
          if (!ok) break;
          if (!(yield* boucle(b, sous(b, 'FAIRE')))) break;
        }
        break;
      }
      case 'si': {
        const ok = vrai(b, 'COND');
        yield evt(b, ok ? 'si : c\'est <b>vrai</b>, on fait l\'intérieur' : 'si : c\'est <b>faux</b>, on passe');
        if (ok) yield* suite(sous(b, 'ALORS'));
        break;
      }
      case 'si_sinon': {
        const ok = vrai(b, 'COND');
        yield evt(b, ok ? 'si : c\'est <b>vrai</b>, on fait le premier morceau' : 'si : c\'est <b>faux</b>, on fait le morceau « sinon »');
        yield* suite(sous(b, ok ? 'ALORS' : 'SINON'));
        break;
      }
      case 'pour_chaque': {
        const l = listeDe(b, 'LISTE');
        if (!l.length) { yield evt(b, 'pour chaque case : la liste est vide, rien à faire'); break; }
        for (let k = 0; k < l.length; k++) {
          cettes.push(l[k]);
          try {
            yield evt(b, `pour chaque case : tour ${k + 1} sur ${l.length}, cette case = ${nom(l[k])}`);
            if (!(yield* boucle(b, sous(b, 'FAIRE')))) break;
          } finally { cettes.pop(); }
        }
        break;
      }
      case 'compter': {
        const de = Math.round(nombreDe(b, 'DE')); const a = Math.round(nombreDe(b, 'A'));
        const nomBoite = (champ(b, 'VAR') && champ(b, 'VAR').name) || 'n';
        if (Number.isNaN(de) || Number.isNaN(a) || de > a) { yield evt(b, 'compter : il n\'y a aucun nombre à compter'); break; }
        for (let k = de; k <= a; k++) {
          boites.set(idVar(b), k);
          yield evt(b, `compter : 📦 ${nomBoite} = <b>${k}</b>`);
          if (!(yield* boucle(b, sous(b, 'FAIRE')))) break;
        }
        break;
      }
      case 'sortir': yield evt(b, 'sortir de la boucle'); throw new Sortir();
      case 'arreter': yield evt(b, 'arrêter le programme'); throw new Arret();
      default: yield evt(b, `(bloc inconnu : ${b.type})`);
    }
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
 * Renvoie { plateau, fin: 'fini' | 'tourne-en-rond' | 'trop-long' | 'sans-depart', etapes, ouest: [[de, vers], …] }
 */
export function lancer(json, colonnes, lignes, graine = 1, { max = MAX_ETAPES, maxSansChangement = MAX_SANS_CHANGEMENT } = {}) {
  const p = plateauDepart(colonnes, lignes);
  if (!chapeaux(json).length) return { plateau: p, fin: 'sans-depart', etapes: 0, ouest: [] };
  const gen = executer(json, p, { aleatoire: hasardGraine(graine) });
  let etapes = 0; let calme = 0; const ouest = [];
  for (;;) {
    const r = gen.next();
    if (r.done) return { plateau: p, fin: 'fini', etapes, ouest };
    etapes++;
    calme = r.value.change ? 0 : calme + 1;
    if (versOuest(p.lab, r.value.action)) ouest.push([r.value.action.depuis, r.value.action.c]);
    if (calme > maxSansChangement) return { plateau: p, fin: 'tourne-en-rond', etapes, ouest };
    if (etapes > max) return { plateau: p, fin: 'trop-long', etapes, ouest };
  }
}

/** Combien de blocs-instructions sous « Quand je lance » (les blocs-valeurs emboîtés ne comptent pas) */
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
  const voir = (b) => { if (!b) return; t.add(b.type); for (const i of Object.values(b.inputs || {})) voir(i.block || i.shadow); if (b.next) voir(b.next.block); };
  for (const h of chapeaux(json)) voir(h);
  return t;
}

export { DIRECTIONS };
