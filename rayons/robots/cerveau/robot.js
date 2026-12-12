// SPDX-License-Identifier: LGPL-3.0-or-later
// Le simulateur du petit robot (planches « 👁️ Sentir » et « 🤖 Le cerveau du robot »). AUCUN DOM : node peut le tester.
//
// Le monde est vu de dessus, en centimètres, l'axe y vers le HAUT (le dessin le retourne). Un cap de 0 regarde
// vers la droite (l'est), un cap positif tourne vers la gauche (sens inverse des aiguilles d'une montre).
//
// Le robot : un disque de RAYON cm, deux roues motrices écartées de ECART cm (une roulette folle devant).
//   Conduite différentielle EXACTE : v = (vg + vd) / 2, ω = (vd − vg) / ECART ; quand vg ≠ vd, le robot suit
//   un arc de cercle de rayon R = (ECART / 2)·(vd + vg)/(vd − vg) autour d'un point de l'axe des roues.
//   (Source : Wikipédia « Differential wheeled robot » : mêmes vitesses → tout droit ; vitesses opposées → tourne
//   sur place autour du milieu de l'axe.) Pas de glissement, pas d'inertie : c'est un MODÈLE, dit dans les livres.
//
// Les capteurs (chacun est un modèle simple, dit comme tel) :
//   choc        pare-chocs à l'avant : touché à gauche / à droite quand le robot pousse contre un mur ou un obstacle ;
//   lumiere     deux yeux de lumière (avant gauche, avant droit, tournés de ±ANGLE_OEIL) : plus la lampe est
//               proche et en face, plus le nombre est grand (0 à 100) ; force / (1 + (d/PORTEE_LAMPE)²) × cos(écart) ;
//   ultrason    un cône de ±CONE_US degrés : la distance du plus proche obstacle qui RENVOIE l'écho
//               (un mur vu trop en biais renvoie le son ailleurs : pas d'écho), aller-retour à 343 m/s, petit bruit ;
//   ligne       deux capteurs infrarouges sous l'avant : « noir » au-dessus d'un ruban noir, sinon « blanc » ;
//   encodeurs   les crans comptés sur chaque roue (CRANS par tour, roue de DIAMETRE_ROUE cm).
// Le bruit vient d'un hasard à graine (même graine = mêmes mesures) : hasardGraine de commun/outils.js.

import { hasardGraine } from '../../../commun/outils.js';

// ---------- Réglages du robot (inventés, à la taille d'un petit robot de bricolage ; pas des mesures) ----------
export const RAYON = 8;            // cm, le robot est un disque de 16 cm
export const ECART = 12;           // cm entre les deux roues
export const DIAMETRE_ROUE = 6;    // cm
export const CRANS = 20;           // crans par tour de roue (encodeur)
export const VITESSE_MAX = 30;     // cm/s
export const ANGLE_OEIL = 30;      // degrés : chaque œil de lumière regarde un peu sur le côté
export const PIED_LAMPE = 5;       // cm : la lampe est posée sur un pied (on s'y cogne)
export const PORTEE_LAMPE = 60;    // cm : à cette distance, une lampe en face éclaire deux fois moins
export const CONE_US = 15;         // degrés de chaque côté de l'axe : le cône de l'ultrason
export const PORTEE_US = 300;      // cm : au-delà, pas d'écho qui revient (réglage)
export const BIAIS_MAX_US = 60;    // degrés : un mur vu plus en biais renvoie l'écho ailleurs
export const BRUIT_US = 0.5;       // cm : petit bruit de la mesure ultrason (écart typique)
export const LIGNE_AVANT = 7;      // cm devant le centre : où sont les deux capteurs de ligne
export const LIGNE_COTE = 2;       // cm de chaque côté de l'axe
export const RUBAN = 2.5;          // cm : largeur d'un ruban noir
export const DT = 0.02;            // s : un pas de simulation
export const SON = 34300;          // cm/s (343 m/s à 20 °C, voir faits.js)
export const VITESSES = { lent: 10, moyen: 20, rapide: 30 }; // cm/s, les vitesses des blocs

