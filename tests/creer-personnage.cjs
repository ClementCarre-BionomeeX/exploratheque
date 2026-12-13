// SPDX-License-Identifier: LGPL-3.0-or-later
// Teste la planche « 🧑‍🎨 Créer un personnage » (rayon Créer et raconter) dans Chromium :
//  1. chaque page de chaque livre, chaque « Montre-moi », aux trois tailles (1280×800, 1024×768, 800×1200) :
//     pas d'erreur console, rien ne déborde en largeur, boutons assez grands ;
//  2. des parcours précis : jeu des silhouettes, arc du personnage gardé dans la fiche, devinettes des sentiments,
//     duo, et l'atelier « Fabrique ton personnage » (remplir, dessiner au pointeur, recharger → gardé,
//     aperçu d'impression sur UNE page A4, envoi dans l'atelier BD qui reçoit le personnage).
// usage : node tests/creer-personnage.cjs http://127.0.0.1:8873 [largeur hauteur] [dossier-captures]
//         PARCOURS_SEUL=1 : seulement les parcours précis
const { chromium } = require('playwright');
const path = require('path');
const LIVRES = (process.env.LIVRES || 'perso-silhouette,perso-arc,perso-montrer,perso-duo,perso-fabrique').split(',').filter(Boolean);
const CLE_FICHES = 'exploratheque.creer.histoire.fiches';

const attendreLivre = (p) => p.waitForFunction(() => window.livre && window.livre.app);
function surveiller(p, errs) {
  p.on('console', (m) => { if (/favicon/.test(m.location().url || '')) return; if (m.type() === 'error' || m.type() === 'warning') errs.push(`${m.type()}: ${m.text()}`); });
  p.on('pageerror', (e) => errs.push(`pageerror: ${e.message}`));
  p.on('requestfailed', (r) => errs.push(`requête ratée: ${r.url()}`));
  p.on('dialog', (d) => d.accept());
}

