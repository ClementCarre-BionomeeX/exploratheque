// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « Vrai ou utile ? » : tous les calculs, sans rien dessiner (importables par les tests sous Node).
// Chaque nombre écrit dans le livre sort d'ici, de faits.js ou de ../modeles/faits.js (valeurs sourcées).
import { V } from './faits.js';
import { V as VM } from '../modeles/faits.js';

export const JOUR = 86400; // secondes dans un jour
export const AN = 365.25 * JOUR; // secondes dans une année (en moyenne)
export const kmh = (v) => v / 3.6; // km/h → m/s
export const versKmh = (v) => v * 3.6;
export const betaDeKmh = (v) => kmh(v) / V.c; // la vitesse, en fraction de la vitesse de la lumière

// ---------- La relativité : une horloge qui file prend du retard ----------
/** Le facteur de Lorentz γ = 1 ÷ √(1 − β²) */
export const gamma = (beta) => 1 / Math.sqrt(1 - beta * beta);
export const betaDeGamma = (g) => Math.sqrt(1 - 1 / (g * g));
/**
 * La part de retard d'une horloge qui file à la vitesse β (fraction de c) : 1 − 1/γ = 1 − √(1 − β²).
 * Écrit β² ÷ (1 + √(1 − β²)) pour rester juste même quand β est minuscule (un vélo).
 * Pour Newton, ce retard vaut exactement 0 : c'est aussi l'écart entre les deux recettes.
 */
export const retard = (beta) => (beta * beta) / (1 + Math.sqrt(1 - beta * beta));
/** Retard en secondes par jour */
export const retardParJour = (beta) => retard(beta) * JOUR;
/** Combien d'années faut-il filer à cette vitesse pour que l'horloge prenne 1 seconde de retard ? */
export const anneesPourUneSeconde = (beta) => 1 / retard(beta) / AN;
/** Quand ta montre avance d'une heure, de combien de secondes avance celle du voyageur ? */
export const secondesPourUneHeure = (beta) => 3600 / gamma(beta);

// ---------- Le GPS ----------
/** Vitesse d'un satellite sur une orbite ronde de rayon r (Newton !) : v = √(GM ÷ r) */
export const vitesseOrbite = (r = V.rGps) => Math.sqrt(V.GM / r);
/** Effet de la vitesse sur l'horloge du satellite, en microsecondes par jour (elle RETARDE) */
export const gpsEffetVitesse = () => retardParJour(vitesseOrbite() / V.c) * 1e6;
/** Effet de la hauteur (relativité générale, champ faible) : GM/c² × (1/R − 1/r), en microsecondes par jour (elle AVANCE) */
export const gpsEffetHauteur = () => (V.GM / (V.c * V.c)) * (1 / V.R - 1 / V.rGps) * JOUR * 1e6;
export const gpsTotal = () => gpsEffetHauteur() - gpsEffetVitesse();
/** Un retard d'horloge de t secondes fait une erreur de distance de c × t (la lumière parcourt c mètres par seconde) */
export const erreurKm = (secondes) => (V.c * secondes) / 1000;

// ---------- Les trois Terres ----------
/** De combien le sol « descend » sous une planche parfaitement plate de longueur d (en m) : d² ÷ 2R (en m) */
export const bosse = (d) => (d * d) / (2 * V.R);
/** Distance de l'horizon (km) pour des yeux à h mètres : √(2Rh) (Terre en boule, sans l'air) */
export const horizonKm = (h) => Math.sqrt(2 * V.R * h) / 1000;
/** Hauteur cachée (m) d'un bateau à d km, vu par des yeux à h m : (d − horizon)² ÷ 2R */
export function cache(dKm, h) {
  const reste = Math.max(0, dKm - horizonKm(h)) * 1000;
  return (reste * reste) / (2 * V.R);
}
/** Erreur d'altitude d'un GPS qui prendrait la Terre pour une boule de 6 371 km : aux pôles et à l'équateur (km) */
export const erreurBoulePoles = () => (V.R - V.b) / 1000;
export const erreurBouleEquateur = () => (V.a - V.R) / 1000;

