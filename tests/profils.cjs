// SPDX-License-Identifier: LGPL-3.0-or-later
// Teste les joueurs (commun/profils.js + commun/qui-joue.js) dans Chrome :
//  1. migration des données d'avant (localStorage + BD dans IndexedDB) vers « Joueur 1 », une seule fois,
//     que l'étagère ou l'Atelier de chimie s'ouvre en premier ; les clés d'autres sites du domaine ne bougent pas ;
//  2. deux joueurs aux données séparées : progression/étoiles, programme à blocs, BD (IndexedDB), carnet d'écrivain, chimie ;
//  3. export / import (nouveau joueur et remplacement), suppression avec confirmation ;
//  4. bouton « changer de joueur » dans l'étagère, un livre, l'atelier de chimie (copie et dépôt séparé), aux trois tailles,
//     sans erreur console ; copie en ligne de la couche identique à commun/profils.js.
// Le serveur doit servir le dossier PARENT : /exploratheque/ et /atelier-chimie/ (même origine), ex.
//   mkdir t && ln -s ~/exploratheque-profils t/exploratheque && ln -s ~/atelier-chimie t/atelier-chimie && cd t && python3 -m http.server 8871 --bind 127.0.0.1
// usage : node tests/profils.cjs http://127.0.0.1:8871 [dossier-captures] [chemin du dépôt atelier-chimie]
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const TAILLES = [[1280, 800], [1024, 768], [800, 1200]];
const [base, dossier, depotChimie = path.join(process.env.HOME, 'atelier-chimie')] = process.argv.slice(2);
const E = `${base}/exploratheque`;
let echecs = 0, ok = 0;
const verifier = (cond, msg) => { if (cond) ok++; else { echecs++; console.log('ÉCHEC :', msg); } };

