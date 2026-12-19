// SPDX-License-Identifier: LGPL-3.0-or-later
// Parcourt chaque page des livres de la planche « 🧠 Comment pense un ordinateur » (rayon Les robots) :
// chaque « Montre-moi », les boutons de l'appli, aux trois tailles (+ une tablette tactile), relève les erreurs de la
// console, le débordement, « undefined »/« NaN » ; puis joue les VRAIS GESTES (souris ou doigt) : poser des portes depuis
// la réserve, tirer des fils de broche à broche, basculer les interrupteurs, faire battre l'horloge, Vérifier.
// usage : node tests/robots-logique.cjs http://127.0.0.1:8862 [largeur hauteur | -] [dossier-captures]
//         LIVRES=porte-transistor,portes-logiques pour n'en tester que certains
const { chromium } = require('playwright');
const TOUS = ['porte-transistor', 'portes-logiques', 'non-et', 'aiguillages', 'horloge', 'memoire', 'registres', 'binaire', 'additionneur', 'soustraction', 'operations', 'ual', 'bus', 'memoire-vive', 'suivre-programme', 'unite-controle', 'processeur', 'programmer-octets', 'programmer-processeur', 'du-bloc-au-binaire', 'labo-logique', 'souris-processeur', 'souris-programmer', 'processeur-v2', 'processeur-generateur'];
const LIVRES = (process.env.LIVRES || TOUS.join(',')).split(',');
const A_EVITER = ['Tout enlever', 'Recommencer', 'Tout débloquer', 'Tout oublier', 'Plein écran'];

// ---------- les gestes ----------
/** Coordonnées écran du centre d'une broche « id|broche|e/s » */
async function broche(p, cle) {
  const r = await p.locator(`[data-broche="${cle}"] .rond-broche`).first().boundingBox();
  if (!r) throw new Error(`broche ${cle} introuvable`);
  return [r.x + r.width / 2, r.y + r.height / 2];
}
/** Tire un fil en glissant (souris) ou en touchant les deux bouts (doigt) */
async function fil(p, de, vers, doigt) {
  const [x1, y1] = await broche(p, de), [x2, y2] = await broche(p, vers);
  if (doigt) { await p.touchscreen.tap(x1, y1); await p.waitForTimeout(650); await p.touchscreen.tap(x2, y2); await p.waitForTimeout(650); }
  else { await p.mouse.move(x1, y1); await p.mouse.down(); await p.mouse.move((x1 + x2) / 2, (y1 + y2) / 2, { steps: 4 }); await p.mouse.move(x2, y2, { steps: 4 }); await p.mouse.up(); }
  await p.waitForTimeout(60);
}
/** Le plan de travail en cours (celui du niveau, ou celui de la page) */
const PLAN = "(window.livre.app.niveau ? window.livre.app.niveau.plan : window.livre.app.plan)";
/** Pose une pièce depuis la réserve, puis la glisse pour que son centre soit en (cx, cy) sur le plan ; renvoie son id */
async function poser(p, cle, cx, cy, doigt) {
  const b = p.locator(`.appli [data-reserve="${cle}"]`).first();
  if (!(await b.count())) throw new Error(`réserve : pas de « ${cle} »`);
  const avant = await p.evaluate(`${PLAN}.schema.pieces.length`);
  for (let essai = 0; essai < 3; essai++) { // au doigt, Chrome avale parfois un toucher trop proche du geste d'avant
    if (doigt) await b.tap(); else await b.click();
    await p.waitForTimeout(doigt ? 650 : 80);
    if (await p.evaluate(`${PLAN}.schema.pieces.length`) > avant) break;
  }
  if (await p.evaluate(`${PLAN}.schema.pieces.length`) === avant) throw new Error(`réserve : toucher « ${cle} » ne pose rien`);
  // toucher la réserve a fait défiler la page vers elle : on remet le plan au milieu de l'écran
  await p.evaluate(`${PLAN}.svg.scrollIntoView({ block: 'center' })`);
  await p.waitForTimeout(60);
  const id = await p.evaluate(`(() => { const s = ${PLAN}.schema; return s.pieces[s.pieces.length - 1].id; })()`);
  for (let essai = 0; essai < 3; essai++) {
  const [x1, y1] = await p.evaluate(`${PLAN}.ecranPiece(${JSON.stringify(id)})`);
  const [x2, y2] = await p.evaluate(`${PLAN}.camera.versEcran(${cx}, ${cy})`);
  if (doigt) {
    // glisser au doigt : on passe par les événements tactiles du navigateur (CDP)
    const cdp = await p.context().newCDPSession(p);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x1, y: y1 }] });
    for (let k = 1; k <= 6; k++) { await p.waitForTimeout(16); await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x1 + (x2 - x1) * k / 6, y: y1 + (y2 - y1) * k / 6 }] }); }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await cdp.detach();
    await p.waitForTimeout(500); // Chrome ignore un toucher qui suit de trop près (double toucher)
  } else { await p.mouse.move(x1, y1); await p.mouse.down(); await p.mouse.move(x2, y2, { steps: 6 }); await p.mouse.up(); }
  await p.waitForTimeout(60);
  // la pièce est-elle arrivée ? (au doigt, un glissé est parfois pris pour un déplacement de la vue : on recommence)
  const [ex, ey] = await p.evaluate(`${PLAN}.ecranPiece(${JSON.stringify(id)})`);
  if (Math.hypot(ex - x2, ey - y2) < 12) break;
  if (process.env.BAVARD) console.log(`  ${id} pas arrivé (essai ${essai + 1}) : écart ${Math.round(Math.hypot(ex - x2, ey - y2))} px`);
  }
  return id;
}
/** Construit un montage par de vrais gestes : pieces = [[nom, clé de réserve, cx, cy]] (centre sur le plan), fils = ['a.S>b.A'] ;
 *  vue = la partie du plan à montrer pendant la construction */
async function construire(p, pieces, fils, doigt, vue = [-10, -50, 560, 470]) {
  await p.evaluate(`${PLAN}.svg.scrollIntoView({ block: 'center' })`);
  await p.waitForTimeout(100);
  await p.evaluate(`${PLAN}.camera.voir(${JSON.stringify(vue)})`);
  const ids = {};
  for (const [nom, cle, cx, cy] of pieces) ids[nom] = await poser(p, cle, cx, cy, doigt);
  await p.waitForTimeout(80);
  const reel = (x) => (ids[x] || x);
  for (const f of fils) {
    const [a, b] = f.split('>');
    const [ida, bra = 'S'] = a.split('.'), [idb, brb = 'A'] = b.split('.');
    const de = [reel(ida), bra], vers = [reel(idb), brb];
    await fil(p, `${de[0]}|${de[1]}|s`, `${vers[0]}|${vers[1]}|e`, doigt);
    const ok = await p.evaluate(`${PLAN}.schema.fils.some((x) => x.de.join() === ${JSON.stringify(de.join())} && x.vers.join() === ${JSON.stringify(vers.join())})`);
    if (!ok) { if (process.env.ECHEC) await p.screenshot({ path: process.env.ECHEC }); throw new Error(`le fil ${f} n'a pas été posé par le geste`); }
  }
}
const reussi = (p, id) => p.evaluate((x) => x in window.livre.reussites(), id);
/** Toucher (doigt) ou cliquer (souris) le premier élément d'un sélecteur */
const toucherSel = async (p, sel, doigt) => { const x = p.locator(sel).first(); await x.scrollIntoViewIfNeeded(); if (doigt) await x.tap(); else await x.click(); await p.waitForTimeout(doigt ? 450 : 100); };
/** « Hypothèse d'abord » (19/12) : ✅ Vérifier ouvre la prédiction (combien de lignes / d'instants / d'essais vont
 *  passer) ; le juge ne parle qu'après le verrou ; la comparaison apparaît ; plus de verrou ensuite (une manche).
 *  bouton : '[data-verifier]' (les niveaux) ou '[data-juger]' (les ateliers de programmes) */
async function verifier(p, doigt, bouton = '[data-verifier]', valeur = null) {
  const verdict = async () => p.evaluate(() => [...document.querySelectorAll('.appli .resultat-logique .bulle-logique, .appli .ap-verdict .bulle-logique, .appli .bulle-logique')].map((x) => x.textContent).join('|'));
  const avant = await verdict();
  await toucherSel(p, `.appli ${bouton}`, doigt);
  if ((await verdict()) !== avant) throw new Error(`${bouton} : le juge a parlé avant la prédiction`);
  if (!(await p.$('.appli .pred-juge:not(.cache) .hyp-verrou'))) throw new Error(`${bouton} : pas de prédiction à verrouiller`);
  if (valeur !== null) { await p.fill('.appli .pred-juge .hyp-champ', String(valeur)); await p.press('.appli .pred-juge .hyp-champ', 'Enter'); }
  // un processeur : « tout va passer » (oui / non, pas de compte)
  if (await p.$('.appli .pred-juge .hyp-carte')) await toucherSel(p, '.appli .pred-juge .hyp-carte[data-v="tous"]', doigt);
  await toucherSel(p, '.appli .pred-juge .hyp-verrou', doigt);
  await p.waitForSelector('.appli .pred-juge .hyp-comparaison', { timeout: 60000 });
  if (await p.$('.appli .pred-juge .hyp-verrou')) throw new Error(`${bouton} : la prédiction n'est pas verrouillée après le juge`);
  return p.textContent('.appli .pred-juge .hyp-comparaison');
}
/** Répond à l'hypothèse `id` du texte (une carte, ou un nombre tapé), puis verrouille. Vérifie que la réponse écrite
 *  était cachée et l'appli floue avant (flou: false si rien à flouter), puis que la comparaison apparaît. */
async function repondre(p, id, v, doigt, { flou = true } = {}) {
  const r = `.texte [data-hypothese-id="${id}"]`;
  await p.waitForSelector(r, { timeout: 5000 });
  const avant = await p.evaluate((id) => ({ flou: !!document.querySelector('.appli .robots-avant-hyp'), cachee: [...document.querySelectorAll(`.texte [data-quand="hypothese-${id}"]`)].every((x) => x.classList.contains('cache')) }), id);
  if (flou && !avant.flou) throw new Error(`hypothèse ${id} : l'appli n'est pas floue avant le verrou`);
  if (!avant.cachee) throw new Error(`hypothèse ${id} : la réponse écrite est visible avant le verrou`);
  if (await p.$(`${r} .hyp-carte`)) await toucherSel(p, `${r} .hyp-carte[data-v="${v}"]`, doigt);
  else { await p.fill(`${r} .hyp-champ`, String(v)); await p.press(`${r} .hyp-champ`, 'Enter'); }
  await toucherSel(p, `${r} .hyp-verrou`, doigt);
  await p.waitForSelector(`${r} .hyp-comparaison`, { timeout: 15000 });
  if (await p.$(`${r} .hyp-verrou`)) throw new Error(`hypothèse ${id} : encore un verrou après le résultat`);
  if (await p.$('.appli .robots-avant-hyp')) throw new Error(`hypothèse ${id} : l'appli reste floue après le verrou`);
  return p.textContent(`${r} .hyp-comparaison`);
}

/** Les niveaux de l'arbre d'avant `premier` sont réussis, avec les boîtes des montages de référence (non scellées),
 *  comme si l'enfant les avait fabriquées ; puis on recharge la page */
async function niveauxAvant(p, premier) {
  await p.evaluate(async (premier) => {
    const { SOLUTIONS } = await import('./rayons/robots/logique/solutions.js');
    const { NIVEAUX } = await import('./rayons/robots/logique/niveaux.js');
    const B = await import('./rayons/robots/logique/bibliotheque.js');
    const etat = B.charger();
    for (const n of NIVEAUX.slice(0, NIVEAUX.findIndex((x) => x.id === premier))) if (!n.bientot) B.reussirDans(etat, n, SOLUTIONS[n.id] ? SOLUTIONS[n.id]() : undefined);
    B.sauver(etat);
  }, premier);
  await p.reload({ waitUntil: 'networkidle' });
}
/** Joue des niveaux par de vrais gestes : [page, niveau, pièces, fils, vue] */
async function jouerNiveaux(p, e, doigt, niveaux) {
  for (const [page, nv, pieces, fils, vue] of niveaux) {
    await p.evaluate((i) => window.livre.allerA(i), page); await p.waitForTimeout(250);
    try { await construire(p, pieces, fils, doigt, vue); } catch (x) { e.push(`${nv} : ${x.message.split('\n')[0]}`); continue; }
    await verifier(p, doigt);
    if (!(await reussi(p, nv))) e.push(`${nv} : montage construit au geste refusé (${(await p.textContent('.resultat-logique')).slice(0, 160)})`);
  }
}
const k4 = [0, 1, 2, 3], k8 = [0, 1, 2, 3, 4, 5, 6, 7];
/** Les pièces et les fils d'un ADD-8 ou d'un AIGUILLEUR-8 fait de deux boîtes de 4 */
function deuxMoities(boite, levier) {
  return [[['sa', 'separer8', 260, 130], ['sb', 'separer8', 260, 380], ['al', 'regrouper4', 380, 60], ['ah', 'regrouper4', 380, 190], ['bl', 'regrouper4', 380, 320], ['bh', 'regrouper4', 380, 450],
    ['lo', `boite:${boite}`, 540, 120], ['hi', `boite:${boite}`, 540, 380], ['sl', 'separer4', 690, 120], ['sh', 'separer4', 690, 380], ['r', 'regrouper8', 800, 250]],
  ['e-A>sa.A', 'e-B>sb.A', ...k4.flatMap((i) => [`sa.${i}>al.${i}`, `sa.${i + 4}>ah.${i}`, `sb.${i}>bl.${i}`, `sb.${i + 4}>bh.${i}`, `sl.${i}>r.${i}`, `sh.${i}>r.${i + 4}`]),
    'al>lo.A', 'bl>lo.B', 'ah>hi.A', 'bh>hi.B', ...(levier === 'Re' ? ['e-Re>lo.Re', 'lo.Rs>hi.Re', 'hi.Rs>s-Rs'] : ['e-C>lo.C', 'e-C>hi.C']), 'lo.S>sl.A', 'hi.S>sh.A', 'r>s-S'],
  [-10, -60, 1100, 600]];
}
/** Une RAM de 2^ad cases faite de 4 mémoires plus petites (même plan à chaque étage) : pièces, fils, vue */
function ramGestes(ad, sous) {
  const q = ad - 2;
  return [[['sa', `separer${ad}`, 260, 60 + 12 * ad], ['lo', `regrouper${q}`, 390, 70 + 12 * q], ['hi', 'regrouper2', 390, 320], ['dec', 'boite:DÉCODEUR', 500, 530],
    ...k4.map((i) => [`w${i}`, 'et', 660, 430 + 70 * i]), ...k4.map((i) => [`m${i}`, `boite:${sous}`, 830, 90 + 140 * i]), ['sel', 'boite:SÉLECTEUR', 1030, 330]],
  ['e-AD>sa.A', ...Array.from({ length: q }, (_, i) => `sa.${i}>lo.${i}`), `sa.${q}>hi.0`, `sa.${q + 1}>hi.1`, `sa.${q + 1}>dec.X`, `sa.${q}>dec.Y`,
    ...k4.flatMap((i) => [`dec.S${i}>w${i}.A`, `e-E>w${i}.B`, `lo>m${i}.AD`, `e-D>m${i}.D`, `w${i}>m${i}.E`]), 'm0.S>sel.A', 'm1.S>sel.B', 'm2.S>sel.C', 'm3.S>sel.D', 'hi>sel.OP', 'sel.S>s-S'],
  [-10, -60, 1300, 760]];
}
/** ET-8 ou OU-8 : 8 portes */
const bitABit = (porte) => [[['sa', 'separer8', 250, 140], ['sb', 'separer8', 250, 400], ...k8.map((i) => [`g${i}`, porte, 420, 30 + i * 64]), ['r', 'regrouper8', 600, 250]],
  ['e-A>sa.A', 'e-B>sb.A', ...k8.flatMap((i) => [`sa.${i}>g${i}.A`, `sb.${i}>g${i}.B`, `g${i}>r.${i}`]), 'r>s-S'], [-10, -60, 960, 600]];

