// SPDX-License-Identifier: LGPL-3.0-or-later
// Planche « Mesurer et modéliser » : tous les calculs, sans rien dessiner (importables par les tests sous Node).
// Chaque nombre écrit dans les livres sort d'ici ou de faits.js (valeurs sourcées).
import { hasardGraine } from '../../../commun/outils.js';
import { V } from './faits.js';

// ---------- Hasard ----------
/** Un tirage « en cloche » (loi normale, méthode de Box-Muller) : moyenne 0, écart typique 1 */
export function cloche(alea) {
  const u = Math.max(alea(), 1e-12), v = alea();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}
export const graine = (g) => hasardGraine(g);

// ---------- Petites statistiques ----------
export const somme = (t) => t.reduce((a, b) => a + b, 0);
export const moyenne = (t) => (t.length ? somme(t) / t.length : NaN);
/** L'écart typique (écart-type) : de combien une mesure s'éloigne de la moyenne, « en général » */
export function ecartType(t) {
  if (t.length < 2) return 0;
  const m = moyenne(t);
  return Math.sqrt(somme(t.map((x) => (x - m) ** 2)) / (t.length - 1));
}
export function mediane(t) {
  const s = [...t].sort((a, b) => a - b);
  const k = Math.floor(s.length / 2);
  return s.length % 2 ? s[k] : (s[k - 1] + s[k]) / 2;
}
/** Arrondit au pas donné (0,01 → au centième) */
export const arrondir = (x, pas) => Math.round(x / pas) * pas;

// ---------- Mesurer : le crayon ----------
export const CRAYON_VRAI = 14.23; // cm : la « vraie » longueur du crayon du jeu (inventée pour le jeu)
/** Cinq lectures d'une règle graduée au millimètre : on vise mal le bout (± 1 mm environ) puis on lit au mm près */
export function lecturesCrayon(n = 5, alea = Math.random) {
  return Array.from({ length: n }, () => arrondir(CRAYON_VRAI + 0.07 * cloche(alea), 0.1));
}

// ---------- Mesurer : la balle qui tombe ----------
export const HAUTEUR = 2; // m : on lâche la balle de 2 m (réglage du jeu)
/** Vraie durée de chute sans air : t = √(2h ÷ g) */
export const dureeChute = (h = HAUTEUR, g = V.g) => Math.sqrt((2 * h) / g);

/** Un temps de réaction simulé (en s) : jamais sous 0,13 s, le plus souvent vers 0,2 s, parfois bien plus (la courbe penche à droite) */
export function reactionSimulee(alea) {
  return Math.max(0.13, 0.17 + 0.05 * -Math.log(Math.max(alea(), 1e-9)) + 0.01 * cloche(alea));
}
/** Tire un temps de réaction : dans la liste de l'enfant s'il en a mesuré, sinon simulé */
export function reaction(alea, siens = []) {
  return siens.length >= 5 ? siens[Math.floor(alea() * siens.length)] : reactionSimulee(alea);
}

/**
 * Une mesure de la chute au chronomètre.
 * mode 'main' : on démarre ET on arrête à la main (deux retards qui se compensent à peu près).
 * mode 'machine' : la machine démarre au lâcher, on arrête à la main (un seul retard, toujours dans le même sens).
 * distraction : probabilité d'une étourderie (on a cligné des yeux) qui ajoute un gros retard.
 */
export function mesureChute(alea, { mode = 'main', siens = [], distraction = 0, h = HAUTEUR } = {}) {
  const T = dureeChute(h);
  const depart = mode === 'main' ? reaction(alea, siens) : 0;
  let arret = reaction(alea, siens);
  let etourderie = false;
  if (alea() < distraction) { arret += 0.3 + 0.3 * alea(); etourderie = true; }
  return { valeur: Math.max(0.05, T + arret - depart), etourderie };
}
/** n mesures d'un coup */
export function serieChute(n, g, options = {}) {
  const a = graine(g);
  return Array.from({ length: n }, () => mesureChute(a, options));
}
/** Les moyennes de « paquets » de k mesures, répétées fois fois : la moyenne tremble moins qu'une mesure seule */
export function moyennesDePaquets(k, fois, g = 11, options = {}) {
  const a = graine(g);
  return Array.from({ length: fois }, () => moyenne(Array.from({ length: k }, () => mesureChute(a, options).valeur)));
}

