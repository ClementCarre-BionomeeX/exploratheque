// SPDX-License-Identifier: LGPL-3.0-or-later
// Fabrique les programmes des méthodes (<id>.json) et la liste index.js depuis sources.js.
// usage : node rayons/labyrinthes/blocs/programmes/fabriquer.mjs
// Vérifie au passage que chaque programme fait un labyrinthe parfait (plusieurs hasards, plusieurs tailles).
import { writeFileSync } from 'node:fs';
import { SOURCES } from './sources.js';
import { programme } from '../ecrire.js';
import { lancer } from '../interprete.js';
import { analyser } from '../../boite/modele.js';

const ici = new URL('./', import.meta.url);
let erreurs = 0;
for (const s of SOURCES) {
  const blocs = programme(s.instructions());
  const json = { id: s.id, titre: s.titre, colonnes: s.colonnes, lignes: s.lignes, explication: s.explication, blocs };
  writeFileSync(new URL(`${s.id}.json`, ici), `${JSON.stringify(json, null, 1)}\n`);
  const tailles = [[s.colonnes, s.lignes], [3, 3], [7, 4], [2, 6], [8, 8]];
  for (const [c, l] of tailles) {
    for (let g = 1; g <= 6; g++) {
      const r = lancer(blocs, c, l, g * 7919 + c * 31 + l);
      const a = analyser(r.plateau.lab);
      if (r.fin !== 'fini' || !a.parfait) { erreurs++; console.log(`✘ ${s.id} ${c}×${l} graine ${g} : ${r.fin}, relié ${a.relie}, boucles ${a.nbBoucles}`); }
    }
  }
  console.log(`${s.id} : ${JSON.stringify(json).length} octets`);
}
const index = `// Fabriqué par fabriquer.mjs (ne pas modifier à la main) : les programmes officiels qui existent.
// Sert au bouton « Voir en blocs » des livres méthode (boite/livre-methode.js) et à l'atelier à blocs.
export const PROGRAMMES = ${JSON.stringify(SOURCES.map((s) => ({ id: s.id, titre: s.titre })), null, 2)};

export function programmeExiste(id) { return PROGRAMMES.some((p) => p.id === id); }

/** Lit un programme officiel : { id, titre, colonnes, lignes, explication, blocs } */
export async function lireProgramme(id) {
  if (!programmeExiste(id)) return null;
  const r = await fetch(new URL(\`./\${id}.json\`, import.meta.url));
  return r.json();
}
`;
writeFileSync(new URL('index.js', ici), index);
console.log(erreurs ? `${erreurs} échec(s)` : 'tous les programmes font des labyrinthes parfaits');
process.exit(erreurs ? 1 : 0);