// ---------- Les vitesses de la règle (du plus lent au plus rapide) ----------
// kmh : vitesse ; beta : fraction de c ; src : la clé du fait sourcé (ou null pour un exemple de tous les jours)
export const VITESSES = [
  { id: 'marche', icone: '🚶', nom: 'à pied', court: 'à pied', kmh: VM.naismithKm, src: 'naismith' },
  { id: 'velo', icone: '🚲', nom: 'un vélo', court: 'vélo', kmh: 20, src: null },
  { id: 'voiture', icone: '🚗', nom: 'une voiture sur l\'autoroute', court: 'voiture', kmh: 130, src: null },
  { id: 'avion', icone: '✈️', nom: 'un avion de ligne', court: 'avion', kmh: V.avionKmh, src: 'avion' },
  { id: 'gps', icone: '🛰️', nom: 'un satellite GPS', court: 'satellite GPS', kmh: versKmh(vitesseOrbite()), src: 'gpsRayon' },
  { id: 'iss', icone: '🧑‍🚀', nom: 'la Station spatiale', court: 'Station spatiale', kmh: V.issKmh, src: 'iss' },
  { id: 'fusee', icone: '🚀', nom: 'une fusée qui quitte la Terre', court: 'fusée', kmh: V.fuseeKmh, src: 'liberation' },
  { id: 'parker', icone: '☀️', nom: 'la sonde Parker près du Soleil', court: 'sonde Parker', kmh: V.parkerKmh, src: 'parker' },
  { id: 'lhc', icone: '⚛️', nom: 'les protons du grand accélérateur', court: 'protons', kmh: versKmh(betaDeGamma(V.lhcGamma) * V.c), src: 'lhc' },
];
for (const v of VITESSES) v.beta = v.id === 'lhc' ? betaDeGamma(V.lhcGamma) : betaDeKmh(v.kmh);

// ---------- Le curseur des vitesses ----------
// 0 → 700 : de 1 km/h à 10 % de la lumière, chaque cran multiplie la vitesse (échelle « ×10 ») ;
// 700 → 1000 : de 10 % à 99,99 % de la lumière, pas à pas.
const KMH_MIN = 1, BETA_PIVOT = 0.1, BETA_MAX = 0.9999;
const kmhPivot = () => versKmh(BETA_PIVOT * V.c);
export function betaDuCurseur(p) {
  if (p <= 700) return betaDeKmh(KMH_MIN * (kmhPivot() / KMH_MIN) ** (p / 700));
  return BETA_PIVOT + ((p - 700) / 300) * (BETA_MAX - BETA_PIVOT);
}
export function curseurDeBeta(beta) {
  if (beta <= BETA_PIVOT) return Math.max(0, (700 * Math.log(versKmh(beta * V.c) / KMH_MIN)) / Math.log(kmhPivot() / KMH_MIN));
  return Math.min(1000, 700 + (300 * (beta - BETA_PIVOT)) / (BETA_MAX - BETA_PIVOT));
}

// ---------- Écrire les nombres pour un enfant ----------
const ESPACE = ' ';
/** Garde 2 chiffres « qui comptent » : 0,000 000 72 ; 13 000 ; 4,4 */
export function deuxChiffres(x) {
  if (x === 0) return '0';
  const e = Math.floor(Math.log10(Math.abs(x)));
  const d = Math.max(0, 1 - e);
  const arrondi = Number((Math.round(x / 10 ** (e - 1)) * 10 ** (e - 1)).toFixed(d));
  let [ent, dec = ''] = arrondi.toFixed(d).split('.');
  ent = ent.replace(/\B(?=(\d{3})+(?!\d))/g, ESPACE);
  dec = dec.replace(/(\d{3})(?=\d)/g, `$1${ESPACE}`);
  return /[1-9]/.test(dec) ? `${ent},${dec}` : ent; // « 5,0 » s'écrit « 5 »
}
/** Un pourcentage, même minuscule : « 0,000 000 000 000 72 % », « 13 % », « 99,99 % » */
export function pourcentLisible(p) {
  if (p >= 99.5) return `${(Math.floor(p * 100) / 100).toFixed(2).replace('.', ',')} %`; // jamais « 100 % » par arrondi
  if (p >= 10) return `${Math.round(p)} %`;
  return `${deuxChiffres(p)} %`;
}
/** Une durée lisible : « 7,2 millionièmes de seconde », « 0,63 milliardième de seconde », « 3 h 20 min » */
export function dureeLisible(s) {
  const pl = (x, mot) => `${deuxChiffres(x)} ${mot}${x >= 2 ? 's' : ''} de seconde`;
  if (s < 1e-6) return pl(s * 1e9, 'milliardième');
  if (s < 1e-3) return pl(s * 1e6, 'millionième');
  if (s < 0.1) return pl(s * 1e3, 'millième');
  if (s < 60) return `${deuxChiffres(s)} seconde${s >= 2 ? 's' : ''}`;
  if (s < 3600) return `${Math.round(s / 60)} minutes`;
  if (s >= 2 * JOUR) return `${Math.round(s / JOUR)} jours`;
  const min = Math.round(s / 60), h = Math.floor(min / 60), m = min - 60 * h;
  return m ? `${h} h ${m} min` : `${h} heure${h > 1 ? 's' : ''}`;
}
/** Un nombre d'années lisible : « 4,4 millions d'années », « 93 ans », « 5 jours » */
export function anneesLisibles(a) {
  if (a >= 1e9) return `${deuxChiffres(a / 1e9)} milliards d'années`;
  if (a >= 1e6) return `${deuxChiffres(a / 1e6)} millions d'années`;
  if (a >= 2) return `${deuxChiffres(a)} ans`;
  return dureeLisible(a * AN);
}
/** Une vitesse lisible : « 130 km/h », « 1,1 milliard de km/h » */
export function vitesseLisible(k) {
  if (k >= 1e9) return `${deuxChiffres(k / 1e9)} milliard${k >= 2e9 ? 's' : ''} de km/h`;
  if (k >= 1e6) return `${deuxChiffres(k / 1e6)} millions de km/h`;
  return `${deuxChiffres(k)} km/h`;
}

