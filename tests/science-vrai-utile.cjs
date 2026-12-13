// SPDX-License-Identifier: LGPL-3.0-or-later
// Parcourt chaque page du livre « Vrai ou utile ? » (rayon Faire de la science) : clique chaque « Montre-moi »,
// les boutons de l'appli, bouge les curseurs, et relève les erreurs de la console. Puis joue les vrais gestes
// (le défi des 10 %, le jeu de tri, la semaine sans relativité).
// usage : node tests/science-vrai-utile.cjs http://127.0.0.1:8847 [largeur hauteur] [dossier-captures]
//         (sans largeur : les trois tailles 1280×800, 1024×768, 800×1200)
const { chromium } = require('playwright');
const ID = 'vrai-ou-utile';

async function gestes(p) {
  const e = [];
  const aller = async (k) => { await p.evaluate((i) => window.livre.allerA(i), k); await p.waitForTimeout(200); };
  await p.evaluate(() => localStorage.clear());
  // page 1 : les trois questions
  await aller(0);
  await p.click('.texte button[data-action=tout]');
  if (!(await p.evaluate(() => 'bus' in window.livre.reussites()))) e.push('plan du bus : les trois questions ne réussissent pas');
  if (!(await p.isVisible('.texte [data-quand=deuxQuestions]'))) e.push('plan du bus : l\'encadré n\'apparaît pas');
  // page 3 : l'exemple du bateau → 6 m cachés
  await aller(2);
  await p.click('.texte button[data-action=exemple]');
  if (!/caché derrière la mer\s*6 m/.test(await p.textContent('.vu-zone-terre'))) e.push('bateau : 6 m cachés attendus');
  // page 4 : la boule se trompe de 14 km aux pôles
  await aller(3);
  if (!/14 km/.test(await p.textContent('.vu-table'))) e.push('GPS : 14 km attendus');
  // page 5 : la voiture
  await aller(4);
  await p.click('.texte button[data-action=voiture]');
  if (!/0,000 000 000 000 73 %/.test(await p.textContent('.vu-panneau'))) e.push(`voiture : écart attendu 0,000 000 000 000 73 % (${await p.textContent('.vu-ecart')})`);
  // page 6 : le défi des 10 %
  await aller(5);
  const ok = await p.evaluate(() => { const c = document.querySelector('.vu-curseur'); c.value = 812; c.dispatchEvent(new Event('input', { bubbles: true })); return 'dix' in window.livre.reussites(); });
  if (!ok) e.push('défi des 10 % : le curseur à 812 ne réussit pas');
  // page 7 : les étapes du graphique
  await aller(6);
  for (const k of [1, 2, 3, 4]) await p.click(`.texte button[data-action=e${k}]`);
  if (!(await p.isVisible('.texte [data-quand=etape4]'))) e.push('graphique : l\'étape 4 ne montre pas l\'explication');
  // page 8 : une semaine sans relativité → 80 km
  await aller(7);
  await p.click('.texte button[data-action=semaine]');
  if (!/80 km/.test(await p.textContent('.vu-carte-gps + .grands-sci'))) e.push('GPS : 80 km attendus après une semaine');
  await p.click('.texte button[data-action=corriger]');
  if (!/corrigée/.test(await p.textContent('.vu-carte-gps + .grands-sci'))) e.push('GPS : la correction ne s\'affiche pas');
  // page 12 : le jeu de tri, tout juste → réussi ; tout « trop compliqué » → raté
  await aller(11);
  await p.evaluate(() => window.livre.app.tri.toutBien());
  if (!(await p.evaluate(() => 'tri' in window.livre.reussites()))) e.push('tri : tout juste ne réussit pas');
  await p.evaluate(() => localStorage.clear());
  await aller(10); await aller(11);
  for (let k = 0; k < 11; k++) {
    const bs = await p.$$('.vu-tri .pari-sci');
    await bs[bs.length - 1].click();
    await p.click('.vu-tri button:has-text("Tâche suivante")');
  }
  const fin = await p.textContent('.vu-tri');
  if (!/points sur 22/.test(fin) || (await p.evaluate(() => 'tri' in window.livre.reussites()))) e.push(`tri : toujours le plus compliqué ne devrait pas réussir (${fin.slice(0, 80)})`);
  // liens vers le livre des modèles
  await aller(9);
  const liens = await p.$$eval('.appli a.bouton', (as) => as.map((a) => a.getAttribute('href')));
  if (liens.join() !== 'livre.html?l=science/modeles#p9,livre.html?l=science/modeles#p12,livre.html?l=science/modeles#p13') e.push(`liens atomes : ${liens}`);
  await aller(12);
  if (!(await p.$('.texte a[href="livre.html?l=science/atelier-machines"]'))) e.push('lien vers l\'atelier des machines absent');
  return e;
}