// ---------- Combien de chiffres écrire ? ----------
/** Le bon nombre de décimales : on garde le premier chiffre qui « tremble » (celui de l'écart typique) */
export function decimalesUtiles(ecart) {
  if (!(ecart > 0)) return 2;
  return Math.max(0, -Math.floor(Math.log10(ecart)));
}

// ---------- Le pendule ----------
/** Période (aller-retour, en s) d'un pendule de longueur L (m), petites oscillations : T = 2π√(L ÷ g) */
export const periode = (L, g = V.g) => 2 * Math.PI * Math.sqrt(L / g);
/** Mesure au chronomètre de 10 allers-retours, divisée par 10 (erreur des mains divisée par 10) */
export function mesurePeriode(L, alea, { oscillations = 10, siens = [] } = {}) {
  const total = oscillations * periode(L) + reaction(alea, siens) - reaction(alea, siens);
  return total / oscillations;
}
/** Meilleure « règle droite qui part de zéro » T = a × L (moindres carrés) */
export function ajusterDroite(points) {
  const num = somme(points.map((p) => p.L * p.T)), den = somme(points.map((p) => p.L * p.L));
  const a = den ? num / den : 0;
  return { a, f: (L) => a * L };
}
/** Meilleure « racine carrée » T = b × √L (moindres carrés) */
export function ajusterRacine(points) {
  const num = somme(points.map((p) => Math.sqrt(p.L) * p.T)), den = somme(points.map((p) => p.L));
  const b = den ? num / den : 0;
  return { b, f: (L) => b * Math.sqrt(L) };
}
export const ecartRelatif = (prevu, vrai) => Math.abs(prevu - vrai) / vrai;

// ---------- La règle et le serpent (le surapprentissage) ----------
/** La « vraie » croissance du haricot (cm) au jour x, inventée pour le jeu : 2 cm au départ, 1,5 cm par jour */
export const haricot = (x) => 2 + 1.5 * x;
export const JOURS_CONNUS = [1, 2, 3, 4, 5, 6];
export const JOURS_SUIVANTS = [7, 8];
export function pointsHaricot(g, bruit = 1) {
  const a = graine(g);
  const p = (x) => ({ x, y: haricot(x) + bruit * cloche(a) });
  return { connus: JOURS_CONNUS.map(p), suivants: JOURS_SUIVANTS.map(p) };
}
/** La règle : la droite des moindres carrés y = a + b x */
export function droiteMoindresCarres(pts) {
  const n = pts.length, mx = moyenne(pts.map((p) => p.x)), my = moyenne(pts.map((p) => p.y));
  const b = somme(pts.map((p) => (p.x - mx) * (p.y - my))) / somme(pts.map((p) => (p.x - mx) ** 2));
  const a = my - b * mx;
  return n ? (x) => a + b * x : () => 0;
}
/** Le serpent : la courbe (polynôme de Lagrange) qui passe exactement par tous les points */
export function serpent(pts) {
  return (x) => somme(pts.map((pi, i) => pi.y * pts.reduce((acc, pj, j) => (j === i ? acc : acc * (x - pj.x) / (pi.x - pj.x)), 1)));
}
/** Erreur moyenne d'un modèle sur des points (en cm) */
export const erreurMoyenne = (f, pts) => moyenne(pts.map((p) => Math.abs(f(p.x) - p.y)));
/** Qui prédit le mieux les jours suivants ? */
export function duel(g) {
  const { connus, suivants } = pointsHaricot(g);
  const r = droiteMoindresCarres(connus), s = serpent(connus);
  return { connus, suivants, regle: r, serpent: s, erreurRegle: erreurMoyenne(r, suivants), erreurSerpent: erreurMoyenne(s, suivants), erreurConnusRegle: erreurMoyenne(r, connus), erreurConnusSerpent: erreurMoyenne(s, connus) };
}

