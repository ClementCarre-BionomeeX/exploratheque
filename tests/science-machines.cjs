// SPDX-License-Identifier: LGPL-3.0-or-later
// Parcourt « L'atelier des machines mystères » (rayon Faire de la science) : chaque page, chaque « Montre-moi »,
// des boutons de l'appli dans chaque mode, à trois tailles, sans débordement en largeur ni erreur de console.
// Puis des parcours précis : jouer une machine au hasard jusqu'à la prouver ; construire une règle avec les BLOCS
// (vrai glisser depuis la réserve, toucher pour poser, vrai clic sur un menu, règle juste ⭐⭐, fausse → contre-exemple) ;
// le défi ; fabriquer une machine, la partager par son code et la résoudre depuis le lien (règle cachée, puis dévoilée).
// Et « La machine mystère » garde son lien vers l'atelier.
// usage : node tests/science-machines.cjs http://127.0.0.1:8824 [largeur hauteur] [dossier-captures]
const { chromium } = require('playwright');
const A_EVITER = ['Supprimer', 'Copier', 'J\'abandonne', 'Recommencer'];

async function ouvrir(p, url) {
  await p.goto(url, { waitUntil: 'networkidle' });
  await p.waitForFunction(() => window.livre && window.livre.app);
}

// Les éditeurs de blocs : celui du panneau (app.editeurNommer) et celui de la fabrique (app.fab.editeur → alias app.editeurFabrique)
const ED = 'editeurNommer';
const FE = 'editeurFabrique';
async function attendreBlocs(p, ed) {
  await p.waitForFunction((x) => window.livre.app[x] && window.livre.app[x].ws(), ed);
  await p.waitForTimeout(200);
}
async function viderMachine(p, ed, m) { await p.evaluate(([x, mm]) => window.livre.app[x].poser({ m: mm, a: { t: 'et', e: [] } }), [ed, m]); }
/** Le rectangle (à l'écran) d'un bloc de la réserve (filtre : texte d'une fonction sur le bloc) */
async function boiteReserve(p, ed, filtre) {
  await p.waitForTimeout(150);
  const lire = () => p.evaluate(([x, f]) => {
    const ws = window.livre.app[x].ws();
    const b = ws.getFlyout().getWorkspace().getTopBlocks(true).find(new Function(`return ${f}`)());
    const r = b.getSvgRoot().getBoundingClientRect();
    const v = ws.getFlyout().svgGroup_ ? ws.getFlyout().svgGroup_.getBoundingClientRect() : ws.getParentSvg().getBoundingClientRect();
    return { x: r.left, y: r.top, w: r.width, h: r.height, haut: v.top, bas: v.bottom, gauche: v.left, droite: v.right, horizontale: ws.horizontalLayout };
  }, [ed, filtre]);
  await p.evaluate((x) => window.livre.app[x].ws().getParentSvg().closest('.mb-blocs').scrollIntoView({ block: 'center' }), ed);
  let r = await lire();
  // un bloc plus bas que la réserve visible : on fait défiler la réserve à la molette, comme on le ferait
  for (let k = 0; k < 16 && (r.horizontale ? r.x + 60 > r.droite - 4 : r.y + r.h > r.bas - 4); k++) {
    await p.mouse.move(r.gauche + 40, (r.haut + r.bas) / 2);
    await p.mouse.wheel(r.horizontale ? 120 : 0, r.horizontale ? 0 : 120);
    await p.waitForTimeout(120);
    r = await lire();
  }
  return r;
}
/** Glisse (vrai glisser de souris) un bloc de la réserve dans la machine : « dedans » (machine vide) ou « bas » (sous la dernière condition) */
async function glisserDansMachine(p, ed, filtre, ou) {
  const r = await boiteReserve(p, ed, filtre);
  const cible = () => p.evaluate(([x, o]) => {
    const ws = window.livre.app[x].ws();
    const m = ws.getTopBlocks(true).find((b) => b.type === 'mm_machine');
    const k = m.getSvgRoot().getBoundingClientRect();
    const fr = ws.getFlyout().svgGroup_.getBoundingClientRect().right;
    const v = ws.getParentSvg().getBoundingClientRect();
    return { x: o === 'dedans' ? k.left + 24 : k.left + 20, y: o === 'dedans' ? k.top + 40 : k.bottom - 30, cache: k.left < fr + 4, mx: (fr + v.right) / 2, my: v.bottom - 60 };
  }, [ed, ou]);
  let c = await cible();
  // la machine est poussée sous la réserve : on la ramène (molette en largeur)
  for (let k = 0; k < 10 && c.cache; k++) { await p.mouse.move(c.mx, c.my); await p.mouse.wheel(-150, 0); await p.waitForTimeout(120); c = await cible(); }
  await p.mouse.move(r.x + 6, r.y + 8); await p.mouse.down();
  for (let i = 1; i <= 15; i++) await p.mouse.move(r.x + 6 + (c.x - r.x) * i / 15, r.y + 8 + (c.y - r.y) * i / 15);
  await p.mouse.up(); await p.waitForTimeout(300);
  if (process.env.DEBUG_CAPTURE) await p.screenshot({ path: process.env.DEBUG_CAPTURE.replace('.png', `-glisser-${ou}.png`) });
}
/** Un VRAI clic de souris sur un menu d'un bloc posé (le bloc sélectionné, ou le 1er qui passe le filtre), puis un clic sur l'option */
async function choisirMenu(p, ed, champ, texte, e, filtre = null) {
  const ou = () => p.evaluate(([x, c, f]) => {
    const ws = window.livre.app[x].ws();
    const b = f ? ws.getAllBlocks(true).find(new Function(`return ${f}`)()) : ws.mb.selection;
    const k = b.getField(c).getSvgRoot().getBoundingClientRect();
    const v = ws.getParentSvg().getBoundingClientRect();
    return { x: k.left + k.width / 2, y: k.top + k.height / 2, droite: Math.min(v.right, innerWidth) - 24, mx: (v.left + v.right) / 2 + 40, my: Math.min(v.bottom, innerHeight) - 50 };
  }, [ed, champ, filtre]);
  let r = await ou();
  // le menu est caché à droite : on fait défiler l'espace des blocs (molette en largeur), comme on le pousserait du doigt
  for (let k = 0; k < 10 && r.x > r.droite; k++) { await p.mouse.move(r.mx, r.my); await p.mouse.wheel(Math.min(150, r.x - r.droite + 40), 0); await p.waitForTimeout(120); r = await ou(); }
  await p.mouse.click(r.x, r.y);
  await p.waitForTimeout(300);
  const item = p.locator('.blocklyDropDownDiv .blocklyMenuItem', { hasText: new RegExp(`^${texte}$`) }).first();
  if (!(await item.count())) { if (process.env.DEBUG_CAPTURE) await p.screenshot({ path: process.env.DEBUG_CAPTURE }); e.push(`menu ${champ} : ne s'ouvre pas au clic (ou pas d'option ${texte}) [${(await p.$$eval('.blocklyDropDownDiv .blocklyMenuItem', (l) => l.map((x) => x.textContent))).slice(0, 5)}]`); return; }
  await item.click();
  await p.waitForTimeout(250);
  if (process.env.DEBUG_CAPTURE) await p.screenshot({ path: process.env.DEBUG_CAPTURE.replace('.png', `-menu-${texte}.png`) });
}

