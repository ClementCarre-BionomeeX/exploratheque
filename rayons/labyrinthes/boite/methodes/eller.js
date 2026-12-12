// SPDX-License-Identifier: LGPL-3.0-or-later
// Ligne par ligne (Eller) : on fabrique le labyrinthe une ligne à la fois, avec des FAMILLES (couleurs).
// Pour chaque ligne, de haut en bas :
//   0. les cases sans couleur reçoivent chacune une couleur nouvelle (automatique en arrivant sur la ligne) ;
//   1. vers l'EST, de gauche à droite : même famille → on garde le mur (sinon boucle) ;
//      familles différentes → la pièce décide (pile = on casse et les familles fusionnent, face = on garde) ;
//   2. vers le SUD, de gauche à droite : la pièce décide (pile = la case descend : on casse, la case du dessous
//      prend sa couleur ; face = on garde). Mais la DERNIÈRE case d'une famille dans la ligne descend forcément
//      si personne de sa famille n'est descendu (sinon la famille serait coupée du reste).
// Dernière ligne : on casse tous les murs entre familles différentes (et on garde les autres).
// L'état de la méthode : p.courante (la case regardée) et p.etat.phase ('est' ou 'sud').

import { nomCase } from '../modele.js';

/** La plus petite couleur pas encore utilisée */
function couleurNeuve(p) {
  const prises = new Set(p.couleurs);
  let k = 0; while (prises.has(k)) k++;
  return k;
}

function colorierLigne(p, y) {
  const W = p.lab.colonnes;
  for (let x = 0; x < W; x++) { const c = y * W + x; if (p.couleurs[c] === null) p.couleurs[c] = couleurNeuve(p); }
}

/** Saute ce qu'il n'y a pas à regarder (pas de voisin à l'est en bout de ligne) */
function normaliser(p) {
  const lab = p.lab; const W = lab.colonnes; const H = lab.lignes;
  while (p.courante !== null && p.etat.phase === 'est' && lab.x(p.courante) === W - 1) {
    const y = lab.y(p.courante);
    if (y === H - 1) { p.courante = null; p.fini = true; return; }
    p.etat.phase = 'sud'; p.courante = y * W;
  }
}

/** Passe au mur suivant */
function avancer(p) {
  const lab = p.lab; const W = lab.colonnes;
  const c = p.courante; const x = lab.x(c); const y = lab.y(c);
  if (p.etat.phase === 'sud' && x === W - 1) {
    colorierLigne(p, y + 1);
    p.etat.phase = 'est'; p.courante = (y + 1) * W;
  } else p.courante = c + 1;
  normaliser(p);
}

/** Le voisin regardé (à l'est ou au sud de la case courante), ou null */
export function murRegarde(p) {
  if (p.courante === null || p.courante === undefined) return null;
  return { a: p.courante, b: p.courante + (p.etat.phase === 'est' ? 1 : p.lab.colonnes) };
}

const estLeMur = (p, a) => { const m = murRegarde(p); return m && ((a.a === m.a && a.b === m.b) || (a.a === m.b && a.b === m.a)); };

export default {
  id: 'eller',
  nom: 'Ligne par ligne',
  des: ['piece'],
  preparer(p) {
    colorierLigne(p, 0);
    p.courante = 0; p.etat.phase = 'est';
    normaliser(p);
  },
  *etapes(p) {
    const lab = p.lab; const W = lab.colonnes; const H = lab.lignes;
    while (p.courante !== null) {
      const c = p.courante; const y = lab.y(c);
      const C = `<b>${nomCase(lab, c)}</b>`;
      const derniere = y === H - 1;
      if (p.etat.phase === 'est') {
        const b = c + 1; const B = `<b>${nomCase(lab, b)}</b>`;
        const debut = lab.x(c) === 0 ? `Ligne ${y + 1}, on regarde les murs vers l'<b>est</b>. ` : '';
        if (p.couleurs[c] === p.couleurs[b]) {
          yield { type: 'garder', a: c, b, texte: `${debut}${C} et ${B} sont de la <b>même famille</b> (même couleur) : elles sont déjà reliées. Casser ce mur ferait une boucle : on le <b>garde</b>.` };
        } else if (derniere) {
          yield { type: 'casser', a: c, b, texte: `${debut}C'est la <b>dernière ligne</b> : il n'y aura plus d'autre occasion de relier les familles. ${C} et ${B} sont de familles différentes : on <b>casse</b> le mur, elles fusionnent.` };
        } else {
          const v = yield { type: 'de', de: 'piece', texte: `${debut}${C} et ${B} sont de familles <b>différentes</b>. On lance la pièce : pile = on casse le mur (les familles fusionnent), face = on le garde.` };
          if (v === 'pile') yield { type: 'casser', a: c, b, texte: `Pile : on casse le mur entre ${C} et ${B}. Les deux familles n'en font plus qu'une (même couleur).` };
          else yield { type: 'garder', a: c, b, texte: `Face : on garde le mur entre ${C} et ${B}.` };
        }
      } else {
        const b = c + W; const B = `<b>${nomCase(lab, b)}</b>`;
        const debut = lab.x(c) === 0 ? `Ligne ${y + 1}, on regarde maintenant les murs vers le <b>sud</b>. ` : '';
        const coul = p.couleurs[c];
        let derniereDeSaFamille = true;
        for (let x = lab.x(c) + 1; x < W; x++) if (p.couleurs[y * W + x] === coul) derniereDeSaFamille = false;
        let descendue = false;
        for (let x = 0; x < W; x++) if (p.couleurs[(y + 1) * W + x] === coul) descendue = true;
        if (derniereDeSaFamille && !descendue) {
          yield { type: 'casser', a: c, b, texte: `${debut}${C} est la <b>dernière case de sa famille</b> dans cette ligne, et personne de sa famille n'est encore descendu. Sinon la famille serait coupée du reste pour toujours : ${C} <b>doit descendre</b>. On casse le mur vers ${B}, qui prend sa couleur.` };
        } else {
          const v = yield { type: 'de', de: 'piece', texte: `${debut}${C} : on lance la pièce. Pile = elle descend (on casse le mur vers ${B}), face = on garde le mur.${derniereDeSaFamille ? '' : ' (Pas d\'obligation : il reste d\'autres cases de sa famille plus loin dans la ligne.)'}` };
          if (v === 'pile') yield { type: 'casser', a: c, b, texte: `Pile : ${C} descend. On casse le mur, ${B} prend la couleur de sa famille.` };
          else yield { type: 'garder', a: c, b, texte: `Face : on garde le mur sous ${C}.` };
        }
      }
    }
  },
  appliquer(p, a) {
    if (a.type === 'garder') { if (estLeMur(p, a)) avancer(p); return true; }
    if (a.type !== 'casser') return false;
    const courant = estLeMur(p, a);
    p.lab.casser(a.a, a.b);
    const ca = p.couleurs[a.a]; const cb = p.couleurs[a.b];
    if (ca !== null && cb === null) p.couleurs[a.b] = ca;
    else if (cb !== null && ca === null) p.couleurs[a.a] = cb;
    else if (ca !== null && cb !== null && ca !== cb) for (let c = 0; c < p.n; c++) if (p.couleurs[c] === cb) p.couleurs[c] = ca;
    if (courant) avancer(p);
    return true;
  },
  decrire(lab, a) {
    if (a.type === 'garder') return `garder le mur entre <b>${nomCase(lab, a.a)}</b> et <b>${nomCase(lab, a.b)}</b>`;
    return null;
  },
};
