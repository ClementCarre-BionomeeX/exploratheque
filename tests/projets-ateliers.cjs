// SPDX-License-Identifier: LGPL-3.0-or-later
// « 💾 Mes projets », phase 2 : le même test pour chaque atelier branché par ses clés (commun/projets.js, brancherProjets).
// Utilisé par tests/projets.cjs. Pour chaque atelier :
//  1. on fabrique un vrai travail dans un appareil jetable (fabriquer), puis on le met dans un appareil neuf comme AVANT
//     les projets (clés du livre dans exploratheque.progression.v1, clés brutes du joueur) ;
//  2. migration : « Mon projet » + « Mon projet — copie de sécurité » 🔒 identiques au travail d'avant ; l'atelier le montre ;
//     les anciennes clés ne bougent pas ; une seule fois ;
//  3. un Montre-moi (exemple) ne change aucun projet ; un geste de l'enfant (changer) va dans le projet courant ;
//  4. Nouveau, Ouvrir (rechargement), Renommer, Dupliquer, Jeter (confirmation), projet verrouillé ouvert en copie ;
//  5. rechargement ; deux joueurs ; 1280×800, 1024×768 au doigt, 800×1200 (galerie dans l'écran, boutons ≥ 44 px).
const attendre = (ms) => new Promise((r) => setTimeout(r, ms));
const canon = (v) => JSON.stringify(v, (k, x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map((c) => [c, x[c]])) : x));
const egal = (a, b) => canon(a) === canon(b);

/** Les ateliers. livre : chemin du livre ; cle : nom de l'atelier dans exploratheque.projets.<cle>.
 *  fabriquer(p) : dans un appareil jetable, met un vrai travail dans l'atelier (par l'appli) ;
 *  montre(p) → ce que l'atelier affiche (texte), pour vérifier qu'il montre bien le projet ;
 *  changer(p) : un vrai geste de l'enfant qui change le travail ; exemple : { page(p) : aller à la page, clic(p) : le Montre-moi }. */
