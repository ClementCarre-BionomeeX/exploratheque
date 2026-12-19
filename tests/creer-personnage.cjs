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
    // hypothèse d'abord : on relie les trois paires sans aucun retour, puis UNE vérification
    const ombres = await p.$$eval('[data-sil]', (x) => x.map((n) => n.dataset.sil));
    // une paire fausse d'abord (on change d'avis avant de vérifier : c'est permis)
    await p.click(`[data-sil=${ombres[0]}]`); await p.click(`[data-perso=${ombres[1]}]`);
    if (!(await p.$eval('button[data-role=verifier]', (b) => b.disabled))) e.push('silhouette : vérifier possible avant les trois paires');
    if (/👍|🤔/.test(await p.textContent('.hs-panneau'))) e.push('silhouette : un verdict avant la vérification');
    for (const id of ombres) { await p.click(`[data-sil=${id}]`); await p.click(`[data-perso=${id}]`); }
    await p.click('button[data-role=verifier]');
    if (!(await p.evaluate(() => window.livre.reussites().silhouettes))) e.push('silhouette : jeu fini mais réussite non gardée');
    if (!(await p.$eval('button[data-role=verifier]', (b) => b.disabled))) e.push('silhouette : on peut vérifier deux fois');
    if ((await p.$$('.cp-carte-sil.trouve')).length !== 3) e.push('silhouette : les trois paires ne sont pas montrées');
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
    if (!(await p.$eval('button[data-role=verifier]', (b) => b.disabled))) e.push('arc : on peut vérifier le tri deux fois');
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
      if (await p.$('.my-quiz .hyp-comparaison')) { e.push('montrer : réponse visible avant l\'hypothèse'); break; }
      await p.click(`.my-quiz button[data-v=${bon[1]}]`);
      await p.click('button[data-role=suivante]');
    }
    if (!(await p.evaluate(() => window.livre.reussites().devine))) e.push('montrer : devinettes justes mais réussite non gardée');
    // Composer une scène : colère = fâché + bras croisés + « C'est PAS juste ! »
    await ouvrir('perso-montrer', 6);
    await p.click('.cp-gauche .hs-choix button[data-v=colere]');
    await p.click('.cp-visages button[data-v=fache]');
    await p.click('.cp-postures button[data-v=croise]');
    // hypothèse d'abord : on prévoit le nombre d'indices justes avant que le livre compte
    if ((await p.textContent('.cp-gauche .hs-dit')).trim()) e.push('montrer : le compte est visible avant la prévision');
    await p.click('.cp-prediction .hyp-carte[data-v="3"]');
    if (!/2 sur 3/.test(await p.textContent('.cp-gauche .hs-dit'))) e.push(`montrer : sans réplique on devrait avoir 2 sur 3 (${await p.textContent('.cp-gauche .hs-dit')})`);
    if (!/Tu prévoyais 3 sur 3, le livre en compte 2/.test(await p.textContent('.cp-prediction'))) e.push(`montrer : comparaison de la prévision (${await p.textContent('.cp-prediction')})`);
    await p.click('.cp-paroles button[data-v="2"]');
    await p.click('.cp-prediction .hyp-carte[data-v="3"]');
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
    for (const v of ['fonceur', 'prudent', 'bavard', 'silencieux']) { await p.click(`.my-quiz button[data-v=${v}]`); await p.click('button[data-role=suivante]'); }
    if (!(await p.evaluate(() => window.livre.reussites().compagnon))) e.push('duo : quiz juste mais réussite non gardée');
  }
  if (LIVRES.includes('perso-fabrique')) {
    // L'atelier reprend la fiche partagée « Mistral » (créée par le livre de l'arc)
    await ouvrir('perso-fabrique', 2);
    const btn = await p.$('.hs-barre button[data-fiche]:has-text("Mistral")');
    if (!btn && LIVRES.includes('perso-arc')) e.push('fabrique : la fiche partagée « Mistral » n\'apparaît pas');
    if (btn) await btn.click();
    if (!btn) await p.click('button[data-role=nouvelle]');
    await p.fill('input[data-cle=nom]', 'Mistral');
    await p.fill('input[data-cle=age]', '10 ans');
    await p.click('.hs-champ:has(input[data-cle=habite]) .hs-idees button >> nth=1');
    await p.click('.cp-sortes button[data-v=animal]');
    await p.click('button[data-section=caractere]');
    for (const m of ['curieux', 'drôle', 'têtu', 'calme']) await p.click(`.cp-caracteres button[data-mot="${m}"]`);
    if (!/Trois mots suffisent/.test(await p.textContent('.cp-section .hs-dit'))) e.push('fabrique : un 4e mot de caractère est accepté');
    await p.fill('input[data-cle=naimePas]', 'les chaussettes mouillées');
    await p.click('button[data-section=fond]');
    await p.fill('input[data-cle=talent]', 'parle aux mouettes');
    await p.click('button[data-section=allure]');
    await p.fill('input[data-cle=objet]', 'une boussole qui chante tout doucement quand il pleut');
    await p.click('button[data-section=aventure]');
    await p.fill('textarea[data-cle=debut]', 'une bouteille arrive au pied du phare, avec une carte dedans.');
    // Dessin au vrai pointeur
    await p.click('button[data-section=dessin]');
    const t = await (await p.$('canvas.cp-toile')).boundingBox();
    await p.mouse.move(t.x + 40, t.y + 40); await p.mouse.down();
    for (let k = 1; k <= 12; k++) await p.mouse.move(t.x + 40 + k * 25, t.y + 40 + (k % 2) * 60, { steps: 2 });
    await p.mouse.up();
    await p.waitForTimeout(300);
    const avantMorceaux = await p.evaluate(() => window.livre.app.fiche().dessin.length);
    await p.click('button[data-role=depart-morceaux]');
    await p.waitForTimeout(500);
    if ((await p.evaluate(() => window.livre.app.fiche().dessin.length)) <= avantMorceaux) e.push('fabrique : le personnage en morceaux n\'est pas posé dans le dessin');
    await p.reload({ waitUntil: 'networkidle' }); await attendreLivre(p);
    const f = await p.evaluate((k) => JSON.parse(localStorage.getItem(k) || '[]').find((x) => x.nom === 'Mistral'), CLE_FICHES);
    if (!f || f.age !== '10 ans' || f.habite !== 'au bord de la mer' || f.sorte !== 'animal' || f.caractere.join() !== 'curieux,drôle,têtu' || f.talent !== 'parle aux mouettes' || !/^data:image\/png/.test(f.dessin || '')) e.push(`fabrique : mal gardée après rechargement ${JSON.stringify(f && { ...f, dessin: (f.dessin || '').slice(0, 30) })}`);
    if (f && LIVRES.includes('perso-arc') && f.veut !== 'voir une aurore boréale') e.push('fabrique : le rêve écrit par le livre de l\'arc a disparu');
    if ((await p.evaluate(() => window.livre.app.fiche() && window.livre.app.fiche().nom)) !== 'Mistral') e.push('fabrique : la fiche en cours n\'est pas reprise après rechargement');
    if (!/10 ans/.test(await p.textContent('.cp-apercu'))) e.push('fabrique : l\'aperçu A4 ne montre pas les réponses');
    // Impression : une seule page A4, réponses écrites, lignes vides gardées, dessin dans le cadre
    await p.evaluate(() => { window.print = () => {}; });
    await p.click('button[data-role=imprimer]');
    await p.emulateMedia({ media: 'print' });
    const imp = await p.evaluate(() => {
      const z = document.getElementById('impression-perso'); const fe = z && z.querySelector('.cp-feuille');
      const caches = [...document.body.children].filter((x) => x !== z && getComputedStyle(x).display !== 'none').map((x) => x.className || x.tagName);
      const debords = fe ? [...fe.querySelectorAll('.rempli')].filter((r) => r.scrollWidth > r.clientWidth + 1 || r.scrollHeight > r.parentElement.clientHeight + 1).map((r) => r.textContent) : [];
      return { visible: z && getComputedStyle(z).display, caches, h: fe && fe.getBoundingClientRect().height, sh: fe && fe.scrollHeight, ch: fe && fe.clientHeight, texte: fe && fe.textContent, img: !!(fe && fe.querySelector('img.dessin-enfant')),
        coches: fe ? fe.querySelectorAll('.case.coche').length : 0, vides: fe ? [...fe.querySelectorAll('.ligne .trait')].filter((x) => !x.textContent.trim()).length : 0, debords };
    });
    if (imp.visible !== 'block' || imp.caches.length) e.push(`impression : feuille ${imp.visible}, autres éléments visibles ${imp.caches}`);
    if (!(imp.sh <= imp.ch + 1)) e.push(`impression : la feuille déborde (${imp.sh} > ${imp.ch})`);
    if (!/Mistral/.test(imp.texte) || !/parle aux mouettes/.test(imp.texte) || !/une bouteille arrive/.test(imp.texte)) e.push('impression : réponses absentes de la feuille');
    if (!imp.img) e.push('impression : le dessin n\'est pas dans le cadre');
    if (imp.coches !== 4) e.push(`impression : ${imp.coches} cases cochées au lieu de 4 (animal + 3 mots)`);
    if (imp.vides < 3) e.push(`impression : les champs vides devraient garder leurs lignes (${imp.vides})`);
    if (imp.debords.length) e.push(`impression : texte qui déborde de sa ligne : ${imp.debords.join(' / ')}`);
    const pdf = await p.pdf({ preferCSSPageSize: true, printBackground: true });
    const pages = (pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
    if (pages !== 1) e.push(`impression : ${pages} pages A4 au lieu d'une`);
    if (dossier) require('fs').writeFileSync(path.join(dossier, 'fiche-mistral.pdf'), pdf);
    await p.emulateMedia({ media: 'screen' });
    await p.evaluate(() => window.dispatchEvent(new Event('afterprint')));
    // Envoi dans l'atelier BD : le personnage arrive dans une nouvelle BD
    await p.click('button[data-role=vers-bd]');
    await p.waitForURL(/l=creer\/atelier-bd#bd=/, { timeout: 10000 });
    await p.waitForFunction(() => window.livre && window.livre.app && window.livre.app.doc, null, { timeout: 15000 });
    await p.waitForTimeout(500);
    const bd = await p.evaluate(() => { const d = window.livre.app.doc; return { titre: d.titre, persos: d.personnages.map((x) => x.nom), types: d.pages[0].elements.map((x) => x.type), bulle: (d.pages[0].elements.find((x) => x.type === 'bulle') || {}).texte }; });
    if (!bd.persos.includes('Mistral') || !bd.types.includes('personnage') || !/Je m'appelle Mistral/.test(bd.bulle || '') || !/Mistral/.test(bd.titre)) e.push(`vers la BD : ${JSON.stringify(bd)}`);
    if (dossier) await p.screenshot({ path: path.join(dossier, 'parcours-vers-bd.png') });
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
        await p.addInitScript(() => { window.print = () => {}; });
        const errs = [];
        surveiller(p, errs);
        await p.goto(`${base}/livre.html?l=creer/${id}#p1`, { waitUntil: 'networkidle' }); await attendreLivre(p);
        const n = await p.evaluate(() => window.livre.pages.length);
        for (let i = 0; i < n; i++) {
          await p.evaluate((k) => window.livre.allerA(k), i);
          await p.waitForTimeout(200);
          if (await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)) errs.push(`page ${i + 1} : déborde en largeur`);
          for (const x of await p.$$('.texte button[data-action]:not([data-action=bd])')) { await toucher(x); await p.waitForTimeout(120); }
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