async function gestes(p, id, doigt, dossier) {
  const e = [];
  const aller = async (k) => { await p.evaluate((i) => window.livre.allerA(i), k); await p.waitForTimeout(200); };
  const clic = async (sel) => { const x = p.locator(sel).first(); if (doigt) await x.tap(); else await x.click(); await p.waitForTimeout(doigt ? 650 : 100); };
  /** Toucher une pièce du plan au milieu de son corps (pas sur une broche) */
  const toucherPiece = async (idPiece) => {
    await p.evaluate(`${PLAN}.svg.scrollIntoView({ block: "center" })`);
    const [x, y] = await p.evaluate(`${PLAN}.ecranPiece(${JSON.stringify(idPiece)})`);
    if (doigt) await p.touchscreen.tap(x, y); else await p.mouse.click(x, y);
    await p.waitForTimeout(doigt ? 650 : 100);
  };
  if (id === 'porte-transistor') {
    await aller(2);
    await repondre(p, 'non-led', 'eteinte', doigt);
    await clic('.appli [data-entree="A"]');
    if (!(await reussi(p, 't-non'))) e.push('porte NON : basculer A dans les deux sens ne remplit pas la table');
    await aller(5);
    if (!/3 réglages/.test(await repondre(p, 'nonet-file', 3, doigt))) e.push('NON-ET : la comparaison ne dit pas 3 réglages');
    for (const x of ['A', 'B', 'A']) await clic(`.appli [data-entree="${x}"]`);
    if (!(await reussi(p, 't-et'))) e.push('NON-ET : 4 combinaisons essayées sans débloquer');
    await aller(6);
    await repondre(p, 'nonou-cote', 1, doigt);
    for (const x of ['A', 'B', 'A']) await clic(`.appli [data-entree="${x}"]`);
    if (!(await reussi(p, 't-ou'))) e.push('NON-OU : 4 combinaisons essayées sans débloquer');
    const lib = await p.evaluate(() => JSON.parse(localStorage.getItem('exploratheque.logique.v1') || '{}'));
    if (!lib.reussis || !lib.reussis['t-et']) e.push('bibliothèque : la réussite n\'est pas gardée');
  }
  if (id === 'portes-logiques') {
    await aller(0);
    await fil(p, 'a|S|s', 's|A|e', doigt);
    await toucherPiece('a');
    if (!(await p.evaluate(() => window.livre.app.plan.sim.lampe('s') === 1))) e.push('page 1 : fil tiré + A basculé, la lampe ne s\'allume pas');
    // les portes ET et OU : l'hypothèse (combien de lignes allument la lampe) avant d'essayer
    await aller(2);
    if (!/1 ligne\b/.test(await repondre(p, 'et-lignes', 1, doigt))) e.push('porte ET : la comparaison ne dit pas « 1 ligne »');
    await aller(3);
    await repondre(p, 'ou-lignes', 2, doigt);
    await aller(4);
    // la boîte mystère : on essaie les 4 combinaisons, on remplit la table, 🔒 une seule vérification, puis le nom
    // de la porte est une hypothèse (une seule carte : plus de « touche jusqu'au bon nom »)
    const NOMS = { '0,0,0,1': 'et', '0,1,1,1': 'ou', '1,1,1,0': 'nonet', '1,0,0,0': 'nonou', '0,1,1,0': 'oux' };
    for (let tour = 0; tour < 5; tour++) {
      const lignes = await p.evaluate(() => { const pl = window.livre.app.plan; const r = []; for (const [a, c] of [[0, 0], [0, 1], [1, 0], [1, 1]]) { pl.basculer('a', a); pl.basculer('b', c); r.push(pl.sim.lampe('s')); } return r; });
      for (let k = 0; k < 4; k++) { await clic(`.appli [data-ligne="${k}"]`); if (lignes[k] === 0) await clic(`.appli [data-ligne="${k}"]`); }
      await clic('.appli [data-verifier-table]');
      if (!(await p.evaluate(() => document.querySelector('.appli [data-verifier-table]').disabled))) e.push('devine : on peut vérifier la table une deuxième fois');
      if (!/Ta table est juste/.test(await p.textContent('.appli .devine-logique'))) { e.push(`devine : table juste refusée (${lignes})`); break; }
      // au premier tour, on parie volontairement faux : la comparaison explique sans « réessaie »
      const bon = NOMS[lignes.join()];
      const pari = tour === 0 ? ['et', 'ou', 'nonet', 'nonou', 'oux'].find((t) => t !== bon) : bon;
      await clic(`.appli .nommer-porte .hyp-carte[data-v="${pari}"]`);
      const cmp = await p.textContent('.appli .nommer-porte .hyp-comparaison').catch(() => '');
      if (!cmp || (tour === 0 && !/Une surprise/.test(cmp))) e.push(`devine : pas de comparaison après le nom (${cmp})`);
      if ((await p.$$('.appli .nommer-porte .hyp-carte:not([disabled])')).length > 1) e.push('devine : on peut encore toucher d\'autres noms après l\'hypothèse');
      await clic('.appli [data-suivante]');
    }
    if (!(await reussi(p, 'devine'))) e.push('devine : 5 boîtes examinées sans médaille');
    await aller(5);
    await construire(p, [['n', 'non', 180, 200], ['g', 'et', 320, 80]], ['e-O>n.A', 'e-M>g.A', 'n>g.B', 'g>s-R'], doigt);
    await verifier(p, doigt);
    if (!(await reussi(p, 'robot-prudent'))) e.push('robot prudent : M ET NON O construit au geste, refusé');
  }
  if (id === 'non-et') {
    const niveaux = [
      [1, 'nand-non', [['n', 'nonet', 250, 70]], ['e-A>n.A', 'e-A>n.B', 'n>s-S']],
      [2, 'nand-et', [['a', 'nonet', 200, 90], ['b', 'nonet', 330, 90]], ['e-A>a.A', 'e-B>a.B', 'a>b.A', 'a>b.B', 'b>s-S']],
      [3, 'nand-ou', [['na', 'nonet', 200, 40], ['nb', 'nonet', 200, 190], ['o', 'nonet', 330, 110]], ['e-A>na.A', 'e-A>na.B', 'e-B>nb.A', 'e-B>nb.B', 'na>o.A', 'nb>o.B', 'o>s-S']],
      [4, 'oux', [['o', 'ou', 200, 30], ['n', 'nonet', 200, 190], ['x', 'et', 330, 110]], ['e-A>o.A', 'e-B>o.B', 'e-A>n.A', 'e-B>n.B', 'o>x.A', 'n>x.B', 'x>s-S']],
    ];
    for (const [page, nv, pieces, fils] of niveaux) {
      await aller(page);
      await construire(p, pieces, fils, doigt);
      await verifier(p, doigt);
      if (!(await reussi(p, nv))) e.push(`${nv} : montage construit au geste refusé (${await p.textContent('.resultat-logique')})`);
    }
    const lib = await p.evaluate(() => JSON.parse(localStorage.getItem('exploratheque.logique.v1') || '{}'));
    if (!lib.boites || !lib.boites['OU-X']) e.push('OU-X : la boîte n\'est pas rangée dans la bibliothèque');
    // un mauvais montage est refusé, avec une phrase qui ne donne pas la solution
    await aller(1);
    await clic('.appli button:has-text("Recommencer")');
    await construire(p, [['n', 'nonet', 250, 70]], ['e-A>n.A', 'n>s-S'], doigt);
    await verifier(p, doigt);
    if (!/devrait valoir/.test(await p.textContent('.resultat-logique'))) e.push('nand-non : un montage faux n\'est pas expliqué');
  }
  if (id === 'aiguillages') {
    const niveaux = [
      [0, 'mux', [['nc', 'non', 160, 320], ['a', 'et', 220, 60], ['b', 'et', 220, 200], ['o', 'ou', 350, 120]], ['e-C>nc.A', 'e-A>a.A', 'nc>a.B', 'e-B>b.A', 'e-C>b.B', 'a>o.A', 'b>o.B', 'o>s-S']],
      [1, 'dec', [['nx', 'non', 150, 70], ['ny', 'non', 150, 210], ['a0', 'et', 300, 40], ['a1', 'et', 300, 130], ['a2', 'et', 300, 220], ['a3', 'et', 300, 310]],
        ['e-X>nx.A', 'e-Y>ny.A', 'nx>a0.A', 'ny>a0.B', 'nx>a1.A', 'e-Y>a1.B', 'e-X>a2.A', 'ny>a2.B', 'e-X>a3.A', 'e-Y>a3.B', 'a0>s-S0', 'a1>s-S1', 'a2>s-S2', 'a3>s-S3']],
      [4, 'mux4', [['sa', 'separer4', 190, 60], ['sb', 'separer4', 190, 240], ['m0', 'boite:AIGUILLEUR', 310, 20], ['m1', 'boite:AIGUILLEUR', 310, 170], ['m2', 'boite:AIGUILLEUR', 310, 320], ['m3', 'boite:AIGUILLEUR', 460, 250], ['r', 'regrouper4', 610, 160]],
        ['e-A>sa.A', 'e-B>sb.A', ...[0, 1, 2, 3].flatMap((i) => [`sa.${i}>m${i}.A`, `sb.${i}>m${i}.B`, `e-C>m${i}.C`, `m${i}.S>r.${i}`]), 'r>s-S']],
    ];
    for (const [page, nv, pieces, fils] of niveaux) {
      await aller(page);
      await construire(p, pieces, fils, doigt, nv === 'mux4' ? [-10, -70, 690, 480] : undefined);
      await verifier(p, doigt);
      if (!(await reussi(p, nv))) e.push(`${nv} : montage construit au geste refusé (${(await p.textContent('.resultat-logique')).slice(0, 160)})`);
    }
    await aller(2);
    if (!/15/.test(await repondre(p, 'max-4-fils', 15, doigt))) e.push('4 fils : la comparaison ne dit pas 15');
    // le verrou a tout allumé (15) : on éteint 4 et 1 pour écrire 10
    await clic('.appli [data-piece="n"] [data-bit="2"]');
    await clic('.appli [data-piece="n"] [data-bit="0"]');
    if (!(await p.evaluate(() => window.livre.app.plan.sim.lampe('l') === 10))) e.push('bus : éteindre les chiffres 4 et 1 de 15 n\'écrit pas 10');
  }
  if (id === 'horloge') {
    await aller(0);
    await clic('.appli button:has-text("Un tic")');
    await clic('.appli button:has-text("Un tic")');
    const n = await p.evaluate(() => window.livre.app.chrono.instants.length);
    if (n !== 3) e.push(`horloge : 2 tics devraient donner 3 instants au chronogramme (${n})`);
    await aller(1);
    for (const k of [3, 3, 1]) await clic(`.appli [data-instant="${k}"]`);
    if (!(await reussi(p, 'lire-chrono'))) e.push('lire un chronogramme : les trois bonnes colonnes ne réussissent pas');
    if (!/3 réponses justes sur 3/.test(await p.textContent('.appli .q-sci'))) e.push('lire un chronogramme : le bilan ne dit pas 3 justes sur 3');
    // une seule réponse par question : une colonne fausse explique, puis passe à la question suivante
    await aller(2); await aller(1);
    await clic('.appli [data-instant="0"]');
    if (!/Question 2 sur 3/.test(await p.textContent('.appli .q-sci')) || !/Un instant qui va/.test(await p.textContent('.appli'))) e.push('lire un chronogramme : une colonne fausse ne passe pas à la question suivante avec l\'explication');
    await aller(2);
    await repondre(p, 'h-et-a', 'clignote', doigt);
    const hs = await p.evaluate(() => window.livre.app.chrono.instants.map((x) => x.S).join(''));
    if (!/1/.test(hs) || !/0/.test(hs.slice(1))) e.push(`H ET A : après le verrou, S devrait clignoter dans le chronogramme (${hs})`);
    await aller(3);
    await construire(p, [['n', 'non', 220, 110]], ['h>n.A', 'n>s-G', 'h>s-D'], doigt);
    await verifier(p, doigt);
    if (!(await reussi(p, 'clignotant'))) e.push(`clignotant : refusé (${(await p.textContent('.resultat-logique')).slice(0, 120)})`);
  }
  if (id === 'memoire') {
    await aller(0);
    // l'hypothèse d'abord ; le verrou montre la boucle (le fil se pose tout seul)
    await repondre(p, 'non-boucle', 'oscille', doigt);
    if (!(await p.$('.appli .info-logique.alerte'))) e.push('NON rebouclée : pas d\'alerte « oscille »');
    await aller(1);
    await repondre(p, 'rs-souvenir', 'eteint', doigt);
    for (const x of ['m', 'm']) await toucherPiece(x);
    if (!(await p.evaluate(() => window.livre.app.plan.sim.lampe('q') === 1))) e.push('RS toute prête : M puis relâcher, Q ne se souvient pas');
    const niveaux = [
      [2, 'rs', [['a', 'nonou', 220, 40], ['b', 'nonou', 220, 200]], ['e-E>a.A', 'b>a.B', 'e-M>b.A', 'a>b.B', 'a>s-Q']],
      [3, 'verrou', [['nd', 'non', 110, 260], ['m', 'et', 200, 30], ['x', 'et', 200, 170], ['rs', 'boite:RS', 330, 210]], ['e-D>m.A', 'e-O>m.B', 'e-D>nd.A', 'nd>x.A', 'e-O>x.B', 'm>rs.M', 'x>rs.E', 'rs.Q>s-Q']],
      [4, 'bascule-d', [['nh', 'non', 130, 260], ['v1', 'boite:VERROU', 250, 60], ['v2', 'boite:VERROU', 390, 240]], ['h>nh.A', 'e-D>v1.D', 'nh>v1.O', 'v1.Q>v2.D', 'h>v2.O', 'v2.Q>s-Q']],
    ];
    for (const [page, nv, pieces, fils] of niveaux) {
      await aller(page);
      await construire(p, pieces, fils, doigt);
      await verifier(p, doigt);
      if (!(await reussi(p, nv))) e.push(`${nv} : montage construit au geste refusé (${(await p.textContent('.resultat-logique')).slice(0, 160)})`);
    }
    // ouvrir une boîte : on descend dedans
    await aller(4);
    const v = await p.evaluate(() => window.livre.app.niveau.plan.schema.pieces.find((x) => x.type === 'boite').id);
    await toucherPiece(v);
    await clic('.appli button:has-text("Ouvrir")');
    if (!(await p.$('.fenetre-logique .plan-logique'))) e.push('🔍 Ouvrir un VERROU ne montre pas son montage');
    await clic('.fenetre-logique button.principal');
  }
  if (id === 'registres') {
    // les boîtes des étages d'avant, comme si l'enfant les avait fabriquées (montages de référence, non scellés)
    await p.evaluate(async () => {
      const { SOLUTIONS } = await import('./rayons/robots/logique/solutions.js');
      const { niveau } = await import('./rayons/robots/logique/niveaux.js');
      const B = await import('./rayons/robots/logique/bibliotheque.js');
      const etat = B.charger();
      for (const id of ['t-non', 't-et', 't-ou', 'nand-non', 'nand-et', 'nand-ou', 'oux', 'mux', 'mux4', 'rs', 'verrou', 'bascule-d']) B.reussirDans(etat, niveau(id), SOLUTIONS[id] ? SOLUTIONS[id]() : undefined);
      B.sauver(etat);
    });
    await p.reload({ waitUntil: 'networkidle' });
    const niveaux = [
      [0, 'registre4', [['m', 'boite:AIGUILLEUR-4', 200, 130], ['sm', 'separer4', 310, 130], ['b0', 'boite:BASCULE-D', 430, 150], ['b1', 'boite:BASCULE-D', 430, 240], ['b2', 'boite:BASCULE-D', 430, 330], ['b3', 'boite:BASCULE-D', 430, 420], ['r', 'regrouper4', 580, 260]],
        ['r>m.A', 'e-D>m.B', 'e-C>m.C', 'm>sm.A', ...[0, 1, 2, 3].flatMap((i) => [`sm.${i}>b${i}.D`, `b${i}.Q>r.${i}`]), 'r>s-Q'], [-10, -60, 660, 540]],
      [1, 'registre8', [['sd', 'separer8', 240, 230], ['bas', 'regrouper4', 340, 160], ['haut', 'regrouper4', 340, 330], ['r1', 'boite:REGISTRE-4', 470, 160], ['r2', 'boite:REGISTRE-4', 470, 330], ['s1', 'separer4', 600, 190], ['s2', 'separer4', 600, 340], ['q', 'regrouper8', 730, 270]],
        ['e-D>sd.A', ...[0, 1, 2, 3].flatMap((i) => [`sd.${i}>bas.${i}`, `sd.${i + 4}>haut.${i}`, `s1.${i}>q.${i}`, `s2.${i}>q.${i + 4}`]), 'bas>r1.D', 'haut>r2.D', 'e-C>r1.C', 'e-C>r2.C', 'r1.Q>s1.A', 'r2.Q>s2.A', 'q>s-Q'], [-10, -60, 800, 520]],
      [2, 'compteur', [['b0', 'boite:BASCULE-D', 180, 120], ['b1', 'boite:BASCULE-D', 180, 210], ['b2', 'boite:BASCULE-D', 180, 300], ['b3', 'boite:BASCULE-D', 180, 390], ['n0', 'non', 330, 110],
        ['x1', 'boite:OU-X', 330, 210], ['x2', 'boite:OU-X', 330, 320], ['x3', 'boite:OU-X', 330, 430], ['a1', 'et', 480, 270], ['a2', 'et', 480, 380], ['r', 'regrouper4', 610, 200]],
        ['b0.Q>n0.A', 'n0>b0.D', 'b1.Q>x1.A', 'b0.Q>x1.B', 'x1.S>b1.D', 'b0.Q>a1.A', 'b1.Q>a1.B', 'b2.Q>x2.A', 'a1>x2.B', 'x2.S>b2.D', 'a1>a2.A', 'b2.Q>a2.B', 'b3.Q>x3.A', 'a2>x3.B', 'x3.S>b3.D', ...[0, 1, 2, 3].map((i) => `b${i}.Q>r.${i}`), 'r>s-N'], [-10, -50, 700, 540]],
    ];
    for (const [page, nv, pieces, fils, vue] of niveaux) {
      await aller(page);
      try { await construire(p, pieces, fils, doigt, vue); } catch (x) { e.push(`${nv} : ${x.message.split('\n')[0]}`); continue; }
      await verifier(p, doigt);
      if (!(await reussi(p, nv))) e.push(`${nv} : montage construit au geste refusé (${(await p.textContent('.resultat-logique')).slice(0, 160)})`);
    }
    // le compteur compte vraiment au tic
    const n = await p.evaluate(() => { const pl = window.livre.app.niveau.plan; const a = pl.sim.lampe('s-N'); pl.tic(); pl.tic(); return (pl.sim.lampe('s-N') - a + 16) % 16; });
    if (n !== 1) e.push(`compteur : un tic-tac devrait avancer de 1 (${n})`);
  }
  if (id === 'binaire') {
    await aller(0);
    if (!/1 lampe\b/.test(await repondre(p, 'sept-plus-un', 1, doigt))) e.push('binaire : 0111 + 1 ne dit pas « 1 lampe »');
    await clic('.appli button:has-text("Remettre à 0")');
    for (let k = 0; k < 7; k++) await clic('.appli [data-plus]');
    if (!(await p.evaluate(() => window.livre.app.plan.sim.lampe('l') === 7))) e.push('binaire : 7 fois ➕ 1 n\'allume pas 0111');
    await aller(1);
    for (const n of [13, 100, 255]) {
      await clic('.appli button:has-text("Remettre à 0")');
      // le premier nombre est écrit faux exprès (un fil oublié) : la vérification explique et passe au suivant
      const v = n === 13 ? 12 : n;
      for (let k = 7; k >= 0; k--) if ((v >> k) & 1) await clic(`.appli [data-piece="n"] [data-bit="${k}"]`);
      if (await reussi(p, 'binaire-ecrire')) e.push('binaire : la réussite tombe avant 🔒 Je vérifie');
      await clic('.appli [data-verifier-octet]');
      if (n === 13 && !/Tu as écrit 00001100/.test(await p.textContent('.appli'))) e.push('binaire : un nombre faux n\'est pas comparé fil par fil');
    }
    if (!(await reussi(p, 'binaire-ecrire'))) e.push('binaire : écrire 13, 100, 255 puis vérifier ne finit pas le défi');
    if (!(await p.evaluate(() => document.querySelector('.appli [data-verifier-octet]').disabled))) e.push('binaire : on peut encore vérifier après les 3 nombres');
    await aller(2);
    for (let k = 0; k < 3; k++) {
      const n = await p.evaluate(() => window.livre.app.lecture.n);
      await p.locator('.appli input[type="number"]').fill(String(n));
      await clic('.appli [data-repondre]');
    }
    if (!(await reussi(p, 'binaire-lire'))) e.push('binaire : lire 3 nombres ne réussit pas');
    await aller(3);
    await repondre(p, 'retenues-11-6', 3, doigt);
    await clic('.appli [data-bit-a="2"]');
    if (!(await p.evaluate(() => window.livre.app.addition.etat.A === 15))) e.push('addition posée : toucher le chiffre 4 de A (11) ne donne pas 15');
    for (let k = 0; k < 4; k++) await clic('.appli [data-colonne]');
    if (!(await reussi(p, 'addition-binaire'))) e.push('addition posée : 4 colonnes ne finissent pas l\'addition');
    if (!/21/.test(await p.textContent('.appli'))) e.push('addition posée : 15 + 6 ne donne pas 21');
  }
  if (id === 'additionneur') {
    await niveauxAvant(p, 'demi-add');
    await jouerNiveaux(p, e, doigt, [
      [0, 'demi-add', [['x', 'boite:OU-X', 220, 70], ['g', 'et', 220, 210]], ['e-A>x.A', 'e-B>x.B', 'e-A>g.A', 'e-B>g.B', 'x.S>s-S', 'g>s-Rs']],
      [1, 'add-complet', [['h1', 'boite:DEMI-ADD', 190, 90], ['h2', 'boite:DEMI-ADD', 330, 220], ['o', 'ou', 340, 340]], ['e-A>h1.A', 'e-B>h1.B', 'h1.S>h2.A', 'e-Re>h2.B', 'h2.S>s-S', 'h1.Rs>o.A', 'h2.Rs>o.B', 'o>s-Rs']],
      [2, 'add4', [['sa', 'separer4', 200, 100], ['sb', 'separer4', 200, 260], ...k4.map((i) => [`a${i}`, 'boite:ADD-1', 360, 70 + 140 * i]), ['r', 'regrouper4', 530, 200]],
        ['e-A>sa.A', 'e-B>sb.A', 'e-Re>a0.Re', ...k4.flatMap((i) => [`sa.${i}>a${i}.A`, `sb.${i}>a${i}.B`, `a${i}.S>r.${i}`, i < 3 ? `a${i}.Rs>a${i + 1}.Re` : 'a3.Rs>s-Rs']), 'r>s-S'], [-10, -60, 820, 640]],
      [4, 'add8', ...deuxMoities('ADD-4', 'Re')],
    ]);
    // la retenue qui voyage : 7 + 1 au ralenti, plusieurs temps de porte avant le calme
    await aller(3);
    if (!/4 temps de porte/.test(await repondre(p, 'temps-7-plus-1', 4, doigt))) e.push('retenue qui voyage : 7 + 1 ne prend pas 4 temps de porte');
    await clic('.texte [data-action="septPlusUn"]');
    await p.waitForTimeout(700);
    const pendant = await p.evaluate(() => window.livre.app.plan.enCours);
    await p.waitForFunction(() => !window.livre.app.plan.enCours, null, { timeout: 8000 }).catch(() => {});
    const fin = await p.evaluate(() => ({ s: [0, 1, 2, 3].map((k) => window.livre.app.plan.sim.lampe(`s${k}`)), t: document.querySelector('.appli .temps-porte').textContent }));
    if (!pendant) e.push('retenue qui voyage : le calcul n\'est pas au ralenti');
    if (fin.s.join() !== '0,0,0,1' || !/Résultat : 8/.test(fin.t)) e.push(`retenue qui voyage : 7 + 1 ne donne pas 8 (${fin.s} ; ${fin.t})`);
    if (!(await reussi(p, 'retenue-voyage'))) e.push('retenue qui voyage : pas réussi après 7 + 1');
  }
  if (id === 'soustraction') {
    await aller(0);
    await repondre(p, 'zero-moins-un', 255, doigt);
    await clic('.appli button:has-text("Revenir à 3")');
    for (let k = 0; k < 6; k++) await clic('.appli [data-reculer]');
    if (!/253 … avec les négatifs, on le lit −3/.test(await p.textContent('.appli')) || !(await reussi(p, 'compteur-arriere'))) e.push('compteur : 3 − 6 ne montre pas 253, lu −3');
    await aller(1);
    await repondre(p, 'moins-cinq', 251, doigt);
    await clic('.appli [data-bit="1"]');
    if (!/« Moins 7 » s'écrit 249/.test(await p.textContent('.appli'))) e.push('retourné plus 1 : B = 7 ne donne pas 249');
    await niveauxAvant(p, 'non8');
    await jouerNiveaux(p, e, doigt, [
      [2, 'non8', [['sa', 'separer8', 240, 150], ...k8.map((i) => [`n${i}`, 'non', 400, 30 + i * 62]), ['r', 'regrouper8', 560, 200]],
        ['e-A>sa.A', ...k8.flatMap((i) => [`sa.${i}>n${i}.A`, `n${i}>r.${i}`]), 'r>s-S'], [-10, -60, 840, 580]],
      [3, 'sous8', [['n', 'boite:NON-8', 280, 180], ['add', 'boite:ADD-8', 470, 100], ['un', 'non', 300, 300]], ['e-B>n.A', 'e-A>add.A', 'n.S>add.B', 'un>add.Re', 'add.S>s-S', 'add.Rs>s-Rs'], [-10, -60, 840, 500]],
      [4, 'zero8', [['sa', 'separer8', 240, 150], ...k4.map((i) => [`o${i}`, 'ou', 360, 40 + 90 * i]), ['o4', 'ou', 480, 85], ['o5', 'ou', 480, 265], ['o6', 'ou', 600, 175], ['n', 'non', 700, 260]],
        ['e-A>sa.A', ...k4.flatMap((i) => [`sa.${2 * i}>o${i}.A`, `sa.${2 * i + 1}>o${i}.B`]), 'o0>o4.A', 'o1>o4.B', 'o2>o5.A', 'o3>o5.B', 'o4>o6.A', 'o5>o6.B', 'o6>n.A', 'n>s-Z'], [-10, -60, 960, 500]],
      [5, 'comparer', [['s', 'boite:SOUS-8', 300, 120], ['z', 'boite:ZÉRO', 480, 50], ['n', 'non', 480, 220]], ['e-A>s.A', 'e-B>s.B', 's.S>z.A', 'z.Z>s-EG', 's.Rs>n.A', 'n>s-PP'], [-10, -60, 840, 460]],
    ]);
  }
  if (id === 'operations') {
    await niveauxAvant(p, 'et8');
    await jouerNiveaux(p, e, doigt, [
      [0, 'et8', ...bitABit('et')],
      [1, 'ou8', ...bitABit('ou')],
      [2, 'decalage', [['sa', 'separer8', 260, 170], ['g', 'regrouper8', 380, 130], ['d', 'regrouper8', 460, 340]],
        ['e-A>sa.A', ...[0, 1, 2, 3, 4, 5, 6].flatMap((i) => [`sa.${i}>g.${i + 1}`, `sa.${i + 1}>d.${i}`]), 'g>s-G', 'd>s-D'], [-10, -60, 720, 540]],
    ]);
  }
  if (id === 'ual') {
    await niveauxAvant(p, 'mux8');
    await jouerNiveaux(p, e, doigt, [
      [0, 'mux8', ...deuxMoities('AIGUILLEUR-4', 'C')],
      [1, 'selecteur', [['so', 'separer2', 240, 520], ['m1', 'boite:AIGUILLEUR-8', 380, 110], ['m2', 'boite:AIGUILLEUR-8', 380, 330], ['m3', 'boite:AIGUILLEUR-8', 570, 220]],
        ['e-OP>so.A', 'e-A>m1.A', 'e-B>m1.B', 'so.0>m1.C', 'e-C>m2.A', 'e-D>m2.B', 'so.0>m2.C', 'm1.S>m3.A', 'm2.S>m3.B', 'so.1>m3.C', 'm3.S>s-S'], [-10, -60, 960, 660]],
      [2, 'ual', [['add', 'boite:ADD-8', 300, 70], ['sub', 'boite:SOUS-8', 300, 210], ['et', 'boite:ET-8', 300, 330], ['ou', 'boite:OU-8', 300, 450], ['sel', 'boite:SÉLECTEUR', 520, 200], ['z', 'boite:ZÉRO', 760, 170],
        ['so', 'separer2', 480, 420], ['mr', 'boite:AIGUILLEUR', 640, 420], ['n1', 'non', 640, 560], ['k', 'et', 840, 470]],
        ['e-A>add.A', 'e-B>add.B', 'e-A>sub.A', 'e-B>sub.B', 'e-A>et.A', 'e-B>et.B', 'e-A>ou.A', 'e-B>ou.B', 'add.S>sel.A', 'sub.S>sel.B', 'et.S>sel.C', 'ou.S>sel.D', 'e-OP>sel.OP', 'sel.S>s-S', 'sel.S>z.A', 'z.Z>s-Z',
          'e-OP>so.A', 'add.Rs>mr.A', 'sub.Rs>mr.B', 'so.0>mr.C', 'so.1>n1.A', 'mr.S>k.A', 'n1>k.B', 'k>s-Rs'], [-10, -60, 1200, 700]],
      [4, 'acu', [['u', 'boite:UAL', 330, 120], ['m', 'boite:AIGUILLEUR-8', 530, 260], ['reg', 'boite:REGISTRE-8', 720, 330], ['z', 'boite:ZÉRO', 760, 190]],
        ['reg.Q>u.A', 'e-N>u.B', 'e-OP>u.OP', 'u.S>m.A', 'e-N>m.B', 'e-P>m.C', 'm.S>reg.D', 'e-E>reg.C', 'reg.Q>s-ACC', 'reg.Q>z.A', 'z.Z>s-Z'], [-10, -60, 1100, 640]],
    ]);
    await aller(3);
    await repondre(p, 'ual-deborde', 44, doigt);
    await clic('.texte [data-action="deborder"]');
    const u = await p.evaluate(() => ['S', 'Z', 'Rs'].map((x) => window.livre.app.plan.sim.lampe(`s-${x}`)));
    if (u.join() !== '44,0,1') e.push(`essai de l'UAL : 200 + 100 ne donne pas S = 44, Rs = 1 (${u})`);
    // l'UAL de l'essai est celle de l'enfant (fabriquée au geste), pas celle de l'usine
    if (await p.evaluate(() => window.livre.app.plan.schema.pieces.length && (JSON.parse(localStorage.getItem('exploratheque.logique.v1')).boites.UAL || { scellee: true }).scellee)) e.push('essai de l\'UAL : la boîte de l\'enfant est scellée');
    await aller(5);
    if (!/1000/.test(await repondre(p, 'acc-et', 8, doigt))) e.push('calculatrice : 12 ET 10 n\'est pas expliqué (1000)');
    // N valait 10 (1010) : on éteint 8 et 2, on allume 4
    for (const k of [3, 1, 2]) await clic(`.appli [data-piece="e-N"] [data-bit="${k}"]`); // N = 4
    await clic('.appli [data-prendre]');
    await clic('.appli [data-plus]');
    await clic('.appli [data-moins]');
    const acc = await p.evaluate(() => window.livre.app.calculatrice.acc());
    if (acc !== 4) e.push(`calculatrice : prendre 4, + 4, − 4 ne redonne pas 4 (${acc})`);
    await clic('.appli [data-moins]');
    if (!(await reussi(p, 'calculatrice'))) e.push('calculatrice : 4 − 4 ne lève pas le drapeau Z');
  }
  if (id === 'bus') {
    await aller(0);
    if (!/conflit/.test(await repondre(p, 'bus-deux', 15, doigt))) e.push('bus animé : la comparaison ne parle pas de conflit');
    // après le verrou, A et C parlent : on fait taire C
    await clic('.appli [data-parole="C"]');
    let b = await p.evaluate(() => window.livre.app.bus.etat);
    if (b.bus !== 12 || b.conflit) e.push(`bus animé : A seul parle, le bus devrait porter 12 sans conflit (${JSON.stringify(b)})`);
    await clic('.appli [data-donner="B"]');
    b = await p.evaluate(() => window.livre.app.bus.etat);
    if (b.bus !== (12 | 200) || !b.conflit || !(await reussi(p, 'bus-conflit'))) e.push(`bus animé : A et B parlent, pas de conflit (${JSON.stringify(b)})`);
    if (!/conflit/.test(await p.textContent('.appli svg.bus-anime'))) e.push('bus animé : « conflit ! » n\'est pas écrit sur le dessin');
    await niveauxAvant(p, 'robinet');
    await jouerNiveaux(p, e, doigt, [
      [1, 'robinet', [['r', 'regrouper8', 250, 150], ['et', 'boite:ET-8', 430, 100]], [...k8.map((i) => `e-P>r.${i}`), 'e-D>et.A', 'r>et.B', 'et.S>s-S'], [-10, -60, 860, 520]],
      [2, 'bus', [['ra', 'boite:ROBINET-8', 300, 60], ['rb', 'boite:ROBINET-8', 300, 280], ['rc', 'boite:ROBINET-8', 300, 500], ['o1', 'boite:OU-8', 520, 170], ['o2', 'boite:OU-8', 700, 300],
        ['g1', 'et', 500, 470], ['g2', 'et', 500, 570], ['g3', 'et', 500, 670], ['u1', 'ou', 660, 520], ['u2', 'ou', 800, 620]],
      ['e-A>ra.D', 'e-PA>ra.P', 'e-B>rb.D', 'e-PB>rb.P', 'e-C>rc.D', 'e-PC>rc.P', 'ra.S>o1.A', 'rb.S>o1.B', 'o1.S>o2.A', 'rc.S>o2.B', 'o2.S>s-BUS',
        'e-PA>g1.A', 'e-PB>g1.B', 'e-PA>g2.A', 'e-PC>g2.B', 'e-PB>g3.A', 'e-PC>g3.B', 'g1>u1.A', 'g2>u1.B', 'u1>u2.A', 'g3>u2.B', 'u2>s-CONFLIT'], [-10, -60, 1120, 780]],
    ]);
    // la boîte BUS de l'enfant marche dans la page d'essai
    await aller(3);
    await toucherPiece('e-PA');
    await toucherPiece('e-PB');
    if (await p.evaluate(() => window.livre.app.plan.sim.lampe('s-CONFLIT')) !== 1) e.push('essai du bus : PA et PB levés, CONFLIT ne s\'allume pas');
  }
  if (id === 'memoire-vive') {
    await niveauxAvant(p, 'case');
    await jouerNiveaux(p, e, doigt, [
      [0, 'case', [['reg', 'boite:REGISTRE-8', 300, 100], ['rob', 'boite:ROBINET-8', 480, 230]], ['e-D>reg.D', 'e-E>reg.C', 'reg.Q>rob.D', 'e-L>rob.P', 'rob.S>s-S'], [-10, -60, 860, 520]],
      [1, 'ram4', [['so', 'separer2', 170, 60], ['dec', 'boite:DÉCODEUR', 320, 160], ...k4.map((i) => [`w${i}`, 'et', 480, 80 + 140 * i]), ...k4.map((i) => [`c${i}`, 'boite:CASE', 650, 80 + 140 * i]),
        ['o1', 'boite:OU-8', 840, 200], ['o2', 'boite:OU-8', 840, 470], ['o3', 'boite:OU-8', 1000, 330]],
      ['e-AD>so.A', 'so.1>dec.X', 'so.0>dec.Y', ...k4.flatMap((i) => [`dec.S${i}>w${i}.A`, `e-E>w${i}.B`, `w${i}>c${i}.E`, `e-D>c${i}.D`, `dec.S${i}>c${i}.L`]),
        'c0.S>o1.A', 'c1.S>o1.B', 'c2.S>o2.A', 'c3.S>o2.B', 'o1.S>o3.A', 'o2.S>o3.B', 'o3.S>s-S'], [-10, -60, 1200, 720]],
      [2, 'ram', ...ramGestes(4, 'RAM-4')],
    ]);
    // essayer la RAM de 16 cases : choisir la case 5, écrire 8, aller voir la case 9, revenir
    await aller(3);
    await clic('.appli [data-case="5"]');
    await clic('.appli [data-piece="e-D"] [data-bit="3"]');
    await clic('.appli [data-ecrire]');
    await clic('.appli [data-case="9"]');
    await clic('.appli [data-case="5"]');
    const r = await p.evaluate(() => ({ s: window.livre.app.ram.lire(), c: window.livre.app.ram.cases()[5], usine: !!window.livre.app.plan.sim.memoire('b') }));
    if (r.s !== 8 || r.c !== 8 || !(await reussi(p, 'ram-lire'))) e.push(`essai de la RAM : écrire 8 dans la case 5 puis la relire ne donne pas 8 (${JSON.stringify(r)})`);
    if (!r.usine) e.push('essai de la RAM : la RAM-16 de l\'enfant n\'est pas une mémoire rapide');
    await jouerNiveaux(p, e, doigt, [[4, 'ram64', ...ramGestes(6, 'RAM-16')], [5, 'ram256', ...ramGestes(8, 'RAM-64')]]);
    const lib = await p.evaluate(() => JSON.parse(localStorage.getItem('exploratheque.logique.v1')).boites['RAM-256']);
    if (!lib || !lib.modele || lib.scellee) e.push('RAM-256 : la boîte de l\'enfant n\'est pas rangée (avec son modèle de mémoire rapide)');
    await aller(6);
    await clic('.appli [data-remplir]');
    await clic('.appli .grande-ram [data-case="119"]');
    const g = await p.evaluate(() => ({ lu: window.livre.app.grande.lire(119), t: document.querySelector('.appli .phrase-lecture, .appli [aria-live]') && document.querySelector('.appli').textContent }));
    if (g.lu !== 255 || !/Case 119/.test(g.t) || !(await reussi(p, 'ram256-remplie'))) e.push(`grande mémoire : la case 119 (dans le cœur) ne contient pas 255 (${g.lu})`);
  }
  if (id === 'suivre-programme') {
    await niveauxAvant(p, 'cp');
    await jouerNiveaux(p, e, doigt, [
      [0, 'cp', [['add', 'boite:ADD-4', 300, 110], ['un', 'non', 180, 640], ['m1', 'boite:AIGUILLEUR-4', 480, 220], ['m2', 'boite:AIGUILLEUR-4', 660, 330], ['o1', 'ou', 300, 420], ['o2', 'ou', 480, 520], ['reg', 'boite:REGISTRE-4', 820, 480]],
        ['reg.Q>add.A', 'un>add.Re', 'add.S>m1.A', 'e-N>m1.B', 'e-S>m1.C', 'm1.S>m2.A', 'e-R>m2.C', 'm2.S>reg.D', 'e-A>o1.A', 'e-S>o1.B', 'o1>o2.A', 'e-R>o2.B', 'o2>reg.C', 'reg.Q>s-CP'], [-10, -60, 1060, 760]],
    ]);
    await aller(1);
    if (!/16 \+ 8 \+ 4 \+ 2/.test(await repondre(p, 'octet-30', 30, doigt))) e.push('octet d\'instruction : la comparaison n\'additionne pas les fils');
    if (!(await reussi(p, 'lire-instruction'))) e.push('octet d\'instruction : 0001 1110 ne se lit pas CHARGER 14');
    for (const k of [3, 2, 1]) await clic(`.appli [data-fil="${k}"]`);
    const x16 = await p.evaluate(() => window.livre.app.octet.x);
    if (x16 !== 16) e.push(`octet d'instruction : éteindre les fils 8, 4, 2 de 30 ne donne pas 16 (${x16})`);
    await jouerNiveaux(p, e, doigt, [
      [2, 'ri', [['reg', 'boite:REGISTRE-8', 330, 110], ['sp', 'separer8', 500, 170], ['hi', 'regrouper4', 640, 90], ['lo', 'regrouper4', 640, 300]],
        ['e-I>reg.D', 'e-C>reg.C', 'reg.Q>sp.A', ...k4.flatMap((i) => [`sp.${i}>lo.${i}`, `sp.${i + 4}>hi.${i}`]), 'hi>s-CODE', 'lo>s-ADR'], [-10, -60, 960, 520]],
    ]);
    await aller(3);
    for (let k = 0; k < 3; k++) await clic('.appli [data-suivante]');
    const c = await p.evaluate(async () => { const I = await import('./rayons/robots/logique/instructions.js'); return { cp: window.livre.app.chercher.cp, ri: window.livre.app.chercher.ri, attendu: I.PROGRAMME_EXEMPLE[2] }; });
    if (c.cp !== 3 || c.ri !== c.attendu || !(await reussi(p, 'chercher'))) e.push(`chercher : après 3 tics, CP devrait valoir 3 et RI l'octet de la case 2 (${JSON.stringify(c)})`);
  }
  if (id === 'unite-controle') {
    await aller(0);
    for (let k = 0; k < 3; k++) await clic('.appli [data-tic]');
    if (!(await reussi(p, 'trois-temps'))) e.push('trois temps : 3 tics ne font pas une instruction');
    await niveauxAvant(p, 'sequenceur');
    await jouerNiveaux(p, e, doigt, [
      [1, 'sequenceur', [['nr', 'non', 180, 60], ['o', 'ou', 180, 220], ['g1', 'et', 380, 60], ['g2', 'et', 380, 200], ['g3', 'et', 380, 330],
        ['b1', 'boite:BASCULE-D', 580, 60], ['b2', 'boite:BASCULE-D', 580, 200], ['ba', 'boite:BASCULE-D', 580, 340], ['o12', 'ou', 760, 470], ['t0', 'nonou', 760, 570]],
      ['e-R>nr.A', 't0>g1.A', 'nr>g1.B', 'g1>b1.D', 'b1.Q>g2.A', 'nr>g2.B', 'g2>b2.D', 'ba.Q>o.A', 'e-STOP>o.B', 'o>g3.A', 'nr>g3.B', 'g3>ba.D',
        'b1.Q>o12.A', 'b2.Q>o12.B', 'o12>t0.A', 'ba.Q>t0.B', 't0>s-T0', 'b1.Q>s-T1', 'b2.Q>s-T2', 'ba.Q>s-ARRÊT'], [-10, -60, 1060, 700]],
      [2, 'decodeur-instr', [['sc', 'separer4', 200, 100], ['lo', 'boite:DÉCODEUR', 370, 130], ['hi', 'boite:DÉCODEUR', 370, 430], ...k8.map((k) => [`g${k}`, 'et', 600, 143 + 80 * k])],
        ['e-CODE>sc.A', 'sc.1>lo.X', 'sc.0>lo.Y', 'sc.3>hi.X', 'sc.2>hi.Y', ...k8.flatMap((k) => [`lo.S${k % 4}>g${k}.A`, `hi.S${k >> 2}>g${k}.B`, `g${k}>s-${['STOP', 'CHARGER', 'RANGER', 'ADD', 'SOUS', 'SAUT', 'SAUTZ', 'AFF'][k]}`])], [-10, -60, 900, 800]],
    ]);
    // la table de commande : on coche ce que le chef doit allumer pendant T2, puis Vérifier
    await aller(3);
    const cocher = await p.evaluate(async () => {
      const E = await import('./rayons/robots/logique/emulateur.js');
      const t = window.livre.app.table;
      return t.lignes.filter((l) => !l.fixe).flatMap((l) => { const a = E.ucAttendu(l.e); return t.colonnes.filter((c) => a[c]).map((c) => `${l.id}|${c}`); });
    });
    for (const c of cocher) await clic(`.appli [data-cellule="${c}"]`);
    await clic('.appli [data-verifier-commande]');
    if (!(await p.evaluate(() => document.querySelector('.appli [data-verifier-commande]').disabled))) e.push('table de commande : on peut vérifier une deuxième fois');
    if (!(await reussi(p, 'table-commande'))) e.push(`table de commande : remplie au doigt, refusée (${(await p.textContent('.appli')).slice(-200)})`);
    await jouerNiveaux(p, e, doigt, [
      [4, 'uc', [['dc', 'boite:DÉCODEUR-CODE', 250, 560], ['o3', 'ou', 450, 230], ['a3', 'et', 450, 380], ['o1', 'ou', 450, 480], ['o2', 'ou', 590, 520], ['o4', 'ou', 590, 410],
        ['a2', 'et', 700, 223], ['a4', 'et', 720, 463], ['a1', 'et', 720, 560], ['pr', 'ou', 790, 143], ['rg', 'regrouper2', 760, 690], ['a5', 'et', 720, 783], ['a6', 'et', 720, 863], ['a7', 'et', 720, 943]],
      ['e-CODE>dc.CODE', 'dc.CHARGER>o1.A', 'dc.ADD>o1.B', 'o1>o2.A', 'dc.SOUS>o2.B', 'e-T2>a1.A', 'o2>a1.B', 'a1>s-EA', 'e-T0>pr.A', 'a1>pr.B', 'pr>s-PR',
        'dc.RANGER>o3.A', 'dc.AFF>o3.B', 'e-T2>a2.A', 'o3>a2.B', 'a2>s-PA', 'e-T0>s-EI', 'e-T0>s-AV',
        'dc.SAUTZ>a3.A', 'e-Z>a3.B', 'dc.SAUT>o4.A', 'a3>o4.B', 'e-T2>a4.A', 'o4>a4.B', 'a4>s-SA', 'dc.CHARGER>s-P', 'dc.SOUS>rg.0', 'rg>s-OP',
        'e-T2>a5.A', 'dc.RANGER>a5.B', 'a5>s-ER', 'e-T2>a6.A', 'dc.AFF>a6.B', 'a6>s-EE', 'e-T2>a7.A', 'dc.STOP>a7.B', 'a7>s-STOP'], [-10, -60, 1060, 1080]],
    ]);
  }
  if (id === 'processeur') {
    await aller(0);
    await clic('.appli [data-case="14"]');
    if (!/nombre <b>25<\/b>/.test(await p.innerHTML('.appli'))) e.push('une seule mémoire : toucher la case 14 ne dit pas « le nombre 25 »');
    await niveauxAvant(p, 'processeur');
    await jouerNiveaux(p, e, doigt, [
      [1, 'processeur', [['seq', 'boite:SÉQUENCEUR', 200, 330], ['uc', 'boite:UC', 450, 440], ['cp', 'boite:CP', 700, 140], ['ri', 'boite:RI', 700, 560], ['ad', 'boite:AIGUILLEUR-4', 950, 140],
        ['acu', 'boite:ACU', 950, 560], ['ram', 'boite:RAM-16', 1200, 140], ['bus', 'boite:BUS', 1200, 480], ['ecr', 'boite:REGISTRE-8', 1400, 700]],
      ['e-R>seq.R', 'e-R>cp.R', 'uc.STOP>seq.STOP', 'seq.T0>uc.T0', 'seq.T2>uc.T2', 'seq.ARRÊT>s-ARRÊT', 'ri.CODE>uc.CODE', 'acu.Z>uc.Z',
        'cp.CP>ad.B', 'ri.ADR>ad.A', 'seq.T0>ad.C', 'ad.S>ram.AD', 'ri.ADR>cp.N', 'uc.AV>cp.A', 'uc.SA>cp.S',
        'ram.S>bus.A', 'uc.PR>bus.PA', 'acu.ACC>bus.B', 'uc.PA>bus.PB', 'bus.BUS>ri.I', 'uc.EI>ri.C',
        'bus.BUS>acu.N', 'uc.OP>acu.OP', 'uc.P>acu.P', 'uc.EA>acu.E', 'bus.BUS>ram.D', 'uc.ER>ram.E', 'bus.BUS>ecr.D', 'uc.EE>ecr.C', 'ecr.Q>s-ÉCRAN', 'uc.EE>s-AFF'], [-10, -60, 1640, 820]],
    ]);
    // tic par tic : l'addition ; le processeur qui tourne est celui que l'enfant vient de construire
    await aller(2);
    if (!/12/.test(await repondre(p, 'tics-addition', 12, doigt))) e.push('tic par tic : la comparaison ne dit pas 12 tics');
    if (await p.evaluate(() => window.livre.app.cpu.usine)) e.push('tic par tic : le processeur construit au geste n\'est pas celui qui tourne');
    await clic('.appli [data-recommencer-cpu]');
    await clic('.appli [data-tic]'); await clic('.appli [data-tic]');
    const t2 = await p.evaluate(() => window.livre.app.cpu.etat);
    if (t2.phase !== 2 || !t2.signaux.PR || !t2.signaux.EA || t2.bus !== 25) e.push(`tic par tic : après 2 tics, on devrait exécuter CHARGER 14 (la RAM dit 25) (${JSON.stringify({ phase: t2.phase, bus: t2.bus })})`);
    if (!(await p.$('.appli .flux-cpu'))) e.push('tic par tic : le bus n\'est pas animé quand la RAM parle');
    for (let k = 0; k < 4; k++) await clic('.appli [data-instruction]');
    const fin = await p.evaluate(() => ({ arret: window.livre.app.cpu.etat.arret, affiches: window.livre.app.cpu.ordi.affiches }));
    if (!fin.arret || fin.affiches.join() !== '42') e.push(`tic par tic : l'addition devrait afficher 42 puis s'arrêter (${JSON.stringify(fin)})`);
    if ((await p.$$('.appli .chrono-logique .colonne-chrono')).length < 12) e.push('tic par tic : le chronogramme n\'a pas une colonne par tic');
    // la boucle : à fond, jusqu'à l'arrêt
    await aller(3);
    await repondre(p, 'rebours-affiches', 3, doigt);
    await p.selectOption('.appli [data-vitesse]', '3');
    await clic('.appli [data-jouer]');
    await p.waitForFunction(() => window.livre.app.cpu.etat.arret, null, { timeout: 5000 }).catch(() => {});
    const boucle = await p.evaluate(() => window.livre.app.cpu.ordi.affiches.join());
    if (boucle !== '3,2,1,0') e.push(`la boucle : le compte à rebours devrait afficher 3,2,1,0 (${boucle})`);
  }
  if (id === 'programmer-octets') {
    /** Écrire une case avec l'aide : instruction + case, ou un nombre */
    const ecrire = async (k, code, adr) => {
      await clic(`.appli [data-case="${k}"]`);
      await p.selectOption('.appli [data-instr]', String(code)); await p.waitForTimeout(80);
      if (adr !== undefined) { await p.selectOption('.appli [data-adr]', String(adr)); await p.waitForTimeout(80); }
    };
    await aller(1);
    for (const [k, c, a] of [[0, 1, 14], [1, 3, 15], [2, 7], [3, 0]]) await ecrire(k, c, a);
    await verifier(p, doigt, '[data-juger]');
    if (!(await reussi(p, 'defi-somme'))) e.push(`défi somme : le programme écrit au geste est refusé (${(await p.textContent('.appli .bulle-logique')) || ''})`);
    await clic('.appli [data-jouer]');
    await p.waitForFunction(() => window.livre.app.cpu.etat.arret, null, { timeout: 20000 }).catch(() => {});
    if ((await p.evaluate(() => window.livre.app.cpu.ordi.affiches.join())) !== '42') e.push('défi somme : le processeur n\'affiche pas 30 + 12 = 42');
    await aller(2);
    for (const [k, c, a] of [[0, 1, 15], [1, 7], [2, 6, 5], [3, 4, 14], [4, 5, 1], [5, 0]]) await ecrire(k, c, a);
    // la case 14 = 1 : en touchant le fil 1 de l'octet
    await clic('.appli [data-case="14"]'); await clic('.appli [data-bit="0"]');
    if ((await p.evaluate(() => window.livre.app.cpu.octets[14])) !== 1) e.push('éditeur : toucher le fil 1 n\'écrit pas 1 dans la case');
    // un nombre écrit au clavier
    await clic('.appli [data-case="15"]');
    await p.fill('.appli [data-nombre]', '4'); await p.dispatchEvent('.appli [data-nombre]', 'change'); await p.waitForTimeout(80);
    if ((await p.evaluate(() => window.livre.app.cpu.octets[15])) !== 4) e.push('éditeur : le nombre tapé n\'est pas rangé dans la case');
    await clic('.appli [data-base]');
    if ((await p.textContent('.appli [data-case="3"] td:nth-child(2)')).trim() !== '78') e.push('éditeur : « voir en décimal » ne montre pas 78 (SOUSTRAIRE 14)');
    await verifier(p, doigt, '[data-juger]');
    if (!(await reussi(p, 'defi-rebours'))) e.push(`défi compte à rebours : refusé (${(await p.textContent('.appli .bulle-logique')) || ''})`);
  }
  if (id === 'souris-processeur') {
    // le périphérique tout seul : AV + un tic
    await aller(0);
    await clic('.texte [data-action="montrer"]');
    const s0 = await p.evaluate(() => ({ c: window.livre.app.plan.sim.peripherique('b').c, vue: document.querySelector('.appli .lab5').dataset.case }));
    if (s0.c !== 2 || s0.vue !== '2') e.push(`périphérique : deux tics avec AV devraient amener la souris en C1 (${JSON.stringify(s0)})`);
    // les trois niveaux de l'étage, par de vrais gestes
    await niveauxAvant(p, 'decodeur-souris');
    await jouerNiveaux(p, e, doigt, [
      [2, 'decodeur-souris', [['sc', 'separer4', 200, 100], ['dec', 'boite:DÉCODEUR', 380, 120], ['n4', 'non', 330, 330], ['en', 'et', 480, 330], ...k4.map((k) => [`g${k}`, 'et', 620, 123 + 80 * k])],
        ['e-CODE>sc.A', 'sc.1>dec.X', 'sc.0>dec.Y', 'sc.2>n4.A', 'sc.3>en.A', 'n4>en.B', ...k4.flatMap((k) => [`dec.S${k}>g${k}.A`, `en>g${k}.B`, `g${k}>s-${['AVANCER', 'GAUCHE', 'DROITE', 'REGARDER'][k]}`])], [-10, -60, 900, 520]],
      [3, 'uc-souris', [['uc', 'boite:UC', 330, 330], ['ds', 'boite:DÉCODEUR-SOURIS', 330, 1000], ['a1', 'et', 600, 600], ['o1', 'ou', 760, 500], ['o2', 'ou', 760, 640], ['a2', 'et', 620, 1000], ['a3', 'et', 620, 1090], ['a4', 'et', 620, 1180]],
        ['e-CODE>uc.CODE', 'e-Z>uc.Z', 'e-T0>uc.T0', 'e-T2>uc.T2', 'e-CODE>ds.CODE', ...['PR', 'PA', 'EI', 'AV', 'SA', 'OP', 'ER', 'EE', 'STOP'].map((x) => `uc.${x}>s-${x}`),
          'e-T2>a1.A', 'ds.REGARDER>a1.B', 'uc.EA>o1.A', 'a1>o1.B', 'o1>s-EA', 'a1>s-PL', 'uc.P>o2.A', 'ds.REGARDER>o2.B', 'o2>s-P',
          'e-T2>a2.A', 'ds.AVANCER>a2.B', 'a2>s-MAV', 'e-T2>a3.A', 'ds.GAUCHE>a3.B', 'a3>s-MTG', 'e-T2>a4.A', 'ds.DROITE>a4.B', 'a4>s-MTD'], [-10, -60, 1060, 1340]],
      [4, 'processeur-souris', [['seq', 'boite:SÉQUENCEUR', 200, 330], ['uc', 'boite:UC-SOURIS', 450, 520], ['cp', 'boite:CP', 700, 140], ['ri', 'boite:RI', 700, 600], ['ad', 'boite:AIGUILLEUR-4', 950, 140],
        ['acu', 'boite:ACU', 950, 600], ['ram', 'boite:RAM-16', 1200, 140], ['bus', 'boite:BUS', 1200, 480], ['ecr', 'boite:REGISTRE-8', 1400, 760], ['lab', 'boite:LABYRINTHE', 950, 900]],
      ['e-R>seq.R', 'e-R>cp.R', 'uc.STOP>seq.STOP', 'seq.T0>uc.T0', 'seq.T2>uc.T2', 'seq.ARRÊT>s-ARRÊT', 'ri.CODE>uc.CODE', 'acu.Z>uc.Z',
        'cp.CP>ad.B', 'ri.ADR>ad.A', 'seq.T0>ad.C', 'ad.S>ram.AD', 'ri.ADR>cp.N', 'uc.AV>cp.A', 'uc.SA>cp.S',
        'ram.S>bus.A', 'uc.PR>bus.PA', 'acu.ACC>bus.B', 'uc.PA>bus.PB', 'bus.BUS>ri.I', 'uc.EI>ri.C',
        'bus.BUS>acu.N', 'uc.OP>acu.OP', 'uc.P>acu.P', 'uc.EA>acu.E', 'bus.BUS>ram.D', 'uc.ER>ram.E', 'bus.BUS>ecr.D', 'uc.EE>ecr.C', 'ecr.Q>s-ÉCRAN', 'uc.EE>s-AFF',
        'lab.S>bus.C', 'uc.PL>bus.PC', 'ri.ADR>lab.Q', 'uc.MAV>lab.AV', 'uc.MTG>lab.TG', 'uc.MTD>lab.TD'], [-10, -60, 1640, 1100]],
    ]);
    if (dossier) await p.screenshot({ path: `${dossier}/souris-processeur-monte-${doigt ? 'doigt' : 'souris'}.png` });
    // tic par tic : le processeur construit au geste conduit la souris au bout du couloir
    await aller(5);
    if (await p.evaluate(() => window.livre.app.cpu.usine)) e.push('tic par tic : le processeur labyrinthe construit au geste n\'est pas celui qui tourne');
    await clic('.appli [data-recommencer-cpu]');
    for (let k = 0; k < 2; k++) await clic('.appli [data-tic]');
    const t2 = await p.evaluate(() => window.livre.app.cpu.etat);
    if (t2.phase !== 2 || !t2.signaux.PL || !t2.signaux.EA || t2.bus !== 1) e.push(`tic par tic : REGARDER 3 (T2) devrait faire parler le labyrinthe (1 sur le bus) (${JSON.stringify({ phase: t2.phase, bus: t2.bus, PL: t2.signaux.PL })})`);
    await p.selectOption('.appli [data-vitesse]', '3');
    await clic('.appli [data-jouer]');
    await p.waitForFunction(() => window.livre.app.cpu.etat.arret, null, { timeout: 8000 }).catch(() => {});
    const fin = await p.evaluate(() => ({ aff: window.livre.app.cpu.ordi.affiches.join(), arrivee: document.querySelector('.appli .lab5').dataset.arrivee, pas: document.querySelector('.appli .lab5').dataset.pas }));
    if (fin.aff !== '0' || fin.arrivee !== 'true' || fin.pas !== '4') e.push(`tic par tic : la souris devrait arriver au fromage en 4 pas et afficher 0 (${JSON.stringify(fin)})`);
    // bonk : le programme continue
    await aller(6);
    if (!/2 pas et 1 bosse/.test(await repondre(p, 'bonk-pas', 2, doigt))) e.push('bonk : la comparaison ne dit pas 2 pas et 1 bosse');
    await p.selectOption('.appli [data-vitesse]', '3');
    await clic('.appli [data-jouer]');
    await p.waitForFunction(() => window.livre.app.cpu.etat.arret, null, { timeout: 8000 }).catch(() => {});
    const bonk = await p.evaluate(() => ({ bosses: document.querySelector('.appli .lab5').dataset.bosses, c: document.querySelector('.appli .lab5').dataset.case, arret: window.livre.app.cpu.etat.arret }));
    if (bonk.bosses !== '1' || bonk.c !== '12' || !bonk.arret) e.push(`bonk : une bosse, la souris en C3, et le programme va au bout (${JSON.stringify(bonk)})`);
  }
  if (id === 'programmer-processeur' || id === 'souris-programmer') {
    const SOURIS = id === 'souris-programmer';
    // l'enfant a fabriqué son processeur (tous les niveaux réussis avec les montages de référence) : c'est lui qui tourne
    await p.evaluate(async () => {
      const { SOLUTIONS } = await import('./rayons/robots/logique/solutions.js');
      const { NIVEAUX } = await import('./rayons/robots/logique/niveaux.js');
      const B = await import('./rayons/robots/logique/bibliotheque.js');
      const etat = B.charger();
      for (const n of NIVEAUX) B.reussirDans(etat, n, SOLUTIONS[n.id] ? SOLUTIONS[n.id]() : undefined);
      B.sauver(etat);
    });
    await p.reload({ waitUntil: 'networkidle' });
    if (await p.evaluate(() => window.livre.app.vue.usine)) e.push('atelier : le processeur fabriqué par l\'enfant n\'est pas celui qui tourne');
    if (!SOURIS) { await aller(0); await repondre(p, 'exemple-saut', 1, doigt); }
    if (!/TON processeur/.test(await p.textContent('.appli .ap-proc'))) e.push('atelier : il ne dit pas que c\'est TON processeur');
    const { SOLUTIONS_BLOCS: BLOCS_NOMBRES, SOLUTIONS_SOURIS } = await import('./robots-programmes-blocs.mjs');
    const SOLUTIONS_BLOCS = SOURIS ? SOLUTIONS_SOURIS : BLOCS_NOMBRES;
    const TEXTE_MENU = { COTE: { 0: 'devant', 1: 'à droite', 2: 'à gauche' } };
    const { assembler } = await import(require('node:url').pathToFileURL(require('node:path').join(__dirname, '../rayons/robots/logique/assembleur.js')).href);
    const A = 'window.livre.app';
    const tapper = async (x, y) => { if (doigt) await p.touchscreen.tap(x, y); else await p.mouse.click(x, y); await p.waitForTimeout(doigt ? 450 : 120); };
    /** Touche un bloc de la réserve (sur son texte, à gauche) : il se pose sous le bloc choisi */
    /** Toucher un bloc du programme (sur son bord gauche, pas sur un menu) pour le choisir */
    const choisirBloc = async (idBloc) => {
      for (let essai = 0; essai < 3; essai++) {
        if (await p.evaluate(`${A}.ws.ab.selection && ${A}.ws.ab.selection.id === ${JSON.stringify(idBloc)}`)) return;
        const r = await p.evaluate(`(() => { const ws = ${A}.ws; const b = ws.getBlockById(${JSON.stringify(idBloc)}); const sc = document.querySelector('.appli .ap-blocs .ab-scene').getBoundingClientRect();
          let z = b.getSvgRoot().getBoundingClientRect(); const dy = z.top + 14 > sc.bottom - 30 ? sc.bottom - 60 - z.top : z.top < sc.top + 10 ? sc.top + 30 - z.top : 0;
          if (dy) { ws.scroll(ws.scrollX, ws.scrollY + dy); z = b.getSvgRoot().getBoundingClientRect(); } return { x: z.left + 8, y: z.top + 14 }; })()`);
        await tapper(r.x, r.y);
        await p.waitForTimeout(doigt ? 250 : 0);
      }
      throw new Error('le bloc d\'avant ne se laisse pas choisir');
    };
    const poserBloc = async (type) => {
      const avant = await p.evaluate(`${A}.ws.getAllBlocks(false).length`);
      let defile = 0;
      for (let essai = 0; essai < 3; essai++) {
        const r = await p.evaluate(`(() => { const f = ${A}.ws.getFlyout(); const b = f.getWorkspace().getTopBlocks(false).find((x) => x.type === ${JSON.stringify(type)});
          if (!b) return null; const z = b.getSvgRoot().getBoundingClientRect(); const s = document.querySelector('.appli .ap-blocs .ab-scene').getBoundingClientRect();
          return { x: z.left + 10, y: z.top + Math.min(z.height / 2, 18), haut: Math.max(0, s.top), bas: Math.min(innerHeight, s.bottom) }; })()`);
        if (!r) throw new Error(`réserve : pas de bloc ${type}`);
        if (r.y < r.haut + 4 || r.y > r.bas - 30) { // hors de la réserve visible : on la fait défiler (molette)
          await p.mouse.move(r.x + 30, (r.haut + r.bas) / 2);
          await p.mouse.wheel(0, r.y > r.bas - 30 ? Math.min(400, r.y - r.bas + 120) : -Math.min(400, r.haut - r.y + 120));
          await p.waitForTimeout(200); essai--; if (++defile > 12) throw new Error(`réserve : ${type} introuvable en faisant défiler`); continue;
        }
        const avantSel = await p.evaluate(`${A}.ws.ab.selection && ${A}.ws.ab.selection.id`);
        await tapper(r.x, r.y);
        if (await p.evaluate(`${A}.ws.getAllBlocks(false).length`) > avant) {
          const pose = await p.evaluate(`(() => { const b = ${A}.ws.ab.selection; const pr = b && b.getPreviousBlock(); return { type: b && b.type, sous: pr && pr.id }; })()`);
          if (pose.type !== type || pose.sous !== avantSel) throw new Error(`toucher ${type} a posé ${pose.type} ${pose.sous === avantSel ? 'au bon endroit' : 'au mauvais endroit'}`);
          return;
        }
      }
      throw new Error(`réserve : toucher ${type} ne pose rien`);
    };
    /** Change un champ du bloc choisi par le geste : menu (toucher puis choisir) ou nombre (toucher puis taper) */
    const regler = async (idBloc, champ, valeur) => {
      for (let essai = 0; essai < 3; essai++) {
        // le champ doit être visible dans l'espace des blocs : sinon on décale la vue (comme en glissant le fond)
        const r = await p.evaluate(`(() => { const ws = ${A}.ws; const b = ws.getBlockById(${JSON.stringify(idBloc)}); const f = b.getField(${JSON.stringify(champ)}); if (String(f.getValue()) === ${JSON.stringify(String(valeur))}) return null;
          const sc = document.querySelector('.appli .ap-blocs .ab-scene').getBoundingClientRect(); let z = f.getSvgRoot().getBoundingClientRect();
          const dx = z.right > sc.right - 24 ? sc.right - 40 - z.right : 0, dy = z.bottom > sc.bottom - 24 ? sc.bottom - 40 - z.bottom : z.top < sc.top + 10 ? sc.top + 30 - z.top : 0;
          if (dx || dy) { ws.scroll(ws.scrollX + dx, ws.scrollY + dy); z = f.getSvgRoot().getBoundingClientRect(); }
          return { x: z.left + z.width / 2, y: z.top + z.height / 2 }; })()`);
        if (!r) return;
        await tapper(r.x, r.y);
        if (champ === 'VALEUR') {
          const ed = p.locator('.blocklyHtmlInput');
          if (await ed.count()) { await ed.fill(String(valeur)); await ed.press('Enter'); await p.waitForTimeout(150); }
        } else {
          const texte = (TEXTE_MENU[champ] || {})[valeur] ?? String(valeur);
          const item = p.locator('.blocklyDropDownDiv .blocklyMenuItem', { hasText: new RegExp(`^${texte}$`) }).first();
          if (await item.isVisible().catch(() => false)) { if (doigt) await item.tap(); else await item.click(); }
          await p.waitForTimeout(doigt ? 650 : 120);
        }
        await p.keyboard.press('Escape').catch(() => {});
      }
      const v = await p.evaluate(`String(${A}.ws.getBlockById(${JSON.stringify(idBloc)}).getFieldValue(${JSON.stringify(champ)}))`);
      if (v !== String(valeur)) throw new Error(`le champ ${champ} vaut ${v} au lieu de ${valeur} après le geste`);
    };
    const pages = SOURIS ? { couloir: 1, virage: 2, 'main-droite': 3, compter: 4 } : { compter: 1, somme: 2, liste: 3, multiplier: 4, rebours: 5 };
    for (const [defi, k] of Object.entries(pages)) {
      await aller(k);
      await p.evaluate(`document.querySelector('.appli .ap-blocs').scrollIntoView({ block: 'start' })`);
      const depart = SOURIS ? {} : await p.evaluate(async (d) => { const { DEFIS } = await import('./rayons/robots/logique/emulateur.js'); return DEFIS[d].depart; }, defi);
      try {
        let dernier = await p.evaluate(`${A}.ws.ab.selection.id`);
        for (const l of SOLUTIONS_BLOCS[defi]) {
          if (l.type === 'p_donnee' && depart[l.CASE] === l.VALEUR) continue; // déjà là au départ du défi
          await choisirBloc(dernier); // (un toucher de menu raté a pu choisir un autre bloc : on retouche le dernier posé)
          await poserBloc(l.type);
          const idBloc = await p.evaluate(`${A}.ws.ab.selection.id`);
          dernier = idBloc;
          for (const c of ['VALEUR', 'CASE', 'ETIQ', 'COTE']) if (c in l) await regler(idBloc, c, l[c]);
          if (process.env.BAVARD) console.log(defi, l.type, await p.evaluate(`${A}.lignes.map((x) => x.type.slice(2) + (x.CASE ?? x.ETIQ ?? '')).join(' ')`));
        }
      } catch (x) { e.push(`défi ${defi} : ${x.message.split('\n')[0]}`); continue; }
      const voulu = assembler(SOLUTIONS_BLOCS[defi]).octets;
      const obtenu = await p.evaluate(`${A}.traduction.octets`);
      if (voulu.join() !== obtenu.join()) e.push(`défi ${defi} : les blocs posés au geste donnent ${obtenu.join(',')} au lieu de ${voulu.join(',')}`);
      await p.evaluate(`document.querySelector('.appli [data-juger]').scrollIntoView({ block: 'center' })`);
      await verifier(p, doigt, '[data-juger]');
      if (!(await reussi(p, `defi-${defi}`))) e.push(`défi ${defi} : le programme posé au geste est refusé (${(await p.textContent('.appli .ap-verdict')) || ''})`);
      if (doigt && dossier) await p.screenshot({ path: `${dossier}/geste-${SOURIS ? 'souris-' : ''}${defi}.png` });
    }
    if (SOURIS) {
      // la main droite tourne sur le processeur labyrinthe de l'enfant, dans un labyrinthe parfait tiré au hasard (🎲)
      await aller(5);
      await p.evaluate(() => document.querySelector('.appli .ap-blocs').scrollIntoView({ block: 'start' }));
      const W = await p.evaluate(async (l) => { const A = await import('./rayons/robots/logique/assembleur.js'); window.livre.app.charger(l); return A.assembler(l).octets; }, SOLUTIONS_BLOCS['main-droite']);
      await p.evaluate(() => document.querySelector('.appli [data-autre-plan]').scrollIntoView({ block: 'center' }));
      await clic('.appli [data-autre-plan]');
      const nPlans = await p.evaluate(() => document.querySelectorAll('.appli [data-choix-plan] option').length);
      if (nPlans < 11) e.push(`mode libre : 🎲 n'ajoute pas de labyrinthe au menu (${nPlans})`);
      await p.selectOption('.appli [data-vitesse]', '3');
      await clic('.appli [data-jouer]');
      await p.waitForFunction(() => window.livre.app.vue.etat.arret, null, { timeout: 30000 }).catch(() => {});
      const fin = await p.evaluate(() => ({ arrivee: document.querySelector('.appli .lab5').dataset.arrivee, bosses: document.querySelector('.appli .lab5').dataset.bosses, arret: window.livre.app.vue.etat.arret, usine: window.livre.app.vue.usine }));
      if (fin.arrivee !== 'true' || fin.bosses !== '0' || !fin.arret || fin.usine) e.push(`main droite sur le processeur de l'enfant, labyrinthe 🎲 : ${JSON.stringify(fin)} (${W.length} octets)`);
      if (dossier) { await p.evaluate(() => document.querySelector('.appli .lab5').scrollIntoView({ block: 'center' })); await p.screenshot({ path: `${dossier}/souris-main-droite-${doigt ? 'doigt' : 'souris'}.png` }); }
      // le menu des labyrinthes : en choisir un autre remet la souris au départ
      await p.selectOption('.appli [data-choix-plan]', '3');
      await p.waitForTimeout(150);
      const dep = await p.evaluate(() => ({ c: document.querySelector('.appli .lab5').dataset.case, pas: document.querySelector('.appli .lab5').dataset.pas }));
      if (dep.c !== '12' && dep.c !== '0') e.push(`menu des labyrinthes : la souris n'est pas revenue au départ (${JSON.stringify(dep)})`);
      // un mauvais programme : le juge montre le labyrinthe où ça rate
      await aller(3);
      await p.evaluate(async (l) => { window.livre.app.charger(l); }, SOLUTIONS_BLOCS.virage);
      await p.evaluate(() => document.querySelector('.appli [data-juger]').scrollIntoView({ block: 'center' }));
      await verifier(p, doigt, '[data-juger]');
      const v = await p.evaluate(() => ({ verdict: document.querySelector('.appli .ap-verdict').textContent, choix: document.querySelector('.appli [data-choix-plan]').value }));
      if (!/Dans le labyrinthe \d+ sur/.test(v.verdict) || v.choix === '') e.push(`juge : un programme faux ne dit pas dans quel labyrinthe (${JSON.stringify(v)})`);
      return e;
    }
    // le compte à rebours tourne sur le processeur de l'enfant : l'afficheur 7 segments descend jusqu'à 0
    await p.selectOption('.appli [data-vitesse]', '3');
    await clic('.appli [data-jouer]');
    await p.waitForFunction(() => window.livre.app.vue.etat.arret, null, { timeout: 20000 }).catch(() => {});
    const fin = await p.evaluate(() => ({ aff: window.livre.app.vue.ordi.affiches.join(), dernier: window.livre.app.sorties.dernier, segs: document.querySelectorAll('.appli .chiffre-7[data-chiffre="2"] .segment.un').length, leds: document.querySelectorAll('.appli .led-sortie.un').length, ecran: document.querySelector('.appli .petit-ecran').textContent }));
    if (fin.aff !== '5,4,3,2,1,0' || fin.dernier !== 0 || fin.segs !== 6 || fin.leds !== 0 || !/> 0/.test(fin.ecran)) e.push(`compte à rebours sur le processeur : ${JSON.stringify(fin)}`);
    if (dossier) { await p.evaluate(() => document.querySelector('.appli .sorties-cpu').scrollIntoView({ block: 'start' })); await p.screenshot({ path: `${dossier}/rebours-${doigt ? 'doigt' : 'souris'}.png` }); }
    // le lien bloc ↔ case : toucher une case choisit son bloc ; choisir un bloc allume sa case
    await aller(0);
    await p.evaluate(() => document.querySelector('.appli .ap-ram').scrollIntoView({ block: 'center' }));
    await clic('.appli .ap-ram tr[data-case="2"]');
    const lie = await p.evaluate(() => { const a = window.livre.app; const s = a.ws.ab.selection; return { type: s && s.type, id: s && s.id, attendu: a.traduction.cases[2].id, ligne: !!document.querySelector('.appli .ap-ram tr.liee[data-case="2"]'), lien: document.querySelector('.appli .ap-lien').textContent }; });
    if (lie.type !== 'p_aller' || lie.id !== lie.attendu || !lie.ligne || !/case 2/.test(lie.lien)) e.push(`lien case → bloc : ${JSON.stringify(lie)}`);
    // un bloc de trop dans le programme : le compteur de cases baisse, la mémoire change en direct
    const libres = await p.evaluate(() => window.livre.app.traduction.libres);
    await p.evaluate(() => document.querySelector('.appli .ap-blocs').scrollIntoView({ block: 'start' }));
    await poserBloc('p_afficher');
    const apres = await p.evaluate(() => ({ libres: window.livre.app.traduction.libres, c3: window.livre.app.traduction.octets[3] }));
    if (apres.libres !== libres - 1 || apres.c3 !== 0x70) e.push(`traduction en direct : un « afficher » posé sous « aller à » (case 3) → ${JSON.stringify(apres)}`);
  }
  if (id === 'du-bloc-au-binaire') {
    await aller(0);
    await clic('.appli [data-case="14"]');
    if (!/donnée 7/.test(await p.textContent('.appli .phrase-cpu'))) e.push('trois langues : toucher la case 14 ne dit pas que c\'est la donnée 7');
    if (!(await p.$('.appli .ligne-trad.ici[data-ligne="7"]'))) e.push('trois langues : le bloc de la case 14 ne s\'allume pas');
    // l'assembleur pas à pas : deux passages, jusqu'au bout
    await aller(1);
    await repondre(p, 'carnet-fin', 5, doigt);
    await clic('.appli [data-debut-pas]');
    const total = await p.evaluate(() => window.livre.app.pas.total);
    for (let k = 0; k < total; k++) await clic('.appli [data-pas]');
    const mem = await p.evaluate(() => [...document.querySelectorAll('.appli .traduction-pas > div:last-child .ligne-trad.faite')].length);
    if (mem !== 7) e.push(`assembleur pas à pas : ${mem} cases écrites au lieu de 7`);
    if (!/fin = case 5/.test(await p.textContent('.appli .traduction-pas'))) e.push('assembleur pas à pas : le carnet n\'a pas « fin = case 5 »');
    if (!(await p.evaluate(() => document.querySelector('.appli [data-pas]').disabled))) e.push('assembleur pas à pas : on peut encore avancer après la fin');
    await aller(2);
    await clic('.appli [data-langage="1"]');
    if (!/4 instructions/.test(await p.textContent('.appli'))) e.push('compilateur : « x = a + b − c » ne donne pas 4 instructions');
    // la fin du chantier : tout réussi → l'arbre est vert, et « Montre-moi » le remonte jusqu'en haut
    await p.evaluate(async () => {
      const { NIVEAUX } = await import('./rayons/robots/logique/niveaux.js');
      const B = await import('./rayons/robots/logique/bibliotheque.js');
      const { majLivre } = await import('./commun/progression.js');
      const etat = B.charger(); for (const n of NIVEAUX) etat.reussis[n.id] = 1; B.sauver(etat);
      majLivre('robots/programmer-processeur', () => ({ reussites: Object.fromEntries(['compter', 'somme', 'liste', 'multiplier', 'rebours'].map((d) => [`defi-${d}`, true])) }));
    });
    await aller(0); await aller(3);
    if (!/Tout l'arbre est vert/.test(await p.textContent('.appli [data-bilan]'))) e.push('fin : tout réussi, mais le bilan ne dit pas que l\'arbre est vert');
    const n = await p.$$eval('.appli .arbre-fin .etage-logique', (x) => [x.length, x.filter((y) => y.classList.contains('couronne')).length]);
    if (n[0] !== 8 || n[1] !== 8) e.push(`fin : ${n[1]} étages verts sur ${n[0]} (8 attendus, du transistor au programme)`);
    await clic('.texte [data-action="montrer"]');
    await p.waitForFunction(() => document.querySelector('.texte [data-quand="voyage"]') && !document.querySelector('.texte [data-quand="voyage"]').classList.contains('cache'), null, { timeout: 15000 }).catch(() => e.push('fin : « Montre-moi » ne monte pas jusqu\'au programme'));
    if (dossier) await p.screenshot({ path: `${dossier}/fin-${doigt ? 'doigt' : 'souris'}.png` });
  }
  if (id === 'processeur-v2') {
    // le CP de 8 fils, construit au geste
    await niveauxAvant(p, 'cp8');
    await jouerNiveaux(p, e, doigt, [[2, 'cp8', [['add', 'boite:ADD-8', 330, 90], ['un', 'non', 200, 250], ['m1', 'boite:AIGUILLEUR-8', 520, 170], ['m2', 'boite:AIGUILLEUR-8', 690, 260],
      ['reg', 'boite:REGISTRE-8', 640, 470], ['o1', 'ou', 230, 420], ['o2', 'ou', 400, 470]],
    ['reg.Q>add.A', 'un>add.Re', 'add.S>m1.A', 'e-N>m1.B', 'e-S>m1.C', 'm1.S>m2.A', 'e-R>m2.C', 'm2.S>reg.D', 'e-A>o1.A', 'e-S>o1.B', 'o1>o2.A', 'e-R>o2.B', 'o2>reg.C', 'reg.Q>s-CP'], [-10, -60, 1000, 640]]]);
    if (dossier) await p.screenshot({ path: `${dossier}/v2-cp8-${doigt ? 'doigt' : 'souris'}.png` });
    // le processeur v2 : le montage de référence posé dans le niveau, jugé par le bouton ✅
    await niveauxAvant(p, 'processeur2');
    await aller(13);
    await p.evaluate(async () => { const { SOLUTIONS } = await import('./rayons/robots/logique/solutions.js'); window.livre.app.niveau.plan.charger(SOLUTIONS.processeur2()); });
    await verifier(p, doigt);
    if (!(await reussi(p, 'processeur2'))) e.push(`processeur v2 : le montage de référence est refusé (${(await p.textContent('.resultat-logique')).slice(0, 160)})`);
    // tic par tic : la pile, à fond, avec le processeur que l'on vient de réussir
    const aFond = async () => { const sel = p.locator('.appli [data-vitesse]').first(); await sel.selectOption('3'); await clic('.appli [data-jouer]'); await p.waitForFunction(() => /Arrêté/.test(document.querySelector('.appli .phrase-cpu').textContent), null, { timeout: 20000 }); };
    await aller(14);
    if (!/ton processeur v2/.test(await p.textContent('.appli svg.dessin-cpu2'))) e.push('tic par tic v2 : ce n\'est pas le processeur de l\'enfant qui tourne');
    await aFond();
    if (!/3, 2, 1, 7, 7/.test((await p.textContent('.appli .affiches-cpu')).replace(/\s+/g, ' '))) e.push(`tic par tic v2 (pile) : n'affiche pas 3, 2, 1, 7, 7 (${await p.textContent('.appli .affiches-cpu')})`);
    await aller(15);
    await aFond();
    const lab = await p.evaluate(() => ({ ...document.querySelector('.appli .lab2').dataset }));
    if (lab.passages !== '20' || lab.marquees !== '25' || lab.parfait !== 'false') e.push(`tic par tic v2 (couloirs) : 20 passages, 25 marques, pas parfait attendus (${JSON.stringify(lab)})`);
    if (dossier) { await p.evaluate(() => document.querySelector('.appli .lab2').scrollIntoView({ block: 'center' })); await p.screenshot({ path: `${dossier}/v2-couloirs-${doigt ? 'doigt' : 'souris'}.png` }); }
    // la case 210 + X et la pile d'assiettes : l'hypothèse, puis l'appli
    await aller(3);
    await repondre(p, 'case-x', 40, doigt);
    if (!/ACC prend <b>40<\/b>/.test(await p.innerHTML('.appli'))) e.push('case a + X : X = 3 ne lit pas 40');
    await aller(7);
    await repondre(p, 'pile-depiler', 3, doigt);
    if (!/ACC = <b>3<\/b>/.test(await p.innerHTML('.appli'))) e.push('pile : après 3 EMPILER et 1 DÉPILER, ACC ne vaut pas 3');
    // le dé et le labyrinthe-2 tout seuls
    await aller(6); await clic('.texte [data-action="montrer"]');
    const t = await p.textContent('.appli .affiches-cpu');
    if ((t.match(/\d+/g) || []).length < 7) e.push(`dé : Montre-moi devrait montrer 6 tirages (${t})`);
    await aller(10); await clic('.texte [data-action="montrer"]');
    const l2 = await p.evaluate(() => ({ ...document.querySelector('.appli .lab2').dataset }));
    if (l2.passages !== '1') e.push(`labyrinthe-2 : Montre-moi devrait casser un mur (${JSON.stringify(l2)})`);
  }
  if (id === 'processeur-generateur') {
    const A = 'window.livre.app';
    const tapper = async (x, y) => { if (doigt) await p.touchscreen.tap(x, y); else await p.mouse.click(x, y); await p.waitForTimeout(doigt ? 450 : 120); };
    const SCENE = '.appli .ap-blocs .ab-scene';
    const choisirBloc = async (idBloc) => {
      for (let essai = 0; essai < 3; essai++) {
        if (await p.evaluate(`${A}.ws.ab.selection && ${A}.ws.ab.selection.id === ${JSON.stringify(idBloc)}`)) return;
        const r = await p.evaluate(`(() => { const ws = ${A}.ws; const b = ws.getBlockById(${JSON.stringify(idBloc)}); const sc = document.querySelector('${SCENE}').getBoundingClientRect();
          let z = b.getSvgRoot().getBoundingClientRect(); const dy = z.top + 14 > sc.bottom - 30 ? sc.bottom - 60 - z.top : z.top < sc.top + 10 ? sc.top + 30 - z.top : 0;
          if (dy) { ws.scroll(ws.scrollX, ws.scrollY + dy); z = b.getSvgRoot().getBoundingClientRect(); } return { x: z.left + 6, y: z.top + 12 }; })()`);
        await tapper(r.x, r.y);
      }
      throw new Error('un bloc du programme ne se laisse pas choisir');
    };
    /** Toucher dans la réserve le bloc de ce type (et ces menus) : il se pose sous le bloc choisi, ou dans son C vide */
    const poserGen = async (type, champs = {}) => {
      const avant = await p.evaluate(`${A}.ws.getAllBlocks(false).length`);
      for (let essai = 0, defile = 0; essai < 3; essai++) {
        const r = await p.evaluate(`(() => { const f = ${A}.ws.getFlyout(); const ch = ${JSON.stringify(champs)};
          const b = f.getWorkspace().getTopBlocks(false).find((x) => x.type === ${JSON.stringify(type)} && Object.entries(ch).every(([k, v]) => x.getFieldValue(k) === v));
          if (!b) return null; const z = b.getSvgRoot().getBoundingClientRect(); const s = document.querySelector('${SCENE}').getBoundingClientRect();
          return { x: z.left + 8, y: z.top + Math.min(z.height / 2, 16), haut: Math.max(0, s.top), bas: Math.min(innerHeight, s.bottom) }; })()`);
        if (!r) throw new Error(`réserve : pas de bloc ${type} ${JSON.stringify(champs)}`);
        if (r.y < r.haut + 4 || r.y > r.bas - 30) {
          await p.mouse.move(r.x + 30, (r.haut + r.bas) / 2);
          await p.mouse.wheel(0, r.y > r.bas - 30 ? Math.min(400, r.y - r.bas + 120) : -Math.min(400, r.haut - r.y + 120));
          await p.waitForTimeout(200); essai--; if (++defile > 12) throw new Error(`réserve : ${type} introuvable`); continue;
        }
        await tapper(r.x, r.y);
        if (await p.evaluate(`${A}.ws.getAllBlocks(false).length`) > avant) { await p.keyboard.press('Escape').catch(() => {}); return p.evaluate(`${A}.ws.ab.selection.id`); }
      }
      throw new Error(`réserve : toucher ${type} ne pose rien`);
    };
    const TEXTES = { grille: 'grille', case: 'case courante', 'reste-non-visitees': 'a encore des cases non visitées', 'pas-visitee': 'n\'est pas visitée' };
    const regler = async (idBloc, champ, valeur) => {
      for (let essai = 0; essai < 3; essai++) {
        const r = await p.evaluate(`(() => { const ws = ${A}.ws; const f = ws.getBlockById(${JSON.stringify(idBloc)}).getField(${JSON.stringify(champ)}); if (f.getValue() === ${JSON.stringify(valeur)}) return null;
          const sc = document.querySelector('${SCENE}').getBoundingClientRect(); let z = f.getSvgRoot().getBoundingClientRect();
          const dx = z.right > sc.right - 24 ? sc.right - 40 - z.right : 0, dy = z.bottom > sc.bottom - 24 ? sc.bottom - 40 - z.bottom : z.top < sc.top + 10 ? sc.top + 30 - z.top : 0;
          if (dx || dy) { ws.scroll(ws.scrollX + dx, ws.scrollY + dy); z = f.getSvgRoot().getBoundingClientRect(); }
          return { x: z.left + z.width / 2, y: z.top + z.height / 2 }; })()`);
        if (!r) return;
        await tapper(r.x, r.y);
        const item = p.locator('.blocklyDropDownDiv .blocklyMenuItem', { hasText: TEXTES[valeur] }).first();
        if (await item.count()) { await item.scrollIntoViewIfNeeded().catch(() => {}); await p.waitForTimeout(100); if (doigt) await item.tap(); else await item.click(); }
        await p.waitForTimeout(doigt ? 600 : 150);
        await p.keyboard.press('Escape').catch(() => {});
      }
      throw new Error(`le menu ${champ} ne passe pas à ${valeur}`);
    };
    // la promenade au hasard, posée bloc par bloc au geste
    await aller(4);
    await clic('.appli [data-effacer]');
    await p.evaluate(() => document.querySelector('.appli .ap-blocs').scrollIntoView({ block: 'start' }));
    try {
      await choisirBloc(await p.evaluate(`${A}.ws.getTopBlocks(true)[0].id`));
      await poserGen('g_aller', { LIEU: 'depart' });
      await poserGen('g_marquer');
      const tq = await poserGen('g_tant_que');
      await regler(tq, 'SUJET', 'grille'); await regler(tq, 'COND', 'reste-non-visitees');
      await choisirBloc(tq);
      await poserGen('g_aller', { LIEU: 'voisin' });
      const si = await poserGen('g_si');
      await regler(si, 'SUJET', 'case'); await regler(si, 'COND', 'pas-visitee');
      await choisirBloc(si);
      await poserGen('g_casser', { MUR: 'avant' });
      await poserGen('g_marquer');
    } catch (x) { e.push(`promenade au geste : ${x.message.split('\n')[0]}`); }
    const { SOLUTIONS_GEN } = await import('./robots-programmes-generateur.mjs');
    const voulu = await p.evaluate(async (j) => { const C = await import('./rayons/robots/logique/compilateur.js'); return C.compiler2(j).octets.join(); }, SOLUTIONS_GEN['aldous-broder']());
    if ((await p.evaluate(`${A}.compilation.octets.join()`)) !== voulu) e.push('promenade au geste : les blocs posés ne donnent pas le code machine de la méthode officielle');
    await p.evaluate(() => document.querySelector('.appli [data-juger]').scrollIntoView({ block: 'center' }));
    await verifier(p, doigt, '[data-juger]');
    if (!(await reussi(p, 'gen-aldous-broder'))) e.push(`promenade au geste : refusée (${await p.textContent('.appli .ap-verdict')})`);
    if (dossier) await p.screenshot({ path: `${dossier}/gen-promenade-${doigt ? 'doigt' : 'souris'}.png` });
    // elle tourne sur le processeur v2, à fond : un labyrinthe parfait
    await p.selectOption('.appli [data-vitesse]', '3');
    await clic('.appli [data-jouer]');
    await p.waitForFunction(() => window.livre.app.vue.etat.arret, null, { timeout: 30000 }).catch(() => {});
    const lab = await p.evaluate(() => ({ ...document.querySelector('.appli .lab2').dataset, instr: document.querySelector('.appli .atelier-gen').dataset.instructions }));
    if (lab.parfait !== 'true' || lab.passages !== '24' || !(+lab.instr > 1000)) e.push(`promenade sur le processeur : ${JSON.stringify(lab)}`);
    if (dossier) { await p.evaluate(() => document.querySelector('.appli .lab2').scrollIntoView({ block: 'center' })); await p.screenshot({ path: `${dossier}/gen-promenade-lab-${doigt ? 'doigt' : 'souris'}.png` }); }
    // Trémaux : la solution chargée, jugée, puis le chemin surligné
    await aller(6);
    await p.evaluate((j) => window.livre.app.charger(j), SOLUTIONS_GEN.tremaux());
    await p.evaluate(() => document.querySelector('.appli [data-juger]').scrollIntoView({ block: 'center' }));
    await verifier(p, doigt, '[data-juger]');
    if (!(await reussi(p, 'gen-tremaux'))) e.push(`Trémaux : refusé (${await p.textContent('.appli .ap-verdict')})`);
    await p.selectOption('.appli [data-vitesse]', '3');
    await clic('.appli [data-jouer]');
    await p.waitForFunction(() => window.livre.app.vue.etat.arret, null, { timeout: 30000 }).catch(() => {});
    if (!(await p.$('.appli .lab2 .lab5-case.chemin'))) e.push('Trémaux : le chemin n\'est pas surligné à la fin');
    if (dossier) { await p.evaluate(() => document.querySelector('.appli .lab2').scrollIntoView({ block: 'center' })); await p.screenshot({ path: `${dossier}/gen-tremaux-${doigt ? 'doigt' : 'souris'}.png` }); }
    // un programme faux : le juge le dit, et montre la graine où ça rate
    await aller(2);
    await clic('.appli [data-effacer]');
    // un programme vide : la prédiction ne se verrouille pas (rien à juger), le livre dit pourquoi
    await clic('.appli [data-juger]');
    await clic('.appli .pred-juge .hyp-verrou');
    if (await p.$('.appli .pred-juge .hyp-comparaison')) e.push('arbre binaire : un programme vide est jugé');
    if (!/vide/.test(await p.evaluate(() => document.body.innerText))) e.push('arbre binaire : un programme vide n\'est pas signalé');
    // le compteur d'instructions : 4 barres
    await aller(7);
    if ((await p.$$('.appli .barre-compteur')).length !== 4) e.push('compteur : il manque des barres');
    await repondre(p, 'methode-plus-chere', 'backtracker', doigt);
    if (dossier) { await p.evaluate(() => document.querySelector('.appli .gen-graphe').scrollIntoView({ block: 'start' })); await p.screenshot({ path: `${dossier}/gen-compteur-${doigt ? 'doigt' : 'souris'}.png` }); }
    // le lien bloc ↔ instructions : toucher une instruction choisit son bloc
    await aller(0);
    await clic('.appli .listing-gen li[data-adresse="8"]');
    const lie = await p.evaluate(() => ({ type: window.livre.app.ws.ab.selection && window.livre.app.ws.ab.selection.type, n: document.querySelectorAll('.appli .listing-gen li.liee').length }));
    if (lie.type !== 'g_pour_chaque' || lie.n !== 10) e.push(`lien instruction → bloc : ${JSON.stringify(lie)}`);
    // « ⚙️ Voir en code machine » dans l'atelier à blocs des labyrinthes (grille 5 × 5), puis le lien vers ce livre
    const base = p.url().split('/livre.html')[0];
    await p.goto(`${base}/livre.html?l=labyrinthes/atelier-blocs&programme=backtracker`, { waitUntil: 'networkidle' });
    await p.waitForTimeout(600);
    await p.locator('.ab-taille').first().selectOption('5x5');
    await clic('.ab-code-machine');
    if (!/89 instructions/.test(await p.textContent('.ab-zone-code'))) e.push(`voir en code machine : ${(await p.textContent('.ab-zone-code')).slice(0, 120)}`);
    await clic('.ab-zone-code a');
    await p.waitForLoadState('networkidle'); await p.waitForTimeout(1200);
    const vu = await p.evaluate(() => ({ page: window.livre.page, n: window.livre.app.compilation && window.livre.app.compilation.instructions }));
    if (vu.page !== 8 || vu.n !== 89) e.push(`voir en code machine → le livre : ${JSON.stringify(vu)}`);
  }
  if (id === 'labo-logique') {
    await aller(0);
    await clic('.appli [data-niveau="nand-non"]');
    if (!/🔒/.test(await p.textContent('.appli'))) e.push('arbre : un niveau fermé ne dit pas ce qui manque');
    // le livre-pont a été joué : NON-ET est débloquée
    await p.evaluate(async () => { const B = await import('./rayons/robots/logique/bibliotheque.js'); const e = B.charger(); for (const id of ['t-non', 't-et']) B.reussirDans(e, B.niveau(id)); B.sauver(e); });
    await aller(1); await aller(0);
    await clic('.appli [data-niveau="nand-non"]');
    await construire(p, [['n', 'nonet', 250, 70]], ['e-A>n.A', 'e-A>n.B', 'n>s-S'], doigt);
    await verifier(p, doigt);
    if (!(await p.evaluate(async () => { const B = await import('./rayons/robots/logique/bibliotheque.js'); return B.reussi(B.charger(), 'nand-non'); }))) e.push('arbre : NON en NON-ET construit au geste, pas réussi');
    await clic('.appli [data-retour]');
    if (!(await p.$('.appli .noeud-logique.reussi[data-niveau="nand-non"]'))) e.push('arbre : le niveau réussi n\'est pas vert');
    if (!(await p.$('.appli .noeud-logique.ouvert[data-niveau="nand-et"]'))) e.push('arbre : réussir NON en NON-ET n\'ouvre pas le suivant');
    // le plan libre : un interrupteur, une NON, une lampe → 🎁 Mettre en boîte
    await aller(1);
    await p.evaluate(() => window.livre.app.plan.vider());
    await construire(p, [['i', 'interrupteur', 60, 60], ['n', 'non', 220, 60], ['l', 'lampe', 380, 60]], ['i>n.A', 'n>l.A'], doigt);
    const champ = p.locator('.appli input.nom-boite');
    await champ.fill('inverse');
    await clic('.appli [data-mettre-en-boite]');
    const lib = await p.evaluate(() => JSON.parse(localStorage.getItem('exploratheque.logique.v1')).boites);
    if (!lib.INVERSE || lib.INVERSE.entrees.join() !== 'A' || lib.INVERSE.sorties.join() !== 'S') e.push('plan libre : la boîte INVERSE n\'est pas rangée avec A → S');
    // ⬚ Choisir plusieurs : entourer les trois pièces en glissant sur le fond, puis 🗑️
    await clic('.appli [data-plusieurs]');
    {
      const [x1, y1] = await p.evaluate(`${PLAN}.camera.versEcran(470, 150)`), [x2, y2] = await p.evaluate(`${PLAN}.camera.versEcran(0, 0)`);
      await p.mouse.move(x1, y1); await p.mouse.down(); await p.mouse.move(x2, y2, { steps: 8 }); await p.mouse.up();
      await p.waitForTimeout(100);
      const n = await p.evaluate(`${PLAN}.choix.length`);
      if (n !== 3) e.push(`choisir plusieurs : le rectangle prend ${n} pièce(s) au lieu de 3`);
      await clic('.appli button:has-text("Enlever les")');
      if (await p.evaluate(`${PLAN}.schema.pieces.length`)) e.push('choisir plusieurs : 🗑️ n\'enlève pas tout');
    }
    await aller(2);
    await clic('.appli [data-ouvrir-boite="INVERSE"]');
    if (!(await p.$('.fenetre-logique .plan-logique'))) e.push('mes boîtes : 🔍 Ouvrir ne montre pas le montage');
    await clic('.fenetre-logique button.principal');
    // le mode libre débloque tout, avec des boîtes d'usine scellées
    await aller(3);
    await clic('.appli [data-libre]');
    const etat = await p.evaluate(() => JSON.parse(localStorage.getItem('exploratheque.logique.v1')));
    if (!etat.libre || !etat.boites.COMPTEUR || !etat.boites.COMPTEUR.scellee) e.push('mode libre : pas de boîtes d\'usine scellées');
    await aller(0);
    if (!(await p.$('.appli .noeud-logique.ouvert[data-niveau="registre8"]'))) e.push('mode libre : le registre de 8 bits n\'est pas ouvert');
    if (!(await p.$('.appli .noeud-logique.ouvert[data-niveau="acu"]'))) e.push('mode libre : l\'accumulateur n\'est pas ouvert');
    if (!etat.boites.UAL || !etat.boites.UAL.scellee || !etat.boites.ACU) e.push('mode libre : pas d\'UAL ni d\'ACU d\'usine');
    if (!(await p.$('.appli .noeud-logique.ouvert[data-niveau="ram256"]')) || !(await p.$('.appli .noeud-logique.ouvert[data-niveau="ri"]'))) e.push('mode libre : la RAM de 256 cases ou le registre d\'instruction n\'est pas ouvert');
    if (!(await p.$('.appli .noeud-logique.ouvert[data-niveau="processeur"]')) || !(await p.$('.appli .noeud-logique.ouvert[data-niveau="uc"]'))) e.push('mode libre : le processeur ou l\'unité de contrôle n\'est pas ouvert');
    if (!etat.boites.PROCESSEUR || !etat.boites.PROCESSEUR.scellee || !etat.boites.UC || !etat.boites['SÉQUENCEUR']) e.push('mode libre : pas de PROCESSEUR, d\'UC ni de SÉQUENCEUR d\'usine');
    if (!etat.boites['RAM-256'] || !etat.boites['RAM-256'].modele || !etat.boites.CP || !etat.boites.RI) e.push('mode libre : pas de RAM-256 (mémoire rapide), de CP ni de RI d\'usine');
    // l'accumulateur se joue dans l'atelier avec les boîtes d'usine : on le pose, le juge le reconnaît
    await clic('.appli [data-niveau="acu"]');
    const juge = await p.evaluate(async () => { const { SOLUTIONS } = await import('./rayons/robots/logique/solutions.js'); const n = window.livre.app.niveau; n.plan.charger(SOLUTIONS.acu()); return n.verifier().ok; });
    if (!juge) e.push('mode libre : l\'accumulateur monté avec les boîtes d\'usine est refusé');
    await clic('.appli [data-retour]');
    await aller(2);
    await clic('.appli [data-ouvrir-boite="COMPTEUR"]');
    if (!/scellée/.test(await p.textContent('.fenetre-logique'))) e.push('boîte d\'usine : s\'ouvre au lieu d\'être scellée');
    await clic('.fenetre-logique button.principal');
  }
  return e;
}

(async () => {
  const [base, w, h, dossier] = process.argv.slice(2);
  const tailles = w && w !== "-" ? [[+w, +h, !!process.env.DOIGT]] : [[1280, 800, false], [1024, 768, true], [800, 1200, false]];
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--headless=new'] });
  let total = 0;
  const toucher = async (x, doigt) => { try { if (await x.isVisible() && await x.isEnabled()) { if (doigt) await x.tap({ timeout: 800 }); else await x.click({ timeout: 800 }); } } catch (err) { /* caché ou recouvert : on passe */ } };
  try {
    for (const [W, H, doigt] of tailles) {
      const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: doigt, isMobile: false });
      for (const id of LIVRES) {
        const p = await ctx.newPage();
        const errs = [];
        p.on('console', (m) => { if (/favicon/.test(m.location().url || '')) return; if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); });
        p.on('pageerror', (x) => errs.push('pageerror: ' + x.message));
        p.on('requestfailed', (r) => errs.push('requête ratée: ' + r.url()));
        await p.goto(`${base}/livre.html?l=robots/${id}#p1`, { waitUntil: 'networkidle' });
        await p.evaluate(() => localStorage.clear());
        await p.reload({ waitUntil: 'networkidle' });
        const n = await p.evaluate(() => window.livre.pages.length);
        for (let i = 0; i < n; i++) {
          await p.evaluate((k) => window.livre.allerA(k), i);
          await p.waitForTimeout(200);
          if (await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)) errs.push(`page ${i + 1} : déborde en largeur`);
          const mauvais = () => p.evaluate(() => /\bnull\b|undefined|NaN/.test(document.querySelector('.texte').textContent + document.querySelector('.appli').textContent));
          if (await mauvais()) errs.push(`page ${i + 1} : « null », « undefined » ou « NaN » affiché`);
          for (const x of await p.$$('.texte button[data-action]')) { await toucher(x, doigt); await p.waitForTimeout(150); }
          for (const x of (await p.$$('.appli button')).slice(0, 16)) {
            const t = (await x.textContent()) || '';
            if (A_EVITER.some((m) => t.includes(m))) continue;
            await toucher(x, doigt); await p.waitForTimeout(50);
          }
          // une fenêtre « dedans » restée ouverte : on la ferme
          for (const f of await p.$$('.voile-logique button.principal')) await toucher(f, doigt);
          await p.waitForTimeout(250);
          if (await mauvais()) errs.push(`page ${i + 1} (après les clics) : « null », « undefined » ou « NaN » affiché`);
          if (dossier) await p.screenshot({ path: `${dossier}/${id}-p${i + 1}-${W}x${H}.png` });
        }
        if (W !== 800) {
          await p.evaluate(() => localStorage.clear());
          await p.reload({ waitUntil: 'networkidle' });
          try { errs.push(...await gestes(p, id, doigt, dossier)); } catch (x) { errs.push(`gestes : ${x.message.split('\n')[0]}`); }
        }
        console.log(`${W}×${H}${doigt ? ' (doigt)' : ''} ${id} (${n} pages) : ${errs.length ? errs.join(' | ') : 'aucune erreur'}`);
        total += errs.length;
        await p.close();
      }
      await ctx.close();
    }
  } finally { await b.close(); }
  console.log(total ? `${total} erreur(s)` : 'aucune erreur');
  process.exit(total ? 1 : 0);
})();
