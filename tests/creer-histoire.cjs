// SPDX-License-Identifier: LGPL-3.0-or-later
// Parcourt chaque page des livres de la planche « Raconter une histoire » (rayon Créer et raconter) : clique chaque
// « Montre-moi », vérifie le bouton « 🔊 Lis-moi », que rien ne déborde en largeur, et relève les erreurs de la console.
// Puis des parcours précis : fiche personnage (créer, garder, recharger, imprimer), tri adjuvants/opposants, frise
// glissée au vrai pointeur, dés, les 12 BD d'exemple, le plan d'histoire → BD (#bd=…) lisible par format.js,
// et chaque exemple ouvert dans l'atelier BD (si l'atelier est là).
// Planche « Mythes, légendes et genres » : quiz, tri des archétypes, tirage de Propp, téléphone, et chaque bouton
// « En faire une BD » produit un document lisible par format.js.
// usage : node tests/creer-histoire.cjs http://127.0.0.1:8842 [largeur hauteur]
//         (sans largeur : 1280×800, 1024×768, 800×1200) ; PARCOURS_SEUL=1 : seulement les parcours précis
const { chromium } = require('playwright');
const LIVRES = ['histoire-heros', 'histoire-obstacle', 'histoire-chemin', 'histoire-ameliorer', 'histoire-libre', 'mythes-familles', 'voyage-heros', 'contes-propp', 'genres', 'mythes-pourquoi'];

const attendreLivre = (p) => p.waitForFunction(() => window.livre && window.livre.app);
function surveiller(p, errs) {
  p.on('console', (m) => { if (/favicon/.test(m.location().url || '')) return; if (m.type() === 'error' || m.type() === 'warning') errs.push(`${m.type()}: ${m.text()}`); });
  p.on('pageerror', (e) => errs.push(`pageerror: ${e.message}`));
  p.on('requestfailed', (r) => errs.push(`requête ratée: ${r.url()}`));
  p.on('dialog', (d) => d.accept());
}

