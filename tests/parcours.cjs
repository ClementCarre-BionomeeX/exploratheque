// SPDX-License-Identifier: LGPL-3.0-or-later
// Teste « 🧭 Parcours » dans Chrome : node tests/parcours.cjs http://127.0.0.1:PORT [dossier-captures]
//  1. l'étagère a l'entrée « 🧭 Parcours » avant les rayons ; elle mène à la liste des parcours ;
//  2. chaque parcours dessine son arbre (le but seul tout en haut, les feuilles en bas, des fils) à 1280×800,
//     1024×768 tactile et 800×1200, sans déborder en largeur ;
//  3. les états changent quand on marque des livres lus (API commun/progression.js) : prêt, plus tard, lu, commencé ;
//     la progression « n / N livres » suit ; le livre suivant conseillé ouvre le bon livre ;
//  4. dans un livre du parcours : le bouton 🧭 en haut, et à la dernière page « Avant ce livre / Après ce livre » et
//     « Livre suivant du parcours » ; un livre hors parcours avec des prérequis montre quand même « avant / après » ;
//  5. le parcours choisi est gardé par joueur et rappelé sur l'étagère ; aucune erreur console.
const { chromium } = require('playwright');
const fs = require('fs');

const base = (process.argv[2] || 'http://127.0.0.1:8847').replace(/\/$/, '');
const dossier = process.argv[3] || null;
if (dossier) fs.mkdirSync(dossier, { recursive: true });
let echecs = 0, oks = 0;
const ok = (cond, msg) => { if (cond) oks++; else echecs++; console.log(`${cond ? '  ✔' : '  ✘'} ${msg}`); };
const TAILLES = [
  { nom: '1280x800', viewport: { width: 1280, height: 800 } },
  { nom: '1024x768-tactile', viewport: { width: 1024, height: 768 }, hasTouch: true, isMobile: true },
  { nom: '800x1200', viewport: { width: 800, height: 1200 } },
];

