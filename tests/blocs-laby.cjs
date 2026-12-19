// SPDX-License-Identifier: LGPL-3.0-or-later
// Atelier à blocs (rayon Labyrinthes) : programmes officiels, lecture, pas à pas, défis, « Voir en blocs »,
// et les gestes à la tablette : glisser un bloc de la réserve, toucher pour poser, zoom − +, replier.
// usage : node tests/blocs-laby.cjs http://127.0.0.1:8798 [dossier captures]
const { chromium } = require('playwright');
const fs = require('fs');

const base = process.argv[2] || 'http://127.0.0.1:8798';
const dossier = process.argv[3] || null;
if (dossier) fs.mkdirSync(dossier, { recursive: true });
let echecs = 0;
const ok = (cond, msg) => { console.log(`${cond ? '  ✔' : '  ✘'} ${msg}`); if (!cond) echecs++; };
const URL_ATELIER = `${base}/livre.html?l=labyrinthes/atelier-blocs`;
const METHODES = ['arbre-binaire', 'sidewinder', 'aldous-broder', 'backtracker', 'chasse-et-tue', 'prim', 'kruskal', 'wilson', 'eller', 'division'];
// les programmes officiels : les 10 méthodes + l'arbre binaire « en même temps » + les familles filtrées et exactes
const PROGS = ['arbre-binaire', 'arbre-binaire-ensemble', ...METHODES.slice(1, 7), 'kruskal-filtre', 'kruskal-exact', ...METHODES.slice(7)];

async function ouvrir(b, adresse, erreurs, { taille = [1280, 800], avant = null } = {}) {
  const ctx = await b.newContext({ viewport: { width: taille[0], height: taille[1] } });
  const p = await ctx.newPage();
  if (avant) await p.addInitScript(avant);
  p.on('pageerror', (e) => erreurs.push(`pageerror: ${e.message}`));
  p.on('console', (m) => { if (/favicon/.test(m.location().url || '')) return; if (m.type() === 'error' || m.type() === 'warning') erreurs.push(`${m.type()}: ${m.text()}`); });
  p.on('requestfailed', (r) => erreurs.push(`requête ratée: ${r.url()}`));
  await p.goto(adresse, { waitUntil: 'networkidle' });
  await p.waitForFunction(() => window.livre && window.livre.app && window.livre.app.atelier && window.livre.app.atelier.espace);
  return { p, ctx };
}
const capture = async (p, nom) => { if (dossier) await p.screenshot({ path: `${dossier}/${nom}.png` }); };
// Hypothèse d'abord (19/12) : répondre à la boîte « Mon hypothèse » d'une page avant ses Montre-moi
const parier = (p, id, v) => p.evaluate(async ([id, v]) => {
  const h = (window.livre.app.hyps || []).find((x) => x.options.id === id);
  if (!h) return 'pas de boîte';
  if (h.etat !== 'question') h.recommencer();
  await h.parier(v);
  return h.etat;
}, [id, v]);
// Un défi : prédire sur combien de labyrinthes le programme réussira, puis il est vérifié (la bulle dit le détail)
const defi = async (p, cle, prevu = 5) => { await parier(p, `defi-${cle}`, prevu); await p.waitForTimeout(150); };
const nbBlocs = (p) => p.evaluate(() => window.livre.app.atelier.espace.getAllBlocks(false).length);
const charger = (p, src, taille = [5, 5]) => p.evaluate(async ([src, taille]) => {
  const { X, programme } = await import('./rayons/labyrinthes/blocs/ecrire.js');
  const f = new Function('X', 'programme', `return programme(${src});`);
  window.livre.app.atelier.charger(f(X, programme), { colonnes: taille[0], lignes: taille[1] });
}, [src, taille]);

/** Le programme sous 🏁, à plat : [type@profondeur, …] (pour vérifier où un bloc s'est posé) */
const aPlat = (p) => p.evaluate(() => {
  const ws = window.livre.app.atelier.espace;
  const h = ws.getTopBlocks(true).find((b) => b.type === 'quand_lancer');
  const l = [];
  const voir = (b, k) => { for (; b; b = b.getNextBlock()) { l.push(`${b.type}@${k}`); for (const i of b.inputList) if (i.connection && i.type === 3) voir(i.connection.targetBlock(), k + 1); } };
  if (h) voir(h.getNextBlock(), 0);
  return l;
});
/** Le centre (à l'écran) d'un bloc de la réserve, ou d'un bloc du programme */
// (la réserve est plus haute que l'écran : on la fait défiler à la molette, comme un doigt, jusqu'au bloc)
async function centreReserve(p, type, champ) {
  for (let essai = 0; essai < 30; essai++) {
    const r = await p.evaluate(([type, champ]) => {
      const f = window.livre.app.atelier.espace.getFlyout();
      const b = f.getWorkspace().getTopBlocks(true).find((x) => x.type === type && (!champ || Object.entries(champ).every(([k, v]) => x.getFieldValue(k) === v)));
      const r = b.getSvgRoot().querySelector('.blocklyPath').getBoundingClientRect();
      const z = [...document.querySelectorAll('.ab-scene .blocklyFlyout')].map((x) => x.getBoundingClientRect()).sort((a, b) => b.width * b.height - a.width * a.height)[0];
      return { x: r.left + Math.min(30, r.width / 4), y: r.top + Math.min(14, r.height / 2), haut: z.top + 10, bas: z.bottom - 10, zx: z.left + 20 };
    }, [type, champ]);
    if (r.y >= r.haut && r.y <= r.bas) return r;
    await p.mouse.move(r.zx, (r.haut + r.bas) / 2);
    await p.mouse.wheel(0, r.y < r.haut ? -120 : 120);
    await p.waitForTimeout(60);
  }
  throw new Error(`bloc ${type} introuvable dans la réserve`);
}
const coinBloc = (p, filtre) => p.evaluate((filtre) => {
  const ws = window.livre.app.atelier.espace;
  const b = ws.getAllBlocks(true).find((x) => x.type === filtre.type && (filtre.n === undefined || x.id === ws.getAllBlocks(true).filter((y) => y.type === filtre.type)[filtre.n].id));
  // (le programme peut dépasser du bas de l'espace : on fait d'abord venir le bloc à l'écran)
  (ws.voirZone || ws.scrollBoundsIntoView).call(ws, b.getBoundingRectangle(), 30);
  const r = b.getSvgRoot().querySelector('.blocklyPath').getBoundingClientRect();
  return { x: r.left + 12, y: r.top + 12, id: b.id };
}, filtre);

