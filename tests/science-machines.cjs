// SPDX-License-Identifier: LGPL-3.0-or-later
// Parcourt « L'atelier des machines mystères » (rayon Faire de la science) : chaque page, chaque « Montre-moi »,
// des boutons de l'appli dans chaque mode, à trois tailles, sans débordement en largeur ni erreur de console.
// Puis des parcours précis : jouer une machine au hasard jusqu'à la prouver ; construire une règle avec les BLOCS
// (vrai glisser depuis la réserve, toucher pour poser, vrai clic sur un menu, règle juste ⭐⭐, fausse → contre-exemple) ;
// le défi ; fabriquer une machine, la partager par son code et la résoudre depuis le lien (règle cachée, puis dévoilée).
// Le mode scientifique 🔬 : carnet (notes, 😮, tri), modèle en blocs (vrais gestes), modèle sur-ajusté cassé par les
// nouvelles questions puis révisé, modèle équivalent écrit autrement, simplification, questions bonus, reprise, bascule guidé ⇄ scientifique.
// Et « La machine mystère » garde son lien vers l'atelier (et vers le mode scientifique).
// usage : node tests/science-machines.cjs http://127.0.0.1:8824 [largeur hauteur] [dossier-captures]
const { chromium } = require('playwright');
const A_EVITER = ['Supprimer', 'Copier', 'J\'abandonne', 'Recommencer'];

/** Toucher un élément de l'appli ; sur téléphone, il peut être dans un autre panneau : on ouvre les panneaux un à un */
async function toucher(p, sel) {
  const vu = () => p.locator(sel).first().isVisible().catch(() => false);
  if (!(await vu()) && await p.evaluate(() => document.documentElement.dataset.ecran === 'telephone')) {
    const n = await p.locator('.page-droite [role="tab"]:visible').count();
    for (let k = 0; k < n && !(await vu()); k++) { await p.locator('.page-droite [role="tab"]:visible').nth(k).click(); await p.waitForTimeout(300); }
  }
  await p.click(sel);
}
async function ouvrir(p, url) {
  await p.goto(url, { waitUntil: 'networkidle' });
  await p.waitForFunction(() => window.livre && window.livre.app);
}

