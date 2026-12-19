// SPDX-License-Identifier: LGPL-3.0-or-later
// « Hypothèse d'abord » dans les livres-méthodes du rayon Labyrinthes, partie « méthodes » (règle de Clément du 19/12) :
// serpentin, promenade au hasard, fil d'Ariane, chasse et tue, tache, familles, promeneur, ligne par ligne, division.
//  - le film « Regarde, pas à pas » attend l'hypothèse (boutons éteints), puis se débloque ;
//  - les variantes « Et si… ? » sont pariées avant le « Montre-moi » (caché jusqu'au verrou) ;
//  - réponse écrite cachée avant, verrou unique, comparaison présente et sans jugement.
// Trois tailles, aucune erreur console.
// usage : node tests/lab-demarche-methodes.cjs http://127.0.0.1:8872 [largeur hauteur | - -] [dossier-captures]
const { lancer, ouvrir, hypothese } = require('./lab-demarche-outils.cjs');

const L = (id) => `labyrinthes/${id}`;
const film = (id, o) => ({ id, filmBloque: true, ...o });
const SCENARIOS = [
  // [livre, page, [hypothèses dans l'ordre]]
  ['sidewinder', 3, [film('pieces', { nombre: 20, raison: 0, comparaison: /12 lancers/ })]],
  ['sidewinder', 6, [
    { id: 'deux-portes', choix: 'coupe', raison: 0, cache: ['.texte button[data-action="deuxPortes"]'], comparaison: /boucle/ },
    { id: 'zero-porte', choix: 'coupe', raison: 1, cache: ['.texte button[data-action="zeroPorte"]'], comparaison: /bien ce qui se passe/ },
  ]],
  ['aldous-broder', 3, [film('pas', { nombre: 15, raison: 0, comparaison: /fois plus grand/, cache: ['.vue-film .film-compte'] })]],
  ['aldous-broder', 5, [{ id: 'tout-casser', choix: 'parfait', raison: 2, cache: ['.texte button[data-action="toutCasser"]'], comparaison: /boucle/ }]],
  ['backtracker', 3, [film('reculs', { nombre: 5, raison: 0, comparaison: /16 reculs/ })]],
  ['backtracker', 6, [{ id: 'saut', choix: 'boucle', raison: 1, cache: ['.texte button[data-action="saut"]'], comparaison: /coupées/ }]],
  ['chasse-et-tue', 2, [{ id: 'chasse', choix: 'C6', raison: 1, cache: ['.texte button[data-action="proie"]'], comparaison: /F1/ }]],
  ['chasse-et-tue', 3, [film('reculs', { nombre: 10, raison: 0, comparaison: /0 recul\b/ })]],
  ['prim', 3, [film('poussees', { nombre: 16, raison: 0, comparaison: /15 poussées/, cache: ['.vue-film .compteur'] })]],
  ['prim', 5, [{ id: 'deux-portes', choix: 'deux', raison: 0, cache: ['.texte button[data-action="toutes"]'], comparaison: /moitié/ }]],
  ['kruskal', 3, [film('tirages', { choix: 'moins', raison: 1, comparaison: /Dans ce film/ })]],
  ['kruskal', 5, [{ id: 'meme-couleur', choix: 'boucle', raison: 0, cache: ['.texte button[data-action="boucle"]'], comparaison: /bien ce qui se passe/ }]],
  ['kruskal', 7, [{ id: 'naif', nombre: 23, raison: 0, cache: ['.texte button[data-action="naif"]', '.texte button[data-action="filtre"]', '.texte button[data-action="compter"]'], comparaison: /tirages/ }]],
  ['wilson', 3, [film('pas', { nombre: 1000, raison: 0, comparaison: /pas/, cache: ['.vue-film .film-compte'] })]],
  ['wilson', 5, [{ id: 'sans-effacer', choix: 'coupe', raison: 1, cache: ['.texte button[data-action="sansEffacer"]'], comparaison: /boucle/ }]],
  ['eller', 3, [film('gardes', { nombre: 12, raison: 0, comparaison: /9 murs/ })]],
  ['eller', 6, [{ id: 'oubli', choix: 'coupe', raison: 0, cache: ['.texte button[data-action="oubli"]'], comparaison: /bien ce qui se passe/ }]],
  ['division', 3, [film('portes', { choix: 'plus', raison: 1, comparaison: /Autant/ })]],
  ['division', 5, [
    { id: 'sans-porte', choix: 'coupe', raison: 1, cache: ['.texte button[data-action="sansPorte"]'], comparaison: /bien ce qui se passe/ },
    { id: 'deux-portes', choix: 'parfait', cache: ['.texte button[data-action="deuxPortes"]'], comparaison: /boucle/ },
  ]],
  ['division', 6, [{ id: 'arret', nombre: 60, raison: 1, cache: ['.texte button[data-action="compteur"]'], comparaison: /35 passages/ }]],
];

lancer('lab-demarche-methodes', async (p, base, e, capture) => {
  for (const [livre, page, hyps] of SCENARIOS) {
    await ouvrir(p, base, L(livre), page);
    for (const h of hyps) {
      const { id, ...o } = h;
      await hypothese(p, e, id, o);
    }
    if (hyps[0].filmBloque) {
      // après le verrou, le film se pilote
      const suiv = p.locator('.vue-film:not(.cache) button:has-text("Étape ▶")');
      await p.click('.vue-film:not(.cache) button:has-text("⏮")').catch(() => {});
      if (!(await suiv.isEnabled())) e.push(`${livre} : « Étape ▶ » reste éteint après le verrou`);
    }
    await capture(`${livre}-p${page}`);
    // en revenant sur la page : remontré verrouillé, pas redemandé
    await p.evaluate((n) => { window.livre.allerA(n === 1 ? 1 : n - 2); window.livre.allerA(n - 1); }, page);
    await p.waitForTimeout(700);
    for (const h of hyps) if (!(await p.$(`[data-hypothese-id="${h.id}"] .hyp-comparaison`))) e.push(`${livre} p${page} : en revenant, « ${h.id} » n'est pas remontrée`);
    if (hyps[0].filmBloque && await p.$('.vue-film:not(.cache) .etabli.film-bloque')) e.push(`${livre} : en revenant, le film est bloqué`);
  }
});