// ---------- Les scarabées qui doublent ----------
export const NOURRITURE = 1000; // il y a à manger pour 1 000 scarabées (réglage du jeu)
export const DEPART = 2;
/** Modèle « ×2 » : chaque génération, deux fois plus */
export const modeleDouble = (gen) => DEPART * 2 ** gen;
/** Modèle « nourriture limitée » (à la manière de Verhulst) : ×2 quand il y a de la place, de moins en moins près de 1 000 */
export function modeleLimite(gen) {
  let n = DEPART;
  for (let i = 0; i < gen; i++) n = (2 * n) / (1 + n / NOURRITURE);
  return n;
}
/** Ce qu'on « compte vraiment » dans la boîte (le modèle limité + un peu de hasard), arrondi */
export function comptages(generations, g = 5) {
  const a = graine(g);
  return Array.from({ length: generations + 1 }, (_, k) => (k === 0 ? DEPART : Math.max(1, Math.round(modeleLimite(k) * (1 + 0.06 * cloche(a))))));
}
/** La première génération où le modèle ×2 annonce plus du double de ce qu'on compte */
export function premiereGrosseErreur(compte) {
  return compte.findIndex((c, k) => modeleDouble(k) > 2 * c);
}

// ---------- La carte et la colline (règle de Naismith) ----------
/** Minutes de marche : 1 h pour 5 km sur la carte, plus 1 h pour 600 m de montée */
export const minutesMarche = (km, monteeM) => 60 * (km / V.naismithKm) + 60 * (monteeM / V.naismithMontee);
export const ROUTES = {
  colline: { km: 4, montee: 400, nom: 'tout droit, par la colline' },
  tour: { km: 6, montee: 0, nom: 'en faisant le tour' },
};

// ---------- L'expérience de Rutherford ----------
/**
 * On tire des particules sur une feuille d'or vue de profil : un rang d'atomes.
 * Modèle de Thomson : la charge est étalée, chaque particule n'est presque pas déviée.
 * Modèle de Rutherford : tout est dans un noyau minuscule : presque tout passe tout droit, mais une particule
 * qui arrive très près d'un noyau est renvoyée très fort. b = distance au noyau le plus proche (en rayons d'atome).
 */
export function deviation(b, modele, rNoyau = 0.01) {
  if (modele === 'thomson') return 0.02 * Math.sign(b || 1) * Math.min(1, Math.abs(b)); // radians : un frôlement
  const d = Math.abs(b) / rNoyau; // Rutherford : angle = 2·atan(1 / d) (diffusion par une charge ponctuelle)
  return Math.sign(b || 1) * 2 * Math.atan(1 / Math.max(d, 1e-6));
}
/** Une salve de n tirs : combien rebondissent en arrière (déviés de plus de 90°) */
export function salveOr(n, modele, g = 3, rNoyau = 0.01) {
  const a = graine(g);
  const tirs = Array.from({ length: n }, () => { const b = a() - 0.5; return { b, angle: deviation(b, modele, rNoyau) }; });
  return { tirs, arriere: tirs.filter((t) => Math.abs(t.angle) > Math.PI / 2).length, droit: tirs.filter((t) => Math.abs(t.angle) < 0.1).length };
}

// ---------- L'hydrogène de Bohr ----------
/** Longueur d'onde (nm) de la lumière quand l'électron saute du barreau n au barreau 2 (formule de Balmer : B·n²/(n²−4)) */
export const balmer = (n) => V.balmerB * (n * n) / (n * n - 4);

