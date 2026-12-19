// SPDX-License-Identifier: LGPL-3.0-or-later
// Parcourt chaque page des trois livres de la planche « Mesurer et modéliser » (rayon Faire de la science) :
// clique chaque « Montre-moi », chaque pari, les boutons de l'appli, et relève les erreurs de la console.
// Puis joue les vrais gestes : le feu vert, le chronomètre, le tir sur l'or, les défis.
// usage : node tests/science-modeles.cjs http://127.0.0.1:8822 [largeur hauteur] [dossier-captures]
//         (sans largeur : les trois tailles 1280×800, 1024×768, 800×1200)
const { chromium } = require('playwright');
const LIVRES = ['mesurer', 'modeles', 'intuitions'];
const A_EVITER = ['Effacer', 'Ajouter', 'Prêt', 'Top', 'Touche pour', 'Attends', 'VITE', 'Trop tôt']; // gestes testés à part

async function gestes(p, id) {
  const e = [];
  const aller = async (k) => { await p.evaluate((i) => window.livre.allerA(i), k); await p.waitForTimeout(200); };
  if (id === 'mesurer') {
    await p.evaluate(() => localStorage.clear());
    // le feu vert : attendre le vert puis toucher, 3 fois ; un faux départ n'est pas compté
    await aller(5);
    await p.click('.feu-sci'); await p.waitForTimeout(100); await p.click('.feu-sci'); // faux départ
    if (!/Trop tôt/.test(await p.textContent('.feu-sci'))) e.push('feu vert : le faux départ n\'est pas signalé');
    for (let k = 0; k < 3; k++) {
      await p.click('.feu-sci');
      await p.waitForSelector('.feu-sci.vert', { timeout: 6000 });
      await p.waitForTimeout(50); await p.click('.feu-sci');
    }
    const n = await p.evaluate(() => window.livre.lire('reactions', []).length);
    if (n !== 3) e.push(`feu vert : ${n} essais gardés au lieu de 3`);
    // le chronomètre : Prêt, Top au départ, Top à l'arrivée
    await aller(1);
    await p.click('.appli button:has-text("Prêt")');
    await p.waitForFunction(() => window.livre.app.chrono.etat.phase === 'chute', null, { timeout: 6000 });
    await p.click('.gros-top'); await p.waitForTimeout(500); await p.click('.gros-top');
    const c = await p.evaluate(() => window.livre.lire('chutes', []));
    if (c.length !== 1 || !(c[0] > 0.2 && c[0] < 2)) e.push(`chronomètre : mesure gardée ${JSON.stringify(c)}`);
    // la mesure bizarre : toucher la bonne la barre
    await aller(4);
    await p.click('.texte button[data-action=trouver]');
    if ((await p.$$('.mesure-btn.barree')).length !== 1) e.push('mesure bizarre : pas barrée');
    // la barre d'erreur : l'exemple réussit
    await aller(8);
    await p.click('.texte button[data-action=exemple]');
    if (!(await p.evaluate(() => 'barre' in window.livre.reussites()))) e.push('barre d\'erreur : l\'exemple ne réussit pas');
  }
  if (id === 'modeles') {
    await p.evaluate(() => localStorage.clear());
    await aller(2);
    await p.click('.texte button[data-action=preparer]');
    await p.click('.boite-pari-sci .hyp-carte[data-v=racine]'); await p.click('.boite-pari-sci .hyp-verrou');
    await p.waitForSelector('.boite-pari-sci .hyp-comparaison');
    if (!(await p.evaluate(() => 'pendule' in window.livre.reussites()))) e.push('pendule : parier sur la racine devrait gagner');
    await aller(4);
    await p.click('.boite-pari-sci .hyp-carte[data-v=regle]'); await p.click('.boite-pari-sci .hyp-verrou');
    await p.waitForSelector('.boite-pari-sci .hyp-comparaison');
    if (!(await p.$('.point-vrai'))) e.push('serpent : les jours 7 et 8 ne sont pas montrés');
    await aller(5);
    const g = await p.evaluate(() => { const C = window.livre.app.scarabees.compte; return C.findIndex((c, k) => 2 * 2 ** k > 2 * c); });
    await p.fill('[data-hypothese-id=scarabees] .hyp-champ', String(g)); await p.press('[data-hypothese-id=scarabees] .hyp-champ', 'Enter');
    await p.click('[data-hypothese-id=scarabees] .hyp-verrou');
    await p.waitForSelector('[data-hypothese-id=scarabees] .hyp-comparaison');
    if (!(await p.evaluate(() => 'scarabees' in window.livre.reussites()))) e.push('scarabées : le défi n\'est pas réussi');
    await aller(10);
    await p.click('.texte button[data-action=tirer]');
    const t = await p.evaluate(() => ({ th: window.livre.app.rutherford.etat.tirs.thomson.filter((x) => Math.abs(x.angle) > Math.PI / 2).length, ru: window.livre.app.rutherford.etat.tirs.rutherford.length }));
    if (t.th !== 0 || t.ru !== 50) e.push(`Rutherford : ${JSON.stringify(t)}`);
    await aller(11);
    for (const b of await p.$$('.appli .rangee button')) await b.click();
    if (!(await p.evaluate(() => 'bohr' in window.livre.reussites()))) e.push('Bohr : les 4 couleurs ne sont pas trouvées');
    // liens vers l'atelier de chimie et la fiche
    await aller(7);
    const lego = await p.getAttribute('a.bouton[href*="atelier-chimie"]', 'href');
    if (lego !== 'gros-livres/atelier-chimie/#atomes') e.push(`lien Lego d'atomes : ${lego}`);
  }
  if (id === 'intuitions') {
    await p.evaluate(() => localStorage.clear());
    await aller(5);
    if (!(await p.locator('.appli button:has-text("Étape suivante")').isDisabled())) e.push('scarabées dorés : on compte avant d\'avoir parié');
    await p.click('.boite-pari-sci .hyp-carte[data-v="8"]'); await p.click('.boite-pari-sci .hyp-raison >> nth=1'); await p.click('.boite-pari-sci .hyp-verrou');
    await p.waitForSelector('.boite-pari-sci .hyp-comparaison');
    for (let k = 0; k < 3; k++) await p.click('.appli button:has-text("Étape suivante")');
    if (!/108/.test(await p.textContent('.corps-sci > .q-sci'))) e.push('scarabées dorés : 108 bips attendus');
    await aller(6);
    await p.fill('input[aria-label="nombre de bips en tout"]', '116');
    await p.fill('input[aria-label="nombre de dorés parmi les bips"]', '18');
    await p.click('.appli button:has-text("Vérifier")');
    if (!(await p.evaluate(() => 'dores' in window.livre.reussites()))) e.push('défi des scarabées dorés : 116 et 18 refusés');
    await aller(4);
    await p.click('.boite-pari-sci .hyp-carte[data-v=cm]'); await p.click('.boite-pari-sci .hyp-verrou');
    await p.waitForSelector('.boite-pari-sci .hyp-comparaison');
    if (!/62,8 cm/.test(await p.textContent('.corps-sci > .q-sci'))) e.push('ficelle : 62,8 cm attendu');
    await aller(0);
    if (!(await p.textContent('.liste-paris')).includes('✔️')) e.push('tableau des paris : le pari de la ficelle n\'apparaît pas');
  }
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
      for (const id of LIVRES) {
        const p = await b.newPage({ viewport: { width: W, height: H } });
        const errs = [];
        p.on('console', (m) => { if (/favicon/.test(m.location().url || '')) return; if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); });
        p.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
        p.on('requestfailed', (r) => errs.push('requête ratée: ' + r.url()));
        await p.goto(`${base}/livre.html?l=science/${id}#p1`, { waitUntil: 'networkidle' });
        const n = await p.evaluate(() => window.livre.pages.length);
        for (let i = 0; i < n; i++) {
          await p.evaluate((k) => window.livre.allerA(k), i);
          await p.waitForTimeout(150);
          if (await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)) errs.push(`page ${i + 1} : déborde en largeur`);
          if (await p.evaluate(() => /\bnull\b|undefined|NaN/.test(document.querySelector('.texte').textContent + document.querySelector('.appli').textContent))) errs.push(`page ${i + 1} : « null », « undefined » ou « NaN » affiché`);
          for (const x of await p.$$('.texte button[data-action]')) { await toucher(x); await p.waitForTimeout(150); }
          const paris = await p.$$('.boite-pari-sci button');
          if (paris.length) { await toucher(paris[0]); await p.waitForTimeout(150); }
          for (const x of (await p.$$('.appli button')).slice(0, 14)) {
            const t = (await x.textContent()) || '';
            if (A_EVITER.some((m) => t.includes(m))) continue;
            await toucher(x); await p.waitForTimeout(60);
          }
          for (const x of (await p.$$('.appli .col-sci, .appli .zone-gen, .appli .graphe-sci circle')).slice(0, 4)) await toucher(x);
          for (const r of await p.$$('.appli input[type=range]')) { try { await r.fill(await r.getAttribute('max')); } catch (e) { /* */ } }
          await p.waitForTimeout(400);
          if (await p.evaluate(() => /\bnull\b|undefined|NaN/.test(document.querySelector('.texte').textContent + document.querySelector('.appli').textContent))) errs.push(`page ${i + 1} (après les clics) : « null », « undefined » ou « NaN » affiché`);
          for (const img of await p.$$('.appli img, .texte img')) {
            const ok = await img.evaluate(async (x) => { if (!x.complete) await new Promise((r) => { x.onload = r; x.onerror = r; }); return x.naturalWidth > 0 && !!x.closest('figure')?.querySelector('figcaption .credit a'); });
            if (!ok) errs.push(`page ${i + 1} : image sans fichier ou sans crédit`);
          }
          if (dossier) await p.screenshot({ path: `${dossier}/${id}-p${i + 1}-${W}x${H}.png` });
        }
        if (W === 1280) { try { errs.push(...await gestes(p, id)); } catch (x) { errs.push(`gestes : ${x.message.split('\n')[0]}`); } }
        console.log(`${W}×${H} ${id} (${n} pages) : ${errs.length ? errs.join(' | ') : 'aucune erreur'}`);
        total += errs.length;
        await p.close();
      }
    }
  } finally { await b.close(); }
  console.log(total ? `${total} erreur(s)` : 'aucune erreur');
  process.exit(total ? 1 : 0);
})();