const ATELIERS = [
  {
    id: 'des', livre: 'probabilites/atelier-blocs', cle: 'probabilites-des',
    pret: () => window.livre && window.livre.app && window.livre.app.ws && document.querySelector('.atelier-ligne') && document.querySelector('.atelier-ligne').textContent.length > 0,
    fabriquer: async (p) => {
      await p.evaluate(async () => {
        const i = window.livre.pages.findIndex((x) => typeof x.texte === 'string' && x.texte.includes('data-prog="quatreD6"'));
        window.livre.allerA(i);
      });
      await p.click('.texte button[data-prog="quatreD6"]');
      await p.waitForTimeout(300);
    },
    montre: (p) => p.textContent('.atelier-ligne'),
    changer: async (p) => {
      // un vrai geste : on touche l'espace des blocs, puis un nombre change (par Blockly)
      await p.click('.atelier-espace', { position: { x: 5, y: 5 } });
      await p.evaluate(() => {
        // le premier champ nombre (le nombre de dés) : un de plus
        for (const b of window.livre.app.ws.getAllBlocks(true)) for (const i of b.inputList) for (const f of i.fieldRow) {
          if (f.name && /^\d+$/.test(String(f.getValue()))) { f.setValue(String(Number(f.getValue()) + 1)); return; }
        }
      });
      await p.waitForTimeout(400);
    },
    exemple: {
      page: (p) => p.evaluate(() => window.livre.allerA(window.livre.pages.findIndex((x) => typeof x.texte === 'string' && x.texte.includes('data-prog="six"')))),
      clic: async (p) => { await p.click('.texte button[data-prog="six"]'); await p.waitForTimeout(300); },
    },
  },
  {
    id: 'machines', livre: 'science/atelier-machines', cle: 'science-machines',
    pret: () => window.livre && window.livre.app && window.livre.app.labo,
    fabriquer: async (p) => {
      await p.evaluate(async () => {
        const L = await import('./rayons/science/methode/labo.js');
        const a = window.livre.app;
        a.choisirMode('science', { machine: L.machineWason() });
        for (const t of [[2, 4, 6], [1, 2, 3], [6, 4, 2], [10, 20, 30]]) a.labo.tester(t);
      });
      await p.waitForTimeout(300);
    },
    montre: (p) => p.evaluate(() => { const a = window.livre.app; if (a.mode !== 'science') a.choisirMode('science'); return `${a.labo.machine && a.labo.machine.id} : ${a.labo.essais.map((e) => e.t.join('-')).join(' ')}`; }),
    changer: async (p) => { await p.click('.at-labo', { position: { x: 10, y: 10 } }); await p.evaluate(() => window.livre.app.labo.tester([3, 5, 7])); await p.waitForTimeout(300); },
    exemple: {
      page: (p) => p.evaluate(() => window.livre.allerA(window.livre.pages.findIndex((x) => x.id === 'science'))),
      clic: async (p) => { await p.click('.texte button[data-action="wason"]'); await p.waitForTimeout(300); },
    },
  },
  {
    id: 'carnet', livre: 'science/carnet', cle: 'science-carnet',
    pret: () => window.livre && window.livre.app && document.querySelector('.cn-barre'),
    fabriquer: async (p) => {
      await p.evaluate(() => { const a = window.livre.app; const e = a.creer('avion'); e.titre = 'Mes avions du mercredi'; a.sauverTout(); a.dessiner(); });
      await p.waitForTimeout(300);
    },
    montre: (p) => p.evaluate(() => window.livre.app.liste.map((e) => e.titre).join(' | ')),
    changer: async (p) => { await p.click('.cn-barre button:has-text("Nouvelle expérience")'); await p.waitForTimeout(500); },
  },
  {
    id: 'robot', livre: 'robots/atelier-robot', cle: 'robots-atelier',
    pret: () => window.livre && window.livre.app && window.livre.app.ws && window.livre.app.id,
    fabriquer: async (p) => {
      await p.evaluate(async () => {
        const { mission } = await import('./rayons/robots/cerveau/missions.js');
        const A = window.livre.app;
        A.choisir('drapeau'); A.charger(mission('drapeau').exemple()); A.garder();
        A.choisir('libre'); A.mondeLibre.murs.push([10, 10, 60, 10], [60, 10, 60, 70]); A.garderMonde();
      });
      await p.waitForTimeout(300);
    },
    // (sans rien toucher : le programme gardé de la mission du drapeau, et le monde dessiné affiché)
    montre: (p) => p.evaluate(() => { const A = window.livre.app; const j = window.livre.lire('prog-drapeau', null); return `drapeau : ${j ? JSON.stringify(j).match(/"type"/g).length : 0} blocs ; mon monde : ${(A.mondeLibre.murs || []).length} murs`; }),
    changer: async (p) => { await p.click('.at-terrain', { position: { x: 5, y: 5 } }); await p.evaluate(() => { const A = window.livre.app; (A.mondeLibre.murs = A.mondeLibre.murs || []).push([100, 100, 150, 100]); A.garderMonde(); }); await p.waitForTimeout(300); },
    exemple: {
      page: (p) => p.evaluate(() => window.livre.allerA(window.livre.pages.findIndex((x) => typeof x.texte === 'string' && x.texte.includes('data-action="exemple"')))),
      clic: async (p) => { await p.click('.texte button[data-action="exemple"]'); await p.waitForTimeout(300); },
    },
  },
  {
    id: 'circuits', livre: 'robots/labo-circuits', cle: 'robots-circuits',
    pret: () => window.livre && window.livre.app && window.livre.app.bac,
    fabriquer: async (p) => {
      await p.evaluate(async () => {
        const { PLANS } = await import('./rayons/robots/circuits/plans.js');
        window.livre.allerA(0);
        for (const x of PLANS.vaEtVient) window.livre.app.bac.poser(x);
      });
      await p.waitForTimeout(300);
    },
    montre: (p) => p.evaluate(() => { if (window.livre.page !== 0) window.livre.allerA(0); return window.livre.app.bac.plan().map((x) => x.type).sort().join(' '); }),
    changer: async (p) => { await p.evaluate(() => { if (window.livre.page !== 0) window.livre.allerA(0); }); await p.click('.appli', { position: { x: 5, y: 5 } }); await p.evaluate(() => window.livre.app.bac.poser({ type: 'pile', pile: 'aa', de: [12, 8], vers: [13, 8] })); await p.waitForTimeout(300); },
  },
  {
    id: 'logique', livre: 'robots/labo-logique', cle: 'robots-logique', brutes: [{ cle: 'exploratheque.logique.v1', champs: ['montages'] }],
    pret: () => window.livre && window.livre.app && window.livre.app.corps,
    fabriquer: async (p) => {
      await p.evaluate(() => { window.livre.allerA(1); const pl = window.livre.app.plan; pl.poser('interrupteur'); pl.poser('lampe'); });
      await p.waitForTimeout(300);
    },
    montre: (p) => p.evaluate(() => { if (window.livre.page !== 1) window.livre.allerA(1); return window.livre.app.plan.schema.pieces.map((x) => x.type).sort().join(' '); }),
    changer: async (p) => { await p.evaluate(() => { if (window.livre.page !== 1) window.livre.allerA(1); }); await p.click('.appli', { position: { x: 5, y: 5 } }); await p.evaluate(() => window.livre.app.plan.poser('interrupteur')); await p.waitForTimeout(300); },
    // la bibliothèque (niveaux réussis, mode libre, boîtes) reste au joueur, pour tous ses projets
    avantNouveau: (p) => p.evaluate(() => { const k = 'exploratheque.logique.v1'; const e = JSON.parse(localStorage.getItem(k)); e.libre = true; e.reussis = { ...e.reussis, oux: true }; localStorage.setItem(k, JSON.stringify(e)); }),
    apresNouveau: async (p) => {
      const r = await p.evaluate(() => { const e = JSON.parse(localStorage.getItem('exploratheque.logique.v1')); return { libre: e.libre, oux: !!e.reussis.oux, pieces: Object.values(e.montages || {}).reduce((n, m) => n + ((m && m.pieces) || []).length, 0) }; });
      return [r.libre && r.oux && r.pieces === 0, `la bibliothèque reste au joueur dans le nouveau projet, sans les plans de l'autre (${JSON.stringify(r)})`];
    },
  },
  {
    id: 'processeur', livre: 'robots/programmer-processeur', cle: 'robots-processeur',
    pret: () => window.livre && window.livre.app && window.livre.app.ws && window.livre.app.mode,
    fabriquer: async (p) => {
      await p.evaluate(async () => {
        const M = await import('./rayons/robots/logique/atelier-processeur.js');
        const A = window.livre.app;
        A.choisir('libre'); A.charger(M.EXEMPLE_LIBRE); A.garder();
      });
      await p.waitForTimeout(300);
    },
    montre: (p) => p.evaluate(() => { const j = window.livre.lire('prog-libre', null); return `libre : ${j ? JSON.stringify(j).match(/"type"/g).length : 0} blocs`; }),
    changer: async (p) => { await p.click('.appli', { position: { x: 5, y: 5 } }); await p.evaluate(() => { const A = window.livre.app; A.choisir('libre'); const ws = A.ws; const h = ws.getTopBlocks(true).find((b) => !b.getPreviousBlock() && b.getNextBlock()); const d = h.getNextBlock(); d.dispose(true); }); await p.waitForTimeout(400); },
    exemple: {
      page: (p) => p.evaluate(() => window.livre.allerA(0)),
      clic: async (p) => { await p.click('.texte button[data-action="montrer"]'); await p.waitForTimeout(300); },
    },
  },
  {
    id: 'souris-processeur', livre: 'robots/souris-programmer', cle: 'robots-souris-processeur',
    pret: () => window.livre && window.livre.app && window.livre.app.ws && window.livre.app.mode,
    fabriquer: async (p) => {
      await p.evaluate(async () => {
        const M = await import('./rayons/robots/logique/atelier-processeur.js');
        const A = window.livre.app;
        A.choisir('libre'); A.charger(M.EXEMPLE_SOURIS); A.garder();
      });
      await p.waitForTimeout(300);
    },
    montre: (p) => p.evaluate(() => { const j = window.livre.lire('prog-libre', null); return `libre : ${j ? JSON.stringify(j).match(/"type"/g).length : 0} blocs`; }),
    changer: async (p) => { await p.click('.appli', { position: { x: 5, y: 5 } }); await p.evaluate(() => { const A = window.livre.app; A.choisir('libre'); const ws = A.ws; const h = ws.getTopBlocks(true).find((b) => !b.getPreviousBlock() && b.getNextBlock()); const d = h.getNextBlock(); d.dispose(true); }); await p.waitForTimeout(400); },
    exemple: {
      page: (p) => p.evaluate(() => window.livre.allerA(0)),
      clic: async (p) => { await p.click('.texte button[data-action="montrer"]'); await p.waitForTimeout(300); },
    },
  },
  {
    id: 'composants', livre: 'robots/atelier-puce', cle: 'robots-composants',
    pret: () => window.livre && window.livre.app && window.livre.app.atelier && document.querySelector('.case-puce'),
    fabriquer: async (p) => { await p.evaluate(() => window.livre.app.atelier.construire('ppppinnnnn', 'rouge')); await p.waitForTimeout(200); },
    montre: (p) => p.evaluate(() => `${[...document.querySelectorAll('.case-puce')].map((g) => g.getAttribute('class').split(' ')[1]).join('')} ${document.querySelector('.nom-materiau').textContent}`),
    changer: async (p) => { await p.click('.appli', { position: { x: 5, y: 5 } }); await p.evaluate(() => window.livre.app.atelier.construire('pppppppppp')); await p.waitForTimeout(200); },
    exemple: {
      page: (p) => p.evaluate(() => window.livre.allerA(window.livre.pages.findIndex((x) => typeof x.texte === 'string' && x.texte.includes('data-action="exemple"')))),
      clic: async (p) => { await p.click('.texte button[data-action="exemple"]'); await p.waitForTimeout(300); },
    },
  },
  {
    id: 'carnet-ecrivain', livre: 'creer/methode-melanger', cle: 'creer-carnet', brutes: ['exploratheque.creer.carnet'],
    pret: () => window.livre && window.livre.app && window.livre.app.c,
    fabriquer: async (p) => {
      await p.evaluate(() => window.livre.app.aller('idees'));
      await p.fill('[data-champ="idee"]', 'Et si les chats volaient ?');
      await p.press('[data-champ="idee"]', 'Enter');
      await p.waitForTimeout(200);
    },
    montre: (p) => p.evaluate(() => `${window.livre.app.c.idees.map((x) => x.texte).join(' | ')} / recette : ${window.livre.app.c.recette.length}`),
    changer: async (p) => { await p.evaluate(() => window.livre.app.aller('idees')); await p.fill('[data-champ="idee"]', 'Une deuxième idée'); await p.press('[data-champ="idee"]', 'Enter'); await p.waitForTimeout(300); },
    exemple: {
      page: (p) => p.evaluate(() => window.livre.allerA(window.livre.pages.findIndex((x) => x.titre === 'Fabrique ta recette'))),
      clic: async (p) => { await p.click('.texte button[data-action="exemple"]'); await p.waitForTimeout(300); },
    },
  },
  {
    id: 'plan', livre: 'creer/histoire-libre', cle: 'creer-plan', brutes: ['exploratheque.creer.histoire.plan'],
    pret: () => window.livre && window.livre.app && window.livre.app.plan,
    fabriquer: async (p) => {
      await p.evaluate(() => window.livre.allerA(window.livre.pages.findIndex((x) => x.titre === 'Mon plan d\'histoire')));
      await p.fill('[data-cle="titre"]', 'Le dragon timide');
      await p.fill('textarea[data-etape="si"]', 'Il était une fois un dragon qui avait peur du feu.');
      await p.waitForTimeout(200);
    },
    montre: (p) => p.evaluate(() => `${window.livre.app.plan.titre || ''} : ${Object.values(window.livre.app.plan.textes || {}).join(' | ')}`),
    changer: async (p) => { await p.evaluate(() => window.livre.allerA(window.livre.pages.findIndex((x) => x.titre === 'Mon plan d\'histoire'))); await p.fill('[data-cle="titre"]', 'Le dragon courageux'); await p.waitForTimeout(300); },
  },
  {
    id: 'personnages', livre: 'creer/perso-fabrique', cle: 'creer-personnages', brutes: ['exploratheque.creer.histoire.fiches'], miroir: true,
    pret: () => window.livre && window.livre.app && window.livre.app.fiches,
    fabriquer: async (p) => {
      await p.evaluate(() => window.livre.allerA(0));
      await p.click('[data-role="nouvelle"]');
      await p.fill('[data-cle="nom"]', 'Capitaine Moustache');
      await p.waitForTimeout(300);
    },
    montre: (p) => p.evaluate(() => window.livre.app.fiches.map((f) => f.nom || 'sans nom').join(' | ')),
    changer: async (p) => { await p.click('[data-role="nouvelle"]'); await p.fill('[data-cle="nom"]', 'Plume'); await p.waitForTimeout(300); },
    // miroir : la clé des fiches porte le projet ouvert ; une fiche faite dans un autre livre arrive dans le projet ouvert
    apresNouveau: async (p) => {
      const r = await p.evaluate(() => Profils.brut.get(`${Profils.prefixe(Profils.actif().id)}exploratheque.creer.histoire.fiches`));
      return [!r || !/Moustache|Plume/.test(r), `nouveau projet : la clé partagée des fiches n'a plus les fiches de l'autre projet (${String(r).slice(0, 40)})`];
    },
    enPlus: async (p, ok, { base, ouvrir, etat }) => {
      await p.goto(`${base}/livre.html?l=creer/histoire-heros`, { waitUntil: 'networkidle' });
      await p.evaluate(async () => { const H = await import('./rayons/creer/histoire/commun.js'); const f = H.lireFiches(); f.push({ ...H.nouvelleFiche(), nom: 'Zéphyr' }); H.garderFiches(f); });
      await ouvrir(p);
      const e = await etat(p);
      const courant = e.projets[e.courant];
      ok(/Zéphyr/.test(courant.donnees.brut['exploratheque.creer.histoire.fiches'] || '') && /Zéphyr/.test(await p.evaluate(() => window.livre.app.fiches.map((f) => f.nom).join())), `une fiche faite dans « Le héros » arrive dans le projet ouvert (${courant.nom})`);
      ok(Object.values(e.projets).filter((x) => /Zéphyr/.test(JSON.stringify(x.donnees))).length === 1, '… et seulement dans lui');
    },
  },
  {
    id: 'generateur', livre: 'robots/processeur-generateur', cle: 'robots-generateur',
    pret: () => window.livre && window.livre.app && window.livre.app.ws && window.livre.app.mode,
    fabriquer: async (p) => {
      await p.evaluate(async () => {
        const { SOURCES } = await import('./rayons/labyrinthes/blocs/programmes/sources.js');
        const { programme } = await import('./rayons/labyrinthes/blocs/ecrire.js');
        const A = window.livre.app;
        A.choisir('libre'); A.charger(programme(SOURCES.find((x) => x.id === 'backtracker').instructions())); A.garder();
      });
      await p.waitForTimeout(300);
    },
    montre: (p) => p.evaluate(() => { const j = window.livre.lire('gen-libre', null); return `libre : ${j ? JSON.stringify(j).match(/"type"/g).length : 0} blocs`; }),
    changer: async (p) => { await p.click('.appli', { position: { x: 5, y: 5 } }); await p.evaluate(() => { const A = window.livre.app; A.choisir('libre'); const h = A.ws.getTopBlocks(true).find((b) => !b.getPreviousBlock() && b.getNextBlock()); h.getNextBlock().dispose(true); }); await p.waitForTimeout(400); },
    // « ⚙️ Voir en code machine » depuis l'atelier des labyrinthes : un exemple, aucun projet remplacé
    exemple: {
      page: (p) => p.evaluate(() => window.livre.allerA(0)),
      clic: async (p) => {
        await p.evaluate(async () => {
          const { CLE_IMPORT } = await import('./rayons/labyrinthes/blocs/code-machine.js');
          const { SOURCES } = await import('./rayons/labyrinthes/blocs/programmes/sources.js');
          const { programme } = await import('./rayons/labyrinthes/blocs/ecrire.js');
          localStorage.setItem(CLE_IMPORT, JSON.stringify(programme(SOURCES.find((x) => x.id === 'arbre-binaire').instructions())));
        });
        await p.goto(`${p.url().split('?')[0]}?l=robots/processeur-generateur&depuis=atelier#p${await p.evaluate(() => window.livre.pages.length)}`, { waitUntil: 'networkidle' });
        await p.waitForFunction(() => window.livre && window.livre.app && window.livre.app.mode === 'libre');
        await p.waitForTimeout(400);
      },
    },
  },
];

