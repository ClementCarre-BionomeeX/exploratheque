// SPDX-License-Identifier: LGPL-3.0-or-later
// Parcourt « L'atelier des machines mystères » (rayon Faire de la science) : chaque page, chaque « Montre-moi »,
// des boutons de l'appli dans chaque mode, à trois tailles, sans débordement en largeur ni erreur de console.
// Puis des parcours précis : jouer une machine au hasard jusqu'à la prouver ; écrire une règle avec les briques ;
// le défi ; fabriquer une machine, la partager par son code et la résoudre depuis le lien (règle cachée, puis dévoilée).
// Et « La machine mystère » garde son lien vers l'atelier.
// usage : node tests/science-machines.cjs http://127.0.0.1:8824 [largeur hauteur] [dossier-captures]
const { chromium } = require('playwright');
const A_EVITER = ['Supprimer', 'Copier', 'J\'abandonne', 'Recommencer'];

async function ouvrir(p, url) {
  await p.goto(url, { waitUntil: 'networkidle' });
  await p.waitForFunction(() => window.livre && window.livre.app);
}

async function parcours(b, base) {
  const e = [];
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
  p.on('pageerror', (x) => e.push('pageerror: ' + x.message));
  p.on('console', (m) => { if (m.type() === 'error') e.push('console: ' + m.text()); });
  const url = `${base}/livre.html?l=science/atelier-machines`;
  await ouvrir(p, `${url}#p6`);
  await p.evaluate(() => localStorage.clear());
  await ouvrir(p, `${url}#p6`);

  // --- 1. une machine au hasard (🌿 dés), prouvée en tuant les idées une par une ---
  await p.click('.at-mondes button[data-monde=des]');
  await p.click('.at-niveaux button[data-niveau="2"]');
  await p.click('.at-hasard-biblio');
  const id = await p.evaluate(() => window.livre.app.machine.id);
  if (!/^d-/.test(id)) e.push(`hasard : la machine ${id} n'est pas un dé`);
  if (await p.evaluate(() => document.querySelector('.mt-machine').textContent.includes(window.livre.app.machine.texte))) e.push('hasard : la règle se lit dans la machine (spoiler)');
  // jouer : pour chaque idée encore vivante (sauf la règle), demander un contre-exemple et le tester avec les dés
  for (let k = 0; k < 8; k++) {
    const t = await p.evaluate(() => {
      const a = window.livre.app; const P = a.panneau;
      const vivantes = P.niv.idees.filter((x) => x !== 'regle' && P.niv.regles[x].f && document.querySelector('.mt-liste-idees li.vivante') && [...document.querySelectorAll('.mt-liste-idees li.vivante')].some((li) => li.textContent.includes(P.niv.regles[x].texte)));
      if (!vivantes.length) return null;
      // un essai où l'idée et la machine ne sont pas d'accord, parmi les 216 lancers
      for (let a1 = 1; a1 <= 6; a1++) for (let b1 = 1; b1 <= 6; b1++) for (let c1 = 1; c1 <= 6; c1++) {
        const tt = [a1, b1, c1]; if (P.niv.regles[vivantes[0]].f(tt) !== P.niv.f(tt)) return tt;
      }
      return null;
    });
    if (!t) break;
    await p.evaluate((tt) => window.livre.app.panneau.poser(tt), t);
    // régler les dés avec les boutons « + » comme un enfant : on part de la face actuelle
    const avant = await p.evaluate(() => [...document.querySelectorAll('.mt-slot-des .mt-case-piece svg')].map((s) => Number(s.getAttribute('aria-label').slice(3))));
    if (avant.join() !== t.join()) e.push(`dés : la face posée ${avant} ≠ ${t}`);
    await p.click('.mt-tester.principal');
  }
  // un clic sur un dé change sa face
  await p.click('.mt-slot-des .mt-case-piece >> nth=0');
  await p.click('.mt-btn-regle');
  await p.click('.mt-idee[data-idee=regle]');
  const v1 = await p.textContent('.mt-verdict');
  if (!/bonne règle/.test(v1)) e.push(`hasard : la bonne règle n'est pas acceptée : ${v1}`);
  const et = await p.evaluate((x) => window.livre.lire('etoiles', {})[x], id);
  if (!et || !et.trouve || !et.prouvee) e.push(`hasard : étoiles non gardées (${JSON.stringify(et)})`);
  if (!(await p.evaluate(() => window.livre.reussites()['defi-hasard']))) e.push('hasard : le défi « prouve une 🌿 » n\'est pas réussi');

  // --- 2. une machine inventée, nommée avec les briques (une fausse idée puis la vraie) ---
  await p.click('.at-mondes button[data-monde=nombres]');
  await p.click('.at-niveaux button[data-niveau="1"]');
  await p.evaluate(() => window.livre.app.chargerBibliotheque('n-sept', { source: 'hasard' }));
  await p.click('.mt-btn-briques');
  // la 1re ligne de l'éditeur : « au moins un nombre » ✔ « égal à… » 7  (indices des menus)
  const ligne = '.mt-choix .br-ligne >> nth=0';
  const sel = async (k, v) => { await p.selectOption(`${ligne} >> select >> nth=${k}`, String(v)); };
  const ids = await p.evaluate(() => { const M = window.livre.app.machine; return M; } );
  void ids;
  const ind = await p.evaluate(async () => {
    const B = await import('./rayons/science/methode/briques.js');
    const W = B.MONDES.nombres;
    return { un: W.sujets.findIndex((s) => s.id === 'un'), egal: W.props.findIndex((x) => x.id === 'egal' && x.type === 'nombre'), sept: W.props.find((x) => x.id === 'egal').val.findIndex((o) => o.v === 7), huit: W.props.find((x) => x.id === 'egal').val.findIndex((o) => o.v === 8) };
  });
  await sel(0, ind.un); await sel(2, ind.egal); await sel(3, ind.huit);
  await p.click('.at-verifier');
  if (!/Ce n'est pas ça/.test(await p.textContent('.mt-verdict'))) e.push('briques : « au moins un nombre est égal à 8 » aurait dû être refusée');
  await p.click('.mt-btn-briques');
  await sel(0, ind.un); await sel(2, ind.egal); await sel(3, ind.sept);
  await p.click('.at-verifier');
  if (!/bonne règle/.test(await p.textContent('.mt-verdict'))) e.push(`briques : la bonne règle écrite n'est pas acceptée : ${await p.textContent('.mt-verdict')}`);
  // une règle équivalente écrite autrement (« ce n'est pas vrai que chaque nombre n'est pas égal à 7 »)
  await p.click('.mt-btn-briques');
  const chaque = await p.evaluate(async () => (await import('./rayons/science/methode/briques.js')).MONDES.nombres.sujets.findIndex((s) => s.id === 'chaque'));
  await sel(0, chaque); await sel(1, 1); await sel(2, ind.egal); await sel(3, ind.sept);
  await p.click('.mt-choix button:has-text("ajouter une ligne")');
  await p.click('.at-verifier');
  // (deux lignes : « chaque nombre n'est pas égal à 7 ET … » : refusée, c'est normal ; on vérifie seulement que rien ne casse)

  // --- 3. le défi ---
  await p.click('.at-onglets button[data-mode=defi]');
  await p.evaluate(() => { const a = window.livre.app; a.monde = 'des'; a.niveau = 1; a.lancerDefi(12345); });
  await p.click('.mt-tester.principal');
  await p.click('.mt-btn-regle');
  await p.click('.mt-idee[data-idee=regle]');
  const rec = await p.evaluate(() => window.livre.lire('records', {})['des-1']);
  if (!rec || typeof rec.score !== 'number') e.push(`défi : pas de record gardé (${JSON.stringify(rec)})`);
  if (!/Score/.test(await p.textContent('.bulle'))) e.push('défi : pas de score dans la bulle');

  // --- 4. la machine du jour ---
  await p.click('.at-onglets button[data-mode=jour]');
  const j = await p.evaluate(() => window.livre.app.machine.id);
  if (!/^jour-\d{4}-\d\d-\d\d$/.test(j)) e.push(`machine du jour : id ${j}`);

  // --- 5. fabriquer une machine (mots : « la dernière lettre est un A »), la partager, la résoudre depuis le lien ---
  await p.click('.at-onglets button[data-mode=fabrique]');
  await p.click('.at-fabrique .at-mondes button[data-monde=mots]');
  const im = await p.evaluate(async () => {
    const W = (await import('./rayons/science/methode/briques.js')).MONDES.mots;
    const lettre = W.props.findIndex((x) => x.id === 'lettre');
    return { lder: W.sujets.findIndex((s) => s.id === 'lder'), lettre, a: W.props[lettre].val.findIndex((o) => o.v === 'a') };
  });
  const fl = '.at-fabrique .br-ligne >> nth=0';
  await p.selectOption(`${fl} >> select >> nth=0`, String(im.lder));
  await p.selectOption(`${fl} >> select >> nth=2`, String(im.lettre));
  await p.selectOption(`${fl} >> select >> nth=3`, String(im.a));
  await p.fill('.at-fabrique .mt-champ-mot', 'panda');
  await p.click('.at-fabrique button:has-text("Vérifier mon exemple")');
  if (!/bon exemple/.test(await p.textContent('.at-verdict-ex'))) e.push(`fabrique : « panda » devrait être un bon exemple : ${await p.textContent('.at-verdict-ex')}`);
  await p.fill('.at-nom', 'Le piège à papa');
  await p.click('.at-garder');
  if ((await p.evaluate(() => window.livre.lire('machines', []).length)) !== 1) e.push('fabrique : la machine n\'est pas gardée');
  await p.click('.at-partager');
  const lien = await p.inputValue('.at-lien');
  if (!/#m=[A-Za-z0-9_-]+$/.test(lien)) e.push(`fabrique : lien ${lien}`);
  if (/derni|lettre/i.test(lien)) e.push('fabrique : la règle se lit dans le lien');

  // l'autre joueur ouvre le lien (sur « son téléphone » : une autre page, mémoire vide)
  const ctx = await b.newContext({ viewport: { width: 400, height: 800 } });
  const q = await ctx.newPage();
  q.on('pageerror', (x) => e.push('page du lien : ' + x.message));
  await q.goto(lien, { waitUntil: 'networkidle' }); await q.waitForFunction(() => window.livre && window.livre.app);
  const etat = await q.evaluate(() => ({ mode: window.livre.app.mode, source: window.livre.app.source, page: window.livre.pages[window.livre.page].id, texte: document.body.innerText }));
  if (etat.mode !== 'deux' || etat.source !== 'deux' || etat.page !== 'deux') e.push(`lien : mauvais écran (${etat.mode}, ${etat.page})`);
  if (/dernière lettre est un A/i.test(etat.texte)) e.push('lien : la règle est visible avant d\'avoir trouvé');
  if (!/Le piège à papa/.test(etat.texte)) e.push('lien : le nom de la machine n\'apparaît pas');
  for (const [m, pari] of [['koala', true], ['chat', false], ['lama', true]]) { await q.fill('.mt-champ-mot', m); await q.click(pari ? '.mt-tester.vert' : '.mt-tester.principal'); }
  const n = await q.evaluate(() => window.livre.app.panneau.tests.map((x) => `${x.t}:${x.oui}`).join());
  if (n !== 'koala:true,chat:false,lama:true') e.push(`lien : tests ${n}`);
  await q.click('.mt-btn-briques');
  const ql = '.mt-choix .br-ligne >> nth=0';
  await q.selectOption(`${ql} >> select >> nth=0`, String(im.lder));
  await q.selectOption(`${ql} >> select >> nth=2`, String(im.lettre));
  await q.selectOption(`${ql} >> select >> nth=3`, String(im.a));
  await q.click('.at-verifier');
  if (!/bonne règle/.test(await q.textContent('.mt-verdict'))) e.push(`lien : la règle écrite n'est pas acceptée : ${await q.textContent('.mt-verdict')}`);
  const revele = await q.textContent('.at-revele').catch(() => '');
  if (!/dernière lettre est un A/i.test(revele) || !/koala/.test(revele) || (revele.match(/→/g) || []).length !== 3) e.push(`lien : la règle et l'historique ne sont pas dévoilés : ${revele}`);
  const larg = await q.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
  if (larg) e.push('lien : déborde en largeur sur un téléphone');
  await ctx.close();

  // abandonner une machine à deux : la règle apparaît
  await p.click('.at-onglets button[data-mode=fabrique]');
  await p.click('.at-collection button:has-text("Faire deviner")');
  await p.click('.mt-abandon');
  if (!/dernière lettre est un A/i.test(await p.textContent('.mt-verdict'))) e.push('abandon : la règle n\'est pas montrée');

  // --- 6. « La machine mystère » mène à l'atelier ---
  await ouvrir(p, `${base}/livre.html?l=science/boite-noire#p10`);
  if (!(await p.$('.mt-vers-atelier a[href*="atelier-machines"]'))) e.push('boite-noire : pas de bouton vers l\'atelier dans l\'appli');
  if (!(await p.$('.texte a[href*="atelier-machines"]'))) e.push('boite-noire : pas de lien vers l\'atelier sur la dernière page');
  await p.close();
  return e;
}

(async () => {
  const [base, w, h, dossier] = process.argv.slice(2);
  const tailles = process.env.PARCOURS_SEUL ? [] : w ? [[+w, +h]] : [[1280, 800], [1024, 768], [800, 1200]];
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--headless=new'] });
  let total = 0;
  const toucher = async (x) => { try { if (await x.isVisible()) await x.click({ timeout: 800 }); } catch (err) { /* caché ou recouvert : on passe */ } };
  try {
    for (const [W, H] of tailles) {
      const p = await b.newPage({ viewport: { width: W, height: H } });
      const errs = [];
      p.on('console', (m) => { if (/favicon/.test(m.location().url || '')) return; if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); });
      p.on('pageerror', (x) => errs.push('pageerror: ' + x.message));
      p.on('requestfailed', (r) => errs.push('requête ratée: ' + r.url()));
      await ouvrir(p, `${base}/livre.html?l=science/atelier-machines#p1`);
      await p.evaluate(() => localStorage.clear());
      await ouvrir(p, `${base}/livre.html?l=science/atelier-machines#p1`);
      const n = await p.evaluate(() => window.livre.pages.length);
      for (let i = 0; i < n; i++) {
        await p.evaluate((k) => window.livre.allerA(k), i);
        await p.waitForTimeout(150);
        const deborde = await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
        if (deborde) errs.push(`page ${i + 1} : déborde en largeur`);
        for (const x of await p.$$('.texte button[data-action]')) { await toucher(x); await p.waitForTimeout(120); }
        // un essai dans le panneau s'il est visible
        if (await p.evaluate(() => !document.querySelector('.at-panneau').classList.contains('cache'))) {
          const c = await p.$$('.mt-champ');
          if (c.length) for (const [k, v] of ['3', '5', '8'].entries()) await c[k].fill(v);
          const mt = await p.$('.mt-champ-mot'); if (mt) await mt.fill('chat');
          await toucher(await p.$('.mt-tester'));
        }
        for (const x of (await p.$$('.appli button')).slice(0, 16)) {
          const t = (await x.textContent()) || '';
          if (A_EVITER.some((m) => t.includes(m))) continue;
          if (await x.evaluate((n2) => !!n2.closest('.at-onglets'))) continue; // on reste dans le mode de la page
          await toucher(x); await p.waitForTimeout(40);
        }
        await p.waitForTimeout(200);
        const debordeApres = await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
        if (debordeApres && !deborde) errs.push(`page ${i + 1} : déborde en largeur après les clics`);
        if (dossier) await p.screenshot({ path: `${dossier}/atelier-p${i + 1}-${W}x${H}.png` });
      }
      // chaque mode, chaque monde, à cette taille
      for (const mode of ['hasard', 'parcours', 'defi', 'jour', 'fabrique', 'deux']) {
        await p.click(`.at-onglets button[data-mode=${mode}]`);
        for (const m of ['nombres', 'tuiles', 'mots', 'cartes', 'des']) {
          const bm = await p.$(`.at-mode .at-mondes button[data-monde=${m}]`);
          if (bm) { await toucher(bm); await p.waitForTimeout(60); }
          if (mode === 'hasard') { await toucher(await p.$('.at-hasard-gen')); }
          if (await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)) errs.push(`mode ${mode} / ${m} : déborde en largeur`);
          if (dossier && mode !== 'jour' && mode !== 'deux') await p.screenshot({ path: `${dossier}/atelier-${mode}-${m}-${W}x${H}.png`, fullPage: false });
        }
      }
      console.log(`${W}×${H} atelier-machines (${n} pages) : ${errs.length ? errs.join(' | ') : 'aucune erreur'}`);
      total += errs.length;
      await p.close();
    }
    const errs = await parcours(b, base);
    console.log(`parcours précis : ${errs.length ? errs.join(' | ') : 'aucune erreur'}`);
    total += errs.length;
  } finally { await b.close(); }
  console.log(total ? `${total} erreur(s)` : 'aucune erreur');
  process.exit(total ? 1 : 0);
})();
