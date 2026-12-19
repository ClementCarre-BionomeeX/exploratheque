// SPDX-License-Identifier: LGPL-3.0-or-later
// « Hypothèse d'abord » dans l'arbre binaire, l'atelier à blocs et l'atelier libre (règle de Clément du 19/12) :
// film bloqué jusqu'au verrou, variantes pariées avant le « Montre-moi », réponse cachée avant, verrou unique,
// comparaison présente. Trois tailles, aucune erreur console.
// usage : node tests/lab-demarche.cjs http://127.0.0.1:8872 [largeur hauteur | - -] [dossier-captures]
const { lancer, ouvrir, hypothese } = require('./lab-demarche-outils.cjs');

lancer('lab-demarche', async (p, base, e, capture) => {
  // --- L'arbre binaire ---
  await ouvrir(p, base, 'labyrinthes/arbre-binaire', 3);
  const c = await hypothese(p, e, 'lancers', { nombre: 16, raison: 0, filmBloque: true, comparaison: /9 lancers/ });
  if (c && !/3 × 3 = 9/.test(c)) e.push('arbre-binaire : l\'explication 3 × 3 manque');
  await capture('arbre-lancers');
  await ouvrir(p, base, 'labyrinthes/arbre-binaire', 7);
  await hypothese(p, e, 'nord-sud', { choix: 'boucle', raison: 0, cache: ['.texte button[data-action="nordSud"]'], comparaison: /coupées/ });
  if (!/morceaux/.test(await p.textContent('.vue-demo .etabli-info'))) e.push('arbre-binaire : la variante nord-sud n\'est pas montrée');
  // revenir : remontré verrouillé, pas redemandé
  await p.evaluate(() => { window.livre.allerA(5); window.livre.allerA(6); });
  await p.waitForTimeout(400);
  if (!(await p.$('[data-hypothese-id="nord-sud"] .hyp-comparaison'))) e.push('arbre-binaire : en revenant, l\'hypothèse nord-sud n\'est pas remontrée');

  // --- L'atelier à blocs ---
  const ab = 'labyrinthes/atelier-blocs';
  await ouvrir(p, base, ab, 1);
  await p.waitForSelector('.atelier-blocs');
  await hypothese(p, e, 'couloirs', { choix: 'parfait', raison: 1, cache: ['.texte button[data-action="couloirs"]'], comparaison: /coupées/ });
  await ouvrir(p, base, ab, 3, { vider: false });
  await hypothese(p, e, 'equerre', { choix: 'D4', raison: 1, cache: ['.texte button[data-action="equerre"]'], comparaison: /E5/ });
  await capture('ab-equerre');
  await ouvrir(p, base, ab, 4, { vider: false });
  await hypothese(p, e, 'serpent', { choix: 'toujours', raison: 0, cache: ['.texte button[data-action="serpent"]'], comparaison: /Parfois coincé/ });
  await ouvrir(p, base, ab, 10, { vider: false });
  await hypothese(p, e, 'grandir-ensemble', { choix: 'parfait', raison: 0, cache: ['.texte button[data-action="grandirEnsemble"]'], comparaison: /coupées/ });
  // défi 1 : prédire, puis la vérification de TOUS les hasards ; une nouvelle manche pour une nouvelle version
  await ouvrir(p, base, ab, 13, { vider: false });
  if (await p.$('.texte button[data-action="verifierOuest"]')) e.push('défi ouest : un bouton « Vérifie » sans pari reste');
  await p.evaluate(async () => { const { lireProgramme } = await import('./rayons/labyrinthes/blocs/programmes/index.js'); const prog = await lireProgramme('arbre-binaire'); window.livre.app.atelier.charger(prog.blocs, { colonnes: 5, lignes: 5 }); });
  const d = await hypothese(p, e, 'defi-ouest', { nombre: 3, raison: 1, comparaison: /5 labyrinthes/ });
  if (d && !/Réussi partout/.test(d)) e.push(`défi ouest : la comparaison ne dit pas « réussi partout » (${d})`);
  if (!/vu juste|bonne règle|Un essai ne prouve rien/.test(await p.textContent('[data-hypothese-id="defi-ouest"] .hyp-regle'))) e.push('défi ouest : la raison choisie n\'est pas commentée');
  await p.click('[data-hypothese-id="defi-ouest"] .hyp-refaire');
  if (!(await p.$('[data-hypothese-id="defi-ouest"] .hyp-verrou'))) e.push('défi ouest : pas de nouvelle manche');
  await capture('ab-defi');
  // souris : l'île
  await ouvrir(p, base, ab, 18, { vider: false });
  await p.waitForSelector('.atelier-souris', { timeout: 15000 });
  await hypothese(p, e, 'ile', { choix: 'sortie', raison: 1, cache: ['.texte button[data-action="sourisIle"]'], comparaison: /tourne en rond/ });
  await ouvrir(p, base, ab, 23, { vider: false });
  await p.waitForSelector('.atelier-souris', { timeout: 15000 });
  await hypothese(p, e, 'pas-pledge', { nombre: 10, raison: 0, cache: ['.texte button[data-action="comparerSouris"]'], comparaison: /32 pas/ });
  if (!/Pledge/.test(await p.textContent('.bulle'))) e.push('A* : « Compare les pas » n\'est pas montré après le verrou');

  // --- L'atelier libre : parier avant de valider ---
  await ouvrir(p, base, 'labyrinthes/atelier-libre', 2);
  if (await p.isVisible('.valider')) e.push('atelier libre : « Valide » visible avant le pari');
  await hypothese(p, e, 'verdict', { choix: 'parfait', raison: 0, comparaison: /coupées/ });
  if (!/Pas encore parfait/.test(await p.textContent('.bulle'))) e.push('atelier libre : la vérification n\'est pas faite au verrou');
  await p.evaluate(() => window.livre.allerA(0));
  await p.waitForTimeout(200);
  if (!(await p.isVisible('.valider'))) e.push('atelier libre : « Valide » ne revient pas en page 1');
});