// Les éditeurs de blocs : celui du panneau (app.editeurNommer) et celui de la fabrique (app.fab.editeur → alias app.editeurFabrique)
const ED = 'editeurNommer';
const FE = 'editeurFabrique';
const LE = 'editeurLabo';
const PE = 'editeurPlan';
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

  // l'autre joueur ouvre le lien (sur « son appareil » : une autre page, mémoire vide). Depuis le 22/12, sous 600 px de
  // large c'est la mise en page téléphone (onglets, tiroir de blocs) : ce parcours-là est vérifié par
  // specs/telephone/08-ateliers-blocs.feature ; ici, une petite tablette (620 px), la mise en page d'origine.
  const ctx = await b.newContext({ viewport: { width: 620, height: 900 } });
  const q = await ctx.newPage();
  q.on('pageerror', (x) => e.push('page du lien : ' + x.message));
  await q.goto(lien, { waitUntil: 'networkidle' }); await q.waitForFunction(() => window.livre && window.livre.app);
  // (400 px de large : depuis le 22/12, c'est la mise en page téléphone — l'appli est dans l'onglet 🛠 Faire)
  if (await q.evaluate(() => document.documentElement.dataset.ecran === 'telephone')) { await q.click('[data-tel="onglet-faire"]'); await q.waitForTimeout(400); }
  const etat = await q.evaluate(() => ({ mode: window.livre.app.mode, source: window.livre.app.source, page: window.livre.pages[window.livre.page].id, texte: document.body.innerText }));
  if (etat.mode !== 'deux' || etat.source !== 'deux' || etat.page !== 'deux') e.push(`lien : mauvais écran (${etat.mode}, ${etat.page})`);
  if (/dernière lettre est un A/i.test(etat.texte)) e.push('lien : la règle est visible avant d\'avoir trouvé');
  if (!/Le piège à papa/.test(etat.texte)) e.push('lien : le nom de la machine n\'apparaît pas');
  for (const [m, pari] of [['koala', true], ['chat', false], ['lama', true]]) { await q.fill('.mt-champ-mot', m); await q.click(pari ? '.mt-tester.vert' : '.mt-tester.principal'); }
  const n = await q.evaluate(() => window.livre.app.panneau.tests.map((x) => `${x.t}:${x.oui}`).join());
  if (n !== 'koala:true,chat:false,lama:true') e.push(`lien : tests ${n}`);
  await toucher(q, '.mt-btn-briques');
  await attendreBlocs(q, ED);
  await viderMachine(q, ED, 'mots');
  const rq = await boiteReserve(q, ED, `(b) => b.getFieldValue('SUJET') === '${im.lder}'`);
  await q.mouse.click(rq.x + 6, rq.y + rq.h / 2);
  await q.waitForTimeout(250);
  await choisirMenu(q, ED, 'VAL', 'A', e, "(b) => b.type === 'mm_mots_lettre'");
  await toucher(q, '.at-verifier');
  if (!/bonne règle/.test(await q.textContent('.mt-verdict'))) e.push(`lien : la règle écrite n'est pas acceptée : ${await q.textContent('.mt-verdict')}`);
  const revele = await q.textContent('.at-revele').catch(() => '');
  if (!/dernière lettre est un A/i.test(revele) || !/koala/.test(revele) || (revele.match(/→/g) || []).length !== 3) e.push(`lien : la règle et l'historique ne sont pas dévoilés : ${revele}`);
  const larg = await q.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
  if (larg) e.push('lien : déborde en largeur sur une petite tablette');
  await ctx.close();

  // abandonner une machine à deux : la règle apparaît
  await p.click('.at-onglets button[data-mode=fabrique]');
  await p.click('.at-collection button:has-text("Faire deviner")');
  await p.click('.mt-abandon');
  if (!/dernière lettre est un A/i.test(await p.textContent('.mt-verdict'))) e.push('abandon : la règle n\'est pas montrée');

  // --- 7. le mode scientifique 🔬 ---
  await p.click('.at-onglets button[data-mode=science]');
  if (await p.evaluate(() => document.querySelector('.at-labo').classList.contains('cache') || !document.querySelector('.at-panneau').classList.contains('cache'))) e.push('labo : le labo n\'est pas affiché à la place du panneau guidé');
  const charger = (id) => p.evaluate(async (x) => { const L = await import('./rayons/science/methode/labo.js'); window.livre.app.labo.charger(L.machineParId(x)); }, id);
  const poserModele = (t, m = 'nombres') => p.evaluate(async ([x, mm]) => { const B = await import('./rayons/science/methode/briques.js'); window.livre.app.labo.editeur.poser(B.versArbre(B.lire(mm, x))); }, [t, m]);
  const repondreTout = async (commeLeModele = true) => { for (let k = 0; k < 6; k++) { const q = await p.evaluate(() => window.livre.app.labo.questionEnCours()); if (!q) break; await p.click((commeLeModele ? q.modele : q.oui) ? '.lb-predit-oui' : '.lb-predit-non'); await p.waitForTimeout(40); } };
  const texteLabo = () => p.evaluate(() => document.querySelector('.at-labo').innerText);
  await charger('n-monte');
  await attendreBlocs(p, LE);
  // pas d'indice : ni liste d'idées, ni aides de vocabulaire, ni règle écrite, ni la règle dans la réserve ; la machine 🤖 est vide
  const indice = await p.evaluate(() => {
    const a = window.livre.app; const z = document.querySelector('.at-labo');
    const ws = a.labo.editeur.ws();
    return { liste: !!z.querySelector('.mt-liste-idees, .mt-idee, .mt-aide'), texte: z.innerText.includes(a.labo.machine.texte), reserve: ws.getFlyout().getWorkspace().getTopBlocks(false).length, vide: !a.labo.editeur.valide() };
  });
  if (indice.liste || indice.texte) e.push(`labo : un indice est visible (${JSON.stringify(indice)})`);
  if (indice.reserve > 5 || !indice.vide) e.push(`labo : la réserve n'est pas neutre ou la machine n'est pas vide (${JSON.stringify(indice)})`);
  const reserveSouffle = await p.evaluate(async () => {
    const B = await import('./rayons/science/methode/briques.js'); const a = window.livre.app; const ws = a.labo.editeur.ws();
    const L = await import('./rayons/science/methode/blocs-machines.js');
    return L.reserveDe('nombres', { eviter: a.labo.machine.f }).contents.filter((x) => x.kind === 'block' && x.type.startsWith('mm_nombres')).some((x) => {
      const si = x.fields.SUJET !== undefined ? Number(x.fields.SUJET) : B.MONDES.nombres.sujets.findIndex((s) => s.type === 'tout');
      const [pi, vd] = String(x.fields.PROP).split(':').map(Number);
      return !B.desaccord(B.essaisDe('nombres'), a.labo.machine.f, B.compiler({ m: 'nombres', l: [[si, 0, pi, vd || 0]], c: [] }));
    });
  });
  if (reserveSouffle) e.push('labo : un bloc de la réserve est la règle de la machine');
  // des essais, comme un enfant
  for (const t of [[10, 12, 14], [6, 4, 2]]) {
    const c = await p.$$('.at-labo .mt-champ');
    for (const [i, v] of t.entries()) await c[i].fill(String(v));
    await p.click('.lb-tester');
  }
  // le carnet : une note, un essai surprenant, le tri
  await p.click('.lb-essais li[data-essai="1"] .lb-btn-note');
  await p.fill('.lb-champ-note', 'ça monte de 2 en 2');
  await p.press('.lb-champ-note', 'Enter');
  if (!/ça monte de 2 en 2/.test(await p.textContent('.lb-essais li[data-essai="1"]'))) e.push('carnet : la note n\'est pas écrite');
  await p.click('.lb-essais li[data-essai="2"] .lb-btn-surprise');
  await p.click('.lb-tris button[data-tri=surprise]');
  const premier = await p.evaluate(() => document.querySelectorAll('.lb-essais li[data-essai]')[0].dataset.essai);
  if (premier !== '2') e.push(`carnet : le tri « 😮 d'abord » ne met pas l'essai surprenant en haut (${premier})`);
  await p.click('.lb-tris button[data-tri=non]');
  if ((await p.evaluate(() => document.querySelectorAll('.lb-essais li[data-essai]')[0].dataset.essai)) !== '2') e.push('carnet : le tri « NON d\'abord »');
  await p.click('.lb-tris button[data-tri=ordre]');
  // version 1 : un modèle SUR-AJUSTÉ (« chaque nombre est celui d'avant + 2 »), d'accord avec tout le carnet…
  await poserModele('tout pas:2');
  await p.click('.lb-soumettre');
  if (!(await p.isVisible('.lb-questions'))) e.push('labo : pas de nouvelles questions après la soumission');
  await repondreTout();
  let v = await p.textContent('.lb-verdict');
  if (!/a prédit NON, la machine a dit OUI|a prédit OUI, la machine a dit NON/.test(v) || !/n'a pas su prédire ce cas/.test(v) || !/contre-exemple/.test(v)) e.push(`labo : le modèle sur-ajusté n'est pas cassé par une question : ${v}`);
  if (!/n'a pas su prédire la question/.test(await p.textContent('.lb-versions li[data-version="1"]'))) e.push('labo : l\'histoire ne dit pas pourquoi la version 1 est tombée');
  if (!(await p.$('.lb-essais li.question.lb-contre'))) e.push('labo : le contre-exemple n\'est pas marqué dans le carnet');
  // le même modèle resoumis : refusé (il faut le changer)
  await p.click('.lb-soumettre');
  if (!/même modèle/.test(await p.textContent('.lb-verdict'))) e.push('labo : le même modèle resoumis n\'est pas signalé');
  // version 2, avec de VRAIS gestes : machine vidée, toucher le bloc 📜 de la réserve, choisir « montent » dans son menu
  await viderMachine(p, LE, 'nombres');
  const rp = await boiteReserve(p, LE, "(b) => b.type === 'mm_nombres_tout'");
  await p.mouse.click(rp.x + 6, rp.y + rp.h / 2);
  await p.waitForTimeout(250);
  const optMonte = await p.evaluate(() => window.livre.app.labo.editeur.ws().getAllBlocks(false).find((b) => b.type === 'mm_nombres_tout').getField('PROP').getOptions(false).map((o) => o[0]).find((t) => /montent/.test(t)));
  await choisirMenu(p, LE, 'PROP', optMonte, e, "(b) => b.type === 'mm_nombres_tout'");
  if (!/Les trois nombres montent/.test(await p.textContent('.at-labo .br-apercu'))) e.push(`labo : le modèle construit avec les blocs : ${await p.textContent('.at-labo .br-apercu')}`);
  await p.click('.lb-soumettre');
  await repondreTout(false);
  v = await p.textContent('.lb-verdict');
  if (!/modèle utile pour l'instant/i.test(v) || !/le plus simple/.test(v)) e.push(`labo : le modèle révisé n'est pas solide / le plus simple : ${v}`);
  if (/bonne règle|prouvé|\bjuste\b|\bcorrect|modèle (est )?vrai|est vrai\b|solide/i.test((await texteLabo()).replace(/jamais « vrai »/g, ''))) e.push(`labo : le mode scientifique dit « bonne règle », « juste », « vrai » ou « prouvé » : ${(await texteLabo()).match(/[^\n]*(bonne règle|prouvé|\bjuste\b|correct|vrai|solide)[^\n]*/i)}`);
  if ((await p.$$('.lb-versions li')).length !== 2) e.push('labo : l\'histoire du modèle n\'a pas 2 versions');
  // les défis : 5 nouvelles questions à prédire soi-même
  await p.click('.lb-bonus');
  await repondreTout(false);
  if (!/bien prédit 5 fois sur 5/.test(await p.textContent('.lb-questions'))) e.push(`labo : bilan des questions bonus : ${await p.textContent('.lb-questions')}`);
  // un modèle ÉQUIVALENT mais écrit autrement (n-pairs : « aucun nombre n'est impair »), d'abord trop gros (2 blocs) puis simplifié
  await charger('n-pairs');
  await attendreBlocs(p, LE);
  await poserModele('chaque pair et chaque !impair');
  await p.click('.lb-soumettre');
  await repondreTout();
  v = await p.textContent('.lb-verdict');
  if (!/modèle utile pour l'instant/i.test(v) || !/un modèle avec moins de blocs existe/.test(v) || !/rasoir d'Ockham/.test(v)) e.push(`labo : simplification non proposée : ${v}`);
  await poserModele('chaque !impair');
  await p.click('.lb-soumettre');
  await repondreTout();
  v = await p.textContent('.lb-verdict');
  if (!/modèle utile pour l'instant/i.test(v) || !/🏅/.test(v)) e.push(`labo : le modèle équivalent simplifié n'est pas accepté comme le plus simple : ${v}`);
  const recP = await p.evaluate(() => window.livre.lire('laboRecords', {})['n-pairs']);
  if (!recP || !recP.solide || !recP.simple || recP.tailleMin !== 1) e.push(`labo : record non gardé (${JSON.stringify(recP)})`);
  // une règle fausse : le contre-exemple est l'exemple de départ (une expérience, pas un indice)
  await charger('n-sept');
  await attendreBlocs(p, LE);
  await poserModele('un egal:8');
  await p.click('.lb-soumettre');
  if (!/n'a pas su prédire l'exemple de départ/.test(await p.textContent('.lb-verdict'))) e.push(`labo : pas de contre-exemple pour une règle fausse : ${await p.textContent('.lb-verdict')}`);
  // recommencer avec un carnet vide (combien d'essais minimum ?), dans un autre monde (machine inventée, dés)
  await p.evaluate(() => { const a = window.livre.app; a.monde = 'des'; a.niveau = 2; a.laboInventee(777); });
  await attendreBlocs(p, LE);
  await p.click('.at-labo .mt-slot-des .mt-case-piece >> nth=0');
  await p.click('.lb-tester');
  await p.evaluate(async () => { const B = await import('./rayons/science/methode/briques.js'); const l = window.livre.app.labo; l.editeur.poser(B.versArbre(l.machine.briques)); });
  await p.click('.lb-soumettre');
  await repondreTout();
  if (!/modèle utile/i.test(await p.textContent('.lb-verdict'))) e.push(`labo (dés inventée) : ${await p.textContent('.lb-verdict')}`);
  await p.click('.lb-recommencer');
  if ((await p.evaluate(() => window.livre.app.labo.essais.length)) !== 0) e.push('labo : « recommencer » ne vide pas le carnet');
  // la séance est gardée : on recharge la page, on la retrouve
  await charger('n-monte');
  await attendreBlocs(p, LE);
  await p.evaluate(() => { const l = window.livre.app.labo; l.poser([1, 5, 9]); l.tester(); l.noter(1, 'gardé ?'); });
  await ouvrir(p, `${url}#p6`);
  await p.click('.at-onglets button[data-mode=science]');
  const repris = await p.evaluate(() => { const l = window.livre.app.labo; return { id: l.machine && l.machine.id, n: l.essais.length, note: l.essais[0] && l.essais[0].note }; });
  if (repris.id !== 'n-monte' || repris.n !== 1 || repris.note !== 'gardé ?') e.push(`labo : la séance n'est pas reprise (${JSON.stringify(repris)})`);
  // bascule : mode guidé ⇄ scientifique, même machine
  await p.click('.lb-vers-guide');
  const g = await p.evaluate(() => ({ mode: window.livre.app.mode, id: window.livre.app.machine.id, cache: document.querySelector('.at-panneau').classList.contains('cache') }));
  if (g.mode !== 'hasard' || g.id !== 'n-monte' || g.cache) e.push(`bascule vers le mode guidé (${JSON.stringify(g)})`);
  await p.click('.lb-vers-labo');
  const s2 = await p.evaluate(() => ({ mode: window.livre.app.mode, id: window.livre.app.labo.machine.id, n: window.livre.app.labo.essais.length }));
  if (s2.mode !== 'science' || s2.id !== 'n-monte' || s2.n !== 0) e.push(`bascule vers le mode scientifique (${JSON.stringify(s2)})`);
  const honneur = await p.evaluate(() => { window.livre.allerA(window.livre.pages.length - 1); return document.querySelector('.texte').innerText; });
  if (!/Mode scientifique : 3 modèles utiles, dont 3 🏅/.test(honneur)) e.push(`tableau d'honneur : ${(honneur.match(/Mode scientifique[^\n]*/) || [''])[0]}`);

  // --- 6. « La machine mystère » mène à l'atelier ---
  await ouvrir(p, `${base}/livre.html?l=science/boite-noire#p10`);
  if (!(await p.$('.mt-vers-atelier a[href*="atelier-machines"]'))) e.push('boite-noire : pas de bouton vers l\'atelier dans l\'appli');
  if (!(await p.$('.texte a[href*="atelier-machines"]'))) e.push('boite-noire : pas de lien vers l\'atelier sur la dernière page');
  await p.click('.mt-vers-labo');
  await p.waitForFunction(() => window.livre && window.livre.app && window.livre.app.labo && window.livre.app.labo.machine);
  const w = await p.evaluate(() => ({ mode: window.livre.app.mode, id: window.livre.app.labo.machine.id, page: window.livre.pages[window.livre.page].id }));
  if (w.mode !== 'science' || w.id !== 'wason' || w.page !== 'science') e.push(`boite-noire → mode scientifique 2-4-6 (${JSON.stringify(w)})`);
  await p.close();
  return [];
}


// Le mode 🧪 Plan d'expérience, par de vrais gestes, à une taille donnée (touch : tablette au doigt)
async function parcoursPlan(b, base, W, H, touch, dossier, e = []) {
  const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: touch });
  const p = await ctx.newPage();
  p.on('pageerror', (x) => e.push('pageerror: ' + x.message));
  p.on('console', (m) => { if (/favicon/.test(m.location().url || '')) return; if (m.type() === 'error' || m.type() === 'warning') e.push(`console ${m.type()}: ${m.text()}`); });
  const toucher = async (sel) => { const x = p.locator(sel).first(); await x.scrollIntoViewIfNeeded(); if (touch) await x.tap(); else await x.click(); await p.waitForTimeout(120); };
  const url = `${base}/livre.html?l=science/atelier-machines`;
  await ouvrir(p, `${url}#p1`);
  await p.evaluate(() => localStorage.clear());
  const recharger = async (u) => { await p.goto(u); await p.reload({ waitUntil: 'networkidle' }); await p.waitForFunction(() => window.livre && window.livre.app); };
  await recharger(`${url}#plan`);
  if ((await p.evaluate(() => [window.livre.app.mode, window.livre.pages[window.livre.page].id].join())) !== 'plan,plan') e.push('#plan : pas sur la page du mode plan');
  await toucher('.at-plan-wason');
  await p.waitForFunction(() => window.livre.app.plan.univers); // l'inventaire des règles (machines à trois nombres)
  if (await p.isVisible('.pl-etape-plan .pl-ajouter')) e.push('plan : on peut ajouter des tests avant d\'avoir écrit son idée');
  // 1. l'idée avec les blocs : toucher le bloc 📜 de la réserve, puis son menu (« le 2e nombre est juste au milieu entre les deux autres »)
  await attendreBlocs(p, PE);
  const rp = await boiteReserve(p, PE, "(b) => b.type === 'mm_nombres_tout'");
  await p.mouse.click(rp.x + 6, rp.y + rp.h / 2);
  await p.waitForTimeout(250);
  const optMilieu = await p.evaluate(() => window.livre.app.plan.editeur.ws().getAllBlocks(false).find((x) => x.type === 'mm_nombres_tout').getField('PROP').getOptions(false).map((o) => o[0]).find((t) => /au milieu entre/.test(t)));
  await choisirMenu(p, PE, 'PROP', optMilieu, e, "(b) => b.type === 'mm_nombres_tout'");
  const apercu = await p.textContent('.pl-idee .br-apercu');
  if (!/au milieu entre les deux autres/.test(apercu)) e.push(`plan : idée en blocs : ${apercu}`);
  await toucher('.pl-valider-idee');
  if (!/au milieu entre les deux autres/.test(await p.textContent('.pl-mon-idee'))) e.push('plan : l\'idée n\'est pas fixée');
  // 2. le plan : six tests tapés au clavier, chaque prédiction validée au doigt (la proposition de l'idée)
  const ajouter = async (t) => {
    const c = await p.$$('.pl-etape-plan .mt-champ');
    for (const [i, v] of t.entries()) await c[i].fill(String(v));
    await toucher('.pl-ajouter');
  };
  const valider = async () => { for (let k = 0; k < 12; k++) { if (!(await p.$('.pl-ligne.a-valider'))) break; await toucher('.pl-ligne.a-valider .propose'); } };
  for (const t of [[8, 10, 12], [20, 22, 24], [3, 5, 7], [0, 2, 4], [95, 97, 99], [30, 32, 34]]) await ajouter(t);
  if ((await p.$$('.pl-ligne')).length !== 6) e.push(`plan : ${(await p.$$('.pl-ligne')).length} lignes au lieu de 6`);
  // pas encore validées : on ne lance pas
  await toucher('.pl-lancer');
  if (!/Valide d'abord ta prédiction/.test(await p.textContent('.pl-msg-lancer'))) e.push(`plan : lancé sans prédictions validées : ${await p.textContent('.pl-msg-lancer')}`);
  await valider();
  // l'aide : pas de NON → « cherche le NON », et des idées rivales (montrées en blocs)
  if (!/Aucun test où ton idée dit NON/.test(await p.textContent('.pl-analyse'))) e.push('plan : pas d\'encouragement à chercher le NON');
  if (!(await p.$('.pl-rivales .pl-regle'))) e.push('plan : les idées rivales ne sont pas montrées en blocs');
  await toucher('.pl-lancer');
  if (await p.isVisible('.pl-resultat')) e.push('plan : lancé sans NON sans demander confirmation');
  if (!/Lancer quand même/.test(await p.textContent('.pl-lancer'))) e.push('plan : pas de « lancer quand même »');
  // un test qui ne sert à rien : 5 – 5 – 17 (toutes les idées disent NON)
  await toucher('.pl-ligne[data-ligne="5"] .pl-enlever');
  await ajouter([5, 5, 17]); await valider();
  if (!/Ce test ne sert pas : toutes les idées disent NON ici/.test(await p.textContent('.pl-ligne[data-ligne="5"]'))) e.push(`plan : test inutile non signalé : ${await p.textContent('.pl-ligne[data-ligne="5"]')}`);
  if (dossier) await p.locator('.pl-etape-plan').screenshot({ path: `${dossier}/plan-lignes-${W}x${H}.png` });
  // on le remplace par un vrai piège : 1 – 2 – 4 (ton idée dit NON)
  await toucher('.pl-ligne[data-ligne="5"] .pl-enlever');
  await ajouter([1, 2, 4]); await valider();
  const analyse = await p.textContent('.pl-analyse');
  if (!/ton plan ne sépare pas ton idée de (cette règle, qui est|ces règles, qui sont) aussi simple/.test(analyse) || !/plus compliquées collent aussi \([\d\s\u202f]+\)/.test(analyse) || !/Mon inventaire compte [\d\s\u202f]+ règles/.test(analyse) || !/1 test où ton idée dit NON/.test(analyse) || !/personne n'a pensé/.test(analyse)) e.push(`plan : analyse : ${analyse}`);
  if (/essaie plutôt|propose|par exemple \d|teste \d/i.test(analyse)) e.push('plan : l\'analyse propose un test à la place de l\'enfant');
  // le rasoir d'Ockham : la page « Il y a toujours une règle plus compliquée » montre un plan concluant
  const pageSimple = await p.evaluate(() => window.livre.pages.findIndex((x) => x.id === 'plan-simple'));
  if (pageSimple < 0 || !/vrai-ou-utile/.test(await p.evaluate((k) => { const t = window.livre.pages[k].texte; return typeof t === 'string' ? t : ''; }, pageSimple))) e.push('page rasoir d\'Ockham absente ou sans lien vers Vrai ou utile ?');
  if (dossier) await p.locator('.pl-analyse').screenshot({ path: `${dossier}/plan-analyse-${W}x${H}.png` });
  // 4. on lance tout : tableau et conclusion
  await toucher('.pl-lancer');
  const lignes = await p.$$eval('.pl-tableau tbody tr', (l) => l.map((x) => x.className));
  if (lignes.length !== 6 || lignes.filter((c) => c === 'rate').length !== 1) e.push(`plan : tableau ${JSON.stringify(lignes)}`);
  if (!/Ces tests contredisent ton idée : laquelle changer/.test(await p.textContent('.pl-conclusion'))) e.push('plan : conclusion');
  if (await p.$('.pl-ajouter')) e.push('plan : on peut encore ajouter un test isolé après le lancement');
  if (dossier) await p.locator('.pl-resultat').screenshot({ path: `${dossier}/plan-resultat-${W}x${H}.png` });
  if (await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)) e.push('plan : déborde en largeur');
  // 5. l'histoire, gardée dans le projet ; on recharge
  const projet = await p.evaluate(() => window.livre.projets && window.livre.projets.travail().livre.plans);
  if (!projet || !projet.historique || projet.historique.length !== 1) e.push(`plan : l'histoire n'est pas dans le projet (${JSON.stringify(projet).slice(0, 120)})`);
  await recharger(`${url}#plan`);
  const repris = await p.evaluate(() => ({ n: document.querySelectorAll('.pl-liste-histoire li').length, idee: window.livre.app.plan.etat.idee && window.livre.app.plan.etat.idee.texte, lance: !!window.livre.app.plan.etat.resultat }));
  if (repris.n !== 1 || !/au milieu/.test(repris.idee || '') || !repris.lance) e.push(`plan : après rechargement ${JSON.stringify(repris)}`);
  if (!/Idée : « Le 2e nombre est juste au milieu entre les deux autres »/.test(await p.textContent('.pl-histoire')) || !/Contredite/.test(await p.textContent('.pl-histoire'))) e.push(`plan : histoire ${await p.textContent('.pl-histoire')}`);
  // bascule vers le mode scientifique et retour (le plan est toujours là)
  await toucher('.pl-vers-labo');
  if ((await p.evaluate(() => [window.livre.app.mode, window.livre.app.labo.machine.id].join())) !== 'science,wason') e.push('bascule plan → scientifique');
  await toucher('.lb-vers-plan');
  if ((await p.evaluate(() => [window.livre.app.mode, window.livre.app.plan.machine.id, !!window.livre.app.plan.etat.resultat].join())) !== 'plan,wason,true') e.push('bascule scientifique → plan');
  // changer d'idée (une idée toute prête) : le plan revient, à relancer
  await toucher('.pl-changer-apres');
  await toucher('.pl-choix-idee button[data-choix=liste]');
  await toucher('.pl-idee-prete[data-idee=regle]');
  if (!(await p.isVisible('.pl-ajouter')) || (await p.$$('.pl-ligne')).length !== 6) e.push('plan : changer d\'idée ne garde pas le plan à relancer');
  if (dossier) await p.screenshot({ path: `${dossier}/plan-${W}x${H}.png` });
  await ctx.close();
  return e;
}

