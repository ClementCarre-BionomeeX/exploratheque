// SPDX-License-Identifier: LGPL-3.0-or-later
// Les modèles jouets de la planche « Les cristaux qui bougent » (piézoélectricité) : purs, sans page, testés par
// tests/robots-piezo-check.mjs.
//   maille(e)            la maille jouet du quartz : 3 atomes de silicium (+) et 3 d'oxygène (−) sur un hexagone,
//                        écrasée (e > 0) ou étirée (e < 0) ; les centres des + et des − se séparent
//   tensionMaille(e)     la tension du modèle (en crans) : proportionnelle à l'écrasement, de signe opposé quand on tire
//   tensionPoids(n)      la tension (en crans) sous n dictionnaires : proportionnelle (Becquerel)
//   diviseurs(f)         la chaîne des « diviser par 2 » du quartz de montre, de f jusqu'à 1 par seconde
//   chenille(programme)  le moteur chenille : deux pinces et un pousseur qui s'allonge ; renvoie chaque étape
//   glissement(gestes)   le moteur à glissement : lent = le chariot suit, vite = il glisse et reste sur place

export const RAYON = 70; // rayon de l'hexagone du dessin (unités du dessin)
export const PLIAGE = 0.35; // dans le modèle, les deux atomes sur l'axe d'écrasement rentrent de 35 % du rayon quand e = 1

/**
 * La maille jouet. Les + (silicium) sont en haut (90°), en bas à gauche (210°) et en bas à droite (330°) ;
 * les − (oxygène) en bas (270°), en haut à droite (30°) et en haut à gauche (150°).
 * On écrase de haut en bas : les deux atomes sur l'axe vertical (le + du haut et le − du bas) rentrent vers le centre,
 * les autres s'écartent un peu sur les côtés. Renvoie les atomes et les centres des + et des −.
 */
export function maille(e) {
  const atomes = [];
  for (let k = 0; k < 6; k++) {
    const angle = 30 + 60 * k; // 30, 90, 150, 210, 270, 330
    const signe = angle === 90 || angle === 210 || angle === 330 ? +1 : -1;
    const sur_axe = angle === 90 || angle === 270;
    const r = sur_axe ? RAYON * (1 - PLIAGE * e) : RAYON;
    const a = (angle * Math.PI) / 180;
    const x = r * Math.cos(a) * (sur_axe ? 1 : 1 + 0.08 * e);
    const y = -r * Math.sin(a); // y vers le bas (comme dans un SVG)
    atomes.push({ x, y, signe, nom: signe > 0 ? 'Si' : 'O' });
  }
  const centre = (sg) => {
    const l = atomes.filter((a) => a.signe === sg);
    return { x: l.reduce((s, a) => s + a.x, 0) / l.length, y: l.reduce((s, a) => s + a.y, 0) / l.length };
  };
  return { atomes, plus: centre(+1), moins: centre(-1) };
}

/** Tension du modèle, en crans : la face du bas devient + quand on écrase (le centre des + descend). */
export function tensionMaille(e) {
  const m = maille(e);
  return Math.round(((m.plus.y - m.moins.y) / (RAYON * PLIAGE * 2 / 3)) * 50) / 10; // 5 crans quand e = 1
}

export const CRANS_PAR_DICO = 1.5;
/** Sous n dictionnaires posés sur le cristal (le modèle : proportionnel). */
export const tensionPoids = (n) => n * CRANS_PAR_DICO;

/** 32768 → 16384 → … → 1 : chaque bascule divise par 2. */
export function diviseurs(f) {
  const l = [f];
  while (l[l.length - 1] > 1) l.push(l[l.length - 1] / 2);
  return l;
}

/**
 * Le moteur chenille, sur un rail. État : pince arrière (A), pince avant (B), pousseur long ou court, position de A.
 * Un pas = la longueur dont le pousseur s'allonge (1 unité du dessin, en vrai quelques nanomètres).
 * Règles : pour s'allonger ou se raccourcir, une pince doit tenir le rail et l'autre être libre (c'est la libre qui bouge).
 * Deux pinces serrées : le pousseur ne peut pas bouger (bloqué). Deux pinces libres : le moteur flotte, il ne pousse rien.
 */
export const ETAT_CHENILLE = () => ({ A: true, B: false, long: false, x: 0, bloque: 0, flotte: 0 });
export const BLOCS_CHENILLE = {
  serrerA: { t: 'serrer la pince arrière', icone: '🔒' },
  lacherA: { t: 'lâcher la pince arrière', icone: '🔓' },
  serrerB: { t: 'serrer la pince avant', icone: '🔒' },
  lacherB: { t: 'lâcher la pince avant', icone: '🔓' },
  allonger: { t: 'allonger le milieu', icone: '↔️' },
  raccourcir: { t: 'raccourcir le milieu', icone: '↩️' },
};
export function pasChenille(e, bloc) {
  const n = { ...e };
  const changer = (long) => {
    if (n.long === long) return 'deja';
    if (n.A && n.B) { n.bloque++; return 'bloque'; }
    if (!n.A && !n.B) { n.flotte++; n.long = long; return 'flotte'; }
    n.long = long;
    if (n.A) return 'avant-bouge'; // A tient : c'est B qui bouge (en avant si on allonge, en arrière si on raccourcit) : x ne change pas
    n.x += long ? -1 : +1; // B tient : c'est A qui bouge (en arrière si on allonge, en avant si on raccourcit)
    return 'arriere-bouge';
  };
  let quoi;
  if (bloc === 'serrerA') { n.A = true; quoi = 'serre'; } else if (bloc === 'lacherA') { n.A = false; quoi = 'lache'; } else if (bloc === 'serrerB') { n.B = true; quoi = 'serre'; } else if (bloc === 'lacherB') { n.B = false; quoi = 'lache'; } else if (bloc === 'allonger') quoi = changer(true);
  else if (bloc === 'raccourcir') quoi = changer(false);
  return { etat: n, quoi };
}
/** Position du milieu du moteur (entre les deux pinces) : A + la moitié de la longueur */
export const milieuChenille = (e) => e.x + (e.long ? 0.5 : 0);
/** Joue un programme (liste de blocs) `fois` fois ; renvoie toutes les étapes et l'état final */
export function chenille(programme, fois = 1, depart = ETAT_CHENILLE()) {
  const etapes = []; let e = depart;
  for (let k = 0; k < fois; k++) for (const b of programme) { const r = pasChenille(e, b); e = r.etat; etapes.push({ bloc: b, ...r }); }
  return { etapes, etat: e, avance: milieuChenille(e) - milieuChenille(depart) };
}
/** Le cycle donné par la source (5 étapes), en blocs : il fait avancer d'un pas. */
export const CYCLE_AVANT = ['serrerA', 'lacherB', 'allonger', 'serrerB', 'lacherA', 'raccourcir'];

/** Le moteur à glissement : gestes 'lent+', 'vite-', 'lent-', 'vite+' ; renvoie la position du chariot (en pas). */
export function glissement(gestes) {
  let chariot = 0, tige = 0;
  const pos = [];
  for (const g of gestes) {
    const sens = g.endsWith('+') ? 1 : -1;
    let quoi = 'deja';
    if ((sens > 0 && tige === 0) || (sens < 0 && tige === 1)) { // le cristal ne s'allonge que d'un pas
      tige += sens;
      if (g.startsWith('lent')) { chariot += sens; quoi = 'suit'; } else quoi = 'glisse'; // lent : le frottement tient, le chariot suit
    }
    pos.push({ geste: g, chariot, tige, quoi });
  }
  return { chariot, etapes: pos };
}
