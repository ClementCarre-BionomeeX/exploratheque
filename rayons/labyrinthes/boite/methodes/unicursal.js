// SPDX-License-Identifier: LGPL-3.0-or-later
// Le labyrinthe à un seul chemin (unicursal) : on DOUBLE un labyrinthe parfait.
// Chaque case du modèle devient 4 petites cases (2 × 2). Chaque couloir du modèle devient deux voies,
// une de chaque côté, comme si on marchait en touchant le mur de droite, puis celui de gauche au retour.
//   - côté fermé (mur ou bord) : les deux petites cases de ce côté sont reliées, la voie longe le mur ;
//   - côté ouvert (passage)    : chaque petite case de ce côté continue tout droit dans la case voisine.
// Chaque petite case a alors exactement deux sorties : on obtient des boucles sans carrefour.
// Si le modèle est parfait, ses murs forment un seul morceau accroché au bord : il n'y a qu'UNE boucle,
// qui fait le tour de tous les murs. On la coupe à l'entrée : un seul chemin, sans aucun choix.

import { Labyrinthe, nomCase } from '../modele.js';
import { labyrintheParfait, deGraine, jugerCouloir } from '../bizarres.js';

/** Les 4 petites cases de la case c du modèle : [haut-gauche, haut-droite, bas-gauche, bas-droite] */
export function petites(modele, d, c) {
  const x = 2 * modele.x(c); const y = 2 * modele.y(c);
  return [d.index(x, y), d.index(x + 1, y), d.index(x, y + 1), d.index(x + 1, y + 1)];
}

/** Les passages à ouvrir pour doubler la case c du modèle (dans la grille doublée d) */
export function passagesDoubles(modele, d, c) {
  const [hg, hd, bg, bd] = petites(modele, d, c);
  const r = [];
  const cote = (dir, p1, p2) => {
    const v = modele.voisin(c, dir);
    if (v === null || !modele.ouvert(c, v)) { r.push([p1, p2]); return; } // la voie longe le mur
    const [vhg, vhd, vbg, vbd] = petites(modele, d, v);
    if (dir === 'nord') r.push([hg, vbg], [hd, vbd]);
    if (dir === 'sud') r.push([bg, vhg], [bd, vhd]);
    if (dir === 'ouest') r.push([hg, vhd], [bg, vbd]);
    if (dir === 'est') r.push([hd, vhg], [bd, vbg]);
  };
  cote('nord', hg, hd); cote('est', hd, bd); cote('sud', bg, bd); cote('ouest', hg, bg);
  return r;
}

/** Double le labyrinthe : une grille 2 fois plus grande où chaque case a exactement deux sorties */
export function doubler(modele) {
  const d = new Labyrinthe(2 * modele.colonnes, 2 * modele.lignes);
  for (let c = 0; c < modele.n; c++) for (const [a, b] of passagesDoubles(modele, d, c)) d.casser(a, b);
  return d;
}

/** Le mur qu'on remet pour couper la boucle : entre A1 et A2 de la grille doublée (le long du bord ouest) */
export const coupure = (d) => [0, d.colonnes];

/** Le labyrinthe à un seul chemin : { lab, entree, sortie } */
export function unicursal(modele) {
  const d = doubler(modele); const [a, b] = coupure(d);
  d.fermer(a, b);
  return { lab: d, entree: a, sortie: b };
}

