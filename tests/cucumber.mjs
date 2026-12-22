// SPDX-License-Identifier: LGPL-3.0-or-later
// Les spécifications Gherkin de L'Exploratheque (specs/**/*.feature), lancées comme des tests.
// Usage : cd tests && npx cucumber-js                          (tout)
//         npx cucumber-js --tags "not @navigateur"             (sans navigateur : quelques secondes)
//         SPECS='../specs/vivant/**/*.feature' npx cucumber-js  (un seul dossier ou fichier)
//         RAPPORT=specs-rapport-vivant.json                    (où écrire le rapport JSON)
//         TAGS='@telephone'                                    (une expression d'étiquettes ; par défaut : tout sauf @a-faire et @complet)
// Par défaut, les scénarios @a-faire (un comportement VOULU, pas encore écrit : specs/telephone/) ne tournent pas,
// ni @complet (les 192 livres mesurés aux quatre écrans de téléphone : une demi-heure).
// Une option --tags sur la ligne de commande s'ajoute à ce filtre (ET) ; pour voir les @a-faire : TAGS='@a-faire'.
export default {
  paths: [process.env.SPECS || '../specs/**/*.feature'],
  tags: process.env.TAGS || 'not @a-faire and not @complet',
  import: ['specs-etapes/**/*.mjs'],
  format: ['progress', 'summary', `json:${process.env.RAPPORT || 'specs-rapport.json'}`],
};