async function parcours(b, base) {
  const e = [];
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
  const errs = [];
  surveiller(p, errs);
  const ouvrir = async (id, page) => { await p.goto(`${base}/livre.html?l=creer/${id}#p${page}`, { waitUntil: 'networkidle' }); await attendreLivre(p); await p.evaluate((k) => window.livre.allerA(k), page - 1); await p.waitForTimeout(150); };

  // --- Fiche personnage : créer, choisir des morceaux, écrire, recharger, imprimer ---
  await ouvrir('histoire-heros', 6);
  await p.evaluate(() => localStorage.clear());
  await p.reload({ waitUntil: 'networkidle' }); await attendreLivre(p);
  await p.click('.hs-barre button[data-role=nouvelle]');
  await p.click('.hs-apparence .hs-choix button[data-v=chat]');
  await p.click('.hs-apparence .hs-choix button[data-v=couronne]');
  await p.fill('input[data-cle=nom]', 'Zéphyr');
  await p.fill('input[data-cle=veut]', 'trouver le trésor du grenier');
  await p.click('.hs-champ:has(input[data-cle=peur]) .hs-idees button >> nth=0');
  await p.waitForTimeout(100);
  if (!/Zéphyr/.test(await p.textContent('.hs-carte-fiche'))) e.push('fiche : le nom n\'apparaît pas sur la fiche');
  if (!(await p.evaluate(() => window.livre.reussites().fiche))) e.push('fiche : réussite non gardée');
  await p.reload({ waitUntil: 'networkidle' }); await attendreLivre(p);
  const gardee = await p.evaluate(() => { const f = JSON.parse(localStorage.getItem('exploratheque.creer.histoire.fiches') || '[]'); return f.find((x) => x.nom === 'Zéphyr'); });
  if (!gardee || gardee.perso.espece !== 'chat' || gardee.perso.accessoire !== 'couronne' || gardee.peur !== 'le noir') e.push(`fiche : mal gardée après rechargement ${JSON.stringify(gardee)}`);
  if (!/trésor du grenier/.test(await p.textContent('.hs-carte-fiche'))) e.push('fiche : pas réaffichée après rechargement');
  await p.emulateMedia({ media: 'print' });
  await p.evaluate(() => window.dispatchEvent(new Event('beforeprint')));
  const imp = await p.evaluate(() => ({ fiche: getComputedStyle(document.querySelector('.hs-carte-fiche')).display, editeur: getComputedStyle(document.querySelector('.hs-editeur')).display, gauche: getComputedStyle(document.querySelector('.page-gauche')).display }));
  if (imp.fiche === 'none' || imp.editeur !== 'none' || imp.gauche !== 'none') e.push(`impression de la fiche : ${JSON.stringify(imp)}`);
  await p.emulateMedia({ media: 'screen' });
  await p.evaluate(() => window.dispatchEvent(new Event('afterprint')));

  // --- Le problème : choisir l'histoire 2, trier adjuvants / opposants, garder le problème ---
  await ouvrir('histoire-obstacle', 1);
  await p.click('.hs-panneau button[data-r=b]');
  if (!(await p.evaluate(() => window.livre.reussites().probleme))) e.push('obstacle : l\'histoire 2 n\'est pas reconnue');
  await ouvrir('histoire-obstacle', 4);
  const camps = { mamie: 'aide', tempete: 'empeche', peur: 'empeche', mouette: 'aide', grignot: 'empeche', courage: 'aide', pont: 'empeche', parapluie: 'aide' };
  await p.click('.hs-role[data-role=tempete] button[data-camp=aide]');
  await p.click('button[data-role=verifier]');
  for (const [id, camp] of Object.entries(camps)) await p.click(`.hs-role[data-role=${id}] button[data-camp=${camp}]`);
  await p.click('button[data-role=verifier]');
  if (!(await p.evaluate(() => window.livre.reussites().actantiel))) e.push(`actantiel : bon tri refusé (${await p.textContent('.hs-dit')})`);
  // hypothèse d'abord : une seule vérification, et les cartes ne se déplacent plus
  if (!(await p.$eval('button[data-role=verifier]', (b) => b.disabled))) e.push('actantiel : on peut vérifier deux fois');
  if (await p.$('.hs-role button[data-camp]')) e.push('actantiel : les cartes bougent encore après la vérification');
  await ouvrir('histoire-obstacle', 7);
  await p.click('.hs-champ:has(input[data-cle=obstacle]) .hs-idees button >> nth=2');
  await p.click('.hs-panneau .hs-choix button[data-v=espace]');
  await p.click('button[data-role=garder]');
  const avecProbleme = await p.evaluate(() => JSON.parse(localStorage.getItem('exploratheque.creer.histoire.fiches')).find((x) => x.nom === 'Zéphyr'));
  if (!avecProbleme || !avecProbleme.obstacle || avecProbleme.lieu !== 'espace') e.push(`obstacle : problème non gardé dans la fiche ${JSON.stringify(avecProbleme)}`);

  // --- Le chemin : glisser les cartes au vrai pointeur dans la frise ---
  await ouvrir('histoire-chemin', 2);
  for (const [i, id] of ['si', 'ep', 'pe', 'er', 'sf'].entries()) {
    const carte = await p.$(`.hs-reserve-cartes .hs-carte-histoire[data-carte=${id}]`);
    const caseB = await p.$(`.hs-case[data-case="${i}"]`);
    if (!carte || !caseB) { e.push(`frise : carte ${id} ou case ${i} absente`); break; }
    const a = await carte.boundingBox(); const c = await caseB.boundingBox();
    await p.mouse.move(a.x + a.width / 2, a.y + 12);
    await p.mouse.down();
    await p.mouse.move(a.x + a.width / 2 + 20, a.y + 30, { steps: 4 });
    await p.mouse.move(c.x + c.width / 2, c.y + c.height / 2, { steps: 8 });
    await p.mouse.up();
    await p.waitForTimeout(80);
  }
  const ordre = await p.evaluate(() => window.livre.app.f.ordre());
  if (ordre.join() !== 'si,ep,pe,er,sf') e.push(`frise : ordre après glisser ${ordre.join()}`);
  // hypothèse d'abord : rien n'est dit pendant le rangement, puis UNE vérification
  if (await p.evaluate(() => window.livre.reussites().ordre)) e.push('frise : réussite donnée avant la vérification');
  await p.click('button[data-role=verifier-frise]');
  if (!(await p.evaluate(() => window.livre.reussites().ordre))) e.push('frise : réussite « ordre » non gardée');
  if (!(await p.$eval('button[data-role=verifier-frise]', (b) => b.disabled))) e.push('frise : on peut vérifier deux fois');
  if (!(await p.evaluate(() => (window.livre.lire('hypotheses', []) || []).some((h) => h.id === 'ordre-tom')))) e.push('frise : la vérification n\'est pas notée dans « Tes hypothèses »');
  // échanger deux cartes (toucher puis toucher) : la lecture change
  await ouvrir('histoire-chemin', 3);
  const avant = await p.textContent('.hs-lecture');
  await p.click('.hs-case[data-case="4"] .hs-carte-histoire');
  await p.click('.hs-case[data-case="0"] .hs-case-nom');
  const apres = await p.textContent('.hs-lecture');
  if (avant === apres || !/^📖 L'histoire, dans cet ordre :\s*Finalement/.test(apres.trim())) e.push(`frise : l'échange ne change pas la lecture (${apres.slice(0, 80)})`);
  if (!/fin/.test(await p.textContent('.bulle'))) e.push('frise : pas de remarque quand on commence par la fin');
  // tension : ajouter des péripéties
  await ouvrir('histoire-chemin', 4);
  await p.click('button[data-role=plus]'); await p.click('button[data-role=plus]');
  if ((await p.$$('.hs-case')).length !== 7) e.push('tension : les péripéties en plus n\'ajoutent pas de cases');
  // dés
  await ouvrir('histoire-chemin', 7);
  await p.click('.hs-de[data-de=heros] button');
  const t1 = await p.evaluate(() => window.livre.app.lancer(() => 0));
  const t2 = await p.evaluate(() => window.livre.app.lancer(() => 0.99));
  if (t1.heros !== t2.heros || t1.lieu === t2.lieu) e.push('dés : le dé gardé change, ou les autres ne changent pas');

  // --- Rendre meilleure : les 12 BD s'affichent, avec le lien vers l'atelier ---
  for (let k = 2; k <= 7; k++) {
    await ouvrir('histoire-ameliorer', k);
    await p.waitForSelector('.hs-bd.apres svg.planche-bd');
    const n = await p.$$eval('.hs-bd svg.planche-bd', (s) => s.length);
    const liens = await p.$$eval('.hs-bd a[data-role=atelier]', (a) => a.map((x) => x.getAttribute('href')));
    if (n !== 2 || liens.length !== 2 || !liens.every((h) => /^livre\.html\?l=creer\/atelier-bd&exemple=[a-z]+-(mauvais|bon)$/.test(h))) e.push(`améliorer page ${k} : ${n} BD, liens ${liens}`);
  }

  // --- Plan d'histoire → BD ---
  await ouvrir('histoire-libre', 5);
  await p.evaluate(() => localStorage.removeItem('exploratheque.creer.histoire.plan'));
  await p.reload({ waitUntil: 'networkidle' }); await attendreLivre(p);
  await p.click('button[data-heros]:not([data-heros=""])');
  for (const id of ['si', 'ep', 'pe', 'er']) await p.click(`button[data-idee=${id}]`);
  await p.fill('textarea[data-etape=sf]', 'Finalement, Zéphyr partagea le trésor avec tout le village.');
  await p.fill('input[data-cle=titre]', 'Le trésor du grenier');
  await ouvrir('histoire-libre', 6);
  if (!(await p.$('.hs-apercu-bd svg.planche-bd'))) e.push('plan : pas d\'aperçu de la BD');
  const adresse = await p.evaluate(() => window.livre.app.adresse());
  const lu = await p.evaluate(async (a) => {
    const F = await import('./rayons/creer/bd/format.js');
    const doc = await F.decoderDoc(a.split('#bd=')[1]);
    return { pb: F.validerDocument(doc), cases: doc.pages[0].cases.length, recits: doc.pages[0].elements.filter((x) => x.type === 'recitatif').map((x) => x.texte), titre: doc.titre, perso: doc.personnages[0] && doc.personnages[0].nom };
  }, adresse);
  if (!/^livre\.html\?l=creer\/atelier-bd#bd=/.test(adresse)) e.push(`plan : adresse ${adresse.slice(0, 60)}`);
  if (lu.pb.length || lu.cases !== 5 || lu.titre !== 'Le trésor du grenier' || lu.perso !== 'Zéphyr' || !/Zéphyr partagea/.test(lu.recits[4] || '')) e.push(`plan : BD décodée incorrecte ${JSON.stringify(lu)}`);

  // --- Mythes : quiz, archétypes, tirage, téléphone, BD ---
  // le bouton « En faire une BD » ouvre l'atelier avec #bd=… : on relit le document depuis l'adresse
  const bdDepuisBouton = async () => {
    const vues = [];
    const noter = (f) => { if (f === p.mainFrame()) vues.push(f.url()); };
    p.on('framenavigated', noter);
    await p.click('button[data-role=en-bd]');
    await p.waitForFunction(() => /atelier-bd/.test(location.search) && window.livre && window.livre.app, null, { timeout: 8000 });
    p.off('framenavigated', noter);
    const code = (vues.find((u) => u.includes('#bd=')) || '').split('#bd=')[1];
    if (!code) return { pb: [`pas d'adresse #bd= (${vues.join(' ')})`] };
    return p.evaluate(async (c) => { const F = await import('./rayons/creer/bd/format.js'); const d = await F.decoderDoc(c); return { pb: F.validerDocument(d), cases: d.pages[0].cases.length, recits: d.pages[0].elements.filter((x) => x.type === 'recitatif').map((x) => x.texte) }; }, code);
  };
  await ouvrir('mythes-familles', 7);
  // hypothèse d'abord : pas de « Question suivante » ni de réponse avant ; une carte touchée verrouille la question
  if (await p.isVisible('.my-quiz button[data-role=suivante]')) e.push('quiz des familles : « suivante » visible avant la réponse');
  if (await p.$('.my-quiz .hyp-comparaison')) e.push('quiz des familles : réponse visible avant l\'hypothèse');
  for (const v of ['fable', 'mythe', 'conte', 'epopee', 'legende', 'mythe', 'fable', 'legende']) {
    await p.click(`.my-quiz button[data-v=${v}]`);
    const libres = await p.$$eval('.my-quiz .hyp-carte', (xs) => xs.filter((x) => !x.disabled).length);
    if (libres !== 1) { e.push(`quiz des familles : ${libres} cartes encore touchables après le verrou`); break; }
    await p.click('.my-quiz button[data-role=suivante]');
  }
  if (!/8 hypothèses sur 8 confirmées/.test(await p.textContent('.my-quiz'))) e.push(`quiz des familles : ${await p.textContent('.my-quiz')}`);
  await ouvrir('voyage-heros', 2);
  await p.click('.my-etape[data-etape=mentor]');
  if (!/pelote de fil/.test(await p.textContent('.my-detail'))) e.push('voyage : le mentor de Thésée n\'apparaît pas');
  await p.click('.hs-choix button[data-v=plume]');
  await p.click('.my-etape[data-etape=mentor]');
  if (!/Zaza/.test(await p.textContent('.my-detail'))) e.push('voyage : le mentor de Plume n\'apparaît pas');
  await ouvrir('voyage-heros', 5);
  const tri = { plume: 'heros', zaza: 'mentor', carte: 'messager', heron: 'gardien', grignot: 'filou', herisson: 'allie', tempete: 'ombre' };
  if (await p.$('.my-tri .hyp-comparaison')) e.push('archétypes : réponse visible avant l\'hypothèse');
  for (const [id, v] of Object.entries(tri)) await p.click(`.my-tri[data-perso=${id}] button[data-v=${v}]`);
  if ((await p.$$('.my-tri .hyp-comparaison')).length !== 7) e.push('archétypes : il manque des comparaisons');
  if (!(await p.evaluate(() => window.livre.reussites().archetypes))) e.push('archétypes : bon tri non reconnu');
  await ouvrir('voyage-heros', 6);
  await p.fill('textarea[data-etape=ordinaire]', 'Une fourmi vit dans un pot de fleurs.');
  let bd = await bdDepuisBouton();
  if (bd.pb.length || bd.cases !== 8 || bd.recits[0] !== 'Une fourmi vit dans un pot de fleurs.') e.push(`voyage → BD : ${JSON.stringify(bd)}`);
  await ouvrir('contes-propp', 3);
  await p.evaluate(() => window.livre.app.tirer(() => 0));
  if ((await p.$$('.my-carte-conte')).length !== 8) e.push('Propp : tirage incomplet');
  bd = await bdDepuisBouton();
  if (bd.pb.length || bd.cases !== 8 || !/source/.test(bd.recits[0])) e.push(`Propp → BD : ${JSON.stringify(bd)}`);
  await ouvrir('genres', 3);
  const idee = await p.evaluate(() => window.livre.app.melanger(4, 2));
  if (!/Enquête \+ Fantasy/.test(idee)) e.push(`mélangeur : ${idee}`);
  await ouvrir('mythes-pourquoi', 4);
  for (let k = 0; k < 6; k++) await p.click('button[data-role=raconter]');
  if ((await p.$$('.my-telephone li')).length !== 7 || !(await p.evaluate(() => window.livre.reussites().telephone))) e.push('téléphone : les 7 versions ne s\'affichent pas');
  await ouvrir('mythes-pourquoi', 5);
  await p.fill('textarea[data-etape=ep]', 'Un jour, la lune voulut jouer à cache-cache.');
  bd = await bdDepuisBouton();
  if (bd.pb.length || bd.cases !== 5 || !/cache-cache/.test(bd.recits[1] || '')) e.push(`mythe → BD : ${JSON.stringify(bd)}`);

  // --- Dans l'atelier BD (si le livre existe sur cette branche) ---
  const atelier = require('fs').existsSync(require('path').join(__dirname, '..', 'rayons/creer/livres/atelier-bd.js'));
  if (atelier) {
    const ids = await p.evaluate(async () => (await import('./rayons/creer/histoire/exemples-source.js')).tousLesExemples().map((x) => x.id));
    for (const id of ids) {
      const q = await b.newPage({ viewport: { width: 1280, height: 800 } });
      const er = [];
      surveiller(q, er);
      await q.goto(`${base}/livre.html?l=creer/atelier-bd&exemple=${id}`, { waitUntil: 'networkidle' });
      await attendreLivre(q); await q.waitForTimeout(300);
      if (!(await q.$('svg'))) er.push('aucun dessin');
      if (er.length) e.push(`atelier, exemple ${id} : ${er.join(' | ')}`);
      await q.close();
    }
    const q = await b.newPage({ viewport: { width: 1280, height: 800 } });
    const er = [];
    surveiller(q, er);
    await q.goto(`${base}/${adresse}`, { waitUntil: 'networkidle' }); await attendreLivre(q); await q.waitForTimeout(300);
    if (er.length) e.push(`atelier, plan #bd= : ${er.join(' | ')}`);
    await q.close();
  } else console.log('(atelier BD absent de cette branche : ouverture des exemples non testée)');
  if (errs.length) e.push(...errs.map((x) => `parcours : ${x}`));
  await p.close();
  return e;
}