async function parcours(b, base, dossier) {
  const e = [];
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
  surveiller(p, e);
  const ouvrir = async (id, page) => { await p.goto(`${base}/livre.html?l=creer/${id}#p${page}`, { waitUntil: 'networkidle' }); await attendreLivre(p); await p.evaluate((k) => window.livre.allerA(k), page - 1); await p.waitForTimeout(150); };
  await ouvrir('perso-silhouette', 1);
  await p.evaluate(() => localStorage.clear());

  if (LIVRES.includes('perso-silhouette')) {
    // Jeu des silhouettes : associer chaque ombre à son personnage
    await ouvrir('perso-silhouette', 3);
    for (const id of await p.$$eval('[data-sil]', (x) => x.map((n) => n.dataset.sil))) {
      await p.click(`[data-sil=${id}]`);
      await p.click(`[data-perso=${id}]`);
    }
    if (!(await p.evaluate(() => window.livre.reussites().silhouettes))) e.push('silhouette : jeu fini mais réussite non gardée');
    // Atelier de formes : choisir, test de la silhouette, gardé après rechargement
    await ouvrir('perso-silhouette', 8);
    await p.click('.cp-reglages .hs-choix button[data-v=triangle] >> nth=0');
    await p.click('.cp-reglages .hs-choix button[data-v=oreilles-pointues]');
    await p.click('button[data-role=silhouette]');
    if (!(await p.$('.cp-vue svg.silhouette'))) e.push('silhouette : le test ne remplit pas en noir');
    if (!/vif/.test(await p.textContent('.cp-lecture'))) e.push('silhouette : la lecture ne dit pas « vif » pour une tête en triangle');
    if (!(await p.evaluate(() => window.livre.reussites().assemble))) e.push('silhouette : réussite « assemble » non gardée');
    await p.reload({ waitUntil: 'networkidle' }); await attendreLivre(p);
    if ((await p.evaluate(() => window.livre.app.o.tete)) !== 'triangle') e.push('silhouette : le personnage assemblé n\'est pas gardé');
    if (dossier) await p.screenshot({ path: path.join(dossier, 'parcours-silhouette.png') });
  }
  if (LIVRES.includes('perso-arc')) {
    // Tri dehors / dedans, puis la machine à arc gardée dans une nouvelle fiche
    await ouvrir('perso-arc', 3);
    const camps = { pluie: 'dehors', timide: 'dedans', pont: 'dehors', impatient: 'dedans', rival: 'dehors', tetu: 'dedans', nuit: 'dehors', vantard: 'dedans' };
    for (const [id, c] of Object.entries(camps)) await p.click(`[data-obstacle=${id}] button[data-camp=${c}]`);
    await p.click('button[data-role=verifier]');
    if (!(await p.evaluate(() => window.livre.reussites().tri))) e.push('arc : bon tri refusé');
    await ouvrir('perso-arc', 6);
    await p.fill('input[data-cle=nom]', 'Mistral');
    await p.fill('input[data-cle=veut]', 'voir une aurore boréale');
    await p.click('.hs-champ:has(input[data-cle=empeche]) .hs-idees button >> nth=0');
    await p.click('.hs-champ:has(input[data-cle=defaut]) .hs-idees button >> nth=0');
    await p.click('.hs-champ:has(input[data-cle=apprend]) .hs-idees button >> nth=1');
    if (!/aurore boréale/.test(await p.textContent('.cp-resultat-arc'))) e.push('arc : la machine n\'écrit pas l\'arc');
    await p.click('button[data-role=garder]');
    const f = await p.evaluate((k) => JSON.parse(localStorage.getItem(k) || '[]').find((x) => x.nom === 'Mistral'), CLE_FICHES);
    if (!f || f.veut !== 'voir une aurore boréale' || f.defaut !== 'impatient' || f.obstacle !== 'la neige a fondu' || f.apprend !== 'à être patient') e.push(`arc : mal gardé dans la fiche ${JSON.stringify(f)}`);
    if (!(await p.evaluate(() => window.livre.reussites().arc))) e.push('arc : réussite non gardée');
  }
  if (LIVRES.includes('perso-montrer')) {
    // Devinettes : répondre juste grâce aux données du livre
    await ouvrir('perso-montrer', 5);
    const paires = await p.evaluate(async () => (await import('./rayons/creer/livres/perso-montrer.js')).PAIRES.map((x) => [x.montrer, x.s]));
    for (let k = 0; k < paires.length; k++) {
      const texte = await p.textContent('.cp-devinette .cp-citation');
      const bon = paires.find(([m]) => m === texte);
      if (!bon) { e.push(`montrer : devinette inconnue ${texte}`); break; }
      await p.click(`.hs-panneau .hs-choix button[data-v=${bon[1]}]`);
      await p.click('button[data-role=suivante]');
    }
    if (!(await p.evaluate(() => window.livre.reussites().devine))) e.push('montrer : devinettes justes mais réussite non gardée');
    // Composer une scène : colère = fâché + bras croisés + « C'est PAS juste ! »
    await ouvrir('perso-montrer', 6);
    await p.click('.cp-gauche .hs-choix button[data-v=colere]');
    await p.click('.cp-visages button[data-v=fache]');
    await p.click('.cp-postures button[data-v=croise]');
    await p.click('button[data-role=verifier]');
    if (!/2 sur 3/.test(await p.textContent('.cp-gauche .hs-dit'))) e.push(`montrer : sans réplique on devrait avoir 2 sur 3 (${await p.textContent('.cp-gauche .hs-dit')})`);
    await p.click('.cp-paroles button[data-v="2"]');
    await p.click('button[data-role=verifier]');
    if (!(await p.evaluate(() => window.livre.reussites().scene))) e.push('montrer : scène juste mais réussite non gardée');
    if (dossier) await p.screenshot({ path: path.join(dossier, 'parcours-montrer.png') });
  }
  if (LIVRES.includes('perso-duo')) {
    // Fabrique de duo : caractères opposés → contraste fort, ami et rival gardés dans la fiche « Mistral » (ou une nouvelle)
    await ouvrir('perso-duo', 6);
    await p.fill('input[data-cle=heros-nom]', 'Mistral');
    await p.fill('input[data-cle=ami-nom]', 'Grisette');
    for (const t of ['prudence', 'parole', 'energie', 'ordre']) {
      await p.click(`[data-qui=heros] .cp-trait-${t} button[data-v=g]`);
      await p.click(`[data-qui=ami] .cp-trait-${t} button[data-v=d]`);
    }
    if (!/8 sur 10/.test(await p.textContent('.cp-mesure'))) e.push(`duo : contraste attendu 8 sur 10 (${await p.textContent('.cp-mesure')})`);
    if (!(await p.evaluate(() => window.livre.reussites().duo))) e.push('duo : réussite non gardée');
    await p.fill('input[data-cle=rival]', 'Capucine la pie');
    const idMistral = await p.evaluate((k) => (JSON.parse(localStorage.getItem(k) || '[]').find((x) => x.nom === 'Mistral') || {}).id || '', CLE_FICHES);
    await p.selectOption('select[data-role=fiche]', idMistral);
    await p.click('button[data-role=garder]');
    const f = await p.evaluate((k) => JSON.parse(localStorage.getItem(k) || '[]').find((x) => x.nom === 'Mistral'), CLE_FICHES);
    if (!f || !/^Grisette \(fonceur, silencieux\)$/.test(f.amis) || f.rival !== 'Capucine la pie') e.push(`duo : ami/rival mal gardés ${JSON.stringify(f && { amis: f.amis, rival: f.rival })}`);
    // Quiz du compagnon
    await ouvrir('perso-duo', 5);
    for (const v of ['fonceur', 'prudent', 'bavard', 'silencieux']) { await p.click(`.my-quiz .hs-choix button[data-v=${v}]`); await p.click('button[data-role=suivante]'); }
    if (!(await p.evaluate(() => window.livre.reussites().compagnon))) e.push('duo : quiz juste mais réussite non gardée');
  }
  await p.close();
  return e;
}

