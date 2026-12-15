// SPDX-License-Identifier: LGPL-3.0-or-later
// Les spécifications Gherkin de L'Exploratheque (specs/**/*.feature), lancées comme des tests.
// Usage : cd tests && npx cucumber-js            (tout)
//         npx cucumber-js --tags "not @navigateur"  (sans navigateur : quelques secondes)
//         npx cucumber-js ../specs/cpu/04-processeur.feature
export default {
  paths: ['../specs/**/*.feature'],
  import: ['specs-etapes/**/*.mjs'],
  format: ['progress', 'summary', 'json:specs-rapport.json'],
};
