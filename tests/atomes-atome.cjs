// SPDX-License-Identifier: LGPL-3.0-or-later
// Parcourt chaque page du livre « C'est quoi, un atome ? » (rayon Atomes) : clique chaque « Montre-moi »,
// les boutons de l'appli, et relève les erreurs de la console, les débordements et les « NaN ».
// Puis joue les vrais gestes : le pari du zoom, les particules, la balance, le constructeur et ses défis,
// les électrons du dehors, tous les niveaux de « qui se tient la main ».
// usage : node tests/atomes-atome.cjs http://127.0.0.1:8874 [largeur hauteur] [dossier-captures]
//         (sans largeur : les trois tailles 1280×800, 1024×768 tactile, 800×1200)
const { chromium } = require('playwright');
const A_EVITER = ['Solution', 'Remplir']; // le bouton 💡 ne compte pas ; l'animation est testée à part

async function gestes(p) {
  const e = [];
  const aller = async (k) => { await p.evaluate((i) => window.livre.allerA(i), k); await p.waitForTimeout(250); };
  const reussi = (cle) => p.evaluate((c) => c in window.livre.reussites(), cle);
  const clic = async (sel) => { await p.locator(sel).first().click(); await p.waitForTimeout(60); };
  await p.evaluate(() => localStorage.clear());
  await p.reload({ waitUntil: 'networkidle' });

  // le pari du zoom : 7 fois, puis le zoom va jusqu'à l'atome
  await aller(1);
  await clic('.texte button[data-action=pari][data-n="7"]');
  await p.waitForTimeout(2500);
  if (!(await reussi('zoom'))) e.push('zoom : le pari ne mène pas à l\'atome');
  if (!/100 picomètres/.test(await p.textContent('.atm-largeur'))) e.push(`zoom : fenêtre finale ${await p.textContent('.atm-largeur')}`);
  // zoomer à la main jusqu'au noyau
  await aller(0);
  for (let k = 0; k < 12; k++) { await clic('.appli button:has-text("Zoomer")'); await p.waitForTimeout(350); }
  if (!/noyau/.test(await p.textContent('.atm-voit'))) e.push('zoom : le noyau n\'est pas au bout');
  if (!(await p.locator('.appli button:has-text("Zoomer")').isDisabled())) e.push('zoom : on peut zoomer au-delà du noyau');

  // le cheveu : un million
  await aller(2);
  await clic('.texte button[data-n=million]');
  if (!/un million/.test(await p.textContent('.texte [data-quand=cheveu]'))) e.push('cheveu : la réponse n\'apparaît pas');
  await clic('.atm-objet:has-text("grain")');
  if (!/10\s000\s000 atomes/.test((await p.textContent('.atm-resultat')).replace(/[  ]/g, ' '))) e.push(`combien : grain → ${await p.textContent('.atm-resultat')}`);

  // les particules : un proton, un neutron, un électron
  await aller(4);
  for (const t of ['proton', 'neutron', 'electron']) await p.locator(`.atm-atome .atm-${t}`).first().click({ force: true });
  if (!(await reussi('particules'))) e.push('particules : pas trouvées');

  // la balance : 1 000 + 8 × 100 + 3 × 10 + 6 × 1 = 1 836
  await aller(5);
  await clic('.appli button:has-text("+ 1 000")');
  for (let k = 0; k < 8; k++) await clic('.appli button:has-text("+ 100")');
  for (let k = 0; k < 3; k++) await clic('.appli button:has-text("+ 10"):not(:has-text("+ 100")):not(:has-text("+ 1 000"))');
  for (let k = 0; k < 6; k++) await clic('.appli .rangee button >> text="+ 1"');
  if (!(await reussi('balance'))) e.push(`balance : pas droite (${await p.textContent('.atm-compte')})`);

  // la frise : chaque carte a son texte (comment / ce que ça change), la photo du savant (créditée, agrandissable) et le dessin du modèle
  await aller(await p.evaluate(() => window.livre.pages.findIndex((x) => x.titre === 'Qui a trouvé quoi ?')));
  const ans = ['1897', '1911', '1920', '1932'];
  for (let i = 0; i < ans.length; i++) {
    await p.locator(`.atm-frise-pt[data-i="${i}"]`).click({ force: true });
    await p.waitForTimeout(120);
    const c = await p.evaluate(() => { const x = document.querySelector('.atm-carte-frise'); const img = x.querySelector('.atm-frise-tete img'); return {
      t: x.textContent, img: !!img && img.complete && img.naturalWidth > 0, credit: !!x.querySelector('figcaption .credit a[href*="commons.wikimedia.org"]'),
      dessin: !!x.querySelector('.atm-frise-dessin svg circle'), lien: !!x.querySelector('a[href^="livre.html?l=science/modeles#p"]'), sources: x.querySelectorAll('a.source-sci').length,
      deborde: x.scrollWidth > x.clientWidth + 1 }; });
    if (!c.t.includes(ans[i]) || !/Comment il l'a trouvé/.test(c.t) || !/Ce que ça change/.test(c.t)) e.push(`frise ${ans[i]} : texte incomplet`);
    if (!c.img || !c.credit) e.push(`frise ${ans[i]} : photo ou crédit absent`);
    if (!c.dessin) e.push(`frise ${ans[i]} : pas de dessin du modèle`);
    if (!c.lien) e.push(`frise ${ans[i]} : pas de lien vers « Tous les modèles sont faux… »`);
    if (c.sources < 3) e.push(`frise ${ans[i]} : ${c.sources} sources seulement`);
    if (c.deborde) e.push(`frise ${ans[i]} : la carte déborde`);
  }
  await p.locator('.atm-frise-tete img').click();
  if (!(await p.isVisible('.zoom-image .zoom-image-credit'))) e.push('frise : la photo ne s\'ouvre pas en grand avec son crédit');
  await p.keyboard.press('Escape');

  // le constructeur : régler par les boutons + et −
  const regler = async (cible) => {
    for (const [k, nom] of [['p', 'proton'], ['n', 'neutron'], ['e', 'électron']]) {
      for (let g = 0; g < 40; g++) {
        const v = await p.evaluate((c) => window.livre.app.etatAtome[c], k);
        if (v === cible[k]) break;
        await p.click(`.appli button[aria-label="${v < cible[k] ? 'ajouter' : 'enlever'} un ${nom}"]`);
      }
    }
  };
  await aller(7);
  await regler({ p: 6, n: 6, e: 6 });
  if (!/carbone/.test(await p.textContent('.atm-resultat'))) e.push('constructeur : 6 protons ne donnent pas du carbone');
  if (!(await p.isVisible('.texte [data-quand=carbone]'))) e.push('constructeur : le défi carbone ne s\'affiche pas');
  await aller(8);
  await regler({ p: 11, n: 12, e: 10 });
  if (!(await reussi('ion'))) e.push('ion : le sodium +1 n\'est pas reconnu');
  if (!/ion positif \(\+1\)/.test(await p.textContent('.atm-resultat'))) e.push('ion : « ion positif (+1) » non affiché');
  await aller(10);
  await regler({ p: 2, n: 2, e: 2 });
  await regler({ p: 8, n: 8, e: 8 });
  await regler({ p: 17, n: 18, e: 18 });
  if (!(await reussi('constructeur'))) e.push(`défis du constructeur : ${await p.textContent('.atm-defis')}`);

  // les couches : le sodium rempli électron par électron
  await aller(11);
  await clic('.texte button[data-action=remplir]');
  await p.waitForTimeout(11 * 450 + 600);
  if (!/2 \+ 8 \+ 1/.test(await p.textContent('.atm-resultat'))) e.push(`couches : sodium ${await p.textContent('.atm-resultat')}`);
  // un seul électron dehors : H, Li, Na, K
  await aller(12);
  for (const z of [1, 3, 11, 19]) await clic(`.atm-mini-case[data-z="${z}"]`);
  if (!(await reussi('un-dehors'))) e.push('électrons du dehors : les 4 ne sont pas trouvés');

  // le jeu : tous les niveaux, avec les vrais touchers
  await aller(15);
  const nb = await p.$$eval('.atm-niveaux button', (b) => b.length);
  for (let i = 0; i < nb; i++) {
    await p.locator('.atm-niveaux button').nth(i).click();
    const sol = await p.evaluate(async () => { const C = await import('./rayons/atomes/atome/calculs.js'); return C.resoudre(C.NIVEAUX[window.livre.app.jeuEtat.i].atomes); });
    for (const l of sol) for (let k = 0; k < l.n; k++) {
      await p.locator(`.atm-pion[data-i="${l.a}"]`).click({ force: true });
      await p.locator(`.atm-pion[data-i="${l.b}"]`).click({ force: true });
    }
    if (!/Bravo/.test(await p.textContent('.atm-resultat'))) e.push(`jeu, niveau ${i + 1} : pas réussi`);
  }
  if (!(await reussi('mains'))) e.push('jeu : tous les niveaux ne sont pas comptés');
  // défaire un trait : toucher le trait
  await p.locator('.atm-lien').first().click({ force: true });
  if (/Bravo/.test(await p.textContent('.atm-resultat'))) e.push('jeu : toucher un trait ne le défait pas');

  // donner : le sodium devient +1, le chlore −1
  await aller(17);
  await clic('.texte button[data-action=donne]');
  const t = await p.textContent('.appli');
  if (!/ion positif \(\+1\)/.test(t) || !/ion négatif \(−1\)/.test(t)) e.push('donner : les ions ne s\'affichent pas');

  // le bilan : toutes les réussites cochées
  await aller(19);
  const coches = await p.$$eval('.atm-bilan li.fait', (l) => l.length);
  if (coches !== 7) e.push(`bilan : ${coches} réussites sur 7`);

  // les liens vers les autres livres
  const liens = await p.evaluate(() => { const r = []; for (let i = 0; i < window.livre.pages.length; i++) { window.livre.allerA(i); r.push(...[...document.querySelectorAll('.texte a[href]')].map((a) => a.getAttribute('href'))); } return [...new Set(r)]; });
  for (const attendu of ['gros-livres/atelier-chimie/#atomes', 'gros-livres/atelier-chimie/#molecules', 'livre.html?l=science/modeles#p12', 'livre.html?l=science/vrai-ou-utile', 'livre.html?l=robots/semi-conducteurs#p3', 'livre.html?l=atomes/materiaux-anciens#p9', 'livre.html?l=atomes/tableau#p4']) {
    if (!liens.includes(attendu)) e.push(`lien absent : ${attendu}`);
  }
  for (const l of liens.filter((x) => x.startsWith('livre.html'))) {
    const r = await p.request.get(new URL(l.replace(/#.*/, ''), p.url()).href.replace(/livre\.html\?l=([a-z-]+)\/([a-z0-9-]+).*/, 'rayons/$1/livres/$2.js'));
    if (!r.ok()) e.push(`lien vers un livre absent : ${l}`);
  }
  return e;
}

(async () => {
  const [base, w, h, dossier] = process.argv.slice(2);
  const tailles = w ? [[+w, +h, false]] : [[1280, 800, false], [1024, 768, true], [800, 1200, false]];
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--headless=new'] });
  let total = 0;
  const toucher = async (x) => { try { if (await x.isVisible() && await x.isEnabled()) await x.click({ timeout: 800 }); } catch (e) { /* caché ou recouvert : on passe */ } };
  try {
    for (const [W, H, tactile] of tailles) {
      const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: tactile, isMobile: false });
      const p = await ctx.newPage();
      const errs = [];
      p.on('console', (m) => { if (/favicon/.test(m.location().url || '')) return; if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); });
      p.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
      p.on('requestfailed', (r) => errs.push('requête ratée: ' + r.url()));
      await p.goto(`${base}/livre.html?l=atomes/atome#p1`, { waitUntil: 'networkidle' });
      const n = await p.evaluate(() => window.livre.pages.length);
      for (let i = 0; i < n; i++) {
        await p.evaluate((k) => window.livre.allerA(k), i);
        await p.waitForTimeout(200);
        if (await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)) errs.push(`page ${i + 1} : déborde en largeur`);
        if (dossier) await p.screenshot({ path: `${dossier}/atome-p${i + 1}-${W}x${H}.png` });
        for (const x of await p.$$('.texte button[data-action]')) { await toucher(x); await p.waitForTimeout(150); }
        for (const x of (await p.$$('.appli button')).slice(0, 14)) {
          const t = (await x.textContent()) || '';
          if (A_EVITER.some((m) => t.includes(m))) continue;
          await toucher(x); await p.waitForTimeout(60);
        }
        await p.waitForTimeout(300);
        if (await p.evaluate(() => /\bnull\b|undefined|NaN/.test(document.querySelector('.texte').textContent + document.querySelector('.appli').textContent))) errs.push(`page ${i + 1} : « null », « undefined » ou « NaN » affiché`);
        if (await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)) errs.push(`page ${i + 1} (après les clics) : déborde en largeur`);
        for (const img of await p.$$('.appli img, .texte img')) {
          const ok = await img.evaluate(async (x) => { if (!x.complete) await new Promise((r) => { x.onload = r; x.onerror = r; }); return x.naturalWidth > 0 && !!x.closest('figure')?.querySelector('figcaption .credit a'); });
          if (!ok) errs.push(`page ${i + 1} : image sans fichier ou sans crédit`);
        }
        // les boutons de l'appli sont assez gros pour un doigt
        const petits = await p.$$eval('.appli button', (bs) => bs.filter((x) => x.offsetParent && x.getBoundingClientRect().height < 40).map((x) => x.textContent.trim()));
        if (petits.length) errs.push(`page ${i + 1} : boutons trop petits (${petits.slice(0, 3).join(', ')})`);
      }
      try { errs.push(...await gestes(p)); } catch (x) { errs.push(`gestes : ${x.message.split('\n')[0]}`); }
      console.log(`${W}×${H}${tactile ? ' tactile' : ''} (${n} pages) : ${errs.length ? errs.join(' | ') : 'aucune erreur'}`);
      total += errs.length;
      await ctx.close();
    }
  } finally { await b.close(); }
  console.log(total ? `${total} erreur(s)` : 'aucune erreur');
  process.exit(total ? 1 : 0);
})();