const rad = (d) => (d * Math.PI) / 180;
const norme = (a) => { while (a > Math.PI) a -= 2 * Math.PI; while (a <= -Math.PI) a += 2 * Math.PI; return a; };
export const degres = (r) => (r * 180) / Math.PI;

// ---------- Le monde ----------
/**
 * def : { largeur, hauteur, murs: [[x1,y1,x2,y2]…], obstacles: [{x,y,r}…], rubans: [[[x,y]…]…] (lignes brisées),
 *         lumieres: [{x,y,force}], zones: [{x,y,r,nom}] (drapeaux, garages : pour juger les missions) }
 * Les quatre bords sont toujours des murs.
 */
export function creerMonde(def = {}) {
  const largeur = def.largeur || 200, hauteur = def.hauteur || 150;
  const bords = [[0, 0, largeur, 0], [largeur, 0, largeur, hauteur], [largeur, hauteur, 0, hauteur], [0, hauteur, 0, 0]];
  return {
    largeur, hauteur,
    murs: (def.murs || []).map((m) => m.slice()), bords,
    obstacles: (def.obstacles || []).map((o) => ({ ...o })),
    rubans: (def.rubans || []).map((r) => r.map((p) => p.slice())),
    lumieres: (def.lumieres || []).map((l) => ({ force: 100, ...l })),
    zones: (def.zones || []).map((z) => ({ ...z })),
    bordsMuets: !!def.bordsMuets, // bords couverts de mousse : ils n'envoient pas d'écho
  };
}
export const copieMonde = (m) => creerMonde({ ...m, murs: m.murs, obstacles: m.obstacles, rubans: m.rubans, lumieres: m.lumieres, zones: m.zones });
const tousLesMurs = (m) => m.bords.concat(m.murs);

// ---------- Géométrie ----------
/** Distance d'un point au segment [a, b] */
export function distSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1, dy = y2 - y1, l2 = dx * dx + dy * dy;
  const t = l2 ? Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / l2)) : 0;
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}
/** Point du segment le plus proche */
function procheSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1, dy = y2 - y1, l2 = dx * dx + dy * dy;
  const t = l2 ? Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / l2)) : 0;
  return [x1 + t * dx, y1 + t * dy];
}
/** Rayon (ox, oy) + t·(dx, dy) contre un segment : t ≥ 0 et la normale du segment, ou null */
function rayonSegment(ox, oy, dx, dy, [x1, y1, x2, y2]) {
  const ex = x2 - x1, ey = y2 - y1;
  const den = dx * ey - dy * ex;
  if (Math.abs(den) < 1e-12) return null;
  const t = ((x1 - ox) * ey - (y1 - oy) * ex) / den;
  const u = ((x1 - ox) * dy - (y1 - oy) * dx) / den;
  if (t < 0 || u < 0 || u > 1) return null;
  const l = Math.hypot(ex, ey);
  return { t, nx: -ey / l, ny: ex / l };
}
/** Rayon contre un cercle */
function rayonCercle(ox, oy, dx, dy, { x, y, r }) {
  const fx = ox - x, fy = oy - y;
  const b = fx * dx + fy * dy, c = fx * fx + fy * fy - r * r;
  const disc = b * b - c;
  if (disc < 0) return null;
  const t = -b - Math.sqrt(disc);
  if (t < 0) return null;
  const hx = ox + t * dx, hy = oy + t * dy;
  return { t, nx: (hx - x) / r, ny: (hy - y) / r };
}

// ---------- Le robot ----------
export function creerRobot({ x = 30, y = 30, cap = 0, periode } = {}, graine = 1) {
  return { x, y, cap, periode, vg: 0, vd: 0, temps: 0, distG: 0, distD: 0, choc: null, trace: [[x, y]], hasard: hasardGraine(graine), cogne: 0 };
}

