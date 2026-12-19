// SPDX-License-Identifier: LGPL-3.0-or-later
// « Qui joue ? » : toucher un AUTRE joueur change bien de joueur et ferme l'écran, même quand l'adresse a une
// ancre (#robots…) — avant le 19/12, location.replace() vers la même adresse + ancre ne rechargeait pas la page.
// Deux joueurs : un « ancien » (données d'avant « Mes projets ») et un récent.
// usage : node tests/qui-joue-ancre.cjs http://127.0.0.1:8790
const { chromium } = require('playwright');
const base = process.argv[2] || 'http://127.0.0.1:8790';
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  const erreurs = [];
  for (const ancre of ['', '#robots', '#labyrinthes']) {
    const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
    p.on('pageerror', (e) => erreurs.push(String(e)));
    await p.goto(`${base}/credits.html`);
    await p.evaluate(() => {
      localStorage.clear(); sessionStorage.clear();
      const liste = [{ id: 'jancien01', nom: 'Ancien', avatar: '🦖', couleur: '#1f9e95', maj: 1 }, { id: 'jrecent02', nom: 'Récent', avatar: '🐳', couleur: '#3aa655', maj: 2 }];
      const brut = Storage.prototype.__brutSet || Storage.prototype.setItem;
      // écrire sans le préfixe de joueur (la couche des profils de la page credits peut préfixer)
      const set = (k, v) => (window.Profils ? window.Profils.brut.set(k, v) : brut.call(localStorage, k, v));
      set('exploratheque.profils', JSON.stringify(liste));
      set('exploratheque.profil.actif', 'jrecent02');
      set('exploratheque.profil.vu', '1');
      set('joueur:jancien01:exploratheque.progression.v1', JSON.stringify({ 'labyrinthes/atelier-blocs': { pagesVues: [0, 1], donnees: { programme: { v: 2, json: { blocks: { languageVersion: 0, blocks: [] } }, colonnes: 8, lignes: 8 } } } }));
      set('joueur:jrecent02:exploratheque.progression.v1', '{}');
    });
    await p.goto(`${base}/${ancre}`);
    await p.waitForSelector('.joueur-choisir');
    await p.locator('.joueur-choisir', { hasText: 'Ancien' }).click();
    await p.waitForTimeout(2500);
    const reste = await p.locator('.joueur-choisir').count();
    const actif = await p.evaluate(() => window.Profils.actif().nom);
    if (reste) erreurs.push(`adresse « /${ancre} » : l'écran « Qui joue ? » reste affiché`);
    if (actif !== 'Ancien') erreurs.push(`adresse « /${ancre} » : joueur actif ${actif}, attendu Ancien`);
    // puis plusieurs bascules de suite, sans recharger à la main : Récent, Ancien, Récent, Ancien
    for (const nom of ['Récent', 'Ancien', 'Récent', 'Ancien']) {
      await p.locator('.profil-bouton').first().click();
      await p.waitForSelector('.joueur-choisir');
      await p.locator('.joueur-choisir', { hasText: nom }).click();
      await p.waitForTimeout(2000);
      const a = await p.evaluate(() => window.Profils.actif().nom);
      const r = await p.locator('.joueur-choisir').count();
      if (a !== nom || r) erreurs.push(`adresse « /${ancre} », bascule vers ${nom} : actif ${a}, écran ${r ? 'encore ouvert' : 'fermé'}`);
    }
    await p.close();
  }
  await b.close();
  console.log(erreurs.length ? erreurs.join('\n') : 'aucune erreur');
  process.exit(erreurs.length ? 1 : 0);
})();
