// SPDX-License-Identifier: LGPL-3.0-or-later
// Teste « 💾 Mes projets » (commun/projets.js) dans l'atelier à blocs des labyrinthes, dans Chrome :
//  1. MIGRATION : un joueur avec un vrai programme en cours (65 blocs et plus dans donnees.programme, et un programme de la
//     souris dans donnees['programme-souris']) ouvre la nouvelle page → « Mon projet » + « Mon projet — copie de sécurité » 🔒,
//     identiques au programme d'avant ; l'atelier montre les mêmes blocs ; l'ancienne clé ne bouge pas ; une seule fois ;
//     un programme changé par une page d'avant (en cache) est retrouvé dans un nouveau projet ;
//  2. un « Montre-moi » ne remplace aucun projet (il devient « Exemple : … » seulement si on le change ; ↩ ramène au projet) ;
//  3. Nouveau, Ouvrir (le projet quitté est enregistré d'abord), Renommer, Dupliquer, Enregistrer, Enregistrer sous,
//     Supprimer (confirmation, tombe), projet verrouillé (ouvert en copie, jamais écrit ; déverrouiller avec confirmation) ;
//  4. le mode 🐭 Sortir a sa propre galerie ; deux joueurs séparés ; tout est gardé après rechargement ;
//  5. fusion de la synchronisation (reunirProjets) ; captures 1280×800, 1024×768 tactile, 800×1200 ; aucune erreur console.
//  6. phase 2 : chaque autre atelier (tests/projets-ateliers.cjs) : migration identique, exemple, gestes, 2 joueurs, tailles.
// Le serveur peut servir le dépôt ou le dossier PARENT (comme tests/profils.cjs) ; donner l'adresse du dépôt :
//   node tests/projets.cjs http://127.0.0.1:8847/exploratheque [dossier-captures] [atelier,atelier…]
const { chromium } = require('playwright');
const fs = require('fs');