(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--headless=new'] });
  const erreurs = [];
  const nouveauContexte = async (taille) => {
    const ctx = await b.newContext({ viewport: taille.viewport, hasTouch: !!taille.hasTouch, isMobile: !!taille.isMobile });
    // Pas d'écran « Qui joue ? » : un seul joueur, déjà passé
    await ctx.addInitScript(() => { try { localStorage.setItem('exploratheque.profil.vu', '1'); } catch (e) { /* rien */ } });
    return ctx;
  };
  const nouvellePage = async (ctx) => {
    const p = await ctx.newPage();
    p.on('pageerror', (e) => erreurs.push(`pageerror: ${e.message}`));
    p.on('console', (m) => { if ((m.type() === 'error' || m.type() === 'warning') && !/favicon/.test(m.location().url || '')) erreurs.push(`console: ${m.text()}`); });
    p.on('response', (r) => { if (r.status() >= 400 && !/favicon/.test(r.url())) erreurs.push(`HTTP ${r.status()}: ${r.url()}`); });
    return p;
  };
  const capture = async (p, nom, pleine = false) => { if (dossier) await p.screenshot({ path: `${dossier}/${nom}.png`, fullPage: pleine }); };
  const marquer = (p, cles, changement = { termine: true, pagesVues: [0] }) => p.evaluate(async ({ cles, changement }) => {
    const { majLivre } = await import('/commun/progression.js');
    for (const c of cles) majLivre(c, () => changement);
  }, { cles, changement });
  const graphe = (p) => p.evaluate(async () => {
    const g = await import('/commun/parcours-graphe.js');
    return g.parcours.map((d) => { const a = g.arbre(d); return { id: d.id, but: d.but, rangees: a.rangees, taille: a.cles.size }; });
  });

  try {
    // ---------- 1. L'étagère ----------
    {
      const ctx = await nouveauContexte(TAILLES[0]);
      const p = await nouvellePage(ctx);
      await p.goto(`${base}/index.html`, { waitUntil: 'networkidle' });
      const entree = p.locator('#meuble > .entree-parcours');
      ok(await entree.count() === 1, 'étagère : une entrée « 🧭 Parcours »');
      ok(await p.evaluate(() => document.querySelector('#meuble').firstElementChild.classList.contains('entree-parcours')), 'étagère : l\'entrée est avant les rayons');
      ok((await entree.textContent()).includes('Parcours'), 'étagère : le texte dit « Parcours »');
      await capture(p, 'etagere-1280x800');
      await entree.click();
      await p.waitForURL(/parcours\.html$/);
      ok(await p.locator('.carte-parcours').count() >= 10, 'liste : au moins 10 parcours');
      ok((await p.locator('.carte-parcours').first().textContent()).includes('De l\'atome au processeur'), 'liste : « De l\'atome au processeur » en premier');
      await capture(p, 'liste-1280x800');
      await ctx.close();
    }

    // ---------- 2. Chaque parcours à chaque taille ----------
    for (const taille of TAILLES) {
      const ctx = await nouveauContexte(taille);
      const p = await nouvellePage(ctx);
      await p.goto(`${base}/parcours.html`, { waitUntil: 'networkidle' });
      const tous = await graphe(p);
      for (const d of tous) {
        await p.goto(`${base}/parcours.html?p=${d.id}`, { waitUntil: 'networkidle' });
        await p.waitForTimeout(80);
        const vu = await p.evaluate(() => {
          const etages = [...document.querySelectorAll('.etage')];
          const r = (n) => n.getBoundingClientRect();
          const noeuds = [...document.querySelectorAll('.noeud')];
          return {
            noeuds: noeuds.length,
            haut: [...etages[0].querySelectorAll('.noeud')].map((n) => n.dataset.livre),
            bas: [...etages.at(-1).querySelectorAll('.noeud')].map((n) => n.dataset.livre),
            butEnHaut: r(document.querySelector('.noeud.but')).top <= Math.min(...noeuds.map((n) => r(n).top)) + 1,
            fils: document.querySelectorAll('.fils-arbre path').length,
            filsCaches: getComputedStyle(document.querySelector('.fils-arbre')).display === 'none',
            deborde: document.documentElement.scrollWidth > innerWidth + 1,
            horsEcran: noeuds.some((n) => r(n).left < 0 || r(n).right > innerWidth),
            progres: document.querySelector('.collant-parcours .progres-texte').textContent,
            conseil: document.querySelector('.suivant-conseille')?.dataset.livre,
            petitTexte: Math.min(...noeuds.map((n) => parseFloat(getComputedStyle(n.querySelector('b')).fontSize))),
          };
        });
        const nom = `${d.id} ${taille.nom}`;
        ok(vu.noeuds === d.taille && vu.haut.length === 1 && vu.haut[0] === d.but && vu.butEnHaut, `${nom} : ${vu.noeuds} livres, le but seul tout en haut`);
        ok(vu.bas.every((c) => d.rangees[0].includes(c)) && vu.bas.length === d.rangees[0].length, `${nom} : les premiers livres en bas`);
        ok(vu.filsCaches || vu.fils >= d.taille - 1, `${nom} : les fils de l'arbre (${vu.fils})`);
        ok(!vu.deborde && !vu.horsEcran, `${nom} : rien ne déborde en largeur`);
        ok(vu.progres === `0 / ${d.taille} livres` && d.rangees[0].includes(vu.conseil), `${nom} : 0 / ${d.taille}, conseil = une feuille (${vu.conseil})`);
        ok(vu.petitTexte >= 14, `${nom} : titres lisibles (${vu.petitTexte}px)`);
        if (d.id === 'atome-processeur' || d.id === 'labyrinthes-fabriquer') { await capture(p, `${d.id}-${taille.nom}`); await capture(p, `${d.id}-${taille.nom}-entier`, true); }
      }
      await ctx.close();
    }

    // ---------- 3. Les états suivent la progression ----------
    {
      const ctx = await nouveauContexte(TAILLES[0]);
      const p = await nouvellePage(ctx);
      await p.goto(`${base}/parcours.html?p=labyrinthes-fabriquer`, { waitUntil: 'networkidle' });
      const N = await p.locator('.noeud[data-livre]').count(); // le nombre de livres du parcours (il grandit quand on ajoute des prérequis)
      const etatDe = (c) => p.getAttribute(`.noeud[data-livre="${c}"]`, 'data-etat');
      ok(await etatDe('labyrinthes/secret') === 'pret', 'départ : « Le secret » est prêt à lire');
      ok(await etatDe('labyrinthes/arbre-binaire') === 'plus-tard', 'départ : « L\'arbre binaire » est pour plus tard (grisé)');
      ok(await p.getAttribute('.noeud[data-livre="labyrinthes/arbre-binaire"]', 'href') === 'livre.html?l=labyrinthes/arbre-binaire', 'plus tard : toujours ouvrable (lien)');
      await marquer(p, ['labyrinthes/secret']);
      await p.reload({ waitUntil: 'networkidle' });
      ok(await etatDe('labyrinthes/secret') === 'lu', 'après lecture : « Le secret » ✔ lu');
      ok(await etatDe('labyrinthes/arbre-binaire') === 'pret', 'après lecture : « L\'arbre binaire » devient prêt');
      ok(await etatDe('labyrinthes/sidewinder') === 'plus-tard', 'le serpentin attend encore l\'arbre binaire');
      ok(await p.textContent('.collant-parcours .progres-texte') === `1 / ${N} livres`, `progression 1 / ${N} livres`);
      await marquer(p, ['labyrinthes/backtracker'], { pagesVues: [0, 1], termine: false });
      await p.reload({ waitUntil: 'networkidle' });
      ok(await etatDe('labyrinthes/backtracker') === 'commence', 'un livre ouvert sans être fini est « commencé »');
      ok(await p.getAttribute('.suivant-conseille', 'data-livre') === 'labyrinthes/backtracker', 'le livre commencé est conseillé en premier');
      await capture(p, 'etats-1280x800');
      await p.click('.suivant-conseille');
      await p.waitForURL(/livre\.html\?l=labyrinthes\/backtracker/);
      await p.waitForFunction(() => window.livre && document.querySelector('.vers-parcours'));
      ok(true, '« Livre suivant conseillé » ouvre « Le fil d\'Ariane »');
      ok(await p.evaluate(() => localStorage.getItem('exploratheque.parcours.choisi')) === 'labyrinthes-fabriquer', 'le parcours ouvert devient le parcours du joueur');
      ok(await p.getAttribute('.vers-parcours', 'href') === 'parcours.html?p=labyrinthes-fabriquer&l=labyrinthes/backtracker', 'dans le livre : 🧭 mène à l\'arbre du parcours');
      ok(await p.locator('.fin-parcours').count() === 0, 'pas de bloc de fin avant la dernière page');
      await p.evaluate(() => window.livre.allerA(window.livre.pages.length - 1));
      const fin = await p.evaluate(() => {
        const f = document.querySelector('.texte .fin-parcours');
        return f && { avant: [...f.querySelectorAll('.fin-avant a')].map((a) => a.dataset.livre), apres: [...f.querySelectorAll('.fin-apres a')].map((a) => a.dataset.livre), suivant: f.querySelector('.suivant-parcours')?.dataset.livre, texte: f.textContent };
      });
      ok(fin && fin.avant.includes('labyrinthes/secret') && fin.texte.includes('✔'), 'dernière page : « Avant ce livre » (✔ Le secret)');
      ok(fin && fin.apres.includes('labyrinthes/chasse-et-tue') && fin.apres.includes('labyrinthes/atelier-blocs'), 'dernière page : « Après ce livre, tu peux lire » (chasse et tue, atelier)');
      // le livre suivant conseillé : un livre « prêt » du parcours (l'arbre binaire, ou « Programmer avec des blocs », feuille du parcours)
      ok(fin && ['labyrinthes/arbre-binaire', 'robots/programmer-blocs'].includes(fin.suivant) && fin.texte.includes(`2 / ${N}`), `dernière page : livre suivant du parcours (${fin && fin.suivant}), 2 / ${N}`);
      await capture(p, 'livre-fin-1280x800');
      await p.click('.suivant-parcours');
      await p.waitForURL((u) => u.href.includes(`l=${fin.suivant}`));
      ok(true, '« Livre suivant du parcours » ouvre le bon livre');
      // Un livre hors de tout parcours, avec des prérequis : « avant / après » quand même, pas de 🧭
      await p.goto(`${base}/livre.html?l=labyrinthes/wilson`, { waitUntil: 'networkidle' });
      await p.waitForFunction(() => window.livre);
      await p.evaluate(() => window.livre.allerA(window.livre.pages.length - 1));
      await p.waitForSelector('.fin-parcours .fin-avant');
      ok(await p.locator('.vers-parcours').count() === 0 && await p.locator('.fin-parcours .suivant-parcours').count() === 0, 'livre hors parcours : pas de 🧭, mais « Avant ce livre »');
      // L'étagère rappelle le parcours du joueur
      await p.goto(`${base}/index.html`, { waitUntil: 'networkidle' });
      const entree = await p.textContent('.entree-parcours');
      ok(entree.includes('Fabriquer des labyrinthes') && entree.includes(`/ ${N} livres`), 'étagère : rappelle « Fabriquer des labyrinthes » et sa progression');
      ok(await p.getAttribute('.entree-parcours', 'href') === 'parcours.html?p=labyrinthes-fabriquer', 'étagère : l\'entrée mène au parcours du joueur');
      await capture(p, 'etagere-choisi-1280x800');
      // Le gros livre à part (Atelier de chimie) compte comme lu quand on l'ouvre depuis le parcours
      await p.goto(`${base}/parcours.html?p=atome-processeur`, { waitUntil: 'networkidle' });
      await p.click('.noeud[data-livre="atomes/atelier-chimie"]');
      await p.waitForURL(/gros-livres\/atelier-chimie/);
      await p.goto(`${base}/parcours.html?p=atome-processeur`, { waitUntil: 'networkidle' });
      ok(await p.getAttribute('.noeud[data-livre="atomes/atelier-chimie"]', 'data-etat') === 'lu', 'Atelier de chimie ouvert depuis le parcours : lu');
      ok(await p.getAttribute('.noeud[data-livre="robots/electricite"]', 'data-etat') === 'pret', '… et « C\'est quoi, l\'électricité ? » devient prêt');
      await ctx.close();
    }

    // ---------- 4. Deux joueurs : le parcours choisi est propre à chacun ----------
    {
      const ctx = await nouveauContexte(TAILLES[0]);
      const p = await nouvellePage(ctx);
      await p.goto(`${base}/parcours.html?p=des`, { waitUntil: 'networkidle' });
      await p.click('.noeud[data-livre="probabilites/somme-deux-des"]');
      await p.waitForURL(/somme-deux-des/);
      const autre = await p.evaluate(() => { const j = window.Profils.creer({ nom: 'Deux' }); window.Profils.choisir(j.id); return j.id; });
      await p.goto(`${base}/index.html`, { waitUntil: 'networkidle' });
      if (await p.locator('.qui-joue').count()) await p.click(`[data-joueur="${autre}"]`).catch(() => {});
      const texteDeux = await p.textContent('.entree-parcours');
      ok(texteDeux.includes('Choisir un parcours'), 'nouveau joueur : aucun parcours choisi');
      await ctx.close();
    }
  } catch (e) {
    echecs++;
    console.log('  ✘ exception :', e.message);
  }
  ok(!erreurs.length, `aucune erreur console${erreurs.length ? ` : ${[...new Set(erreurs)].slice(0, 5).join(' | ')}` : ''}`);
  await b.close();
  console.log(`${oks} réussis, ${echecs} ratés`);
  process.exit(echecs ? 1 : 0);
})();