// ---------- Le jeu « quel modèle pour quelle tâche ? » ----------
// familles de modèles (du plus simple au plus compliqué)
export const FAMILLES = {
  terre: [{ id: 'plate', t: '🟫 Terre plate' }, { id: 'boule', t: '🌍 Terre en boule' }, { id: 'aplatie', t: '🥚 Terre un peu aplatie' }],
  mouvement: [{ id: 'newton', t: '🍎 Newton' }, { id: 'relativite', t: '⏱️ Relativité' }],
  atome: [{ id: 'dalton', t: '⚪ Dalton (petite boule)' }, { id: 'bohr', t: '🪜 Bohr (les barreaux)' }, { id: 'nuage', t: '☁️ Le nuage' }],
};
// bon : le modèle le plus simple qui suffit ; pourquoi : l'explication donnée après le choix
export const TACHES = [
  { id: 'jardin', f: 'terre', t: 'Dessiner le plan de ton jardin', bon: 'plate', pourquoi: 'Sur 20 m, le sol ne « descend » que de quelques centièmes de millimètre à cause de la boule : la Terre plate suffit.' },
  { id: 'horizon', f: 'terre', t: 'Savoir jusqu\'où on voit la mer depuis la plage', bon: 'boule', pourquoi: 'Avec une Terre plate, on verrait jusqu\'au bout du monde. C\'est la boule qui cache la mer au loin.' },
  { id: 'gps', f: 'terre', t: 'Donner l\'altitude d\'un randonneur avec un GPS', bon: 'aplatie', pourquoi: 'La boule se trompe jusqu\'à 14 km sur la hauteur du sol : le GPS utilise la Terre aplatie.' },
  { id: 'velo', f: 'mouvement', t: 'Comprendre pourquoi un vélo chargé freine moins vite', bon: 'newton', pourquoi: 'Plus c\'est lourd, plus il faut de force pour changer la vitesse : c\'est Newton, et c\'est tout.' },
  { id: 'voiture', f: 'mouvement', t: 'Réparer les freins d\'une voiture', bon: 'newton', pourquoi: 'À 130 km/h, il faudrait rouler 4 millions d\'années pour que la relativité fasse une seconde de différence. Newton suffit, et il donne une image simple.' },
  { id: 'ballon', f: 'mouvement', t: 'Calculer où va retomber un ballon', bon: 'newton', pourquoi: 'Un ballon va bien trop lentement pour que la relativité change quoi que ce soit.' },
  { id: 'horloges', f: 'mouvement', t: 'Régler les horloges des satellites GPS', bon: 'relativite', pourquoi: 'Sans la relativité, les horloges se décalent de 38 millionièmes de seconde par jour, et le GPS se tromperait de 11 km par jour !' },
  { id: 'protons', f: 'mouvement', t: 'Faire tourner des protons presque à la vitesse de la lumière', bon: 'relativite', pourquoi: 'Si près de la vitesse de la lumière, Newton se trompe complètement.' },
  { id: 'eau', f: 'atome', t: 'Compter les atomes dans une molécule d\'eau', bon: 'dalton', pourquoi: 'Pour compter, des petites boules suffisent : 2 d\'hydrogène et 1 d\'oxygène.' },
  { id: 'feu', f: 'atome', t: 'Expliquer pourquoi chaque feu d\'artifice a sa couleur', bon: 'bohr', pourquoi: 'Les électrons sautent d\'un barreau à l\'autre et envoient une couleur qui dépend du métal : les barreaux de Bohr suffisent pour comprendre.' },
  { id: 'chimie', f: 'atome', t: 'Calculer très précisément la lumière de l\'hélium', bon: 'nuage', pourquoi: 'Bohr ne marche pas pour l\'hélium : il faut le nuage.' },
];
const RANG = (f, id) => FAMILLES[f].findIndex((m) => m.id === id);
/** Juge un choix : 'bon' (le plus simple qui suffit), 'tropComplique' (marche, mais plus compliqué que nécessaire), 'insuffisant' */
export function juger(tache, choix) {
  const d = RANG(tache.f, choix) - RANG(tache.f, tache.bon);
  return d === 0 ? 'bon' : d > 0 ? 'tropComplique' : 'insuffisant';
}
/** Le score du tri : 2 points le bon, 1 point trop compliqué, 0 insuffisant */
export const POINTS = { bon: 2, tropComplique: 1, insuffisant: 0 };
