// SPDX-License-Identifier: LGPL-3.0-or-later
// Teste la synchronisation des joueurs (commun/synchro.js, commun/famille.js) avec un FAUX GitHub (serveur node lancé ici,
// jamais l'API réelle, aucune vraie clé) : deux contextes Chrome = deux appareils de la famille.
//  - sans clé : aucun appel réseau ; clés refusées (dossier public, lecture seule, clé inconnue) ;
//  - A branché par « Réglages de la famille » ; B branché par le lien #sync=… (effacé de la barre d'adresse) ;
//    les deux « Joueur 1 » ne font qu'un ; joueurs, progression, BD (IndexedDB), chimie arrivent sur B ;
//  - modifications concurrentes : progression réunie, le plus récent pour le reste, nom du joueur ;
//  - suppression d'un joueur et d'une BD qui voyage ; conflit (409) puis nouvel essai ; panne réseau → ⚠ puis ✓ ;
//    clé révoquée (401) ; changement de joueur qui synchronise ; indicateur dans l'Atelier de chimie ;
//  - captures aux trois tailles, sans erreur console.
// Le serveur doit servir le dossier PARENT (comme tests/profils.cjs) :
//   mkdir t && ln -s ~/exploratheque-synchro t/exploratheque && ln -s ~/atelier-chimie t/atelier-chimie && cd t && python3 -m http.server 8891 --bind 127.0.0.1
// usage : node tests/synchro.cjs http://127.0.0.1:8891 [dossier-captures]
const { chromium } = require('playwright');
const http = require('http');
const path = require('path');

const TAILLES = [[1280, 800], [1024, 768], [800, 1200]];
const [base, dossier] = process.argv.slice(2);
const E = `${base}/exploratheque`;
let echecs = 0, ok = 0;
const verifier = (cond, msg) => { if (cond) ok++; else { echecs++; console.log('ÉCHEC :', msg); } };
const attendre = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------- Faux GitHub ----------
const PROPRIO = 'famille', DEPOT = 'exploratheque-donnees';
const CLES = { BON: 'github_pat_11AAbon', PUBLIC: 'github_pat_11AApublic', LECTURE: 'github_pat_11AAlecture' };
const faux = { fichier: null, sha: 0, panne: false, revoquees: new Set(), apresGet: null, requetes: [], conflits: 0 };
const depotPour = (cle) => ({
  name: DEPOT, full_name: `${PROPRIO}/${DEPOT}`, owner: { login: PROPRIO },
  private: cle !== CLES.PUBLIC, permissions: { pull: true, push: cle !== CLES.LECTURE },
});
const serveur = http.createServer((req, res) => {
  faux.requetes.push(`${req.method} ${req.url}`);
  const entetes = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Authorization, Accept, X-GitHub-Api-Version, Content-Type', 'Access-Control-Allow-Methods': 'GET, PUT, OPTIONS' };
  if (faux.panne) { req.socket.destroy(); return; }
  if (req.method === 'OPTIONS') { res.writeHead(204, entetes); res.end(); return; }
  const rep = (code, corps) => { res.writeHead(code, { ...entetes, 'Content-Type': 'application/json' }); res.end(JSON.stringify(corps)); };
  const cle = (req.headers.authorization || '').replace(/^Bearer /, '');
  if (!Object.values(CLES).includes(cle) || faux.revoquees.has(cle)) return rep(401, { message: 'Bad credentials' });
  const url = new URL(req.url, 'http://x');
  let corps = '';
  req.on('data', (d) => { corps += d; });
  req.on('end', () => {
    if (url.pathname === '/user') return rep(200, { login: PROPRIO });
    if (url.pathname === '/user/repos') return rep(200, [depotPour(cle)]);
    if (url.pathname === `/repos/${PROPRIO}/${DEPOT}`) return rep(200, depotPour(cle));
    if (url.pathname === `/repos/${PROPRIO}/${DEPOT}/contents/sauvegarde.json`) {
      if (req.method === 'GET') {
        if (!faux.fichier) return rep(404, { message: 'Not Found' });
        rep(200, { sha: String(faux.sha), encoding: 'base64', content: Buffer.from(faux.fichier, 'utf8').toString('base64').replace(/(.{60})/g, '$1\n') });
        if (faux.apresGet) { const f = faux.apresGet; faux.apresGet = null; f(); }
        return;
      }
      if (req.method === 'PUT') {
        if (cle === CLES.LECTURE) return rep(403, { message: 'Resource not accessible' });
        const b = JSON.parse(corps);
        if ((faux.fichier && b.sha !== String(faux.sha)) || (!faux.fichier && b.sha)) { faux.conflits++; return rep(409, { message: 'sha mismatch' }); }
        faux.fichier = Buffer.from(b.content, 'base64').toString('utf8');
        faux.sha++;
        return rep(faux.sha === 1 ? 201 : 200, { content: { sha: String(faux.sha) } });
      }
    }
    rep(404, { message: 'Not Found' });
  });
});
const donnees = () => JSON.parse(faux.fichier);
const profilDistant = (nom) => donnees().profils.find((p) => p.profil.nom === nom);