export default {
  id: 'unicursal',
  nom: 'Le labyrinthe à un seul chemin',
  des: [],
  preparer() {},
  *etapes(p) {
    const d = p.lab; const W = d.colonnes / 2; const H = d.lignes / 2;
    const g = yield deGraine(`On part d'un labyrinthe parfait ${W} × ${H}.`);
    const modele = labyrintheParfait(W, H, g);
    yield {
      type: 'modele', graine: g,
      texte: `Voici le labyrinthe parfait de départ, dessiné en rouge et en <b>grand</b> : chacune de ses cases couvre <b>4 petites cases</b> (2 × 2). On va le doubler, case par case.`,
    };
    for (let c = 0; c < modele.n; c++) {
      const ouverts = []; const fermes = [];
      for (const v of modele.voisins(c)) (modele.ouvert(c, v.c) ? ouverts : fermes).push(v.dir);
      const bords = ['nord', 'est', 'sud', 'ouest'].filter((dir) => modele.voisin(c, dir) === null);
      const murs = [...fermes, ...bords];
      const pc = petites(modele, d, c);
      yield {
        type: 'doubler', graine: g, c,
        texte: `Case <b>${nomCase(modele, c)}</b> du modèle. ${murs.length ? `Côté${murs.length > 1 ? 's' : ''} <b>${murs.join(', ')}</b> : un mur, la voie le longe.` : ''} ${ouverts.length ? `Côté${ouverts.length > 1 ? 's' : ''} <b>${ouverts.join(', ')}</b> : un passage, les deux voies continuent chez la voisine.` : ''}`
          + (c === modele.n - 1 ? ' <br>C\'est fini : chaque petite case a <b>exactement deux sorties</b>. Et regarde : c\'est <b>une seule grande boucle</b> qui fait le tour de tous les murs rouges !' : ''),
        montrer: { cases: Object.fromEntries(pc.map((x) => [x, 'choix'])) },
      };
    }
    const [a, b] = coupure(d);
    yield {
      type: 'fermer', a, b,
      texte: `Pour avoir une entrée et une sortie, on <b>coupe la boucle</b> : on remet un seul mur, entre ${nomCase(d, a)} et ${nomCase(d, b)}. Entrée en ${nomCase(d, a)}, sortie en ${nomCase(d, b)}… juste à côté ! Entre les deux, le chemin passe par <b>toutes</b> les cases, sans jamais de choix.`,
      montrer: { cases: { [a]: 'bon', [b]: 'bon' } },
    };
  },
  appliquer(p, a) {
    if (a.type === 'modele') { p.calque = { lab: labyrintheParfait(p.lab.colonnes / 2, p.lab.lignes / 2, a.graine), facteur: 2 }; return true; }
    if (a.type === 'doubler') {
      const modele = p.calque ? p.calque.lab : labyrintheParfait(p.lab.colonnes / 2, p.lab.lignes / 2, a.graine);
      for (const [x, y] of passagesDoubles(modele, p.lab, a.c)) p.lab.casser(x, y);
      return true;
    }
    return false;
  },
  decrire(lab, a) {
    if (a.type === 'modele') return 'dessiner le modèle';
    if (a.type === 'doubler') return 'doubler une case';
    return null;
  },
};

/**
 * Juge un labyrinthe doublé à la main (plateau avec calque = le modèle, facteur 2).
 * Les voies ne doivent jamais traverser un mur rouge ; à la fin : un seul couloir de A1 à A2
 * (ou une seule boucle, qu'il reste à couper). Renvoie { ok, boucle, message, ton, decor }.
 */
export function jugerDouble(p) {
  const d = p.lab; const modele = p.calque.lab;
  const murs = [];
  for (const [A, B] of modele.murs()) {
    if (modele.ouvert(A, B)) continue;
    const [ahg, ahd, abg, abd] = petites(modele, d, A);
    const paires = B === A + 1 ? [[ahd, ahd + 1], [abd, abd + 1]] : [[abg, abg + d.colonnes], [abd, abd + d.colonnes]];
    for (const [a, b] of paires) if (d.ouvert(a, b)) murs.push({ a, b, ton: 'erreur' });
  }
  const [a, b] = coupure(d);
  const v = jugerCouloir(d, a, b);
  v.decor.murs = murs;
  if (murs.length) {
    v.ok = false; v.parfait = false; v.ton = 'erreur';
    v.message = `<b>Pas encore.</b><br>❌ ${murs.length} passage${murs.length > 1 ? 's' : ''} (en rouge) traverse${murs.length > 1 ? 'nt' : ''} un mur rouge du modèle : les voies doivent le <b>longer</b>, pas passer à travers.<br>${v.message.replace(/^<b>[^<]*<\/b><br>/, '')}`;
  } else if (v.boucle) {
    v.ton = 'attention';
    v.message = `<b>Presque !</b> Tes voies font <b>une seule grande boucle</b> qui passe par toutes les cases. Il reste à la couper : remets le mur entre <b>A1</b> et <b>A2</b>, puis valide encore.`;
  }
  return v;
}
