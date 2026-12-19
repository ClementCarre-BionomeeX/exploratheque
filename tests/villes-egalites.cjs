// SPDX-License-Identifier: LGPL-3.0-or-later
// Aucun message ne doit comparer deux nombres écrits pareil (« G a 9,6… mais F a seulement 9,6 »).
// Joue la page « À toi » du chemin le plus court (une seule réponse par étape : un mauvais choix est expliqué
// et l'onde passe à la bonne ville), en touchant les villes dans un sens puis dans l'autre,
// et vérifie chaque message « Ton choix » (prédiction non retenue) et les égalités acceptées.
// usage : node tests/villes-egalites.cjs http://127.0.0.1:8790
const { chromium } = require('playwright');
(async () => {
  const base = process.argv[2];
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--headless=new'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  let fautes = 0; let refus = 0; let precis = 0; let egalites = 0; const fins = [];
  for (const sens of ['montant', 'descendant']) {
  await p.goto(`${base}/livre.html?l=villes/chemin-court`, { waitUntil: 'networkidle' });
  const n = await p.evaluate(() => window.livre.pages.length);
  let page = -1;
  for (let i = 0; i < n; i++) if (await p.evaluate((i) => window.livre.pages[i].chapitre, i) === 'À toi') { page = i; break; }
  await p.evaluate((i) => window.livre.allerA(i), page);
  await p.waitForTimeout(300);
  for (let tour = 0; tour < 30; tour++) {
    const villes = await p.$$('.appli .ville');
    let avance = false;
    for (let k = 0; k < villes.length && !avance; k++) {
      const vs = await p.$$('.appli .ville');
      await vs[sens === 'montant' ? k : vs.length - 1 - k].click().catch(() => {});
      await p.waitForTimeout(40);
      const msg = (await p.textContent('.bulle')) || '';
      if (msg.startsWith('Ton choix')) {
        refus++;
        const m = /a ([\d ,]+) au crayon, mais .* a seulement ([\d ,]+)\./.exec(msg);
        if (m && m[1].trim() === m[2].trim()) { fautes++; console.log(`  ✘ ${msg}`); }
        if (/chiffre de plus/.test(msg)) precis++;
      }
      if (/À égalité/.test(msg)) egalites++;
      if (/Bien vu|Toutes les villes|Ton choix/.test(msg)) avance = true;
    }
    { const fin = (await p.textContent('.bulle')) || ''; if (/Toutes les villes/.test(fin)) { fins.push((/est à ([\d ,]+) km/.exec(fin) || [])[1] || fin); break; } }
    if (!avance) break;
  }
  }
  if (fins.length !== 2 || fins[0] !== fins[1]) { fautes++; console.log('  ✘ les deux ordres ne donnent pas la même distance finale', fins); }
  if (!refus) { fautes++; console.log('  ✘ aucun mauvais choix expliqué (le sens descendant devrait en faire)'); }
  if (!egalites) { fautes++; console.log('  ✘ aucune égalité acceptée (G/F à 9,6 devrait l\'être)'); }
  console.log(`${refus} refus vérifiés, ${egalites} égalité(s) acceptée(s), même distance finale dans les deux ordres : ${fins[0] === fins[1]} — ${fautes} faute(s)`, errs.length ? errs : '');
  await b.close();
  process.exit(fautes || errs.length ? 1 : 0);
})();
