// SPDX-License-Identifier: LGPL-3.0-or-later
// Parcourt chaque page du livre « Les matériaux des Anciens » (rayon Atomes) : clique chaque « Montre-moi »
// et les boutons de l'appli, relève les erreurs de la console, les débordements, les « undefined » et les images sans crédit.
// Puis joue les vrais gestes : le mélangeur, les jeux (artisan, planètes, Lavoisier, ordre, élément caché), la frise.
// usage : node tests/atomes-anciens.cjs http://127.0.0.1:8863 [largeur hauteur] [dossier-captures]
//         (sans largeur : les trois tailles 1280×800, 1024×768, 800×1200)
const { chromium } = require('playwright');
const ID = 'materiaux-anciens';

async function gestes(p) {
  const e = [];
  const aller = async (k) => { await p.evaluate((i) => window.livre.allerA(i), k); await p.waitForTimeout(250); };
  const reussi = (cle) => p.evaluate((c) => c in window.livre.reussites(), cle);
  await p.evaluate(() => localStorage.clear());
  // le mélangeur : cuivre + étain = bronze
  await aller(2);
  await p.click('.an-ing[data-ing="cuivre"]'); await p.click('.an-ing[data-ing="étain"]');
  if (!/bronze/.test(await p.textContent('.an-resultat'))) e.push('mélangeur : cuivre + étain ne donne pas le bronze');
  if (!(await reussi('alliage-bronze'))) e.push('mélangeur : réussite bronze absente');
  // l'artisan romain : une seule réponse par objet (hypothèse verrouillée), puis l'explication
  const { ARTISAN, LAVOISIER, CACHES, METAUX } = await p.evaluate(async () => import('/rayons/atomes/anciens/donnees-livre.js').then((m) => JSON.parse(JSON.stringify(m))));
  await aller(6);
  await p.click('.an-objet[data-objet="1"] .hyp-carte[data-v=oui]'); // la cuillère en aluminium : « oui » (faux)
  if (!(await p.locator('.an-objet[data-objet="1"] .hyp-carte[data-v=non]').isDisabled())) e.push('artisan : on peut changer de réponse après le verrou');
  if (!/1825/.test(await p.textContent('.an-objet[data-objet="1"] .hyp-comparaison'))) e.push('artisan : la surprise n\'est pas expliquée (1825)');
  if (/faux|réessaie/i.test(await p.textContent('.an-objet[data-objet="1"] .hyp-comparaison'))) e.push('artisan : le retour juge');
  // on efface ces hypothèses (comme un nouveau joueur), puis tout juste
  await p.evaluate(() => { const h = window.livre.lire('hypotheses', []).filter((x) => !/^artisan-/.test(x.id)); window.livre.garder('hypotheses', h); });
  await aller(5); await aller(6);
  for (const [i, o] of ARTISAN.entries()) await p.click(`.an-objet[data-objet="${i}"] .hyp-carte[data-v=${o.ok ? 'oui' : 'non'}]`);
  await p.waitForTimeout(200);
  if (!(await reussi('artisan'))) e.push('artisan : toutes les bonnes hypothèses ne font pas réussir');
  if (!(await p.$('.texte [data-quand=artisan]:not(.cache)'))) e.push('artisan : la conclusion n\'apparaît pas');
  // en revenant sur la page, les réponses sont toujours verrouillées
  await aller(5); await aller(6);
  if (!(await p.locator('.an-objet[data-objet="0"] .hyp-carte[data-v=non]').isDisabled())) e.push('artisan : en revenant, on peut répondre à nouveau');
  // les planètes : proposer les sept paires, puis vérifier une seule fois
  await aller(9);
  if (!(await p.locator('.appli button:has-text("Je vérifie")').isDisabled())) e.push('planètes : on peut vérifier avant les sept paires');
  await p.click('.an-relie[data-metal="79"]'); await p.click('.an-relie[data-planete="47"]'); // or → Lune (on change d'avis ensuite)
  if ((await p.$$('.an-relie.an-trouve')).length) e.push('planètes : une paire est jugée avant la vérification');
  await p.click('.an-relie[data-metal="79"]'); await p.click('.an-relie[data-planete="79"]');
  for (const m of METAUX.filter((x) => x.z !== 79)) { await p.click(`.an-relie[data-metal="${m.z}"]`); await p.click(`.an-relie[data-planete="${m.z}"]`); }
  await p.click('.appli button:has-text("Je vérifie")');
  if (!/7 paires sur 7/.test(await p.textContent('.appli .q-sci'))) e.push(`planètes : bilan ${await p.textContent('.appli .q-sci')}`);
  if (!(await reussi('planetes'))) e.push('planètes : les sept paires ne font pas réussir');
  if (!(await p.locator('.an-relie[data-metal="79"]').isDisabled())) e.push('planètes : on peut encore changer après la vérification');
  // Lavoisier : la chaux a été cassée en 1808
  await aller(10);
  const iChaux = LAVOISIER.findIndex((c) => /chaux/.test(c.nom));
  await p.click(`.an-objet[data-substance="${iChaux}"] .hyp-carte[data-v=casse]`);
  if (!/1808/.test(await p.textContent(`.an-objet[data-substance="${iChaux}"] .hyp-comparaison`))) e.push('Lavoisier : la chaux ne parle pas de 1808');
  for (const [i, c] of LAVOISIER.entries()) if (i !== iChaux) await p.click(`.an-objet[data-substance="${i}"] .hyp-carte[data-v=${c.verdict}]`);
  await p.waitForTimeout(100);
  if (!(await reussi('lavoisier'))) e.push('Lavoisier : toutes les bonnes hypothèses ne font pas réussir');
  // l'échelle : marquer l'électricité garde 5 métaux
  await aller(12);
  await p.click('.texte button[data-action=elec]');
  if ((await p.$$('.an-barreau:not(.an-pale)')).length !== 5) e.push('échelle : il faudrait 5 métaux « électricité »');
  // la frise : 118 ronds, toucher le calcium
  await aller(13);
  if ((await p.$$('.an-pt')).length !== 118) e.push('frise : il faut 118 ronds');
  await p.click('.an-pt[data-z="20"]', { force: true });
  const info = await p.textContent('.at-info');
  if (!/calcium/.test(info) || !/1808/.test(info) || !/électricité/.test(info)) e.push(`frise : calcium mal décrit (${info})`);
  if (await p.getAttribute('.at-info a', 'href') !== 'livre.html?l=atomes/element&z=20&cle=atomes/element-20') e.push('frise : lien vers la fiche du calcium');
  await p.click('.texte button[data-m=electricite]');
  if ((await p.$$('.an-pt[data-m=electricite]:not(.an-pale)')).length !== 5) e.push('frise : la vague de Davy devrait garder 5 ronds');
  // l'aluminium : la fin de l'histoire = 1886, bon marché
  await aller(14);
  await p.click('.texte button[data-action=fin]');
  if (!/1886/.test(await p.textContent('.an-alu')) || !/bon marché/.test(await p.textContent('.an-jauge .actif'))) e.push('aluminium : 1886 / bon marché');
  // l'ordre : on range tout, puis on vérifie une seule fois
  await aller(15);
  await p.click('.an-evt:has-text("Davy")'); await p.click('.an-evt:has-text("Davy")'); // mis puis retiré
  if ((await p.$$('.an-ordre li')).length) e.push('ordre : retirer un moment ne marche pas');
  for (const t of ['bronze', 'Empédocle', 'béton', 'Lavoisier', 'Volta', 'Davy', 'Hall']) await p.click(`.an-evt:has-text("${t}")`);
  await p.click('.appli button:has-text("Je vérifie mon ordre")');
  if (!/7 moments sur 7/.test(await p.textContent('.appli .q-sci'))) e.push(`ordre : bilan ${await p.textContent('.appli .q-sci')}`);
  if (!(await reussi('quand'))) e.push('ordre : pas réussi');
  // un ordre faux est comparé, sans « essaie encore »
  await p.click('.appli button:has-text("Recommencer")');
  for (const t of ['Hall', 'Davy', 'Volta', 'Lavoisier', 'béton', 'Empédocle', 'bronze']) await p.click(`.an-evt:has-text("${t}")`);
  await p.click('.appli button:has-text("Je vérifie mon ordre")');
  const bilanFaux = await p.textContent('.appli .q-sci');
  if (!/sur 7 à la bonne place/.test(bilanFaux) || /essaie encore/i.test(bilanFaux)) e.push(`ordre faux : bilan ${bilanFaux}`);
  // l'élément caché : une hypothèse par matériau
  await aller(16);
  const iChaux2 = CACHES.findIndex((c) => /chaux/i.test(c.nom));
  await p.click(`.an-objet[data-cache="${iChaux2}"] .hyp-carte[data-v="20"]`);
  if (await p.getAttribute(`.an-objet[data-cache="${iChaux2}"] .hyp-comparaison a`, 'href') !== 'livre.html?l=atomes/element&z=20&cle=atomes/element-20') e.push('élément caché : lien vers le calcium');
  for (const [i, c] of CACHES.entries()) if (i !== iChaux2) await p.click(`.an-objet[data-cache="${i}"] .hyp-carte[data-v="${c.z}"]`);
  if (!(await reussi('caches'))) e.push('élément caché : pas réussi');
  // le rêve des alchimistes : la barre de l'or du LHC est la plus courte, et le texte cite 29 picogrammes
  await aller(17);
  const l = await p.$$eval('.an-barre-masse', (b) => b.map((x) => x.getBoundingClientRect().width));
  if (!(l.length === 5 && l.every((x, i) => i === 0 || x < l[i - 1]))) e.push(`masses : barres pas décroissantes ${l}`);
  if (!/29 picogrammes/.test(await p.textContent('.texte'))) e.push('rêve : 29 picogrammes absent');
  await p.click('.texte button[data-action=echelle]'); await p.waitForTimeout(200);
  if (!(await p.$('.texte [data-quand=masses]:not(.cache)'))) e.push('rêve : Montre-moi ne montre pas la conclusion');
  // l'annonce : les cinq questions
  await aller(18);
  for (const q of await p.$$('.an-question')) await q.click();
  if (!(await reussi('annonce'))) e.push('annonce : les cinq questions ne font pas réussir');
  if (!/banane/.test(await p.textContent('.appli'))) e.push('annonce : la banane manque');
  // liens vers les autres livres
  const liens = await p.$$eval('.texte a[href^="livre.html"]', (a) => a.map((x) => x.getAttribute('href')));
  for (const x of ['livre.html?l=science/etre-sur', 'livre.html?l=science/bonne-experience']) if (!liens.includes(x)) e.push(`lien manquant : ${x}`);
  await aller(7);
  if (!(await p.$('.texte a[href="livre.html?l=science/vrai-ou-utile"]'))) e.push('lien vers « Vrai ou utile ? » manquant');
  await aller(8);
  if (!(await p.$('.texte a[href="livre.html?l=science/modeles#p9"]'))) e.push('lien vers Dalton (modèles) manquant');
  return e;
}