(async () => {
  const [base, w, h, dossier] = process.argv.slice(2);
  const tailles = w ? [[+w, +h]] : [[1280, 800], [1024, 768], [800, 1200]];
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--headless=new'] });
  let total = 0;
  const toucher = async (x) => { try { if (await x.isVisible() && await x.isEnabled()) await x.click({ timeout: 800 }); } catch (e) { /* caché ou recouvert : on passe */ } };
  const affichageCasse = () => /\bnull\b|undefined|NaN|Infinity/.test(document.querySelector('.texte').textContent + document.querySelector('.appli').textContent);
  try {
    for (const [W, H] of tailles) {
      const p = await b.newPage({ viewport: { width: W, height: H } });
      const errs = [];
      p.on('console', (m) => { if (/favicon/.test(m.location().url || '')) return; if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); });
      p.on('pageerror', (x) => errs.push('pageerror: ' + x.message));
      p.on('requestfailed', (r) => errs.push('requête ratée: ' + r.url()));
      p.on('request', (r) => { if (!r.url().startsWith(base) && !r.url().startsWith('data:')) errs.push(`requête vers l'extérieur : ${r.url()}`); });
      await p.goto(`${base}/livre.html?l=science/${ID}#p1`, { waitUntil: 'networkidle' });
      await p.evaluate(() => localStorage.clear());
      const n = await p.evaluate(() => window.livre.pages.length);
      for (let i = 0; i < n; i++) {
        await p.evaluate((k) => window.livre.allerA(k), i);
        await p.waitForTimeout(150);
        if (await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)) errs.push(`page ${i + 1} : déborde en largeur`);
        if (await p.evaluate(affichageCasse)) errs.push(`page ${i + 1} : « null », « undefined », « NaN » ou « Infinity » affiché`);
        for (const x of await p.$$('.texte button[data-action]')) { await toucher(x); await p.waitForTimeout(150); }
        if (dossier) await p.screenshot({ path: `${dossier}/${ID}-p${i + 1}-montre-${W}x${H}.png` });
        for (const x of (await p.$$('.appli button')).slice(0, 16)) { await toucher(x); await p.waitForTimeout(60); }
        for (const r of await p.$$('.appli input[type=range]')) {
          for (const v of [await r.getAttribute('min'), await r.getAttribute('max')]) { try { await r.fill(v); } catch (x) { /* */ } }
        }
        await p.waitForTimeout(300);
        if (await p.evaluate(affichageCasse)) errs.push(`page ${i + 1} (après les clics) : « null », « undefined », « NaN » ou « Infinity » affiché`);
        if (await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)) errs.push(`page ${i + 1} (après les clics) : déborde en largeur`);
        if (dossier) await p.screenshot({ path: `${dossier}/${ID}-p${i + 1}-${W}x${H}.png` });
      }
      try { errs.push(...await gestes(p)); } catch (x) { errs.push(`gestes : ${x.message.split('\n')[0]}`); }
      console.log(`${W}×${H} ${ID} (${n} pages) : ${errs.length ? errs.join(' | ') : 'aucune erreur'}`);
      total += errs.length;
      await p.close();
    }
  } finally { await b.close(); }
  console.log(total ? `${total} erreur(s)` : 'aucune erreur');
  process.exit(total ? 1 : 0);
})();