// Le mode 🥼 Labo (sans aucune aide), par de vrais gestes, à une taille donnée
async function parcoursPaillasse(b, base, W, H, touch, dossier, e = []) {
  const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: touch });
  const p = await ctx.newPage();
  p.on('pageerror', (x) => e.push('pageerror: ' + x.message));
  p.on('console', (m) => { if (/favicon/.test(m.location().url || '')) return; if (m.type() === 'error' || m.type() === 'warning') e.push(`console ${m.type()}: ${m.text()}`); });
  const toucher = async (sel) => { const x = p.locator(sel).first(); await x.scrollIntoViewIfNeeded(); if (touch) await x.tap(); else await x.click(); await p.waitForTimeout(120); };
  const url = `${base}/livre.html?l=science/atelier-machines`;
  await ouvrir(p, `${url}#p1`);
  await p.evaluate(() => localStorage.clear());
  await p.reload({ waitUntil: 'networkidle' }); await p.waitForFunction(() => window.livre && window.livre.app);
  await toucher('.at-onglets button[data-mode=paillasse]');
  await toucher('.at-paillasse-wason');
  if (!(await p.$('.at-progression button[data-vers=science]')) || !(await p.$('.at-progression button[data-vers=plan]'))) e.push('labo : pas de progression 🔬 → 🧪 → 🥼');
  if (await p.$('.at-paillasse .pl-analyse, .at-paillasse .pl-idee, .at-paillasse .pl-pari')) e.push('labo : une aide du plan d\'expérience est là');
  await p.fill('.pa-serie.courante .pa-notes', 'Mon idée : ça monte. 1-2-3 OUI, 3-2-1 NON, 5-5-5 NON');
  for (const t of [[1, 2, 3], [3, 2, 1], [5, 5, 5]]) {
    const c = await p.$$('.pa-serie.courante .mt-champ');
    for (const [i, v] of t.entries()) await c[i].fill(String(v));
    await toucher('.pa-ajouter');
  }
  if ((await p.$$('.pa-essais li')).length !== 3) e.push('labo : la série n\'a pas 3 tests');
  if (await p.$('.pa-relire, .pa-voir-regle')) e.push('labo : relecture ou règle avant la conclusion');
  await toucher('.pa-lancer');
  const rep = await p.$$eval('.pa-reponses li', (l) => l.map((x) => x.textContent));
  if (rep.length !== 3 || !/OUI/.test(rep[0]) || !/NON/.test(rep[1])) e.push(`labo : réponses ${JSON.stringify(rep)}`);
  const vue = await p.textContent('.pa-serie.courante');
  if (/[✔✘]\s*$|bravo|résist|contredi|réfut|surprise|prédi(t|sait) (OUI|NON)/i.test(vue.replace('✔ J\'ai écrit ma conclusion', '')) || (await p.$('.pa-reponses .pl-marque'))) e.push(`labo : un verdict ou un ✔/✘ est montré : ${vue}`);
  if (await p.$('.pa-relire, .pa-voir-regle')) e.push('labo : relecture avant la conclusion');
  await toucher('.pa-conclure');
  if (!/Écris d'abord ta conclusion/.test(await p.textContent('.pa-msg'))) e.push('labo : conclusion vide acceptée');
  await p.fill('.pa-conclusion', 'Ça monte : 3-2-1 et 5-5-5 disent NON comme prévu.');
  await toucher('.pa-conclure');
  if (dossier) await p.locator('.pa-carnet').screenshot({ path: `${dossier}/labo-carnet-${W}x${H}.png` });
  // relecture (facultative) : l'idée choisie maintenant, puis la règle si on la demande
  await toucher('.pa-relire');
  await toucher('.pa-idee[data-idee=regle]');
  const rl = await p.textContent('.pa-relecture');
  if (!/Relecture/.test(rl) || !/n° 1 OUI, n° 2 NON, n° 3 NON/.test(rl) || !/aussi simple|départageait/.test(rl)) e.push(`labo : relecture ${rl}`);
  await toucher('.pa-voir-regle');
  if (!/montent/.test(await p.textContent('.pa-regle'))) e.push('labo : la règle n\'est pas montrée');
  if (dossier) await p.locator('.pa-carnet').screenshot({ path: `${dossier}/labo-relecture-${W}x${H}.png` });
  // plusieurs séries, gardées dans le projet, reprises après rechargement
  await toucher('.pa-nouvelle');
  if ((await p.$$('.pa-serie')).length !== 2) e.push('labo : pas de 2e série');
  await p.fill('.pa-serie.courante .pa-notes', 'Série 2 : et les négatifs ?');
  await p.waitForTimeout(200);
  const projet = await p.evaluate(() => window.livre.projets && window.livre.projets.travail().livre.paillasse);
  if (!projet || !projet.encours || projet.encours.series.length !== 2) e.push(`labo : pas dans le projet (${JSON.stringify(projet).slice(0, 100)})`);
  await p.reload({ waitUntil: 'networkidle' }); await p.waitForFunction(() => window.livre && window.livre.app);
  await toucher('.at-onglets button[data-mode=paillasse]');
  const repris = await p.evaluate(() => ({ n: document.querySelectorAll('.pa-serie').length, notes: document.querySelector('.pa-serie.courante .pa-notes').value, c: document.querySelector('.pa-serie[data-serie="0"]').textContent }));
  if (repris.n !== 2 || !/négatifs/.test(repris.notes) || !/Ça monte : 3-2-1/.test(repris.c)) e.push(`labo : après rechargement ${JSON.stringify(repris).slice(0, 160)}`);
  if (await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)) e.push('labo : déborde en largeur');
  // la progression : 🥼 → 🧪 avec la même machine
  await toucher('.at-progression button[data-vers=plan]');
  if ((await p.evaluate(() => [window.livre.app.mode, window.livre.app.plan.machine.id].join())) !== 'plan,wason') e.push('progression 🥼 → 🧪');
  await ctx.close();
  return e;
}

