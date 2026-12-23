// SPDX-License-Identifier: LGPL-3.0-or-later
// Téléphone : des livres mesurés EXACTEMENT comme la spec 21 (specs/telephone/21-…) — tout le livre debout, puis on
// tourne le téléphone sans recharger, pages et onglets parcourus avec les mêmes attentes — : « Faire » ne défile pas, pas
// de bandeau. Vu le 23/12 : la fabrique de personnage tenait ouverte seule, mais pas après ce parcours (une fiche créée
// aux pages d'avant ouvrait le formulaire, que les panneaux automatiques ne savaient pas ranger).
// usage : node tests/telephone-parcours-spec.mjs http://127.0.0.1:8790 [livre…]
import { chromium } from 'playwright';
import { mesurerLivre } from './specs-etapes/telephone-mesures.mjs';
const [base = 'http://127.0.0.1:8790', ...demandes] = process.argv.slice(2);
const LIVRES = demandes.length ? demandes : ['creer/perso-fabrique', 'atomes/duel', 'science/unites-si', 'science/vrai-ou-utile'];
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--headless=new', '--disable-gpu'] });
const erreurs = [];
for (const chemin of LIVRES) {
  const ctx = await b.newContext({ viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true, deviceScaleFactor: 3, serviceWorkers: 'block' });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => erreurs.push(`${chemin} : ${e.message}`));
  await p.goto(`${base}/livre.html?l=${chemin}#p1`, { waitUntil: 'networkidle' });
  await p.waitForFunction(() => window.livre && window.livre.app, null, { timeout: 30000 });
  await p.waitForTimeout(150);
  const m = await mesurerLivre(p);
  for (const [ecran, x] of Object.entries(m)) {
    console.log(`${chemin} — ${ecran} : ${x.faireDefile} page(s) où « Faire » défile${x.bandeau ? ', bandeau' : ''}`);
    if (x.faireDefile || x.bandeau) erreurs.push(`${chemin} — ${ecran} : ${x.bandeau ? 'bandeau « tablette » ; ' : ''}${x.exemples.faire.join(' ; ')}`);
  }
  await ctx.close();
}
await b.close();
console.log(erreurs.length ? erreurs.join('\n') : 'aucune erreur');
process.exit(erreurs.length ? 1 : 0);
