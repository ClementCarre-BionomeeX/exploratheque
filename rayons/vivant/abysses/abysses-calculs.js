// SPDX-License-Identifier: LGPL-3.0-or-later
// Les calculs de la planche « Les abysses », sans rien dessiner (utilisables aussi par les tests sous Node).
// Tous les nombres viennent de donnees.js (fabriqué par donnees/construire.py à partir de sources citées).
import { FAITS, ABSORPTION, BANDES, EBULLITION, ESPECES } from './donnees.js';

/** Valeur d'un fait sourcé */
export const F = (id) => {
  if (!(id in FAITS)) throw new Error(`fait inconnu : ${id}`);
  return FAITS[id].v;
};

// ---------- Les zones ----------
export const ZONES = [
  { id: 'epi', nom: 'épipélagique', surnom: 'la zone du soleil', min: 0, max: F('zone_epi_max'), couleur: '#3f8fc4' },
  { id: 'meso', nom: 'mésopélagique', surnom: 'la zone du crépuscule', min: F('zone_epi_max'), max: F('zone_meso_max'), couleur: '#1f5a8a' },
  { id: 'bathy', nom: 'bathypélagique', surnom: 'la zone de minuit', min: F('zone_meso_max'), max: F('zone_bathy_max'), couleur: '#0f2c4a' },
  { id: 'abysso', nom: 'abyssopélagique', surnom: 'les abysses', min: F('zone_bathy_max'), max: F('zone_hadal_min'), couleur: '#081a2e' },
  { id: 'hadal', nom: 'hadopélagique', surnom: 'les fosses', min: F('zone_hadal_min'), max: F('challenger_profondeur'), couleur: '#030b16' },
];
export function zoneA(z) { return ZONES.find((zz) => z < zz.max) || ZONES[ZONES.length - 1]; }

// ---------- La pression ----------
/** Pression en atmosphères : 1 (l'air) + 1 par tranche de 10 m d'eau (règle simple des sources) */
export function pressionAtm(z) { return 1 + z / F('pression_10m'); }
/** Combien de kilos « pèsent » sur 1 cm² (1 atm ≈ 1,033 kg sur chaque cm²) */
export function kgParCm2(z) { return pressionAtm(z) * F('atm_kgf_cm2'); }

// ---------- La température (par zone : les sources donnent des fourchettes, pas une courbe) ----------
export function temperatureTexte(z) {
  if (z < F('zone_epi_max')) return `plus de ${F('temp_surface_tropiques')} °C dans les mers chaudes (mais bien moins près des pôles)`;
  if (z < F('zone_meso_max')) return `elle baisse : de plus de ${F('temp_surface_tropiques')} °C vers ${F('temp_1000m_min')} à ${F('temp_1000m_max')} °C à ${nb(F('zone_meso_max'))} m`;
  if (z < F('zone_bathy_max')) return `environ ${F('temp_bathy')} °C, presque sans changer`;
  if (z < F('challenger_temperature_profondeur') - 500) return `environ ${F('temp_abysses_min')} à ${F('temp_abysses_max')} °C`;
  return `${String(F('challenger_temperature')).replace('.', ',')} °C mesurés tout au fond de Challenger`;
}

// ---------- La lumière (absorption de l'eau pure, Pope & Fry 1997) ----------
export const COULEURS = BANDES.map((b) => ({ ...b, ecran: { violet: '#8b3dff', bleu: '#2a5bff', cyan: '#18c6e0', vert: '#2fcf3a', jaune: '#ffe020', orange: '#ff8a10', rouge: '#ff2a1a' }[b.nom] }));
export const couleur = (nom) => COULEURS.find((c) => c.nom === nom);
/** Coefficients d'absorption (par mètre) des longueurs d'onde mesurées dans une bande de couleur */
export function coefficients(nom) {
  const b = couleur(nom);
  return ABSORPTION.filter(([nm]) => nm >= b.min && nm < b.max).map(([, a]) => a);
}
/** Part (0 à 1) de la lumière d'une couleur qui reste après z mètres d'eau pure */
export function lumiere(nom, z) {
  const k = coefficients(nom);
  return k.reduce((s, a) => s + Math.exp(-a * z), 0) / k.length;
}
/** Part de toute la lumière visible (380-700 nm, chaque longueur d'onde comptée pareil) */
export function lumiereTotale(z) {
  return ABSORPTION.reduce((s, [, a]) => s + Math.exp(-a * z), 0) / ABSORPTION.length;
}
/** Profondeur (m) où il ne reste plus qu'une part p (ex. 0,01 = 1 %) d'une couleur (ou de tout si nom = null) */
export function profondeurOuReste(nom, p) {
  const f = nom ? (z) => lumiere(nom, z) : lumiereTotale;
  let a = 0, b = 20000;
  for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (f(m) > p) a = m; else b = m; }
  return (a + b) / 2;
}

// ---------- La neige marine ----------
/** Grammes qui arrivent à la profondeur z quand 100 g sont fabriqués en surface.
 *  - 10 % quittent la couche de surface (vers 100 m) ;
 *  - ensuite courbe de Martin : F(z) = F(100) × (z / 100)^(−b), b = 0,86. */
export function neige(z, depart = 100, exportPct = F('neige_sortie_surface')) {
  const ref = F('martin_reference');
  const a100 = depart * exportPct / 100;
  if (z <= 0) return depart;
  if (z < ref) return depart - (depart - a100) * (z / ref); // dans la couche de surface : on ne sait pas la forme exacte, on trace droit
  return a100 * Math.pow(z / ref, -F('martin_b'));
}

/** Profondeur où « meurt » un flocon tiré au hasard (u entre 0 et 1) : la part qui survit jusqu'à z vaut neige(z)/100 */
export function profondeurFlocon(u, exportPct = F('neige_sortie_surface')) {
  const e = exportPct / 100, ref = F('martin_reference');
  if (u > e) return ref * (1 - u) / (1 - e);
  return ref * Math.pow(u / e, -1 / F('martin_b'));
}

// ---------- L'eau qui bout ----------
/** Température (°C) à laquelle l'eau pure bout sous la pression p (bar) ; null au-delà du point critique */
export function ebullition(pBar) {
  if (pBar > EBULLITION[EBULLITION.length - 1][1]) return null;
  for (let i = 1; i < EBULLITION.length; i++) {
    const [t0, p0] = EBULLITION[i - 1], [t1, p1] = EBULLITION[i];
    if (pBar <= p1) return t0 + (t1 - t0) * (Math.log(pBar) - Math.log(p0)) / (Math.log(p1) - Math.log(p0));
  }
  return null;
}
export const PRESSION_CRITIQUE_BAR = EBULLITION[EBULLITION.length - 1][1];
export const TEMPERATURE_CRITIQUE = EBULLITION[EBULLITION.length - 1][0];
/** pression en bar à la profondeur z (1 atm = 1,01325 bar) */
export function pressionBar(z) { return pressionAtm(z) * 1.01325; }

// ---------- Espèces ----------
export const espece = (id) => ESPECES.find((e) => e.id === id);
export const lienFiche = (id) => `livre.html?l=vivant/espece&id=${id}&cle=vivant/espece-${id}`;

// ---------- Écriture des nombres ----------
export function nb(x, dec = 0) { return Number(x).toLocaleString('fr-FR', { maximumFractionDigits: dec }); }