/**
 * Déplacement EXACT en t secondes, roues à vg et vd (cm/s), sans obstacle. Renvoie { x, y, cap }.
 * Tout droit si vg = vd ; sinon un arc autour du centre de rotation.
 */
export function deplacer({ x, y, cap }, vg, vd, t) {
  if (Math.abs(vd - vg) < 1e-12) return { x: x + vg * t * Math.cos(cap), y: y + vg * t * Math.sin(cap), cap };
  const w = (vd - vg) / ECART;
  const R = (ECART / 2) * (vd + vg) / (vd - vg);
  const cap2 = cap + w * t;
  return { x: x + R * (Math.sin(cap2) - Math.sin(cap)), y: y - R * (Math.cos(cap2) - Math.cos(cap)), cap: norme(cap2) };
}

/** Le disque du robot à cette place chevauche-t-il un mur ou un obstacle ? Renvoie le point touché (ou null). */
export function contact(monde, x, y) {
  let mieux = null, dmin = RAYON;
  for (const m of tousLesMurs(monde)) {
    const d = distSegment(x, y, ...m);
    if (d < dmin) { dmin = d; mieux = procheSegment(x, y, ...m); }
  }
  for (const o of monde.obstacles.concat(monde.lumieres.map((l) => ({ x: l.x, y: l.y, r: PIED_LAMPE })))) {
    const d = Math.hypot(x - o.x, y - o.y) - o.r;
    if (d < dmin) { dmin = d; const k = o.r / Math.hypot(x - o.x, y - o.y); mieux = [o.x + (x - o.x) * k, o.y + (y - o.y) * k]; }
  }
  return mieux;
}

/** Règle les moteurs (cm/s, bornés à ±VITESSE_MAX) */
export function moteurs(r, vg, vd) {
  r.vg = Math.max(-VITESSE_MAX, Math.min(VITESSE_MAX, vg));
  r.vd = Math.max(-VITESSE_MAX, Math.min(VITESSE_MAX, vd));
}

/**
 * Un pas de temps dt : le robot bouge si rien ne le bloque. S'il se cogne, il reste où il est (les roues patinent :
 * les encodeurs comptent quand même, comme sur un vrai robot) et son pare-chocs est enfoncé du côté du contact.
 */
export function pas(r, monde, dt = DT) {
  const n = deplacer(r, r.vg, r.vd, dt);
  const touche = contact(monde, n.x, n.y);
  r.distG += r.vg * dt; r.distD += r.vd * dt;
  r.temps += dt;
  if (touche) {
    const a = norme(Math.atan2(touche[1] - r.y, touche[0] - r.x) - r.cap);
    // devant (±90°) : le pare-chocs ; on peut tourner sur place même collé au mur
    r.choc = Math.abs(a) <= Math.PI / 2 ? (a > 0 ? 'gauche' : 'droite') : null;
    if (!contactEnAvancant(monde, r, n)) { r.x = n.x; r.y = n.y; r.cap = n.cap; } // il s'éloigne ou tourne sur place
    else r.cogne++;
  } else {
    r.x = n.x; r.y = n.y; r.cap = n.cap; r.choc = null;
  }
  const dernier = r.trace[r.trace.length - 1];
  if (Math.hypot(r.x - dernier[0], r.y - dernier[1]) > 1.5) r.trace.push([r.x, r.y]);
  return r;
}
// Glisser le long d'un mur : on autorise un mouvement qui ÉLOIGNE le centre du point de contact
function contactEnAvancant(monde, r, n) {
  const t = contact(monde, n.x, n.y);
  if (!t) return false;
  const avant = contact(monde, r.x, r.y);
  if (!avant) return true;
  return Math.hypot(n.x - t[0], n.y - t[1]) < Math.hypot(r.x - avant[0], r.y - avant[1]) - 1e-9;
}