(async () => {
  const [base, w, h, dossier] = process.argv.slice(2);
  const tailles = process.env.PARCOURS_SEUL || process.env.PLAN_SEUL ? [] : w ? [[+w, +h]] : [[1280, 800], [1024, 768], [800, 1200]];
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
          // seulement les champs visibles (le mode scientifique a ses propres champs, cachés dans les autres onglets)
          const c = await p.$$('.mt-champ:visible');
          if (c.length) for (const [k, v] of ['3', '5', '8'].entries()) if (c[k]) await c[k].fill(v);
          const mt = await p.$('.mt-champ-mot:visible'); if (mt) await mt.fill('chat');
          const bt = await p.$('.mt-tester:visible'); if (bt) await toucher(bt);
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
      for (const mode of ['hasard', 'parcours', 'defi', 'jour', 'fabrique', 'deux', 'science', 'plan', 'paillasse']) {
        await p.click(`.at-onglets button[data-mode=${mode}]`);
        for (const m of ['nombres', 'tuiles', 'mots', 'cartes', 'des']) {
          const bm = await p.$(`.at-mode .at-mondes button[data-monde=${m}]`);
          if (bm) { await toucher(bm); await p.waitForTimeout(60); }
          if (mode === 'hasard') { await toucher(await p.$('.at-hasard-gen')); }
          if (mode === 'science') { await toucher(await p.$('.at-labo-gen')); await p.waitForTimeout(300); }
          if (mode === 'plan') { await toucher(await p.$('.at-plan-gen')); await p.waitForTimeout(300); }
          if (mode === 'paillasse') { await toucher(await p.$('.at-paillasse-gen')); await p.waitForTimeout(200); }
          if (await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)) errs.push(`mode ${mode} / ${m} : déborde en largeur`);
          if (dossier && mode !== 'jour' && mode !== 'deux') await p.screenshot({ path: `${dossier}/atelier-${mode}-${m}-${W}x${H}.png`, fullPage: false });
        }
      }
      console.log(`${W}×${H} atelier-machines (${n} pages) : ${errs.length ? errs.join(' | ') : 'aucune erreur'}`);
      total += errs.length;
      await p.close();
    }
    const errs = [];
    if (!process.env.PLAN_SEUL) try { errs.push(...await parcours(b, base, errs)); } catch (x) { errs.push(`exception : ${x.message.split('\n')[0]}`); if (process.env.DEBUG) console.log(x.stack); }
    console.log(`parcours précis : ${errs.length ? errs.join(' | ') : 'aucune erreur'}`);
    total += errs.length;
    for (const [W, H, touch] of (process.env.PLAN_TAILLE ? [JSON.parse(process.env.PLAN_TAILLE)] : [[1280, 800, false], [1024, 768, true], [800, 1200, false]])) {
      const ep = [];
      try { await parcoursPlan(b, base, W, H, touch, dossier, ep); } catch (x) { ep.push(`exception : ${x.message.split('\n')[0]}`); if (process.env.DEBUG) console.log(x.stack); }
      console.log(`plan d'expérience ${W}×${H}${touch ? ' (doigt)' : ''} : ${ep.length ? ep.join(' | ') : 'aucune erreur'}`);
      total += ep.length;
      const el2 = [];
      try { await parcoursPaillasse(b, base, W, H, touch, dossier, el2); } catch (x) { el2.push(`exception : ${x.message.split('\n')[0]}`); if (process.env.DEBUG) console.log(x.stack); }
      console.log(`labo 🥼 ${W}×${H}${touch ? ' (doigt)' : ''} : ${el2.length ? el2.join(' | ') : 'aucune erreur'}`);
      total += el2.length;
    }
  } finally { await b.close(); }
  console.log(total ? `${total} erreur(s)` : 'aucune erreur');
  process.exit(total ? 1 : 0);
})();