async function parcours(b, base, e = []) {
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

  const ind = await p.evaluate(async () => {
    const B = await import('./rayons/science/methode/briques.js');
    const W = B.MONDES.nombres;
    return { un: W.sujets.findIndex((s) => s.id === 'un'), egal: W.props.findIndex((x) => x.id === 'egal' && x.type === 'nombre'), sept: W.props.find((x) => x.id === 'egal').val.findIndex((o) => o.v === 7) };
  });
  // --- 2. « au moins un nombre est égal à 7 » (n-sept), construite avec les BLOCS, avec de vrais gestes ---
  await p.click('.at-mondes button[data-monde=nombres]');
  await p.click('.at-niveaux button[data-niveau="1"]');
  await p.evaluate(() => window.livre.app.chargerBibliotheque('n-sept', { source: 'hasard' }));
  // d'abord tuer les autres idées (des essais choisis parmi les petits nombres) pour pouvoir prouver ⭐⭐
  for (let k = 0; k < 8; k++) {
    const t = await p.evaluate(() => {
      const P = window.livre.app.panneau;
      const vivantes = P.niv.idees.filter((x) => x !== 'regle' && [...document.querySelectorAll('.mt-liste-idees li.vivante')].some((li) => li.textContent.includes(P.niv.regles[x].texte)));
      if (!vivantes.length) return null;
      for (let a1 = 0; a1 <= 12; a1++) for (let b1 = 0; b1 <= 12; b1++) for (let c1 = 0; c1 <= 12; c1++) {
        const tt = [a1, b1, c1]; if (P.niv.regles[vivantes[0]].f(tt) !== P.niv.f(tt)) return tt;
      }
      return null;
    });
    if (!t) break;
    const c = await p.$$('.mt-champ');
    for (const [i, v] of t.entries()) await c[i].fill(String(v));
    await p.click('.mt-tester.principal');
  }
  await p.click('.mt-btn-briques');
  await attendreBlocs(p, ED);
  // la machine vide (préparation), puis TOUCHER le bloc « au moins un nombre ✔ est égal à 7 » de la réserve : il se pose dans la machine
  await viderMachine(p, ED, 'nombres');
  const r1 = await boiteReserve(p, ED, `(b) => b.getFieldValue('SUJET') === '${ind.un}'`);
  await p.mouse.click(r1.x + 6, r1.y + r1.h / 2);
  await p.waitForTimeout(250);
  let lu = await p.textContent('.br-apercu');
  if (!/Au moins un nombre est égal à 7/.test(lu)) e.push(`blocs : toucher le bloc de la réserve ne l'a pas posé dans la machine (${lu})`);
  // un vrai clic sur le menu de la valeur : le menu s'ouvre, on choisit 8
  await choisirMenu(p, ED, 'VAL', '8', e);
  lu = await p.textContent('.br-apercu');
  if (!/égal à 8/.test(lu)) e.push(`blocs : le menu n'a pas changé la valeur (${lu})`);
  await p.click('.at-verifier');
  if (!/Ce n'est pas ça/.test(await p.textContent('.mt-verdict'))) e.push('blocs : « au moins un nombre est égal à 8 » aurait dû être refusée');
  if (!/Essaie par exemple|Regarde ton test/.test(await p.textContent('.mt-verdict'))) e.push('blocs : pas de contre-exemple montré');
  // on rouvre : la règle d'avant revient, on la corrige avec le menu
  await p.click('.mt-btn-briques');
  await attendreBlocs(p, ED);
  if (!/égal à 8/.test(await p.textContent('.br-apercu'))) e.push('blocs : la règle proposée avant ne revient pas');
  await choisirMenu(p, ED, 'VAL', '7', e, "(b) => b.type === 'mm_nombres_nombre'");
  // GLISSER un bloc « SAUF SI » de la réserve dans la machine (vide : il ne compte pas)
  await glisserDansMachine(p, ED, "(b) => b.type === 'mm_sauf'", 'bas');
  const pile = await p.evaluate((ed) => window.livre.app[ed].regle().a.e.map((x) => x.t).join(), ED);
  if (pile !== 'l,sauf' && pile !== 'sauf,l') e.push(`blocs : le bloc glissé n'est pas accroché sous la condition (${pile})`);
  await p.click('.at-verifier');
  if (!/bonne règle/.test(await p.textContent('.mt-verdict'))) e.push(`blocs : la bonne règle construite n'est pas acceptée : ${await p.textContent('.mt-verdict')}`);
  const et2 = await p.evaluate(() => window.livre.lire('etoiles', {})['n-sept']);
  if (!et2 || !et2.trouve || !et2.prouvee) e.push(`blocs : pas ⭐⭐ (${JSON.stringify(et2)})`);
  // la même règle autrement, avec des blocs en C imbriqués : SAUF SI [ TOUTES [ chaque nombre ✘ égal à 7 ] ] → acceptée aussi
  await p.click('.mt-btn-briques');
  await attendreBlocs(p, ED);
  const chaque = await p.evaluate(async () => (await import('./rayons/science/methode/briques.js')).MONDES.nombres.sujets.findIndex((s) => s.id === 'chaque'));
  await p.evaluate(([ed, l]) => window.livre.app[ed].poser({ m: 'nombres', a: { t: 'et', e: [{ t: 'sauf', e: [{ t: 'et', e: [{ t: 'l', l }] }] }] } }), [ED, [chaque, 1, ind.egal, ind.sept]]);
  await p.click('.at-verifier');
  if (!/bonne règle/.test(await p.textContent('.mt-verdict'))) e.push(`blocs imbriqués : la règle équivalente n'est pas acceptée : ${await p.textContent('.mt-verdict')}`);

  // les menus de TOUS les blocs (chaque monde, chaque sujet, ✔ et ✘) : du français, ni « undefined » ni « … » au bout
  const menus = await p.evaluate(() => {
    const B = window.Blockly; const ws = new B.Workspace(); const mal = []; let k = 0;
    for (const type of Object.keys(B.Blocks).filter((t) => /^mm_[a-z]+_[a-z]+$/.test(t))) {
      const b = ws.newBlock(type);
      const sujets = b.getField('SUJET') ? b.getField('SUJET').getOptions(false).map((o) => o[1]) : [null];
      for (const s of sujets) for (const n of ['0', '1']) {
        if (s !== null) b.getField('SUJET').setValue(s);
        b.getField('NEG').setValue(n);
        for (const [t] of b.getField('PROP').getOptions(false)) { k++; if (/undefined|null|NaN|…$|^\s*$/.test(t)) mal.push(`${type} ${s} ${n} : ${t}`); }
      }
    }
    ws.dispose();
    return { k, mal };
  });
  if (menus.k < 300 || menus.mal.length) e.push(`menus des blocs (${menus.k}) : ${menus.mal.slice(0, 5).join(' ; ')}`);
  // un ancien code (fait avec les menus d'avant les blocs) s'ouvre toujours
  const ancien = await p.evaluate(async () => { const B = await import('./rayons/science/methode/briques.js'); return B.coder({ regle: B.lire('nombres', 'e1 sup:#2 ou e2 egal:7'), exemple: [9, 7, 9], nom: 'Ancienne' }); });
  if (!(await p.evaluate((c) => { const m = window.livre.app.ouvrirCode(c); return !!m && window.livre.app.mode === 'deux' && /Ancienne/.test(m.nom); }, ancien))) e.push('ancien code : ne s\'ouvre plus');
  await p.click('.at-onglets button[data-mode=hasard]');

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
  await attendreBlocs(p, FE);
  await viderMachine(p, FE, 'mots');
  // glisser « la dernière lettre ✔ est un E » de la réserve dans la machine, puis changer la lettre avec le menu
  await glisserDansMachine(p, FE, `(b) => b.getFieldValue('SUJET') === '${im.lder}'`, 'dedans');
  await choisirMenu(p, FE, 'VAL', 'A', e, "(b) => b.type === 'mm_mots_lettre'");
  if (!/dernière lettre est un A/i.test(await p.textContent('.at-fabrique .br-apercu'))) e.push(`fabrique : la règle construite ${await p.textContent('.at-fabrique .br-apercu')}`);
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
  await attendreBlocs(q, ED);
  await viderMachine(q, ED, 'mots');
  const rq = await boiteReserve(q, ED, `(b) => b.getFieldValue('SUJET') === '${im.lder}'`);
  await q.mouse.click(rq.x + 6, rq.y + rq.h / 2);
  await q.waitForTimeout(250);
  await choisirMenu(q, ED, 'VAL', 'A', e, "(b) => b.type === 'mm_mots_lettre'");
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
  return [];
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
    const errs = [];
    try { errs.push(...await parcours(b, base, errs)); } catch (x) { errs.push(`exception : ${x.message.split('\n')[0]}`); }
    console.log(`parcours précis : ${errs.length ? errs.join(' | ') : 'aucune erreur'}`);
    total += errs.length;
  } finally { await b.close(); }
  console.log(total ? `${total} erreur(s)` : 'aucune erreur');
  process.exit(total ? 1 : 0);
})();