// ---------- Intuitions : la chute avec l'air ----------
/**
 * Chute verticale avec la résistance de l'air (force ½·ρ·Cx·S·v²), pas de temps fin.
 * objet = { masse (kg), surface (m²), cx }. Renvoie la durée (s) pour tomber de h mètres.
 */
export function chuteAvecAir(objet, h, { rho = 1.2, g = V.g, dt = 0.0005 } = {}) {
  let y = 0, v = 0, t = 0;
  const k = objet.surface ? (0.5 * rho * objet.cx * objet.surface) / objet.masse : 0;
  while (y < h && t < 60) { const a = g - k * v * v; v += a * dt; y += v * dt; t += dt; }
  return t;
}
/** Objets des expériences (réglages du jeu, pas des mesures) */
export const OBJETS = {
  fer: { nom: 'boule de fer', masse: 4.1, surface: Math.PI * 0.05 ** 2, cx: 0.47 },   // boule de 10 cm
  bois: { nom: 'boule de bois', masse: 0.31, surface: Math.PI * 0.05 ** 2, cx: 0.47 }, // même taille, plus légère
  livre: { nom: 'livre', masse: 0.5, surface: 0.04, cx: 1.1 },
  feuille: { nom: 'feuille à plat', masse: 0.005, surface: 0.0624, cx: 1.2 },
  boulette: { nom: 'feuille en boulette', masse: 0.005, surface: Math.PI * 0.03 ** 2, cx: 0.5 },
  surLivre: { nom: 'feuille posée sur le livre', masse: 0.505, surface: 0.04, cx: 1.1 }, // elle se cache derrière le livre
  vide: { nom: 'sans air', masse: 1, surface: 0, cx: 0 },
};

// ---------- Intuitions : la ficelle autour ----------
/** Ficelle en plus (m) pour l'écarter de d mètres tout autour d'un rond : 2π(r + d) − 2πr = 2πd, quelle que soit la taille */
export const ficelleEnPlus = (rayon, d) => 2 * Math.PI * (rayon + d) - 2 * Math.PI * rayon;

// ---------- Intuitions : les scarabées dorés ----------
/** Sur n scarabées, avec 1 doré sur `rare`, un détecteur qui bipe pour `vrai` dorés sur 10 et pour `faux` normaux sur 10 */
export function detecteur(n = 1000, rare = 100, vrai = 9, faux = 1) {
  const dores = n / rare, normaux = n - dores;
  const bipsDores = (dores * vrai) / 10, bipsNormaux = (normaux * faux) / 10;
  return { dores, normaux, bipsDores, bipsNormaux, bips: bipsDores + bipsNormaux, chance: bipsDores / (bipsDores + bipsNormaux) };
}

// ---------- Intuitions : les champions du premier tour ----------
/** 20 joueurs : adresse (fixe) + chance (deux dés) à chaque manche */
export function tournoi(g = 9, joueurs = 20) {
  const a = graine(g);
  const de = () => 1 + Math.floor(a() * 6);
  return Array.from({ length: joueurs }, (_, i) => {
    const adresse = 4 + Math.floor(a() * 5); // de 4 à 8
    return { i, adresse, m1: adresse + de() + de(), m2: adresse + de() + de() };
  });
}
/** Les k meilleurs de la manche 1 : leur moyenne à la manche 1 et à la manche 2 */
export function meilleurs(t, k = 5) {
  const top = [...t].sort((x, y) => y.m1 - x.m1 || x.i - y.i).slice(0, k);
  const bas = [...t].sort((x, y) => x.m1 - y.m1 || x.i - y.i).slice(0, k);
  return { top, bas, topM1: moyenne(top.map((j) => j.m1)), topM2: moyenne(top.map((j) => j.m2)), basM1: moyenne(bas.map((j) => j.m1)), basM2: moyenne(bas.map((j) => j.m2)) };
}