const base = process.argv[2] || 'http://127.0.0.1:8847/exploratheque';
const dossier = process.argv[3] || null;
// 3e argument (facultatif) : les ateliers à tester, séparés par des virgules (labyrinthes, des, …) ; sinon tous
const seulement = process.argv[4] ? process.argv[4].split(',') : null;
const choisi = (id) => !seulement || seulement.includes(id);
const { ATELIERS, testerAtelier, testerBD } = require('./projets-ateliers.cjs');
if (dossier) fs.mkdirSync(dossier, { recursive: true });
const ATELIER = `${base}/livre.html?l=labyrinthes/atelier-blocs`;
const CLE_FAB = 'exploratheque.projets.labyrinthes-blocs';
const CLE_SOURIS = 'exploratheque.projets.labyrinthes-souris';
let echecs = 0, oks = 0;
const ok = (cond, msg) => { if (cond) oks++; else echecs++; console.log(`${cond ? '  ✔' : '  ✘'} ${msg}`); };
const egal = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const attendre = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--headless=new', '--disable-gpu'] });
  const erreurs = [];
  const nouvellePage = async (ctx) => {
    const p = await ctx.newPage();
    p.on('pageerror', (e) => erreurs.push(`pageerror: ${e.message}`));
    p.on('console', (m) => { if (m.type() === 'error' && !/favicon/.test(m.location().url || '')) erreurs.push(`console: ${m.text()}`); });
    p.on('response', (r) => { if (r.status() >= 400 && !/favicon/.test(r.url())) erreurs.push(`HTTP ${r.status()}: ${r.url()}`); });
    return p;
  };
  const capture = async (p, nom) => { if (dossier) await p.screenshot({ path: `${dossier}/${nom}.png` }); };
  const ouvrirAtelier = async (p, extra = '') => {
    await p.goto(`${ATELIER}${extra}`, { waitUntil: 'networkidle' });
    await p.waitForFunction(() => window.livre && window.livre.app && window.livre.app.atelier && window.livre.app.atelier.espace && window.livre.app.projets);
    await p.waitForTimeout(150);
  };
  const etat = (p, cle = CLE_FAB) => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), cle);
  const projets = async (p, cle = CLE_FAB) => Object.values((await etat(p, cle)).projets);
  const parNom = async (p, nom, cle = CLE_FAB) => (await projets(p, cle)).find((x) => x.nom === nom);
  const ancienne = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('exploratheque.progression.v1'))['labyrinthes/atelier-blocs'].donnees);
  const typesEspace = (p, ou = 'atelier') => p.evaluate((o) => window.livre.app[o].espace.getAllBlocks(false).map((x) => x.type).sort(), ou);
  const typesJson = (j) => { const t = []; const voir = (x) => { if (!x || typeof x !== 'object') return; if (typeof x.type === 'string') t.push(x.type); for (const v of Object.values(x)) if (v && typeof v === 'object') voir(v); }; for (const x of j.blocks.blocks) voir(x); return t.sort(); };
  const galerie = async (p) => { await p.click('.projets-bouton'); await p.waitForSelector('.projets-fenetre'); };
  const carte = (p, nom) => p.locator('.projet-carte').filter({ has: p.locator('.projet-nom', { hasText: new RegExp(`^(🔒 )?${nom.replace(/[()]/g, '\\$&')}$`) }) });
  const nomBouton = (p) => p.textContent('.projets-bouton-nom');

  try {
    if (choisi('labyrinthes')) {
    // ======================================================================
    // 1. MIGRATION d'un vrai programme en cours
    // ======================================================================
    console.log('1. Migration');
    const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } });
    const p = await nouvellePage(ctx);
    // Un joueur existe déjà (couche des joueurs) ; on lui met un gros programme AVANT d'ouvrir la nouvelle page
    await p.goto(`${base}/livre.html?l=labyrinthes/main-sur-le-mur`, { waitUntil: 'networkidle' });
    const original = await p.evaluate(async () => {
      const { programme } = await import('./rayons/labyrinthes/blocs/ecrire.js');
      const { SOURCES } = await import('./rayons/labyrinthes/blocs/programmes/sources.js');
      const { programmeSouris } = await import('./rayons/labyrinthes/blocs/programmes/souris.js');
      const instr = [...SOURCES.find((s) => s.id === 'eller').instructions(), ...SOURCES.find((s) => s.id === 'wilson').instructions(), ...SOURCES.find((s) => s.id === 'division').instructions(), ...SOURCES.find((s) => s.id === 'prim').instructions(), ...SOURCES.find((s) => s.id === 'kruskal').instructions()];
      const json = programme(instr);
      // un bloc posé à côté, pas accroché (comme souvent)
      json.blocks.blocks.push({ type: 'marquer', id: 'seul1', x: 520, y: 40 });
      const souris = { v: 1, json: programmeSouris('tremaux'), reglages: { sorte: 'tresse', fabrique: 'backtracker', taille: 10, depart: 'milieu', graine: 77 } };
      const prog = JSON.parse(localStorage.getItem('exploratheque.progression.v1') || '{}');
      prog['labyrinthes/atelier-blocs'] = { pagesVues: [0, 1, 2, 3, 4, 5, 6], dernierePage: 6, termine: false, reussites: { 'defi-ouest': true }, donnees: { vitesse: 4, programme: { v: 2, json, colonnes: 8, lignes: 8 }, 'programme-souris': souris } };
      localStorage.setItem('exploratheque.progression.v1', JSON.stringify(prog));
      return { programme: prog['labyrinthes/atelier-blocs'].donnees.programme, souris };
    });
    const nbOriginal = typesJson(original.programme.json).length;
    ok(nbOriginal >= 65, `programme d'avant réaliste : ${nbOriginal} blocs`);
    const joueurA = await p.evaluate(() => Profils.actif().id);

    await ouvrirAtelier(p);
    let e = await etat(p);
    let l = Object.values(e.projets);
    const mon = l.find((x) => x.nom === 'Mon projet'), secu = l.find((x) => x.nom === 'Mon projet — copie de sécurité');
    ok(l.length === 2 && mon && secu, `deux projets après migration (${l.map((x) => x.nom).join(' | ')})`);
    ok(mon && egal(mon.donnees, original.programme), '« Mon projet » est identique au programme d\'avant');
    ok(secu && egal(secu.donnees, original.programme) && secu.verrou === true && !mon.verrou, '« copie de sécurité » identique et verrouillée 🔒');
    ok(e.courant === (mon && mon.id), '« Mon projet » est le projet courant');
    ok(egal(await typesEspace(p), typesJson(original.programme.json)), `l'atelier montre les mêmes blocs (${(await typesEspace(p)).length})`);
    ok(await p.evaluate(() => [window.livre.app.atelier.colonnes, window.livre.app.atelier.lignes].join('x')) === '8x8', 'la grille 8 × 8 du programme est revenue');
    await p.waitForTimeout(900); // plus que l'enregistrement automatique
    ok(egal((await parNom(p, 'Mon projet')).donnees, original.programme), 'ouvrir l\'atelier n\'a rien réécrit dans « Mon projet »');
    let vieux = await ancienne(p);
    ok(egal(vieux.programme, original.programme) && egal(vieux['programme-souris'], original.souris), 'l\'ancienne clé (donnees.programme, programme-souris) n\'a pas bougé');
    // le bouton 💾 juste après « 📚 Bibliothèque »
    ok(await p.evaluate(() => { const r = document.querySelector('.barre-livre .retour'); return r && r.nextElementSibling && r.nextElementSibling.classList.contains('projets-bouton'); }), 'bouton 💾 juste après « 📚 Bibliothèque »');
    ok((await nomBouton(p)) === 'Mon projet', 'le bouton dit le projet ouvert');
    const tailleBouton = await p.evaluate(() => { const r = document.querySelector('.projets-bouton').getBoundingClientRect(); return [r.width, r.height]; });
    ok(tailleBouton[1] >= 44, `bouton 💾 assez gros pour le doigt (${tailleBouton.map(Math.round).join('×')})`);
    // une seule fois
    await ouvrirAtelier(p);
    ok((await projets(p)).length === 2, 'recharger ne refait pas la migration');

    // La souris : migrée aussi, ouverte en mode Sortir
    let es = await etat(p, CLE_SOURIS);
    let ls = Object.values(es.projets);
    ok(ls.length === 2 && ls.every((x) => egal(x.donnees, original.souris)) && ls.filter((x) => x.verrou).length === 1, 'souris : « Mon projet » + copie de sécurité, identiques');
    await p.click('.ab-mode[data-mode="sortir"]');
    await p.waitForFunction(() => window.livre.app.souris && window.livre.app.souris.espace);
    await p.waitForTimeout(200);
    ok(egal(await typesEspace(p, 'souris'), typesJson(original.souris.json)), 'souris : l\'atelier montre le programme de Trémaux d\'avant');
    ok(await p.evaluate(() => JSON.stringify(window.livre.app.souris.reglages)) === JSON.stringify(original.souris.reglages), 'souris : les réglages du labyrinthe sont revenus');
    await galerie(p);
    ok(/Sortir/.test(await p.textContent('.projets-sous-titre')) && await p.locator('.projet-carte').count() === 2, 'mode Sortir : la galerie de la souris');
    await p.waitForSelector('.projet-vignette svg');
    await capture(p, 'galerie-souris-1280x800');
    await p.click('.projets-fermer');
    await p.click('.ab-mode[data-mode="fabriquer"]');
    await p.waitForTimeout(150);

    // Une page d'avant (en cache) a changé l'ancienne clé : retrouvé dans un nouveau projet, une fois
    await p.evaluate(() => {
      const prog = JSON.parse(localStorage.getItem('exploratheque.progression.v1'));
      const d = prog['labyrinthes/atelier-blocs'].donnees;
      d.programme = { ...d.programme, colonnes: 5, lignes: 5 };
      localStorage.setItem('exploratheque.progression.v1', JSON.stringify(prog));
    });
    await ouvrirAtelier(p);
    ok((await projets(p)).some((x) => x.nom === 'Programme retrouvé' && x.donnees.colonnes === 5), 'programme changé par une ancienne page : « Programme retrouvé »');
    ok((await nomBouton(p)) === 'Mon projet', '… et on reste sur « Mon projet »');
    await ouvrirAtelier(p);
    ok((await projets(p)).filter((x) => x.nom.startsWith('Programme retrouvé')).length === 1, '… une seule fois');
    // on remet l'ancienne clé comme avant, pour la suite
    await p.evaluate((orig) => {
      const prog = JSON.parse(localStorage.getItem('exploratheque.progression.v1'));
      prog['labyrinthes/atelier-blocs'].donnees.programme = orig;
      localStorage.setItem('exploratheque.progression.v1', JSON.stringify(prog));
    }, original.programme);
    await ouvrirAtelier(p);
    await galerie(p);
    await carte(p, 'Programme retrouvé').locator('.projet-supprimer').click();
    await p.click('.projets-oui');
    await p.click('.projets-fermer');
    ok((await projets(p)).length === 2, 'retour à deux projets (le retrouvé est jeté)');

    // ======================================================================
    // 2. Montre-moi : jamais par-dessus un projet
    // ======================================================================
    console.log('2. Exemples');
    await p.evaluate(() => { const i = window.livre.pages.findIndex((x) => typeof x.texte === 'string' && x.texte.includes('data-action="sauts"')); window.livre.allerA(i); });
    await p.click('.texte button[data-action="sauts"]');
    await p.waitForTimeout(900);
    ok(egal((await parNom(p, 'Mon projet')).donnees, original.programme) && (await projets(p)).length === 2, 'Montre-moi : « Mon projet » intact, pas de nouveau projet tant qu\'on ne change rien');
    ok(/Exemple : Des sauts au hasard/.test(await nomBouton(p)), `le bouton dit « Exemple : … » (${await nomBouton(p)})`);
    await p.evaluate(() => window.livre.app.atelier.pause());
    // ↩ Programme d'avant : on retrouve son projet, sans en créer d'autre
    await p.click('.ab-avant');
    await p.waitForTimeout(900);
    ok(egal(await typesEspace(p), typesJson(original.programme.json)) && (await projets(p)).length === 2 && (await nomBouton(p)) === 'Mon projet', '↩ Programme d\'avant : de retour dans « Mon projet », sans projet en plus');
    ok(egal((await parNom(p, 'Mon projet')).donnees, original.programme), '… toujours identique');
    // un exemple qu'on change devient un nouveau projet
    await p.click('.texte button[data-action="sauts"]');
    await p.evaluate(() => window.livre.app.atelier.pause());
    await p.selectOption('.ab-taille', '7x7');
    await p.waitForTimeout(900);
    const ex = await parNom(p, 'Exemple : Des sauts au hasard');
    ok(ex && ex.donnees.colonnes === 7 && (await etat(p)).courant === ex.id, 'exemple changé → nouveau projet « Exemple : Des sauts au hasard », courant');
    ok(egal((await parNom(p, 'Mon projet')).donnees, original.programme), '« Mon projet » n\'a pas bougé');
    ok(/n'a pas bougé/.test(await p.textContent('.bulle')), 'la bulle le dit');
    // « Voir en blocs » (adresse &programme=) : un exemple aussi
    await ouvrirAtelier(p, '&programme=prim');
    await p.waitForTimeout(700);
    ok((await projets(p)).length === 3 && /Exemple : La tache qui pousse/.test(await nomBouton(p)), '« Voir en blocs » : un exemple, aucun projet remplacé');
    await ouvrirAtelier(p);
    ok((await nomBouton(p)) === 'Exemple : Des sauts au hasard', 'recharger sans &programme : de retour sur le projet courant');

    // ======================================================================
    // 3. Les gestes de la galerie
    // ======================================================================
    console.log('3. Galerie');
    await galerie(p);
    ok(await p.locator('.projet-carte').count() === 3, 'trois cartes');
    ok(await p.evaluate(() => [...document.querySelectorAll('.projet-carte .projet-nom')].map((x) => x.textContent)[0]) === 'Exemple : Des sauts au hasard', 'le plus récent d\'abord');
    await p.waitForFunction(() => document.querySelectorAll('.projet-vignette svg').length === 3);
    ok(true, 'une vignette (le labyrinthe fabriqué) sur chaque carte');
    ok(await carte(p, 'Mon projet — copie de sécurité').locator('.projet-supprimer').isDisabled(), 'un projet verrouillé ne se jette pas');
    await capture(p, 'galerie-1280x800');
    // Ouvrir « Mon projet » : l'exemple changé reste enregistré
    await p.evaluate(() => window.livre.app.atelier.taille(6, 6)); // un changement pas encore enregistré (400 ms)
    await carte(p, 'Mon projet').locator('.projet-ouvrir').click();
    await p.waitForSelector('.projets-fenetre', { state: 'detached' });
    ok((await parNom(p, 'Exemple : Des sauts au hasard')).donnees.colonnes === 6, 'ouvrir un autre projet enregistre d\'abord celui qu\'on quitte');
    ok(egal(await typesEspace(p), typesJson(original.programme.json)) && (await nomBouton(p)) === 'Mon projet', 'ouvrir « Mon projet » : ses blocs sont là');
    // Nouveau
    await galerie(p);
    await p.click('.projets-nouveau');
    await p.fill('.projets-champ', 'Test neuf');
    await p.click('.projets-oui');
    await p.waitForSelector('.projets-fenetre', { state: 'detached' });
    ok((await nomBouton(p)) === 'Test neuf' && (await typesEspace(p)).join() === 'quand_lancer', 'Nouveau : « Test neuf », juste le bloc 🏁');
    ok(egal((await parNom(p, 'Mon projet')).donnees, original.programme), '« Mon projet » toujours intact');
    // un changement va dans le projet courant
    await p.selectOption('.ab-taille', '4x4');
    await p.waitForTimeout(900);
    ok((await parNom(p, 'Test neuf')).donnees.colonnes === 4, 'enregistrement automatique dans le projet courant');
    // Renommer
    await galerie(p);
    await carte(p, 'Test neuf').locator('.projet-renommer').click();
    await p.fill('.projets-champ', 'Mon chemin');
    await p.press('.projets-champ', 'Enter');
    await p.waitForTimeout(100);
    ok(!!(await parNom(p, 'Mon chemin')) && !(await parNom(p, 'Test neuf')) && (await nomBouton(p)) === 'Mon chemin', 'Renommer');
    // Dupliquer
    await carte(p, 'Mon projet').locator('.projet-dupliquer').click();
    const dup = await parNom(p, 'Mon projet (copie)');
    ok(dup && egal(dup.donnees, original.programme) && (await nomBouton(p)) === 'Mon chemin', 'Dupliquer : une copie identique, on reste sur le projet ouvert');
    // Supprimer : Non, puis Oui
    await carte(p, 'Mon projet (copie)').locator('.projet-supprimer').click();
    ok(await p.isVisible('.projets-question') && /Jeter/.test(await p.textContent('.projets-question')), 'Jeter demande confirmation');
    await p.click('.projets-non');
    ok(!!(await parNom(p, 'Mon projet (copie)')), 'Non : le projet reste');
    await carte(p, 'Mon projet (copie)').locator('.projet-supprimer').click();
    await capture(p, 'galerie-jeter-1280x800');
    await p.click('.projets-oui');
    e = await etat(p);
    ok(!Object.values(e.projets).some((x) => x.nom === 'Mon projet (copie)') && e.tombes[dup.id] > 0, 'Oui : jeté, avec une tombe pour la synchronisation');
    // Projet verrouillé : s'ouvre en copie, jamais écrit
    const secuAvant = await parNom(p, 'Mon projet — copie de sécurité');
    await carte(p, 'Mon projet — copie de sécurité').locator('.projet-ouvrir').click();
    await p.waitForSelector('.projets-fenetre', { state: 'detached' });
    ok((await nomBouton(p)) === 'Mon projet (copie)' && egal(await typesEspace(p), typesJson(original.programme.json)), 'verrouillé : « ouvrir une copie » → nouveau projet « Mon projet (copie) »');
    await p.selectOption('.ab-taille', '10x10');
    await p.waitForTimeout(900);
    ok(egal(await parNom(p, 'Mon projet — copie de sécurité'), secuAvant), 'la copie de sécurité n\'a pas changé d\'un octet');
    ok((await parNom(p, 'Mon projet (copie)')).donnees.colonnes === 10, 'les changements vont dans la copie');
    // Déverrouiller : confirmation
    await galerie(p);
    await carte(p, 'Mon projet — copie de sécurité').locator('.projet-deverrouiller').click();
    await p.click('.projets-non');
    ok((await parNom(p, 'Mon projet — copie de sécurité')).verrou === true, 'déverrouiller : Annuler garde le cadenas');
    await carte(p, 'Mon projet — copie de sécurité').locator('.projet-deverrouiller').click();
    await p.click('.projets-oui');
    ok((await parNom(p, 'Mon projet — copie de sécurité')).verrou === false, 'déverrouiller : Oui enlève le cadenas');
    await carte(p, 'Mon projet — copie de sécurité').locator('.projet-verrouiller').click();
    ok((await parNom(p, 'Mon projet — copie de sécurité')).verrou === true, 'verrouiller à nouveau (sans question)');
    // Enregistrer sous
    await p.click('.projets-enregistrer-sous');
    await p.fill('.projets-champ', 'Version 2');
    await p.click('.projets-oui');
    ok((await nomBouton(p)) === 'Version 2' && (await parNom(p, 'Version 2')).donnees.colonnes === 10, 'Enregistrer sous : « Version 2 » devient le projet ouvert');
    await p.click('.projets-enregistrer');
    ok(/Enregistré/.test(await p.textContent('.projets-courant')), 'Enregistrer : ✓ Enregistré');
    await p.keyboard.press('Escape');
    ok(await p.locator('.projets-fenetre').count() === 0, 'Échap ferme la fenêtre');
    // Recharger : tout est gardé
    const avantRecharge = await etat(p);
    await ouvrirAtelier(p);
    ok(egal(await etat(p), avantRecharge) && (await nomBouton(p)) === 'Version 2', 'recharger : tout est gardé, « Version 2 » ouvert');
    vieux = await ancienne(p);
    ok(egal(vieux.programme, original.programme) && egal(vieux['programme-souris'], original.souris), 'l\'ancienne clé n\'a toujours pas bougé');

    // ======================================================================
    // 4. Deux joueurs
    // ======================================================================
    console.log('4. Deux joueurs');
    const joueurB = await p.evaluate(() => { const j = Profils.creer({ nom: 'Bob' }); Profils.choisir(j.id); return j.id; });
    await ouvrirAtelier(p);
    ok((await etat(p)) !== null && (await projets(p)).length === 0 && (await nomBouton(p)) === 'Mon projet', 'Bob : aucun projet d\'Alice, un « Mon projet » en attente');
    await p.selectOption('.ab-taille', '3x3');
    await p.waitForTimeout(900);
    ok((await projets(p)).length === 1 && (await projets(p))[0].nom === 'Mon projet', 'Bob change quelque chose : son « Mon projet »');
    await p.evaluate((id) => Profils.choisir(id), joueurA);
    await ouvrirAtelier(p);
    ok(egal(await etat(p), avantRecharge), 'retour à Alice : ses projets n\'ont pas bougé');
    ok(joueurA !== joueurB, 'deux joueurs');
    await ctx.close();

    // ======================================================================
    // 5. Fusion pour la synchronisation
    // ======================================================================
    console.log('5. Fusion');
    {
      const c = await b.newContext();
      const q = await nouvellePage(c);
      await q.goto(`${base}/credits.html`);
      const r = await q.evaluate(async () => {
        const { reunirProjets } = await import('./commun/projets.js');
        const t = Date.now();
        const A = { v: 1, courant: 'a', projets: { a: { id: 'a', nom: 'A', maj: t - 50, donnees: 1 }, b: { id: 'b', nom: 'B ici', maj: t - 10, donnees: 2 }, c: { id: 'c', nom: 'C', maj: t - 100, donnees: 3 } }, tombes: {} };
        const B = { v: 1, courant: 'z', projets: { a: { id: 'a', nom: 'A vieux', maj: t - 90, donnees: 0 }, b: { id: 'b', nom: 'B là-bas', maj: t - 20, donnees: 9 }, z: { id: 'z', nom: 'Z', maj: t - 5, donnees: 4 } }, tombes: { c: t - 60, d: t - 70 } };
        const m = reunirProjets(A, B, false);
        const C = { ...A, tombes: {}, projets: { ...A.projets, c: { ...A.projets.c, maj: t - 1 } } };
        const m2 = reunirProjets(C, B, true);
        return { noms: Object.values(m.projets).map((x) => x.nom).sort(), courant: m.courant, tombes: Object.keys(m.tombes).sort(), c2: !!m2.projets.c };
      });
      ok(egal(r.noms, ['A', 'B ici', 'Z']), `fusion : projet par projet, le plus récent gagne, les deux côtés réunis (${r.noms.join(', ')})`);
      ok(r.courant === 'z' && egal(r.tombes, ['c', 'd']), 'fusion : projet jeté ailleurs → jeté ici ; tombes réunies');
      ok(r.c2, 'fusion : un projet changé APRÈS avoir été jeté ailleurs revient (rien ne se perd)');
      await c.close();
    }

    // ======================================================================
    // 6. Les trois tailles (1024 × 768 au doigt)
    // ======================================================================
    console.log('6. Tailles');
    for (const [w, h, doigt] of [[1280, 800, false], [1024, 768, true], [800, 1200, false]]) {
      const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: doigt });
      const q = await nouvellePage(c);
      await q.goto(`${base}/livre.html?l=labyrinthes/main-sur-le-mur`, { waitUntil: 'networkidle' });
      await q.evaluate((orig) => {
        const prog = { 'labyrinthes/atelier-blocs': { donnees: { programme: orig } } };
        localStorage.setItem('exploratheque.progression.v1', JSON.stringify(prog));
      }, original.programme);
      await ouvrirAtelier(q);
      const nom = `${w}x${h}`;
      const visible = await q.evaluate(() => { const r = document.querySelector('.projets-bouton').getBoundingClientRect(); return r.width > 40 && r.right <= innerWidth && r.bottom <= innerHeight; });
      ok(visible, `${nom} : bouton 💾 visible`);
      await capture(q, `atelier-${nom}`);
      if (doigt) await q.tap('.projets-bouton'); else await q.click('.projets-bouton');
      await q.waitForSelector('.projets-fenetre');
      await q.waitForFunction(() => document.querySelectorAll('.projet-vignette svg').length === 2);
      const dedans = await q.evaluate(() => { const r = document.querySelector('.projets-boite').getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth + 0.5 && document.documentElement.scrollWidth <= innerWidth; });
      ok(dedans, `${nom} : la galerie tient dans l'écran`);
      const petits = await q.evaluate(() => [...document.querySelectorAll('.projets-fenetre button')].filter((x) => x.getBoundingClientRect().height < 44).length);
      ok(petits === 0, `${nom} : tous les boutons de la galerie font au moins 44 px (${petits} trop petits)`);
      await capture(q, `galerie-${nom}`);
      if (doigt) {
        await q.locator('.projet-carte').filter({ hasText: 'copie de sécurité' }).locator('.projet-ouvrir').tap();
        await q.waitForSelector('.projets-fenetre', { state: 'detached' });
        ok((await q.textContent('.projets-bouton-nom')) === 'Mon projet (copie)', `${nom} : au doigt, ouvrir une copie du projet verrouillé`);
      }
      await c.close();
    }
    }
    // ======================================================================
    // Phase 2 : tous les autres ateliers, par le même test (tests/projets-ateliers.cjs)
    // ======================================================================
    for (const A of ATELIERS) {
      if (!choisi(A.id)) continue;
      const r = await testerAtelier(b, A, { base, dossier, nouvellePage });
      echecs += r.echecs; oks += r.oks;
    }
    if (choisi('bd')) { const r = await testerBD(b, { base, dossier, nouvellePage }); echecs += r.echecs; oks += r.oks; }
  } catch (x) {
    echecs++;
    console.log('ERREUR', x);
  } finally {
    await b.close();
  }
  ok(erreurs.length === 0, `aucune erreur dans la console${erreurs.length ? ` : ${erreurs.slice(0, 5).join(' | ')}` : ''}`);
  console.log(echecs ? `${echecs} échec(s), ${oks} vérifications justes` : `tout est juste (${oks} vérifications)`);
  process.exit(echecs ? 1 : 0);
})();
