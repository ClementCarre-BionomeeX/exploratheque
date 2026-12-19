// SPDX-License-Identifier: LGPL-3.0-or-later
// Parcourt chaque page des 7 livres de la planche « Champignons » (rayon Vivant), à 3 tailles d'écran :
// clique chaque « Montre-moi », les boutons de l'appli, fait glisser le doigt sur les dessins (filaments, règle…),
// vérifie qu'il y a un rappel de sécurité visible, et relève les erreurs de la console.
// Puis, à chaque taille, « hypothèse d'abord » (règle de Clément du 19/12) : réponse cachée avant le verrou, une seule
// réponse, comparaison qui explique l'écart sans « réessaie », boutons de l'appli bloqués jusqu'au verrou.
// usage : node tests/vivant-champignons.cjs http://127.0.0.1:8814 [dossier-captures]
//   (sans tailles : 1280×800, 1024×768 et 800×1200 ; ou bien : … URL dossier largeur hauteur)
const { chromium } = require('playwright');
const LIVRES = ['securite-champignons', 'mycelium', 'sporee', 'ni-plante-ni-animal', 'decomposeurs', 'ronds-sorcieres', 'champignons-zombies'];
const A_EVITER = ['Recommencer', 'Montre-moi toutes'];

/** « Hypothèse d'abord » : les gestes d'un enfant, page par page ; renvoie la liste des écarts */
async function demarche(p, base) {
  const e = [];
  p.setDefaultTimeout(6000);
  const ouvrir = async (id, page) => { p.etape = `${id} p${page}`; await p.goto("about:blank"); await p.goto(`${base}/livre.html?l=vivant/${id}#p${page}`, { waitUntil: 'networkidle' }); await p.waitForFunction(() => window.livre && window.livre.app); await p.waitForTimeout(250); };
  const H = (id) => `[data-hypothese-id="${id}"]`;
  const comparaison = async (id, ms = 8000) => { await p.waitForSelector(`${H(id)} .hyp-comparaison`, { timeout: ms }); return p.textContent(`${H(id)} .hyp-comparaison`); };
  const sansJuger = (nom, t) => { if (/réessaie|essaie encore|faux, /i.test(t)) e.push(`${nom} : la comparaison juge (« ${t.slice(0, 80)} »)`); };
  const cache = async (nom, sel) => { if (await p.isVisible(sel)) e.push(`${nom} : la réponse est visible avant le verrou (${sel})`); };
  const verrouillerNombre = async (id, v) => { p.etape = id; await p.fill(`${H(id)} .hyp-champ`, String(v)); await p.press(`${H(id)} .hyp-champ`, 'Enter'); await p.click(`${H(id)} .hyp-verrou`); };
  const verrouillerChoix = async (id, v) => { p.etape = id; await p.click(`${H(id)} .hyp-carte[data-v="${v}"]`); if (await p.$(`${H(id)} .hyp-verrou`)) await p.click(`${H(id)} .hyp-verrou`); };
  await ouvrir('securite-champignons', 1); await p.evaluate(() => localStorage.clear());

  // --- On ne goûte jamais : astuces et situations ---
  await ouvrir('securite-champignons', 4);
  if (await p.$('.ch-appli .hyp-comparaison')) e.push('astuces : une réponse est montrée avant l\'avis');
  await verrouillerChoix('mythe-1', 'marche');
  let t = await comparaison('mythe-1'); sansJuger('astuces', t);
  if (!/ne marche pas/.test(t) || !/argent/.test(t)) e.push(`astuces : la comparaison n'explique pas (${t.slice(0, 100)})`);
  if (!(await p.locator(`${H('mythe-1')} .hyp-carte[data-v="faux"]`).isDisabled())) e.push('astuces : on peut changer d\'avis');
  await ouvrir('securite-champignons', 7);
  await verrouillerChoix('situation-1', 0);
  t = await comparaison('situation-1'); sansJuger('situations', t);
  if (!/bon réflexe/.test(t)) e.push(`situations : le bon réflexe n'est pas dit (${t.slice(0, 100)})`);
  if (!(await p.locator(`${H('situation-1')} .hyp-carte[data-v="1"]`).isDisabled())) e.push('situations : on peut recliquer l\'autre réponse');

  // --- Le réseau sous la forêt ---
  await ouvrir('mycelium', 2);
  await cache('filaments', '.texte [data-quand="hypothese-filaments"]');
  await verrouillerNombre('filaments', 10);
  t = await comparaison('filaments'); sansJuger('filaments', t);
  if (!/100 fois plus grand/.test(t)) e.push(`filaments : écart (${t})`);
  if (!(await p.isVisible('.texte [data-quand="hypothese-filaments"]'))) e.push('filaments : la réponse écrite n\'apparaît pas');
  await ouvrir('mycelium', 5);
  await p.click('.ch-outils button:has-text("Recommencer")');
  if (!(await p.locator('button:has-text("Je vérifie mon réseau")').isDisabled())) e.push('défi réseau : on peut vérifier avant d\'avoir tout relié');
  await p.evaluate(() => { const R = window.livre.app.R; for (const c of R.cibles()) R.tracer([R.depart, c]); });
  if (/meilleur réseau de lignes droites fait|\d+ cases\)/.test(await p.textContent('.ch-info'))) e.push('défi réseau : la longueur du meilleur réseau est montrée avant la vérification');
  await p.click('button:has-text("Je vérifie mon réseau")');
  t = await p.textContent('.ch-info'); sansJuger('défi réseau', t);
  if (!/Le meilleur réseau de lignes droites : /.test(t)) e.push(`défi réseau : pas de comparaison (${t.slice(0, 120)})`);
  if (!(await p.locator('button:has-text("Réseau vérifié")').isDisabled())) e.push('défi réseau : on peut vérifier deux fois');
  await ouvrir('mycelium', 6);
  if (!(await p.locator('button:has-text("Laisser pousser")').isDisabled())) e.push('forêt : « Laisser pousser » marche avant l\'hypothèse');
  await p.evaluate(() => { const R = window.livre.app.R; for (const c of R.cibles()) R.tracer([R.depart, c]); });
  await verrouillerChoix('automatique', 'moins');
  t = await comparaison('automatique', 20000); sansJuger('forêt', t);
  if (!/champignon automatique : .*cases/.test(t)) e.push(`forêt : les longueurs ne sont pas comparées (${t.slice(0, 120)})`);
  if (await p.locator('button:has-text("Laisser pousser")').isDisabled()) e.push('forêt : « Laisser pousser » reste bloqué après l\'hypothèse');

  // --- Des milliards de spores ---
  await ouvrir('sporee', 2);
  if (!(await p.$('.ch-cache-reponse'))) e.push('compter : le nombre d\'années n\'est pas caché');
  await verrouillerNombre('compter', 1);
  t = await comparaison('compter'); sansJuger('compter', t);
  if (!/147 ans/.test(t)) e.push(`compter : la réponse (147 ans) manque (${t})`);
  if (await p.$('.ch-cache-reponse')) e.push('compter : la réponse reste cachée après le verrou');
  await ouvrir('sporee', 4);
  if (!(await p.locator('button:has-text("Lâcher les spores")').isDisabled())) e.push('petite chance : on peut lâcher avant l\'hypothèse');
  if (/En moyenne :/.test(await p.textContent('.ch-scene'))) e.push('petite chance : la moyenne est écrite avant l\'hypothèse');
  await verrouillerChoix('peu', 'beaucoup');
  t = await comparaison('peu'); sansJuger('petite chance', t);
  if (await p.locator('button:has-text("Lâcher les spores")').isDisabled()) e.push('petite chance : « Lâcher » reste bloqué');
  await ouvrir('sporee', 5);
  if (await p.$(H('un-en-moyenne'))) e.push('rare × énorme : la 2e question est là avant la 1re');
  await verrouillerNombre('beaucoup', 4650);
  t = await comparaison('beaucoup'); sansJuger('rare × énorme', t);
  await p.waitForSelector(H('un-en-moyenne'), { timeout: 3000 }).catch(() => e.push('rare × énorme : la question « environ 1 » n\'apparaît pas'));
  if (await p.$(H('un-en-moyenne'))) { await verrouillerChoix('un-en-moyenne', '1000'); t = await comparaison('un-en-moyenne'); if (!/1 million/.test(t)) e.push(`environ 1 : explication (${t})`); }
  await ouvrir('sporee', 6);
  await p.evaluate(() => window.livre.app.montrerExperience(4));
  if (!(await p.locator('button:has-text("Étape suivante")').isDisabled())) e.push('sporée : on soulève le bol avant l\'hypothèse sur la couleur');
  await verrouillerChoix('couleur-sporee', 'blanche');
  t = await comparaison('couleur-sporee'); sansJuger('sporée', t);
  if (!/Brun foncé/.test(t)) e.push(`sporée : la couleur n'est pas dite (${t})`);

  // --- Ni plante ni animal ---
  await ouvrir('ni-plante-ni-animal', 2);
  if (!(await p.locator('button:has-text("Je vérifie ma colonne")').isDisabled())) e.push('tableau : on peut vérifier une colonne vide');
  for (let i = 0; i < 5; i++) await p.locator('.ch-tableau tr td:nth-child(3) button').nth(i).click();
  await p.click('button:has-text("Je vérifie ma colonne")');
  if (!(await p.locator('.ch-tableau td:nth-child(3) button').first().isDisabled())) e.push('tableau : on peut changer après la vérification');
  t = await p.textContent('.ch-info'); if (!/comme les scientifiques/.test(t) || !/💡/.test(t)) e.push(`tableau : la correction n'explique pas (${t.slice(0, 100)})`);
  await ouvrir('ni-plante-ni-animal', 4);
  await p.click('svg.ch-arbre g[role="button"] >> nth=0');
  t = await comparaison('place'); sansJuger('arbre', t);
  if (!/opisthocontes/.test(t)) e.push(`arbre : explication (${t})`);
  if (!(await p.locator(`${H('place')} .hyp-carte[data-v="animaux"]`).isDisabled())) e.push('arbre : on peut répondre deux fois');

  // --- Les recycleurs ---
  await ouvrir('decomposeurs', 2);
  if (!(await p.locator('.ch-outils button:text-is("▶ 10 ans")').isDisabled())) e.push('demi-vie : on peut lancer le temps avant l\'hypothèse');
  await verrouillerNombre('branche', 90);
  t = await comparaison('branche', 10000); sansJuger('demi-vie', t);
  if (!/50 %/.test(t)) e.push(`demi-vie : la réponse 50 % manque (${t})`);
  await ouvrir('decomposeurs', 4);
  await verrouillerChoix('sans', 'rien');
  t = await comparaison('sans', 10000); if (!/reste environ 9\d %/.test(t)) e.push(`sans champignons : ce qui reste (${t})`);
  await ouvrir('decomposeurs', 5);
  await cache('sans recycleurs', '.texte [data-quand="enterree"]');
  await verrouillerNombre('litiere', 10);
  t = await comparaison('litiere', 10000); sansJuger('sans recycleurs', t);
  if (!/100 couches/.test(t)) e.push(`sans recycleurs : réponse (${t})`);
  if (!(await p.isVisible('.texte [data-quand="enterree"]'))) e.push('sans recycleurs : l\'explication n\'apparaît pas');

  // --- Les ronds de sorcières ---
  await ouvrir('ronds-sorcieres', 2);
  if (!(await p.locator('.ch-glissiere input').isDisabled())) e.push('rond qui grandit : le curseur (qui écrit le rayon) marche avant l\'hypothèse');
  await verrouillerNombre('trente', 3);
  t = await comparaison('trente'); if (!/6 mètres/.test(t)) e.push(`rond qui grandit : réponse (${t})`);
  await ouvrir('ronds-sorcieres', 3);
  const svgRond = await p.$('.ch-scene svg'); const bb = await svgRond.boundingBox();
  await p.mouse.click(bb.x + bb.width / 2, bb.y + bb.height / 2);
  if (/ta mesure/.test(await p.textContent('.ch-info'))) e.push('mesure : on peut mesurer avant l\'estimation');
  await verrouillerNombre('rayon', 2);
  t = await comparaison('rayon'); if (!/La barre fait/.test(t)) e.push(`mesure : la comparaison ne parle pas de l'échelle (${t})`);
  await ouvrir('ronds-sorcieres', 4);
  await p.click(`${H('age-rond')} .hyp-carte >> nth=0`);
  t = await comparaison('age-rond'); sansJuger('âge', t);
  if ((await p.locator(`${H('age-rond')} .hyp-carte:not([disabled])`).count()) > 1) e.push('âge : on peut choisir une 2e fourchette');
  await ouvrir('ronds-sorcieres', 5);
  if (/750/.test(await p.textContent('.ch-scene'))) e.push('Belfort : le calcul est montré avant l\'hypothèse');
  await cache('Belfort', '.texte [data-quand="hypothese-belfort"]');
  await verrouillerNombre('belfort', 75);
  t = await comparaison('belfort'); if (!/10 fois plus grand/.test(t)) e.push(`Belfort : écart (${t})`);

  // --- Les champignons zombies ---
  await ouvrir('champignons-zombies', 3);
  await cache('morsure', '.texte [data-quand="compare"]');
  await p.click('button:has-text("Je verrouille et je compare")');
  t = await p.textContent('.ch-info'); sansJuger('morsure', t);
  if (!/sur 3/.test(t) || !/plus haut/.test(t)) e.push(`morsure : l'écart n'est pas expliqué (${t.slice(0, 120)})`);
  if (!(await p.locator('.ch-glissiere input >> nth=0').isDisabled())) e.push('morsure : on peut encore régler après le verrou');
  await ouvrir('champignons-zombies', 3);
  if (!(await p.locator('button:has-text("Hypothèse verrouillée")').isDisabled())) e.push('morsure : en revenant, on peut reparier');
  await ouvrir('champignons-zombies', 5);
  await cache('équilibre', '.texte [data-quand="hypothese-equilibre"]');
  await verrouillerChoix('equilibre', 'oui');
  t = await comparaison('equilibre'); sansJuger('équilibre', t);
  return e;
}
(async () => {
  const [base, dossier, w, h] = process.argv.slice(2);
  const tailles = w ? [[+w, +h]] : [[1280, 800], [1024, 768], [800, 1200]];
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--headless=new'] });
  let total = 0;
  const toucher = async (x) => { try { if (await x.isVisible() && await x.isEnabled()) { await x.click({ timeout: 1500 }); return true; } } catch (e) { /* caché ou recouvert */ } return false; };
  try {
    for (const [lw, lh] of tailles) {
      for (const id of (process.env.SEUL_DEMARCHE ? [] : LIVRES)) { // SEUL_DEMARCHE=1 : seulement « hypothèse d'abord »
        const p = await b.newPage({ viewport: { width: lw, height: lh } });
        const errs = [];
        p.on('console', (m) => { if (/favicon/.test(m.location().url || '')) return; if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); });
        p.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
        p.on('requestfailed', (r) => errs.push('requête ratée: ' + r.url()));
        await p.goto(`${base}/livre.html?l=vivant/${id}#p1`, { waitUntil: 'networkidle' });
        const n = await p.evaluate(() => window.livre.pages.length);
        for (let i = 0; i < n; i++) {
          await p.evaluate((k) => window.livre.allerA(k), i);
          await p.waitForTimeout(150);
          const rappel = await p.evaluate(() => !!document.querySelector('.ch-securite') && /ne goûte jamais/.test(document.querySelector('.ch-securite').textContent));
          if (!rappel) errs.push(`p${i + 1} : pas de bandeau de sécurité`);
          for (const x of await p.$$('.texte button[data-action]')) { await toucher(x); await p.waitForTimeout(120); }
          // glisser sur les dessins : du centre vers un coin, puis un petit trait
          for (const t of await p.$$('.ch-appli canvas, .ch-appli svg.glissable')) {
            const bb = await t.boundingBox();
            if (!bb || !(await t.isVisible())) continue;
            const cx = bb.x + bb.width / 2; const cy = bb.y + bb.height / 2;
            await p.mouse.move(cx, cy); await p.mouse.down();
            await p.mouse.move(bb.x + bb.width * 0.15, bb.y + bb.height * 0.2, { steps: 8 });
            await p.mouse.move(bb.x + bb.width * 0.8, bb.y + bb.height * 0.85, { steps: 8 });
            await p.mouse.up();
            await p.mouse.click(bb.x + bb.width * 0.3, bb.y + bb.height * 0.6);
          }
          for (const x of await p.$$('.ch-appli button')) {
            const t = (await x.textContent()) || '';
            if (A_EVITER.some((m) => t.includes(m))) continue;
            await toucher(x); await p.waitForTimeout(60);
          }
          await p.waitForTimeout(400);
          if (dossier) await p.screenshot({ path: `${dossier}/${id}-p${i + 1}-${lw}x${lh}.png` });
        }
        // la dernière page renvoie vers la bibliothèque : on ne la quitte pas, on vérifie juste le lien
        console.log(`${lw}×${lh} ${id} (${n} pages) : ${errs.length ? errs.join(' | ') : 'aucune erreur'}`);
        total += errs.length;
        await p.close();
      }
      const p = await b.newPage({ viewport: { width: lw, height: lh } });
      const errs = [];
      p.on('pageerror', (er) => errs.push('pageerror: ' + er.message));
      try { errs.push(...await demarche(p, base)); } catch (er) { errs.push(`démarche interrompue (${p.etape}) : ${er.message.split('\n')[0]}`); }
      console.log(`${lw}×${lh} hypothèse d'abord : ${errs.length ? errs.join(' | ') : 'aucune erreur'}`);
      total += errs.length;
      await p.close();
    }
  } finally { await b.close(); }
  console.log(total ? `${total} erreur(s)` : 'aucune erreur');
  process.exit(total ? 1 : 0);
})();