(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--headless=new'] });
  const erreurs = [];
  try {
    // 1. Programmes officiels : chargés par l'adresse, lancés jusqu'au bout → le juge dit « parfait »
    for (const id of ['backtracker', 'arbre-binaire']) {
      console.log(`Programme ${id} (Lecture, vitesse fusée)`);
      const { p, ctx } = await ouvrir(b, `${URL_ATELIER}&programme=${id}`, erreurs);
      ok(await nbBlocs(p) > 6, `le programme ${id} est chargé en blocs (${await nbBlocs(p)} blocs)`);
      ok((await p.textContent('.bulle')).includes('écrit en blocs'), 'la bulle annonce le programme');
      await p.evaluate(() => window.livre.app.atelier.vitesse(6));
      await p.click('.ab-lecture');
      await p.waitForSelector('.atelier-blocs[data-etat="fini"]', { timeout: 20000 });
      const v = await p.evaluate(() => ({ verdict: document.querySelector('.atelier-blocs').dataset.verdict, parfait: window.livre.app.atelier.verdict && window.livre.app.atelier.verdict.parfait, bulle: document.querySelector('.bulle').textContent }));
      ok(v.verdict === 'parfait' && v.parfait, `jugerLibre : labyrinthe parfait (${v.verdict})`);
      ok(/parfait/.test(v.bulle), 'la bulle dit « parfait »');
      await capture(p, `fin-${id}`);
      // Pas à pas : un bloc s'allume, l'étape avance
      await p.click('.ab-zero');
      for (let k = 0; k < 5; k++) await p.click('.ab-pas');
      const pas = await p.evaluate(() => ({ etapes: window.livre.app.atelier.etapes, allume: document.querySelectorAll('.ab-blocs .blocklyHighlighted').length }));
      ok(pas.etapes === 5, `pas à pas : 5 étapes (${pas.etapes})`);
      ok(pas.allume >= 1, 'pas à pas : le bloc en cours est allumé');
      await capture(p, `pas-${id}`);
      await ctx.close();
    }

    // 2. Les 10 programmes officiels, sur deux hasards : parfaits, et sans aucun bloc emboîté dans un trou
    {
      console.log('Tous les programmes officiels');
      const { p, ctx } = await ouvrir(b, URL_ATELIER, erreurs);
      const r = await p.evaluate(async () => {
        const { PROGRAMMES, lireProgramme } = await import('./rayons/labyrinthes/blocs/programmes/index.js');
        const a = window.livre.app.atelier; const res = [];
        for (const { id } of PROGRAMMES) {
          const prog = await lireProgramme(id);
          for (const g of [5, 77]) {
            a.charger(prog.blocs, { colonnes: prog.colonnes, lignes: prog.lignes });
            a.graine = g;
            const v = a.jusquAuBout();
            const trous = a.espace.getAllBlocks(false).flatMap((x) => x.inputList.filter((i) => i.type === 1)).length; // 1 = trou pour une valeur
            res.push({ id, g, parfait: !!(v && v.parfait), trous });
          }
        }
        a.graine = null;
        return res;
      });
      ok(r.length === 2 * PROGS.length && r.map((x) => x.id).filter((x, i, t) => t.indexOf(x) === i).join() === PROGS.join(), `les ${PROGS.length} programmes sont là (${r.length / 2})`);
      for (const x of r) ok(x.parfait, `${x.id} (hasard ${x.g}) : parfait`);
      ok(r.every((x) => x.trous === 0), 'aucun petit trou rond (entrée de valeur) dans les blocs');
      await ctx.close();
    }

    // 3. Les défis : vérifications automatiques
    {
      console.log('Défis');
      const { p, ctx } = await ouvrir(b, URL_ATELIER, erreurs);
      const page = (titre) => p.evaluate((t) => window.livre.allerA(window.livre.pages.findIndex((x) => x.titre.startsWith(t))), titre);
      const officiel = (id) => p.evaluate(async (id) => {
        const { lireProgramme } = await import('./rayons/labyrinthes/blocs/programmes/index.js');
        const prog = await lireProgramme(id); window.livre.app.atelier.charger(prog.blocs, { colonnes: 5, lignes: 5 });
      }, id);
      const reussites = () => p.evaluate(() => window.livre.reussites());
      const bulle = () => p.textContent('.bulle');

      // Défi 1 : jamais vers l'ouest
      await page('Défi 1');
      await officiel('backtracker');
      ok(!(await p.$('.texte button[data-action="verifierOuest"]')) && !!(await p.$('[data-hypothese-id="defi-ouest"] .hyp-verrou')), 'défi ouest : on prédit avant de vérifier (pas de bouton « Vérifie » direct)');
      await defi(p, 'ouest');
      ok(/ouest/.test(await bulle()) && !(await reussites())['defi-ouest'], 'défi ouest : le fil d\'Ariane est refusé (pas vers l\'ouest)');
      ok(/Le résultat : <b>0 labyrinthe<\/b>|Le résultat : 0 labyrinthe/.test(await p.innerHTML('[data-hypothese-id="defi-ouest"] .hyp-comparaison')), 'défi ouest : la comparaison compte 0 réussite pour le fil d\'Ariane');
      await capture(p, 'defi-ouest-rate');
      await officiel('arbre-binaire');
      await defi(p, 'ouest');
      ok((await reussites())['defi-ouest'] === true, 'défi ouest : l\'arbre binaire réussit');

      // Défi 2 : 5 blocs au plus (chaque ligne et chaque bloc en C compte pour un)
      await page('Défi 2');
      await officiel('backtracker');
      await defi(p, 'cinq');
      ok(/9 blocs/.test(await bulle()) && !(await reussites())['defi-cinq'], 'défi 5 blocs : le fil d\'Ariane (9 blocs) est refusé');
      ok(!(await p.$('[data-hypothese-id="defi-cinq"] .hyp-comparaison')), 'défi 5 blocs : 9 blocs → on ne peut pas verrouiller de pari');
      await charger(p, '[X.aller("hasard"), X.repeter(3, [X.avancer("est")])]');
      await defi(p, 'cinq');
      ok(/Pas encore/.test(await bulle()) && !(await reussites())['defi-cinq'], 'défi 5 blocs : un labyrinthe pas parfait est refusé');
      await charger(p, '[X.marquer(), X.tantQue("reste-non-visitees", [X.aller("visitee"), X.avancer("voisin-non-visite")])]');
      await defi(p, 'cinq');
      ok((await reussites())['defi-cinq'] === true && /4 blocs/.test(await bulle()), 'défi 5 blocs : 4 blocs, labyrinthe parfait → réussi');

      // Défi 3 : réparer les boucles
      await page('Défi 3');
      await p.click('.texte button[data-action="chargerBoucles"]');
      await p.evaluate(() => window.livre.app.atelier.pause());
      await defi(p, 'boucles');
      ok(/boucle/.test(await bulle()) && !(await reussites())['defi-boucles'], 'défi boucles : le programme cassé est refusé');
      await capture(p, 'defi-boucles-rate');
      await charger(p, '[X.aller("depart"), X.marquer(), X.tantQue("reste-non-visitees", [X.aller("voisin"), X.si("pas-visitee", [X.casser("avant"), X.marquer()])])]');
      await defi(p, 'boucles');
      ok((await reussites())['defi-boucles'] === true, 'défi boucles : la promenade réparée (« si la case courante n\'est pas visitée ») réussit');

      // Programme qui tourne en rond : arrêt gentil
      await page('Lecture, vitesse');
      ok(!(await p.isVisible('.texte button[data-action="rond"]')), 'programme sans fin : le Montre-moi attend l\'hypothèse');
      await parier(p, 'rond', 'jamais');
      await p.waitForSelector('.atelier-blocs[data-verdict="arret"]', { timeout: 20000 });
      ok(/tourne en rond/.test(await bulle()), 'un programme sans fin est arrêté gentiment');
      await capture(p, 'rond');
      await ctx.close();
    }

    // 4. Les gestes à la tablette (1024 × 768, la taille la plus serrée)
    {
      console.log('Gestes : glisser, toucher pour poser, zoom, replier');
      const { p, ctx } = await ouvrir(b, URL_ATELIER, erreurs, { taille: [1024, 768] });
      await charger(p, '[X.aller("depart"), X.marquer()]');
      const reserve = await p.evaluate(() => {
        const f = window.livre.app.atelier.espace.getFlyout();
        return { visible: f.isVisible(), titres: [...document.querySelectorAll('.ab-blocs .blocklyFlyoutLabelText')].map((t) => t.textContent) };
      });
      ok(reserve.visible && reserve.titres.length >= 6, `la réserve est toujours ouverte, avec un titre par famille (${reserve.titres.join(' · ')})`);

      // a. Un vrai glisser-déposer : « marquer » de la réserve jusque sous le programme
      const depart = await centreReserve(p, 'avancer', { LIEU: 'voisin-non-visite' });
      const cible = await p.evaluate(() => {
        const ws = window.livre.app.atelier.espace;
        const dernier = ws.getAllBlocks(true).find((x) => x.type === 'marquer');
        const r = dernier.getSvgRoot().querySelector('.blocklyPath').getBoundingClientRect();
        // Viser franchement SOUS le dernier bloc : pendant le glisser, Blockly fait défiler le programme
        // d'environ 25 px vers le bas ; à +14 px, le bas de « marquer » et le haut de « marquer » étaient
        // presque à égale distance, et le bloc s'accrochait une fois sur deux entre « aller » et « marquer ».
        return { x: r.left + 30, y: r.bottom + 40 };
      });
      await p.mouse.move(depart.x, depart.y);
      await p.mouse.down();
      for (let k = 1; k <= 12; k++) await p.mouse.move(depart.x + ((cible.x - depart.x) * k) / 12, depart.y + ((cible.y - depart.y) * k) / 12);
      await p.mouse.up();
      await p.waitForTimeout(300);
      let plat = await aPlat(p);
      ok(plat.join() === 'aller@0,marquer@0,avancer@0', `glisser-déposer : « avancer » s'est accroché sous le programme (${plat.join(' ')})`);
      await capture(p, 'geste-glisser');

      // b. Toucher pour poser : rien de sélectionné → au bout du programme
      // (un point du fond de l'espace, sans bloc ni barre de défilement dessus : cherché, pas deviné)
      const vide = await p.evaluate(() => {
        const r = document.querySelector('.ab-scene').getBoundingClientRect();
        for (let y = r.bottom - 30; y > r.top + 20; y -= 15) {
          for (let x = r.right - 40; x > r.left + r.width / 2; x -= 15) {
            const e = document.elementFromPoint(x, y);
            if (e && e.classList.contains('blocklyMainBackground')) return { x, y };
          }
        }
        return { x: r.right - 40, y: r.top + 150 };
      });
      await p.mouse.click(vide.x, vide.y);
      const t1 = await centreReserve(p, 'empiler');
      await p.mouse.click(t1.x, t1.y);
      await p.waitForTimeout(200);
      plat = await aPlat(p);
      ok(plat.join() === 'aller@0,marquer@0,avancer@0,empiler@0', `toucher « poser sur la pile » : posé au bout du programme (${plat.join(' ')})`);
      // le bloc posé est sélectionné : toucher « répéter » le met dessous, puis toucher « marquer » le met DEDANS (creux vide)
      const t2 = await centreReserve(p, 'repeter');
      await p.mouse.click(t2.x, t2.y);
      await p.waitForTimeout(200);
      const t3 = await centreReserve(p, 'marquer');
      await p.mouse.click(t3.x, t3.y);
      await p.waitForTimeout(200);
      plat = await aPlat(p);
      ok(plat.join() === 'aller@0,marquer@0,avancer@0,empiler@0,repeter@0,marquer@1', `toucher « répéter » puis « marquer » : marquer va dans le creux de répéter (${plat.join(' ')})`);
      // toucher un bloc du programme (le premier « marquer »), puis « vider la liste » : inséré juste dessous
      const m0 = await coinBloc(p, { type: 'marquer', n: 0 });
      await p.mouse.click(m0.x, m0.y);
      await p.waitForTimeout(200);
      const t4 = await centreReserve(p, 'vider');
      await p.mouse.click(t4.x, t4.y);
      await p.waitForTimeout(200);
      plat = await aPlat(p);
      ok(plat.join() === 'aller@0,marquer@0,vider@0,avancer@0,empiler@0,repeter@0,marquer@1', `toucher un bloc du programme puis « vider la liste » : inséré juste dessous (${plat.join(' ')})`);
      await capture(p, 'geste-toucher');

      // c. Les deux menus d'une condition : changer le sujet change la liste du deuxième menu
      const cond = await p.evaluate(() => {
        const ws = window.livre.app.atelier.espace;
        const t = window.Blockly.serialization.blocks.append({ type: 'tant_que', fields: { SUJET: 'pile', COND: 'pile-vide' } }, ws);
        const avant = t.getFieldValue('COND');
        t.getField('SUJET').setValue('case');
        const r = { avant, apres: t.getFieldValue('COND'), options: t.getField('COND').getOptions(false).length };
        t.dispose();
        return r;
      });
      ok(cond.avant === 'pile-vide' && cond.apres === 'voisins-non-visites' && cond.options > 10, `condition : « la pile est vide » chargée, puis le sujet « la case courante » donne ses ${cond.options} choix`);

      // d. Zoom : gros boutons + et −
      const z0 = await p.evaluate(() => window.livre.app.atelier.espace.scale);
      ok(z0 >= 0.85, `zoom de départ assez gros (${z0.toFixed(2)})`);
      await p.click('.ab-zoom-plus');
      await p.waitForTimeout(400);
      const z1 = await p.evaluate(() => window.livre.app.atelier.espace.scale);
      await p.click('.ab-zoom-moins'); await p.click('.ab-zoom-moins');
      await p.waitForTimeout(400);
      const z2 = await p.evaluate(() => window.livre.app.atelier.espace.scale);
      const taillesBoutons = await p.evaluate(() => ['.ab-zoom-plus', '.ab-zoom-moins'].map((s) => document.querySelector(s).getBoundingClientRect().height));
      ok(z1 > z0 && z2 < z1, `bouton + agrandit (${z0.toFixed(2)} → ${z1.toFixed(2)}), bouton − rapetisse (→ ${z2.toFixed(2)})`);
      ok(taillesBoutons.every((h) => h >= 44), `les boutons + et − sont gros (${taillesBoutons.join(', ')} px)`);
      await p.evaluate(() => window.livre.app.atelier.ajuster());

      // e. Replier : toucher un bloc en C puis « Replier » ; toucher deux fois le bloc pour déplier
      const rep = await coinBloc(p, { type: 'repeter' });
      await p.mouse.click(rep.x, rep.y);
      await p.waitForTimeout(500);
      await p.click('.ab-replier');
      const replie = await p.evaluate((id) => window.livre.app.atelier.espace.getBlockById(id).isCollapsed(), rep.id);
      const texteBtn = await p.textContent('.ab-replier');
      ok(replie && /Déplier/.test(texteBtn), `bouton Replier : le bloc « répéter » tient sur une ligne (bouton : ${texteBtn})`);
      await capture(p, 'geste-replie');
      const rep2 = await coinBloc(p, { type: 'repeter' });
      await p.mouse.click(rep2.x, rep2.y);
      await p.waitForTimeout(80);
      await p.mouse.click(rep2.x, rep2.y);
      await p.waitForTimeout(300);
      const deplie = await p.evaluate((id) => !window.livre.app.atelier.espace.getBlockById(id).isCollapsed(), rep.id);
      ok(deplie, 'toucher deux fois le bloc replié le déplie');
      // un bloc replié qui tourne : c'est lui qui s'allume
      await p.click('.ab-replier');
      await p.evaluate(() => { const a = window.livre.app.atelier; a.recommencer(false); for (let k = 0; k < 8; k++) a.pas(); });
      const allume = await p.evaluate((id) => document.querySelector('.ab-blocs .blocklyHighlighted') && window.livre.app.atelier.espace.getBlockById(id).getSvgRoot().classList.contains('blocklyHighlighted'), rep.id);
      ok(allume, 'pas à pas dans un bloc replié : le bloc replié s\'allume');
      await ctx.close();
    }

    // 5. Les programmes gardés avec les anciens blocs (avant la refonte)
    {
      console.log('Anciens programmes gardés');
      const ancien = (json) => `localStorage.setItem('exploratheque.progression.v1', JSON.stringify({ 'labyrinthes/atelier-blocs': { donnees: { programme: { json: ${JSON.stringify(json)}, colonnes: 5, lignes: 5 } } } }));`;
      const courante = { block: { type: 'case_courante' } };
      const couloirsAnciens = { blocks: { languageVersion: 0, blocks: [{ type: 'quand_lancer', x: 20, y: 20, next: { block: {
        type: 'pour_chaque', inputs: { LISTE: { block: { type: 'cases', fields: { SORTE: 'toutes' } } }, FAIRE: { block: {
          type: 'aller', inputs: { CASE: { block: { type: 'cette_case' } } }, next: { block: { type: 'casser_dir', fields: { DIR: 'sud' }, inputs: { CASE: courante } } } } } } } } }] } };
      let { p, ctx } = await ouvrir(b, URL_ATELIER, erreurs, { avant: ancien(couloirsAnciens) });
      let plat = await aPlat(p);
      ok(plat.join() === 'pour_chaque@0,casser@1' && /traduit/.test(await p.textContent('.bulle')), `un ancien programme simple est traduit (${plat.join(' ')}) et la bulle le dit`);
      ok(await p.evaluate(() => window.livre.app.atelier.espace.getAllBlocks(false).find((x) => x.type === 'casser').getFieldValue('MUR')) === 'sud', 'le menu garde le bon choix (mur du sud)');
      await ctx.close();
      const impossible = { blocks: { languageVersion: 0, blocks: [{ type: 'quand_lancer', x: 20, y: 20, next: { block: {
        type: 'aller', inputs: { CASE: { block: { type: 'case_en', inputs: { COL: { block: { type: 'nombre', fields: { N: 2 } } }, LIG: { block: { type: 'nombre', fields: { N: 2 } } } } } } } } } }] } };
      ({ p, ctx } = await ouvrir(b, URL_ATELIER, erreurs, { avant: ancien(impossible) }));
      plat = await aPlat(p);
      ok(plat.join() === 'pour_chaque@0,casser@1' && /pas su le traduire/.test(await p.textContent('.bulle')), 'un ancien programme impossible à traduire : un gentil message, et le programme de départ');
      await capture(p, 'ancien-impossible');
      await ctx.close();
    }

    // 6. « Voir en blocs » dans les 10 livres méthode
    {
      console.log('Voir en blocs');
      for (const id of METHODES) {
        const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } });
        const p = await ctx.newPage();
        p.on('pageerror', (e) => erreurs.push(`pageerror: ${e.message}`));
        await p.goto(`${base}/livre.html?l=labyrinthes/${id}`, { waitUntil: 'networkidle' });
        const lien = await p.getAttribute('.vue:not(.cache) a.voir-blocs', 'href').catch(() => null);
        ok(lien && lien.includes(`programme=${id}`), `${id} : bouton « Voir en blocs » (${lien})`);
        if (id === 'backtracker' || id === 'division') {
          await p.click('.vue:not(.cache) a.voir-blocs');
          await p.waitForFunction(() => window.livre && window.livre.app && window.livre.app.atelier && window.livre.app.atelier.espace);
          ok(p.url().includes('atelier-blocs') && (await nbBlocs(p)) > 6, `le bouton ouvre l'atelier à blocs avec le programme (${await nbBlocs(p)} blocs)`);
        }
        await ctx.close();
      }
      const ctx = await b.newContext();
      const p = await ctx.newPage();
      await p.goto(`${base}/livre.html?l=labyrinthes/secret`, { waitUntil: 'networkidle' });
      ok(!(await p.$('a.voir-blocs')), 'secret (pas de programme) : pas de bouton');
      await ctx.close();
    }

    // 7. « pour chaque case … en même temps » : la case à cocher, les pages « Tout d'un seul coup »
    {
      console.log('En même temps');
      // Calculs sans écran : l'arbre binaire en même temps est parfait, en 2 étapes, et pareil que case par case
      {
        const { p, ctx } = await ouvrir(b, URL_ATELIER, erreurs);
        const r = await p.evaluate(async () => {
          const { lireProgramme } = await import('./rayons/labyrinthes/blocs/programmes/index.js');
          const { lancer } = await import('./rayons/labyrinthes/blocs/interprete.js');
          const { analyser } = await import('./rayons/labyrinthes/boite/modele.js');
          const ens = (await lireProgramme('arbre-binaire-ensemble')).blocs; const seq = (await lireProgramme('arbre-binaire')).blocs;
          let essais = 0; let parfaits = 0; let deuxEtapes = 0; let pareils = 0;
          for (const [c, l] of [[6, 6], [3, 3], [7, 4], [2, 6], [8, 8], [12, 8], [1, 5], [5, 1], [10, 10]]) {
            for (let g = 1; g <= 25; g++) {
              const a = lancer(ens, c, l, g * 97 + c); const z = lancer(seq, c, l, g * 97 + c);
              essais++;
              if (a.fin === 'fini' && analyser(a.plateau.lab).parfait) parfaits++;
              if (a.etapes === 2) deuxEtapes++;
              if ([...a.plateau.lab.passages].sort().join() === [...z.plateau.lab.passages].sort().join()) pareils++;
            }
          }
          return { essais, parfaits, deuxEtapes, pareils };
        });
        ok(r.parfaits === r.essais, `arbre binaire en même temps : parfait ${r.parfaits}/${r.essais} (9 tailles × 25 hasards)`);
        ok(r.deuxEtapes === r.essais, `arbre binaire en même temps : 2 étapes seulement (🏁 + la boucle) ${r.deuxEtapes}/${r.essais}`);
        ok(r.pareils === r.essais, `même hasard → exactement le même labyrinthe que case par case (${r.pareils}/${r.essais})`);

        // Pas à pas dans l'atelier : 2 appuis, tous les murs d'un coup, éclair, case cochée dans l'espace
        await p.evaluate(async () => {
          const { lireProgramme } = await import('./rayons/labyrinthes/blocs/programmes/index.js');
          const prog = await lireProgramme('arbre-binaire-ensemble'); window.livre.app.atelier.charger(prog.blocs, { colonnes: 6, lignes: 6 });
        });
        const coche = await p.evaluate(() => window.livre.app.atelier.espace.getAllBlocks(false).find((x) => x.type === 'pour_chaque').getFieldValue('ENSEMBLE'));
        ok(coche === 'TRUE', `la case « en même temps » est cochée dans l'espace (${coche})`);
        await p.click('.ab-pas');
        const m1 = await p.evaluate(() => window.livre.app.atelier.plateau.lab.passages.size);
        // Les sous-étapes « au pas » : tout le monde ensemble, bloc par bloc, sur la photo qui ne bouge pas
        const vue = () => p.evaluate(() => {
          const a = window.livre.app.atelier; const ws = a.espace;
          const allume = ws.getAllBlocks(false).filter((x) => x.getSvgRoot().classList.contains('blocklyHighlighted')).map((x) => x.type + (x.getField('COND') ? `:${x.getFieldValue('COND')}` : '') + (x.getField('MUR') ? `:${x.getFieldValue('MUR')}` : ''));
          const q = (sel) => document.querySelectorAll(`.ab-etabli ${sel}`).length;
          return { sous: a.sousEtape, etapes: a.etapes, murs: a.plateau.lab.passages.size, marques: a.plateau.visitees.size, allume, pions: q('.pion-fantome'), vert: q('.surb-bon'), orange: q('.surb-attention'), fCasse: q('.fantome-casse'), fMarque: q('.fantome-marque'), bouton: !document.querySelector('.ab-tout-bloc').hidden, bulle: document.querySelector('.bulle').textContent, info: document.querySelector('.ab-etabli .etabli-info').textContent };
        });
        await p.click('.ab-pas');
        const s1 = await vue();
        ok(m1 === 0 && s1.sous && s1.sous.k === 1 && s1.etapes === 1 && s1.murs === 0 && s1.pions === 36 && s1.bouton && /photo/.test(s1.bulle) && /sous-étape 1\//.test(s1.info),
          `sous-étape 1 : la photo, 36 pions pâles, le bouton « ⏭ tout le bloc », toujours l'étape 1 compte (${JSON.stringify(s1.sous)}, ${s1.pions} pions)`);
        await p.click('.ab-pas');
        const s2 = await vue();
        ok(s2.allume.join() === 'marquer' && s2.fMarque === 36 && s2.marques === 0, `sous-étape 2 : « marquer » s'allume une fois pour les 36 cases ; 36 marques en fantôme, aucune vraie (${s2.allume}, ${s2.fMarque} fantômes)`);
        await p.click('.ab-pas');
        const s3 = await vue();
        ok(s3.allume.join() === 'si_sinon:bord-nord' && s3.vert === 6 && s3.orange === 30, `sous-étape 3 : au « si … au bord du nord », 6 cases en vert (oui), 30 en orange (sinon) (${s3.allume}, ${s3.vert}/${s3.orange})`);
        await capture(p, 'ensemble-sous-si');
        await p.click('.ab-pas');
        const s4 = await vue();
        ok(s4.allume.join() === 'casser:est' && s4.pions === 6 && s4.fCasse === 5 && s4.murs === 0, `sous-étape 4 : « casser le mur de l'est » pour les 6 cases du oui : 5 murs en pointillés (le coin n'a pas de mur à l'est), aucun vraiment cassé (${s4.fCasse})`);
        await capture(p, 'ensemble-sous-casser');
        // sauter à l'éclair
        await p.click('.ab-tout-bloc');
        const pas = await p.evaluate(() => ({ murs: window.livre.app.atelier.plateau.lab.passages.size, eclair: document.querySelector('.ab-etabli').classList.contains('ab-eclair'), etapes: window.livre.app.atelier.etapes, bulle: document.querySelector('.bulle').textContent, bouton: !document.querySelector('.ab-tout-bloc').hidden, sous: window.livre.app.atelier.sousEtape }));
        ok(m1 === 0 && pas.murs === 35 && pas.etapes === 2 && !pas.bouton && !pas.sous, `« ⏭ tout le bloc » : les 35 murs d'un seul coup, à l'étape 2 (${m1} → ${pas.murs}), le bouton s'en va`);
        ok(pas.eclair && /même photo/.test(pas.bulle), 'un éclair sur le plateau, et la bulle parle de la photo');
        await capture(p, 'ensemble-pas');
        await p.click('.ab-pas');
        ok(await p.evaluate(() => document.querySelector('.atelier-blocs').dataset.verdict) === 'parfait', 'l\'appui suivant : fini, le juge dit parfait');
        // Regarder les sous-étapes ne change rien : l'atelier (qui les passe une à une) et lancer() (qui les saute) font le même labyrinthe
        const memes = await p.evaluate(async () => {
          const { lancer } = await import('./rayons/labyrinthes/blocs/interprete.js');
          const a = window.livre.app.atelier; const json = a.lire(); let n = 0; let sous = 0;
          for (const g of [1, 9, 33, 404]) {
            a.recommencer(false); a.graine = g;
            a.pas(); while (a.etat !== 'fini') { a.pas(); if (a.sousEtape) sous++; }
            const z = lancer(json, 6, 6, g);
            if ([...a.plateau.lab.passages].sort().join() === [...z.plateau.lab.passages].sort().join() && a.etapes === z.etapes) n++;
          }
          a.graine = null;
          return { n, sous };
        });
        ok(memes.n === 4 && memes.sous > 30, `pas à pas avec toutes les sous-étapes (${memes.sous}) = exactement le même labyrinthe que lancer(), mêmes dés, même nombre d'étapes (${memes.n}/4)`);
        // décocher redonne la boucle case par case
        const unParUn = await p.evaluate(() => {
          const a = window.livre.app.atelier; a.espace.getAllBlocks(false).find((x) => x.type === 'pour_chaque').setFieldValue('FALSE', 'ENSEMBLE');
          const j = a.lire(); a.graine = 9; a.jusquAuBout(); const n = a.etapes; a.graine = null;
          return { n, champ: JSON.stringify(j).includes('"ENSEMBLE":"FALSE"') || JSON.stringify(j).includes('"ENSEMBLE":false') };
        });
        ok(unParUn.n > 36 && unParUn.champ, `décochée : de nouveau case par case (${unParUn.n} étapes)`);
        await p.waitForTimeout(300); // Blockly prévient du changement un peu plus tard (plateau remis à zéro)
        // la pile dans une boucle cochée : arrêt gentil, le bloc fautif allumé
        await charger(p, '[X.pourChaqueEnsemble("toutes", [X.marquer(), X.empiler()])]', [4, 4]);
        await p.evaluate(() => { window.livre.app.atelier.vitesse(6); window.livre.app.atelier.lecture(); });
        await p.waitForSelector('.atelier-blocs[data-verdict="arret"]', { timeout: 20000 });
        const arret = await p.evaluate(() => ({ bulle: document.querySelector('.bulle').textContent, allume: window.livre.app.atelier.espace.getAllBlocks(false).find((x) => x.type === 'empiler').getSvgRoot().classList.contains('blocklyHighlighted'), marques: window.livre.app.atelier.plateau.visitees.size }));
        ok(/la pile, chacun la veut à son tour : on ne peut pas tous s'en servir en même temps/.test(arret.bulle), 'la pile dans une boucle cochée : arrêt gentil, avec la raison');
        ok(arret.allume && arret.marques === 0, `le bloc « poser sur la pile » est allumé, et rien n'a été appliqué (${arret.marques} marque)`);
        await capture(p, 'ensemble-pile');
        // les autres blocs impossibles
        const autres = await p.evaluate(async () => {
          const { X, programme } = await import('./rayons/labyrinthes/blocs/ecrire.js');
          const { lancer } = await import('./rayons/labyrinthes/blocs/interprete.js');
          const r = {};
          for (const [k, bloc] of Object.entries({ aller: X.aller('est'), avancer: X.avancer('est'), ajouter: X.ajouter(), sortir: X.sortir(), pourChaque: X.pourChaque('toutes', [X.marquer()]) })) {
            r[k] = lancer(programme([X.pourChaqueEnsemble('toutes', [bloc])]), 4, 4, 1).fin;
          }
          r.permis = lancer(programme([X.pourChaqueEnsemble('toutes', [X.colorier('nouvelle'), X.si('pile', [X.casser('est')])])]), 4, 4, 1).fin;
          return r;
        });
        ok(Object.entries(autres).every(([k, v]) => (k === 'permis' ? v === 'fini' : v === 'arret')), `aller, avancer, la liste, sortir, une boucle dans la boucle : arrêt gentil ; colorier et casser : permis (${JSON.stringify(autres)})`);
        // désaccord : deux cases colorient la même case différemment → la dernière gagne, la bulle le dit
        await charger(p, '[X.pourChaqueEnsemble("toutes", [X.colorier("nouvelle")])]', [3, 3]);
        await p.evaluate(() => { const a = window.livre.app.atelier; a.pas(); a.pas(); });
        ok(!/Désaccord/.test(await p.textContent('.bulle')), 'sans désaccord, la bulle n\'en parle pas');
        const desaccord = await p.evaluate(async () => {
          const { X, programme } = await import('./rayons/labyrinthes/blocs/ecrire.js');
          const { executer, plateauDepart } = await import('./rayons/labyrinthes/blocs/interprete.js');
          // la ligne 1 = une seule famille ; puis, en même temps, chaque case de la ligne 1 repeint sa famille comme la case au sud
          const j = programme([
            X.pourChaque('toutes', [X.siSinon('bord-ouest', [X.colorier('nouvelle')], [X.siSinon('bord-nord', [X.colorier('ouest')], [X.colorier('nouvelle')])])]),
            X.pourChaqueEnsemble('toutes', [X.si('bord-nord', [X.repeindre('sud')])]),
          ]);
          const p = plateauDepart(3, 3); const textes = [];
          for (const e of executer(j, p, { aleatoire: () => 0.5 })) textes.push(e.texte);
          return { derniere: textes[textes.length - 1], ligne1: p.couleurs.slice(0, 3), c2: p.couleurs[5] };
        });
        ok(/Désaccord/.test(desaccord.derniere) && /la dernière case gagne/.test(desaccord.derniere) && desaccord.ligne1.every((x) => x === desaccord.c2),
          `désaccord (A1, B1, C1 repeignent la ligne de trois couleurs différentes) : la dernière en lisant gagne, et la bulle le dit (${desaccord.ligne1.join(',')})`);
        await ctx.close();
      }
      // Un programme gardé avant la case à cocher : chargé tel quel, case décochée, pas de traduction
      {
        const garde = { blocks: { languageVersion: 0, blocks: [{ type: 'quand_lancer', x: 20, y: 20, next: { block: { type: 'pour_chaque', fields: { SORTE: 'toutes' }, inputs: { FAIRE: { block: { type: 'casser', fields: { MUR: 'est' } } } } } } }] } };
        const avant = `localStorage.setItem('exploratheque.progression.v1', JSON.stringify({ 'labyrinthes/atelier-blocs': { donnees: { programme: { v: 2, json: ${JSON.stringify(garde)}, colonnes: 5, lignes: 5 } } } }));`;
        const { p, ctx } = await ouvrir(b, URL_ATELIER, erreurs, { avant });
        const r = await p.evaluate(() => ({ coche: window.livre.app.atelier.espace.getAllBlocks(false).find((x) => x.type === 'pour_chaque').getFieldValue('ENSEMBLE'), bulle: document.querySelector('.bulle').textContent }));
        ok(r.coche === 'FALSE' && !/traduit|changé/.test(r.bulle), `un programme gardé avant la case à cocher se charge tel quel, décoché (${r.coche})`);
        await ctx.close();
      }
      // Les pages du livre et leurs « Montre-moi », à trois tailles
      for (const taille of [[1280, 800], [1024, 768], [800, 1200]]) {
        const { p, ctx } = await ouvrir(b, URL_ATELIER, erreurs, { taille });
        const nom = taille.join('x');
        const page = (titre) => p.evaluate((t) => window.livre.allerA(window.livre.pages.findIndex((x) => x.titre.startsWith(t))), titre);
        const verdict = async () => { await p.waitForSelector('.atelier-blocs[data-etat="fini"]', { timeout: 30000 }); return p.evaluate(() => ({ v: document.querySelector('.atelier-blocs').dataset.verdict, etapes: window.livre.app.atelier.etapes, bulle: document.querySelector('.bulle').textContent, a: window.livre.app.atelier.verdict && window.livre.app.atelier.verdict.analyse })); };
        await page('Tout d\'un seul coup');
        ok(!(await p.isVisible('.texte button[data-action="arbreEnsemble"]')), `${nom} « tout d'un coup » : le Montre-moi attend l'hypothèse`);
        await parier(p, 'arbre-ensemble', 'boucle');
        let v = await verdict();
        ok(v.v === 'parfait' && v.etapes === 2, `${nom} « Montre-moi l'arbre binaire, tout d'un coup » : parfait en ${v.etapes} étapes`);
        await capture(p, `ensemble-arbre-${nom}`);
        await p.click('.texte button[data-action="arbreUnParUn"]');
        await p.evaluate(() => window.livre.app.atelier.vitesse(6));
        v = await verdict();
        ok(v.v === 'parfait' && v.etapes > 36, `${nom} « Compare : case par case » : parfait en ${v.etapes} étapes`);
        await page('Quand on ne peut pas');
        await p.click('.texte button[data-action="grandirUnParUn"]');
        await p.evaluate(() => window.livre.app.atelier.vitesse(6));
        v = await verdict();
        ok(v.v === 'parfait', `${nom} grandir depuis A1, case par case : parfait`);
        await parier(p, 'grandir-ensemble', 'coupe');
        v = await verdict();
        ok(v.v === 'imparfait' && v.a && !v.a.relie && v.a.nonAtteintes.length === 22, `${nom} grandir depuis A1, en même temps : seules B1 et A2 s'accrochent, ${v.a && v.a.nonAtteintes.length} cases pas atteintes (violet)`);
        await capture(p, `ensemble-grandir-${nom}`);
        await p.click('.texte button[data-action="serpentinEnsemble"]');
        await p.waitForSelector('.atelier-blocs[data-verdict="arret"]', { timeout: 20000 });
        ok(/la liste, chacune la veut à son tour/.test(await p.textContent('.bulle')), `${nom} le serpentin en même temps : arrêt gentil (la liste)`);
        await capture(p, `ensemble-serpentin-${nom}`);
        await ctx.close();
      }
    }

    // 8. « Aller plus vite » : le filtre des tirages, les nouveaux choix, le compteur, les trois familles, la différence mesurée
    {
      console.log('Aller plus vite : filtre, compteur, familles naïf / filtré / exact');
      const { p, ctx } = await ouvrir(b, URL_ATELIER, erreurs);
      const r = await p.evaluate(async () => {
        const { X, programme } = await import('./rayons/labyrinthes/blocs/ecrire.js');
        const { executer, plateauDepart, lancer } = await import('./rayons/labyrinthes/blocs/interprete.js');
        const { hasardGraine } = await import('./commun/outils.js');
        const { estAJour } = await import('./rayons/labyrinthes/blocs/migrer.js');
        const res = {};
        // une grille 3 × 3 toute de la couleur 0, sauf C3 (couleur 1) : seules C2, B3 et C3 ont un voisin d'une autre couleur
        const prep = (courante = 0) => { const q = plateauDepart(3, 3); q.couleurs = [0, 0, 0, 0, 0, 0, 0, 0, 1]; q.courante = courante; return q; };
        // (graines mélangées : avec 1, 2, 3…, le premier tirage de hasardGraine est toujours tout petit)
        const faire = (instr, q, g) => { const textes = []; for (const e of executer(programme(instr), q, { aleatoire: hasardGraine(Math.imul(g, 2654435761) >>> 0) })) textes.push(e.texte); return textes; };
        let vues = new Set(); let texte = '';
        for (let g = 1; g <= 30; g++) { const q = prep(); const t = faire([X.aller('hasard', 'voisin-autre-couleur')], q, g); vues.add(q.courante); texte = t[1]; }
        res.filtreCase = [...vues].sort((x, y) => x - y).join();
        res.texteFiltre = texte;
        vues = new Set();
        for (let g = 1; g <= 20; g++) { const q = prep(5); faire([X.aller('voisin', 'autre-couleur')], q, g); vues.add(q.courante); }
        res.filtreVoisin = [...vues].join();
        vues = new Set();
        for (let g = 1; g <= 20; g++) { const q = prep(5); faire([X.casser('voisin-autre-couleur')], q, g); vues.add([...q.lab.passages].join()); }
        res.casserAutre = [...vues].join(' / ');
        // sans filtre (ancien programme) : n'importe quelle case
        vues = new Set();
        for (let g = 1; g <= 60; g++) { const q = prep(); faire([X.aller('hasard')], q, g); vues.add(q.courante); }
        res.sansFiltre = vues.size;
        // un mur au hasard entre deux familles différentes : colonne A = couleur 0, le reste couleur 1
        vues = new Map(); let unies = 0;
        for (let g = 1; g <= 90; g++) {
          const q = plateauDepart(3, 3); q.couleurs = [0, 1, 1, 0, 1, 1, 0, 1, 1];
          faire([X.casserFamilles()], q, g);
          const k = [...q.lab.passages].join(); vues.set(k, (vues.get(k) || 0) + 1);
          if (new Set(q.couleurs).size === 1 && q.couleurs[0] === 0) unies++;
        }
        res.exact = Object.fromEntries(vues); res.unies = unies;
        // un vieux programme sans le deuxième menu est « à jour » (pas de traduction)
        res.ancien = estAJour({ blocks: { blocks: [{ type: 'quand_lancer', next: { block: { type: 'aller', fields: { LIEU: 'hasard' } } } }] } });
        // le compteur : exact = 1 tirage par mur, filtré = 2, naïf = beaucoup de tirages perdus
        const { lireProgramme } = await import('./rayons/labyrinthes/blocs/programmes/index.js');
        res.compteurs = {};
        for (const id of ['kruskal', 'kruskal-filtre', 'kruskal-exact']) {
          const json = (await lireProgramme(id)).blocs; const t = [];
          for (const g of [1, 2, 3]) { const z = lancer(json, 6, 6, g); t.push([z.compteur.tirages, z.compteur.utiles]); }
          res.compteurs[id] = t;
        }
        // parfaits, beaucoup de hasards et de tailles
        res.parfaits = {};
        const { analyser } = await import('./rayons/labyrinthes/boite/modele.js');
        for (const id of ['kruskal', 'kruskal-filtre', 'kruskal-exact']) {
          const json = (await lireProgramme(id)).blocs; let n = 0; let total = 0;
          for (const [c, l] of [[6, 6], [3, 3], [7, 4], [2, 6], [8, 8], [12, 8], [1, 5], [5, 1], [10, 10]]) {
            for (let g = 1; g <= 20; g++) { const z = lancer(json, c, l, g * 131 + c); total++; if (z.fin === 'fini' && analyser(z.plateau.lab).parfait) n++; }
          }
          res.parfaits[id] = `${n}/${total}`;
        }
        // le deuxième menu se cache quand le lieu n'est pas tiré au hasard
        const ws = window.livre.app.atelier.espace;
        const bl = window.Blockly.serialization.blocks.append({ type: 'aller', fields: { LIEU: 'depart' } }, ws);
        const visible = () => bl.getField('FILTRE').getParentInput().isVisible();
        res.cache = [visible()];
        bl.setFieldValue('hasard', 'LIEU'); res.cache.push(visible(), bl.getFieldValue('FILTRE'));
        bl.setFieldValue('est', 'LIEU'); res.cache.push(visible());
        bl.dispose();
        return res;
      });
      ok(r.filtreCase === '5,7,8' && /une case au hasard qui a un voisin d'une autre couleur : tiré au hasard parmi 3/.test(r.texteFiltre), `« aller en une case au hasard ↳ qui a un voisin d'une autre couleur » : seulement C2, B3, C3 (${r.filtreCase}) ; la bulle le dit`);
      ok(r.filtreVoisin === '8', `« aller en un voisin ↳ d'une autre couleur que la case courante » depuis C2 : toujours C3 (${r.filtreVoisin})`);
      ok(r.casserAutre === '5-8', `« casser le mur vers un voisin d'une autre couleur 🎲 » depuis C2 : toujours C2|C3 (${r.casserAutre})`);
      ok(r.sansFiltre === 9 && r.ancien, `sans filtre (ou programme gardé avant le filtre) : toutes les cases (${r.sansFiltre}), et pas de traduction`);
      ok(Object.keys(r.exact).sort().join() === '0-1,3-4,6-7' && Object.values(r.exact).every((n) => n >= 20) && r.unies === 90,
        `« casser un mur au hasard entre deux familles différentes » : chacun des 3 murs possibles sort (${JSON.stringify(r.exact)}), et les familles fusionnent (${r.unies}/90)`);
      ok(r.cache.join() === 'false,true,tout,false', `le deuxième menu ↳ est caché pour « la case de départ » ou « la case à l'est », montré pour « une case au hasard 🎲 » (${r.cache.join()})`);
      const c = r.compteurs;
      ok(c['kruskal-exact'].every(([t, u]) => t === 35 && u === 35), `compteur, Kruskal exact 6 × 6 : 35 tirages, 35 utiles (${JSON.stringify(c['kruskal-exact'])})`);
      ok(c['kruskal-filtre'].every(([t, u]) => t === 70 && u === 70), `compteur, filtré : 70 tirages (case + voisin), tous utiles (${JSON.stringify(c['kruskal-filtre'])})`);
      ok(c.kruskal.every(([t, u]) => u === 70 && t > 100), `compteur, naïf : 70 utiles, mais beaucoup plus de tirages (${JSON.stringify(c.kruskal)})`);
      for (const [id, v] of Object.entries(r.parfaits)) { const [n, t] = v.split('/'); ok(n === t, `${id} : parfait ${v} (9 tailles × 20 hasards)`); }

      // La différence mesurée (200 labyrinthes 8 × 8 par version, hasards fixés) : le filtre change les chances
      const st = await p.evaluate(async () => {
        const { comparerFamilles, ecart, texteComparaison } = await import('./rayons/labyrinthes/blocs/comparer.js');
        const r = await comparerFamilles({ fois: 200, colonnes: 8, lignes: 8, graine: (k) => (k + 1) * 1009 + 7 });
        const ex = r['kruskal-exact']; const fi = r['kruskal-filtre']; const na = r.kruskal;
        return { r, zBordFiltre: ecart(fi.bord, ex.bord), zBordNaif: ecart(na.bord, ex.bord), zCulsFiltre: ecart(fi.culs, ex.culs), zCulsNaif: ecart(na.culs, ex.culs), texte: texteComparaison(r, 8, 8, 200) };
      });
      const m = (id, k) => st.r[id][k].moyenne.toFixed(2);
      console.log(`    (8 × 8, 200 fois : passages au bord naïf ${m('kruskal', 'bord')}, filtré ${m('kruskal-filtre', 'bord')}, exact ${m('kruskal-exact', 'bord')} ; culs-de-sac naïf ${m('kruskal', 'culs')}, filtré ${m('kruskal-filtre', 'culs')}, exact ${m('kruskal-exact', 'culs')} ; écarts bord ${st.zBordFiltre.toFixed(1)} / ${st.zBordNaif.toFixed(1)}, culs ${st.zCulsFiltre.toFixed(1)} / ${st.zCulsNaif.toFixed(1)})`);
      ok(['kruskal', 'kruskal-filtre', 'kruskal-exact'].every((id) => st.r[id].parfaits === 200), 'les 600 labyrinthes sont parfaits');
      ok(st.zBordFiltre > 4, `filtré : nettement plus de passages le long du bord que Kruskal exact (écart ${st.zBordFiltre.toFixed(1)} erreurs)`);
      ok(st.zBordNaif > 4, `naïf aussi (une case du bord a moins de voisins) (écart ${st.zBordNaif.toFixed(1)} erreurs)`);
      ok(st.zCulsFiltre > 3, `filtré : plus de culs-de-sac que Kruskal exact (écart ${st.zCulsFiltre.toFixed(1)} erreurs)`);
      ok(!/passages le long du bord, la différence \([^)]*\) est <b>trop petite/.test(st.texte) && /bien trop grand pour être un coup du hasard/.test(st.texte), 'le texte de « Lancer 200 fois » dit ce que les calculs montrent');
      await ctx.close();

      // Les pages, à trois tailles
      for (const taille of [[1280, 800], [1024, 768], [800, 1200]]) {
        const nom = taille.join('x');
        const { p, ctx } = await ouvrir(b, URL_ATELIER, erreurs, { taille });
        const page = (titre) => p.evaluate((t) => window.livre.allerA(window.livre.pages.findIndex((x) => x.titre.startsWith(t))), titre);
        const ordre = await p.evaluate(() => window.livre.pages.map((x) => x.titre));
        ok(ordre.indexOf('Plus vite… mais pas pareil') < ordre.findIndex((t) => t.startsWith('Défi 1')) && ordre.indexOf('Les familles, en différence') > 0, `${nom} : les pages « Aller plus vite » sont avant les défis`);
        await page('Les familles, en différence');
        for (const [action, attendu] of [['familleNaif', 'naif'], ['familleFiltre', 'filtre'], ['familleExact', 'exact']]) {
          await p.click(`.texte button[data-action="${action}"]`);
          await p.waitForTimeout(400);
          if (action === 'familleNaif') await capture(p, `vite-naif-pendant-${nom}`);
          await p.evaluate(() => window.livre.app.atelier.vitesse(6));
          await p.waitForSelector('.atelier-blocs[data-etat="fini"]', { timeout: 30000 });
          const v = await p.evaluate(() => ({ v: document.querySelector('.atelier-blocs').dataset.verdict, c: window.livre.app.atelier.compteur, info: document.querySelector('.ab-etabli .etabli-info').textContent }));
          const bon = attendu === 'naif' ? v.c.tirages > v.c.utiles : attendu === 'filtre' ? v.c.tirages === v.c.utiles && v.c.utiles === 70 : v.c.tirages === 35 && v.c.utiles === 35;
          ok(v.v === 'parfait' && bon && v.info.includes(`tirages : ${v.c.tirages} — utiles : ${v.c.utiles}`), `${nom} Montre-moi ${attendu} : parfait, compteur affiché « ${v.info.replace(/.*🎲/, '🎲')} »`);
          await capture(p, `vite-${attendu}-${nom}`);
        }
        await page('Plus vite');
        ok(!(await p.isVisible('.texte button[data-action="lancer200"]')), `${nom} « Lancer 200 fois » attend l'hypothèse`);
        parier(p, 'bord-filtre', 'autant');
        await p.waitForSelector('.bulle .ab-comparaison', { timeout: 60000 });
        const t = await p.evaluate(() => ({ lignes: document.querySelectorAll('.bulle .ab-comparaison tbody tr').length, txt: document.querySelector('.bulle').textContent }));
        ok(t.lignes === 3 && /Parfaits : 600 sur 600/.test(t.txt), `${nom} « Lancer 200 fois » : le tableau des trois versions (${t.lignes} lignes)`);
        await capture(p, `vite-200-${nom}`);
        await ctx.close();
      }
      // Le livre des familles : « Aller plus vite ? »
      for (const taille of [[1280, 800], [1024, 768], [800, 1200]]) {
        const nom = taille.join('x');
        const ctx = await b.newContext({ viewport: { width: taille[0], height: taille[1] } });
        const p = await ctx.newPage();
        p.on('pageerror', (e) => erreurs.push(`pageerror: ${e.message}`));
        p.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') erreurs.push(`${m.type()}: ${m.text()}`); });
        await p.goto(`${base}/livre.html?l=labyrinthes/kruskal`, { waitUntil: 'networkidle' });
        await p.waitForFunction(() => window.livre && window.livre.app);
        await p.evaluate(() => window.livre.allerA(window.livre.pages.findIndex((x) => x.titre === 'Aller plus vite ?')));
        ok(!(await p.isVisible('.texte button[data-action="naif"]')), `${nom} livre des familles : les Montre-moi attendent l'estimation des tirages`);
        await parier(p, 'naif', 100);
        for (const action of ['naif', 'filtre', 'exact']) {
          await p.click(`.texte button[data-action="${action}"]`);
          await p.waitForFunction(() => /tirages/.test(document.querySelector('.bulle') ? document.querySelector('.bulle').textContent : ''), null, { timeout: 30000 });
          const info = await p.textContent('.vue:not(.cache) .etabli-info');
          ok(/1 famille · 🎲 tirages : \d+ — utiles : \d+/.test(info), `${nom} livre des familles, « ${action} » : une famille à la fin, et le compteur (${info})`);
          await capture(p, `kruskal-vite-${action}-${nom}`);
          await p.evaluate(() => window.livre.taire());
        }
        await p.click('.texte button[data-action="compter"]');
        await p.waitForSelector('.bulle .ab-comparaison', { timeout: 60000 });
        ok(true, `${nom} livre des familles : « Lancer 200 fois » donne le tableau`);
        await capture(p, `kruskal-vite-200-${nom}`);
        await ctx.close();
      }
    }

    // 9. Le mode « 🐭 Sortir » : la souris, ses programmes tout prêts, le brouillard, le juge, les défis
    {
      console.log('Mode Sortir : la souris');
      const { p, ctx } = await ouvrir(b, `${URL_ATELIER}&mode=sortir`, erreurs);
      await p.waitForFunction(() => window.livre.app.souris && window.livre.app.souris.espace);
      const etat = () => p.evaluate(() => ({
        mode: document.querySelector('.ab-deux-modes').dataset.mode,
        fabVisible: !document.querySelector('.atelier-blocs:not(.atelier-souris)').classList.contains('cache'),
        sourisVisible: !document.querySelector('.atelier-souris').classList.contains('cache'),
        page: window.livre.pages[window.livre.page].chapitre,
      }));
      let e = await etat();
      ok(e.mode === 'sortir' && e.sourisVisible && !e.fabVisible && e.page === 'La souris', `&mode=sortir ouvre la souris, sur le chapitre « La souris » (${JSON.stringify(e)})`);
      const types = await p.evaluate(() => [...new Set(window.livre.app.souris.espace.getFlyout().getWorkspace().getTopBlocks(false).map((x) => x.type))]);
      ok(types.every((t) => t.startsWith('s_') || ['quand_lancer', 'repeter', 'sortir', 'arreter'].includes(t)) && types.includes('s_avancer') && types.includes('s_craie') && types.includes('s_compteur'), `la réserve ne montre que les blocs de la souris (${types.join(', ')})`);
      const trous = await p.evaluate(() => window.livre.app.souris.espace.getFlyout().getWorkspace().getAllBlocks(false).flatMap((x) => x.inputList.filter((i) => i.type === 1)).length);
      ok(trous === 0, 'blocs de la souris : aucun petit trou rond');
      await capture(p, 'souris-depart');
      // le bouton de mode
      await p.click('.ab-mode[data-mode="fabriquer"]');
      e = await etat();
      ok(e.mode === 'fabriquer' && e.fabVisible && !e.sourisVisible, 'le bouton « 🔨 Fabriquer » revient à l\'atelier d\'avant');
      await p.click('.ab-mode[data-mode="sortir"]');
      e = await etat();
      ok(e.mode === 'sortir' && e.sourisVisible && !e.fabVisible, 'le bouton « 🐭 Sortir » ramène la souris');

      // les programmes tout prêts, sans écran, sur beaucoup de labyrinthes
      const r = await p.evaluate(async () => {
        const { SOURIS, programmeSouris } = await import('./rayons/labyrinthes/blocs/programmes/souris.js');
        const { sceneSouris, lancerSouris, sceneIle } = await import('./rayons/labyrinthes/blocs/interprete-souris.js');
        const { FABRIQUES } = await import('./rayons/labyrinthes/chemins/labyrinthes.js');
        const L = await import('./rayons/labyrinthes/livres/atelier-blocs.js');
        const res = {};
        for (const s of SOURIS) {
          const json = programmeSouris(s.id); const x = { parfaits: 0, sortisP: 0, tresses: 0, sortisT: 0, rondsT: 0 };
          for (const F of FABRIQUES) for (const t of [4, 7, 10]) for (let g = 1; g <= 4; g++) for (const depart of ['coin', 'milieu']) {
            x.parfaits++; if (lancerSouris(json, sceneSouris({ fabrique: F.id, colonnes: t, lignes: t, graine: g, depart })).fin === 'sortie') x.sortisP++;
          }
          for (const reg of L.ESSAIS_TRESSES) {
            const f = lancerSouris(json, sceneSouris({ ...reg, colonnes: reg.taille, lignes: reg.taille })).fin;
            x.tresses++; if (f === 'sortie') x.sortisT++; if (f === 'rond') x.rondsT++;
          }
          const ile = sceneIle(7, programmeSouris('main-droite'));
          x.ile = lancerSouris(json, sceneSouris({ ...ile, colonnes: 7, lignes: 7 })).fin;
          x.premier = lancerSouris(json, sceneSouris({ sorte: 'parfait', fabrique: 'backtracker', colonnes: 7, lignes: 7, graine: 1, depart: 'coin' })).fin;
          res[s.id] = x;
        }
        return res;
      });
      for (const id of ['main-droite', 'main-gauche', 'main-courte', 'pledge', 'tremaux']) {
        ok(r[id].sortisP === r[id].parfaits, `${id} sort de tous les labyrinthes parfaits essayés (${r[id].sortisP}/${r[id].parfaits})`);
      }
      for (const id of ['main-droite', 'main-gauche', 'main-courte']) ok(r[id].rondsT > 0 && r[id].ile !== 'sortie', `${id} tourne en rond dans des labyrinthes tressés (${r[id].rondsT}/${r[id].tresses}, île : ${r[id].ile})`);
      ok(r['main-droite'].ile === 'rond', 'la main droite tourne en rond autour de l\'île du livre');
      for (const id of ['pledge', 'tremaux']) ok(r[id].sortisT === r[id].tresses && r[id].ile === 'sortie', `${id} sort de tous les labyrinthes tressés du défi (${r[id].sortisT}/${r[id].tresses}) et de l'île`);
      ok(r['tout-droit'].premier === 'rond', 'la souris « tout droit » tourne en rond sur le labyrinthe du Montre-moi');
      ok(r['a-etoile'].sortisP === r['a-etoile'].parfaits && r['a-etoile'].sortisT === r['a-etoile'].tresses && r['a-etoile'].ile === 'sortie', `A* (vue d'en haut) sort de tous les labyrinthes (${r['a-etoile'].sortisP}/${r['a-etoile'].parfaits} parfaits, ${r['a-etoile'].sortisT}/${r['a-etoile'].tresses} tressés)`);
      // A* : toujours le plus court chemin (comparé à une onde en largeur, écrite ici à part), et la carte est obligatoire
      const court = await p.evaluate(async () => {
        const { programmeSouris, XS } = await import('./rayons/labyrinthes/blocs/programmes/souris.js');
        const { programme } = await import('./rayons/labyrinthes/blocs/ecrire.js');
        const { sceneSouris, lancerSouris } = await import('./rayons/labyrinthes/blocs/interprete-souris.js');
        const { FABRIQUES } = await import('./rayons/labyrinthes/chemins/labyrinthes.js');
        const largeur = (lab, a, b) => { const d = new Map([[a, 0]]); const f = [a]; while (f.length) { const c = f.shift(); for (const v of lab.relieesA(c)) if (!d.has(v)) { d.set(v, d.get(c) + 1); f.push(v); } } return d.get(b); };
        const json = programmeSouris('a-etoile'); let n = 0; const rates = [];
        const scenes = [];
        for (const F of FABRIQUES) for (const t of [5, 8]) for (let g = 1; g <= 3; g++) scenes.push({ fabrique: F.id, colonnes: t, lignes: t, graine: g, depart: g % 2 ? 'coin' : 'milieu' });
        for (const t of [6, 7, 9]) for (let g = 1; g <= 6; g++) scenes.push({ sorte: 'tresse', colonnes: t, lignes: t, graine: g, depart: 'milieu' });
        for (const reg of scenes) {
          const S = sceneSouris(reg); const r = lancerSouris(json, S); n++;
          if (r.fin !== 'sortie' || r.pas !== largeur(S.lab, S.depart, S.sortie)) rates.push(`${JSON.stringify(reg)} → ${r.fin} ${r.pas}`);
        }
        const sansCarte = lancerSouris(programme([XS.tantQue(['moi', 'pas-fromage'], [XS.versSortie()])]), sceneSouris({ colonnes: 7, lignes: 7 })).fin;
        return { n, rates, sansCarte };
      });
      ok(court.n > 50 && !court.rates.length, `A* sort toujours par le plus court chemin (${court.n} labyrinthes${court.rates.length ? ` ; ratés : ${court.rates.slice(0, 3).join(' ; ')}` : ''})`);
      ok(court.sansCarte === 'sans-carte', `« un pas sur le plus court chemin » sans regarder la carte : le juge le dit (${court.sansCarte})`);

      // le brouillard et « 👁 Tout voir »
      const voiles = () => p.evaluate(() => document.querySelectorAll('.atelier-souris .lab-svg .voile').length);
      await p.evaluate(async () => { const { programmeSouris } = await import('./rayons/labyrinthes/blocs/programmes/souris.js'); window.livre.app.souris.charger(programmeSouris('main-droite'), { sorte: 'parfait', fabrique: 'backtracker', taille: 7, depart: 'coin', graine: 1 }); });
      ok(await voiles() === 48, `au départ, tout est sous le brouillard sauf la case de la souris (${await voiles()} cases cachées sur 49)`);
      ok(await p.evaluate(() => !!document.querySelector('.atelier-souris .as-souris[data-regard="est"]')), 'la souris est dessinée, elle regarde vers l\'est');
      await p.click('.as-voir');
      ok(await voiles() === 0, '« 👁 Tout voir » enlève le brouillard');
      await p.click('.as-voir');
      for (let k = 0; k < 40; k++) await p.click('.atelier-souris .ab-pas');
      const v2 = await voiles();
      const pas = await p.evaluate(() => window.livre.app.souris.souris.pas);
      ok(v2 < 48 && v2 === 49 - (await p.evaluate(() => window.livre.app.souris.souris.vues.size)) && pas > 0, `après 40 pas à pas, le brouillard a reculé (${v2} cases cachées, ${pas} pas)`);
      const cpt = await p.textContent('.as-compteurs');
      ok(/Cases visitées/.test(cpt) && /Pas/.test(cpt) && /Virages/.test(cpt), 'les compteurs : cases visitées, pas, virages');
      const v = await p.evaluate(() => window.livre.app.souris.jusquAuBout());
      ok(v && v.fin === 'sortie' && /souris est sortie/.test(await p.textContent('.bulle')), `le juge : « la souris est sortie » (${v && v.pas} pas)`);
      await capture(p, 'souris-sortie');

      // Montre-moi : l'île (tourne en rond), Pledge et Trémaux (sortent)
      const page = (t) => p.evaluate((t) => window.livre.allerA(window.livre.pages.findIndex((x) => x.titre.startsWith(t))), t);
      await p.evaluate(() => window.livre.app.souris.vitesse(6));
      await page('Le piège de l');
      await parier(p, 'ile', 'sortie');
      await p.evaluate(() => window.livre.app.souris.vitesse(6));
      await p.waitForSelector('.atelier-souris[data-verdict="rond"]', { timeout: 30000 });
      ok(/tourne en rond/.test(await p.textContent('.bulle')) && /île/.test(await p.textContent('.bulle')), 'Montre-moi l\'île : « la souris tourne en rond », avec l\'explication de l\'île');
      await capture(p, 'souris-ile');
      await page('Pledge');
      await parier(p, 'pledge', 'rond');
      await p.evaluate(() => window.livre.app.souris.vitesse(6));
      await p.waitForSelector('.atelier-souris[data-verdict="sortie"]', { timeout: 30000 });
      ok(true, 'Montre-moi Pledge : la souris sort de l\'île');
      await page('Trémaux');
      await p.click('.texte button[data-action="sourisTremaux"]');
      await p.evaluate(() => window.livre.app.souris.vitesse(6));
      await p.waitForSelector('.atelier-souris[data-verdict="sortie"]', { timeout: 30000 });
      ok(await p.evaluate(() => document.querySelectorAll('.atelier-souris .lab-svg .craie').length) > 3, 'Montre-moi Trémaux : sortie, avec des traits de craie dessinés');
      await capture(p, 'souris-tremaux');

      // les défis
      const reussites = () => p.evaluate(() => window.livre.reussites());
      const mettre = (id) => p.evaluate(async (id) => { const { programmeSouris } = await import('./rayons/labyrinthes/blocs/programmes/souris.js'); window.livre.app.souris.charger(programmeSouris(id)); }, id);
      await page('Défi souris 1');
      await mettre('main-droite');
      await defi(p, 'souris-court', 8);
      ok(/7 blocs/.test(await p.textContent('.bulle')) && !(await reussites())['defi-souris-court'], 'défi souris 1 : la main droite en 7 blocs est refusée');
      await mettre('tout-droit');
      await defi(p, 'souris-court', 8);
      ok(/Pas encore/.test(await p.textContent('.bulle')) && !(await reussites())['defi-souris-court'], 'défi souris 1 : « tout droit » (3 blocs) est refusé : elle tourne en rond');
      await capture(p, 'souris-defi1-rate');
      await mettre('main-courte');
      await defi(p, 'souris-court', 8);
      ok((await reussites())['defi-souris-court'] === true, 'défi souris 1 : la main droite en 5 blocs réussit');
      await page('Défi souris 2');
      await p.click('.texte button[data-action="chargerMainDroite"]');
      await defi(p, 'souris-tresse', 8);
      ok(/tourne en rond/.test(await p.textContent('.bulle')) && !(await reussites())['defi-souris-tresse'], 'défi souris 2 : la main droite est refusée (elle tourne en rond)');
      await capture(p, 'souris-defi2-rate');
      await mettre('pledge');
      await defi(p, 'souris-tresse', 8);
      ok((await reussites())['defi-souris-tresse'] === true, 'défi souris 2 : Pledge réussit');
      await mettre('tremaux');
      await defi(p, 'souris-tresse', 8);
      ok(/Bravo/.test(await p.textContent('.bulle')), 'défi souris 2 : Trémaux réussit aussi');
      await mettre('a-etoile');
      await defi(p, 'souris-tresse', 8);
      ok(/pas la carte/.test(await p.textContent('.bulle')), 'défi souris 2 : la vue d\'en haut est refusée (la souris n\'a pas la carte)');

      // la vue d'en haut : Montre-moi A* (le chemin dessiné en flèches, plus de brouillard), puis le défi 3
      await page('La vue d');
      await p.evaluate(() => window.livre.garder('vitesse', 1)); // le Montre-moi prend alors sa vitesse à lui (moyenne)
      await p.click('.texte button[data-action="sourisEtoile"]');
      // on met en pause au milieu du chemin (dès que la carte est regardée et qu'il reste des pas)
      await p.waitForFunction(() => { const s = window.livre.app.souris; if (s.souris.chemin && s.souris.pas >= 1 && s.souris.c !== s.scene.sortie && s.etat === 'lecture') { s.pause(); return true; } return false; }, null, { timeout: 30000, polling: 'raf' });
      const vue = await p.evaluate(() => ({
        fleches: document.querySelectorAll('.atelier-souris .lab-svg .fleche').length,
        voiles: document.querySelectorAll('.atelier-souris .lab-svg .voile').length,
        chemin: document.querySelector('.atelier-souris .as-chemin')?.textContent || '',
      }));
      ok(vue.fleches > 0 && vue.voiles === 0 && /pas/.test(vue.chemin), `Montre-moi A* : le plus court chemin en flèches, sans brouillard (${JSON.stringify(vue)})`);
      await capture(p, 'souris-a-etoile');
      await p.evaluate(() => { window.livre.app.souris.vitesse(6); window.livre.app.souris.lecture(); });
      await p.waitForSelector('.atelier-souris[data-verdict="sortie"]', { timeout: 30000 });
      ok(true, 'Montre-moi A* : la souris sort');
      await parier(p, 'pas-pledge', 20);
      ok(/Pledge/.test(await p.textContent('.bulle')) && /A\*/.test(await p.textContent('.bulle')), 'Compare les pas : Pledge, Trémaux et A*');
      await page('Défi souris 3');
      await mettre('tremaux');
      await defi(p, 'souris-plus-court', 12);
      ok(/de trop/.test(await p.textContent('.bulle')) && !(await reussites())['defi-souris-plus-court'], 'défi souris 3 : Trémaux est refusé (des pas de trop)');
      await mettre('a-etoile');
      await defi(p, 'souris-plus-court', 12);
      ok((await reussites())['defi-souris-plus-court'] === true, 'défi souris 3 : A* réussit');
      await ctx.close();
    }

    // 10. Le lien « 🐭 Écrire ma méthode en blocs » des livres « Sortir du labyrinthe »
    {
      console.log('Lien depuis la planche Sortir');
      const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } });
      const p = await ctx.newPage();
      p.on('pageerror', (e) => erreurs.push(`pageerror: ${e.message}`));
      await p.goto(`${base}/livre.html?l=labyrinthes/main-sur-le-mur`, { waitUntil: 'networkidle' });
      const href = await p.getAttribute('.ch-blocs', 'href');
      ok(/atelier-blocs&mode=sortir&souris=main-droite/.test(href || ''), `main sur le mur : le bouton « 🐭 Écrire ma méthode en blocs » (${href})`);
      await p.click('.ch-blocs');
      await p.waitForFunction(() => window.livre && window.livre.app && window.livre.app.souris && window.livre.app.souris.espace);
      const n = await p.evaluate(() => window.livre.app.souris.espace.getAllBlocks(false).length);
      ok(n >= 7 && /main droite/.test(await p.textContent('.bulle')), `il ouvre l'atelier en mode Sortir avec la main droite (${n} blocs)`);
      await ctx.close();
    }
  } finally { await b.close(); }
  ok(!erreurs.length, `aucune erreur console${erreurs.length ? ` : ${erreurs.join(' | ')}` : ''}`);
  console.log(echecs ? `${echecs} échec(s)` : 'tout est bon');
  process.exit(echecs ? 1 : 0);
})();
