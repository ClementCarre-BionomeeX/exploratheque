// SPDX-License-Identifier: LGPL-3.0-or-later
// Les spécifications Gherkin de L'Exploratheque (specs/**/*.feature), lancées comme des tests.
// Usage : cd tests && npx cucumber-js                          (tout)
//         npx cucumber-js --tags "not @navigateur"             (sans navigateur : quelques secondes)
//         SPECS='../specs/vivant/**/*.feature' npx cucumber-js  (un seul dossier ou fichier)
//         RAPPORT=specs-rapport-vivant.json                    (où écrire le rapport JSON)
export default {
  paths: [process.env.SPECS || '../specs/**/*.feature'],
  import: ['specs-etapes/**/*.mjs'],
  format: ['progress', 'summary', `json:${process.env.RAPPORT || 'specs-rapport.json'}`],
};