// ---------- Les capteurs ----------
/** Bruit « en cloche » (somme de trois tirages), écart typique e */
function bruit(r, e) { return (r.hasard() + r.hasard() + r.hasard() - 1.5) * 2 * e; }

/** Lumière vue par un œil placé au bord du robot, tourné de `decalage` radians */
export function lumiereOeil(monde, x, y, regard) {
  let total = 0;
  for (const l of monde.lumieres) {
    const d = Math.hypot(l.x - x, l.y - y);
    const ecart = Math.abs(norme(Math.atan2(l.y - y, l.x - x) - regard));
    const face = Math.max(0, Math.cos(ecart));
    total += (l.force / (1 + (d / PORTEE_LAMPE) ** 2)) * face;
  }
  return Math.min(100, total);
}
export function lumieres(r, monde) {
  const o = (s) => {
    const a = r.cap + s * rad(ANGLE_OEIL);
    return lumiereOeil(monde, r.x + RAYON * Math.cos(a), r.y + RAYON * Math.sin(a), a);
  };
  return { gauche: o(1), droite: o(-1) };
}

/**
 * L'ultrason : on lance des rayons dans le cône ; chacun s'arrête sur le premier mur ou obstacle. Un mur vu trop en
 * biais (plus de BIAIS_MAX_US degrés) renvoie l'écho ailleurs : ce rayon ne compte pas. La mesure = le plus proche
 * écho revenu, plus un petit bruit. Renvoie { distance (cm) ou null, temps (s, aller-retour), rayons: [{a, t, echo}] }.
 */
export function ultrason(r, monde, { bruite = true, n = 13 } = {}) {
  const ox = r.x + RAYON * Math.cos(r.cap), oy = r.y + RAYON * Math.sin(r.cap);
  const rayons = [];
  let dmin = Infinity;
  for (let k = 0; k < n; k++) {
    const a = r.cap + rad(CONE_US) * (2 * k / (n - 1) - 1);
    const dx = Math.cos(a), dy = Math.sin(a);
    let mieux = null;
    for (const m of tousLesMurs(monde)) { const h = rayonSegment(ox, oy, dx, dy, m); if (h && (!mieux || h.t < mieux.t)) mieux = { ...h, muet: monde.bordsMuets && monde.bords.includes(m) }; }
    for (const o of monde.obstacles) { const h = rayonCercle(ox, oy, dx, dy, o); if (h && (!mieux || h.t < mieux.t)) mieux = h; }
    if (!mieux) { rayons.push({ a, t: PORTEE_US, echo: false }); continue; }
    const biais = degres(Math.acos(Math.min(1, Math.abs(mieux.nx * dx + mieux.ny * dy))));
    const echo = !mieux.muet && biais <= BIAIS_MAX_US && mieux.t <= PORTEE_US;
    rayons.push({ a, t: Math.min(mieux.t, PORTEE_US), echo });
    if (echo) dmin = Math.min(dmin, mieux.t);
  }
  if (!Number.isFinite(dmin)) return { distance: null, temps: null, rayons, x: ox, y: oy };
  const distance = Math.max(0, dmin + (bruite ? bruit(r, BRUIT_US) : 0));
  return { distance, temps: (2 * distance) / SON, rayons, x: ox, y: oy };
}