(async () => {
  const [base, w, h, dossier] = process.argv.slice(2);
  const tailles = w ? [[+w, +h]] : [[1280, 800], [1024, 768], [800, 1200]];
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--headless=new'] });
  let total = 0;
  const toucher = async (x) => { try { if (await x.isVisible() && await x.isEnabled()) await x.click({ timeout: 800 }); } catch (e) { /* caché ou recouvert : on passe */ } };
  try {
    for (const [W, H] of tailles) {
      const p = await b.newPage({ viewport: { width: W, height: H } });
      const errs = [];
      p.on('console', (m) => { if (/favicon/.test(m.location().url || '')) return; if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); });
      p.on('pageerror', (x) => errs.push('pageerror: ' + x.message));
      p.on('requestfailed', (r) => errs.push('requête ratée: ' + r.url()));
      p.on('request', (r) => { if (!r.url().startsWith(base)) errs.push('requête hors du site : ' + r.url()); });
      await p.goto(`${base}/livre.html?l=atomes/${ID}#p1`, { waitUntil: 'networkidle' });
      await p.evaluate(() => localStorage.clear());
      const n = await p.evaluate(() => window.livre.pages.length);
      for (let i = 0; i < n; i++) {
        await p.evaluate((k) => window.livre.allerA(k), i);
        await p.waitForTimeout(200);
        const verifier = async (quand) => {
          if (await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)) errs.push(`page ${i + 1}${quand} : déborde en largeur`);
          if (await p.evaluate(() => /\bnull\b|undefined|NaN/.test(document.querySelector('.texte').textContent + document.querySelector('.appli').textContent))) errs.push(`page ${i + 1}${quand} : « null », « undefined » ou « NaN » affiché`);
        };
        await verifier('');
        for (const x of await p.$$('.texte button[data-action]')) { await toucher(x); await p.waitForTimeout(150); }
        await p.waitForTimeout(800); // les animations « Montre-moi »
        if (dossier) await p.screenshot({ path: `${dossier}/${ID}-p${i + 1}-montre-${W}x${H}.png` });
        for (const x of (await p.$$('.appli button')).slice(0, 12)) { await toucher(x); await p.waitForTimeout(50); }
        await p.waitForTimeout(300);
        await verifier(' (après les clics)');
        for (const img of await p.$$('.appli img, .texte img')) {
          const ok = await img.evaluate(async (x) => { if (!x.complete) await new Promise((r) => { x.onload = r; x.onerror = r; }); return x.naturalWidth > 0 && !!x.closest('figure')?.querySelector('figcaption .credit a'); });
          if (!ok) errs.push(`page ${i + 1} : image sans fichier ou sans crédit`);
        }
        if (dossier) await p.screenshot({ path: `${dossier}/${ID}-p${i + 1}-${W}x${H}.png` });
      }
      if (W === 1280) { try { errs.push(...await gestes(p)); } catch (x) { errs.push(`gestes : ${x.message.split('\n')[0]}`); } }
      console.log(`${W}×${H} ${ID} (${n} pages) : ${errs.length ? errs.join(' | ') : 'aucune erreur'}`);
      total += errs.length;
      await p.close();
    }
  } finally { await b.close(); }
  console.log(total ? `${total} erreur(s)` : 'aucune erreur');
  process.exit(total ? 1 : 0);
})();