async function testerAtelier(b, A, { base, dossier, nouvellePage }) {
  let echecs = 0, oks = 0;
  const ok = (cond, msg) => { if (cond) oks++; else echecs++; console.log(`${cond ? '  ✔' : '  ✘'} [${A.id}] ${msg}`); };
  const adresse = `${base}/livre.html?l=${A.livre}`;
  const CLE = `exploratheque.projets.${A.cle}`;
  const ouvrir = async (p, extra = '') => {
    await p.goto(`${adresse}${extra}`, { waitUntil: 'networkidle' });
    await p.waitForFunction(A.pret, null, { timeout: 30000 });
    await p.waitForTimeout(250);
  };
  const etat = (p) => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), CLE);
  const projets = async (p) => Object.values(((await etat(p)) || { projets: {} }).projets);
  const parNom = async (p, nom) => (await projets(p)).find((x) => x.nom === nom);
  const nomBouton = (p) => p.textContent('.projets-bouton-nom');
  const galerie = async (p) => { await p.click('.projets-bouton'); await p.waitForSelector('.projets-fenetre'); };
  const carte = (p, nom) => p.locator('.projet-carte').filter({ has: p.locator('.projet-nom', { hasText: new RegExp(`^(🔒 )?${nom.replace(/[()]/g, '\\$&')}$`) }) });
  const rechargee = async (p, f) => { await Promise.all([p.waitForNavigation({ waitUntil: 'networkidle' }), f()]); await p.waitForFunction(A.pret, null, { timeout: 30000 }); await p.waitForTimeout(250); };
  const anciennes = (p) => p.evaluate(([livre, brutes]) => ({
    livre: (JSON.parse(localStorage.getItem('exploratheque.progression.v1') || '{}')[livre] || {}).donnees || {},
    // une clé brute entière, ou seulement certains de ses champs ({ cle, champs })
    brut: Object.fromEntries(brutes.map((b) => {
      if (typeof b === 'string') return [b, localStorage.getItem(b)];
      const o = JSON.parse(localStorage.getItem(b.cle) || 'null');
      const g = o ? Object.fromEntries(b.champs.filter((c) => c in o).map((c) => [c, o[c]])) : {};
      return [b.cle, Object.keys(g).length ? JSON.stringify(g) : null];
    }).filter(([, v]) => v !== null)),
  }), [A.livre, A.brutes || []]);

  console.log(`Atelier ${A.id} (${A.livre})`);
  // ---- 1. Un vrai travail, fabriqué par l'appli dans un appareil jetable
  let travail, vu;
  {
    const c = await b.newContext({ viewport: { width: 1280, height: 800 } });
    const p = await nouvellePage(c);
    await ouvrir(p);
    await A.fabriquer(p);
    travail = await p.evaluate(() => window.livre.projets.travail());
    vu = await A.montre(p);
    await c.close();
  }
  ok(Object.keys(travail.livre).length + Object.keys(travail.brut).length > 0, `un travail fabriqué (${Object.keys(travail.livre).concat(Object.keys(travail.brut)).join(', ')})`);

  // ---- 2. Appareil d'avant les projets, puis la nouvelle page
  const c = await b.newContext({ viewport: { width: 1280, height: 800 } });
  const p = await nouvellePage(c);
  await p.goto(`${base}/livre.html?l=labyrinthes/main-sur-le-mur`, { waitUntil: 'networkidle' });
  await p.evaluate(([livre, t]) => {
    const prog = JSON.parse(localStorage.getItem('exploratheque.progression.v1') || '{}');
    prog[livre] = { pagesVues: [0, 1], dernierePage: 1, termine: false, reussites: {}, donnees: { ...((prog[livre] || {}).donnees || {}), ...t.livre } };
    localStorage.setItem('exploratheque.progression.v1', JSON.stringify(prog));
    for (const [k, v] of Object.entries(t.brut)) localStorage.setItem(k, v);
  }, [A.livre, travail]);
  const avant = await anciennes(p);
  const joueurA = await p.evaluate(() => Profils.actif().id);
  await ouvrir(p);
  let l = await projets(p);
  const mon = l.find((x) => x.nom === 'Mon projet'), secu = l.find((x) => x.nom === 'Mon projet — copie de sécurité');
  const attendu = { livre: Object.fromEntries(Object.entries(avant.livre).filter(([k]) => k in travail.livre)), brut: avant.brut };
  ok(l.length === 2 && mon && secu, `migration : deux projets (${l.map((x) => x.nom).join(' | ')})`);
  ok(mon && egal(mon.donnees, attendu) && secu && egal(secu.donnees, attendu), 'les deux sont identiques au travail d\'avant');
  ok(secu && secu.verrou && !mon.verrou && (await etat(p)).courant === mon.id, 'la copie de sécurité est verrouillée ; « Mon projet » est ouvert');
  ok((await A.montre(p)) === vu, `l'atelier montre le travail d'avant (${String(vu).slice(0, 60)})`);
  ok(await p.evaluate(() => { const r = document.querySelector('.barre-livre .retour'); return !!(r && r.nextElementSibling && r.nextElementSibling.classList.contains('projets-bouton')); }), 'bouton 💾 juste après « 📚 Bibliothèque »');
  await p.waitForTimeout(700);
  ok(egal((await parNom(p, 'Mon projet')).donnees, attendu), 'ouvrir l\'atelier n\'a rien changé dans « Mon projet »');
  ok(egal(await anciennes(p), avant) || A.miroir, 'les anciennes clés n\'ont pas bougé');
  await ouvrir(p);
  ok((await projets(p)).length === 2, 'recharger ne refait pas la migration');

  // ---- 3. Exemple puis geste
  if (A.exemple) {
    await A.exemple.page(p);
    await p.waitForTimeout(600);
    const avantExemple = await etat(p);
    await A.exemple.clic(p);
    await p.waitForTimeout(600);
    ok(egal(await etat(p), avantExemple) && (await projets(p)).length === 2, 'Montre-moi : aucun projet changé ni créé');
    ok(/^Exemple/.test(await nomBouton(p)), `le bouton dit l'exemple (${await nomBouton(p)})`);
    await ouvrir(p);
    ok((await nomBouton(p)) === 'Mon projet' && (await A.montre(p)) === vu, 'recharger : de retour dans « Mon projet », tel quel');
  }
  await A.changer(p);
  await p.waitForTimeout(700);
  const change = await parNom(p, 'Mon projet');
  ok(!egal(change.donnees, attendu), 'un geste de l\'enfant va dans « Mon projet »');
  ok(egal((await parNom(p, 'Mon projet — copie de sécurité')).donnees, attendu), 'la copie de sécurité ne bouge pas');
  const vuChange = await A.montre(p);

  // ---- 4. Galerie
  if (A.avantNouveau) await A.avantNouveau(p);
  await galerie(p);
  await p.click('.projets-nouveau');
  await p.fill('.projets-champ', 'Tout neuf');
  await rechargee(p, () => p.click('.projets-oui'));
  ok((await nomBouton(p)) === 'Tout neuf' && (await projets(p)).length === 3, 'Nouveau : « Tout neuf », la page repart de zéro');
  if (A.apresNouveau) { const [c, m] = await A.apresNouveau(p); ok(c, m); }
  ok((await A.montre(p)) !== vuChange || vuChange === vu, `l'atelier est vide de l'autre travail (${String(await A.montre(p)).slice(0, 50)})`);
  await galerie(p);
  await rechargee(p, () => carte(p, 'Mon projet').locator('.projet-ouvrir').click());
  ok((await nomBouton(p)) === 'Mon projet' && (await A.montre(p)) === vuChange, `Ouvrir « Mon projet » : son travail revient (${await A.montre(p)} / ${vuChange})`);
  await galerie(p);
  await carte(p, 'Tout neuf').locator('.projet-renommer').click();
  await p.fill('.projets-champ', 'Essai');
  await p.press('.projets-champ', 'Enter');
  await p.waitForTimeout(100);
  ok(!!(await parNom(p, 'Essai')), 'Renommer');
  await carte(p, 'Mon projet').locator('.projet-dupliquer').click();
  ok(egal((await parNom(p, 'Mon projet (copie)')).donnees, change.donnees) || egal((await parNom(p, 'Mon projet (copie)')).donnees, (await parNom(p, 'Mon projet')).donnees), 'Dupliquer : une copie identique');
  await carte(p, 'Essai').locator('.projet-supprimer').click();
  await p.click('.projets-non');
  ok(!!(await parNom(p, 'Essai')), 'Jeter → Non : il reste');
  await carte(p, 'Essai').locator('.projet-supprimer').click();
  await p.click('.projets-oui');
  ok(!(await parNom(p, 'Essai')) && Object.keys((await etat(p)).tombes).length >= 1, 'Jeter → Oui : jeté, avec une tombe');
  ok(await carte(p, 'Mon projet — copie de sécurité').locator('.projet-supprimer').isDisabled(), 'un projet verrouillé ne se jette pas');
  const secuAvant = await parNom(p, 'Mon projet — copie de sécurité');
  await rechargee(p, () => carte(p, 'Mon projet — copie de sécurité').locator('.projet-ouvrir').click());
  ok(/^Mon projet \(copie\)/.test(await nomBouton(p)) && (await A.montre(p)) === vu, `verrouillé : ouvert en copie (${await nomBouton(p)}), avec le travail d'avant`);
  await A.changer(p);
  await p.waitForTimeout(700);
  ok(egal(await parNom(p, 'Mon projet — copie de sécurité'), secuAvant), 'la copie de sécurité n\'a pas changé d\'un octet');
  const avantRecharge = await etat(p);
  await ouvrir(p);
  ok(egal(await etat(p), avantRecharge), 'recharger : tout est gardé');

  // ---- 5. Deux joueurs
  await p.evaluate(() => { const j = Profils.creer({ nom: 'Bob' }); Profils.choisir(j.id); });
  await ouvrir(p);
  ok((await projets(p)).every((x) => !/Mon projet —/.test(x.nom)) && (await projets(p)).length <= 1, 'Bob : pas les projets d\'Alice');
  await p.evaluate((id) => Profils.choisir(id), joueurA);
  await ouvrir(p);
  ok(egal(await etat(p), avantRecharge), 'Alice : ses projets sont là');
  if (A.enPlus) await A.enPlus(p, ok, { base, ouvrir, projets, etat });
  await c.close();

  // ---- 6. Tailles
  for (const [w, h, doigt] of [[1280, 800, false], [1024, 768, true], [800, 1200, false]]) {
    const cx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: doigt });
    const q = await nouvellePage(cx);
    await q.goto(`${base}/livre.html?l=labyrinthes/main-sur-le-mur`, { waitUntil: 'networkidle' });
    await q.evaluate(([livre, t]) => {
      localStorage.setItem('exploratheque.progression.v1', JSON.stringify({ [livre]: { donnees: t.livre } }));
      for (const [k, v] of Object.entries(t.brut)) localStorage.setItem(k, v);
    }, [A.livre, travail]);
    await ouvrir(q);
    const nom = `${w}x${h}`;
    ok(await q.evaluate(() => { const r = document.querySelector('.projets-bouton').getBoundingClientRect(); return r.width > 40 && r.height >= 44 && r.right <= innerWidth; }), `${nom} : bouton 💾 visible et gros`);
    if (doigt) await q.tap('.projets-bouton'); else await q.click('.projets-bouton');
    await q.waitForSelector('.projets-fenetre');
    await q.waitForTimeout(200);
    ok(await q.evaluate(() => { const r = document.querySelector('.projets-boite').getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth + 0.5; }), `${nom} : la galerie tient dans l'écran`);
    ok(await q.evaluate(() => [...document.querySelectorAll('.projets-fenetre button')].every((x) => x.getBoundingClientRect().height >= 44)), `${nom} : boutons ≥ 44 px`);
    if (dossier) await q.screenshot({ path: `${dossier}/${A.id}-galerie-${nom}.png` });
    if (doigt) {
      await rechargee(q, () => q.locator('.projet-carte').filter({ hasText: 'copie de sécurité' }).locator('.projet-ouvrir').tap());
      ok(/^Mon projet \(copie\)/.test(await q.textContent('.projets-bouton-nom')), `${nom} : au doigt, ouvrir une copie du projet verrouillé`);
      if (dossier) await q.screenshot({ path: `${dossier}/${A.id}-atelier-${nom}.png` });
    }
    await cx.close();
  }
  return { echecs, oks };
}

