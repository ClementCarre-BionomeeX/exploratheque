// SPDX-License-Identifier: LGPL-3.0-or-later
// Fabriqué par fabriquer.mjs (ne pas modifier à la main) : les programmes officiels qui existent.
// Sert au bouton « Voir en blocs » des livres méthode (boite/livre-methode.js) et à l'atelier à blocs.
export const PROGRAMMES = [
  {
    "id": "arbre-binaire",
    "titre": "L'arbre binaire"
  },
  {
    "id": "arbre-binaire-ensemble",
    "titre": "L'arbre binaire, tout d'un coup"
  },
  {
    "id": "sidewinder",
    "titre": "Le serpentin"
  },
  {
    "id": "aldous-broder",
    "titre": "La promenade au hasard"
  },
  {
    "id": "backtracker",
    "titre": "Le fil d'Ariane"
  },
  {
    "id": "chasse-et-tue",
    "titre": "Chasse et tue"
  },
  {
    "id": "prim",
    "titre": "La tache qui pousse"
  },
  {
    "id": "kruskal",
    "titre": "Les familles qui fusionnent"
  },
  {
    "id": "kruskal-filtre",
    "titre": "Les familles qui fusionnent, plus vite"
  },
  {
    "id": "kruskal-exact",
    "titre": "Les familles qui fusionnent, exactement"
  },
  {
    "id": "wilson",
    "titre": "Le promeneur qui efface ses boucles"
  },
  {
    "id": "eller",
    "titre": "Ligne par ligne"
  },
  {
    "id": "division",
    "titre": "La division"
  }
];

export function programmeExiste(id) { return PROGRAMMES.some((p) => p.id === id); }

/** Lit un programme officiel : { id, titre, colonnes, lignes, explication, blocs } */
export async function lireProgramme(id) {
  if (!programmeExiste(id)) return null;
  const r = await fetch(new URL(`./${id}.json`, import.meta.url));
  return r.json();
}
