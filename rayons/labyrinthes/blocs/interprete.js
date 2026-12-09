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
//   compterInstructions(json) : le nombre de blocs accrochés sous « Quand je lance ».
//
// Tous les blocs sont des lignes (avec des menus) : tout se passe autour du pion (la case courante).
// « La case d'avant » = où était le pion avant son dernier déplacement.
// La division range ses salles sur la pile (deux coins par salle) ; « la salle » est la dernière prise.

import { Plateau, appliquerBase, decrireBase, nomCase, DIRECTIONS } from '../boite/modele.js';
import { hasardGraine } from '../../../commun/outils.js';
import { INSTRUCTIONS, texteCondition } from './definitions.js';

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

const sous = (b, nom) => (b.inputs && b.inputs[nom] ? (b.inputs[nom].block || null) : null);
const champ = (b, nom) => (b.fields ? b.fields[nom] : undefined);
const DIRS = ['nord', 'est', 'sud', 'ouest'];
const DE_LA = { nord: 'du nord', est: 'de l\'est', sud: 'du sud', ouest: 'de l\'ouest' };

export function* executer(json, p, { aleatoire = Math.random } = {}) {
  const lab = p.lab;
  const nom = (c) => (estCase(c) ? `<b>${nomCase(lab, c)}</b>` : '<i>rien</i>');
  let avant = null;        // la case d'avant
  let salle = null;        // { x0, y0, x1, y1 } : la salle prise sur la pile
  let moities = null;      // [premiere, seconde] après « couper la salle »
  let tirages = [];        // les hasards tirés pendant le bloc en cours (pour le texte)
  let change = false;
  let action = null;

  function estCase(c) { return Number.isInteger(c) && c >= 0 && c < lab.n; }
  const ici = () => (estCase(p.courante) ? p.courante : null);
  function hasard(t) { return t[Math.floor(aleatoire() * t.length)]; }
  function faire(a) {
    const photo = () => JSON.stringify([p.courante, a.type === 'casser' || a.type === 'fermer' ? lab.ouvert(a.a, a.b) : null, p.visitees.size, p.pile.length, p.liste.length, a.type === 'colorier' ? p.couleurs[a.c] : null]);
    const x = photo();
    appliquerBase(p, a);
    if (x !== photo()) change = true;
    action = a;
  }
  function evt(b, texte) {
    const t = tirages.length ? `${texte}<br>🎲 ${tirages.join(' ; ')}` : texte;
    const e = { id: b.id, texte: t, change, action };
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
    if (!liste.length) { tirages.push(`${quoi} : il n'y en a aucun, donc <i>rien</i>`); return null; }
    const c = hasard(liste);
    tirages.push(liste.length > 1 ? `${quoi} : tiré au hasard parmi ${liste.length} → ${nom(c)}` : `${quoi} : un seul possible → ${nom(c)}`);
    return c;
  }
  const toutes = () => Array.from({ length: lab.n }, (_, i) => i);
  function lieu(v) {
    const c = ici();
    if (DIRS.includes(v)) return c === null ? null : lab.voisin(c, v);
    switch (v) {
      case 'depart': return 0;
      case 'hasard': return tirer(toutes(), 'une case au hasard');
      case 'voisin': return tirer(voisinsDe(c, 'tous'), 'un voisin');
      case 'voisin-non-visite': return tirer(voisinsDe(c, 'non-visites'), 'un voisin non visité');
      case 'voisin-visite': return tirer(voisinsDe(c, 'visites'), 'un voisin visité');
      case 'visitee': return tirer(toutes().filter((x) => p.visitees.has(x)), 'une case visitée');
      case 'premiere-non-visitee': { const k = toutes().find((x) => !p.visitees.has(x)); return k === undefined ? null : k; }
      case 'haut-pile': return p.pile.length ? p.pile[p.pile.length - 1] : null;
      case 'liste': return tirer(p.liste.slice(), 'une case de la liste');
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
    switch (b.type) {
      case 'aller': {
        const c = lieu(champ(b, 'LIEU'));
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
        else { cible = tirer(voisinsDe(c, v === 'voisin-visite' ? 'visites' : 'tous'), v === 'voisin-visite' ? 'un voisin visité' : 'un voisin'); texte = 'vers un voisin'; }
        yield evt(b, murVers(b, cible, type, texte)); break;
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
          yield evt(b, `répéter : tour ${k} sur ${n}`);
          if (!(yield* boucle(sous(b, 'FAIRE')))) break;
        }
        if (!n) yield evt(b, 'répéter 0 fois : rien à faire');
        break;
      }
      case 'tant_que': {
        const cond = champ(b, 'COND');
        for (;;) {
          const ok = vrai(cond);
          yield evt(b, ok ? `tant que : « ${texteCondition(cond)} », c'est <b>vrai</b>, on fait l'intérieur` : `tant que : « ${texteCondition(cond)} », c'est <b>faux</b>, la boucle s'arrête`);
          if (!ok) break;
          if (!(yield* boucle(sous(b, 'FAIRE')))) break;
        }
        break;
      }
      case 'si': {
        const cond = champ(b, 'COND'); const ok = vrai(cond);
        yield evt(b, ok ? `si « ${texteCondition(cond)} » : c'est <b>vrai</b>, on fait l'intérieur` : `si « ${texteCondition(cond)} » : c'est <b>faux</b>, on passe`);
        if (ok) yield* suite(sous(b, 'ALORS'));
        break;
      }
      case 'si_sinon': {
        const cond = champ(b, 'COND'); const ok = vrai(cond);
        yield evt(b, ok ? `si « ${texteCondition(cond)} » : c'est <b>vrai</b>, on fait le premier morceau` : `si « ${texteCondition(cond)} » : c'est <b>faux</b>, on fait le morceau « sinon »`);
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