(async () => {
  await new Promise((r) => serveur.listen(0, '127.0.0.1', r));
  const API = `http://127.0.0.1:${serveur.address().port}`;
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--headless=new'] });
  const erreurs = [];
  const horsSite = [];
  const appareil = async (nom, { api = true } = {}) => {
    const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } });
    if (api) await ctx.addInitScript(`window.EXPLORATHEQUE_API_ESSAI = ${JSON.stringify(API)};`);
    const p = await ctx.newPage();
    p.on('console', (m) => {
      if (m.type() !== 'error') return;
      const u = m.location().url || '';
      if (/favicon/.test(u) || /ERR_NAME_NOT_RESOLVED/.test(m.text())) return;
      // réponses 404/409/401 et panne du faux GitHub : voulues par le test
      if (u.startsWith(API) || (/Failed to load resource/.test(m.text()) && /status of (401|404|409)|ERR_EMPTY_RESPONSE|ERR_CONNECTION/.test(m.text()))) return;
      erreurs.push(`${nom} ${p.url()} : ${m.text()}`);
    });
    p.on('pageerror', (e) => erreurs.push(`${nom} ${p.url()} : ${e.message}`));
    p.on('request', (r) => { if (!r.url().startsWith(base) && !r.url().startsWith('data:') && !/fonts\.(googleapis|gstatic)/.test(r.url())) horsSite.push(`${nom} ${r.url()}`); });
    return { ctx, p, nom };
  };
  // Aller sur une page qui charge les joueurs et attendre la fin d'une synchro éventuelle
  const surLivre = async (d, l = 'probabilites/somme-deux-des') => {
    await d.p.goto(`${E}/livre.html?l=${l}`);
    await d.p.waitForFunction(() => window.livre);
    await d.p.evaluate(async () => { const S = await import('./commun/synchro.js'); await new Promise((r) => setTimeout(r, 50)); while (S.enCours()) await new Promise((r) => setTimeout(r, 50)); });
  };
  const synchro = (d) => d.p.evaluate(async () => {
    const S = await import('./commun/synchro.js');
    const pause = () => new Promise((r) => setTimeout(r, 50));
    while (S.enCours()) await pause();
    await S.lancer();
    while (S.enCours()) await pause();
    return S.etat();
  });
  const choisir = async (d, id) => { await d.p.evaluate((x) => Profils.choisir(x), id); await surLivre(d); };
  const liste = (d) => d.p.evaluate(() => Profils.liste());
  const ecrire = (d, k, v) => d.p.evaluate(([a, c]) => localStorage.setItem(a, JSON.stringify(c)), [k, v]);
  const lire = (d, k) => d.p.evaluate((a) => JSON.parse(localStorage.getItem(a)), k);
  const progresser = (d, livre, f) => d.p.evaluate(async ([l, src]) => { const m = await import('./commun/progression.js'); m.majLivre(l, new Function('a', `return (${src})(a)`)); }, [livre, f.toString()]);
  const progression = (d, livre) => d.p.evaluate(async (l) => (await import('./commun/progression.js')).progressionLivre(l), livre);
  const bd = async (d, action) => {
    await d.p.goto(`${E}/livre.html?l=creer/atelier-bd`);
    await d.p.waitForFunction(() => window.livre);
    return d.p.evaluate(action);
  };
  const ouvrirReglages = async (d) => {
    await d.p.goto(`${E}/?joueur`);
    await d.p.waitForSelector('.qui-joue');
    await d.p.click('[data-outil=famille]');
    const q = await d.p.getAttribute('[data-question]', 'data-question');
    await d.p.fill('[data-champ=parent]', '12');
    await d.p.click('[data-outil=parent-ok]');
    verifier(await d.p.locator('.famille-erreur').textContent() !== '', `${d.nom} : mauvaise réponse refusée`);
    const [x, y] = q.split('x').map(Number);
    await d.p.fill('[data-champ=parent]', String(x * y));
    await d.p.click('[data-outil=parent-ok]');
    await d.p.waitForSelector('.famille');
  };
  const coller = async (d, cle) => {
    await d.p.fill('[data-champ=cle]', cle);
    await d.p.click('[data-outil=brancher]');
    await d.p.waitForFunction(() => !document.querySelector('[data-outil=brancher]') || !document.querySelector('[data-outil=brancher]').disabled);
    return d.p.locator('.famille [data-etat]').first().textContent().catch(() => '');
  };
  const marque = (d) => d.p.locator('.profil-bouton .profil-synchro').first().textContent().catch(() => null);
  const debordement = (d) => d.p.evaluate(() => document.scrollingElement.scrollWidth - innerWidth);

  try {
    // ---------- 0. Sans clé : tout reste local, aucun appel réseau
    const Z = await appareil('Z', { api: true });
    await Z.p.goto(`${E}/`);
    await Z.p.waitForSelector('.qui-joue');
    await Z.p.click('.joueur-choisir');
    await surLivre(Z);
    await ecrire(Z, 'exploratheque.creer.carnet', { idees: [] });
    await Z.p.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
    await Z.p.goto(`${E}/`);
    await Z.p.waitForTimeout(500);
    verifier(faux.requetes.length === 0, `sans clé : aucune requête au faux GitHub (${faux.requetes})`);
    verifier(!(await marque(Z)), 'sans clé : pas d\'indicateur ✓/⚠');
    await Z.ctx.close();
    verifier(horsSite.length === 0, `sans clé : aucune requête hors du site ${horsSite}`);

    // ---------- 1. Appareil A : des données, puis branchement par les réglages
    const A = await appareil('A');
    await A.p.goto(`${E}/`);
    await A.p.waitForSelector('.qui-joue');
    await A.p.click('.joueur-ajouter');
    await A.p.fill('.qui-joue input[type=text]', 'Alice');
    await A.p.click('[data-outil=valider]');
    const [J1, ALICE] = (await liste(A)).map((p) => p.id);
    await choisir(A, ALICE);
    await progresser(A, 'probabilites/somme-deux-des', (a) => ({ pagesVues: [0, 1, 2], reussites: { ...a.reussites, 'etoile-A': true }, donnees: { record: 7 } }));
    await ecrire(A, 'exploratheque.creer.carnet', { idees: [{ id: 'a', texte: 'carnet de A' }] });
    await bd(A, async () => {
      const s = await import('./rayons/creer/bd/stockage.js');
      await s.garderDoc({ id: 'bd-a', titre: 'BD de Alice' });
      await s.garderPatron({ id: 'pt-a', nom: 'Patron de Alice', niveau: 'case' }); // magasin « patrons » (base version 2)
      await s.ecrire('images', 'img-a', 'data:image/png;base64,iVBORw0KGgo=');
      await s.garderDoc({ id: 'bd-jetee', titre: 'BD à jeter' });
      await s.ecrire('images', 'img-lourde', `data:image/png;base64,${'A'.repeat(1.2e6)}`); // trop lourde : reste sur A
    });
    await A.p.goto(`${E}/gros-livres/atelier-chimie/`);
    await A.p.evaluate(() => localStorage.setItem('jeux-chimie', JSON.stringify({ st: { eau: 2 }, disc: ['H2O'], best: 10 })));

    for (const [W, H] of TAILLES) {
      await A.p.setViewportSize({ width: W, height: H });
      await ouvrirReglages(A);
      verifier(await debordement(A) <= 0, `réglages (non branché) sans débordement ${W}`);
      if (dossier) await A.p.screenshot({ path: path.join(dossier, `reglages-${W}.png`) });
    }
    await A.p.setViewportSize({ width: 1280, height: 800 });
    const lienCle = await A.p.getAttribute('[data-lien=cle]', 'href');
    verifier(/personal-access-tokens\/new\?name=Livre-jeu%20sauvegardes.*expires_in=none&contents=write/.test(lienCle), `lien de création de clé pré-rempli ${lienCle}`);
    verifier(/Pas encore : ce n'est pas une clé/.test(await coller(A, 'bonjour')), 'clé sans préfixe refusée');
    verifier(/est public/.test(await coller(A, CLES.PUBLIC)), 'dossier public refusé');
    verifier(/ne peut que lire/.test(await coller(A, CLES.LECTURE)), 'clé en lecture seule refusée');
    verifier(/ne reconnaît pas/.test(await coller(A, 'github_pat_11AAinconnue')), 'clé inconnue refusée (401)');
    verifier(!faux.fichier && !(await A.p.evaluate(() => Profils.brut.get('exploratheque.profil.synchro'))), 'refus : rien d\'écrit, rien de gardé');
    await coller(A, CLES.BON);
    await A.p.waitForSelector('[data-etat=branche]');
    await A.p.waitForFunction(() => { try { return JSON.parse(Profils.brut.get('exploratheque.profil.synchro.etat')).ok; } catch { return false; } });
    verifier(!!faux.fichier, 'première sauvegarde envoyée');
    const d1 = donnees();
    verifier(d1.format === 'exploratheque-sauvegarde' && d1.profils.length === 2 && d1.profils.every((p) => p.format === 'exploratheque-profil'), 'fichier : format sauvegarde, un export par joueur');
    const pa = profilDistant('Alice');
    verifier(pa && pa.id === ALICE && JSON.parse(pa.stockage['exploratheque.progression.v1'])['probabilites/somme-deux-des'].reussites['etoile-A'], 'fichier : progression d\'Alice');
    verifier(pa && pa.bases['exploratheque-bd'].magasins.docs.entrees.filter(([c]) => ['bd-a', 'bd-jetee'].includes(c)).length === 2, `fichier : BD d'Alice ${JSON.stringify(pa.bases).slice(0, 300)}`);
    verifier(pa && pa.bases['exploratheque-bd'].magasins.images.entrees.length === 1, 'fichier : image trop lourde laissée sur A');
    verifier(pa && pa.bases['exploratheque-bd'].version === 2 && pa.bases['exploratheque-bd'].magasins.patrons?.entrees.some(([c]) => c === 'pt-a'), 'fichier : patron d\'Alice (magasin patrons)');
    verifier(!faux.fichier.includes(CLES.BON), 'fichier : la clé n\'y est pas');
    verifier(/trop lourde/.test(await A.p.locator('[data-etat=exclues]').textContent().catch(() => '')), 'réglages : image trop lourde signalée');
    // Brancher un autre appareil : QR + lien
    await A.p.click('[data-outil=autre-appareil]');
    await A.p.waitForSelector('.famille-qr-image img');
    // (une image, pas un dessin : les modes sombres forcés ne la repeignent pas ; elle se charge et se décode bien)
    verifier(await A.p.$eval('.famille-qr-image img', (i) => i.decode().then(() => i.naturalWidth > 50 && i.src.startsWith('data:image/svg+xml')).catch(() => false)), 'QR : image qui se charge');
    const lienB = await A.p.inputValue('[data-champ=lien]');
    verifier(lienB.startsWith(`${E}/#sync=`), `lien pour brancher B ${lienB.slice(0, 60)}`);
    for (const [W, H] of TAILLES) {
      await A.p.setViewportSize({ width: W, height: H });
      verifier(await debordement(A) <= 0, `réglages (branché, QR) sans débordement ${W}`);
      if (dossier) await A.p.screenshot({ path: path.join(dossier, `reglages-branche-${W}.png`) });
    }
    await A.p.setViewportSize({ width: 1280, height: 800 });
    await A.p.click('[data-outil=famille-fini]');
    await A.p.waitForSelector('.qui-joue-liste');

    // ---------- 2. Appareil B : son propre « Joueur 1 », puis branché par le lien #sync=…
    const B = await appareil('B');
    await B.p.goto(`${E}/`);
    await B.p.waitForSelector('.qui-joue');
    await B.p.click('.joueur-choisir');
    await surLivre(B);
    await ecrire(B, 'exploratheque.creer.carnet', { idees: [{ id: 'b1', texte: 'Joueur 1 sur B' }] });
    const J1B = (await liste(B))[0].id;
    verifier(J1B !== J1, 'B a son propre Joueur 1 avant le branchement');
    await B.p.goto(lienB);
    let etatB = null;
    for (let i = 0; i < 60 && !(etatB && etatB.ok); i++) { await attendre(200); etatB = await B.p.evaluate(() => { try { return JSON.parse(Profils.brut.get('exploratheque.profil.synchro.etat')); } catch { return null; } }).catch(() => null); }
    verifier(etatB && etatB.ok, `B branché par le lien ${JSON.stringify(etatB)}`);
    verifier(!B.p.url().includes('#sync'), `lien effacé de la barre d'adresse ${B.p.url()}`);
    await surLivre(B);
    const lB = await liste(B);
    verifier(lB.length === 2 && lB.some((p) => p.id === ALICE) && lB.some((p) => p.id === J1) && lB.filter((p) => p.nom === 'Joueur 1').length === 1, `B : Joueur 1 + Alice, un seul Joueur 1 ${JSON.stringify(lB)}`);
    await choisir(B, J1);
    verifier((await lire(B, 'exploratheque.creer.carnet')).idees[0].texte === 'Joueur 1 sur B', 'B : données de son Joueur 1 gardées (adoption)');
    await choisir(B, ALICE);
    const progB = await progression(B, 'probabilites/somme-deux-des');
    verifier(progB.reussites['etoile-A'] && progB.donnees.record === 7, 'B : progression d\'Alice arrivée');
    verifier((await lire(B, 'exploratheque.creer.carnet')).idees[0].texte === 'carnet de A', 'B : carnet d\'Alice arrivé');
    const bdB = await bd(B, async () => { const s = await import('./rayons/creer/bd/stockage.js'); return { docs: (await s.listeDocs()).map((d) => d.titre), img: await s.lire('images', 'img-a'), lourde: await s.lire('images', 'img-lourde'), patrons: (await s.listePatrons()).map((x) => x.nom) }; });
    verifier(bdB.patrons.includes('Patron de Alice'), `B : patron d'Alice arrivé ${JSON.stringify(bdB.patrons)}`);
    verifier(bdB.docs.includes('BD de Alice') && bdB.img && !bdB.lourde, `B : BD et image d'Alice arrivées (pas la lourde) ${JSON.stringify(bdB).slice(0, 120)}`);
    await B.p.goto(`${E}/gros-livres/atelier-chimie/`);
    verifier(JSON.parse(await B.p.evaluate(() => localStorage.getItem('jeux-chimie'))).disc[0] === 'H2O', 'B : Atelier de chimie d\'Alice arrivé');
    verifier(await marque(B) === '✓', `Atelier de chimie : indicateur ✓ sur le bouton joueur ${await B.p.evaluate(() => document.querySelector('.profil-bouton')?.outerHTML)}`);
    await synchro(A); // A reçoit le carnet de Joueur 1 venu de B
    await choisir(A, J1);
    verifier((await lire(A, 'exploratheque.creer.carnet'))?.idees?.[0]?.texte === 'Joueur 1 sur B', 'A : Joueur 1 fusionné avec celui de B');

    // ---------- 3. Modifications concurrentes
    await choisir(A, ALICE); await choisir(B, ALICE);
    await progresser(A, 'probabilites/somme-deux-des', (a) => ({ pagesVues: [...a.pagesVues, 4], reussites: { ...a.reussites, 'etoile-A2': true }, donnees: { ...a.donnees, record: 9, programme: 'A' } }));
    await ecrire(A, 'exploratheque.creer.carnet', { idees: [{ id: 'a', texte: 'vieux carnet A' }] });
    await attendre(30);
    await progresser(B, 'probabilites/somme-deux-des', (a) => ({ pagesVues: [...a.pagesVues, 6], reussites: { ...a.reussites, 'etoile-B2': true }, donnees: { ...a.donnees, record: 8, programme: 'B' } }));
    await ecrire(B, 'exploratheque.creer.carnet', { idees: [{ id: 'b', texte: 'carnet récent B' }] });
    await B.p.evaluate((id) => Profils.modifier(id, { nom: 'Papa' }), J1);
    await synchro(A); await synchro(B); await synchro(A);
    for (const d of [A, B]) {
      await surLivre(d);
      const pr = await progression(d, 'probabilites/somme-deux-des');
      verifier(pr.reussites['etoile-A2'] && pr.reussites['etoile-B2'] && pr.reussites['etoile-A'], `${d.nom} : étoiles réunies ${JSON.stringify(pr.reussites)}`);
      verifier(JSON.stringify(pr.pagesVues) === '[0,1,2,4,6]', `${d.nom} : pages vues réunies ${pr.pagesVues}`);
      verifier(pr.donnees.record === 9 && pr.donnees.programme === 'B', `${d.nom} : record au meilleur, programme le plus récent ${JSON.stringify(pr.donnees)}`);
      verifier((await lire(d, 'exploratheque.creer.carnet')).idees[0].texte === 'carnet récent B', `${d.nom} : carnet le plus récent`);
      verifier((await liste(d)).find((p) => p.id === J1).nom === 'Papa', `${d.nom} : nouveau nom du joueur`);
    }

    // ---------- 4. Un joueur créé sur B arrive sur A ; supprimé sur A, il disparaît de B. Une BD effacée voyage.
    const BOB = await B.p.evaluate(() => Profils.creer({ nom: 'Bob' }).id);
    await ecrire(B, 'exploratheque.creer.carnet', { idees: [] });
    await choisir(B, BOB);
    await ecrire(B, 'exploratheque.creer.carnet', { idees: [{ id: 'bob', texte: 'Bob' }] });
    await synchro(B); await synchro(A);
    verifier((await liste(A)).some((p) => p.id === BOB), 'A : Bob créé sur B arrivé');
    await choisir(B, ALICE);
    await bd(B, async () => { await (await import('./rayons/creer/bd/stockage.js')).effacer('docs', 'bd-jetee'); });
    await A.p.goto(`${E}/?joueur`);
    await A.p.click('[data-outil=gerer]');
    await A.p.click(`.joueur[data-id="${BOB}"] [data-outil=supprimer]`);
    await A.p.click('[data-outil=oui]');
    await A.p.waitForTimeout(300);
    await surLivre(A);
    await synchro(A); await synchro(B); await synchro(A);
    await surLivre(B);
    verifier(!(await liste(B)).some((p) => p.id === BOB), 'B : Bob supprimé sur A a disparu');
    verifier(await B.p.evaluate((id) => Profils.brut.cles().filter((k) => k.startsWith(`joueur:${id}:`)).length, BOB) === 0, 'B : données de Bob effacées');
    verifier(!donnees().profils.some((p) => p.id === BOB) && donnees().tombes[`profil/${BOB}`], 'fichier : Bob parti, sa tombe reste');
    await choisir(A, ALICE);
    const docsA = await bd(A, async () => (await (await import('./rayons/creer/bd/stockage.js')).listeDocs()).map((d) => d.titre));
    verifier(docsA.includes('BD de Alice') && !docsA.includes('BD à jeter'), `A : BD effacée sur B effacée aussi ${docsA}`);
    verifier(await bd(A, async () => !!(await (await import('./rayons/creer/bd/stockage.js')).lire('images', 'img-lourde'))), 'A : image trop lourde toujours là');

    // ---------- 5. Conflit : un autre appareil écrit entre la lecture et l'envoi → 409 → on recommence
    await surLivre(A);
    await ecrire(A, 'vivant-taille-enfant', 1.3);
    faux.apresGet = () => {
      const d = donnees();
      const al = d.profils.find((p) => p.id === ALICE);
      al.stockage['lego-atomes'] = JSON.stringify({ done: ['C'], found: ['CO2'] });
      al.dates['lego-atomes'] = Date.now();
      faux.fichier = JSON.stringify(d); faux.sha++;
    };
    const avant = faux.conflits;
    const e5 = await synchro(A);
    verifier(faux.conflits === avant + 1 && e5.ok, `conflit 409 puis nouvel essai réussi (${faux.conflits - avant} conflit) ${JSON.stringify(e5)}`);
    verifier((await lire(A, 'lego-atomes'))?.found?.[0] === 'CO2' && JSON.parse(profilDistant('Alice').stockage['vivant-taille-enfant']) === 1.3, 'conflit : les deux changements gardés');

    // ---------- 6. Panne de réseau → ⚠, puis ça repart → ✓
    faux.panne = true;
    await ecrire(A, 'vivant-taille-enfant', 1.31);
    const e6 = await synchro(A);
    verifier(e6 && !e6.ok && /pas de réseau/.test(e6.erreur), `panne : erreur réseau ${JSON.stringify(e6)}`);
    await A.p.goto(`${E}/`);
    await A.p.waitForSelector('.entete-etagere .profil-bouton');
    verifier(await marque(A) === '⚠', 'panne : ⚠ sur le bouton joueur');
    if (dossier) await A.p.screenshot({ path: path.join(dossier, 'etagere-panne-1280.png') });
    faux.panne = false;
    const e6b = await synchro(A);
    verifier(e6b.ok && JSON.parse(profilDistant('Alice').stockage['vivant-taille-enfant']) === 1.31, 'après la panne : synchro réussie');
    await A.p.goto(`${E}/`);
    await A.p.waitForTimeout(300);
    verifier(await marque(A) === '✓', 'après la panne : ✓ sur le bouton joueur');
    for (const [W, H] of TAILLES) {
      await A.p.setViewportSize({ width: W, height: H });
      await A.p.goto(`${E}/`);
      await A.p.waitForTimeout(400);
      const bt = await A.p.locator('.entete-etagere .profil-bouton').boundingBox();
      verifier(bt && bt.x >= 0 && bt.x + bt.width <= W + 1 && await debordement(A) <= 0, `étagère : bouton + ✓ dans l'écran ${W}`);
      if (dossier) await A.p.screenshot({ path: path.join(dossier, `etagere-${W}.png`) });
      await surLivre(A);
      if (dossier) await A.p.screenshot({ path: path.join(dossier, `livre-${W}.png`) });
    }
    await A.p.setViewportSize({ width: 1280, height: 800 });

    // ---------- 7. Changer de joueur envoie ce qui a changé
    await surLivre(A);
    await ecrire(A, 'vivant-taille-enfant', 1.4);
    const n7 = faux.sha;
    await A.p.goto(`${E}/?joueur`);
    await A.p.waitForSelector('.qui-joue');
    await A.p.click(`.joueur[data-id="${J1}"] .joueur-choisir`);
    await A.p.waitForTimeout(800);
    verifier(faux.sha > n7 && JSON.parse(profilDistant('Alice').stockage['vivant-taille-enfant']) === 1.4, 'changement de joueur : synchro faite');

    // ---------- 8. Clé révoquée → message clair ; débrancher → plus d'appel
    faux.revoquees.add(CLES.BON);
    await surLivre(A);
    const e8 = await synchro(A);
    verifier(e8 && !e8.ok && /plus valable/.test(e8.erreur), `clé révoquée : ${JSON.stringify(e8)}`);
    await ouvrirReglages(A);
    verifier(/plus valable/.test(await A.p.locator('[data-etat=erreur]').textContent()), 'réglages : erreur 401 affichée');
    await A.p.click('[data-outil=debrancher]');
    await A.p.waitForSelector('[data-champ=cle]');
    const n8 = faux.requetes.length;
    await surLivre(A);
    await A.p.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
    await A.p.waitForTimeout(300);
    verifier(faux.requetes.length === n8 && !(await marque(A)), 'débranché : plus d\'appel, plus d\'indicateur');
    verifier((await liste(A)).length === 2, 'débranché : les joueurs restent');
    await A.ctx.close(); await B.ctx.close();
  } catch (e) {
    echecs++;
    console.log('ERREUR', e);
  } finally {
    await b.close();
    serveur.close();
  }
  for (const e of erreurs) console.log('console :', e);
  console.log(`${ok} vérifications réussies, ${echecs} échecs, ${erreurs.length} erreurs console`);
  process.exit(echecs || erreurs.length ? 1 : 0);
})();