(async () => {
  const [base, w, h] = process.argv.slice(2);
  const tailles = process.env.PARCOURS_SEUL ? [] : w ? [[+w, +h]] : [[1280, 800], [1024, 768], [800, 1200]];
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--headless=new'] });
  let total = 0;
  const toucher = async (x) => { try { if (await x.isVisible()) await x.click({ timeout: 800 }); } catch { /* caché ou recouvert */ } };
  try {
    for (const [W, H] of tailles) {
      for (const id of LIVRES) {
        const p = await b.newPage({ viewport: { width: W, height: H } });
        const errs = [];
        surveiller(p, errs);
        await p.goto(`${base}/livre.html?l=creer/${id}#p1`, { waitUntil: 'networkidle' }); await attendreLivre(p);
        const n = await p.evaluate(() => window.livre.pages.length);
        for (let i = 0; i < n; i++) {
          await p.evaluate((k) => window.livre.allerA(k), i);
          await p.waitForTimeout(220);
          if (await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)) errs.push(`page ${i + 1} : déborde en largeur`);
          if (!(await p.$('.texte > .bouton-lire'))) errs.push(`page ${i + 1} : pas de bouton « Lis-moi »`);
          for (const x of await p.$$('.texte button[data-action]')) { await toucher(x); await p.waitForTimeout(120); }
          for (const x of (await p.$$('.appli .hs-choix button, .appli .hs-carte, .appli .hs-idees button')).slice(0, 8)) { await toucher(x); await p.waitForTimeout(40); }
          const petits = await p.$$eval('.appli button, .texte button.montre', (bs) => bs.filter((x) => x.offsetParent && x.getBoundingClientRect().height < 30).map((x) => x.textContent.trim()).slice(0, 3));
          if (petits.length) errs.push(`page ${i + 1} : boutons trop petits ${petits.join(' / ')}`);
        }
        if (errs.length) { total += errs.length; console.log(`✗ ${id} ${W}×${H}\n  ${errs.join('\n  ')}`); } else console.log(`✓ ${id} ${W}×${H} (${n} pages)`);
        await p.close();
      }
    }
    const e = await parcours(b, base);
    total += e.length;
    console.log(e.length ? `✗ parcours\n  ${e.join('\n  ')}` : '✓ parcours précis');
  } finally { await b.close(); }
  console.log(total ? `${total} erreur(s)` : 'aucune erreur');
  process.exit(total ? 1 : 0);
})();