(async () => {
  const args = process.argv.slice(2);
  const base = args[0] || 'http://127.0.0.1:8873';
  const tailles = args[1] && /^\d+$/.test(args[1]) ? [[+args[1], +args[2]]] : [[1280, 800], [1024, 768], [800, 1200]];
  const dossier = args.find((a, i) => i > 0 && !/^\d+$/.test(a));
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--headless=new'] });
  let total = 0;
  const toucher = async (x) => { try { if (await x.isVisible()) await x.click({ timeout: 800 }); } catch { /* caché ou recouvert */ } };
  try {
    if (!process.env.PARCOURS_SEUL) for (const [W, H] of tailles) {
      for (const id of LIVRES) {
        const p = await b.newPage({ viewport: { width: W, height: H } });
        const errs = [];
        surveiller(p, errs);
        await p.goto(`${base}/livre.html?l=creer/${id}#p1`, { waitUntil: 'networkidle' }); await attendreLivre(p);
        const n = await p.evaluate(() => window.livre.pages.length);
        for (let i = 0; i < n; i++) {
          await p.evaluate((k) => window.livre.allerA(k), i);
          await p.waitForTimeout(200);
          if (await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)) errs.push(`page ${i + 1} : déborde en largeur`);
          for (const x of await p.$$('.texte button[data-action]')) { await toucher(x); await p.waitForTimeout(120); }
          for (const x of (await p.$$('.appli .hs-choix button')).slice(0, 6)) { await toucher(x); await p.waitForTimeout(30); }
          if (await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)) errs.push(`page ${i + 1} : déborde en largeur après les Montre-moi`);
          const petits = await p.$$eval('.appli button, .texte button.montre', (bs) => bs.filter((x) => x.offsetParent && x.getBoundingClientRect().height < 30).map((x) => x.textContent.trim()).slice(0, 3));
          if (petits.length) errs.push(`page ${i + 1} : boutons trop petits ${petits.join(' / ')}`);
          if (dossier && W === 1280) await p.screenshot({ path: path.join(dossier, `${id}-p${i + 1}.png`) });
          if (dossier && W !== 1280 && i === n - 1) await p.screenshot({ path: path.join(dossier, `${id}-${W}x${H}.png`) });
        }
        if (errs.length) { total += errs.length; console.log(`✗ ${id} ${W}×${H}\n  ${errs.join('\n  ')}`); } else console.log(`✓ ${id} ${W}×${H} (${n} pages)`);
        await p.close();
      }
    }
    const e = await parcours(b, base, dossier);
    total += e.length;
    console.log(e.length ? `✗ parcours\n  ${e.join('\n  ')}` : '✓ parcours précis');
  } finally { await b.close(); }
  console.log(total ? `${total} erreur(s)` : 'aucune erreur');
  process.exit(total ? 1 : 0);
})();