/** L'atelier BD : les BD restent dans IndexedDB ; « 📚 Mes BD » et 💾 ouvrent la fenêtre commune. */
async function testerBD(b, { base, dossier, nouvellePage }) {
  let echecs = 0, oks = 0;
  const ok = (cond, msg) => { if (cond) oks++; else echecs++; console.log(`${cond ? '  ✔' : '  ✘'} [bd] ${msg}`); };
  const ADR = `${base}/livre.html?l=creer/atelier-bd`;
  const ouvrir = async (p) => { await p.goto(ADR, { waitUntil: 'networkidle' }); await p.waitForFunction(() => window.livre && window.livre.app && window.livre.app.doc); await p.waitForTimeout(300); };
  const docs = (p) => p.evaluate(async () => (await (await import('./rayons/creer/bd/stockage.js')).listeDocs()));
  const sans = (d) => { const { id, titre, verrou, securite, modifie, ...r } = d; return JSON.stringify(r); };
  const galerie = async (p) => { await p.click('.projets-bouton'); await p.waitForSelector('.projets-fenetre .projet-carte'); };
  const carte = (p, nom) => p.locator('.projet-carte').filter({ has: p.locator('.projet-nom', { hasText: new RegExp(`^(🔒 )?${nom.replace(/[()]/g, '\\$&')}$`) }) });
  const rien = async (p) => { await p.waitForSelector('.projets-fenetre', { state: 'detached' }); await p.waitForTimeout(300); };
  console.log('Atelier bd (creer/atelier-bd)');
  const c = await b.newContext({ viewport: { width: 1280, height: 800 } });
  const p = await nouvellePage(c);
  // Deux BD d'avant (avec une image importée), dans le joueur, avant la nouvelle page
  await p.goto(`${base}/livre.html?l=labyrinthes/main-sur-le-mur`, { waitUntil: 'networkidle' });
  const avant = await p.evaluate(async () => {
    const F = await import('./rayons/creer/bd/format.js');
    const S = await import('./rayons/creer/bd/stockage.js');
    await S.ecrire('images', 'img-chat', 'data:image/png;base64,iVBORw0KGgo=');
    const a = F.nouveauDocument({ titre: 'Le chat pirate', auteur: 'Léa', modele: 3 });
    a.pages[0].elements.push({ id: 'e1', type: 'bulle', x: 40, y: 40, w: 80, h: 40, texte: 'À l\'abordage !', forme: 'ronde' }, { id: 'e2', type: 'image', x: 10, y: 100, w: 60, h: 60, src: 'idb:img-chat' });
    const d = F.nouveauDocument({ titre: 'Ma deuxième BD', modele: 6 });
    await S.ecrire('docs', a.id, { ...a, modifie: Date.now() - 5000 });
    await S.ecrire('docs', d.id, { ...d, modifie: Date.now() - 9000 });
    return [a, d];
  });
  await ouvrir(p);
  let l = await docs(p);
  const secu = l.filter((d) => d.verrou);
  ok(l.length === 4 && secu.length === 2, `migration : chaque BD garde sa place et reçoit sa copie de sécurité 🔒 (${l.map((d) => d.titre).join(' | ')})`);
  for (const o of avant) {
    const x = l.find((d) => d.id === o.id), s2 = l.find((d) => d.securite === o.id);
    ok(x && s2 && sans(s2) === sans({ ...o, modifie: 0 }), `« ${o.titre} » : la copie de sécurité est identique${s2 && sans(s2) !== sans({ ...o, modifie: 0 }) ? ` ${sans(s2).slice(0, 300)} ≠ ${sans(o).slice(0, 300)}` : ''}`);
  }
  ok(await p.evaluate(async () => !!(await (await import('./rayons/creer/bd/stockage.js')).lire('images', 'img-chat'))), 'l\'image importée est toujours là');
  ok(await p.evaluate(() => { const r = document.querySelector('.barre-livre .retour'); return r.nextElementSibling.classList.contains('projets-bouton'); }), 'bouton 💾 juste après « 📚 Bibliothèque »');
  await ouvrir(p);
  ok((await docs(p)).length === 4, 'recharger ne refait pas la migration');
  // la même fenêtre par « 📚 Mes BD » et par 💾
  await p.click('.bd-mes'); await p.waitForSelector('.projets-fenetre .projet-carte');
  ok(await p.locator('.projet-carte').count() === 4 && /Mes BD/.test(await p.textContent('.projets-sous-titre')), '« 📚 Mes BD » ouvre la fenêtre commune (4 cartes)');
  await p.waitForFunction(() => document.querySelectorAll('.projet-vignette svg').length === 4);
  if (dossier) await p.screenshot({ path: `${dossier}/bd-galerie-1280x800.png` });
  await p.click('.projets-fermer');
  // verrouillée : ouverte en copie
  const secuChat = (await docs(p)).find((d) => d.securite === avant[0].id);
  await galerie(p);
  await carte(p, 'Le chat pirate — copie de sécurité').locator('.projet-ouvrir').click();
  await rien(p);
  ok(/^Le chat pirate \(copie\)/.test(await p.evaluate(() => window.livre.app.doc.titre)), `BD verrouillée : ouverte en copie (${await p.evaluate(() => window.livre.app.doc.titre)})`);
  await p.click('.bd-feuille, .feuille-bd, svg.planche-bd', { position: { x: 30, y: 30 } }).catch(() => {});
  await p.fill('.bd-titre', 'Le chat pirate, la suite');
  await p.waitForTimeout(700);
  ok(JSON.stringify((await docs(p)).find((d) => d.id === secuChat.id)) === JSON.stringify(secuChat), 'la copie de sécurité n\'a pas changé d\'un octet');
  ok((await docs(p)).some((d) => d.titre === 'Le chat pirate, la suite' && !d.verrou), 'les changements vont dans la copie');
  // Nouveau, renommer, dupliquer, jeter
  await galerie(p);
  await p.click('.projets-nouveau'); await p.fill('.projets-champ', 'Les robots'); await p.click('.projets-oui');
  await rien(p);
  ok(await p.evaluate(() => window.livre.app.doc.titre) === 'Les robots' && (await p.textContent('.projets-bouton-nom')) === 'Les robots', 'Nouveau : « Les robots », ouverte, le bouton le dit');
  await galerie(p);
  await carte(p, 'Ma deuxième BD').locator('.projet-renommer').click();
  await p.fill('.projets-champ', 'La forêt'); await p.press('.projets-champ', 'Enter'); await p.waitForTimeout(300);
  ok((await docs(p)).some((d) => d.titre === 'La forêt') && JSON.stringify((await docs(p)).find((d) => d.titre === 'La forêt').pages) === JSON.stringify(avant[1].pages), 'Renommer');
  await carte(p, 'La forêt').locator('.projet-dupliquer').click(); await p.waitForTimeout(300);
  ok((await docs(p)).some((d) => d.titre === 'La forêt (copie)'), 'Dupliquer');
  await carte(p, 'La forêt (copie)').locator('.projet-supprimer').click(); await p.click('.projets-non');
  ok((await docs(p)).some((d) => d.titre === 'La forêt (copie)'), 'Jeter → Non');
  await carte(p, 'La forêt (copie)').locator('.projet-supprimer').click(); await p.click('.projets-oui'); await p.waitForTimeout(300);
  ok(!(await docs(p)).some((d) => d.titre === 'La forêt (copie)'), 'Jeter → Oui');
  ok(await carte(p, 'Le chat pirate — copie de sécurité').locator('.projet-supprimer').isDisabled(), 'une BD verrouillée ne se jette pas');
  await carte(p, 'Le chat pirate').locator('.projet-ouvrir').click();
  await rien(p);
  ok(await p.evaluate(() => window.livre.app.doc.titre) === 'Le chat pirate' && await p.evaluate(() => window.livre.app.doc.pages[0].elements.some((e) => e.texte === 'À l\'abordage !')), 'Ouvrir « Le chat pirate » : sa bulle est là');
  const tout = await docs(p);
  await ouvrir(p);
  ok((await docs(p)).length === tout.length && await p.evaluate(() => window.livre.app.doc.titre) === 'Le chat pirate', 'recharger : tout est gardé, la BD ouverte aussi');
  // deux joueurs
  const a = await p.evaluate(() => Profils.actif().id);
  await p.evaluate(() => { const j = Profils.creer({ nom: 'Bob' }); Profils.choisir(j.id); });
  await ouvrir(p);
  ok(!(await docs(p)).some((d) => /chat pirate/.test(d.titre)), 'Bob : pas les BD d\'Alice');
  await p.evaluate((id) => Profils.choisir(id), a);
  await ouvrir(p);
  ok((await docs(p)).length === tout.length, 'Alice : ses BD sont là');
  // Lot 1 (22/12) : une BD d'avant (gommes sur un décor, bulles dans les cases) s'ouvre et se garde à l'identique ;
  // échanger deux cases puis ↶ la remet à l'octet près ; aucune BD perdue
  const ancienne = await p.evaluate(async () => {
    const F = await import('./rayons/creer/bd/format.js');
    const S = await import('./rayons/creer/bd/stockage.js');
    const d = F.nouveauDocument({ titre: 'La forêt d\'avant', modele: 4 });
    const pg = d.pages[0], [k1, k2] = pg.cases;
    pg.elements.push({ id: 'f1', type: 'fond', decor: 'foret', case: k1.id, calque: 'fond' },
      { id: 't1', type: 'trait', outil: 'crayon', couleur: '#e8536a', epaisseur: 1.2, points: [[20, 30], [60, 40], [90, 35]], x: 20, y: 30, w: 70, h: 10, calque: 'dessin' },
      { id: 'g1', type: 'trait', outil: 'gomme', couleur: '#ffffff', epaisseur: 6, points: [[15, 32], [80, 38]], x: 15, y: 32, w: 65, h: 6, calque: 'dessin' },
      { id: 'b1', type: 'bulle', forme: 'parole', texte: 'Chut !', x: k2.x + 10, y: k2.y + 10, w: 40, h: 20, queue: { x: k2.x + 20, y: k2.y + 40 }, police: 6, calque: 'bulles' });
    const n = F.normaliserDocument(d);
    await S.ecrire('docs', n.id, { ...n, modifie: Date.now() + 60000 });
    return n;
  });
  await ouvrir(p);
  await p.evaluate((id) => window.livre.app.projets.ouvrirProjet(id), ancienne.id);
  ok(await p.evaluate(() => window.livre.app.doc.titre) === 'La forêt d\'avant', 'la BD d\'avant est ouverte');
  ok(JSON.stringify(await p.evaluate(() => window.livre.app.doc.pages)) === JSON.stringify(ancienne.pages), 'la BD d\'avant s\'ouvre identique (pages)');
  ok(await p.evaluate(() => !document.querySelector('.bd-feuille [data-pour="f1"]')?.getAttribute('mask')), 'une gomme d\'avant ne troue pas le décor');
  await p.evaluate(() => window.livre.app.sauver());
  const gardee = (await docs(p)).find((d) => d.id === ancienne.id);
  ok(gardee && JSON.stringify(gardee.pages) === JSON.stringify(ancienne.pages), 'la BD d\'avant est gardée identique');
  await p.evaluate(() => { const a = window.livre.app, [k1, , , k4] = a.doc.pages[0].cases; a.echangerCases(k1.id, k4.id); });
  ok(await p.evaluate(() => window.livre.app.doc.pages[0].elements.find((e) => e.id === 'b1').x) === ancienne.pages[0].elements.find((e) => e.id === 'b1').x, 'échanger les cases 1 et 4 ne bouge pas la bulle de la case 2');
  await p.evaluate(() => window.livre.app.annuler());
  await p.evaluate(() => window.livre.app.sauver());
  ok(JSON.stringify((await docs(p)).find((d) => d.id === ancienne.id).pages) === JSON.stringify(ancienne.pages), 'échanger puis ↶ : la BD gardée est identique');
  ok((await docs(p)).length === tout.length + 1, `aucune BD perdue (${(await docs(p)).length} BD)`);
  await c.close();
  for (const [w, h, doigt] of [[1024, 768, true], [800, 1200, false]]) {
    const cx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: doigt });
    const q = await nouvellePage(cx);
    await ouvrir(q);
    if (doigt) await q.tap('.projets-bouton'); else await q.click('.projets-bouton');
    await q.waitForSelector('.projets-fenetre .projet-carte');
    await q.waitForTimeout(300);
    const g = await q.evaluate(() => { const r = document.querySelector('.projets-boite').getBoundingClientRect(); return { dedans: r.left >= 0 && r.right <= innerWidth + 0.5, petits: [...document.querySelectorAll('.projets-fenetre button')].filter((x) => x.getBoundingClientRect().height < 44).map((x) => x.textContent) }; });
    ok(g.dedans && !g.petits.length, `${w}x${h} : la galerie tient dans l'écran, boutons ≥ 44 px ${JSON.stringify(g)}`);
    if (dossier) await q.screenshot({ path: `${dossier}/bd-galerie-${w}x${h}.png` });
    await cx.close();
  }
  return { echecs, oks };
}

module.exports = { ATELIERS, testerAtelier, testerBD, attendre };
