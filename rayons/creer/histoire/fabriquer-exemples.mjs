// SPDX-License-Identifier: LGPL-3.0-or-later
// Écrit les BD d'exemple (exemples/<id>.json) à partir de exemples-source.js, et vérifie chacune avec format.js.
// usage : node rayons/creer/histoire/fabriquer-exemples.mjs
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { tousLesExemples, construireBD } from './exemples-source.js';
import { validerDocument } from '../bd/format.js';

const ICI = path.dirname(fileURLToPath(import.meta.url));
let pb = 0;
for (const { id, def } of tousLesExemples()) {
  const doc = construireBD(def);
  const erreurs = validerDocument(doc);
  if (erreurs.length) { pb++; console.error(id, erreurs); }
  writeFileSync(path.join(ICI, 'exemples', `${id}.json`), `${JSON.stringify(doc, null, 1)}\n`);
  console.log(`exemples/${id}.json`);
}
process.exit(pb ? 1 : 0);