/** Distance d'un point au ruban noir le plus proche */
export function distRuban(monde, x, y) {
  let d = Infinity;
  for (const rb of monde.rubans) for (let i = 0; i + 1 < rb.length; i++) d = Math.min(d, distSegment(x, y, ...rb[i], ...rb[i + 1]));
  return d;
}
/** Où sont les capteurs de ligne (gauche, droite) */
export function placesLigne(r) {
  const fx = r.x + LIGNE_AVANT * Math.cos(r.cap), fy = r.y + LIGNE_AVANT * Math.sin(r.cap);
  const px = -Math.sin(r.cap), py = Math.cos(r.cap); // vers la gauche
  return { gauche: [fx + LIGNE_COTE * px, fy + LIGNE_COTE * py], droite: [fx - LIGNE_COTE * px, fy - LIGNE_COTE * py] };
}
export function ligne(r, monde) {
  const p = placesLigne(r);
  const voit = ([x, y]) => (distRuban(monde, x, y) <= RUBAN / 2 ? 'noir' : 'blanc');
  return { gauche: voit(p.gauche), droite: voit(p.droite) };
}
/** Crans comptés depuis le départ (une roue qui recule décompte) */
export function encodeurs(r) {
  const tour = Math.PI * DIAMETRE_ROUE;
  return { gauche: Math.trunc((r.distG / tour) * CRANS), droite: Math.trunc((r.distD / tour) * CRANS) };
}
/** Tous les capteurs d'un coup */
export function capteurs(r, monde) {
  return { choc: r.choc, lumiere: lumieres(r, monde), ultrason: ultrason(r, monde), ligne: ligne(r, monde), encodeurs: encodeurs(r) };
}

// ---------- Faire tourner un « cerveau » ----------
/**
 * Le cerveau ne lit ses capteurs que toutes les r.periode secondes (par défaut à chaque pas). Entre deux lectures,
 * les moteurs gardent leur réglage : c'est ce qui fait sortir de la ligne un robot trop rapide.
 */
export function reflechir(r, monde, cerveau) {
  if (r.prochaine !== undefined && r.temps < r.prochaine - 1e-9) return;
  r.prochaine = r.temps + (r.periode || DT);
  const c = cerveau(capteurs(r, monde), r);
  if (c) moteurs(r, c.vg, c.vd);
}

/**
 * Le robot vit `duree` secondes ; à chaque pas, cerveau(capteurs, robot) renvoie { vg, vd } (ou rien : on garde).
 * Renvoie le robot (avec sa trace). arret(robot) peut arrêter plus tôt.
 */
export function vivre(r, monde, cerveau, duree, { arret } = {}) {
  const n = Math.round(duree / DT);
  for (let k = 0; k < n; k++) {
    reflechir(r, monde, cerveau);
    pas(r, monde);
    if (arret && arret(r)) break;
  }
  return r;
}

// ---------- Les véhicules de Braitenberg ----------
// Chaque œil est relié à un moteur par un fil : « même côté » ou « croisé », et le fil « excite » (plus de lumière =
// plus vite) ou « calme » (plus de lumière = moins vite). Braitenberg les appelait : peur (2a), agression (2b),
// amour (3a), exploration (3b).
export const VEHICULES = {
  peur: { fils: 'meme', effet: 'excite', nom: 'Peureux' },
  agression: { fils: 'croise', effet: 'excite', nom: 'Fonceur' },
  amour: { fils: 'meme', effet: 'calme', nom: 'Amoureux' },
  exploration: { fils: 'croise', effet: 'calme', nom: 'Explorateur' },
};
export const BASE_CALME = 27;   // cm/s quand il n'y a pas de lumière (fils qui calment)
export const GAIN = 0.3;        // cm/s par point de lumière (réglage)
export function cerveauVehicule(type, { reflexe = false } = {}) {
  const v = VEHICULES[type];
  let recul = 0, sens = 1;
  return (c) => {
    // petit réflexe (si demandé) : touché → reculer en tournant un moment, sinon il resterait collé au mur
    if (reflexe && c.choc && recul <= 0) { recul = 1; sens = c.choc === 'gauche' ? -1 : 1; }
    if (recul > 0) { recul -= DT; return { vg: -8 - 8 * sens, vd: -8 + 8 * sens }; }
    const { gauche: g, droite: d } = c.lumiere;
    const f = (x) => (v.effet === 'excite' ? Math.min(VITESSE_MAX, 2 + GAIN * x) : Math.max(0, BASE_CALME - GAIN * x));
    return v.fils === 'meme' ? { vg: f(g), vd: f(d) } : { vg: f(d), vd: f(g) };
  };
}