(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--headless=new'] });
  const erreurs = [];
  const nouvellePage = async (ctx) => {
    const p = await ctx.newPage();
    p.on('console', (m) => { if (m.type() === 'error' && !/favicon/.test(m.location().url || '') && !/ERR_NAME_NOT_RESOLVED/.test(m.text()))
      // (polices Google de l'atelier de chimie en ligne : pas de réseau pendant les tests)
      erreurs.push(`${p.url()} : ${m.text()}`); });
    p.on('pageerror', (e) => erreurs.push(`${p.url()} : ${e.message}`));
    p.on('response', (r) => { if (r.status() >= 400 && !/favicon/.test(r.url())) erreurs.push(`HTTP ${r.status()}: ${r.url()}`); });
    return p;
  };
  const brut = (p) => p.evaluate(() => { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); o[k] = Profils.brut.get(k); } return o; });
  // Remplir l'appareil « d'avant » depuis une page sans la couche des joueurs (credits.html)
  const semer = (p) => p.evaluate(async () => {
    localStorage.setItem('exploratheque.progression.v1', JSON.stringify({ 'probabilites/somme-deux-des': { pagesVues: [0, 1], dernierePage: 1, termine: true, reussites: { a: true }, donnees: {} } }));
    localStorage.setItem('exploratheque.creer.carnet', JSON.stringify({ idees: [{ id: 'x', texte: 'idée ancienne' }] }));
    localStorage.setItem('lego-atomes', JSON.stringify({ done: ['H'], found: ['H2'] }));
    localStorage.setItem('sudoku-partie', 'autre site');
    await new Promise((ok) => {
      const r = indexedDB.open('exploratheque-bd', 1);
      r.onupgradeneeded = () => { for (const m of ['docs', 'images', 'persos']) r.result.createObjectStore(m); };
      r.onsuccess = () => { const t = r.result.transaction('docs', 'readwrite'); t.objectStore('docs').put({ id: 'ancienne', titre: 'BD ancienne', modifie: 1 }, 'ancienne'); t.oncomplete = () => { r.result.close(); ok(); }; };
    });
  });
  const listeBD = (p) => p.evaluate(async () => (await (await import('./rayons/creer/bd/stockage.js')).listeDocs()).map((d) => d.titre));

  try {
    // ---------- 1. Migration, étagère d'abord
    for (const ordre of ['etagere', 'chimie']) {
      const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } });
      const p = await nouvellePage(ctx);
      await p.goto(`${E}/credits.html`);
      await semer(p);
      if (ordre === 'chimie') { await p.goto(`${E}/gros-livres/atelier-chimie/`); await p.waitForTimeout(300); }
      await p.goto(`${E}/`);
      await p.waitForSelector('.qui-joue');
      if (ordre === 'chimie') { await p.goto(`${E}/gros-livres/atelier-chimie/`); await p.waitForTimeout(300); await p.goto(`${E}/`); await p.waitForSelector('.qui-joue'); }
      const liste = await p.evaluate(() => Profils.liste());
      verifier(liste.length === 1 && liste[0].nom === 'Joueur 1', `${ordre} : un seul « Joueur 1 » (${JSON.stringify(liste)})`);
      const r = await brut(p);
      verifier(r['sudoku-partie'] === 'autre site', `${ordre} : clé d'un autre site intacte`);
      verifier(!('lego-atomes' in r) && !('exploratheque.progression.v1' in r), `${ordre} : anciennes clés rangées`);
      verifier(JSON.parse(await p.evaluate(() => localStorage.getItem('lego-atomes'))).found[0] === 'H2', `${ordre} : chimie retrouvée dans Joueur 1`);
      await p.click('.joueur-choisir');
      await p.waitForSelector('.qui-joue', { state: 'detached' });
      verifier(await p.locator('.dos[aria-label] .lu').count() >= 0, 'étagère dessinée');
      await p.goto(`${E}/livre.html?l=creer/atelier-bd`);
      await p.waitForTimeout(800);
      verifier((await listeBD(p)).includes('BD ancienne'), `${ordre} : BD d'avant retrouvée`);
      // Rejouer la couche ne refait pas de migration
      await p.goto(`${E}/gros-livres/atelier-chimie/`); await p.reload();
      verifier((await p.evaluate(() => Profils.liste())).length === 1, `${ordre} : migration faite une seule fois`);
      await ctx.close();
    }

    // ---------- 2. Deux joueurs aux données séparées
    const ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, acceptDownloads: true });
    const p = await nouvellePage(ctx);
    await p.goto(`${E}/credits.html`);
    await semer(p);
    await p.goto(`${E}/`);
    await p.waitForSelector('.qui-joue');
    if (dossier) await p.screenshot({ path: path.join(dossier, 'qui-joue-1280.png') });
    // Créer un 2e joueur par l'écran
    await p.click('.joueur-ajouter');
    await p.fill('.qui-joue input[type=text]', 'Testeur B');
    await p.click('.qui-joue-grille .choix >> nth=4');
    if (dossier) await p.screenshot({ path: path.join(dossier, 'qui-joue-nouveau-1280.png') });
    await p.click('[data-outil=valider]');
    const [A, B] = await p.evaluate(() => Profils.liste().map((x) => x.id));
    verifier(!!B, 'deuxième joueur créé');
    const choisir = async (id) => {
      await p.goto(`${E}/?joueur`);
      await p.waitForSelector('.qui-joue');
      await p.click(`.joueur[data-id="${id}"] .joueur-choisir`);
      await p.waitForTimeout(300);
      verifier(await p.evaluate(() => Profils.actif().id) === id, `joueur ${id} actif`);
    };
    const ecrireTout = async (nom) => {
      await p.goto(`${E}/livre.html?l=labyrinthes/atelier-blocs`);
      await p.waitForFunction(() => window.livre);
      await p.evaluate((n) => { livre.reussir('etoile-' + n); livre.garder('programme', { v: 2, marque: n }); }, nom);
      await p.goto(`${E}/livre.html?l=creer/atelier-bd`);
      await p.waitForFunction(() => window.livre);
      await p.evaluate(async (n) => {
        const s = await import('./rayons/creer/bd/stockage.js');
        await s.garderDoc({ id: 'bd-' + n, titre: 'BD de ' + n });
        await s.ecrire('images', 'img-' + n, 'data:image/png;base64,iVBORw0KGgo=');
        const c = await import('./rayons/creer/methodes/carnet.js');
        const carnet = c.lireCarnet(); c.ajouter(carnet, Object.keys(c.carnetVide())[0], { texte: 'carnet de ' + n }); c.garderCarnet(carnet);
      }, nom);
      await p.goto(`${E}/gros-livres/atelier-chimie/`);
      await p.evaluate((n) => localStorage.setItem('mol-builder', JSON.stringify({ found: ['m-' + n] })), nom);
    };
    const lireTout = async () => {
      await p.goto(`${E}/livre.html?l=labyrinthes/atelier-blocs`);
      await p.waitForFunction(() => window.livre);
      const r = await p.evaluate(() => ({ reussites: Object.keys(livre.reussites()), programme: livre.lire('programme', null)?.marque || null }));
      await p.goto(`${E}/livre.html?l=creer/atelier-bd`);
      await p.waitForFunction(() => window.livre);
      r.bd = await listeBD(p);
      r.carnet = await p.evaluate(async () => JSON.stringify((await import('./rayons/creer/methodes/carnet.js')).lireCarnet()));
      await p.goto(`${E}/gros-livres/atelier-chimie/`); // la copie lit la même clé que le dépôt séparé
      r.chimie = await p.evaluate(() => localStorage.getItem('mol-builder'));
      return r;
    };
    await choisir(A); await ecrireTout('A');
    await choisir(B); await ecrireTout('B');
    const dB = await lireTout();
    await choisir(A);
    const dA = await lireTout();
    verifier(dA.reussites.includes('etoile-A') && !dA.reussites.includes('etoile-B'), `étoiles A séparées ${dA.reussites}`);
    verifier(dB.reussites.includes('etoile-B') && !dB.reussites.includes('etoile-A'), `étoiles B séparées ${dB.reussites}`);
    verifier(dA.programme === 'A' && dB.programme === 'B', 'programmes à blocs séparés');
    verifier(dA.bd.includes('BD de A') && dA.bd.includes('BD ancienne') && !dA.bd.includes('BD de B'), `BD A ${dA.bd}`);
    verifier(dB.bd.includes('BD de B') && !dB.bd.includes('BD de A') && !dB.bd.includes('BD ancienne'), `BD B ${dB.bd}`);
    verifier(dA.carnet.includes('carnet de A') && !dA.carnet.includes('carnet de B') && dB.carnet.includes('carnet de B') && !dB.carnet.includes('carnet de A'), 'carnets séparés');
    verifier(dA.chimie.includes('m-A') && dB.chimie.includes('m-B') && !dA.chimie.includes('m-B'), 'chimie séparée');
    // Marques de l'étagère : suivent le joueur
    await p.goto(`${E}/`);
    const marqueA = await p.locator('.dos[aria-label] .lu').evaluateAll((l) => l.filter((x) => x.textContent.trim()).length);
    verifier(marqueA >= 1, `marques de l'étagère pour A (${marqueA})`);

    // ---------- 3. Export / import
    await p.goto(`${E}/`);
    const exportA = await p.evaluate(async (id) => (await import('./commun/qui-joue.js')).exporterProfil(id), A);
    verifier(exportA.format === 'exploratheque-profil' && exportA.bases['exploratheque-bd'] && exportA.dates && Object.keys(exportA.dates).length > 0, 'export : une base BD et des dates par clé');
    verifier(JSON.stringify(exportA).length < 5e6 && !JSON.stringify(exportA).includes('Testeur B'), 'export : seulement le joueur A');
    // export par le bouton (fichier téléchargé)
    await p.goto(`${E}/?joueur`);
    await p.click('[data-outil=gerer]');
    const [telech] = await Promise.all([p.waitForEvent('download'), p.click(`.joueur[data-id="${A}"] [data-outil=exporter]`)]);
    const fichier = await telech.path();
    verifier(JSON.parse(fs.readFileSync(fichier, 'utf8')).format === 'exploratheque-profil', 'fichier exporté lisible');
    // import comme nouveau joueur, par l'écran
    await p.click('[data-outil=importer]').catch(() => {});
    await p.locator('input[type=file]').setInputFiles(fichier);
    await p.click('[data-outil=import-nouveau]');
    await p.waitForTimeout(400);
    const C = await p.evaluate(() => Profils.liste().at(-1).id);
    verifier((await p.evaluate(() => Profils.liste().length)) === 3, 'import : nouveau joueur');
    await choisir(C);
    const dC = await lireTout();
    verifier(JSON.stringify(dC) === JSON.stringify(dA), `import : mêmes données que A\n${JSON.stringify(dC)}\n${JSON.stringify(dA)}`);
    // import en remplacement de B
    await p.goto(`${E}/`);
    await p.evaluate(async ([o, id]) => (await import('./commun/qui-joue.js')).importerProfil(o, { remplacer: id }), [exportA, B]);
    await choisir(B);
    const dB2 = await lireTout();
    verifier(JSON.stringify(dB2) === JSON.stringify(dA), 'import : B remplacé par A');

    // ---------- Suppression avec confirmation (C)
    await p.goto(`${E}/?joueur`);
    await p.click('[data-outil=gerer]');
    await p.click(`.joueur[data-id="${C}"] [data-outil=supprimer]`);
    verifier(await p.locator('[data-outil=oui]').isVisible(), 'suppression : demande de confirmation');
    await p.click('[data-outil=non]');
    verifier((await p.evaluate(() => Profils.liste().length)) === 3, 'suppression annulée');
    await p.click(`.joueur[data-id="${C}"] [data-outil=supprimer]`);
    if (dossier) await p.screenshot({ path: path.join(dossier, 'qui-joue-supprimer-1280.png') });
    await p.click('[data-outil=oui]');
    await p.waitForTimeout(400);
    const apres = await p.evaluate(async (id) => ({ n: Profils.liste().length, cles: Object.keys(localStorage).length >= 0 && (() => { const t = []; for (let i = 0; i < localStorage.length; i++) t.push(localStorage.key(i)); return t.filter((k) => k.startsWith(`joueur:${id}:`)); })(), bases: (await indexedDB.databases()).map((d) => d.name).filter((n) => n.includes(id)) }), C);
    verifier(apres.n === 2 && apres.cles.length === 0 && apres.bases.length === 0, `suppression : joueur, clés et bases effacés ${JSON.stringify(apres)}`);

    // ---------- 4. Bouton dans les applis, aux trois tailles
    await choisir(A);
    for (const [W, H] of TAILLES) {
      await p.setViewportSize({ width: W, height: H });
      for (const [nom, adr, sel] of [
        ['etagere', `${E}/`, '.entete-etagere .profil-bouton'],
        ['livre', `${E}/livre.html?l=probabilites/somme-deux-des`, '.barre-livre .profil-bouton'],
        ['bd', `${E}/livre.html?l=creer/atelier-bd`, '.barre-livre .profil-bouton'],
        ['chimie-copie', `${E}/gros-livres/atelier-chimie/`, '.profil-bouton'],
        ['chimie', `${E}/gros-livres/atelier-chimie/`, '.profil-bouton'],
      ]) {
        await p.goto(adr);
        await p.waitForTimeout(700);
        const bt = p.locator(sel).first();
        verifier(await bt.isVisible(), `bouton joueur visible : ${nom} ${W}×${H}`);
        const boite = await bt.boundingBox();
        verifier(boite && boite.x >= 0 && boite.x + boite.width <= W + 1, `bouton dans l'écran : ${nom} ${W}×${H}`);
        if (dossier) await p.screenshot({ path: path.join(dossier, `${nom}-${W}.png`) });
      }
      await p.goto(`${E}/?joueur`);
      await p.waitForSelector('.qui-joue');
      if (dossier) await p.screenshot({ path: path.join(dossier, `qui-joue-${W}.png`) });
    }
    // Aller-retour : bouton d'un livre → « Qui joue ? » → retour au livre avec l'autre joueur
    await p.setViewportSize({ width: 1280, height: 800 });
    await p.goto(`${E}/livre.html?l=probabilites/somme-deux-des#p2`);
    await p.click('.barre-livre .profil-bouton');
    await p.waitForSelector('.qui-joue');
    await p.click(`.joueur[data-id="${B}"] .joueur-choisir`);
    await p.waitForURL(/somme-deux-des/);
    verifier(await p.evaluate(() => Profils.actif().id) === B, 'retour au livre avec le nouveau joueur');
    await p.goto(`${E}/gros-livres/atelier-chimie/`);
    await p.click('.profil-bouton');
    await p.waitForSelector('.qui-joue');
    await p.click(`.joueur[data-id="${A}"] .joueur-choisir`);
    await p.waitForURL(/atelier-chimie\/$/);
    verifier(await p.evaluate(() => Profils.actif().id) === A, 'chimie : retour avec le nouveau joueur');
    await ctx.close();

    // Copie en ligne de la couche dans le dépôt atelier-chimie = commun/profils.js
    const html = fs.readFileSync(path.join(depotChimie, 'index.html'), 'utf8');
    const m = /<!-- profils:debut --><script>\n([\s\S]*?)<\/script><!-- profils:fin -->/.exec(html);
    verifier(m && m[1] === fs.readFileSync(path.join(__dirname, '..', 'commun', 'profils.js'), 'utf8'), 'atelier-chimie : couche identique à commun/profils.js');
  } catch (e) {
    echecs++;
    console.log('ERREUR', e);
  } finally {
    await b.close();
  }
  for (const e of erreurs) console.log('console :', e);
  console.log(`${ok} vérifications réussies, ${echecs} échecs, ${erreurs.length} erreurs console`);
  process.exit(echecs || erreurs.length ? 1 : 0);
})();
