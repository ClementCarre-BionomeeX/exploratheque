// SPDX-License-Identifier: LGPL-3.0-or-later
// Parcourt chaque page des quatre livres de la planche « La méthode » (rayon Faire de la science) : clique chaque
// « Montre-moi » et chaque bouton du texte, des boutons de l'appli, touche des points des graphiques, vérifie que rien ne
// déborde en largeur et relève les erreurs de la console. Puis quelques parcours précis (machine, défi, carnet, impression).
// usage : node tests/science-methode.cjs http://127.0.0.1:8821 [largeur hauteur] [dossier-captures]
//         (sans largeur : les trois tailles 1280×800, 1024×768, 800×1200)
const { chromium } = require('playwright');
const LIVRES = ['boite-noire', 'bonne-experience', 'cause-ou-hasard', 'carnet'];
const A_EVITER = ['Supprimer', 'Imprimer', 'Recommencer', 'supprimer'];

async function parcours(p, base) {
  const e = [];
  // --- La machine mystère : tester, annoncer une fausse règle puis la bonne ---
  await p.goto(`${base}/livre.html?l=science/boite-noire#p3`, { waitUntil: 'networkidle' }); await p.waitForFunction(() => window.livre && window.livre.app);
  await p.evaluate(() => { localStorage.clear(); });
  await p.reload({ waitUntil: 'networkidle' }); await p.waitForFunction(() => window.livre && window.livre.app);
  await p.evaluate(() => window.livre.app.charger('wason'));
  const champs = await p.$$('.mt-champ');
  for (const [i, v] of ['10', '12', '14'].entries()) await champs[i].fill(v);
  await p.click('.mt-tester.vert');
  if (!/OUI/.test(await p.textContent('.mt-ecran'))) e.push('machine : 10-12-14 devrait dire OUI');
  await p.click('.appli button:has-text("Je connais la règle")');
  await p.click('.mt-idee[data-idee=plus2]');
  if (!/Ce n'est pas ça/.test(await p.textContent('.mt-verdict'))) e.push('machine : « +2 » aurait dû être refusée');
  await p.click('.mt-idee[data-idee=monte]');
  if (!/bonne règle/.test(await p.textContent('.mt-verdict'))) e.push('machine : « monte » aurait dû être acceptée');
  const m = await p.evaluate(() => window.livre.lire('niveaux', {}).wason);
  if (!m || !m.trouve) e.push('machine : la réussite n\'est pas gardée');
  // la machine à formes : changer une forme
  await p.evaluate(() => window.livre.app.charger('formes'));
  await p.click('.mt-slot button >> nth=0');
  await p.click('.mt-tester.principal');
  if (!(await p.$('.mt-historique li'))) e.push('machine à formes : le test n\'apparaît pas');

  // --- Une expérience honnête : le défi du tricheur, puis une mission ---
  await p.goto(`${base}/livre.html?l=science/bonne-experience#p8`, { waitUntil: 'networkidle' }); await p.waitForFunction(() => window.livre && window.livre.app);
  await p.click('.je-choix button[data-v=fenetre]');
  await p.click('text=plus d\'eau pour celles avec engrais');
  await p.click('text=👀 sait lesquelles ont l\'engrais');
  if (!(await p.locator('.appli button:has-text("Refaire 100 fois")').isDisabled())) e.push('tricheur : on peut lancer les 100 expériences avant la prédiction');
  await p.fill('[data-hypothese-id=tricheur] .hyp-champ', '95'); await p.press('[data-hypothese-id=tricheur] .hyp-champ', 'Enter');
  await p.click('[data-hypothese-id=tricheur] .hyp-verrou');
  await p.waitForSelector('[data-hypothese-id=tricheur] .hyp-comparaison');
  if (!(await p.evaluate(() => window.livre.reussites().tricheur))) e.push(`défi du tricheur non réussi : ${await p.textContent('[data-hypothese-id=tricheur] .hyp-comparaison')}`);
  if (!/fois sur 100/.test(await p.textContent('[data-hypothese-id=tricheur] .hyp-comparaison'))) e.push('tricheur : la prédiction n\'est pas comparée');
  await p.evaluate(() => window.livre.allerA(8));
  await p.click('[data-hypothese-id=mission-superpousse] .hyp-carte[data-v=rien]');
  await p.click('[data-hypothese-id=mission-superpousse] .hyp-verrou');
  if (await p.locator('[data-hypothese-id=mission-superpousse] .hyp-comparaison').count()) e.push('mission : on peut conclure avant d\'avoir lancé l\'expérience');
  await p.evaluate(() => { const a = window.livre.app; a.reglerTout({}); a.lancer(21); });
  await p.click('[data-hypothese-id=mission-superpousse] .hyp-verrou');
  await p.waitForSelector('[data-hypothese-id=mission-superpousse] .hyp-comparaison');
  if (!/bonne façon|✔/.test(await p.textContent('[data-hypothese-id=mission-superpousse] .hyp-comparaison'))) e.push(`mission SuperPousse : conclusion « rien » refusée : ${await p.textContent('[data-hypothese-id=mission-superpousse] .hyp-comparaison')}`);
  if (!(await p.evaluate(() => window.livre.reussites()['mission-superpousse']))) e.push('mission SuperPousse : pas réussie');
  // choisir soi-même : il faut toucher la moitié des pots
  await p.evaluate(() => window.livre.app.reglerTout({ n: 6, repartition: 'moi' }));
  for (const i of [0, 1, 2]) await p.click(`.je-pot[data-i="${i}"]`);
  const r = await p.evaluate(() => window.livre.app.lancer());
  if (!r || r.pots.filter((x) => x.traite).map((x) => x.i).join() !== '0,1,2') e.push('choisir soi-même : les pots touchés ne reçoivent pas l\'engrais');

  // --- Ensemble ne veut pas dire « à cause de » : la cause cachée et le hasard ---
  await p.goto(`${base}/livre.html?l=science/cause-ou-hasard#p6`, { waitUntil: 'networkidle' }); await p.waitForFunction(() => window.livre && window.livre.app);
  await p.click('[data-hypothese-id=cause] .hyp-carte[data-v=mois]');
  await p.click('[data-hypothese-id=cause] .hyp-carte[data-v=age]'); // on peut changer d'avis avant le verrou
  await p.click('[data-hypothese-id=cause] .hyp-verrou');
  await p.waitForSelector('[data-hypothese-id=cause] .hyp-comparaison');
  if (!(await p.locator('[data-hypothese-id=cause] .hyp-carte[data-v=mois]').isDisabled())) e.push('pieds : on peut répondre une 2e fois');
  if (!(await p.evaluate(() => window.livre.reussites().pieds))) e.push('pieds : « l\'âge » non accepté');
  await p.click('.mt-pt >> nth=3');
  if (!/ans/.test(await p.textContent('.lecture-phrase'))) e.push('pieds : toucher un point n\'écrit pas sa phrase');
  await p.evaluate(() => window.livre.allerA(6));
  await p.click('.cc-reglages button[data-cle=n-500]');
  if (!(await p.evaluate(() => window.livre.reussites().hasard))) e.push('hasard : 500 courbes devraient donner une paire 9 sur 9');

  // --- Le carnet : créer, remplir, vérifier, imprimer ---
  await p.goto(`${base}/livre.html?l=science/carnet#p11`, { waitUntil: 'networkidle' }); await p.waitForFunction(() => window.livre && window.livre.app);
  await p.evaluate(() => { const a = window.livre.app; a.creer('balle'); });
  const remplir = async (cle, v) => { await p.fill(`[data-cle=${cle}]`, v); };
  await remplir('jePense', 'la balle en caoutchouc'); await remplir('parceQue', 'elle est dure'); await remplir('prediction', 'elle remontera le plus haut');
  await remplir('conclusion', 'elle a fait 60 cm'); await remplir('autrement', 'filmer');
  await p.click('.cn-section[data-section=conclusion] button[data-idee=juste]');
  const cases = await p.$$('.cn-tableau tbody input');
  const vals = ['tennis', '50', '52', '51', 'ping-pong', '40', '42', '41'];
  for (let i = 0; i < vals.length; i++) await cases[i].fill(vals[i]);
  await p.click('.appli button:has-text("Vérifier mon carnet")');
  if (!(await p.evaluate(() => window.livre.reussites().carnet))) e.push(`carnet : vérification incomplète : ${await p.textContent('.cn-verif')}`);
  if (!(await p.$('.cn-graphe svg'))) e.push('carnet : pas de graphique');
  await p.waitForTimeout(400);
  await p.reload({ waitUntil: 'networkidle' }); await p.waitForFunction(() => window.livre && window.livre.app);
  const garde = await p.evaluate(() => window.livre.app.exp() && window.livre.app.exp().jePense);
  if (garde !== 'la balle en caoutchouc') e.push('carnet : l\'expérience n\'est pas gardée après rechargement');
  await p.emulateMedia({ media: 'print' });
  await p.evaluate(() => window.dispatchEvent(new Event('beforeprint')));
  const imp = await p.evaluate(() => ({ fiche: getComputedStyle(document.querySelector('.cn-fiche')).display, form: getComputedStyle(document.querySelector('.cn-formulaire')).display, texte: document.querySelector('.cn-fiche').textContent }));
  if (imp.fiche === 'none' || imp.form !== 'none' || !/caoutchouc/.test(imp.texte)) e.push(`impression : fiche ${imp.fiche}, formulaire ${imp.form}`);
  await p.emulateMedia({ media: 'screen' });
  return e;
}

(async () => {
  const [base, w, h, dossier] = process.argv.slice(2);
  // PARCOURS_SEUL=1 : seulement les parcours précis (plus rapide)
  const tailles = process.env.PARCOURS_SEUL ? [] : w ? [[+w, +h]] : [[1280, 800], [1024, 768], [800, 1200]];
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--headless=new'] });
  let total = 0;
  const toucher = async (x) => { try { if (await x.isVisible()) await x.click({ timeout: 800 }); } catch (e) { /* caché ou recouvert : on passe */ } };
  try {
    for (const [W, H] of tailles) {
      for (const id of LIVRES) {
        const p = await b.newPage({ viewport: { width: W, height: H } });
        const errs = [];
        p.on('console', (m) => { if (/favicon/.test(m.location().url || '')) return; if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); });
        p.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
        p.on('requestfailed', (r) => errs.push('requête ratée: ' + r.url()));
        await p.goto(`${base}/livre.html?l=science/${id}#p1`, { waitUntil: 'networkidle' }); await p.waitForFunction(() => window.livre && window.livre.app);
        await p.evaluate(() => localStorage.clear());
        await p.reload({ waitUntil: 'networkidle' }); await p.waitForFunction(() => window.livre && window.livre.app);
        const n = await p.evaluate(() => window.livre.pages.length);
        for (let i = 0; i < n; i++) {
          await p.evaluate((k) => window.livre.allerA(k), i);
          await p.waitForTimeout(150);
          const deborde = await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
          if (deborde) errs.push(`page ${i + 1} : déborde en largeur`);
          for (const x of await p.$$('.texte button[data-action]')) { await toucher(x); await p.waitForTimeout(100); }
          // la machine : un essai
          if (id === 'boite-noire') {
            const c = await p.$$('.mt-champ');
            if (c.length) { for (const [k, v] of ['3', '5', '8'].entries()) await c[k].fill(v); await toucher(await p.$('.mt-tester')); }
          }
          // boutons de l'appli
          for (const x of (await p.$$('.appli button')).slice(0, 14)) {
            const t = (await x.textContent()) || '';
            if (A_EVITER.some((m) => t.includes(m))) continue;
            await toucher(x); await p.waitForTimeout(50);
          }
          // points et barres des graphiques
          for (const sel of ['.mt-pt', '.mt-barre', '.je-point', '.je-col']) for (const x of (await p.$$(sel)).slice(0, 2)) await toucher(x);
          await p.waitForTimeout(250);
          const debordeApres = await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
          if (debordeApres && !deborde) errs.push(`page ${i + 1} : déborde en largeur après les clics`);
          if (dossier) await p.screenshot({ path: `${dossier}/${id}-p${i + 1}-${W}x${H}.png` });
        }
        console.log(`${W}×${H} ${id} (${n} pages) : ${errs.length ? errs.join(' | ') : 'aucune erreur'}`);
        total += errs.length;
        await p.close();
      }
    }
    const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
    const errs = [];
    p.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
    p.on('console', (m) => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
    errs.push(...await parcours(p, base));
    console.log(`parcours précis : ${errs.length ? errs.join(' | ') : 'aucune erreur'}`);
    total += errs.length;
  } finally { await b.close(); }
  console.log(total ? `${total} erreur(s)` : 'aucune erreur');
  process.exit(total ? 1 : 0);
})();
