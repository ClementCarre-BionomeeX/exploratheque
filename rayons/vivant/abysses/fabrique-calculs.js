// SPDX-License-Identifier: LGPL-3.0-or-later
// Le juge de « Fabrique ton animal des abysses » : il applique les règles de donnees/regles-fabrique.json.
import { REGLES, ESPECES } from './donnees.js';
import { ZONES } from './abysses-calculs.js';

export const TRAITS = REGLES.traits;
export const SEUILS = REGLES.seuils;

export function verdict(points) {
  if (points >= SEUILS.parfait) return { id: 'parfait', texte: '😀 parfait' };
  if (points >= SEUILS.ok) return { id: 'ok', texte: '🙂 ça va' };
  if (points >= SEUILS.dur) return { id: 'dur', texte: '😟 difficile' };
  return { id: 'mort', texte: '💀 ne survit pas' };
}

/** Évalue un animal {couleur, yeux, …} (un trait absent ne compte pas) : pour chaque étage, points, verdict et raisons */
export function evaluer(animal) {
  return ZONES.map((z) => {
    const raisons = [];
    let points = 0;
    for (const r of REGLES.regles) {
      if (animal[r.trait] !== r.valeur) continue;
      const p = r.points[z.id];
      points += p;
      raisons.push({ regle: r.id, trait: r.trait, points: p, texte: r.pourquoi[z.id], faits: r.faits });
    }
    return { zone: z, points, verdict: verdict(points), raisons };
  });
}

/** Les étages où l'animal s'en sort le mieux (tous ceux qui ont le meilleur score) */
export function meilleursEtages(animal) {
  const ev = evaluer(animal);
  const max = Math.max(...ev.map((e) => e.points));
  return ev.filter((e) => e.points === max).map((e) => e.zone);
}

/** Les vrais animaux les plus ressemblants : part des traits connus qui sont identiques */
export function ressemblants(animal, n = 3) {
  return REGLES.animauxReels.map((a) => {
    const connus = Object.keys(a.traits);
    const pareils = connus.filter((t) => animal[t] === a.traits[t]);
    return { ...a, espece: ESPECES.find((e) => e.id === a.id), pareils, score: pareils.length / connus.length };
  }).sort((x, y) => y.score - x.score || y.pareils.length - x.pareils.length).slice(0, n);
}

/** L'étage chevauche-t-il la profondeur réelle d'une espèce ? */
export const chevauche = (zone, p) => p && p.min < zone.max && p.max >= zone.min;

/** Tous les animaux qu'on peut fabriquer (chaque combinaison de traits) */
export function tousLesAnimaux() {
  const res = [];
  const rec = (i, acc) => {
    if (i === TRAITS.length) { res.push({ ...acc }); return; }
    for (const o of TRAITS[i].options) rec(i + 1, { ...acc, [TRAITS[i].id]: o.v });
  };
  rec(0, {});
  return res;
}
/** Points d'un animal dans un étage (id : 'epi', 'meso', 'bathy'…) */
export const pointsA = (animal, zone) => evaluer(animal).find((e) => e.zone.id === zone).points;
/** Combien d'animaux fabricables sont « parfaits » dans tous ces étages à la fois */
export const nbParfaits = (...zones) => tousLesAnimaux().filter((a) => zones.every((z) => pointsA(a, z) >= SEUILS.parfait)).length;
