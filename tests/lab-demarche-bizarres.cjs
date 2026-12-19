// SPDX-License-Identifier: LGPL-3.0-or-later
// « Hypothèse d'abord » dans les livres « bizarres » du rayon Labyrinthes et le secret des labyrinthes parfaits
// (règle de Clément du 19/12) : réponse cachée avant le verrou, verrou unique, comparaison présente,
// simulations et lecteurs seulement après le pari. Trois tailles, aucune erreur console.
// usage : node tests/lab-demarche-bizarres.cjs http://127.0.0.1:8872 [largeur hauteur | - -] [dossier-captures]
const { lancer, ouvrir, hypothese } = require('./lab-demarche-outils.cjs');

const cacheBouton = (action) => [`.texte button[data-action="${action}"]`];

lancer('lab-demarche-bizarres', async (p, base, e, capture) => {
  const L = 'labyrinthes/';
  // --- Le secret ---
  await ouvrir(p, base, L + 'secret', 2);
  await hypothese(p, e, 'un-mur-remis', { choix: 'rien', raison: 1, cache: cacheBouton('coupe'), comparaison: /coupée/ });
  if (!/familles/.test(await p.textContent('.vue-demo .etabli-info'))) e.push('secret p2 : le labyrinthe coupé n\'est pas montré');
  await ouvrir(p, base, L + 'secret', 3);
  await hypothese(p, e, 'un-mur-casse', { choix: 'toujours', raison: 0, cache: cacheBouton('boucle'), comparaison: /bien ce qui se passe/ });
  await ouvrir(p, base, L + 'secret', 4);
  await hypothese(p, e, 'fusions', { nombre: 6, raison: 2, cache: cacheBouton('casser'), comparaison: /11 murs/ });
  await ouvrir(p, base, L + 'secret', 5);
  await hypothese(p, e, 'debout', { nombre: 6, raison: 0, filmBloque: true, comparaison: /Pile/ });
  await capture('secret-film');
  // --- L'automate ---
  await ouvrir(p, base, L + 'automate', 2);
  await hypothese(p, e, 'cellules', { nombre: 8, raison: 0, cache: cacheBouton('deux'), comparaison: /9 cellules/ });
  await ouvrir(p, base, L + 'automate', 3);
  await hypothese(p, e, 'case', { choix: 'mur', raison: 1, comparaison: /écroule/ });
  await ouvrir(p, base, L + 'automate', 4);
  if (await p.$('.lecteur')) e.push('automate p4 : le lecteur est là avant le pari');
  await hypothese(p, e, 'verdict', { choix: 'parfait', raison: 1, comparaison: /boucle ET des cases coupées/i });
  if (!(await p.$('.lecteur'))) e.push('automate p4 : pas de lecteur après le pari');
  await capture('automate-verdict');
  await ouvrir(p, base, L + 'automate', 6);
  await p.click('.etabli button:has-text("Mesurer")');
  if (!/parie/.test(await p.textContent('.bulle'))) e.push('automate p6 : « Mesurer » ne demande pas de parier d\'abord');
  await hypothese(p, e, 'mesure', { choix: 'parfait' });
  if (!/morceaux|Tout est relié/.test(await p.textContent('.bulle'))) e.push('automate p6 : la mesure n\'est pas faite au verrou');
  await p.click('[data-hypothese-id="mesure"] .hyp-refaire');
  if (!(await p.$('[data-hypothese-id="mesure"] .hyp-carte:not([disabled])'))) e.push('automate p6 : pas de nouveau pari');
  await ouvrir(p, base, L + 'automate', 11);
  await hypothese(p, e, 'vingt', { nombre: 10, raison: 0, cache: cacheBouton('stats'), comparaison: /0 parfait/ });
  // --- Le fractal ---
  await ouvrir(p, base, L + 'fractal', 3);
  if (await p.$('.vue-demo .etabli-barre button')) e.push('fractal p3 : les niveaux sont choisissables avant le pari');
  await hypothese(p, e, 'niveau4', { nombre: 128, raison: 2, comparaison: /256 cases/ });
  if (!(await p.$('.vue-demo .etabli-barre button'))) e.push('fractal p3 : pas de choix des niveaux après le pari');
  await ouvrir(p, base, L + 'fractal', 4);
  await hypothese(p, e, 'passages', { nombre: 72, raison: 2, filmBloque: true, comparaison: /80 passages/ });
  await ouvrir(p, base, L + 'fractal', 7);
  await hypothese(p, e, 'deux-portes', { choix: 'boucle', raison: 0, cache: cacheBouton('deux'), comparaison: /bien ce qui se passe/ });
  await hypothese(p, e, 'porte-oubliee', { choix: 'deux', raison: 1, cache: cacheBouton('oubli'), comparaison: /moitié/ });
  await capture('fractal-variantes');
  // --- Le tressé ---
  await ouvrir(p, base, L + 'tresse', 1);
  await hypothese(p, e, 'culs', { nombre: 9, raison: 1, cache: cacheBouton('voir'), comparaison: /4 culs-de-sac/ });
  await ouvrir(p, base, L + 'tresse', 2);
  await hypothese(p, e, 'murs-ouverts', { nombre: 2, raison: 1, cache: cacheBouton('tresser'), comparaison: /4 murs/ });
  await ouvrir(p, base, L + 'tresse', 3);
  await hypothese(p, e, 'tresse-parfait', { choix: 'parfait', raison: 1, comparaison: /boucle/ });
  await ouvrir(p, base, L + 'tresse', 4);
  await hypothese(p, e, 'passages', { nombre: 35, raison: 1, filmBloque: true, comparaison: /40 passages/ });
  await ouvrir(p, base, L + 'tresse', 7);
  await hypothese(p, e, 'main-droite', { choix: 'trouve', raison: 1, cache: cacheBouton('tresse'), comparaison: /revient au départ/ });
  // --- Le labyrinthe à un seul chemin ---
  await ouvrir(p, base, L + 'unicursal', 4);
  await hypothese(p, e, 'passages', { nombre: 36, raison: 2, filmBloque: true, comparaison: /35 passages/ });
  await ouvrir(p, base, L + 'unicursal', 7);
  await hypothese(p, e, 'modele-tresse', { choix: 'une', raison: 1, cache: cacheBouton('tresse'), comparaison: /Plusieurs/ });
  // --- La courbe de Hilbert ---
  await ouvrir(p, base, L + 'hilbert', 3);
  await hypothese(p, e, 'pas-tourne', { choix: 'oui', raison: 1, cache: cacheBouton('pasTourne'), comparaison: /trop loin/ });
  await ouvrir(p, base, L + 'hilbert', 4);
  await hypothese(p, e, 'portes', { nombre: 4, raison: 0, filmBloque: true, comparaison: /3 fois/ });
  await ouvrir(p, base, L + 'hilbert', 7);
  await hypothese(p, e, 'six', { choix: 'non', raison: 1, cache: cacheBouton('serpent'), comparaison: /autre forme/ });
  await capture('hilbert-six');
});
