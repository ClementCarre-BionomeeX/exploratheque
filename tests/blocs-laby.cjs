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
      ok(r.length === 20 && r.map((x) => x.id).filter((x, i, t) => t.indexOf(x) === i).join() === METHODES.join(), `les 10 programmes sont là (${r.length / 2})`);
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
      await p.click('.texte button[data-action="verifierOuest"]');
      ok(/ouest/.test(await bulle()) && !(await reussites())['defi-ouest'], 'défi ouest : le fil d\'Ariane est refusé (pas vers l\'ouest)');
      await capture(p, 'defi-ouest-rate');
      await officiel('arbre-binaire');
      await p.click('.texte button[data-action="verifierOuest"]');
      ok((await reussites())['defi-ouest'] === true, 'défi ouest : l\'arbre binaire réussit');

      // Défi 2 : 5 blocs au plus (chaque ligne et chaque bloc en C compte pour un)
      await page('Défi 2');
      await officiel('backtracker');
      await p.click('.texte button[data-action="verifierCinq"]');
      ok(/9 blocs/.test(await bulle()) && !(await reussites())['defi-cinq'], 'défi 5 blocs : le fil d\'Ariane (9 blocs) est refusé');
      await charger(p, '[X.aller("hasard"), X.repeter(3, [X.avancer("est")])]');
      await p.click('.texte button[data-action="verifierCinq"]');
      ok(/Pas encore/.test(await bulle()) && !(await reussites())['defi-cinq'], 'défi 5 blocs : un labyrinthe pas parfait est refusé');
      await charger(p, '[X.marquer(), X.tantQue("reste-non-visitees", [X.aller("visitee"), X.avancer("voisin-non-visite")])]');
      await p.click('.texte button[data-action="verifierCinq"]');
      ok((await reussites())['defi-cinq'] === true && /4 blocs/.test(await bulle()), 'défi 5 blocs : 4 blocs, labyrinthe parfait → réussi');

      // Défi 3 : réparer les boucles
      await page('Défi 3');
      await p.click('.texte button[data-action="chargerBoucles"]');
      await p.evaluate(() => window.livre.app.atelier.pause());
      await p.click('.texte button[data-action="verifierBoucles"]');
      ok(/boucle/.test(await bulle()) && !(await reussites())['defi-boucles'], 'défi boucles : le programme cassé est refusé');
      await capture(p, 'defi-boucles-rate');
      await charger(p, '[X.aller("depart"), X.marquer(), X.tantQue("reste-non-visitees", [X.aller("voisin"), X.si("pas-visitee", [X.casser("avant"), X.marquer()])])]');
      await p.click('.texte button[data-action="verifierBoucles"]');
      ok((await reussites())['defi-boucles'] === true, 'défi boucles : la promenade réparée (« si la case courante n\'est pas visitée ») réussit');

      // Programme qui tourne en rond : arrêt gentil
      await page('Lecture, vitesse');
      await p.click('.texte button[data-action="rond"]');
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
        return { x: r.left + 30, y: r.bottom + 14 };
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
      const vide = await p.evaluate(() => { const r = document.querySelector('.ab-scene').getBoundingClientRect(); return { x: r.right - 40, y: r.top + 150 }; });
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
  } finally { await b.close(); }
  ok(!erreurs.length, `aucune erreur console${erreurs.length ? ` : ${erreurs.join(' | ')}` : ''}`);
  console.log(echecs ? `${echecs} échec(s)` : 'tout est bon');
  process.exit(echecs ? 1 : 0);
})();
